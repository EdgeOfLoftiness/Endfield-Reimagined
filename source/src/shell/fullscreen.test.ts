import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { RESIZE_SETTLE_MS, startFullscreen, toggleFullscreen } from './fullscreen';
import { shown as enabled } from './layer';
import { DEFAULT_PREFS, prefs } from './prefs';

let full: Element | null = null;
let stop: () => void = () => {};
const req = vi.fn(async () => {
  full = document.documentElement;
  document.dispatchEvent(new Event('fullscreenchange'));
});
const exit = vi.fn(async () => {
  full = null;
  document.dispatchEvent(new Event('fullscreenchange'));
});

beforeEach(() => {
  full = null;
  req.mockClear();
  exit.mockClear();
  Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => full });
  document.documentElement.requestFullscreen = req as never;
  document.exitFullscreen = exit as never;
  prefs.value = { ...DEFAULT_PREFS, fullscreen: true };
  enabled.value = true;
});
afterEach(() => {
  stop();
  prefs.value = { ...DEFAULT_PREFS };
});

const settle = () => new Promise((r) => setTimeout(r, 0));
const click = () => document.dispatchEvent(new Event('pointerdown'));

test('remembered: enters on the first click (the gesture Chromium requires), not before', async () => {
  prefs.value = { ...prefs.value, fullscreenOn: true };
  stop = startFullscreen();
  expect(req).not.toHaveBeenCalled();
  click();
  await settle();
  expect(req).toHaveBeenCalledTimes(1);
  click();
  expect(req).toHaveBeenCalledTimes(1);
});

test('switching to the Riot client leaves fullscreen without forgetting; switching back re-enters on the next gesture', async () => {
  stop = startFullscreen();
  toggleFullscreen();
  await settle();
  expect(full).not.toBeNull();
  expect(prefs.value.fullscreenOn).toBe(true);
  enabled.value = false;
  await settle();
  expect(exit).toHaveBeenCalled();
  expect(prefs.value.fullscreenOn).toBe(true);
  enabled.value = true;
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'F12' }));
  await settle();
  expect(full).not.toBeNull();
});

test('leaving via the button (or Esc) turns it off for good; a disabled option arms nothing', async () => {
  stop = startFullscreen();
  toggleFullscreen();
  await settle();
  toggleFullscreen();
  await settle();
  expect(prefs.value.fullscreenOn).toBe(false);
  click();
  await settle();
  expect(req).toHaveBeenCalledTimes(1);
  prefs.value = { ...prefs.value, fullscreen: false, fullscreenOn: true };
  click();
  await settle();
  expect(req).toHaveBeenCalledTimes(1);
});

test('an event without user activation (the simulated shortcut itself, for example) does not consume the wait for the gesture', async () => {
  prefs.value = { ...prefs.value, fullscreenOn: true };
  const act = { isActive: false };
  Object.defineProperty(navigator, 'userActivation', { configurable: true, get: () => act });
  stop = startFullscreen();
  click();
  await settle();
  expect(req).not.toHaveBeenCalled();
  act.isActive = true;
  click();
  await settle();
  expect(req).toHaveBeenCalledTimes(1);
  delete (navigator as { userActivation?: unknown }).userActivation;
});

type Prefixed = Document & { webkitExitFullscreen?: () => unknown };

test("the client's own exit when it brings the window forward (match found, champ select) keeps full screen", async () => {
  const doc = document as Prefixed;
  const riotExit = vi.fn(() => {
    full = null;
    document.dispatchEvent(new Event('fullscreenchange'));
  });
  doc.webkitExitFullscreen = riotExit;
  try {
    stop = startFullscreen();
    toggleFullscreen();
    await settle();
    doc.webkitExitFullscreen();
    await settle();
    expect(riotExit).not.toHaveBeenCalled();
    expect(full).not.toBeNull();
    expect(prefs.value.fullscreenOn).toBe(true);
    toggleFullscreen();
    await settle();
    expect(full).toBeNull();
    expect(prefs.value.fullscreenOn).toBe(false);
    doc.webkitExitFullscreen();
    expect(riotExit).toHaveBeenCalledTimes(1);
    stop();
    stop = () => {};
    expect(doc.webkitExitFullscreen).toBe(riotExit);
  } finally {
    delete doc.webkitExitFullscreen;
  }
});

test('a full screen that ends while the window is minimized is not the player leaving: it returns on the next click', async () => {
  stop = startFullscreen();
  toggleFullscreen();
  await settle();
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
  try {
    await exit();
    expect(prefs.value.fullscreenOn).toBe(true);
  } finally {
    delete (document as { visibilityState?: unknown }).visibilityState;
  }
  click();
  await settle();
  expect(req).toHaveBeenCalledTimes(2);
  expect(full).not.toBeNull();
});

test('window shrunk while still fullscreen (a state that froze everything): leaves without forgetting and returns on the next click', async () => {
  vi.useFakeTimers();
  const size = (w: number, h: number) => {
    Object.defineProperty(window, 'outerWidth', { configurable: true, value: w });
    Object.defineProperty(window, 'outerHeight', { configurable: true, value: h });
  };
  Object.defineProperty(window.screen, 'width', { configurable: true, get: () => window.outerWidth });
  Object.defineProperty(window.screen, 'height', { configurable: true, get: () => window.outerHeight });
  try {
    size(1600, 900);
    stop = startFullscreen();
    toggleFullscreen();
    await vi.advanceTimersByTimeAsync(0);
    window.dispatchEvent(new Event('resize'));
    size(1920, 1080);
    window.dispatchEvent(new Event('resize'));
    await vi.advanceTimersByTimeAsync(RESIZE_SETTLE_MS + 50);
    expect(exit).not.toHaveBeenCalled();
    size(1600, 900);
    window.dispatchEvent(new Event('resize'));
    await vi.advanceTimersByTimeAsync(RESIZE_SETTLE_MS + 50);
    expect(exit).toHaveBeenCalledTimes(1);
    expect(full).toBeNull();
    expect(prefs.value.fullscreenOn).toBe(true);
    click();
    await vi.advanceTimersByTimeAsync(0);
    expect(req).toHaveBeenCalledTimes(2);
  } finally {
    vi.useRealTimers();
  }
});
