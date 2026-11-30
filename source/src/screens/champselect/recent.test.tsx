import { afterEach, expect, test, vi } from 'vitest';
import { clearRecentCache, recentOf, summarize } from './recent';

afterEach(() => vi.unstubAllGlobals());

test('recent games: summed KDA, most played lane (bot support is support), games without data left out', () => {
  const g = (k: number, d: number, a: number, lane: string, role = 'SOLO') => ({ participants: [{ stats: { kills: k, deaths: d, assists: a }, timeline: { lane, role } }] });
  expect(summarize([g(5, 2, 5, 'BOTTOM', 'DUO_SUPPORT'), g(1, 3, 10, 'BOTTOM', 'DUO_SUPPORT'), g(10, 0, 0, 'MIDDLE'), {}])).toEqual({ kda: 31 / 5, lane: 'UTILITY', games: 3 });
  expect(summarize([g(3, 0, 1, 'NONE')])).toEqual({ kda: 4, lane: null, games: 1 });
  expect(summarize([])).toEqual({ kda: null, lane: null, games: 0 });
});

test('history cached per puuid', async () => {
  clearRecentCache();
  const f = vi.fn().mockResolvedValue(new Response(JSON.stringify({ games: { games: [{ participants: [{ stats: { kills: 1, deaths: 1, assists: 1 }, timeline: { lane: 'TOP' } }] }] } }), { status: 200 }));
  vi.stubGlobal('fetch', f);
  expect(await recentOf('p 1')).toEqual({ kda: 2, lane: 'TOP', games: 1 });
  await recentOf('p 1');
  expect(f).toHaveBeenCalledTimes(1);
  expect(f).toHaveBeenCalledWith('/lol-match-history/v1/products/lol/p%201/matches?begIndex=0&endIndex=20');
});
