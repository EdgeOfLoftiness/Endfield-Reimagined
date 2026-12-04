import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Lcu } from '../../lcu';
import { eogBlock, eogPlayer, fakeLcu, ready } from '../../test/fixtures';
import { Honor } from '../honor/Honor';
import { InGame } from '../ingame/InGame';
import { PostGame } from './PostGame';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const btn = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === text);
const calls = (url: string) => fetchMock.mock.calls.filter((c) => c[0] === url);
const withValues = (values: Partial<Record<keyof Lcu, unknown>>) => {
  const lcu = fakeLcu();
  for (const [k, v] of Object.entries(values)) (lcu[k as keyof Lcu] as { value: unknown }).value = v;
  return lcu;
};

const gameflow = { gameData: { queue: { description: 'Normal (Draft Pick)' }, playerChampionSelections: [] }, map: { name: "Summoner's Rift" } };

test('game: text per phase, map and queue', () => {
  for (const [phase, text] of [['GameStart', 'Starting the game'], ['InProgress', 'Game in progress'], ['WaitingForStats', 'Loading results']] as const) {
    act(() => render(<InGame lcu={withValues({ gameflowPhase: ready(phase), gameflowSession: ready(gameflow) })} />, root));
    expect(root.textContent).toContain(text);
    expect(root.textContent).toContain("Summoner's Rift");
    expect(root.textContent).toContain('Normal (Draft Pick)');
    expect(btn('Reconnect')).toBeUndefined();
  }
});

test('game: Reconnect shows Reconnect and calls the LCU', () => {
  act(() => render(<InGame lcu={withValues({ gameflowPhase: ready('Reconnect'), gameflowSession: ready(gameflow) })} />, root));
  act(() => btn('Reconnect')!.click());
  expect(calls('/lol-gameflow/v1/reconnect')).toHaveLength(1);
});

test('game: while spectating, every phase (loading, in progress, closed, waiting for stats) has Quit spectating, like the QUIT button of the client', async () => {
  for (const phase of ['GameStart', 'InProgress', 'Reconnect', 'WaitingForStats'] as const) {
    fetchMock.mockClear();
    act(() => render(<InGame lcu={withValues({ gameflowPhase: ready(phase), gameflowSession: ready(gameflow), spectating: ready(true) })} />, root));
    expect(root.querySelector('.rlc-ingame')!.getAttribute('data-spectating')).toBe('true');
    act(() => btn('Quit spectating')!.click());
    await settle();
    expect(calls('/lol-gameflow/v1/spectate/quit')).toHaveLength(1);
  }
  expect(root.textContent).toContain('Loading results');
  act(() => render(<InGame lcu={withValues({ gameflowPhase: ready('GameStart'), gameflowSession: ready(gameflow), spectating: ready(true) })} />, root));
  expect(root.textContent).toContain('Loading the spectator');
  act(() => render(<InGame lcu={withValues({ gameflowPhase: ready('Reconnect'), gameflowSession: ready(gameflow), spectating: ready(true) })} />, root));
  expect(root.textContent).toContain('The spectator closed');
  expect(btn('Reconnect')).toBeDefined();
});

test('game: a spectator game is recognised by its observer address too, even before the client flags it', () => {
  const observer = { ...gameflow, gameClient: { serverIp: '', serverPort: 0, observerServerIp: '1.2.3.4', observerServerPort: 80, running: true, visible: false } };
  act(() => render(<InGame lcu={withValues({ gameflowPhase: ready('GameStart'), gameflowSession: ready(observer) })} />, root));
  expect(btn('Quit spectating')).toBeDefined();
  const player = { ...gameflow, gameClient: { serverIp: '5.6.7.8', serverPort: 5000, observerServerIp: '1.2.3.4', observerServerPort: 80, running: true, visible: false } };
  act(() => render(<InGame lcu={withValues({ gameflowPhase: ready('InProgress'), gameflowSession: ready(player) })} />, root));
  expect(btn('Quit spectating')).toBeUndefined();
});

test('game: a game that failed to launch says so and Back acknowledges it, instead of an unknown screen with no way out', async () => {
  act(() => render(<InGame lcu={withValues({ gameflowPhase: ready('FailedToLaunch'), gameflowSession: ready(gameflow), spectating: ready(true) })} />, root));
  expect(root.textContent).toContain("The game couldn't start");
  expect(btn('Quit spectating')).toBeUndefined();
  act(() => btn('Back')!.click());
  await settle();
  expect(calls('/lol-gameflow/v1/ack-failed-to-launch')).toHaveLength(1);
});

const ally = (over = {}) => ({ puuid: 'p1', summonerName: '', championName: 'Ahri', championId: 103, skinSplashPath: '/s/ahri.jpg', role: '', botPlayer: false, ...over });

test('honor: allies and enemies; each click spends a vote; with no votes left, the ballot is sent', async () => {
  const lcu = withValues({
    honorBallot: ready({
      eligibleAllies: [ally(), ally({ puuid: 'p2', summonerId: 42, championName: 'Yasuo', summonerName: 'Zack' })],
      eligibleOpponents: [ally({ puuid: 'e1', summonerId: 7, championName: 'Zed', summonerName: 'Rival' })],
      votePool: { votes: 2 },
      honoredPlayers: [],
      gameId: 777,
    }),
  });
  lcu.name = async (p) => (p === 'p1' ? 'Fred' : null);
  act(() => render(<Honor lcu={lcu} />, root));
  await settle();
  const cards = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-honor-card')];
  expect(cards()).toHaveLength(3);
  expect(cards()[0]!.textContent).toContain('Fred');
  expect(root.querySelector('.rlc-honor-team[data-side="enemy"]')!.textContent).toContain('Rival');
  await act(async () => cards()[2]!.click());
  await settle();
  expect(JSON.parse(calls('/lol-honor/v1/honor')[0]![1].body)).toEqual({ recipientPuuid: 'e1', honorType: 'HEART' });
  expect(cards()[2]!.dataset.voted).toBe('true');
  expect(root.querySelector('.rlc-honor-votes')!.textContent).toBe('1 vote(s) left');
  expect(calls('/lol-honor/v1/ballot')).toHaveLength(0);
  await act(async () => cards()[1]!.click());
  await settle();
  expect(cards()[0]!.disabled).toBe(true);
  await act(async () => void (await new Promise((r) => setTimeout(r, 900))));
  expect(calls('/lol-honor/v1/ballot')).toHaveLength(1);
  expect(root.querySelectorAll('.rlc-honor-card')).toHaveLength(0);
});

test('end of game shows who honored you, with the enemy marked', async () => {
  const eog = eogBlock(true, me());
  eog.teams[1]!.players[0]!.puuid = 'foe';
  const lcu = postgame(eog);
  (lcu.honorRecognition as { value: unknown }).value = ready([{ senderPuuid: 'foe', honorCategory: 'HEART', voterRelationship: 'STRANGER' }, { senderPuuid: '', honorCategory: 'HEART', voterRelationship: '' }]);
  act(() => render(<PostGame lcu={lcu} />, root));
  await settle();
  const row = root.querySelector('.rlc-pg-honors')!;
  expect(row.querySelector('small')!.textContent).toBe('Honored by 2');
  expect([...row.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['BobEnemy', 'Anonymous']);
});

test('honor without a ballot shows waiting', () => {
  act(() => render(<Honor lcu={withValues({ honorBallot: ready(null) })} />, root));
  expect(root.textContent).toContain('Waiting');
});

const routes = (map: Record<string, unknown>) =>
  fetchMock.mockImplementation(async (url: string) => (url in map ? new Response(JSON.stringify(map[url]), { status: 200 }) : new Response(null, { status: 204 })));
const me = () =>
  eogPlayer({
    puuid: 'me', isLocalPlayer: true,
    stats: { CHAMPIONS_KILLED: 8, NUM_DEATHS: 2, ASSISTS: 11, MINIONS_KILLED: 190, NEUTRAL_MINIONS_KILLED: 24, TOTAL_DAMAGE_DEALT_TO_CHAMPIONS: 31000, GOLD_EARNED: 12500, VISION_SCORE: 42 },
  });
const session = (gameMode = 'CLASSIC') => ({ gameData: { gameId: 3200000001, queue: { id: 420, description: 'Ranked Solo/Duo', gameMode } } });
const postgame = (eog: unknown, gameMode = 'CLASSIC') => withValues({ endOfGame: ready(eog), gameflowSession: ready(session(gameMode)) });

test('post-game: Victory headline, champion, queue, duration, your numbers and your podium place in the game', async () => {
  const eog = eogBlock(true, me());
  eog.teams[1]!.players.push(eogPlayer({ teamId: 200 }), eogPlayer({ teamId: 200, stats: { VISION_SCORE: 60 } }));
  act(() => render(<PostGame lcu={postgame(eog)} />, root));
  await settle();
  expect(root.querySelector('.rlc-postgame')!.getAttribute('data-result')).toBe('win');
  expect(root.querySelector('.rlc-pg-result')!.textContent).toBe('Victory');
  const head = root.querySelector('.rlc-pg-head')!.textContent!;
  for (const text of ['Ahri', 'Ranked Solo/Duo', '28:41', '8/2/11', '214', '31,000', '42']) expect(head).toContain(text);
  expect([...root.querySelectorAll('.rlc-pg-numbers small')].map((s) => s.textContent)).toEqual(['#1 in the game', '#1 in the game', '#1 in the game', '#2 in the game']);
  expect(root.querySelector<HTMLElement>('.rlc-pg-bg')!.style.backgroundImage).toContain('/s/ahri.jpg');
});

test('post-game: the profile scoreboard already open, your row marked; Charts shows damage per player', async () => {
  act(() => render(<PostGame lcu={postgame(eogBlock(false, me()))} />, root));
  await settle();
  expect(root.querySelector('.rlc-pg-result')!.textContent).toBe('Defeat');
  const board = root.querySelector('.rlc-pg-board')!;
  expect(board.querySelectorAll('table.rlc-md-board')).toHaveLength(2);
  expect(board.textContent).toContain('Zack');
  expect(board.textContent).toContain('Bob');
  const mine = board.querySelector('tr[data-me="true"]')!;
  expect(mine.textContent).toContain('Fred');
  expect(mine.querySelectorAll('.rlc-md-item')).toHaveLength(7);
  act(() => btn('Charts')!.click());
  expect(root.querySelectorAll('.rlc-md-bars li')).toHaveLength(3);
});

test('post-game: highlights mark the best of the winning team and the top numbers', async () => {
  act(() => render(<PostGame lcu={postgame(eogBlock(false, me()))} />, root));
  await settle();
  const marks = [...root.querySelectorAll('.rlc-pg-marks li')].map((li) => li.textContent);
  expect(marks[0]).toBe('Best of the gameBob');
  expect(marks[1]).toBe('Most damageFred');
});

test('post-game: progress with account XP, LP from the notice of this match and mastery', async () => {
  routes({
    '/lol-ranked/v1/current-lp-change-notification': { gameId: 3200000001, queueType: 'RANKED_SOLO_5x5', tier: 'GOLD', division: 'II', leaguePoints: 61, leaguePointsDelta: 21 },
    '/lol-end-of-game/v1/champion-mastery-updates': { level: 7, pointsGained: 1240, hasLeveledUp: false, pointsSinceLastLevelBeforeGame: 2000, pointsUntilNextLevelAfterGame: 6760, grade: 'S' },
  });
  act(() => render(<PostGame lcu={postgame(eogBlock(true, me()))} />, root));
  await settle();
  const progress = root.querySelector('.rlc-pg-progress')!.textContent!;
  for (const text of ['level 212', '+240 XP', 'Gold II 61 LP', '+21 LP', 'level 7 · S', '+1,240 points']) expect(progress).toContain(text);
  const meters = [...root.querySelectorAll<HTMLElement>('.rlc-pg-meter i')].map((i) => i.style.width);
  expect(meters).toEqual(['60%', '61%', '32.4%']);
});

test('post-game: the LP notice of another match does not show', async () => {
  routes({ '/lol-ranked/v1/current-lp-change-notification': { gameId: 1, tier: 'GOLD', division: 'II', leaguePoints: 40, leaguePointsDelta: -18 } });
  act(() => render(<PostGame lcu={postgame(eogBlock(true, me()))} />, root));
  await settle();
  expect(root.textContent).not.toContain('-18');
});

test('post-game: the match from the history, when it arrives, counts on the scoreboard', async () => {
  routes({
    '/lol-match-history/v1/games/3200000001': {
      gameId: 3200000001, queueId: 420, gameDuration: 1721, gameCreation: 0,
      participants: [
        { participantId: 1, teamId: 100, championId: 103, stats: { kills: 8, deaths: 2, assists: 11, win: true } },
        { participantId: 6, teamId: 200, championId: 238, stats: { win: false } },
      ],
      participantIdentities: [
        { participantId: 1, player: { gameName: 'Fred', puuid: 'me' } },
        { participantId: 6, player: { gameName: 'Cody' } },
      ],
    },
  });
  act(() => render(<PostGame lcu={postgame(eogBlock(true, me()))} />, root));
  await settle();
  expect(root.querySelector('.rlc-pg-board')!.textContent).toContain('Cody');
});

test('post-game: actions for all other players in a floating menu (the scoreboard does not clip it) and a card on the name', async () => {
  root.id = 'rlc-root';
  const eog = eogBlock(false, me());
  eog.teams[0]!.players[1]!.summonerId = 77;
  act(() => render(<PostGame lcu={postgame(eog)} />, root));
  await settle();
  const cells = [...root.querySelectorAll('.rlc-pg-board .rlc-md-name')];
  expect(cells.map((td) => !!td.querySelector('.rlc-col-menu'))).toEqual([false, true, true]);
  expect(cells.every((td) => !!td.querySelector('.rlc-phover'))).toBe(true);
  act(() => cells[1]!.querySelector<HTMLButtonElement>('.rlc-col-menu')!.click());
  const menu = root.querySelector(':scope > .rlc-menu[data-floating]')!;
  expect([...menu.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['View profile', 'Invite to play', 'Add', 'Report']);
  root.removeAttribute('id');
});

test('end of game: who from the party is back in the lobby and who left show next to Play again', async () => {
  const lcu = withValues({ endOfGame: ready(eogBlock(true)), eogParty: ready({ readyPlayers: ['p-zack'], leftPlayers: ['p-rival'], eogPlayers: [], partySize: 3 }) });
  lcu.name = async (p) => ({ 'p-zack': 'Zack', 'p-rival': 'Bob' })[p] ?? null;
  act(() => render(<PostGame lcu={lcu} />, root));
  await settle();
  const party = root.querySelector('.rlc-pg-party')!;
  expect(party.querySelector('[data-state="back"]')!.textContent).toBe('Back in lobby:Zack');
  expect(party.querySelector('[data-state="left"]')!.textContent).toBe('Left:Bob');
});

test('end of game without a party: no lobby info', async () => {
  act(() => render(<PostGame lcu={withValues({ endOfGame: ready(eogBlock(true)), eogParty: ready({ readyPlayers: [], leftPlayers: [], eogPlayers: [], partySize: 0 }) })} />, root));
  await settle();
  expect(root.querySelector('.rlc-pg-party')).toBeNull();
});
