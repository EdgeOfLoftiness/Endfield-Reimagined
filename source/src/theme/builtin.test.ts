import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { BUILTIN } from './engine';
import { resolveTheme } from './resolve';
import { validateTheme, type ThemeManifest } from './validate';

const load = (name: string): unknown => JSON.parse(readFileSync(`public/themes/${name}/theme.json`, 'utf8'));

test('every built-in theme is valid, has its folder name and resolves', () => {
  expect(BUILTIN).toEqual(['endfield-nocturno']);
  const themes = new Map<string, ThemeManifest>();
  for (const name of BUILTIN) {
    const r = validateTheme(load(name));
    expect(r, name).toMatchObject({ ok: true });
    if (r.ok) {
      expect(r.theme.name).toBe(name);
      themes.set(name, r.theme);
    }
  }
  for (const name of BUILTIN) expect(resolveTheme(name, themes), name).toMatchObject({ ok: true });
});

test('the Endfield · Nocturno backgrounds come from the walls/ gallery (a single copy) and exist', () => {
  const themes = new Map(BUILTIN.map((n) => [n, load(n) as ThemeManifest]));
  const endfield = resolveTheme('endfield-nocturno', themes);
  expect(endfield.ok && endfield.theme.backgrounds.default?.path).toBe('walls/endfield-02.jpg');
  expect(endfield.ok && endfield.theme.backgrounds.lobby?.path).toBe('walls/endfield-16.jpg');
  for (const file of ['endfield-02.jpg', 'endfield-16.jpg', 'lista.json']) expect(existsSync(`public/themes/endfield-nocturno/walls/${file}`), file).toBe(true);
});

test('the Endfield · Nocturno font is Urbanist (provided by the endfield/endfield.css skin), with a system fallback', () => {
  const endfield = load('endfield-nocturno') as ThemeManifest;
  expect(endfield.tokens['font.body']).toBe("'Urbanist Variable', 'Segoe UI', sans-serif");
  expect(endfield.tokens['font.display']).toBe("'Urbanist Variable', 'Segoe UI', sans-serif");
});
