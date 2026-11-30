import { signal } from '@preact/signals';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../i18n';
import { fakeThemes } from '../test/fixtures';
import type { ThemeEngine } from '../theme/engine';
import { registerCommands } from './commands';
import { enabled, syncLayer } from './layer';

type Action = { name: string; group?: string; perform: () => void };
let actions: Action[];
let themes: ThemeEngine;

beforeEach(() => {
  setLocale('en_US');
  delete window.DataStore;
  syncLayer();
  enabled.value = false;
  actions = [];
  window.CommandBar = { addAction: (a) => void actions.push(a) };
  themes = fakeThemes(signal({ name: 'glass', label: 'Glass', tokens: {}, transition: 'fade', backgrounds: {} }), [{ name: 'glass', label: 'Glass' }, { name: 'editorial', label: 'Editorial' }], vi.fn());
});

afterEach(() => {
  delete window.CommandBar;
});

test('registers only toggle, with no theme actions', () => {
  registerCommands(themes);
  expect(actions.map((a) => a.name)).toEqual(['Endfield Reimagined: toggle']);
  expect(new Set(actions.map((a) => a.group))).toEqual(new Set(['Endfield Reimagined']));
});

test('the action toggles the layer and never switches the theme', () => {
  registerCommands(themes);
  actions[0]!.perform();
  expect(enabled.value).toBe(true);
  expect(themes.set).not.toHaveBeenCalled();
});

test('without CommandBar it does not throw', () => {
  delete window.CommandBar;
  expect(() => registerCommands(themes)).not.toThrow();
});
