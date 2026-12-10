import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { forgetRanks, RANK_FRESH_MS, statsOf } from './Rank';

let lp = 100;

beforeEach(() => {
  forgetRanks();
  lp = 100;
  vi.useFakeTimers();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ queueMap: { RANKED_SOLO_5x5: { tier: 'MASTER', division: 'NA', leaguePoints: lp, wins: 10, losses: 9 } } })),
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('the rank of a player is asked to the client again once it is a minute old', async () => {
  expect((await statsOf('me'))!.RANKED_SOLO_5x5!.leaguePoints).toBe(100);
  lp = 121;
  expect((await statsOf('me'))!.RANKED_SOLO_5x5!.leaguePoints).toBe(100);
  expect(fetch).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(RANK_FRESH_MS + 1);
  expect((await statsOf('me'))!.RANKED_SOLO_5x5!.leaguePoints).toBe(121);
  expect(fetch).toHaveBeenCalledTimes(2);
});
