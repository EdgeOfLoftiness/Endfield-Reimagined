import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { PROFILE_PREFS_KEY, resetProfilePrefs } from '../../endfield/profile/prefs';
import { resetWalls } from '../../endfield/walls';
import { DEFAULT_PREFS, prefs } from '../../shell/prefs';
import { fakeLcu, ready } from '../../test/fixtures';
import { prestigeTheme } from './look';
import { Profile } from './Profile';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
let store: Map<string, unknown>;
let iconWrite: number;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const drawer = () => root.querySelector<HTMLElement>('.ef-pf-drawer');
const pane = (name: string) => drawer()!.querySelector<HTMLElement>(`[data-pane="${name}"]`)!;
const button = (scope: ParentNode, text: string) => [...scope.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === text)!;
const section = () => root.querySelector<HTMLElement>('.rlc-profile')!;
const writes = () => fetchMock.mock.calls.filter((c) => c[1]?.method && c[1].method !== 'GET').map((c) => [c[1].method, c[0], JSON.parse(c[1].body ?? 'null')]);

function routes(url: string): unknown {
  if (url === '/lol-summoner/v2/summoners/puuid/me') return { gameName: 'Fred', summonerLevel: 120, profileIconId: 29 };
  if (url === '/lol-challenges/v1/summary-player-data/player/me') return { bannerId: '4', crestId: '1', prestigeCrestBorderLevel: 100, title: { itemId: 2000266, name: 'Darkin Blade' } };
  if (url === '/lol-inventory/v2/inventory/SUMMONER_ICON') return [{ itemId: 29 }, { itemId: 588 }];
  if (url === '/lol-game-data/assets/v1/summoner-icons.json') return [{ id: 29, title: 'Blue Bolt' }, { id: 588, title: 'Poro King' }];
  if (url === 'themes/endfield-nocturno/walls/lista.json') return [{ file: 'endfield-01.jpg', artist: 'Ann' }, { file: 'endfield-02.jpg', artist: 'Bea' }];
  return null;
}

beforeEach(() => {
  setLocale('en_US');
  prefs.value = DEFAULT_PREFS;
  store = new Map();
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  window.Toast = { success: vi.fn(), error: vi.fn() };
  resetProfilePrefs();
  resetWalls();
  iconWrite = 204;
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method && init.method !== 'GET') return new Response(null, { status: url.endsWith('/icon') ? iconWrite : 204 });
    const body = routes(url);
    return body === null ? new Response(null, { status: 404 }) : new Response(JSON.stringify(body), { status: 200 });
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
  delete window.DataStore;
  delete window.Toast;
});

async function mount(localPuuid = 'me') {
  const lcu = fakeLcu();
  lcu.currentSummoner.value = ready({ puuid: localPuuid, summonerId: 7 });
  lcu.game = { ...lcu.game, champions: async () => new Map() };
  act(() => render(<Profile lcu={lcu} puuid="me" />, root));
  await settle();
  await settle();
}

test('showcase shows the title; the Endfield Customize button and drawer only on your own profile', async () => {
  await mount('other');
  expect(root.querySelector('.rlc-pf-title')!.textContent).toBe('Darkin Blade');
  expect(root.querySelector('.ef-pf-customize')).toBeNull();
  expect(drawer()).toBeNull();
  expect(section().hasAttribute('data-ef-own')).toBe(false);
  expect(root.querySelector('.rlc-pf-id button')).toBeNull();
  render(null, root);
  await mount('me');
  expect(root.querySelector('.ef-pf-customize')!.textContent).toBe('Customize');
  expect(drawer()!.hidden).toBe(true);
  expect(section().hasAttribute('data-ef-own')).toBe(true);
  expect(root.querySelector('.ef-dossier')).not.toBeNull();
});

test('Customize opens the drawer on Background; tabs switch panes; Esc and × close it', async () => {
  await mount();
  act(() => root.querySelector<HTMLButtonElement>('.ef-pf-customize')!.click());
  expect(drawer()!.hidden).toBe(false);
  expect(pane('bg').hidden).toBe(false);
  expect(button(drawer()!, 'Background').getAttribute('aria-current')).toBe('page');
  act(() => button(drawer()!, 'File').click());
  expect(pane('bg').hidden).toBe(true);
  expect(pane('file').hidden).toBe(false);
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(drawer()!.hidden).toBe(true);
  act(() => root.querySelector<HTMLButtonElement>('.ef-pf-customize')!.click());
  act(() => drawer()!.querySelector<HTMLButtonElement>('.ef-pf-x')!.click());
  expect(drawer()!.hidden).toBe(true);
});

test('clicking the showcase icon opens the drawer on Icon: owned icons newest first, search filters, a pick writes it and the showcase follows', async () => {
  await mount();
  act(() => root.querySelector<HTMLButtonElement>('.rlc-pf-face')!.click());
  await settle();
  await settle();
  expect(pane('icon').hidden).toBe(false);
  const icons = () => [...pane('icon').querySelectorAll<HTMLButtonElement>('.ef-pf-icon')];
  expect(icons().map((b) => b.title)).toEqual(['Poro King', 'Blue Bolt']);
  expect(icons()[1]!.getAttribute('aria-pressed')).toBe('true');
  act(() => {
    const input = pane('icon').querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = 'bolt';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(icons().map((b) => b.title)).toEqual(['Blue Bolt']);
  act(() => {
    const input = pane('icon').querySelector<HTMLInputElement>('input[type="search"]')!;
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  act(() => icons()[0]!.click());
  await settle();
  expect(writes()).toEqual([['PUT', '/lol-summoner/v1/current-summoner/icon', { profileIconId: 588 }]]);
  expect(root.querySelector('.rlc-pf-showcase .rlc-pf-icon')!.getAttribute('src')).toContain('/588.jpg');
  expect(icons()[0]!.getAttribute('aria-pressed')).toBe('true');
});

test('a rejected icon write keeps the showcase and warns', async () => {
  iconWrite = 500;
  await mount();
  act(() => root.querySelector<HTMLButtonElement>('.rlc-pf-face')!.click());
  await settle();
  await settle();
  act(() => pane('icon').querySelector<HTMLButtonElement>('.ef-pf-icon')!.click());
  await settle();
  expect(root.querySelector('.rlc-pf-showcase .rlc-pf-icon')!.getAttribute('src')).toContain('/29.jpg');
  expect(window.Toast!.error).toHaveBeenCalledWith('Icon: could not change it');
});

test('File preferences are saved and change the page: callsign, field data and ghost text', async () => {
  await mount();
  act(() => root.querySelector<HTMLButtonElement>('.ef-pf-customize')!.click());
  act(() => button(drawer()!, 'File').click());
  act(() => {
    const input = pane('file').querySelector<HTMLInputElement>('input[data-pref="callsign"]')!;
    input.value = 'Warden';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  act(() => button(pane('file').querySelector('[data-pref="data"]')!, 'Hide').click());
  act(() => button(pane('file').querySelector('[data-pref="ghost"]')!, 'Off').click());
  expect(section().hasAttribute('data-ef-callsign')).toBe(true);
  expect(section().style.getPropertyValue('--ef-callsign')).toBe('"Warden"');
  expect(section().hasAttribute('data-ef-nodata')).toBe(true);
  expect(section().hasAttribute('data-ef-noghost')).toBe(true);
  expect(button(pane('file').querySelector('[data-pref="data"]')!, 'Hide').getAttribute('aria-pressed')).toBe('true');
  expect(store.get(PROFILE_PREFS_KEY)).toMatchObject({ callsign: 'Warden', data: false, ghost: false, games: 20, queue: 'all', opgg: true });
});

test('a wall picked as background marks the page and its tile; Splash goes back', async () => {
  await mount();
  act(() => root.querySelector<HTMLButtonElement>('.ef-pf-customize')!.click());
  await settle();
  const tiles = () => [...pane('bg').querySelectorAll<HTMLButtonElement>('.ef-wp-tile')];
  expect(tiles().map((b) => b.textContent)).toEqual(['SPLASH', '01', '02']);
  expect(tiles()[2]!.title).toBe('ART Bea');
  act(() => tiles()[2]!.click());
  expect(section().hasAttribute('data-ef-bg')).toBe(true);
  expect(section().style.getPropertyValue('--ef-pf-bg')).toBe('url("themes/endfield-nocturno/walls/endfield-02.jpg")');
  expect(tiles()[2]!.getAttribute('aria-pressed')).toBe('true');
  act(() => tiles()[0]!.click());
  expect(section().hasAttribute('data-ef-bg')).toBe(false);
  expect(tiles()[0]!.getAttribute('aria-pressed')).toBe('true');
});

test('prestige borders by level', () => {
  expect([1, 29, 30, 50, 74, 75, 100, 499, 500, 719].map(prestigeTheme)).toEqual([1, 1, 2, 3, 3, 4, 5, 20, 21, 21]);
});
