import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { Home, patchNotesUrl, shortPatch } from './Home';
import { setNavigationApi } from './riotFrame';

let host: HTMLElement;

beforeEach(() => {
  setLocale('en_US');
  host = document.body.appendChild(document.createElement('div'));
  window.Toast = { success: vi.fn(), error: vi.fn() };
});

afterEach(() => {
  render(null, host);
  host.remove();
  delete window.Toast;
});

const button = (text: string) => Array.from(host.querySelectorAll('button')).find((b) => b.textContent?.includes(text));

test('shortPatch extracts the first two numbers of the client version', () => {
  expect(shortPatch('16.19.823.0722')).toBe('16.19');
  expect(shortPatch('9.1.1')).toBe('9.1');
  for (const v of [null, undefined, '', 'abc', '16']) expect(shortPatch(v)).toBeNull();
});

test('patchNotesUrl builds the address from the locale and falls back to en-us', () => {
  expect(patchNotesUrl('es_MX')).toBe('https://www.leagueoflegends.com/es-mx/news/tags/patch-notes/');
  expect(patchNotesUrl('en_US')).toBe('https://www.leagueoflegends.com/en-us/news/tags/patch-notes/');
  for (const l of [null, undefined, '', '../x', 'es_MX/evil', 'javascript:alert(1)']) {
    expect(patchNotesUrl(l)).toBe('https://www.leagueoflegends.com/en-us/news/tags/patch-notes/');
  }
});

test('Play calls onPlay', () => {
  const onPlay = vi.fn();
  render(<Home version="16.19.823.0722" locale="en_US" onPlay={onPlay} />, host);
  button('Play')!.click();
  expect(onPlay).toHaveBeenCalledTimes(1);
});

test('shows the short version and opens the patch notes', () => {
  const open = vi.fn().mockReturnValue({});
  render(<Home version="16.19.823.0722" locale="en_US" onPlay={() => {}} open={open} />, host);
  const pill = button('16.19')!;
  expect(pill.textContent).toContain('Patch notes');
  pill.click();
  expect(open).toHaveBeenCalledWith('https://www.leagueoflegends.com/en-us/news/tags/patch-notes/');
});

test('without a known version, the shortcut shows only the label', () => {
  render(<Home version={null} locale="en_US" onPlay={() => {}} />, host);
  expect(button('Patch notes')!.textContent!.trim()).toBe('Patch notes');
});

test('if opening fails, it warns with a Toast', () => {
  render(<Home version="16.19.1" locale="en_US" onPlay={() => {}} open={() => null} />, host);
  button('Patch notes')!.click();
  expect(window.Toast!.error).toHaveBeenCalledTimes(1);
  render(<Home version="16.19.1" locale="en_US" onPlay={() => {}} open={() => { throw new Error('blocked'); }} />, host);
  button('Patch notes')!.click();
  expect(window.Toast!.error).toHaveBeenCalledTimes(2);
});

test('the home screen does not show a summoner name', () => {
  render(<Home version="16.19.1" locale="en_US" onPlay={() => {}} />, host);
  expect(host.textContent).not.toMatch(/Fred|anon-/);
  expect(host.querySelectorAll('button')).toHaveLength(3);
});

test("featured: Riot tabs, the tab's slides, a thumbnail switches the slide and See in store opens the store", async () => {
  const pages: Record<string, unknown> = {
    '/lol-activity-center/v1/content/client-nav': { data: [{ title: 'True Damage', action: { type: 'lc_home_tab', payload: { tabId: 'td' } } }] },
    '/lol-activity-center/v1/content/td': {
      blades: [{ type: 'mediaGallery', items: [
        { mediaGalleryItemID: 'y', header: { title: '*Yasuo', links: [{ media: { type: 'image', url: '/y.png' }, action: { type: 'lc_store_paw' } }] } },
        { mediaGalleryItemID: 's', header: { title: 'Senna', links: [{ media: { type: 'image', url: '/s.png' } }] } },
      ] }],
    },
  };
  const onStore = vi.fn();
  render(<Home version={null} locale="en_US" onPlay={() => {}} onStore={onStore} load={async (u) => pages[u] ?? null} />, host);
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 30));
  expect(host.querySelector('.rlc-feat-tabs')!.textContent).toBe('True Damage');
  expect(host.querySelector('.rlc-feat-side > .rlc-feat-tabs + .rlc-feat-info')).not.toBeNull();
  expect(host.querySelector('.rlc-feat-title')!.textContent).toBe('Yasuo');
  button('See in store')!.click();
  expect(onStore).toHaveBeenCalledTimes(1);
  (host.querySelector('[aria-label="Senna"]') as HTMLButtonElement).click();
  await new Promise((r) => setTimeout(r, 30));
  expect(host.querySelector('.rlc-feat-title')!.textContent).toBe('Senna');
  expect(button('See in store')).toBeUndefined();
});

test("featured: masthead logo and a button that opens the site in a frame on top (Esc closes), like the client's Pick'Ems", async () => {
  const pages: Record<string, unknown> = {
    '/lol-activity-center/v1/content/client-nav': { data: [{ title: 'Picks', action: { type: 'lc_home_tab', payload: { tabId: 'pk' } } }] },
    '/lol-activity-center/v1/content/pk': {
      blades: [{ type: 'leagueClientMastheadContentBlock', header: { media: { type: 'image', url: 'https://i/logo.png' }, subtitle: 'Make your picks', links: [{ title: 'Picks open', action: { type: 'open_iframe', payload: { url: 'https://picks.example/' } } }] } }],
    },
  };
  const open = vi.fn();
  render(<Home version={null} locale="en_US" onPlay={() => {}} open={open} load={async (u) => pages[u] ?? null} />, host);
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 30));
  expect(host.querySelector<HTMLImageElement>('.rlc-feat-logo')!.src).toBe('https://i/logo.png');
  expect(host.querySelector('.rlc-feat-title')).toBeNull();
  act(() => button('Picks open')!.click());
  expect(host.querySelector<HTMLIFrameElement>('.rlc-veil iframe')!.src).toBe('https://picks.example/');
  expect(open).not.toHaveBeenCalled();
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(host.querySelector('.rlc-veil')).toBeNull();
});

test("featured: with the client offering the managed-iframe, Pick'Ems opens in it (with the iframeId) and Esc destroys it", async () => {
  const frame = { appendTo: vi.fn(), destroy: vi.fn() };
  const create = vi.fn(() => frame);
  setNavigationApi({ activityCenter: { _activityCenterApi: { _appInstance: { __container__: { lookupFactory: () => ({ create }) } } } } });
  const pages: Record<string, unknown> = {
    '/lol-activity-center/v1/content/client-nav': { data: [{ title: 'Picks', action: { type: 'lc_home_tab', payload: { tabId: 'pk' } } }] },
    '/lol-activity-center/v1/content/pk': {
      blades: [{ type: 'leagueClientMastheadContentBlock', header: { links: [{ title: 'Picks open', action: { type: 'open_iframe', payload: { iframeId: 'picks_zack', url: 'https://picks.example/' } } }] } }],
    },
  };
  render(<Home version={null} locale="en_US" onPlay={() => {}} load={async (u) => pages[u] ?? null} />, host);
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 30));
  act(() => button('Picks open')!.click());
  expect(create).toHaveBeenCalledWith(expect.objectContaining({ id: 'picks_zack', url: 'https://picks.example/' }));
  expect(frame.appendTo).toHaveBeenCalledWith(host.querySelector('.rlc-veil [data-riot-frame]'));
  expect(host.querySelector('.rlc-veil iframe')).toBeNull();
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(frame.destroy).toHaveBeenCalledTimes(1);
  setNavigationApi(null);
});

test('featured: a skins tab without an image in the CMS fetches skins.json and shows the skin name', async () => {
  const pages: Record<string, unknown> = {
    '/lol-activity-center/v1/content/client-nav': { data: [{ title: 'Heart', action: { type: 'lc_home_tab', payload: { tabId: 'hs' } } }] },
    '/lol-activity-center/v1/content/hs': {
      blades: [{ type: 'mediaGallery', items: [{ mediaGalleryItemID: 'z', header: { title: '*Zack', links: [{ action: { type: 'lc_store_paw', payload: { inventoryType: 'CHAMPION_SKIN', itemId: '7' } } }] } }] }],
    },
    '/lol-game-data/assets/v1/skins.json': { '7': { name: 'Zack Steel Heart', uncenteredSplashPath: '/s/7.jpg' } },
  };
  const load = vi.fn(async (u: string) => pages[u] ?? null);
  render(<Home version={null} locale="en_US" onPlay={() => {}} load={load} />, host);
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 30));
  expect(load).toHaveBeenCalledWith('/lol-game-data/assets/v1/skins.json');
  expect(host.querySelector('.rlc-feat-title')!.textContent).toBe('Zack Steel Heart');
});

test('featured: the background changes slide with a crossfade, not a hard cut', async () => {
  vi.stubGlobal('Image', class { onload: (() => void) | null = null; set src(_: string) { setTimeout(() => this.onload?.()); } });
  const pages: Record<string, unknown> = {
    '/lol-activity-center/v1/content/client-nav': { data: [{ title: 'True Damage', action: { type: 'lc_home_tab', payload: { tabId: 'td' } } }] },
    '/lol-activity-center/v1/content/td': {
      blades: [{ type: 'mediaGallery', items: [
        { mediaGalleryItemID: 'y', header: { title: 'Yasuo', links: [{ media: { type: 'image', url: '/y.png' } }] } },
        { mediaGalleryItemID: 's', header: { title: 'Senna', links: [{ media: { type: 'image', url: '/s.png' } }] } },
      ] }],
    },
  };
  const wait = async () => { for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 20)); };
  const layers = () => [...host.querySelectorAll<HTMLElement>('.rlc-feat-bg.rlc-xfade .rlc-xfade-layer')].map((l) => l.style.backgroundImage);
  render(<Home version={null} locale="en_US" onPlay={() => {}} load={async (u) => pages[u] ?? null} />, host);
  await wait();
  expect(layers()).toEqual(['url("/y.png")']);
  (host.querySelector('[aria-label="Senna"]') as HTMLButtonElement).click();
  await wait();
  expect(layers()).toEqual(['url("/y.png")', 'url("/s.png")']);
  vi.unstubAllGlobals();
});

test('background only: the eye hides featured content, Play and patch notes; the crossed-out eye brings them back', async () => {
  const { prefs, DEFAULT_PREFS } = await import('../../shell/prefs');
  prefs.value = { ...DEFAULT_PREFS };
  const { act } = await import('preact/test-utils');
  act(() => render(<Home version="16.19.1" locale="en_US" onPlay={() => {}} />, host));
  act(() => host.querySelector<HTMLButtonElement>('button[aria-label="Show only the background"]')!.click());
  expect(prefs.value.homeBare).toBe(true);
  expect(host.querySelectorAll('button')).toHaveLength(1);
  expect(host.textContent).not.toContain('Play');
  act(() => host.querySelector<HTMLButtonElement>('button[aria-label="Show Home"]')!.click());
  expect(prefs.value.homeBare).toBe(false);
  expect(host.textContent).toContain('Play');
  prefs.value = { ...DEFAULT_PREFS };
});

test('no wallpaper-helper button on Home: only the eye and the patch notes', () => {
  render(<Home version="16.19.1" locale="en_US" onPlay={() => {}} />, host);
  expect(host.querySelector('.rlc-home-walls, .rlc-home-wallpanel')).toBeNull();
  expect([...host.querySelectorAll('.rlc-home-patch button')].map((b) => b.getAttribute('aria-label') ?? b.textContent)).toEqual(['Show only the background', 'Patch 16.19Patch notes']);
});

test("featured: Riot's Sanctum, store and Play buttons open the interface's own screens, never the client's", async () => {
  const route = vi.fn();
  setNavigationApi({ activityCenter: { route } });
  const pages: Record<string, unknown> = {
    '/lol-activity-center/v1/content/client-nav': { data: [{ title: 'Akali', action: { type: 'lc_home_tab', payload: { tabId: 'ak' } } }] },
    '/lol-activity-center/v1/content/ak': {
      blades: [{ type: 'leagueClientMastheadContentBlock', header: { title: 'K/DA Akali', links: [
        { title: 'Enter the Sanctum', action: { type: 'lc_loot', payload: { page: 'moon-skin', selectedLootId: 'banner-akali' } } },
        { title: 'Go to Store', action: { type: 'store_deeplink', payload: { items: [], page: 'featured' } } },
        { title: 'Queue up', action: { type: 'lc_open_lobby', payload: {} } },
      ] } }],
    },
  };
  const onLoot = vi.fn();
  const onStore = vi.fn();
  const onPlay = vi.fn();
  render(<Home version={null} locale="en_US" onPlay={onPlay} onStore={onStore} onLoot={onLoot} load={async (u) => pages[u] ?? null} />, host);
  for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 30));
  act(() => button('Enter the Sanctum')!.click());
  expect(onLoot).toHaveBeenCalledWith('sanctum', 'banner-akali');
  act(() => button('Go to Store')!.click());
  expect(onStore).toHaveBeenCalledTimes(1);
  act(() => button('Queue up')!.click());
  expect(onPlay).toHaveBeenCalledTimes(1);
  expect(route).not.toHaveBeenCalled();
});
