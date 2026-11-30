import { expect, test } from 'vitest';
import { DEFAULT_BG, GLOBAL_SCREENS, pickRandom, sanitizeBg, sourceFor, wantsRandom } from './background';

test('sanitizeBg accepts only the expected format and clamps the adjustments', () => {
  expect(sanitizeBg('junk')).toEqual(DEFAULT_BG);
  const s = sanitizeBg({ scope: 'screens', global: { kind: 'splash', skinId: 103001 }, screens: { home: { kind: 'file', key: 'f1', mime: 'video/webm' }, nothing: { kind: 'splash', skinId: 1 } }, dim: 5, blur: -3, posX: 140, posY: 20, random: true });
  expect(s).toEqual({ scope: 'screens', global: { kind: 'splash', skinId: 103001 }, screens: { home: { kind: 'file', key: 'f1', mime: 'video/webm' } }, dim: 0.9, blur: 0, posX: 100, posY: 20, random: true });
  expect(sanitizeBg({ global: { kind: 'file', key: 'x', mime: 'text/html' } }).global).toEqual({ kind: 'none' });
});

test('sourceFor: global applies to all; per screen uses the screen one and falls back to global', () => {
  const g = { kind: 'splash', skinId: 1 } as const;
  const h = { kind: 'splash', skinId: 2 } as const;
  expect(sourceFor({ ...DEFAULT_BG, scope: 'global', global: g, screens: { home: h } }, 'home')).toEqual(g);
  expect(sourceFor({ ...DEFAULT_BG, scope: 'screens', global: g, screens: { home: h } }, 'home')).toEqual(h);
  expect(sourceFor({ ...DEFAULT_BG, scope: 'screens', global: g, screens: { home: h } }, 'profile')).toEqual(g);
  expect(sourceFor({ ...DEFAULT_BG, scope: 'screens', global: g, screens: {} }, 'champselect')).toEqual(g);
  expect(sourceFor(DEFAULT_BG, 'home')).toBeNull();
});

test('sourceFor: the global background applies to every screen and view, including the in-game one', () => {
  const f = { kind: 'file', key: 'mine', mime: 'image/jpeg' } as const;
  const b = { ...DEFAULT_BG, global: f, dim: 0.9, blur: 3 };
  for (const s of ['home', 'lobby', 'profile', 'collection', 'loot', 'events', 'store', 'settings', 'postgame', 'champselect', 'honor', 'ingame']) expect(sourceFor(b, s), s).toEqual(f);
  expect(GLOBAL_SCREENS).toContain('ingame');
  expect(sourceFor(b, 'unknown')).toBeNull();
});

test('pickRandom picks among the owned skins, stably for the same seed', () => {
  const skins = [{ id: 1, owned: true }, { id: 2, owned: false }, { id: 3, owned: true }];
  expect([1, 3]).toContain(pickRandom(skins, 0.1));
  expect(pickRandom(skins, 0.1)).toBe(pickRandom(skins, 0.1));
  expect(pickRandom([], 0.5)).toBeNull();
});

test('wantsRandom: only on screens with a custom background; a screen with its own source keeps it', () => {
  const b = { ...DEFAULT_BG, random: true };
  expect(wantsRandom(b, 'home')).toBe(true);
  expect(wantsRandom(b, 'champselect')).toBe(true);
  expect(wantsRandom(b, 'store')).toBe(true);
  expect(wantsRandom(b, 'ingame')).toBe(true);
  expect(wantsRandom({ ...b, scope: 'screens', screens: { lobby: { kind: 'splash', skinId: 1 } } }, 'lobby')).toBe(false);
  expect(wantsRandom({ ...b, scope: 'screens' }, 'profile')).toBe(true);
  expect(wantsRandom({ ...b, random: false }, 'home')).toBe(false);
});
