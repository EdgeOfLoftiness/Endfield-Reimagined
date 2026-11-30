import { afterEach, expect, test } from 'vitest';
import { readSetting, writeSetting } from './storage';

function fakeStore(initial: Record<string, unknown> = {}) {
  const data = new Map(Object.entries(initial));
  window.DataStore = {
    has: (k) => data.has(k),
    get: (k) => data.get(k),
    set: (k, v) => void data.set(k, v),
    remove: (k) => void data.delete(k),
  };
  return data;
}

afterEach(() => {
  delete window.DataStore;
});

test('readSetting returns the stored value', () => {
  fakeStore({ 'rlc.x': 7 });
  expect(readSetting('rlc.x', 0)).toBe(7);
});

test('readSetting returns the default when the key does not exist', () => {
  fakeStore();
  expect(readSetting('rlc.x', 'default')).toBe('default');
});

test('readSetting returns the default without DataStore', () => {
  expect(readSetting('rlc.x', true)).toBe(true);
});

test('readSetting returns the default when DataStore throws', () => {
  window.DataStore = { has: () => { throw new Error('broken'); }, get: () => 1, set: () => {}, remove: () => {} };
  expect(readSetting('rlc.x', 3)).toBe(3);
});

test('writeSetting writes and does not throw without DataStore', () => {
  const data = fakeStore();
  writeSetting('rlc.x', { a: 1 });
  expect(data.get('rlc.x')).toEqual({ a: 1 });
  delete window.DataStore;
  expect(() => writeSetting('rlc.x', 1)).not.toThrow();
});
