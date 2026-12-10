import { afterEach, expect, test, vi } from 'vitest';
import { cleanTrack, forgetVault, frameVault, memoryVault, openVault, VAULT_CALL_MS, VAULT_WAIT_MS, type VaultTrack } from './musicVault';

const PAGE = 'https://plugins/Endfield%20Reimagined/app/endfield/vault.html';
const ORIGIN = 'https://plugins';
const META: VaultTrack = { id: 'user-a1', title: 'Song', artists: 'Me', seconds: 120, added: 5 };

const frames = () => [...document.querySelectorAll<HTMLIFrameElement>('iframe[data-ef-vault]')];
const frame = () => frames()[0] ?? null;
const tick = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};
const spy = () => vi.spyOn(frame()!.contentWindow!, 'postMessage').mockImplementation(() => {});

function say(data: unknown, origin = ORIGIN, source: unknown = frame()!.contentWindow): void {
  const e = new MessageEvent('message', { data, origin });
  Object.defineProperty(e, 'source', { value: source });
  window.dispatchEvent(e);
}

async function ready() {
  const pending = frameVault(PAGE);
  await tick();
  say({ vault: 'ready' });
  return (await pending)!;
}

afterEach(() => {
  forgetVault();
  document.querySelectorAll('iframe').forEach((f) => f.remove());
  vi.useRealTimers();
});

test('memory vault: keeps tracks only while the client is open', async () => {
  const v = memoryVault();
  expect(v.durable).toBe(false);
  await v.put(META, new Blob(['abc']));
  expect(await v.list()).toEqual([META]);
  expect(await (await v.get('user-a1'))!.text()).toBe('abc');
  await v.remove('user-a1');
  expect(await v.list()).toEqual([]);
  expect(await v.get('user-a1')).toBeNull();
});

test('stored rows are checked: bad ids, empty titles and junk are dropped, numbers are made safe', () => {
  expect(cleanTrack(META)).toEqual(META);
  expect(cleanTrack({ id: '../x', title: 'a' })).toBeNull();
  expect(cleanTrack({ id: 'user-1', title: '  ' })).toBeNull();
  expect(cleanTrack('nope')).toBeNull();
  expect(cleanTrack({ id: 'user-1', title: 'a', seconds: -4, added: 'x' })).toEqual({ id: 'user-1', title: 'a', artists: '', seconds: 0, added: 0 });
  expect(cleanTrack({ id: 'user-1', title: 'x'.repeat(200) })!.title).toHaveLength(80);
});

test('frame vault: a hidden page on the plugin origin, kept outside the body, answers ready; every call is a message to that origin', async () => {
  const vault = await ready();
  const el = frame()!;
  expect(el.getAttribute('src')).toBe(PAGE);
  expect(el.hidden).toBe(true);
  expect(el.parentElement).toBe(document.documentElement);
  expect(vault.durable).toBe(true);
  const post = spy();

  const list = vault.list();
  await tick();
  expect(post).toHaveBeenLastCalledWith({ vault: 1, op: 'list', args: {} }, ORIGIN);
  say({ vault: 1, ok: true, result: [META, { id: 'BAD ID', title: 'x' }] });
  expect(await list).toEqual([META]);

  const file = new File(['abc'], 'a.mp3', { type: 'audio/mpeg' });
  const put = vault.put(META, file);
  await tick();
  const sent = post.mock.lastCall![0] as { vault: number; op: string; args: { meta: VaultTrack; data: Blob } };
  expect(sent).toMatchObject({ vault: 2, op: 'put', args: { meta: META } });
  expect(sent.args.data).not.toBe(file);
  expect(sent.args.data).not.toBeInstanceOf(File);
  expect(sent.args.data.type).toBe('audio/mpeg');
  expect(await sent.args.data.text()).toBe('abc');
  say({ vault: 2, ok: true });
  await put;

  const blob = new Blob(['abc']);
  const get = vault.get('user-a1');
  await tick();
  say({ vault: 3, ok: true, result: blob }, 'https://evil.example');
  say({ vault: 3, ok: true, result: blob }, ORIGIN, window);
  say({ vault: 3, ok: true, result: blob });
  expect(await get).toBe(blob);

  const gone = vault.remove('user-a1');
  await tick();
  expect(post).toHaveBeenLastCalledWith({ vault: 4, op: 'remove', args: { id: 'user-a1' } }, ORIGIN);
  say({ vault: 4, ok: false, error: 'quota' });
  await expect(gone).rejects.toThrow('quota');
});

test('frame vault: when the client rebuilds the page the frame is put back, copies are removed, and the call goes through', async () => {
  const vault = await ready();
  const mine = frame()!;
  mine.remove();
  const copy = document.body.appendChild(mine.cloneNode() as HTMLIFrameElement);
  expect(mine.isConnected).toBe(false);

  const list = vault.list();
  await tick();
  expect(copy.isConnected).toBe(false);
  expect(frames()).toEqual([mine]);
  expect(mine.parentElement).toBe(document.documentElement);
  const post = spy();
  expect(post).not.toHaveBeenCalled();
  say({ vault: 'ready' });
  await tick();
  expect(post).toHaveBeenLastCalledWith({ vault: 1, op: 'list', args: {} }, ORIGIN);
  say({ vault: 1, ok: true, result: [META] });
  expect(await list).toEqual([META]);
});

test('frame vault: a call caught by a reload is sent again once; one with no answer gives up after a while', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const vault = await ready();
  const post = spy();
  const get = vault.get('user-a1');
  await tick();
  expect(post).toHaveBeenCalledTimes(1);
  say({ vault: 'ready' });
  await tick();
  expect(post).toHaveBeenCalledTimes(2);
  expect(post).toHaveBeenLastCalledWith({ vault: 2, op: 'get', args: { id: 'user-a1' } }, ORIGIN);
  say({ vault: 2, ok: true, result: null });
  expect(await get).toBeNull();

  const silent = vault.list();
  const failed = expect(silent).rejects.toThrow('timed out');
  await tick();
  vi.advanceTimersByTime(VAULT_CALL_MS);
  await failed;

  frame()!.remove();
  const lost = vault.list();
  const closed = expect(lost).rejects.toThrow('unavailable');
  await tick();
  vi.advanceTimersByTime(VAULT_WAIT_MS);
  await closed;
});

test('frame vault: no answer in time, or a page that cannot open its database, means no vault and no frame left behind', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const silent = frameVault(PAGE);
  expect(frame()).not.toBeNull();
  vi.advanceTimersByTime(VAULT_WAIT_MS);
  expect(await silent).toBeNull();
  expect(frame()).toBeNull();

  const broken = frameVault(PAGE);
  say({ vault: 'unavailable' });
  expect(await broken).toBeNull();
  expect(frame()).toBeNull();
  expect(await frameVault('not a url', 10, { defaultView: null, baseURI: 'about:blank' } as unknown as Document)).toBeNull();
});

test('openVault falls back to memory when the frame never answers, and is opened once', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const a = openVault();
  const b = openVault();
  expect(a).toBe(b);
  expect(frames()).toHaveLength(1);
  vi.advanceTimersByTime(VAULT_WAIT_MS);
  await tick();
  expect((await a).durable).toBe(false);
});
