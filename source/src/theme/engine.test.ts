import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { createThemeEngine } from './engine';

let data: Map<string, unknown>;

const files = (overrides: Record<string, string | number> = {}) => async (url: string) => {
  const name = /themes\/([^/]+)\/theme\.json$/.exec(url)?.[1] ?? '';
  const override = overrides[name];
  if (typeof override === 'number') return new Response(null, { status: override });
  if (typeof override === 'string') return new Response(override, { status: 200 });
  return new Response(readFileSync(`public/themes/${name}/theme.json`, 'utf8'), { status: 200 });
};

beforeEach(() => {
  data = new Map();
  window.DataStore = { has: (k) => data.has(k), get: (k) => data.get(k), set: (k, v) => void data.set(k, v), remove: (k) => void data.delete(k) };
  window.Toast = { success: vi.fn(), error: vi.fn() };
});

afterEach(() => {
  delete window.DataStore;
  delete window.Toast;
});

test('loads the only built-in theme (Endfield · Nocturno) and activates it by default', async () => {
  const engine = await createThemeEngine('https://plugins/ReimaginedLC/', files());
  expect(engine.available.map((t) => t.name)).toEqual(['endfield-nocturno']);
  expect(engine.list.value).toEqual([{ name: 'endfield-nocturno', label: 'Endfield · Nocturno' }]);
  expect(engine.active.value.name).toBe('endfield-nocturno');
  expect(engine.forGame.lol).toBe(engine.active);
});

test('the engine no longer offers user themes', async () => {
  const engine = await createThemeEngine('https://x/', files());
  for (const gone of ['saveUser', 'deleteUser', 'exportTheme', 'manifest', 'resolveDraft']) expect(engine, gone).not.toHaveProperty(gone);
});

test('a user theme stored by an earlier version is ignored: Endfield · Nocturno stays', async () => {
  data.set('rlc.userThemes', [{ name: 'my-theme', label: 'My theme', version: 1, extends: 'endfield-nocturno', tokens: { 'color.accent': '#ff8800' }, backgrounds: {}, layouts: {} }]);
  data.set('rlc.theme', { lol: 'my-theme', tft: 'playful-glass' });
  const engine = await createThemeEngine('https://x/', files());
  expect(engine.active.value.name).toBe('endfield-nocturno');
  expect(engine.list.value.map((t) => t.name)).toEqual(['endfield-nocturno']);
  expect(window.Toast!.error).not.toHaveBeenCalled();
});

test.each([['text'], [42], [null], [['editorial']], [{ lol: 'does-not-exist' }], [{ lol: 'glass' }], [{ lol: 7 }]])('unexpected setting %j falls back to Endfield · Nocturno without throwing', async (stored) => {
  data.set('rlc.theme', stored);
  const engine = await createThemeEngine('https://x/', files());
  expect(engine.active.value.name).toBe('endfield-nocturno');
});

test('set with the built-in theme persists, preserving old keys in the record', async () => {
  data.set('rlc.theme', { lol: 'glass', tft: 'playful-glass' });
  const engine = await createThemeEngine('https://x/', files());
  engine.set('endfield-nocturno');
  expect(engine.active.value.name).toBe('endfield-nocturno');
  expect(data.get('rlc.theme')).toEqual({ lol: 'endfield-nocturno', tft: 'playful-glass' });
});

test('set with an unknown theme keeps the current one and shows a warning', async () => {
  const engine = await createThemeEngine('https://x/', files());
  engine.set('glass');
  expect(engine.active.value.name).toBe('endfield-nocturno');
  expect(window.Toast!.error).toHaveBeenCalledTimes(1);
  expect(data.has('rlc.theme')).toBe(false);
});

test('invalid built-in theme: no theme engine, with a warning that names the field', async () => {
  const bad = '{"name":"endfield-nocturno","label":"E","version":1,"extends":null,"tokens":{"color.bg":"red; x"}}';
  await expect(createThemeEngine('https://x/', files({ 'endfield-nocturno': bad }))).rejects.toThrow(/endfield-nocturno/);
  expect(window.Toast!.error).toHaveBeenCalledWith(expect.stringContaining('tokens.color.bg'));
});

test('a built-in theme whose name differs from its folder is rejected', async () => {
  const other = JSON.stringify({ ...JSON.parse(readFileSync('public/themes/endfield-nocturno/theme.json', 'utf8')), name: 'other' });
  await expect(createThemeEngine('https://x/', files({ 'endfield-nocturno': other }))).rejects.toThrow(/endfield-nocturno/);
});

test('without the factory theme (Endfield · Nocturno) there is no theme engine', async () => {
  await expect(createThemeEngine('https://x/', files({ 'endfield-nocturno': 404 }))).rejects.toThrow(/endfield-nocturno/);
});
