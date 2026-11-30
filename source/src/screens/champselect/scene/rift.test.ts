import { expect, test } from 'vitest';
import { parseColor } from './gl';
import { CAMPS, flip, homeOf, laneOf, lanePoints, LANES, lineDist, mirror, NEXUS, pinTimes, QUADS, sideName, SPOTS, spotsFor, TOWERS, type Lane, type Point } from './rift';

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nearestLane = (p: Point): Lane => (['top', 'mid', 'bot'] as const).reduce((best, l) => (lineDist(p, LANES[l]) < lineDist(p, LANES[best]) ? l : best), 'top' as Lane);
const half = ([x, y]: Point) => (y > x ? 'blue' : y < x ? 'red' : 'river');
const ROLES = ['top', 'jungle', 'middle', 'bottom', 'utility'];

test('lanes: they leave the blue base and reach the red one; top and bottom bend at the corner; the bottom is the mirror of the top', () => {
  for (const lane of ['top', 'mid', 'bot'] as const) {
    const pts = lanePoints(lane);
    expect(dist(pts[0]!, homeOf('blue'))).toBeLessThan(260);
    expect(dist(pts.at(-1)!, homeOf('red'))).toBeLessThan(260);
    for (let i = 1; i < pts.length; i++) expect(dist(pts[i - 1]!, pts[i]!)).toBeLessThan(20);
  }
  expect(lineDist([88, 88], LANES.top)).toBeLessThan(40);
  expect(lineDist([912, 912], LANES.bot)).toBeLessThan(40);
  expect(lineDist([500, 500], LANES.mid)).toBeLessThan(1);
  expect(LANES.bot[0]).toEqual(QUADS[1]!(LANES.top[0]!));
});

test('with a role: each ally lands on their own lane, on their own side of the river; red is blue mirrored across the river', () => {
  const blue = spotsFor('blue', ROLES);
  const red = spotsFor('red', ROLES);
  expect(blue).toEqual([SPOTS.TOP, SPOTS.JUNGLE, SPOTS.MIDDLE, SPOTS.BOTTOM, SPOTS.UTILITY]);
  expect(red).toEqual(blue.map(mirror));
  for (const [side, spots] of [['blue', blue], ['red', red]] as const) {
    expect(nearestLane(spots[0]!)).toBe('top');
    expect(nearestLane(spots[2]!)).toBe('mid');
    expect(nearestLane(spots[3]!)).toBe('bot');
    expect(nearestLane(spots[4]!)).toBe('bot');
    for (const i of [0, 1, 2, 3]) expect(half(spots[i]!)).toBe(side);
  }
  expect(nearestLane(flip(SPOTS.TOP))).toBe('bot');
});

test('jungler at the buff of their own jungle; top and mid in front of the outer tower of the lane', () => {
  expect(dist(SPOTS.JUNGLE, [CAMPS[0]![0], CAMPS[0]![1]])).toBeLessThan(10);
  expect(dist(spotsFor('red', ['jungle'])[0]!, mirror([CAMPS[0]![0], CAMPS[0]![1]]))).toBeLessThan(10);
  expect(dist(SPOTS.TOP, TOWERS[0]!)).toBeLessThan(60);
  expect(dist(SPOTS.MIDDLE, TOWERS[6]!)).toBeLessThan(60);
  expect(dist(SPOTS.TOP, homeOf('blue'))).toBeGreaterThan(dist(TOWERS[0]!, homeOf('blue')));
});

test('without a role (blind pick): the team spreads over the spots without repeating; whoever has a role keeps theirs', () => {
  const free = spotsFor('blue', ['', '', '', '', '']);
  expect(new Set(free.map((p) => p.join())).size).toBe(5);
  expect(free[0]).toEqual(SPOTS.MIDDLE);
  for (const p of free) expect(Object.values(SPOTS)).toContainEqual(p);
  expect(spotsFor('red', [undefined])).toEqual([mirror(SPOTS.MIDDLE)]);
  const mixed = spotsFor('blue', ['', 'middle', 'fill']);
  expect(mixed[1]).toEqual(SPOTS.MIDDLE);
  expect(mixed[0]).toEqual(SPOTS.TOP);
  expect(mixed[2]).toEqual(SPOTS.BOTTOM);
});

test('more than five without a role: the extras stand in an arc in front of their own base', () => {
  const spots = spotsFor('red', ['', '', '', '', '', '', '']);
  expect(new Set(spots.map((p) => p.join())).size).toBe(7);
  for (const p of spots.slice(5)) expect(Math.round(dist(p, homeOf('red')))).toBe(300);
});

test('lit lane: the one of the player role; jungle, fill and no role light none', () => {
  expect(laneOf('top')).toBe('top');
  expect(laneOf('MIDDLE')).toBe('mid');
  expect(laneOf('bottom')).toBe('bot');
  expect(laneOf('utility')).toBe('bot');
  expect(laneOf('jungle')).toBeNull();
  expect(laneOf('fill')).toBeNull();
  expect(laneOf('')).toBeNull();
  expect(laneOf(undefined)).toBeNull();
});

test('intro: the allies drop in sequence and the player last, after a pause', () => {
  const at = pinTimes(5, 2);
  expect(Math.max(...at)).toBe(at[2]);
  const others = at.filter((_, i) => i !== 2);
  expect(others).toEqual([...others].sort((a, b) => a - b));
  expect(at[2]! - Math.max(...others)).toBeGreaterThan(0.3);
  expect(at[0]).toBeCloseTo(2.5);
  expect(at[2]).toBeCloseTo(3.3);
  expect(pinTimes(1, 0)[0]).toBeCloseTo(2.74);
});

test('red towers and nexus are the 180° turn of the blue ones, each in its own half', () => {
  expect(half(NEXUS)).toBe('blue');
  expect(half(flip(NEXUS))).toBe('red');
  for (const t of TOWERS) {
    expect(half(t)).toBe('blue');
    expect(half(flip(t))).toBe('red');
    expect(Math.min(lineDist(t, LANES.top), lineDist(t, LANES.mid), lineDist(t, LANES.bot), dist(t, NEXUS) - 70)).toBeLessThan(5);
  }
});

test('theme color for the shader: hex and rgb() become 0..1; whatever cannot be read becomes the fallback color', () => {
  const fb: [number, number, number] = [0.1, 0.2, 0.3];
  expect(parseColor(' #ff8000 ', fb)).toEqual([1, 128 / 255, 0]);
  expect(parseColor('#f80', fb)).toEqual([1, 136 / 255, 0]);
  expect(parseColor('#ff800080', fb)).toEqual([1, 128 / 255, 0]);
  expect(parseColor('rgb(255, 0, 51)', fb)).toEqual([1, 0, 0.2]);
  expect(parseColor('rgba(0 102 255 / 0.5)', fb)).toEqual([0, 0.4, 1]);
  expect(parseColor('', fb)).toBe(fb);
  expect(parseColor('var(--x)', fb)).toBe(fb);
  expect(parseColor('#12', fb)).toBe(fb);
});

test('side name in every client language', () => {
  const locales = ['en_US', 'en_GB', 'es_ES', 'es_MX', 'fr_FR', 'de_DE', 'it_IT', 'pl_PL', 'ru_RU', 'tr_TR', 'cs_CZ', 'hu_HU', 'ro_RO', 'el_GR', 'ja_JP', 'ko_KR', 'zh_CN', 'zh_TW', 'zh_MY', 'th_TH', 'vi_VN', 'ar_AE', 'id_ID'];
  for (const l of locales) {
    expect(sideName('blue', l)).toBeTruthy();
    expect(sideName('red', l)).not.toBe(sideName('blue', l));
    if (!l.startsWith('en')) expect(sideName('blue', l)).not.toBe('Blue side');
  }
  expect(sideName('blue', 'xx_YY')).toBe('Blue side');
  expect(sideName('red', 'zh_TW')).toBe('紅色方');
  expect(sideName('red', 'zh_CN')).toBe('红色方');
  expect(sideName('red', 'xx_YY')).toBe('Red side');
});
