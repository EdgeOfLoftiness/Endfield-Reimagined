import { afterEach, expect, test, vi } from 'vitest';
import { layoutScale, localRect, viewHeight, viewWidth } from '../ui/geometry';
import { DEFAULT_PREFS, prefs, setPrefs } from './prefs';
import { applyLayout, layoutFor, watchLayout } from './uiScale';

afterEach(() => {
  setPrefs({ uiScale: DEFAULT_PREFS.uiScale });
  layoutScale.value = 1;
  vi.unstubAllGlobals();
});

test('a window bigger than 1280 × 720 gives the layer more room instead of only zooming it', () => {
  expect(layoutFor(1, 'balanced')).toBe(1);
  expect(layoutFor(0.8, 'room')).toBe(1);
  expect(layoutFor(1.5, 'client')).toBe(1);
  expect(layoutFor(1.5, 'room')).toBe(1.5);
  expect(layoutFor(1.5, 'balanced')).toBeCloseTo(1.5 / 1.15, 4);
  expect(layoutFor(2, 'balanced')).toBeCloseTo(2 / 1.3, 4);
  expect(1280 * layoutFor(1.5, 'balanced')).toBeGreaterThan(1600);
});

test('the layer is laid out at the bigger size and drawn back down to the window', () => {
  const root = document.createElement('div');
  applyLayout(root, 1.5);
  expect([root.style.width, root.style.height, root.style.transform]).toEqual([`${innerWidth * 1.5}px`, `${innerHeight * 1.5}px`, `scale(${1 / 1.5})`]);
  applyLayout(root, 1);
  expect([root.style.width, root.style.height, root.style.transform]).toEqual(['', '', '']);
});

test('follows the client zoom and the Interface size setting live', () => {
  vi.stubGlobal('devicePixelRatio', 1.5);
  const root = document.createElement('div');
  const stop = watchLayout(root);
  expect(prefs.value.uiScale).toBe('balanced');
  expect(layoutScale.value).toBeCloseTo(1.5 / 1.15, 4);
  setPrefs({ uiScale: 'room' });
  expect(layoutScale.value).toBe(1.5);
  expect(root.style.transform).toBe(`scale(${1 / 1.5})`);
  setPrefs({ uiScale: 'client' });
  expect(layoutScale.value).toBe(1);
  expect(root.style.transform).toBe('');
  stop();
});

test('positions read from the screen come back in the layer’s own units', () => {
  const el = document.createElement('div');
  el.getBoundingClientRect = () => ({ left: 10, top: 20, right: 110, bottom: 70, width: 100, height: 50, x: 10, y: 20, toJSON: () => ({}) });
  layoutScale.value = 1.5;
  expect(localRect(el)).toEqual({ left: 15, top: 30, right: 165, bottom: 105, width: 150, height: 75 });
  expect([viewWidth(), viewHeight()]).toEqual([innerWidth * 1.5, innerHeight * 1.5]);
});
