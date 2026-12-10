import { expect, test } from 'vitest';
import { BLANK_SYMBOL, CASE_ODDS, CENTRE_MAX, EDGE_MAX, EDGE_SPREAD, LEAD, MISS_SYMBOL, RARE_RANK, RARE_SYMBOL, SETTLE_MS, decoyCells, mystery, poolOf, prizeCell, rankOf, ranked, rareCell, reelAt, besideOf, reelSpin, restOf, rng, rollRank, sideOf, spinEnd, stripOf, type Prize } from './spin';

const prize = (name: string, rank: number, art = `/t/${name}.png`): Prize => ({ name, art, rank });

test('the seeded generator repeats itself and stays inside 0..1', () => {
  const a = rng(7);
  const b = rng(7);
  const first = Array.from({ length: 50 }, a);
  expect(Array.from({ length: 50 }, b)).toEqual(first);
  expect(first.every((n) => n >= 0 && n < 1)).toBe(true);
  expect(new Set(first).size).toBeGreaterThan(40);
});

test('prizes are ordered best rarity first and the top ones stay hidden on the reel', () => {
  const common = prize('common', -1);
  const epic = prize('epic', 0);
  const legend = prize('legend', 1);
  expect(ranked([common, legend, epic]).map((p) => p.name)).toEqual(['legend', 'epic', 'common']);
  expect(ranked([])).toEqual([]);
  expect(rankOf({ name: 'plain' })).toBe(-1);
  expect(rankOf({ name: 'old', chase: true })).toBe(2);
  expect(mystery({ name: 'm', rank: 2 })).toBe(true);
  expect(mystery({ name: 'old', chase: true })).toBe(true);
  expect(mystery(legend)).toBe(false);
  expect(mystery(null)).toBe(false);
});

test('the reel mostly rests against either edge of the winning card, rarely near its centre', () => {
  const rests = Array.from({ length: 400 }, (_, seed) => restOf(rng(seed)));
  expect(rests.every((r) => Math.abs(r) <= EDGE_MAX)).toBe(true);
  const edge = rests.filter((r) => Math.abs(r) >= EDGE_MAX - EDGE_SPREAD);
  const centre = rests.filter((r) => Math.abs(r) <= CENTRE_MAX);
  expect(edge.length + centre.length).toBe(rests.length);
  expect(edge.length).toBeGreaterThan(rests.length * 0.72);
  expect(centre.length).toBeGreaterThan(rests.length * 0.08);
  expect(edge.filter((r) => Math.abs(r) > 0.4).length).toBeGreaterThan(edge.length * 0.5);
  expect(rests.filter((r) => r < 0).length).toBeGreaterThan(rests.length * 0.4);
  expect(rests.filter((r) => r > 0).length).toBeGreaterThan(rests.length * 0.4);
});

test('the reel eases out and crawls for a long time before it stops', () => {
  const spin = reelSpin(rng(3));
  expect(reelAt(-5, spin)).toBe(0);
  let last = 0;
  for (let ms = 0; ms <= spin.ms; ms += 50) {
    const p = reelAt(ms, spin);
    expect(p).toBeGreaterThanOrEqual(last);
    last = p;
  }
  expect(reelAt(spin.ms, spin)).toBeCloseTo(spin.cells + spin.rest, 5);
  expect(reelAt(spinEnd(spin), spin)).toBe(spin.cells + spin.rest);
  expect(Math.round(reelAt(spinEnd(spin), spin))).toBe(spin.cells);
  expect(spinEnd(spin)).toBe(spin.ms + SETTLE_MS);
  expect(reelAt(spin.ms * 0.5, spin)).toBeGreaterThan(spin.cells * 0.85);
  const left = (before: number) => spin.cells + spin.rest - reelAt(spin.ms - before, spin);
  expect(left(spin.creepMs)).toBeCloseTo(spin.creep, 5);
  expect(left(5000)).toBeGreaterThan(0.4);
  expect(left(3000)).toBeGreaterThan(0.1);
  expect(left(1500)).toBeLessThan(0.03);
  expect(left(1500)).toBeGreaterThan(0.015);
  const main = spin.ms - spin.creepMs;
  const before = reelAt(main, spin) - reelAt(main - 10, spin);
  const after = reelAt(main + 10, spin) - reelAt(main, spin);
  expect(before / after).toBeGreaterThan(0.9);
  expect(before / after).toBeLessThan(1.1);
  expect(reelAt(spin.ms * 0.75, spin)).toBeLessThan(spin.cells + spin.rest - 0.2);
  const early = reelAt(200, spin) - reelAt(0, spin);
  const late = reelAt(spin.ms, spin) - reelAt(spin.ms - 200, spin);
  expect(early).toBeGreaterThan(late * 10);
});

test('cards get a rarity: the real one when known, rolled once per item otherwise', () => {
  const pool = poolOf(['/a.png', { art: '/b.png', rank: 1 }, '/a.png', '', { art: '/c.png' }], rng(4));
  expect(pool.map((c) => c.art)).toEqual(['/a.png', '/b.png', '/a.png', '/c.png']);
  expect(pool[1]!.rank).toBe(1);
  expect(pool[2]).toBe(pool[0]);
  expect(pool.every((c) => typeof c.rank === 'number')).toBe(true);
  const random = rng(8);
  const rolls = Array.from({ length: 400 }, () => rollRank(random));
  expect(rolls.every((r) => CASE_ODDS.some(([, rank]) => rank === r))).toBe(true);
  expect(rolls.filter((r) => r === -1).length).toBeGreaterThan(rolls.filter((r) => r >= 0).length);
  expect(prizeCell(null)).toEqual({ symbol: MISS_SYMBOL, rank: -1 });
  expect(prizeCell({ name: 'art', art: '/x.png', rank: 1 })).toEqual({ art: '/x.png', rank: 1 });
  expect(prizeCell({ name: 'no art', rank: 0 })).toEqual({ symbol: BLANK_SYMBOL, rank: 0 });
});

test('the strip carries the result on its landing card between the two cards chosen to sit beside it', () => {
  const pool = poolOf(['/a.png', '/b.png', '/c.png', '/d.png', '/e.png', '/won.png'], rng(1));
  const final = prizeCell(prize('won', 1, '/won.png'));
  const spin = reelSpin(rng(2));
  const at = LEAD + spin.cells;
  const side = sideOf(spin);
  expect(side).toBe(Math.sign(spin.rest));
  for (let seed = 0; seed < 25; seed++) {
    const belt = stripOf(final, spin, pool, rng(seed), { lean: rareCell(), far: null });
    expect(belt[at]).toEqual(final);
    expect(belt[at + side]).toEqual({ symbol: RARE_SYMBOL, hot: true, rank: RARE_RANK });
    expect([-2, -side, 2].some((n) => belt[at + n]!.hot)).toBe(false);
    expect(belt.length).toBeGreaterThanOrEqual(at + LEAD);
    expect(belt.every((c) => typeof c.rank === 'number')).toBe(true);
    expect(belt.filter((c) => c.art === '/won.png')).toHaveLength(1);
    expect(belt.some((c) => c.symbol && c.symbol !== RARE_SYMBOL)).toBe(false);
  }
  const plain = stripOf(final, spin, pool, rng(3), { lean: null, far: null });
  expect([-2, -1, 1, 2].some((n) => plain[at + n]!.hot)).toBe(false);
  const both = stripOf(final, spin, pool, rng(3), { lean: { art: '/lean.png', rank: -1 }, far: { art: '/far.png', rank: 0 } });
  expect(both[at + side]!.art).toBe('/lean.png');
  expect(both[at - side]!.art).toBe('/far.png');
});

test('a weak result sits beside something better, a strong one beside the worst there is', () => {
  const pool = [
    { art: '/low1.png', rank: -1 },
    { art: '/low2.png', rank: -1 },
    { art: '/epic.png', rank: 0 },
    { art: '/legend.png', rank: 1 },
  ];
  for (let seed = 0; seed < 20; seed++) {
    const weak = besideOf({ name: 'shard', art: '/low1.png', rank: -1 }, pool, rng(seed));
    expect(weak.lean).toEqual({ symbol: RARE_SYMBOL, hot: true, rank: RARE_RANK });
    expect(weak.far!.art).toBe('/legend.png');
    const strong = besideOf({ name: 'legend', art: '/legend.png', rank: 1 }, pool, rng(seed));
    expect(strong.lean!.rank).toBe(-1);
    expect(strong.far!.rank).toBe(-1);
    expect(strong.far!.art).not.toBe(strong.lean!.art);
    const hidden = besideOf({ name: 'myth', art: '/myth.png', rank: 2 }, pool, rng(seed));
    expect(hidden.lean!.rank).toBe(-1);
  }
  expect(besideOf(null, pool, rng(1)).lean!.hot).toBe(true);
  expect(besideOf(null, pool, rng(1)).far!.art).toBe('/legend.png');
  expect(besideOf({ name: 'top', art: '/legend.png', rank: 1 }, [], rng(1))).toEqual({ lean: null, far: null });
  expect(besideOf({ name: 'shard', rank: -1 }, [], rng(1))).toEqual({ lean: { symbol: RARE_SYMBOL, hot: true, rank: RARE_RANK }, far: null });
});

test('filler cards avoid repeating a neighbour and fall back to blanks with nothing to show', () => {
  const cells = decoyCells(poolOf(['/a.png', '/b.png', '/c.png'], rng(9)), rng(9), 80);
  expect(cells).toHaveLength(80);
  const key = (i: number) => `${cells[i]!.art ?? ''}|${cells[i]!.symbol ?? ''}`;
  let repeats = 0;
  for (let i = 1; i < cells.length; i++) if (key(i) === key(i - 1)) repeats++;
  expect(repeats).toBeLessThan(3);
  expect(cells.filter((c) => c.hot).every((c) => c.symbol === RARE_SYMBOL)).toBe(true);
  expect(decoyCells([], rng(1), 30).every((c) => c.symbol === BLANK_SYMBOL || c.symbol === RARE_SYMBOL)).toBe(true);
});
