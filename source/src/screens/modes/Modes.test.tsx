import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { queue } from '../../test/fixtures';
import { DEFAULT_PREFS, prefs } from '../../shell/prefs';
import { Modes } from './Modes';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
const store = new Map<string, unknown>();
beforeEach(() => {
  setLocale('en_US');
  store.clear();
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
  prefs.value = { ...DEFAULT_PREFS, showAllModes: false };
});
afterEach(() => {
  prefs.value = DEFAULT_PREFS;
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
  delete window.DataStore;
});

const QUEUES = [
  queue({ id: 400, name: 'Normal (Draft Pick)' }),
  queue({ id: 420, name: 'Ranked Solo/Duo' }),
  queue({ id: 450, name: 'ARAM', gameSelectModeGroup: 'kARAM' }),
];
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const btn = (text: string) => [...root.querySelectorAll('button')].find((b) => b.textContent?.includes(text))!;
const mount = (props: Partial<Parameters<typeof Modes>[0]> = {}) => {
  const onClose = vi.fn();
  const onCustom = vi.fn();
  act(() => render(<Modes queues={QUEUES} current={420} onClose={onClose} onCustom={onCustom} {...props} />, root));
  return { onClose, onCustom };
};

test('one card per group plus Custom; the current group and queue come selected', () => {
  mount();
  const cards = [...root.querySelectorAll('.rlc-mode-card')].map((c) => c.querySelector('.rlc-mode-name')!.textContent);
  expect(cards).toEqual(["Summoner's Rift", 'ARAM', 'Custom']);
  expect(btn("Summoner's Rift").getAttribute('aria-pressed')).toBe('true');
  expect(btn('Ranked Solo/Duo').getAttribute('aria-pressed')).toBe('true');
});

test('switching group shows its queues', () => {
  mount();
  act(() => btn('ARAM').click());
  const chips = [...root.querySelectorAll('.rlc-queue-chip')].map((c) => c.textContent);
  expect(chips).toEqual(['ARAM']);
});

test('confirming creates the lobby, saves the last queue and closes', async () => {
  const { onClose } = mount();
  act(() => btn('Normal (Draft Pick)').click());
  act(() => btn('Confirm').click());
  expect(fetchMock).toHaveBeenCalledWith('/lol-lobby/v2/lobby', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"queueId":400}' });
  await settle();
  expect(store.get('rlc.lastQueue')).toBe(400);
  expect(onClose).toHaveBeenCalledOnce();
});

test('with onDone, a created lobby calls onDone instead of onClose and the sheet stops taking clicks', async () => {
  const onDone = vi.fn();
  const { onClose } = mount({ onDone });
  act(() => btn('Confirm').click());
  await settle();
  expect(onDone).toHaveBeenCalledOnce();
  expect(onClose).not.toHaveBeenCalled();
  const sheet = root.querySelector('.rlc-modes')!;
  expect(sheet.getAttribute('aria-busy')).toBe('true');
  expect(sheet.hasAttribute('inert')).toBe(true);
});

test('an error creating the lobby neither closes nor saves', async () => {
  fetchMock.mockResolvedValue(new Response('{"message":"x"}', { status: 400 }));
  window.Toast = { success: vi.fn(), error: vi.fn() };
  const { onClose } = mount();
  act(() => btn('Confirm').click());
  await settle();
  expect(onClose).not.toHaveBeenCalled();
  expect(store.has('rlc.lastQueue')).toBe(false);
  delete window.Toast;
});

test('with no queue selected, Confirm is disabled', () => {
  mount({ current: null });
  expect(btn('Confirm').disabled).toBe(true);
});

test('Custom calls onCustom; Back and Escape call onClose', () => {
  const { onClose, onCustom } = mount();
  act(() => btn('Custom').click());
  expect(onCustom).toHaveBeenCalledOnce();
  act(() => btn('Back').click());
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(onClose).toHaveBeenCalledTimes(2);
});

test('with no queues it shows loading and only Custom', () => {
  mount({ queues: [], current: null });
  expect(root.textContent).toContain('Loading queues');
  expect([...root.querySelectorAll('.rlc-mode-card')].map((c) => c.textContent)).toEqual(['Custom']);
});

test('a custom queue (Practice Tool) creates the lobby with the room body', () => {
  mount({ queues: [queue({ id: 3140, name: 'Training', isCustom: true, gameMode: 'PRACTICETOOL', gameSelectCategory: 'kTraining', gameTypeConfig: { id: 19 } as never })], current: 3140 });
  act(() => btn('Confirm').click());
  const [, init] = fetchMock.mock.calls.find((c) => c[0] === '/lol-lobby/v2/lobby')!;
  expect(JSON.parse(init.body)).toEqual({
    queueId: 3140, isCustom: true,
    customGameLobby: { lobbyName: 'Training', lobbyPassword: '', configuration: { gameMode: 'PRACTICETOOL', mapId: 11, mutators: { id: 19 }, spectatorPolicy: 'NotAllowed', teamSize: 5 } },
  });
});

test('switching mode picks its first PvP queue and shows it in the summary; with several categories the labels stay but Co-op vs. AI is hidden', () => {
  mount({
    queues: [queue({ id: 870, name: 'Intro', gameSelectCategory: 'kVersusAI', gameSelectPriority: 9 }), queue({ id: 400, name: 'Normal' }), queue({ id: 450, name: 'ARAM', gameSelectModeGroup: 'kARAM' })],
    current: 450,
  });
  act(() => btn("Summoner's Rift").click());
  expect(btn('Normal').getAttribute('aria-pressed')).toBe('true');
  expect(root.querySelector('.rlc-modes-summary')!.textContent).toBe("Summoner's Rift · Normal");
  expect([...root.querySelectorAll('.rlc-queue-cat')].map((c) => c.textContent)).toEqual(['PvP']);
  expect(root.querySelector('button.rlc-queue-chip')!.textContent).toBe('Normal');
});

test("Classic Rift and Other modes have no card; opening on one of their queues moves to Summoner's Rift", () => {
  mount({
    queues: [queue({ id: 400, name: 'Normal' }), queue({ id: 3100, name: 'Swiftplay Classic', gameSelectModeGroup: 'kJade' }), queue({ id: 900, name: 'URF', gameSelectModeGroup: 'kOther' })],
    current: 3100,
  });
  const cards = [...root.querySelectorAll<HTMLElement>('.rlc-mode-card')].map((c) => c.dataset.group);
  expect(cards).toEqual(['sr', 'custom']);
  expect(btn("Summoner's Rift").getAttribute('aria-pressed')).toBe('true');
  expect(btn('Normal').getAttribute('aria-pressed')).toBe('true');
});

test('by default All game modes is on: Classic Rift, Other modes and Co-op vs. AI are shown', () => {
  prefs.value = DEFAULT_PREFS;
  mount({
    queues: [queue({ id: 870, name: 'Intro', gameSelectCategory: 'kVersusAI' }), queue({ id: 400, name: 'Normal' }), queue({ id: 3100, name: 'Swiftplay Classic', gameSelectModeGroup: 'kJade' }), queue({ id: 900, name: 'URF', gameSelectModeGroup: 'kOther' })],
    current: 3100,
  });
  expect([...root.querySelectorAll<HTMLElement>('.rlc-mode-card')].map((c) => c.dataset.group)).toEqual(['sr', 'classic', 'other', 'custom']);
  expect(root.querySelector('.rlc-mode-card[data-group="classic"]')!.getAttribute('aria-pressed')).toBe('true');
  expect(btn('Swiftplay Classic').getAttribute('aria-pressed')).toBe('true');
  act(() => btn("Summoner's Rift").click());
  expect([...root.querySelectorAll('.rlc-queue-cat')].map((c) => c.textContent)).toEqual(['PvP', 'Co-op vs. AI']);
});

test('while the sheet is open the app root is marked so the screen below hides', () => {
  const host = document.createElement('div');
  host.id = 'rlc-root';
  root.replaceWith(host);
  host.append(root);
  mount();
  expect(host.hasAttribute('data-ef-modes')).toBe(true);
  act(() => render(null, root));
  expect(host.hasAttribute('data-ef-modes')).toBe(false);
  host.replaceWith(root);
});
