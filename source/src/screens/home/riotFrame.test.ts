import { afterEach, expect, test, vi } from 'vitest';
import { enabled } from '../../shell/layer';
import { mountRiotFrame, openClientAction, setNavigationApi } from './riotFrame';

afterEach(() => {
  setNavigationApi(null);
  vi.useRealTimers();
  document.body.innerHTML = '';
});

function fakeNav() {
  const frame = { appendTo: vi.fn(), destroy: vi.fn() };
  const create = vi.fn(() => frame);
  const lookupFactory = vi.fn((name: string) => (name === 'component:managed-iframe' ? { create } : undefined));
  return { api: { activityCenter: { _activityCenterApi: { _appInstance: { __container__: { lookupFactory } } } } }, create, frame };
}

test("mountRiotFrame creates the managed-iframe like the client's openIframeModalHandler and destroys it on cleanup", () => {
  const { api, create, frame } = fakeNav();
  setNavigationApi(api);
  const el = document.createElement('div');
  const cleanup = mountRiotFrame(el, { id: 'esports_pickems', url: 'https://picks.example/' });
  expect(create).toHaveBeenCalledWith({ id: 'esports_pickems', isHidden: false, url: 'https://picks.example/', isQuickLoadEnabled: true });
  expect(frame.appendTo).toHaveBeenCalledWith(el);
  expect(frame.destroy).not.toHaveBeenCalled();
  cleanup!();
  expect(frame.destroy).toHaveBeenCalledTimes(1);
});

test('mountRiotFrame returns null without the API, without the Ember instance or when the client fails', () => {
  const el = document.createElement('div');
  expect(mountRiotFrame(el, { id: 'a', url: 'https://x/' })).toBeNull();
  setNavigationApi({ activityCenter: {} });
  expect(mountRiotFrame(el, { id: 'a', url: 'https://x/' })).toBeNull();
  const { api, create } = fakeNav();
  create.mockImplementation(() => {
    throw new Error('Zack broke it');
  });
  setNavigationApi(api);
  const err = vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(mountRiotFrame(el, { id: 'a', url: 'https://x/' })).toBeNull();
  err.mockRestore();
});

function fakeClient(onRoute: () => void) {
  document.body.innerHTML = '<div id="lol-uikit-layer-manager"><div class="modal old"></div></div><div class="screen-root" data-screen-name="rcp-fe-lol-activity-center"></div>';
  const route = vi.fn(onRoute);
  setNavigationApi({ activityCenter: { route } });
  return route;
}

test("openClientAction passes the action to the client's route and raises the new modal above the layer", () => {
  vi.useFakeTimers();
  const route = fakeClient(() => {
    const m = document.createElement('div');
    m.className = 'modal new';
    document.getElementById('lol-uikit-layer-manager')!.append(m);
  });
  expect(openClientAction('lc_something', { itemId: '7' })).toBe(true);
  expect(route).toHaveBeenCalledWith('lc_something', { itemId: '7' }, {});
  vi.advanceTimersByTime(300);
  expect(document.querySelector<HTMLElement>('.modal.new')!.style.zIndex).toBe('2147483001');
  expect(document.querySelector<HTMLElement>('.modal.old')!.style.zIndex).toBe('');
});

test('openClientAction keeps the layer on when the client switches screens and says how to see it', () => {
  vi.useFakeTimers();
  enabled.value = true;
  window.Toast = { success: vi.fn(), error: vi.fn() };
  fakeClient(() => {
    document.querySelector<HTMLElement>('.screen-root')!.style.display = 'none';
  });
  openClientAction('lc_loot', {});
  vi.advanceTimersByTime(200);
  expect(enabled.value).toBe(true);
  expect(window.Toast.success).toHaveBeenCalledWith(expect.stringContaining('Ctrl+Shift+L'));
  delete window.Toast;
});

test("openClientAction returns false without the client's route", () => {
  expect(openClientAction('lc_something', {})).toBe(false);
});
