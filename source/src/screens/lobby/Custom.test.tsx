import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Lcu } from '../../lcu';
import { fakeLcu, leader, lobby, member, queue, ready } from '../../test/fixtures';
import { Lobby } from './Lobby';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
const BOTS = [{ active: true, id: 1, name: '1', botDifficulties: ['RSINTRO', 'RSINTERMEDIATE'] }];
const withChampions = (lcu: Lcu): Lcu => ({ ...lcu, game: { ...lcu.game, champions: async () => new Map([[1, { id: 1, name: 'Annie', icon: '', roles: [] }]]) } });
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn(async (url: string) =>
    url === '/lol-lobby/v2/lobby/custom/available-bots' ? new Response(JSON.stringify(BOTS), { status: 200 })
      : new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const btn = (text: string, scope: ParentNode = root) => [...scope.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.includes(text) || b.getAttribute('aria-label') === text);
const call = (url: string, method?: string) => fetchMock.mock.calls.find((c) => c[0] === url && (!method || c[1]?.method === method));

const me = leader({ summonerName: 'Fred', teamId: 100 });
const bot = member({ summonerName: 'Bot', isBot: true, botChampionId: 1, botUuid: 'bot-uuid', summonerInternalName: 'bot_annie', teamId: 100 });
const zack = member({ summonerName: 'Zack', teamId: 200 });
const room = (local = me) =>
  lobby([me, bot, zack], local, {
    isCustom: true, queueId: 3100, numPlayersPerTeam: 5, customLobbyName: '<i>Room</i>',
    customTeam100: [me, bot], customTeam200: [zack], customSpectators: [member({ isSpectator: true })],
  });
const mount = (local = me) => {
  const lcu = withChampions(fakeLcu());
  lcu.gameflowPhase.value = ready('Lobby') as Lcu['gameflowPhase']['value'];
  lcu.lobby.value = ready(room(local));
  lcu.queues.value = ready([queue({ id: 3100, name: 'SR Blind Pick Custom', gameSelectCategory: 'CreateCustom' })]);
  act(() => render(<Lobby lcu={lcu} onModes={() => {}} />, root));
};

test('two bands with one column per slot; bot with the champion name; room name as text', async () => {
  mount();
  await settle();
  const bands = root.querySelectorAll('.rlc-stage');
  expect(bands).toHaveLength(2);
  expect(bands[0]!.querySelectorAll('.rlc-col')).toHaveLength(5);
  expect(bands[1]!.querySelectorAll('.rlc-col')).toHaveLength(5);
  expect(bands[0]!.textContent).toContain('Annie');
  expect(bands[1]!.textContent).toContain('Zack');
  expect(root.textContent).toContain('<i>Room</i>');
  expect(root.querySelector('.rlc-lobby > :not(.ef-lobby-tools) i')).toBeNull();
  expect(root.textContent).toContain('SR Blind Pick Custom');
  expect(root.textContent).toContain('1 spectator');
});

test('a slot on the other team switches teams; on your own team it offers no switch', () => {
  mount();
  const [blue, red] = root.querySelectorAll('.rlc-stage');
  expect(btn('Switch team', blue!)).toBeUndefined();
  act(() => btn('Switch team', red!)!.click());
  expect(call('/lol-lobby/v2/lobby/team/TEAM2', 'POST')).toBeDefined();
});

test('leader adds a bot choosing champion and difficulty', async () => {
  mount();
  await settle();
  const red = root.querySelectorAll('.rlc-stage')[1]!;
  act(() => btn('+ bot', red)!.click());
  await settle();
  const dialog = root.querySelector('[role="dialog"]')!;
  act(() => btn('Annie', dialog)!.click());
  act(() => btn('Intermediate', dialog)!.click());
  act(() => btn('Add', dialog)!.click());
  expect(JSON.parse(call('/lol-lobby/v1/lobby/custom/bots', 'POST')![1].body)).toEqual({ championId: 1, botDifficulty: 'RSINTERMEDIATE', teamId: '200', position: 'MIDDLE', botUuid: '' });
});

test('leader removes a bot from the menu', async () => {
  mount();
  await settle();
  const botCol = [...root.querySelectorAll('.rlc-col')].find((c) => c.textContent?.includes('Annie'))!;
  act(() => botCol.querySelector<HTMLButtonElement>('.rlc-col-menu')!.click());
  act(() => btn('Remove')!.click());
  expect(call('/lol-lobby/v1/lobby/custom/bots/bot_annie/bot-uuid/100', 'DELETE')).toBeDefined();
});

test('team comes from the room list, not from teamId (which the LCU sends as 0)', async () => {
  const me0 = leader({ summonerName: 'Fred', teamId: 0 });
  const bot0 = member({ isBot: true, botChampionId: 1, botUuid: 'b0', summonerInternalName: 'bot0', teamId: 0 });
  const lcu = withChampions(fakeLcu());
  lcu.gameflowPhase.value = ready('Lobby') as Lcu['gameflowPhase']['value'];
  lcu.lobby.value = ready(lobby([me0, bot0], me0, { isCustom: true, numPlayersPerTeam: 5, customTeam100: [me0], customTeam200: [bot0] }));
  act(() => render(<Lobby lcu={lcu} onModes={() => {}} />, root));
  await settle();
  const [blue, red] = root.querySelectorAll('.rlc-stage');
  expect(btn('Switch team', blue!)).toBeUndefined();
  expect(btn('Switch team', red!)).toBeDefined();
  const botCol = red!.querySelector('.rlc-col')!;
  act(() => botCol.querySelector<HTMLButtonElement>('.rlc-col-menu')!.click());
  act(() => btn('Remove')!.click());
  expect(call('/lol-lobby/v1/lobby/custom/bots/bot0/b0/200', 'DELETE')).toBeDefined();
});

test('leader starts; a non-leader sees neither Start nor + bot', () => {
  mount();
  act(() => btn('Start')!.click());
  expect(call('/lol-lobby/v1/lobby/custom/start-champ-select', 'POST')).toBeDefined();
  render(null, root);
  const guest = member({ summonerName: 'Zack', teamId: 200 });
  mount(guest);
  expect(btn('Start')).toBeUndefined();
  expect(btn('+ bot')).toBeUndefined();
});

test('a bot without an internal name (as the LCU sends it) is removed with any name in the path', async () => {
  const anon = member({ isBot: true, botChampionId: 1, botUuid: 'u9', summonerInternalName: '', teamId: 0 });
  const lcu = withChampions(fakeLcu());
  lcu.gameflowPhase.value = ready('Lobby') as Lcu['gameflowPhase']['value'];
  lcu.lobby.value = ready(lobby([me, anon], me, { isCustom: true, numPlayersPerTeam: 5, customTeam100: [me, anon], customTeam200: [] }));
  act(() => render(<Lobby lcu={lcu} onModes={() => {}} />, root));
  await settle();
  const botCol = [...root.querySelectorAll('.rlc-col')].find((c) => c.textContent?.includes('Annie'))!;
  act(() => botCol.querySelector<HTMLButtonElement>('.rlc-col-menu')!.click());
  act(() => btn('Remove')!.click());
  expect(call('/lol-lobby/v1/lobby/custom/bots/bot/u9/100', 'DELETE')).toBeDefined();
});

test('switching teams with two clicks sends once', () => {
  fetchMock.mockImplementation(() => new Promise(() => {}));
  mount();
  const red = root.querySelectorAll('.rlc-stage')[1]!;
  const b = btn('Switch team', red)!;
  act(() => {
    b.click();
    b.click();
  });
  expect(fetchMock.mock.calls.filter((c) => c[0] === '/lol-lobby/v2/lobby/team/TEAM2')).toHaveLength(1);
});
