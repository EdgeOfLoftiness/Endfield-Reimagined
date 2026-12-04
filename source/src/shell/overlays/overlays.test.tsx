import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { invitation, queue, readyCheck, ready } from '../../test/fixtures';
import { InvitationCards } from './Invitations';
import { prefs, setPrefs } from '../prefs';
import { ReadyCheckOverlay, ReadyCheckPreview, readyCheckPreview, showReadyCheck } from './ReadyCheck';
import { DECLINE_FADE_MS, FADE_MS } from '../../endfield/readyCheckMusic';

type FakeAudio = { src: string; volume: number; play: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn> };

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
let tracks: FakeAudio[];
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetchMock);
  tracks = [];
  vi.stubGlobal('Audio', vi.fn(function (this: FakeAudio, src: string) {
    Object.assign(this, { src, volume: 1, play: vi.fn(() => Promise.resolve()), pause: vi.fn() });
    tracks.push(this);
  }));
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  setPrefs({ readyCheckStyle: 'iris' });
  readyCheckPreview.value = false;
});

const buttons = () => [...root.querySelectorAll('button')];
const byText = (text: string) => buttons().find((b) => b.textContent?.startsWith(text));

test('showReadyCheck: ready check in progress and without suppressUx, in any phase (a normal queue may not even go through Matchmaking)', () => {
  expect(showReadyCheck(ready(readyCheck()))).toBe(true);
  expect(showReadyCheck(ready(readyCheck({ suppressUx: true })))).toBe(false);
  expect(showReadyCheck(ready(readyCheck({ state: 'Invalid' })))).toBe(false);
  expect(showReadyCheck(ready<never>(null))).toBe(false);
});

test('ready check: Accept and Decline call the LCU; shows the remaining time', () => {
  act(() => render(<ReadyCheckOverlay rc={readyCheck({ timer: 3 })} />, root));
  expect(root.textContent).toContain('Match found');
  expect(root.querySelector('.rlc-ring-count')!.textContent).toBe('7');
  act(() => byText('Accept')!.click());
  expect(fetchMock).toHaveBeenCalledWith('/lol-matchmaking/v1/ready-check/accept', { method: 'POST' });
  act(() => render(<ReadyCheckOverlay rc={readyCheck({ timer: 3 })} key="b" />, root));
  act(() => byText('Decline')!.click());
  expect(fetchMock).toHaveBeenCalledWith('/lol-matchmaking/v1/ready-check/decline', { method: 'POST' });
});

test("ready check: marks Riot's manager while open (the native ready check does not rise above ours)", () => {
  const manager = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'lol-uikit-layer-manager' }));
  act(() => render(<ReadyCheckOverlay rc={readyCheck()} />, root));
  expect(manager.hasAttribute('data-rlc-readycheck')).toBe(true);
  act(() => render(null, root));
  expect(manager.hasAttribute('data-rlc-readycheck')).toBe(false);
  manager.remove();
});

test('ready check: remaining time never goes negative', () => {
  act(() => render(<ReadyCheckOverlay rc={readyCheck({ timer: 14 })} />, root));
  expect(root.querySelector('.rlc-ring-count')!.textContent).toBe('0');
});

test('ready check: after responding, the buttons disappear and the state stays', () => {
  act(() => render(<ReadyCheckOverlay rc={readyCheck({ playerResponse: 'Accepted' })} />, root));
  expect(buttons()).toHaveLength(0);
  expect(root.textContent).toContain('Accepted, waiting for others');
  act(() => render(<ReadyCheckOverlay rc={readyCheck({ playerResponse: 'Declined' })} />, root));
  expect(root.textContent).toContain('Declined');
});

test("ready check: plays the Endfield match found music at the client's effects volume, keeps it after accepting and fades it out on close", () => {
  vi.useFakeTimers();
  const audio = { sfxVolume: 50, masterVolume: 80 };
  act(() => render(<ReadyCheckOverlay rc={readyCheck()} audio={audio} />, root));
  expect(tracks).toHaveLength(1);
  const music = tracks[0]!;
  expect(music.src).toMatch(/endfield\/audio\/match-found\.ogg$/);
  expect(music.volume).toBeCloseTo(0.4);
  expect(music.play).toHaveBeenCalledTimes(1);
  act(() => render(<ReadyCheckOverlay rc={readyCheck({ playerResponse: 'Accepted' })} audio={{ sfxVolume: 100, masterVolume: 50 }} />, root));
  expect(tracks).toHaveLength(1);
  expect(music.volume).toBeCloseTo(0.5);
  act(() => render(null, root));
  vi.advanceTimersByTime(FADE_MS / 2);
  expect(music.volume).toBeGreaterThan(0);
  expect(music.volume).toBeLessThan(0.5);
  expect(music.pause).not.toHaveBeenCalled();
  vi.advanceTimersByTime(FADE_MS);
  expect(music.volume).toBe(0);
  expect(music.pause).toHaveBeenCalledTimes(1);
});

test('ready check music: declining cuts it short; with the effects or master sound off it stays silent; without settings yet it plays', () => {
  vi.useFakeTimers();
  act(() => render(<ReadyCheckOverlay rc={readyCheck()} audio={{ sfxVolume: 100 }} />, root));
  act(() => render(<ReadyCheckOverlay rc={readyCheck({ playerResponse: 'Declined' })} audio={{ sfxVolume: 100 }} />, root));
  vi.advanceTimersByTime(DECLINE_FADE_MS);
  expect(tracks[0]!.pause).toHaveBeenCalledTimes(1);
  act(() => render(null, root));
  vi.advanceTimersByTime(FADE_MS);
  expect(tracks[0]!.pause).toHaveBeenCalledTimes(1);
  act(() => render(<ReadyCheckOverlay rc={readyCheck()} audio={{ sfxEnabled: false }} key="off" />, root));
  act(() => render(<ReadyCheckOverlay rc={readyCheck()} audio={{ masterSoundEnabled: false }} key="mute" />, root));
  expect(tracks).toHaveLength(1);
  act(() => render(<ReadyCheckOverlay rc={readyCheck()} key="none" />, root));
  expect(tracks).toHaveLength(2);
  expect(tracks[1]!.volume).toBe(1);
});

test('ready check preview: plays the same music', () => {
  readyCheckPreview.value = true;
  act(() => render(<ReadyCheckPreview audio={{ sfxVolume: 30 }} />, root));
  expect(tracks).toHaveLength(1);
  expect(tracks[0]!.volume).toBeCloseTo(0.3);
});

test('invitations: only pending ones, name as text, queue by name, accept and decline', () => {
  const a = invitation({ fromSummonerName: '<b>x</b>', gameConfig: { queueId: 440 } as never });
  const b = invitation({ state: 'Declined' });
  act(() => render(<InvitationCards invitations={[a, b]} queues={[queue({ id: 440, name: 'Ranked Flex' })]} />, root));
  const cards = root.querySelectorAll('.rlc-invite');
  expect(cards).toHaveLength(1);
  expect(cards[0]!.textContent).toContain('<b>x</b>');
  expect(cards[0]!.textContent).toContain('Ranked Flex');
  expect(root.querySelector('b')).toBeNull();
  act(() => byText('Accept')!.click());
  expect(fetchMock).toHaveBeenCalledWith(`/lol-lobby/v2/received-invitations/${a.invitationId}/accept`, { method: 'POST' });
  expect(byText('Decline')!.disabled).toBe(true);
  act(() => render(null, root));
  act(() => render(<InvitationCards invitations={[a]} queues={[]} />, root));
  act(() => byText('Decline')!.click());
  expect(fetchMock).toHaveBeenCalledWith(`/lol-lobby/v2/received-invitations/${a.invitationId}/decline`, { method: 'POST' });
});

test('invitations: canAcceptInvitation false disables Accept', () => {
  act(() => render(<InvitationCards invitations={[invitation({ canAcceptInvitation: false })]} queues={[]} />, root));
  expect(byText('Accept')!.disabled).toBe(true);
  expect(byText('Decline')!.disabled).toBe(false);
});

test("an invitation without a name uses the name looked up by the inviter's puuid", async () => {
  const i = invitation({ fromSummonerName: '' });
  act(() => render(<InvitationCards invitations={[i]} queues={[]} name={async (p) => (p === i.fromPuuid ? 'Zack' : null)} />, root));
  await act(async () => void (await new Promise((r) => setTimeout(r, 0))));
  expect(root.querySelector('.rlc-invite')!.textContent).toContain('Zack');
});

test('ready check: style comes from the appearance (iris by default); the iris counts time inside Accept, the wave in a ring', () => {
  expect(prefs.value.readyCheckStyle).toBe('iris');
  act(() => render(<ReadyCheckOverlay rc={readyCheck({ timer: 3 })} />, root));
  const veil = root.querySelector<HTMLElement>('.rlc-readycheck')!;
  expect(veil.getAttribute('data-style')).toBe('iris');
  expect(veil.style.getPropertyValue('--rlc-rc-left')).toBe('0.7');
  expect(root.querySelector('.rlc-rcheck-in')!.textContent).toBe('7');
  act(() => setPrefs({ readyCheckStyle: 'wave' }));
  expect(veil.getAttribute('data-style')).toBe('wave');
  expect(root.querySelector('.rlc-rcheck-in')).toBeNull();
  const left = root.querySelector('.rlc-rcheck-ring [data-part="left"]')!;
  expect(Number(left.getAttribute('stroke-dashoffset'))).toBeCloseTo(2 * Math.PI * 46 * 0.3);
  act(() => setPrefs({ readyCheckStyle: 'curtain' }));
  expect(root.querySelectorAll('.rlc-rcheck-plate')).toHaveLength(2);
  act(() => setPrefs({ readyCheckStyle: 'cinema' }));
  expect(root.querySelectorAll('.rlc-rcheck-letterbox')).toHaveLength(2);
});

test('ready check preview: responding does not call the LCU and closes by itself', async () => {
  vi.useFakeTimers();
  readyCheckPreview.value = true;
  act(() => render(<ReadyCheckPreview />, root));
  act(() => byText('Accept')!.click());
  await act(async () => void (await vi.advanceTimersByTimeAsync(300)));
  expect(root.textContent).toContain('Accepted, waiting for others');
  await act(async () => void (await vi.advanceTimersByTimeAsync(1600)));
  expect(readyCheckPreview.value).toBe(false);
  expect(fetchMock).not.toHaveBeenCalled();
});
