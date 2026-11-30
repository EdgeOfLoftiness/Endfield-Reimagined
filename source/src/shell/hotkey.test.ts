import { beforeEach, expect, test } from 'vitest';
import { registerHotkey } from './hotkey';
import { enabled, syncLayer } from './layer';

beforeEach(() => {
  delete window.DataStore;
  syncLayer();
  enabled.value = false;
});

const press = (init: KeyboardEventInit) => window.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));

test('Ctrl+Shift+L toggles the layer', () => {
  registerHotkey();
  press({ key: 'L', code: 'KeyL', ctrlKey: true, shiftKey: true });
  expect(enabled.value).toBe(true);
  press({ key: 'L', code: 'KeyL', ctrlKey: true, shiftKey: true });
  expect(enabled.value).toBe(false);
});

test('other combinations do not change the layer', () => {
  registerHotkey();
  press({ key: 'l', code: 'KeyL' });
  press({ key: 'l', code: 'KeyL', ctrlKey: true });
  press({ key: 'L', code: 'KeyL', ctrlKey: true, shiftKey: true, altKey: true });
  press({ key: 'F12', code: 'F12', ctrlKey: true, shiftKey: true });
  press({ key: 'K', code: 'KeyK', ctrlKey: true, shiftKey: true });
  expect(enabled.value).toBe(false);
});

test('registering twice does not duplicate the hotkey', () => {
  registerHotkey();
  registerHotkey();
  press({ key: 'L', code: 'KeyL', ctrlKey: true, shiftKey: true });
  expect(enabled.value).toBe(true);
});

test('key repeat is swallowed without toggling the layer', () => {
  registerHotkey();
  press({ key: 'L', code: 'KeyL', ctrlKey: true, shiftKey: true, repeat: true });
  expect(enabled.value).toBe(false);
  press({ key: 'L', code: 'KeyL', ctrlKey: true, shiftKey: true });
  expect(enabled.value).toBe(true);
});
