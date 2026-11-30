import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { LolLobbyLobbyCustomGame } from '../../lcu/types';
import { fakeLcu, queue, ready } from '../../test/fixtures';
import { CustomBrowser } from './CustomBrowser';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

const game = (over: Partial<LolLobbyLobbyCustomGame>): LolLobbyLobbyCustomGame =>
  ({ id: 1, lobbyName: 'practice', mapId: 11, filledPlayerSlots: 3, maxPlayerSlots: 10, hasPassword: false, ownerDisplayName: 'Zack', ...over }) as LolLobbyLobbyCustomGame;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const btn = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.includes(text))!;
const input = (label: string) => root.querySelector<HTMLInputElement | HTMLSelectElement>(`[aria-label="${label}"]`)!;
const type = (el: HTMLInputElement | HTMLSelectElement, value: string) => act(() => {
  el.value = value;
  el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
});

const setup = (games: LolLobbyLobbyCustomGame[] = []) => {
  const lcu = fakeLcu();
  lcu.customGames.state.value = ready(games);
  lcu.customGames.refresh = vi.fn(async () => {});
  lcu.queues.value = ready([
    queue({ id: 3100, name: 'SR Blind Pick Custom', gameSelectCategory: 'CreateCustom', mapId: 11, gameMode: 'CLASSIC', gameTypeConfig: { id: 1 } as never }),
    queue({ id: 3200, name: 'Howling Abyss Blind Custom', gameSelectCategory: 'CreateCustom', mapId: 12, gameMode: 'ARAM', gameTypeConfig: { id: 1 } as never }),
  ]);
  const onClose = vi.fn();
  act(() => render(<CustomBrowser lcu={lcu} onClose={onClose} />, root));
  return { lcu, onClose };
};

test('on open it refreshes the list; shows the literal name, players and padlock', () => {
  const { lcu } = setup([game({ lobbyName: '<b>room</b>' }), game({ id: 2, lobbyName: 'aram', hasPassword: true })]);
  expect(lcu.customGames.refresh).toHaveBeenCalledOnce();
  const rows = root.querySelectorAll('.rlc-room');
  expect(rows).toHaveLength(2);
  expect(rows[0]!.textContent).toContain('<b>room</b>');
  expect(rows[0]!.textContent).toContain('3/10');
  expect(rows[1]!.textContent).toContain('🔒');
  expect(root.querySelector('b')).toBeNull();
});

test('join: old room by room id; with a password it asks for and sends the password', async () => {
  setup([game({ id: 7 }), game({ id: 8, hasPassword: true })]);
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-room')[0]!.click());
  act(() => btn('Join').click());
  expect(fetchMock).toHaveBeenCalledWith('/lol-lobby/v1/custom-games/7/join', expect.objectContaining({ method: 'POST', body: '{"asSpectator":false}' }));
  await settle();
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-room')[1]!.click());
  type(input('Room password') as HTMLInputElement, 'abc');
  act(() => btn('Join').click());
  expect(fetchMock).toHaveBeenCalledWith('/lol-lobby/v1/custom-games/8/join', expect.objectContaining({ body: '{"asSpectator":false,"password":"abc"}' }));
});

test('join: a room with partyId (current client) joins through the party, password as lobbyPassword', async () => {
  setup([game({ id: 9, hasPassword: true, partyId: 'p-9' } as never)]);
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-room')[0]!.click());
  type(input('Room password') as HTMLInputElement, 'xyz');
  act(() => btn('Join').click());
  expect(fetchMock).toHaveBeenCalledWith('/lol-lobby/v2/party/p-9/join', expect.objectContaining({ method: 'POST', body: '{"asSpectator":false,"lobbyPassword":"xyz"}' }));
});

test('with no rooms it shows the notice', () => {
  setup([]);
  expect(root.textContent).toContain('No open rooms');
});

test('create: an empty name disables it; creates with the body of the chosen queue and closes', async () => {
  const { onClose } = setup();
  expect(btn('Create').disabled).toBe(true);
  type(input('Room name') as HTMLInputElement, 'My room');
  type(input('Mode'), '3200');
  type(input('Team size'), '3');
  act(() => btn('Create').click());
  const [, init] = fetchMock.mock.calls.find((c) => c[0] === '/lol-lobby/v2/lobby')!;
  expect(JSON.parse(init.body)).toEqual({
    queueId: 3200, isCustom: true,
    customGameLobby: { lobbyName: 'My room', lobbyPassword: '', configuration: { gameMode: 'ARAM', mapId: 12, mutators: { id: 1 }, spectatorPolicy: 'NotAllowed', teamSize: 3 } },
  });
  await settle();
  expect(onClose).toHaveBeenCalledOnce();
});
