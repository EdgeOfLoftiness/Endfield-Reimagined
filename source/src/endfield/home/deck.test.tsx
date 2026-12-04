import { signal } from '@preact/signals';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { Home } from '../../screens/home/Home';
import type { Game } from '../../screens/profile/data';
import { DEFAULT_PREFS, prefs } from '../../shell/prefs';
import { fakeLcu, queue, ready } from '../../test/fixtures';
import { Deck, deckDate, forgetDeckNames } from './Deck';
import {
  endsIn, ladderValue, LP_LOG_KEY, lpToday, noteLp, operations, ordersOf, playTime, readLpLog, recentChamps, recordLp, startOfDay, streakOf, todayOf,
  type LpMark, type RawMission,
} from './deckData';

const NOW = new Date(2026, 11, 1, 18, 0, 0).getTime();
const HOUR = 3_600_000;
const ME = 'me-puuid';

function game(id: number, champ: number, win: boolean, hoursAgo: number, over: Partial<Game> = {}, stats: Record<string, number> = {}): Game {
  return {
    gameId: id,
    queueId: 420,
    gameDuration: 1800,
    gameCreation: NOW - hoursAgo * HOUR,
    participantIdentities: [
      { participantId: 1, player: { puuid: 'other' } },
      { participantId: 2, player: { puuid: ME } },
    ],
    participants: [
      { participantId: 1, championId: 1, teamId: 100, stats: { win: !win } },
      { participantId: 2, championId: champ, teamId: 200, stats: { win, kills: 6, deaths: 2, assists: 4, totalMinionsKilled: 180, neutralMinionsKilled: 20, ...stats } },
    ],
    ...over,
  } as Game;
}

const HISTORY = [game(4, 202, false, 30), game(1, 202, true, 1), game(2, 222, false, 3), game(3, 202, true, 5, { gameDuration: 120 }), game(5, 51, true, 26), game(6, 202, true, 8)];

let host: HTMLElement;
let store: Map<string, unknown>;
beforeEach(() => {
  setLocale('en_US');
  store = new Map();
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  host = document.body.appendChild(document.createElement('div'));
  prefs.value = DEFAULT_PREFS;
  forgetDeckNames();
});
afterEach(() => {
  render(null, host);
  host.remove();
  vi.unstubAllGlobals();
  delete window.DataStore;
  prefs.value = DEFAULT_PREFS;
});

test('operations: finds the player in each game, marks remakes and sorts newest first', () => {
  const ops = operations(HISTORY, ME);
  expect(ops.map((o) => o.id)).toEqual([1, 2, 3, 6, 5, 4]);
  expect(ops[0]).toMatchObject({ champ: 202, win: true, k: 6, d: 2, a: 4, cs: 200, seconds: 1800, queueId: 420, remake: false });
  expect(ops.find((o) => o.id === 3)!.remake).toBe(true);
  expect(operations([game(9, 1, true, 1, { participantIdentities: [] })], ME)).toEqual([]);
  expect(operations(null, ME)).toEqual([]);
});

test('today counts only games since local midnight, without remakes; form runs oldest to newest', () => {
  const today = todayOf(operations(HISTORY, ME), NOW);
  expect(today).toEqual({ games: 3, wins: 2, losses: 1, seconds: 5400, form: [true, false, true] });
  expect(startOfDay(NOW)).toBe(new Date(2026, 11, 1).getTime());
  expect(todayOf([], NOW)).toEqual({ games: 0, wins: 0, losses: 0, seconds: 0, form: [] });
});

test('streak and recent champions skip remakes', () => {
  expect(streakOf(operations(HISTORY, ME))).toEqual({ win: true, count: 1 });
  expect(streakOf(operations([game(1, 1, false, 1), game(2, 1, false, 2), game(3, 1, false, 3), game(4, 1, true, 4)], ME))).toEqual({ win: false, count: 3 });
  expect(streakOf([])).toBeNull();
  const champs = recentChamps(operations(HISTORY, ME));
  expect(champs.map((c) => [c.id, c.games, c.wins, c.rate])).toEqual([[202, 3, 2, 67], [51, 1, 1, 100], [222, 1, 0, 0]]);
  expect(champs[0]!.kda).toBe(5);
});

test('ladder value puts every division on one LP scale, apex tiers share it', () => {
  expect(ladderValue({ tier: 'IRON', division: 'IV', leaguePoints: 0 })).toBe(0);
  expect(ladderValue({ tier: 'GOLD', division: 'II', leaguePoints: 40 })).toBe(3 * 400 + 200 + 40);
  expect(ladderValue({ tier: 'DIAMOND', division: 'I', leaguePoints: 99 })).toBe(6 * 400 + 300 + 99);
  expect(ladderValue({ tier: 'MASTER', division: 'I', leaguePoints: 120 })).toBe(2800 + 120);
  expect(ladderValue({ tier: 'CHALLENGER', leaguePoints: 1500 })).toBe(2800 + 1500);
  expect(ladderValue({ tier: 'NONE' })).toBeNull();
  expect(ladderValue(undefined)).toBeNull();
});

test('the LP log only grows on changes, forgets old days, and today is measured from the last mark before midnight', () => {
  const gold = (lp: number, division = 'II') => ({ queueMap: { RANKED_SOLO_5x5: { tier: 'GOLD', division, leaguePoints: lp } } });
  let log: LpMark[] = [{ t: NOW - 20 * 86_400_000, q: 'RANKED_SOLO_5x5', v: 1 }];
  log = noteLp(log, gold(40), NOW - 20 * HOUR);
  expect(log).toHaveLength(1);
  log = noteLp(log, gold(40), NOW - 19 * HOUR);
  expect(log).toHaveLength(1);
  log = noteLp(log, gold(62), NOW - 2 * HOUR);
  log = noteLp(log, gold(5, 'I'), NOW - HOUR);
  expect(log.map((m) => m.v)).toEqual([1440, 1462, 1505]);
  expect(lpToday(log, 'RANKED_SOLO_5x5', NOW)).toBe(65);
  expect(lpToday(log, 'RANKED_FLEX_SR', NOW)).toBeNull();
  const fresh = noteLp([], gold(40), NOW - HOUR);
  expect(lpToday(fresh, 'RANKED_SOLO_5x5', NOW)).toBe(0);
  expect(lpToday(noteLp(fresh, gold(58), NOW), 'RANKED_SOLO_5x5', NOW)).toBe(18);
});

test('recordLp keeps the log in the DataStore and ignores junk', () => {
  store.set(LP_LOG_KEY, [{ t: NOW - HOUR, q: 'RANKED_SOLO_5x5', v: 1440 }, 'junk', { t: 'x' }]);
  expect(readLpLog()).toHaveLength(1);
  const next = recordLp({ queueMap: { RANKED_SOLO_5x5: { tier: 'GOLD', division: 'II', leaguePoints: 52 } } }, NOW);
  expect(next.map((m) => m.v)).toEqual([1440, 1452]);
  expect(store.get(LP_LOG_KEY)).toEqual(next);
  store.set(LP_LOG_KEY, 'broken');
  expect(readLpLog()).toEqual([]);
});

const mission = (id: string, loc: string, text: string, cur: number, total: number, hours: number, over: Partial<RawMission> = {}): RawMission => ({
  id,
  status: 'PENDING',
  startTime: NOW - 86_400_000,
  endTime: NOW + hours * HOUR,
  sequence: 1,
  display: { locations: [loc] },
  objectives: [{ description: text, progress: { currentProgress: cur, totalCount: total } }],
  ...over,
});

test('orders: only open daily and weekly missions with one readable objective, dailies first, at most three', () => {
  const list = [
    mission('w1', 'LOL_MAYHEM_WEEKLY', 'Play 10 games of Mayhem', 4, 10, 30),
    mission('d1', 'LOL_CLASSIC_DAILY', 'Win 1 game of Classic Rift', 0, 1, 9),
    mission('dnt', 'LOL_CLASSIC_WEEKLY', 'DNT - Play game as Classic Aatrox', 0, 1, 30),
    mission('dnt2', 'LOL_WEEKLY', '(DNT) Play 8-10 minutes', 0, 1, 30),
    mission('many', 'LOL_WEEKLY', 'Heal allies', 0, 1, 30, { objectives: [{ description: 'a' }, { description: 'b' }] }),
    mission('done', 'LOL_WEEKLY', 'Heal allies', 5, 5, 30),
    mission('event', 'LOL_EVENTS', 'Acquire Platinum Record', 0, 1, 900),
    mission('upcoming', 'LOL_CLASSIC_DAILY', 'Win 2 games', 0, 2, 30, { status: 'UPCOMING' }),
    mission('later', 'LOL_CLASSIC_DAILY', 'Win 2 games', 0, 2, 30, { startTime: NOW + HOUR }),
    mission('gone', 'LOL_CLASSIC_DAILY', 'Win 2 games', 0, 2, -1),
    mission('w2', 'LOL_WEEKLY', 'Heal or shield 5,000 damage on allies', 1850, 5000, 150),
    mission('d2', 'LOL_MAYHEM_DAILY', 'Play a game as a Marksman or Tank', 0, 1, 9, { sequence: 2 }),
  ];
  const orders = ordersOf(list, NOW);
  expect(orders.map((o) => [o.id, o.kind, o.mode, o.current, o.total])).toEqual([
    ['d1', 'DAILY', 'CLASSIC', 0, 1],
    ['d2', 'DAILY', 'MAYHEM', 0, 1],
    ['w1', 'WEEKLY', 'MAYHEM', 4, 10],
  ]);
  expect(ordersOf(null, NOW)).toEqual([]);
  expect(ordersOf([mission('w2', 'LOL_WEEKLY', 'Heal', 1, 5, 150)], NOW)[0]).toMatchObject({ kind: 'WEEKLY', mode: '' });
});

test('time labels', () => {
  expect(endsIn(NOW + 45 * 60000, NOW)).toBe('45M');
  expect(endsIn(NOW + 9 * HOUR, NOW)).toBe('9H');
  expect(endsIn(NOW + 150 * HOUR, NOW)).toBe('6D');
  expect(endsIn(NOW - HOUR, NOW)).toBe('0M');
  expect(playTime(25 * 60)).toBe('25M');
  expect(playTime(125 * 60)).toBe('2H 05M');
  expect(deckDate(NOW)).toBe('TUE 01 DEC');
});

const RANKED = {
  queueMap: {
    RANKED_SOLO_5x5: { tier: 'GOLD', division: 'II', leaguePoints: 64, wins: 30, losses: 20 },
    RANKED_FLEX_SR: { tier: 'SILVER', division: 'I', leaguePoints: 23, wins: 5, losses: 6 },
  },
  seasons: {},
};

function stubFetch(over: Record<string, unknown> = {}) {
  const routes: Record<string, unknown> = {
    '/lol-ranked/v1/current-ranked-stats': RANKED,
    '/lol-missions/v1/missions': [mission('d1', 'LOL_CLASSIC_DAILY', 'Win 1 game of Classic Rift', 0, 1, 9)],
    [`/lol-match-history/v1/products/lol/${ME}/matches`]: { games: { games: HISTORY } },
    '/lol-game-data/assets/v1/champion-summary.json': [{ id: 202, name: 'Jhin' }, { id: 222, name: 'Jinx' }, { id: 51, name: 'Caitlyn' }],
    '/lol-game-data/assets/v1/champions/202.json': { id: 202, name: 'Jhin', skins: [{ id: 202000, name: 'Jhin', isBase: true, splashPath: '/jhin-centered.jpg', uncenteredSplashPath: '/jhin.jpg' }] },
    ...over,
  };
  const fetch = vi.fn(async (url: string) => {
    const path = url.split('?')[0]!;
    return path in routes && routes[path] !== undefined ? Response.json(routes[path]) : new Response(null, { status: 404 });
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

const settle = async () => {
  for (let round = 0; round < 3; round++)
    await act(async () => {
      for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 0));
    });
};

const summoner = { puuid: ME, gameName: 'Hins', tagLine: 'LAS', summonerLevel: 312, xpSinceLastLevel: 600, xpUntilNextLevel: 1800 };
const deckLcu = () => fakeLcu({ currentSummoner: signal(ready(summoner)), queues: signal(ready([queue({ id: 420, name: 'Ranked Solo/Duo', shortName: 'Ranked Solo/Duo', description: 'Ranked Solo/Duo', gameMode: 'CLASSIC' })])) });

test('deck: who you are, your rank, today, the last game, recent form and orders', async () => {
  const fetch = stubFetch();
  const onProfile = vi.fn();
  const onEvents = vi.fn();
  act(() => render(<Deck lcu={deckLcu()} onProfile={onProfile} onEvents={onEvents} now={() => NOW} />, host));
  await settle();
  expect(fetch.mock.calls.map((c) => c[0])).toContain(`/lol-match-history/v1/products/lol/${ME}/matches?begIndex=0&endIndex=20`);
  expect(host.querySelector('.ef-deck-kicker')!.textContent).toBe('COMMAND DECK  //  TUE 01 DEC');
  expect(host.querySelector('.ef-deck-id h1')!.textContent).toBe('Hins#LAS');
  expect(host.querySelector('.ef-deck-level')!.textContent).toContain('LV 312');
  expect(host.querySelector('.ef-deck-level small')!.textContent).toBe('600 / 2,400 XP');

  const rank = host.querySelector('.ef-deck-rank')!;
  expect(rank.querySelector('.ef-deck-head span')!.textContent).toBe('RANKED  //  SOLO/DUO');
  expect(rank.querySelector('.ef-deck-rank-text b')!.textContent).toMatch(/gold ii/i);
  expect(rank.querySelector('strong')!.textContent).toBe('64 LP');
  expect(rank.querySelector('.ef-deck-rank-text small')!.textContent).toBe('30W 20L · 60%');
  expect(rank.querySelector('.ef-deck-other')!.textContent).toMatch(/FLEX.*Silver I · 23 LP/i);
  expect(store.get(LP_LOG_KEY)).toHaveLength(2);

  const today = [...host.querySelectorAll('.ef-deck-today dd')].map((d) => d.textContent);
  expect(today).toEqual(['3', '2W 1L', '±0', '1H 30M']);
  expect(host.querySelectorAll('.ef-deck-today .ef-deck-pips i')).toHaveLength(3);

  const last = host.querySelector<HTMLButtonElement>('.ef-deck-last')!;
  expect(last.dataset.result).toBe('victory');
  expect(last.querySelector('.ef-deck-champ')!.textContent).toBe('JhinRanked Solo/Duo');
  expect(last.querySelector('.ef-deck-head span')!.textContent).toBe('LAST OPERATION  //  30M AGO');
  expect(last.querySelector<HTMLElement>('.ef-deck-splash')!.style.backgroundImage).toBe('url("/jhin.jpg")');
  act(() => last.click());
  expect(onProfile).toHaveBeenCalledTimes(1);

  expect(host.querySelector('.ef-deck-recent .ef-deck-head span')!.textContent).toBe('RECENT  //  LAST 5');
  expect([...host.querySelectorAll('.ef-deck-champs b')].map((b) => b.textContent)).toEqual(['Jhin', 'Caitlyn', 'Jinx']);

  const orders = host.querySelector('.ef-deck-orders')!;
  expect(orders.querySelector('.ef-deck-order-list b')!.textContent).toBe('Win 1 game of Classic Rift');
  expect(orders.querySelector('small')!.textContent).toBe('0/1 · ENDS IN 9H');
  act(() => orders.querySelector<HTMLButtonElement>('.ef-deck-link')!.click());
  expect(onEvents).toHaveBeenCalledTimes(1);
});

test('deck: LP gained today shows next to the rank and in the session; a losing streak suggests a break', async () => {
  store.set(LP_LOG_KEY, [{ t: NOW - 20 * HOUR, q: 'RANKED_SOLO_5x5', v: 1200 + 200 + 30 }]);
  const losing = [game(1, 202, false, 1), game(2, 202, false, 2), game(3, 202, false, 3)];
  stubFetch({ [`/lol-match-history/v1/products/lol/${ME}/matches`]: { games: { games: losing } } });
  act(() => render(<Deck lcu={deckLcu()} now={() => NOW} />, host));
  await settle();
  expect(host.querySelector('.ef-deck-rank em')!.textContent).toBe('+34 TODAY');
  expect(host.querySelector('.ef-deck-today dd[data-sign="up"]')!.textContent).toBe('+34');
  expect(host.querySelector('.ef-deck-streak')!.textContent).toBe('3 LOSSES IN A ROW  //  TAKE A BREAK');
  expect(host.querySelector<HTMLElement>('.ef-deck-last')!.dataset.result).toBe('defeat');
});

test('deck: unranked, no games and no orders read as plain states; nothing breaks while loading', async () => {
  stubFetch({ '/lol-ranked/v1/current-ranked-stats': { queueMap: { RANKED_SOLO_5x5: { tier: 'NONE' } } }, '/lol-missions/v1/missions': [], [`/lol-match-history/v1/products/lol/${ME}/matches`]: { games: { games: [] } } });
  act(() => render(<Deck lcu={deckLcu()} onEvents={() => {}} now={() => NOW} />, host));
  expect(host.querySelectorAll('.ef-dos-scan').length).toBeGreaterThan(0);
  await settle();
  expect(host.querySelector('.ef-deck-rank .ef-deck-empty')!.textContent).toBe('UNRANKED · PLAY RANKED TO BE PLACED');
  expect(host.querySelector('.ef-deck-today .ef-deck-empty')!.textContent).toBe('NO OPERATIONS YET TODAY');
  expect(host.querySelector('.ef-deck-last .ef-deck-empty')!.textContent).toBe('NO OPERATIONS ON RECORD');
  expect(host.querySelector('.ef-deck-orders .ef-deck-empty')!.textContent).toBe('NO OPEN ORDERS');
  expect(host.querySelector('.ef-deck-link')!.textContent).toBe('EVENTS ›');
  expect(host.querySelectorAll('.ef-deck-rank .ef-deck-link')).toHaveLength(0);
});

test('home: the deck is the default view; Bulletin brings back Riot’s featured page and is remembered', async () => {
  stubFetch();
  act(() => render(<Home version="16.23.1.1" locale="en_US" onPlay={() => {}} lcu={deckLcu()} />, host));
  await settle();
  const home = host.querySelector<HTMLElement>('.rlc-home')!;
  expect(home.dataset.view).toBe('deck');
  expect(host.querySelector('.ef-deck')).not.toBeNull();
  const views = [...host.querySelectorAll<HTMLButtonElement>('.rlc-home-views button')];
  expect(views.map((b) => [b.textContent, b.getAttribute('aria-pressed')])).toEqual([
    ['Deck', 'true'],
    ['Bulletin', 'false'],
  ]);
  act(() => views[1]!.click());
  expect(prefs.value.homeView).toBe('bulletin');
  expect(store.get('rlc.prefs')).toMatchObject({ homeView: 'bulletin' });
  expect(host.querySelector('.ef-deck')).toBeNull();
  expect(home.dataset.view).toBe('bulletin');
});

test('home without the client data keeps the featured page and shows no view switch', () => {
  stubFetch();
  act(() => render(<Home version="16.23.1.1" locale="en_US" onPlay={() => {}} />, host));
  expect(host.querySelector('.rlc-home-views')).toBeNull();
  expect(host.querySelector('.ef-deck')).toBeNull();
  expect(host.querySelector<HTMLElement>('.rlc-home')!.dataset.view).toBeUndefined();
});
