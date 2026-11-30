import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { enabled, hideRiot, setEnabled, syncLayer, toggleEnabled } from './layer';

let data: Map<string, unknown>;

beforeEach(() => {
  data = new Map();
  window.DataStore = { has: (k) => data.has(k), get: (k) => data.get(k), set: (k, v) => void data.set(k, v), remove: (k) => void data.delete(k) };
  window.Toast = { success: vi.fn(), error: vi.fn() };
});

afterEach(() => {
  delete window.DataStore;
  delete window.Toast;
});

test('the first time (nothing saved) the layer starts enabled', () => {
  syncLayer();
  expect(enabled.value).toBe(true);
  expect(hideRiot.value).toBe(true);
});

test('once disabled, stays disabled', () => {
  data.set('rlc.enabled', false);
  syncLayer();
  expect(enabled.value).toBe(false);
});

test('syncLayer reads the stored setting', () => {
  data.set('rlc.enabled', true);
  data.set('rlc.hideRiot', false);
  syncLayer();
  expect(enabled.value).toBe(true);
  expect(hideRiot.value).toBe(false);
});

test('a non-boolean value counts as disabled', () => {
  data.set('rlc.enabled', 'yes');
  data.set('rlc.hideRiot', 0);
  syncLayer();
  expect(enabled.value).toBe(false);
  expect(hideRiot.value).toBe(true);
});

test('setEnabled persists and notifies', () => {
  syncLayer();
  setEnabled(true);
  expect(enabled.value).toBe(true);
  expect(data.get('rlc.enabled')).toBe(true);
  expect(window.Toast!.success).toHaveBeenCalledTimes(1);
});

test('toggleEnabled toggles', () => {
  syncLayer();
  toggleEnabled();
  expect(enabled.value).toBe(false);
  expect(data.get('rlc.enabled')).toBe(false);
  toggleEnabled();
  expect(enabled.value).toBe(true);
});

test('the open-on-start preference overrides the stored state', () => {
  data.set('rlc.enabled', false);
  data.set('rlc.prefs', { openOnStart: true });
  syncLayer();
  expect(enabled.value).toBe(true);
  data.set('rlc.enabled', true);
  data.set('rlc.prefs', { openOnStart: false });
  syncLayer();
  expect(enabled.value).toBe(false);
});
