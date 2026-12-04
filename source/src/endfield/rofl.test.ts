import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { player, roflBytes, streamed } from '../test/rofl';
import { extractRofl, forgetMissing, loadRoflGames, parseRofl, readRofl, readRoflCache, ROFL_CACHE_KEY, roflUrl } from './rofl';

let store: Map<string, unknown>;
beforeEach(() => {
  store = new Map();
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  forgetMissing();
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete window.DataStore;
});

test('the stats of a ROFL2 replay are the JSON block at the end of the file, sized by its last 4 bytes', () => {
  const bytes = roflBytes([player({ SPELL1_CAST: '71' })]);
  const file = parseRofl(bytes.slice(0, 64), bytes.slice(bytes.length - 2000));
  expect(file).toMatchObject({ version: '16.23.841.8428', gameLength: 1800000 });
  expect(file!.players[0]!.SPELL1_CAST).toBe('71');
  expect(parseRofl(new Uint8Array(64), bytes)).toBeNull();
  expect(parseRofl(bytes.slice(0, 64), bytes.slice(bytes.length - 50))).toBeNull();
});

test('a replay is read through the plugins link as a stream, keeping only the tail of big files', async () => {
  const bytes = roflBytes([player({ PING: '23' })], 3 * 1024 * 1024);
  const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => (url === roflUrl('LA2-7.rofl') ? streamed(bytes) : new Response(null, { status: 404 })));
  vi.stubGlobal('fetch', fetchMock);
  const file = await readRofl('LA2-7.rofl');
  expect(file?.players[0]?.PING).toBe('23');
  expect(fetchMock.mock.calls[0]![0]).toBe('https://plugins/Endfield%20Replays/LA2-7.rofl');
  expect(fetchMock.mock.calls[0]![1]).toEqual({ cache: 'no-store' });
  expect(await readRofl('LA2-8.rofl')).toBeNull();
});

test('only your line and your lane opponent are kept; the opponent shares your position on the other team', () => {
  const file = parseRofl(...split(roflBytes([player({ PUUID: 'me', ENEMY_MISSING_PINGS: '4', RIOT_ID_GAME_NAME: 'Me' }), player({ PUUID: 'mate', TEAM_POSITION: 'UTILITY' }), player({ PUUID: 'foe', TEAM: '200', ENEMY_MISSING_PINGS: '1' })])))!;
  const game = extractRofl(file, 'me', 9)!;
  expect(game).toMatchObject({ id: 9, seconds: 1800, pos: 'BOTTOM' });
  expect(game.me.ENEMY_MISSING_PINGS).toBe(4);
  expect(game.opp?.ENEMY_MISSING_PINGS).toBe(1);
  expect(Object.keys(game.me)).not.toContain('RIOT_ID_GAME_NAME');
  expect(extractRofl(file, 'nobody', 9)).toBeNull();
});

const split = (b: Uint8Array): [Uint8Array, Uint8Array] => [b.slice(0, 64), b];

test('found replays are cached in the DataStore and missing ones are not asked twice in a session', async () => {
  const fetchMock = vi.fn(async (url: string) => (url === roflUrl('LA2-1.rofl') ? streamed(roflBytes([player({ PLAYERS_THAT_MUTED_ME: '2' })])) : new Response(null, { status: 404 })));
  vi.stubGlobal('fetch', fetchMock);
  const progress: Array<[number, number]> = [];
  const first = await loadRoflGames(
    [
      { id: 1, platform: 'LA2' },
      { id: 2, platform: 'LA2' },
      { id: 3, platform: '' },
    ],
    'me',
    (d, t) => progress.push([d, t]),
  );
  expect([...first.keys()]).toEqual([1]);
  expect(progress).toEqual([
    [0, 2],
    [1, 2],
  ]);
  expect(store.has(ROFL_CACHE_KEY)).toBe(true);
  expect(readRoflCache().get(1)?.me.PLAYERS_THAT_MUTED_ME).toBe(2);
  fetchMock.mockClear();
  const again = await loadRoflGames(
    [
      { id: 1, platform: 'LA2' },
      { id: 2, platform: 'LA2' },
    ],
    'me',
  );
  expect(again.get(1)?.me.PLAYERS_THAT_MUTED_ME).toBe(2);
  expect(fetchMock).not.toHaveBeenCalled();
  forgetMissing('LA2-2.rofl');
  await loadRoflGames([{ id: 2, platform: 'LA2' }], 'me');
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('a cache written with another key list is ignored', () => {
  store.set(ROFL_CACHE_KEY, { keys: 'OLD', games: [[1, 1800, 'TOP', [1], 0]] });
  expect(readRoflCache().size).toBe(0);
});
