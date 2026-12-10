import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Lcu } from '../../lcu';
import { action, arenaSession, cell, fakeLcu, ready, session } from '../../test/fixtures';
import { ChampSelect, DIVE_MS, LOCK_FX_MS, MAP_INTRO_MS, START_NOTICE_MS } from './ChampSelect';
import { mutedMessage } from './muted';
import { BRAVE_MS, LOCK_SHOW_MS, REVEAL_MS } from './fx';
import { FAV_MS } from './Arena';
import { CARD_FX_MS } from './Teams';
import { CHROMA_HIDE_MS } from './Loadout';
import { BENCH_COOLDOWN_MS, BENCH_SLOTS, flipAt, forgetDeal, forgetReports, forgetTeamVoice } from './Swaps';
import { FLY_MS } from './aramFx';
import { DODGE_PATH } from '../../plugins/dodge';
import { setPrefs } from '../../shell/prefs';
import { resetWalls } from '../../endfield/walls';
import { cancelWatch, spectateEntry, watchJob, watchSpectateEntry } from '../social/spectate';
import { assignLanes, laneRows, STALE_MS } from './SpectateWait';

vi.mock('./scene/riftScene', () => ({ mountRift: () => ({ update() {}, dispose() {} }) }));
vi.mock('./scene/abyssScene', () => ({ mountAbyss: () => ({ update() {}, dispose() {} }) }));
vi.mock('./scene/arenaScene', () => ({ mountArena: () => ({ update() {}, dispose() {} }) }));

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  root.id = 'rlc-root';
  fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('Image', LoadedImage);
  forgetDeal();
  forgetReports();
  forgetTeamVoice();
});

class LoadedImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  decode = () => Promise.resolve();
  set src(_: string) {
    queueMicrotask(() => this.onload?.());
  }
}
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const CHAMPS = new Map([
  [103, { id: 103, name: 'Ahri', icon: '/i/103.png', roles: ['mage', 'assassin'] }],
  [157, { id: 157, name: 'Yasuo', icon: '/i/157.png', roles: ['fighter'] }],
  [266, { id: 266, name: 'Aatrox', icon: '/i/266.png', roles: ['fighter', 'tank'] }],
]);
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const btn = (text: string, scope: ParentNode = root) => [...scope.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === text || b.getAttribute('aria-label') === text);
const stage = () => root.querySelector<HTMLElement>('.rlc-cs-splash .rlc-xfade-layer:last-child')?.style.backgroundImage ?? '';
const call = (url: string) => fetchMock.mock.calls.filter((c) => c[0] === url);

function setup(s: ReturnType<typeof session> | null, over: Partial<Record<keyof Lcu, unknown>> = {}) {
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => CHAMPS, splash: async (id) => (id ? `/splash/${id}.jpg` : null) };
  const values: Partial<Record<keyof Lcu, unknown>> = { champSelect: ready(s), pickable: ready([103, 157, 266]), bannable: ready([103, 157]), ...over };
  for (const [k, v] of Object.entries(values)) (lcu[k as keyof Lcu] as { value: unknown }).value = v;
  act(() => render(<ChampSelect lcu={lcu} />, root));
  return lcu;
}

const me = cell({ cellId: 0, gameName: 'Fred', assignedPosition: 'middle' });
const ally = cell({ cellId: 1, gameName: '', puuid: 'p-ally' });
const enemy = cell({ cellId: 5, gameName: 'Zack', team: 2 });
const banTurn = () => session({ myTeam: [me, ally], theirTeam: [enemy], actions: [[action({ id: 0, type: 'ban', isInProgress: true })]] });
const pickTurn = (championId = 0) => session({ myTeam: [me, ally], theirTeam: [enemy], actions: [[action({ id: 6, type: 'pick', isInProgress: true, championId })]] });

test('ally cards with name and lane icon; an enemy with a hidden name becomes "Enemy N", with the champion only after locking in', async () => {
  setup(session({ myTeam: [me, ally], theirTeam: [cell({ cellId: 5, gameName: 'Zack', team: 2, nameVisibilityType: 'HIDDEN' }), cell({ cellId: 6, team: 2, gameName: '', championId: 157 }), cell({ cellId: 7, team: 2, gameName: 'Sam' })] }));
  await settle();
  const [mine, theirs] = root.querySelectorAll('.rlc-cs-team');
  expect(mine!.querySelectorAll('.rlc-cs-cell')).toHaveLength(2);
  expect(mine!.textContent).toContain('Fred');
  expect(mine!.querySelector('.rlc-cs-pos')!.getAttribute('aria-label')).toBe('Middle');
  expect(mine!.querySelector('.rlc-cs-pos svg')!.getAttribute('data-role')).toBe('MIDDLE');
  const foes = [...theirs!.querySelectorAll('.rlc-cs-cell')].map((c) => [c.querySelector('.rlc-cs-name')!.textContent, c.querySelector('.rlc-cs-status')?.textContent ?? '', c.getAttribute('data-state')]);
  expect(foes).toEqual([['Enemy 1', '', 'empty'], ['Enemy 2', 'Yasuo', 'locked'], ['Sam', '', 'empty']]);
  expect(theirs!.textContent).not.toContain('Zack');
});

test('stage: splash in the background, phase and time, big name, allies on the left, enemies on the right and a bar with Lock in', async () => {
  setup(session({ myTeam: [{ ...me, championPickIntent: 103 }, cell({ cellId: 1, championId: 266 })], theirTeam: [enemy], actions: [[action({ id: 6, type: 'pick', isInProgress: true, championId: 103 })]] }));
  await settle();
  await settle();
  await settle();
  expect(stage()).toContain('/splash/103000.jpg');
  expect(root.querySelector('.rlc-cs-side[data-side="mine"] .rlc-cs-team')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-side[data-side="theirs"] .rlc-cs-team')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-clock')!.textContent).toBe('Your turn to pick30 s');
  expect(root.querySelector('.rlc-cs-champ-name')!.textContent).toBe('Ahri');
  expect(root.querySelector('.rlc-cs-bar .rlc-cs-action')!.textContent).toBe('Lock in');
  const arts = [...root.querySelectorAll<HTMLElement>('.rlc-cs-side[data-side="mine"] .rlc-cs-art')];
  expect(arts.map((a) => [a.style.backgroundImage, a.dataset.locked])).toEqual([['url("/splash/103000.jpg")', undefined], ['url("/splash/266000.jpg")', 'true']]);
});

test('mouse over the grid swaps the stage preview; leaving the grid returns to the highlighted champion', async () => {
  setup(session({ myTeam: [{ ...me, championPickIntent: 103 }], actions: [[action({ id: 6, type: 'pick', isInProgress: true, championId: 103 })]] }));
  await settle();
  act(() => void btn('Yasuo')!.dispatchEvent(new MouseEvent('mouseenter')));
  await settle();
  await settle();
  await settle();
  expect(root.querySelector('.rlc-cs-champ-name')!.textContent).toBe('Yasuo');
  expect(stage()).toContain('/splash/157000.jpg');
  act(() => void root.querySelector('.rlc-cs-grid')!.dispatchEvent(new MouseEvent('mouseleave')));
  await settle();
  await settle();
  expect(root.querySelector('.rlc-cs-champ-name')!.textContent).toBe('Ahri');
  expect(fetchMock.mock.calls.filter((c) => c[1]?.method)).toEqual([]);
});

test('an empty name in the strip comes from lcu.name', async () => {
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => CHAMPS };
  lcu.name = async (p) => (p === 'p-ally' ? 'Bob' : null);
  lcu.champSelect.value = ready(banTurn());
  act(() => render(<ChampSelect lcu={lcu} />, root));
  await settle();
  expect(root.querySelector('.rlc-cs-team')!.textContent).toContain('Bob');
});

test('on my turn to ban: grid with bannable champions only, Ban button, click highlights and Ban completes', async () => {
  setup(banTurn());
  await settle();
  const names = [...root.querySelectorAll('.rlc-cs-champ')].map((c) => c.getAttribute('aria-label'));
  expect(names).toEqual(['No ban', 'Ahri', 'Yasuo']);
  expect(root.querySelector('.rlc-cs-phase')!.textContent).toBe('Ban a champion');
  act(() => btn('Yasuo')!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/actions/0')[0]![1].body)).toEqual({ championId: 157 });
});

test('No ban, first in the ban grid like the official client: marking it turns Ban into No ban and locks the ban with no champion', async () => {
  setup(banTurn());
  await settle();
  const none = root.querySelector<HTMLButtonElement>('.rlc-cs-tile[data-none] .rlc-cs-champ')!;
  expect(none.querySelector('img')!.getAttribute('src')).toBe('/lol-game-data/assets/v1/champion-icons/-1.png');
  expect(none.getAttribute('aria-pressed')).toBe('false');
  act(() => none.click());
  expect(call('/lol-champ-select/v1/session/actions/0')).toHaveLength(0);
  expect(none.getAttribute('aria-pressed')).toBe('true');
  const lock = root.querySelector<HTMLButtonElement>('.rlc-cs-lock')!;
  expect([lock.textContent, lock.disabled]).toEqual(['No ban', false]);
  act(() => lock.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/actions/0')[0]![1].body)).toEqual({ championId: -1, completed: true });
  act(() => btn('Yasuo')!.click());
  expect(none.getAttribute('aria-pressed')).toBe('false');
  expect(root.querySelector('.rlc-cs-lock')!.textContent).toBe('Ban');
});

test('No ban only shows while banning', async () => {
  setup(pickTurn(103));
  await settle();
  expect(root.querySelector('.rlc-cs-tile[data-none]')).toBeNull();
});

test('Ban/Confirm only enables with an allowed highlighted champion and sends completed', async () => {
  setup(pickTurn(103));
  await settle();
  expect(root.querySelector('.rlc-cs-phase')!.textContent).toBe('Your turn to pick');
  const confirm = btn('Lock in')!;
  expect(confirm.disabled).toBe(false);
  act(() => confirm.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/actions/6')[0]![1].body)).toEqual({ championId: 103, completed: true });
});

test('a highlighted champion that stopped being allowed disappears from the grid and disables Confirm', async () => {
  setup(pickTurn(103), { pickable: ready([157, 266]) });
  await settle();
  expect([...root.querySelectorAll('.rlc-cs-champ')].map((c) => c.getAttribute('aria-label'))).toEqual(['Aatrox', 'Yasuo']);
  expect(btn('Lock in')!.disabled).toBe(true);
});

test('off turn: no confirm or ban button, and clicking the grid sends nothing', async () => {
  setup(session({ myTeam: [me], actions: [[action({ actorCellId: 3, type: 'pick', isInProgress: true })]] }));
  await settle();
  expect(root.querySelector('.rlc-cs-phase')!.textContent).toBe('Waiting');
  expect(btn('Lock in')).toBeUndefined();
  expect(btn('Ban')).toBeUndefined();
  expect(root.querySelector('.rlc-cs-drawer')).toBeNull();
  act(() => btn('Show champions')!.click());
  act(() => root.querySelector<HTMLButtonElement>('.rlc-cs-champ')!.click());
  expect(fetchMock.mock.calls.filter((c) => c[1]?.method)).toEqual([]);
});

test('search by name', async () => {
  setup(pickTurn());
  await settle();
  const search = root.querySelector<HTMLInputElement>('input[aria-label="Search champion"]')!;
  act(() => {
    search.value = 'ah';
    search.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect([...root.querySelectorAll('.rlc-cs-champ')].map((c) => c.getAttribute('aria-label'))).toEqual(['Ahri']);
});

test('the search sits in the drawer header next to the title; the lane filters stay below', async () => {
  setup(pickTurn());
  await settle();
  const head = root.querySelector('.rlc-cs-drawer-head')!;
  expect(head.querySelector('h2')!.textContent).toBe('Champions');
  expect(head.querySelector('h2 + .rlc-cs-drawer-tools input[aria-label="Search champion"]')).not.toBeNull();
  expect(head.querySelector('.rlc-cs-sort')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-filters input')).toBeNull();
  expect(root.querySelector('.rlc-cs-filters')!.textContent).toContain('All');
});

test('sort by mastery (highest/lowest first) and by name (A to Z / Z to A); the choice is remembered', async () => {
  const store = new Map<string, unknown>();
  window.DataStore = { has: (k: string) => store.has(k), get: (k: string) => store.get(k), set: (k: string, v: unknown) => void store.set(k, v) } as unknown as typeof window.DataStore;
  fetchMock.mockImplementation(async (url: string) =>
    url === '/lol-champion-mastery/v1/p-me/champion-mastery'
      ? new Response(JSON.stringify([{ championId: 157, championPoints: 900000 }, { championId: 266, championPoints: 120 }]), { status: 200 })
      : new Response(null, { status: 204 }),
  );
  try {
    setup(pickTurn(), { chatMe: ready({ puuid: 'p-me' }) });
    await settle();
    await settle();
    const names = () => [...root.querySelectorAll('.rlc-cs-champ')].map((c) => c.getAttribute('aria-label'));
    const sort = (by: string) => root.querySelector<HTMLButtonElement>(`.rlc-cs-sort [data-sort="${by}"]`)!;
    expect(names()).toEqual(['Aatrox', 'Ahri', 'Yasuo']);
    expect(sort('name').getAttribute('aria-pressed')).toBe('true');
    act(() => sort('mastery').click());
    expect(names()).toEqual(['Yasuo', 'Aatrox', 'Ahri']);
    expect(sort('mastery').getAttribute('aria-pressed')).toBe('true');
    expect(sort('mastery').title).toBe('Highest mastery first');
    act(() => sort('mastery').click());
    expect(names()).toEqual(['Ahri', 'Aatrox', 'Yasuo']);
    expect(sort('mastery').dataset.dir).toBe('up');
    act(() => sort('name').click());
    expect(names()).toEqual(['Aatrox', 'Ahri', 'Yasuo']);
    act(() => sort('name').click());
    expect(names()).toEqual(['Yasuo', 'Ahri', 'Aatrox']);
    act(() => sort('mastery').click());
    expect(store.get('rlc.cs.gridOrder')).toBe('mastery-desc');
    render(null, root);
    setup(pickTurn(), { chatMe: ready({ puuid: 'p-me' }) });
    await settle();
    await settle();
    expect(names()).toEqual(['Yasuo', 'Aatrox', 'Ahri']);
  } finally {
    delete window.DataStore;
  }
});

test('your pick turn: a pulse comes in from the whole contour with every second of the clock, behind the teams, the grid and the bar; none when it is not your pick', async () => {
  vi.useFakeTimers();
  setup(pickTurn());
  const wave = root.querySelector('.rlc-cs-wave')!;
  expect(wave).not.toBeNull();
  expect(wave.querySelectorAll('.rlc-cs-wave-edge')).toHaveLength(1);
  expect(wave.querySelectorAll('.rlc-cs-wave-ring')).toHaveLength(2);
  for (const ui of ['.rlc-cs-side', '.rlc-cs-center', '.rlc-cs-bar']) expect(wave.compareDocumentPosition(root.querySelector(ui)!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  const css = (await import('node:fs')).readFileSync('src/endfield/css/70-champselect.css', 'utf8');
  expect(css).toMatch(/\$R \.rlc-cs-wave \{[^}]*z-index: 0;/);
  const ring = wave.querySelector('.rlc-cs-wave-ring');
  act(() => void vi.advanceTimersByTime(1000));
  expect(root.querySelector('.rlc-cs-wave')).toBe(wave);
  expect(wave.querySelector('.rlc-cs-wave-ring')).not.toBe(ring);
  render(null, root);
  setup(banTurn());
  expect(root.querySelector('.rlc-cs-wave')).toBeNull();
  render(null, root);
  setup(session({ myTeam: [me], actions: [[action({ actorCellId: 3, type: 'pick', isInProgress: true })]] }));
  expect(root.querySelector('.rlc-cs-wave')).toBeNull();
});

const LANES ={ '103': { recommendedPositions: ['MIDDLE'] }, '157': { recommendedPositions: ['MIDDLE', 'TOP'] }, '266': { recommendedPositions: ['TOP'] } };
const grid = (favs: Record<number, string[]>) => [103, 157, 266].map((id) => ({ id, positionsFavorited: favs[id] ?? [] }));

test('lane starts at the assigned position and filters; clicking again shows all', async () => {
  setup(session({ myTeam: [cell({ cellId: 0, assignedPosition: 'top' })], actions: [[action({ id: 6, type: 'pick', isInProgress: true })]] }), { lanes: ready(LANES), gridChampions: ready(grid({})) });
  await settle();
  expect(btn('Top')!.getAttribute('aria-pressed')).toBe('true');
  expect([...root.querySelectorAll('.rlc-cs-champ')].map((c) => c.getAttribute('aria-label'))).toEqual(['Aatrox', 'Yasuo']);
  act(() => btn('Middle')!.click());
  expect([...root.querySelectorAll('.rlc-cs-champ')].map((c) => c.getAttribute('aria-label'))).toEqual(['Ahri', 'Yasuo']);
  act(() => btn('Middle')!.click());
  expect(root.querySelectorAll('.rlc-cs-champ')).toHaveLength(3);
});

test('lane favorites come first with a star; the star toggles through the LCU', async () => {
  setup(session({ myTeam: [cell({ cellId: 0, assignedPosition: 'middle' })], actions: [[action({ id: 6, type: 'pick', isInProgress: true })]] }), { lanes: ready(LANES), gridChampions: ready(grid({ 157: ['middle'], 103: ['top'] })) });
  await settle();
  const tiles = [...root.querySelectorAll('.rlc-cs-tile')];
  expect(tiles.map((t) => t.querySelector('.rlc-cs-champ')!.getAttribute('aria-label'))).toEqual(['Yasuo', 'Ahri']);
  expect(tiles[0]!.querySelector('.rlc-cs-fav')!.getAttribute('aria-pressed')).toBe('true');
  expect(tiles[1]!.querySelector('.rlc-cs-fav')!.getAttribute('aria-pressed')).toBe('false');
  act(() => tiles[1]!.querySelector<HTMLButtonElement>('.rlc-cs-fav')!.click());
  expect(call('/lol-champ-select/v1/toggle-favorite/103/middle')[0]![1]).toEqual({ method: 'POST' });
});

test('stage: the splashes blend through the Crossfade', async () => {
  setup(session({ myTeam: [{ ...me, championPickIntent: 103 }], actions: [[action({ id: 6, type: 'pick', isInProgress: true, championId: 103 })]] }));
  await settle();
  await settle();
  expect(root.querySelector('.rlc-cs-splash')!.classList.contains('rlc-xfade')).toBe(true);
  act(() => void btn('Yasuo')!.dispatchEvent(new MouseEvent('mouseenter')));
  await settle();
  await settle();
  await settle();
  expect([...root.querySelectorAll<HTMLElement>('.rlc-cs-splash .rlc-xfade-layer')].map((l) => l.style.backgroundImage)).toEqual(['url("/splash/103000.jpg")', 'url("/splash/157000.jpg")']);
});

const menu = () => document.body.querySelector<HTMLElement>('.rlc-cs-ctx');
const menuItems = () => [...menu()!.querySelectorAll<HTMLButtonElement>('[role="menuitemcheckbox"]')];

test('right-clicking a champion opens the favorite-by-lane menu, checked where it is already a favorite', async () => {
  setup(session({ myTeam: [cell({ cellId: 0 })], actions: [[action({ id: 6, type: 'pick', isInProgress: true })]] }), { lanes: ready(LANES), gridChampions: ready(grid({ 103: ['middle', 'utility'] })) });
  await settle();
  const ahri = btn('Ahri')!;
  const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 120, clientY: 80 });
  act(() => void ahri.dispatchEvent(ev));
  expect(ev.defaultPrevented).toBe(true);
  expect(menu()!.getAttribute('aria-label')).toBe('Ahri');
  expect(menuItems().map((b) => [b.textContent, b.getAttribute('aria-checked')])).toEqual([
    ['Favorite for Top★', 'false'],
    ['Favorite for Jungle★', 'false'],
    ['Favorite for Middle★', 'true'],
    ['Favorite for Bottom★', 'false'],
    ['Favorite for Support★', 'true'],
  ]);
  expect(document.activeElement).toBe(menuItems()[0]);
  act(() => menuItems()[0]!.click());
  expect(call('/lol-champ-select/v1/toggle-favorite/103/top')[0]![1]).toEqual({ method: 'POST' });
  expect(menu()).toBeNull();
  expect(document.activeElement).toBe(ahri);
});

test('champion menu: Shift+F10 opens, Esc closes only the menu, clicking outside closes it', async () => {
  setup(session({ myTeam: [cell({ cellId: 0 })], actions: [[action({ id: 6, type: 'pick', isInProgress: true })]] }), { lanes: ready(LANES), gridChampions: ready(grid({})) });
  await settle();
  act(() => void btn('Yasuo')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', shiftKey: true, bubbles: true, cancelable: true })));
  expect(menu()!.getAttribute('aria-label')).toBe('Yasuo');
  act(() => void document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  expect(menu()).toBeNull();
  expect(root.querySelector('.rlc-cs-drawer')).not.toBeNull();
  act(() => void btn('Yasuo')!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })));
  act(() => document.body.querySelector<HTMLElement>('.rlc-cs-ctx-backdrop')!.click());
  expect(menu()).toBeNull();
  expect(fetchMock.mock.calls.filter((c) => c[1]?.method)).toEqual([]);
});

test('with no lane set the star stays hidden and there are no favorites in front', async () => {
  setup(session({ myTeam: [cell({ cellId: 0 })], actions: [[action({ id: 6, type: 'pick', isInProgress: true })]] }), { lanes: ready(LANES), gridChampions: ready(grid({ 266: ['top'] })) });
  await settle();
  expect(root.querySelector('.rlc-cs-fav')).toBeNull();
  expect([...root.querySelectorAll('.rlc-cs-tile')].map((t) => !!t.querySelector('.rlc-cs-fav-mark'))).toEqual([true, false, false]);
  expect([...root.querySelectorAll('.rlc-cs-champ')].map((c) => c.getAttribute('aria-label'))).toEqual(['Aatrox', 'Ahri', 'Yasuo']);
});

test('Leave only shows with showQuitButton and calls the LCU', async () => {
  setup(session({ myTeam: [me], showQuitButton: true } as never));
  await settle();
  act(() => btn('Leave champion select')!.click());
  expect(call('/lol-lobby-team-builder/champ-select/v1/session/quit')).toHaveLength(1);
  render(null, root);
  setup(session({ myTeam: [me], showQuitButton: false } as never));
  await settle();
  expect(btn('Leave champion select')).toBeUndefined();
});

test('dodge: only with the plugin on, asks for confirmation and then calls quitV2', async () => {
  setup(pickTurn());
  await settle();
  expect(btn('Dodge')).toBeUndefined();
  setPrefs({ dodge: true });
  await settle();
  act(() => btn('Dodge')!.click());
  expect(fetchMock.mock.calls.filter((c) => c[1]?.method)).toEqual([]);
  const dialog = root.querySelector('[role="dialog"]')!;
  expect(dialog.textContent).toContain('dodge penalty');
  act(() => btn('Dodge', dialog)!.click());
  expect(call(DODGE_PATH)).toHaveLength(1);
  expect(decodeURIComponent(DODGE_PATH)).toContain('["","teambuilder-draft","quitV2",""]');
  setPrefs({ dodge: false });
});

test('bans in the header strip, each team on its own side', async () => {
  setup(session({ myTeam: [me], theirTeam: [enemy], actions: [[action({ type: 'ban', completed: true, championId: 157 })], [action({ type: 'ban', completed: true, championId: 266, isAllyAction: false })]] }));
  await settle();
  const [mine, theirs] = root.querySelectorAll('.rlc-cs-head .rlc-cs-banstrip .rlc-cs-bans');
  expect(mine!.querySelector('[data-state="done"]')!.getAttribute('aria-label')).toBe('Yasuo');
  expect(mine!.querySelector('img')!.getAttribute('src')).toBe('/i/157.png');
  expect(theirs!.querySelector('[data-state="done"]')!.getAttribute('aria-label')).toBe('Aatrox');
});

test('background with the splash of the highlighted champion; without a champion, no splash', async () => {
  setup(session({ myTeam: [cell({ cellId: 0, championPickIntent: 103 })] }));
  await settle();
  await settle();
  await settle();
  expect(stage()).toContain('/splash/103000.jpg');
  render(null, root);
  setup(session({ myTeam: [cell({ cellId: 0, championId: 103, selectedSkinId: 103005 })] }));
  await settle();
  await settle();
  await settle();
  expect(stage()).toContain('/splash/103005.jpg');
  render(null, root);
  setup(session({ myTeam: [cell({ cellId: 0 })] }));
  await settle();
  await settle();
  expect(root.querySelector('.rlc-cs-splash')).toBeNull();
});

test('time: counts locally and re-anchors on every new value, even a repeated one in a new phase', async () => {
  vi.useFakeTimers();
  const lcu = setup(pickTurn());
  expect(root.querySelector('.rlc-cs-timer')!.textContent).toBe('30');
  act(() => void vi.advanceTimersByTime(5000));
  expect(root.querySelector('.rlc-cs-timer')!.textContent).toBe('25');
  act(() => {
    lcu.champSelect.value = ready(session({ myTeam: [me], timer: { phase: 'FINALIZATION', adjustedTimeLeftInPhase: 30000, totalTimeInPhase: 30000, internalNowInEpochMs: Date.now(), isInfinite: false } as never }));
  });
  expect(root.querySelector('.rlc-cs-timer')!.textContent).toBe('30');
  act(() => void vi.advanceTimersByTime(40000));
  expect(root.querySelector('.rlc-cs-timer')!.textContent).toBe('0');
});

test('a null session does not break', () => {
  setup(null);
  expect(root.querySelector('.rlc-champselect')).not.toBeNull();
});

test('locking in closes the grid and shows the skin carousel; the grid can be reopened by hand', async () => {
  const lcu = setup(pickTurn(103), { skins: ready([skin(103000, { isBase: true }), skin(103001)]) });
  await settle();
  expect(root.querySelector('.rlc-cs-grid')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-carousel')).toBeNull();
  act(() => {
    lcu.champSelect.value = ready(session({ myTeam: [cell({ cellId: 0, championId: 103, selectedSkinId: 103001 })], actions: [[action({ id: 6, type: 'pick', completed: true, championId: 103 })]] }));
  });
  expect(root.querySelector('.rlc-cs-grid')).toBeNull();
  expect(btn('Lock in')).toBeUndefined();
  expect([...root.querySelectorAll('.rlc-cs-carousel .rlc-cs-skin')].map((s) => s.getAttribute('aria-label'))).toEqual(['Skin 103000', 'Skin 103001']);
  expect(root.querySelector('.rlc-cs-skin-name')!.textContent).toBe('Skin 103001');
  act(() => btn('Show champions')!.click());
  expect(root.querySelector('.rlc-cs-grid')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-carousel')).toBeNull();
});

const skin = (id: number, over: Record<string, unknown> = {}) => ({ id, name: `Skin ${id}`, unlocked: true, disabled: false, isBase: false, tilePath: `/t/${id}.jpg`, childSkins: [], ...over });
const lockedMe = (over = {}) => session({ myTeam: [cell({ cellId: 0, championId: 103, selectedSkinId: 103000, spell1Id: 4, spell2Id: 14, ...over })], actions: [[action({ id: 6, type: 'pick', completed: true, championId: 103 })]] });

test('skins: only the unlocked ones; click applies; chromas of the selected skin show up and apply', async () => {
  setup(lockedMe({ selectedSkinId: 103001 }), {
    skins: ready([skin(103000, { isBase: true }), skin(103001, { childSkins: [{ id: 103010, name: 'Ruby', unlocked: true, colors: ['#f00'] }, { id: 103011, name: 'Sapphire', unlocked: false, colors: ['#00f'] }] }), skin(103002, { unlocked: false })]),
  });
  await settle();
  expect([...root.querySelectorAll('.rlc-cs-skin')].map((s) => s.getAttribute('aria-label'))).toEqual(['Skin 103000', 'Skin 103001']);
  expect(root.querySelector('.rlc-cs-skin[aria-pressed="true"]')!.getAttribute('aria-label')).toBe('Skin 103001');
  expect([...root.querySelectorAll('.rlc-cs-chroma')].map((s) => s.getAttribute('aria-label'))).toEqual(['Ruby']);
  act(() => btn('Skin 103000')!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/my-selection')[0]![1].body)).toEqual({ selectedSkinId: 103000 });
  await settle();
  act(() => btn('Ruby')!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/my-selection')[1]![1].body)).toEqual({ selectedSkinId: 103010 });
});

test('hovering a skin shows its chromas with a preview; one not owned is locked; clicking applies the chroma', async () => {
  setup(lockedMe({ selectedSkinId: 103000 }), {
    skins: ready([
      skin(103000, { isBase: true }),
      skin(103001, { childSkins: [{ id: 103010, name: 'Ruby', unlocked: true, colors: ['#f00'], chromaPreviewPath: '/c/103010.png' }, { id: 103011, name: 'Sapphire', unlocked: false, colors: ['#00f'], chromaPreviewPath: '/c/103011.png' }] }),
    ]),
  });
  await settle();
  const tile = btn('Skin 103001')!;
  expect(tile.dataset.chromas).toBe('true');
  expect(btn('Skin 103000')!.dataset.chromas).toBeUndefined();
  act(() => void tile.dispatchEvent(new MouseEvent('mouseenter')));
  const pop = root.querySelector('.rlc-cs-chroma-pop')!;
  expect(pop.getAttribute('aria-label')).toBe('Chromas · Skin 103001');
  const locked = btn('Sapphire · not owned', pop)!;
  expect(locked.disabled).toBe(true);
  act(() => void locked.dispatchEvent(new MouseEvent('mouseenter')));
  expect(pop.querySelector('.rlc-cs-chroma-preview img')!.getAttribute('src')).toBe('/c/103011.png');
  act(() => void btn('Ruby', pop)!.dispatchEvent(new MouseEvent('mouseenter')));
  expect(pop.querySelector('.rlc-cs-chroma-preview img')!.getAttribute('src')).toBe('/c/103010.png');
  act(() => btn('Ruby', pop)!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/my-selection')[0]![1].body)).toEqual({ selectedSkinId: 103010 });
  vi.useFakeTimers();
  act(() => void tile.dispatchEvent(new MouseEvent('mouseleave')));
  expect(root.querySelector('.rlc-cs-chroma-pop')).not.toBeNull();
  await act(async () => void (await vi.advanceTimersByTimeAsync(CHROMA_HIDE_MS + 10)));
  expect(root.querySelector('.rlc-cs-chroma-pop')).toBeNull();
});

test('a skin without chromas also shows a preview on hover (splash, animated when available); Preview opens full screen', async () => {
  setup(lockedMe({ selectedSkinId: 103000 }), { skins: ready([skin(103000, { isBase: true, splashPath: '/s/103000.jpg' }), skin(103001, { splashPath: '/s/103001.jpg', splashVideoPath: '/v/103001.webm' })]) });
  await settle();
  act(() => void btn('Skin 103000')!.dispatchEvent(new MouseEvent('mouseenter')));
  let pop = root.querySelector('.rlc-cs-chroma-pop')!;
  expect(pop.getAttribute('data-solo')).toBe('true');
  expect(pop.querySelector('.rlc-cs-skin-preview img')!.getAttribute('src')).toBe('/s/103000.jpg');
  expect(pop.querySelector('.rlc-cs-chroma-name')!.textContent).toBe('Skin 103000');
  act(() => void btn('Skin 103001')!.dispatchEvent(new MouseEvent('mouseenter')));
  pop = root.querySelector('.rlc-cs-chroma-pop')!;
  expect(pop.querySelector('.rlc-cs-skin-preview video')!.getAttribute('src')).toBe('/v/103001.webm');
  act(() => btn('Preview', pop)!.click());
  expect(root.querySelector('.rlc-pv')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-chroma-pop')).toBeNull();
});

test('a selected chroma keeps the parent skin marked', async () => {
  setup(lockedMe({ selectedSkinId: 103010 }), { skins: ready([skin(103001, { childSkins: [{ id: 103010, name: 'Ruby', unlocked: true, colors: [] }] })]) });
  await settle();
  expect(root.querySelector('.rlc-cs-skin[aria-pressed="true"]')!.getAttribute('aria-label')).toBe('Skin 103001');
  expect(root.querySelector('.rlc-cs-chroma[aria-pressed="true"]')!.getAttribute('aria-label')).toBe('Ruby');
});

const SPELLS = new Map([
  [4, { id: 4, name: 'Flash', icon: '/s/4.png', gameModes: ['CLASSIC', 'ARAM'] }],
  [14, { id: 14, name: 'Ignite', icon: '/s/14.png', gameModes: ['CLASSIC', 'ARAM'] }],
  [11, { id: 11, name: 'Smite', icon: '/s/11.png', gameModes: ['CLASSIC'] }],
  [32, { id: 32, name: 'Mark', icon: '/s/32.png', gameModes: ['ARAM'] }],
]);
function setupLoadout(over: Partial<Record<keyof Lcu, unknown>> = {}) {
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => CHAMPS, spells: async () => SPELLS, splash: async (id) => (id ? `/splash/${id}.jpg` : null) };
  const values: Partial<Record<keyof Lcu, unknown>> = {
    champSelect: ready(lockedMe()),
    gameflowSession: ready({ gameData: { queue: { gameMode: 'CLASSIC' } } }),
    perkPages: ready([{ id: 1, name: 'Middle', isValid: true, current: true }, { id: 2, name: 'Top', isValid: true }, { id: 3, name: 'Broken', isValid: false }]),
    currentPerkPage: ready({ id: 1, name: 'Middle' }),
    ...over,
  };
  for (const [k, v] of Object.entries(values)) (lcu[k as keyof Lcu] as { value: unknown }).value = v;
  act(() => render(<ChampSelect lcu={lcu} />, root));
}

test('spells: a slot lists those of the current mode and applies; choosing the one from the other slot swaps both', async () => {
  setupLoadout();
  await settle();
  act(() => btn('Spell 1: Flash')!.click());
  expect([...root.querySelectorAll('.rlc-cs-spell-option')].map((b) => b.getAttribute('aria-label'))).toEqual(['Flash', 'Ignite', 'Smite']);
  act(() => btn('Smite')!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/my-selection')[0]![1].body)).toEqual({ spell1Id: 11 });
  await settle();
  act(() => btn('Spell 1: Flash')!.click());
  act(() => btn('Ignite')!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/my-selection')[1]![1].body)).toEqual({ spell1Id: 14, spell2Id: 4 });
});

test('runes: the bar shows the current page and the Runes button opens the editor on top, with the ▾ list of pages', async () => {
  setupLoadout();
  await settle();
  expect(root.querySelector('.rlc-cs-page-name')!.textContent).toBe('Middle');
  expect(root.querySelector('select[aria-label="Rune pages"]')).toBeNull();
  act(() => btn('Edit rune pages')!.click());
  await settle();
  expect(root.querySelector('.rlc-champselect > .rlc-re[data-mode="overlay"]')).not.toBeNull();
  act(() => btn('Rune pages')!.click());
  const items = [...root.querySelectorAll<HTMLButtonElement>('.rlc-re-list-item')];
  expect(items.map((i) => i.textContent)).toEqual(['Middle', 'Top', 'Broken']);
  act(() => items[1]!.click());
  const [, init] = call('/lol-perks/v1/currentpage')[0]!;
  expect(init).toEqual({ method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '2' });
  act(() => btn('Close')!.click());
  expect(root.querySelector('.rlc-re')).toBeNull();
});

test('runes: the editor sits under the clock, so the timer and the bar stay in sight, and it closes by itself when the game starts', async () => {
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => CHAMPS, spells: async () => SPELLS, splash: async () => null };
  const at = (phase: string) => ({ ...lockedMe(), timer: { phase, adjustedTimeLeftInPhase: 20000, totalTimeInPhase: 30000, internalNowInEpochMs: Date.now(), isInfinite: false } });
  lcu.champSelect.value = ready(at('FINALIZATION') as never);
  lcu.gameflowSession.value = ready({ gameData: { queue: { gameMode: 'CLASSIC' } } } as never);
  lcu.perkPages.value = ready([{ id: 1, name: 'Middle', isValid: true, current: true }] as never);
  lcu.currentPerkPage.value = ready({ id: 1, name: 'Middle' } as never);
  act(() => render(<ChampSelect lcu={lcu} />, root));
  await settle();
  act(() => btn('Edit rune pages')!.click());
  await settle();
  expect(root.querySelector('.rlc-champselect')!.getAttribute('data-runes')).toBe('quick');
  expect(root.querySelector('.rlc-cs-center .rlc-re')).toBeNull();
  expect(root.querySelector('.rlc-champselect > .rlc-re[data-mode="overlay"]')).not.toBeNull();
  expect(root.querySelector<HTMLElement>('.rlc-champselect')!.style.getPropertyValue('--cs-head-h')).toMatch(/^[0-9]+px$/);
  expect(root.querySelector('.rlc-cs-head .rlc-cs-timer')!.textContent).toBe('20');
  expect(root.querySelector('.rlc-cs-bar')).not.toBeNull();
  act(() => void (lcu.champSelect.value = ready(at('GAME_STARTING') as never)));
  await settle();
  expect(root.querySelector('.rlc-re')).toBeNull();
  expect(root.querySelector('.rlc-champselect')!.hasAttribute('data-runes')).toBe(false);
});

test('runes: the bar has one button for the recommended pages and another to edit your own, like the client', async () => {
  setupLoadout();
  await settle();
  act(() => btn('Recommended runes')!.click());
  await settle();
  expect(root.querySelector('.rlc-re')!.getAttribute('data-tab')).toBe('recommender');
  act(() => btn('Close')!.click());
  act(() => btn('Edit rune pages')!.click());
  await settle();
  expect(root.querySelector('.rlc-re')!.getAttribute('data-tab')).toBe('editor');
});

test('a champ select session that stops answering for a moment keeps the last selection on screen instead of emptying it', async () => {
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => CHAMPS, spells: async () => SPELLS, splash: async () => null };
  lcu.champSelect.value = ready(lockedMe() as never);
  act(() => render(<ChampSelect lcu={lcu} />, root));
  await settle();
  expect(root.querySelector('.rlc-cs-bar')).not.toBeNull();
  act(() => void (lcu.champSelect.value = { status: 'unavailable', data: null }));
  await settle();
  expect(root.querySelector('.rlc-cs-bar')).not.toBeNull();
  act(() => void (lcu.champSelect.value = { status: 'ready', data: null }));
  await settle();
  expect(root.querySelector('.rlc-cs-bar')).toBeNull();
});

test('received swap: card with Accept and Decline', async () => {
  setup(session({ myTeam: [me, cell({ cellId: 1, gameName: 'Zack' })], trades: [{ id: 7, cellId: 1, state: 'RECEIVED' }] as never }));
  await settle();
  const card = root.querySelector('.rlc-cs-swap')!;
  expect(card.textContent).toContain('Zack');
  expect(card.textContent).toContain('swap champions');
  act(() => btn('Accept', card)!.click());
  expect(call('/lol-champ-select/v1/session/champion-swaps/7/accept')).toHaveLength(1);
  await settle();
  act(() => btn('Decline', card)!.click());
  expect(call('/lol-champ-select/v1/session/champion-swaps/7/decline')).toHaveLength(1);
});

test('sent swap: waiting, with Cancel', async () => {
  setup(session({ myTeam: [me, cell({ cellId: 1, gameName: 'Zack' })], pickOrderSwaps: [{ id: 8, cellId: 1, state: 'SENT' }] as never }));
  await settle();
  const card = root.querySelector('.rlc-cs-swap')!;
  expect(card.textContent).toContain('Waiting for Zack');
  act(() => btn('Cancel', card)!.click());
  expect(call('/lol-champ-select/v1/session/pick-order-swaps/8/cancel')).toHaveLength(1);
});

const acts = (cellEl: Element) => [...cellEl.querySelectorAll<HTMLButtonElement>('.rlc-cs-acts .rlc-cs-act')];

test('ally cards: a button for each swap available with them and one to report; none on mine', async () => {
  setup(session({
    myTeam: [me, cell({ cellId: 1, gameName: 'Zack' }), cell({ cellId: 2, gameName: 'Bob' })],
    trades: [{ id: 7, cellId: 1, state: 'AVAILABLE' }, { id: 9, cellId: 2, state: 'INVALID' }] as never,
    positionSwaps: [{ id: 11, cellId: 1, state: 'AVAILABLE' }] as never,
  }));
  await settle();
  const cells = root.querySelectorAll('.rlc-cs-team')[0]!.querySelectorAll('.rlc-cs-cell');
  expect(cells[0]!.querySelector('.rlc-cs-acts')).toBeNull();
  expect(root.querySelector('.rlc-col-menu')).toBeNull();
  expect(acts(cells[1]!).map((b) => [b.getAttribute('data-kind'), b.getAttribute('aria-label')])).toEqual([['champion', 'Swap champion'], ['position', 'Swap position'], ['mute', 'Mute player'], ['report', 'Report player']]);
  expect(acts(cells[2]!).map((b) => b.getAttribute('data-kind'))).toEqual(['mute', 'report']);
  act(() => btn('Swap position', cells[1]!)!.click());
  expect(call('/lol-champ-select/v1/session/position-swaps/11/request')).toHaveLength(1);
  expect(call('/lol-champ-select/v1/session/champion-swaps/7/request')).toHaveLength(0);
});

test('report in champ select: reasons like the client, one click sends it and the button stays as sent', async () => {
  const success = vi.fn();
  vi.stubGlobal('Toast', { success, error: vi.fn() });
  const zack = cell({ cellId: 1, gameName: 'Zack', puuid: 'p-zack', obfuscatedPuuid: 'o-zack' });
  const lcu = setup(session({ gameId: 77, myTeam: [me, zack] }));
  lcu.gameflowSession.value = ready({ gameData: { queue: { id: 440, gameMode: 'CLASSIC' } } }) as never;
  await settle();
  const report = () => btn('Report player', root.querySelector('.rlc-cs-team')!)!;
  act(() => report().click());
  expect(root.querySelector('.rlc-menu-head')!.textContent).toBe('Report Zack');
  expect([...root.querySelectorAll('[role="menuitem"]')].map((b) => b.textContent)).toEqual(['Comms abuse', 'Griefing / hostage taking', 'Inappropriate name']);
  act(() => btn('Griefing / hostage taking')!.click());
  await settle();
  const sent = call('/lol-player-report-sender/v1/champ-select-reports');
  expect(sent).toHaveLength(1);
  expect(JSON.parse(sent[0]![1].body)).toEqual({ offenderPuuid: 'p-zack', obfuscatedOffenderPuuid: 'o-zack', gameId: 77, categories: ['DISRESPECTFUL_BEHAVIOR'] });
  expect(success).toHaveBeenCalledWith('Report sent: Zack');
  expect(root.querySelector('.rlc-menu')).toBeNull();
  const done = btn('Report sent', root.querySelector('.rlc-cs-team')!)!;
  expect(done.disabled).toBe(true);
  expect(done.getAttribute('data-done')).toBe('true');
});

test('report in ranked solo with a hidden ally: no name reason, sent with the obfuscated id', async () => {
  const hidden = cell({ cellId: 1, gameName: '', puuid: '', obfuscatedPuuid: 'o-1', assignedPosition: 'top', nameVisibilityType: 'HIDDEN' });
  const lcu = setup(session({ gameId: 78, myTeam: [me, hidden] }));
  lcu.gameflowSession.value = ready({ gameData: { queue: { id: 420, gameMode: 'CLASSIC' } } }) as never;
  await settle();
  act(() => btn('Report player')!.click());
  expect(root.querySelector('.rlc-menu-head')!.textContent).toBe('Report Top');
  expect([...root.querySelectorAll('[role="menuitem"]')].map((b) => b.textContent)).toEqual(['Comms abuse', 'Griefing / hostage taking']);
  act(() => btn('Comms abuse')!.click());
  await settle();
  expect(JSON.parse(call('/lol-player-report-sender/v1/champ-select-reports')[0]![1].body)).toEqual({ offenderPuuid: '', obfuscatedOffenderPuuid: 'o-1', gameId: 78, categories: ['COMMS_ABUSE_TEXT'] });
});

const ROOM = 'cs-room@champ-select.pvp.net';
const notices = () => call(`/lol-chat/v1/conversations/${encodeURIComponent(ROOM)}/messages`).map((c) => JSON.parse(c[1].body));

test('mute in champ select: toggles like the client, the button shows it and the room chat gets the notice', async () => {
  const zack = cell({ cellId: 1, gameName: 'Zack', puuid: 'p-zack', summonerId: 55, obfuscatedPuuid: 'o-zack', obfuscatedSummonerId: 66 });
  const lcu = setup(session({ myTeam: [me, zack], chatDetails: { multiUserChatId: 'cs-room' } } as never));
  lcu.conversations.value = ready([{ id: ROOM, type: 'championSelect' }]) as never;
  await settle();
  act(() => btn('Mute player')!.click());
  await settle();
  const sent = call('/lol-champ-select/v1/toggle-player-muted');
  expect(sent).toHaveLength(1);
  expect(JSON.parse(sent[0]![1].body)).toEqual({ summonerId: 55, puuid: 'p-zack', obfuscatedSummonerId: 66, obfuscatedPuuid: 'o-zack' });
  expect(btn('Unmute player')!.getAttribute('data-on')).toBe('true');
  expect(notices()).toEqual([{ body: 'Zack is muted.', type: 'celebration' }]);
  expect(mutedMessage({ fromPuuid: 'p-zack', timestamp: new Date(Date.now() + 1000).toISOString() })).toBe(true);
  expect(mutedMessage({ fromPuuid: 'p-zack', timestamp: '2020-01-01T00:00:00.000Z' })).toBe(false);
  expect(mutedMessage({ fromPuuid: 'someone-else', timestamp: new Date(Date.now() + 1000).toISOString() })).toBe(false);
  act(() => btn('Unmute player')!.click());
  await settle();
  expect(call('/lol-champ-select/v1/toggle-player-muted')).toHaveLength(2);
  expect(btn('Mute player')!.getAttribute('data-on')).toBeNull();
  expect(notices().map((n) => n.body)).toEqual(['Zack is muted.', 'Zack is unmuted.']);
  expect(mutedMessage({ fromPuuid: 'p-zack', timestamp: new Date(Date.now() + 1000).toISOString() })).toBe(false);
});

test('reporting comms abuse: the notice goes to the room chat and the player is muted, like the client', async () => {
  const success = vi.fn();
  vi.stubGlobal('Toast', { success, error: vi.fn() });
  const zack = cell({ cellId: 1, gameName: 'Zack', puuid: 'p-zack' });
  const lcu = setup(session({ myTeam: [me, zack], chatDetails: { multiUserChatId: 'cs-room' } } as never));
  lcu.conversations.value = ready([{ id: ROOM, type: 'championSelect' }]) as never;
  await settle();
  act(() => btn('Report player')!.click());
  act(() => btn('Comms abuse')!.click());
  await settle();
  await settle();
  expect(call('/lol-player-report-sender/v1/champ-select-reports')).toHaveLength(1);
  expect(call('/lol-champ-select/v1/toggle-player-muted')).toHaveLength(1);
  expect(notices().map((n) => n.body)).toEqual(['Thank you, your report for Zack has been submitted. The game will continue.', 'Zack is muted.']);
  expect(success).not.toHaveBeenCalled();
  expect(btn('Unmute player')).toBeDefined();
});

test('game starting: the room chat gets the starting-soon notice once, after a moment', async () => {
  vi.useFakeTimers();
  const starting = () => live({ myTeam: [cell({ ...me, championId: 103 })], chatDetails: { multiUserChatId: 'cs-room' }, timer: { phase: 'GAME_STARTING', adjustedTimeLeftInPhase: 0, totalTimeInPhase: 0, internalNowInEpochMs: Date.now(), isInfinite: false } } as never);
  const lcu = setup(starting());
  lcu.conversations.value = ready([{ id: ROOM, type: 'championSelect' }]) as never;
  await act(async () => void (await vi.advanceTimersByTimeAsync(START_NOTICE_MS - 100)));
  expect(notices()).toEqual([]);
  await act(async () => void (await vi.advanceTimersByTimeAsync(200)));
  expect(notices().map((n) => n.body.slice(0, 21))).toEqual(['[System Notification]']);
  act(() => void (lcu.champSelect.value = ready(starting())));
  await act(async () => void (await vi.advanceTimersByTimeAsync(START_NOTICE_MS + 100)));
  expect(notices()).toHaveLength(1);
});

test('report that fails: the button stays available to try again', async () => {
  vi.stubGlobal('Toast', { success: vi.fn(), error: vi.fn() });
  setup(session({ myTeam: [me, cell({ cellId: 1, gameName: 'Zack' })] }));
  await settle();
  fetchMock.mockImplementation(async (url: string) => (url === '/lol-player-report-sender/v1/champ-select-reports' ? new Response('{}', { status: 500 }) : new Response(null, { status: 204 })));
  act(() => btn('Report player')!.click());
  act(() => btn('Comms abuse')!.click());
  await settle();
  expect(btn('Report sent')).toBeUndefined();
  expect(btn('Report player')!.disabled).toBe(false);
});

test('ARAM: the bench swaps on click; reroll shows the rest and disables with no rerolls left', async () => {
  const lcu = setup(session({ myTeam: [me], benchEnabled: true, benchChampions: [{ championId: 157, isPriority: false }] as never, allowRerolling: true, rerollsRemaining: 2 }));
  await settle();
  act(() => btn('Yasuo', root.querySelector('.rlc-cs-bench')!)!.click());
  expect(call('/lol-champ-select/v1/session/bench/swap/157')).toHaveLength(1);
  const reroll = btn('Reroll (2)')!;
  act(() => reroll.click());
  expect(call('/lol-champ-select/v1/session/my-selection/reroll')).toHaveLength(1);
  act(() => {
    lcu.champSelect.value = ready(session({ myTeam: [me], benchEnabled: true, benchChampions: [] as never, allowRerolling: true, rerollsRemaining: 0 }));
  });
  expect(btn('Reroll (0)')!.disabled).toBe(true);
});

test('ARAM: a bench champion outside those I can play is grayed out and does not swap, like in the client', async () => {
  const bench = [{ championId: 157, isPriority: false }, { championId: 266, isPriority: false }];
  setup(session({ myTeam: [me], benchEnabled: true, benchChampions: bench as never }), { pickable: ready([103, 157]) });
  await settle();
  const scope = root.querySelector('.rlc-cs-bench')!;
  const locked = btn('Aatrox · Unavailable to you', scope)!;
  expect(locked.disabled).toBe(true);
  expect(locked.dataset.locked).toBe('true');
  expect(btn('Yasuo', scope)!.dataset.locked).toBeUndefined();
  act(() => locked.click());
  expect(call('/lol-champ-select/v1/session/bench/swap/266')).toHaveLength(0);
});

test('ARAM: after swapping, the bench waits 3 s; so does whoever just arrived on the bench', async () => {
  const bench = [{ championId: 157, isPriority: false }, { championId: 266, isPriority: false }];
  const lcu = setup(session({ myTeam: [me], benchEnabled: true, benchChampions: bench as never }));
  await settle();
  vi.useFakeTimers();
  act(() => btn('Yasuo', root.querySelector('.rlc-cs-bench')!)!.click());
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  const aatrox = () => btn('Aatrox', root.querySelector('.rlc-cs-bench')!)!;
  expect(aatrox().disabled).toBe(true);
  expect(aatrox().dataset.cooldown).toBe('true');
  await act(async () => void (await vi.advanceTimersByTimeAsync(BENCH_COOLDOWN_MS + 10)));
  expect(aatrox().disabled).toBe(false);
  act(() => void (lcu.champSelect.value = ready(session({ myTeam: [me], benchEnabled: true, benchChampions: [...bench, { championId: 103, isPriority: false }] as never }))));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  const ahri = () => btn('Ahri', root.querySelector('.rlc-cs-bench')!)!;
  expect(ahri().disabled).toBe(true);
  expect(aatrox().disabled).toBe(false);
  await act(async () => void (await vi.advanceTimersByTimeAsync(BENCH_COOLDOWN_MS + 10)));
  expect(ahri().disabled).toBe(false);
});

test('hovering the grid does not change the header size (the grid used to jump up and down on the first row)', async () => {
  setup(pickTurn());
  await settle();
  const head = root.querySelector('.rlc-cs-head')!;
  const shape = () => [...head.children].map((e) => e.tagName + e.className).join('|');
  const before = shape();
  expect(root.querySelector('.rlc-cs-champ-name')!.getAttribute('data-empty')).toBe('true');
  act(() => void root.querySelector('.rlc-cs-grid .rlc-cs-champ')!.dispatchEvent(new MouseEvent('mouseenter')));
  await settle();
  expect(root.querySelector('.rlc-cs-champ-name')!.getAttribute('data-empty')).toBeNull();
  expect(shape()).toBe(before);
});

test('time when mounting mid-phase discounts what has passed since the LCU value', () => {
  vi.useFakeTimers();
  vi.setSystemTime(100000);
  setup(session({ myTeam: [me], timer: { phase: 'BAN_PICK', adjustedTimeLeftInPhase: 34000, totalTimeInPhase: 34000, internalNowInEpochMs: 80000, isInfinite: false } as never }));
  expect(root.querySelector('.rlc-cs-timer')!.textContent).toBe('14');
});

test('Confirm stays disabled while the click highlight has not come back yet', async () => {
  fetchMock.mockImplementation(() => new Promise(() => {}));
  setup(pickTurn(103));
  await settle();
  act(() => btn('Yasuo')!.click());
  expect(btn('Lock in')!.disabled).toBe(true);
});

test('id -1 (no champion) in the available list does not become a tile', async () => {
  setup(pickTurn(), { pickable: ready([-1, 103]) });
  await settle();
  expect([...root.querySelectorAll('.rlc-cs-champ')].map((c) => c.getAttribute('aria-label'))).toEqual(['Ahri']);
});

test('after toggling the favorite, the star follows the champion grid-champions (all-grid-champions goes stale)', async () => {
  fetchMock.mockImplementation(async (url: string) =>
    url === '/lol-champ-select/v1/grid-champions/103' ? new Response(JSON.stringify({ id: 103, positionsFavorited: ['middle'] }), { status: 200 }) : new Response(null, { status: 204 }));
  setup(session({ myTeam: [cell({ cellId: 0, assignedPosition: 'middle' })], actions: [[action({ id: 6, type: 'pick', isInProgress: true })]] }), { lanes: ready(LANES), gridChampions: ready(grid({})) });
  await settle();
  const ahri = () => [...root.querySelectorAll('.rlc-cs-tile')].find((t) => t.querySelector('.rlc-cs-champ')!.getAttribute('aria-label') === 'Ahri')!;
  act(() => ahri().querySelector<HTMLButtonElement>('.rlc-cs-fav')!.click());
  await settle();
  await settle();
  expect(ahri().querySelector('.rlc-cs-fav')!.getAttribute('aria-pressed')).toBe('true');
  expect(root.querySelectorAll('.rlc-cs-champ')[0]!.getAttribute('aria-label')).toBe('Ahri');
});

test('planning: a click declares the intent on the pick action, with no confirm button', async () => {
  const planning = { phase: 'PLANNING', adjustedTimeLeftInPhase: 20000, totalTimeInPhase: 20000, internalNowInEpochMs: Date.now(), isInfinite: false } as never;
  setup(session({ myTeam: [me], timer: planning, actions: [[action({ id: 0, type: 'ban', isInProgress: true })], [action({ id: 6, type: 'pick' })]] }));
  await settle();
  expect(btn('Ban')).toBeUndefined();
  expect(btn('Lock in')).toBeUndefined();
  act(() => btn('Ahri')!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/actions/6')[0]![1].body)).toEqual({ championId: 103 });
});

test('off turn with my pick still to come: the grid declares the intent on it, like Riot, with no lock button', async () => {
  setup(session({ myTeam: [{ ...me, championPickIntent: 157 }, ally], actions: [[action({ id: 0, type: 'ban', isInProgress: true, completed: true, championId: 266 }), action({ id: 1, actorCellId: 1, type: 'ban', isInProgress: true })], [action({ id: 6, type: 'pick' })]] }));
  await settle();
  expect(btn('Lock in')).toBeUndefined();
  expect(btn('Ban')).toBeUndefined();
  act(() => btn('Show champions')!.click());
  expect(btn('Yasuo')!.getAttribute('aria-pressed')).toBe('true');
  act(() => btn('Ahri')!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/actions/6')[0]![1].body)).toEqual({ championId: 103 });
  expect(call('/lol-champ-select/v1/session/actions/0')).toEqual([]);
});

test('while I am banning the grid sets the ban, not the pick intent', async () => {
  setup(session({ myTeam: [me], actions: [[action({ id: 0, type: 'ban', isInProgress: true })], [action({ id: 6, type: 'pick' })]] }));
  await settle();
  act(() => btn('Ahri')!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/actions/0')[0]![1].body)).toEqual({ championId: 103 });
  expect(call('/lol-champ-select/v1/session/actions/6')).toEqual([]);
});

test('banned and locked by another stay in the grid, grayed out and unclickable, even if the LCU still lists them', async () => {
  setup(session({ myTeam: [me, ally], actions: [[action({ type: 'ban', completed: true, championId: 157 })], [action({ actorCellId: 1, type: 'pick', completed: true, championId: 266 }), action({ id: 6, type: 'pick', isInProgress: true })]] }), { pickable: ready([103, 157]) });
  await settle();
  const tiles = [...root.querySelectorAll<HTMLElement>('.rlc-cs-tile')];
  expect(tiles.map((t) => [t.querySelector('button')!.getAttribute('aria-label'), t.dataset.state])).toEqual([['Aatrox · Already picked', 'picked'], ['Ahri', undefined], ['Yasuo · Banned', 'banned']]);
  const yasuo = btn('Yasuo · Banned')!;
  expect(yasuo.disabled).toBe(true);
  act(() => yasuo.click());
  expect(fetchMock.mock.calls.filter((c) => c[1]?.method)).toEqual([]);
});

test('banning the champion an ally wants shows the warning; its tile comes marked', async () => {
  const wanting = { ...ally, championPickIntent: 157 };
  setup(session({ myTeam: [me, wanting], theirTeam: [enemy], actions: [[action({ id: 0, type: 'ban', isInProgress: true, championId: 103 })]] }));
  await settle();
  expect(root.querySelector('.rlc-cs-warn')).toBeNull();
  expect(root.querySelector('.rlc-cs-tile[data-wanted="true"] button')!.getAttribute('aria-label')).toBe('Yasuo · An ally wants to play');
  setup(session({ myTeam: [me, wanting], theirTeam: [enemy], actions: [[action({ id: 0, type: 'ban', isInProgress: true, championId: 157 })]] }));
  await settle();
  expect(root.querySelector('.rlc-cs-warn')!.textContent).toBe('An ally wants to play this champion.');
  expect(btn('Ban')!.disabled).toBe(false);
});

test('a null ban shows as an empty frame on the team of whoever did not ban', async () => {
  setup(session({ myTeam: [me], theirTeam: [enemy], actions: [[action({ type: 'ban', completed: true, championId: 157 }), action({ type: 'ban', completed: true, championId: 0 }), action({ type: 'ban', completed: true, championId: -1, isAllyAction: false })]] }));
  await settle();
  const [mine, theirs] = root.querySelectorAll('.rlc-cs-bans');
  expect([...mine!.children].map((e) => e.getAttribute('alt') ?? e.getAttribute('aria-label'))).toEqual(['Yasuo', 'No ban']);
  expect(theirs!.querySelector('.rlc-cs-ban-none')!.getAttribute('title')).toBe('No ban');
});

const aramTimer = (phase: string) => ({ phase, adjustedTimeLeftInPhase: 12000, totalTimeInPhase: 12000, internalNowInEpochMs: 0, isInfinite: false }) as never;
const subsetOf = (ids: number[]) => Object.assign(ready(ids), { refresh: async () => {} });

test('ARAM with cards: no grid or Lock in; clicking a card picks it and the third is the lucky card', async () => {
  setup(session({ myTeam: [me], allowSubsetChampionPicks: true, benchEnabled: true, actions: [[action({ id: 6, type: 'pick', isInProgress: true })]] } as never), { subset: subsetOf([103, 157, 266]) });
  await settle();
  expect(root.querySelector('.rlc-cs-drawer')).toBeNull();
  expect(btn('Show champions')).toBeUndefined();
  expect(btn('Lock in')).toBeUndefined();
  expect(root.querySelector('.rlc-cs-cards-title')!.textContent).toBe('Choose your champion');
  const cards = [...root.querySelectorAll<HTMLButtonElement>('.rlc-cs-card')];
  expect(cards.map((c) => c.getAttribute('aria-label'))).toEqual(['Ahri', 'Yasuo', 'Aatrox · Lucky card']);
  await vi.waitFor(() => expect(cards.every((c) => c.hasAttribute('data-up'))).toBe(true), { timeout: 3000 });
  act(() => void cards[1]!.dispatchEvent(new MouseEvent('mouseenter')));
  await settle();
  expect(root.querySelector('.rlc-cs-champ-name')!.textContent).toBe('Yasuo');
  act(() => cards[1]!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/actions/6')[0]![1].body)).toEqual({ championId: 157, completed: true });
});

test('ARAM with cards: after picking, bench without reroll; during the pick only my cards leave the bench', async () => {
  const picked = { ...me, championId: 157 };
  const bench = [{ championId: 103, isPriority: false }, { championId: 266, isPriority: false }];
  const lcu = setup(session({ myTeam: [picked], allowSubsetChampionPicks: true, benchEnabled: true, allowRerolling: true, rerollsRemaining: 1, benchChampions: bench, timer: aramTimer('BAN_PICK'), actions: [[action({ id: 6, type: 'pick', completed: true, championId: 157 })]] } as never), { subset: subsetOf([157, 103]) });
  await settle();
  const scope = root.querySelector('.rlc-cs-bench')!;
  expect(btn('Ahri', scope)!.disabled).toBe(false);
  expect(btn('Aatrox · Available in finalization', scope)!.disabled).toBe(true);
  expect(btn('Reroll (1)')).toBeUndefined();
  expect(btn('Show champions')).toBeUndefined();
  act(() => void (lcu.champSelect.value = ready(session({ myTeam: [picked], allowSubsetChampionPicks: true, benchEnabled: true, benchChampions: bench, timer: aramTimer('FINALIZATION') } as never))));
  act(() => btn('Aatrox', root.querySelector('.rlc-cs-bench')!)!.click());
  expect(call('/lol-champ-select/v1/session/bench/swap/266')).toHaveLength(1);
});

test('champion drawer: ✕ and Esc close it, the button reopens it and my turn reopens it by itself', async () => {
  const lcu = setup(session({ myTeam: [me], actions: [[action({ id: 6, type: 'pick', isInProgress: false })]] }));
  await settle();
  act(() => btn('Show champions')!.click());
  act(() => btn('Close champion select')!.click());
  expect(root.querySelector('.rlc-cs-drawer')).toBeNull();
  act(() => btn('Show champions')!.click());
  expect(root.querySelector('.rlc-cs-drawer')).not.toBeNull();
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(root.querySelector('.rlc-cs-drawer')).toBeNull();
  act(() => void (lcu.champSelect.value = ready(pickTurn())));
  await settle();
  expect(root.querySelector('.rlc-cs-grid')).not.toBeNull();
});

test('hidden allies keep the Riot alias without rank or stats and the chat room is never read; visible allies keep wins, KDA and lane', async () => {
  const hidden = cell({ cellId: 1, gameName: 'Agile Poro', puuid: '', obfuscatedPuuid: 'ob1', nameVisibilityType: 'HIDDEN' });
  const duo = cell({ cellId: 2, gameName: 'Duo', puuid: 'duo-1' });
  fetchMock.mockImplementation(async (url: string) => {
    const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200 });
    if (url === '/lol-ranked/v1/ranked-stats/duo-1') return json({ queueMap: { RANKED_SOLO_5x5: { tier: 'GOLD', division: 'II', leaguePoints: 40, wins: 30, losses: 20 } } });
    if (url.startsWith('/lol-match-history/v1/products/lol/duo-1/'))
      return json({ games: { games: [{ participants: [{ stats: { kills: 4, deaths: 2, assists: 6 }, timeline: { lane: 'JUNGLE', role: 'NONE' } }] }] } });
    return new Response(null, { status: 204 });
  });
  setup(session({ myTeam: [me, hidden, duo], theirTeam: [enemy] }));
  await settle();
  await settle();
  await settle();
  const rows = root.querySelectorAll('.rlc-cs-team')[0]!.querySelectorAll('.rlc-cs-cell');
  expect(rows[1]!.querySelector('.rlc-cs-name')!.textContent).toBe('Agile Poro');
  expect(rows[1]!.querySelector('.rlc-cs-stats')).toBeNull();
  expect(rows[2]!.querySelector('.rlc-cs-name')!.textContent).toBe('Duo');
  expect(rows[2]!.querySelector('.rlc-rank')!.textContent).toContain('40');
  const stats = rows[2]!.querySelector('.rlc-cs-stats')!;
  expect(stats.textContent).toContain('60%');
  expect(stats.textContent).toContain('30W 20L');
  expect(stats.textContent).toContain('5 KDA');
  expect(stats.querySelector('svg')!.getAttribute('data-role')).toBe('JUNGLE');
  expect(fetchMock.mock.calls.map((c) => String(c[0])).filter((u) => u.includes('chat/v5') || u.includes('player-mutes'))).toEqual([]);
});

test('ward: lists the owned ones, marks the equipped one and swaps through the account loadout', async () => {
  fetchMock.mockImplementation(async (url: string) => {
    const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200 });
    if (url === '/lol-collections/v1/inventories/42/ward-skins')
      return json([
        { id: 0, name: 'Default Ward', wardImagePath: '/w/0.png', ownership: { owned: true } },
        { id: 201, name: 'Poro Ward', wardImagePath: '/w/201.png', ownership: { owned: true } },
        { id: 300, name: 'Locked Ward', wardImagePath: '/w/300.png', ownership: { owned: false } },
      ]);
    if (url === '/lol-loadouts/v4/loadouts/scope/account') return json([{ id: 'acc-1', loadout: { WARD_SKIN_SLOT: { inventoryType: 'WARD_SKIN', itemId: 201 } } }]);
    return new Response(null, { status: 204 });
  });
  setupLoadout({ chatMe: ready({ summonerId: 42 }) });
  await settle();
  await settle();
  act(() => btn('Ward: Poro Ward')!.click());
  const items = [...root.querySelectorAll('.rlc-cs-ward-list [role="menuitem"]')];
  expect(items.map((b) => [b.getAttribute('aria-label'), b.getAttribute('aria-current')])).toEqual([
    ['Default Ward', null],
    ['Poro Ward', 'true'],
  ]);
  act(() => btn('Default Ward')!.click());
  const [, init] = call('/lol-loadouts/v4/loadouts/acc-1')[0]!;
  expect(init.method).toBe('PATCH');
  expect(JSON.parse(init.body)).toEqual({ id: 'acc-1', loadout: { WARD_SKIN_SLOT: { inventoryType: 'WARD_SKIN', itemId: 0 } } });
  await settle();
  expect(btn('Ward: Default Ward')).not.toBeUndefined();
});

test('rune editor in champion select: an Endfield wallpaper behind it with its artist, not the skin', async () => {
  resetWalls();
  fetchMock.mockImplementation(async (url: string) => (url.endsWith('walls/lista.json') ? Response.json([{ file: 'endfield-21.jpg', artist: 'Ann', luma: 0.8 }]) : new Response(null, { status: 204 })));
  setupLoadout({ champSelect: ready(lockedMe({ selectedSkinId: 103005 })) });
  await settle();
  act(() => btn('Edit rune pages')!.click());
  await vi.waitFor(async () => {
    await settle();
    expect(root.querySelector<HTMLElement>('.rlc-re-art-splash .rlc-xfade-layer:last-child')?.style.backgroundImage).toBe('url("themes/endfield-nocturno/walls/endfield-21.jpg")');
  });
  expect(root.querySelector('.rlc-re-credit')!.textContent).toBe('ART Ann');
});

const mapsOk = (maps: unknown[]) =>
  fetchMock.mockImplementation(async (url: string) => (url === '/lol-maps/v2/maps' ? new Response(JSON.stringify(maps), { status: 200 }) : new Response(null, { status: 204 })));
const RIFT = [{ id: 11, gameMode: 'CLASSIC', assets: { 'map-south': 'm/south.png', 'map-north': 'm/north.png' } }];

test('before picking, on Summoner’s Rift: 3D map of the team side with one marker per ally and my lane lit', async () => {
  mapsOk(RIFT);
  const lcu = setup(session({ myTeam: [cell({ ...me, team: 2, assignedPosition: 'top' } as never), cell({ cellId: 1, team: 2, championPickIntent: 103, assignedPosition: 'middle' } as never)], actions: [[action({ actorCellId: 3, type: 'pick', isInProgress: true })]] }));
  lcu.gameflowSession.value = ready({ map: { id: 11 }, gameData: { queue: { gameMode: 'CLASSIC' } } }) as never;
  await settle();
  await settle();
  const map = root.querySelector('.rlc-rift')!;
  expect(map.getAttribute('data-side')).toBe('red');
  expect(map.querySelector('.rlc-cs-map-side')!.textContent).toBe('Red side');
  expect(map.querySelectorAll('p')).toHaveLength(1);
  expect(map.getAttribute('data-lane')).toBe('top');
  const pins = [...map.querySelectorAll('.rlc-rift-pin')];
  expect(pins).toHaveLength(2);
  const ally = pins.find((p) => !p.hasAttribute('data-me'))!;
  const mine = pins.find((p) => p.hasAttribute('data-me'))!;
  expect(ally.querySelector('img')!.getAttribute('src')).toBe('/i/103.png');
  expect(ally.textContent).toContain('Ahri');
  expect(mine.textContent).toContain('Fred');
  expect(pins.at(-1)).toBe(mine);
});

test('before picking, on the other maps: client art of the team side with the picks of the allies', async () => {
  mapsOk([{ id: 21, gameMode: 'NEXUSBLITZ', assets: { 'map-south': 'a/south.png', 'map-north': 'a/north.png' } }]);
  const lcu = setup(session({ myTeam: [cell({ ...me, team: 2 } as never), cell({ cellId: 1, championPickIntent: 103, assignedPosition: 'middle' } as never)], actions: [[action({ actorCellId: 3, type: 'pick', isInProgress: true })]] }));
  lcu.gameflowSession.value = ready({ map: { id: 21 }, gameData: { queue: { gameMode: 'NEXUSBLITZ' } } }) as never;
  await settle();
  await settle();
  const map = root.querySelector('.rlc-cs-map')!;
  expect(map.classList.contains('rlc-rift')).toBe(false);
  expect(map.querySelector('img')!.getAttribute('src')).toBe('/a/north.png');
  expect(map.textContent).toContain('Red side');
  expect(map.querySelectorAll('.rlc-cs-map-pick')).toHaveLength(2);
});

test('on lock-in: the map dives into my lane over the champion splash and disappears; opened already locked, it does not', async () => {
  mapsOk(RIFT);
  const before = session({ myTeam: [cell({ ...me })], actions: [[action({ id: 6, type: 'pick', isInProgress: false })]] });
  const lcu = setup(before);
  lcu.gameflowSession.value = ready({ map: { id: 11 }, gameData: { queue: { gameMode: 'CLASSIC' } } }) as never;
  await settle();
  await settle();
  expect(root.querySelector('.rlc-rift:not([data-diving])')).not.toBeNull();
  vi.useFakeTimers();
  act(() => void (lcu.champSelect.value = ready(lockedMe({ assignedPosition: 'middle' }))));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  const diving = root.querySelector('.rlc-rift[data-diving]') as HTMLElement;
  expect(diving).not.toBeNull();
  expect(diving.getAttribute('data-lane')).toBe('mid');
  expect(root.querySelector('.rlc-cs-splash')).not.toBeNull();
  await act(async () => void (await vi.advanceTimersByTimeAsync(DIVE_MS + 20)));
  expect(root.querySelector('.rlc-rift')).toBeNull();
  vi.useRealTimers();
  render(null, root);
  const again = setup(lockedMe());
  again.gameflowSession.value = ready({ map: { id: 11 }, gameData: { queue: { gameMode: 'CLASSIC' } } }) as never;
  await settle();
  await settle();
  expect(root.querySelector('.rlc-rift')).toBeNull();
});

test('Endfield Reimagined: the Map button shows the 3D map in place of the highlighted champion splash, and Champion goes back', async () => {
  mapsOk(RIFT);
  const lcu = setup(session({ myTeam: [cell({ ...me, championPickIntent: 103 } as never)] }));
  lcu.gameflowSession.value = ready({ map: { id: 11 }, gameData: { queue: { gameMode: 'CLASSIC' } } }) as never;
  await settle();
  await settle();
  await settle();
  expect(stage()).toContain('/splash/103000.jpg');
  expect(root.querySelector('.rlc-rift')).toBeNull();
  const view = root.querySelector('.rlc-cs-view')!;
  expect(btn('Champion', view)!.getAttribute('aria-pressed')).toBe('true');
  act(() => btn('Map', view)!.click());
  await settle();
  expect(root.querySelector('.rlc-rift')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-splash')).toBeNull();
  expect(root.querySelector('.rlc-champselect')!.getAttribute('data-view')).toBe('map');
  expect(btn('Map', view)!.getAttribute('aria-pressed')).toBe('true');
  act(() => btn('Champion', view)!.click());
  await settle();
  await settle();
  expect(root.querySelector('.rlc-rift')).toBeNull();
  expect(root.querySelector('.rlc-champselect')!.hasAttribute('data-view')).toBe(false);
  expect(stage()).toContain('/splash/103000.jpg');
});

test('Endfield Reimagined: with no map (neither scene nor client art) there is no Champion / Map button', async () => {
  setup(session({ myTeam: [cell({ ...me, championPickIntent: 103 } as never)] }));
  await settle();
  await settle();
  expect(root.querySelector('.rlc-cs-view')).toBeNull();
});

test('Arena trios: no runes, fixed spells; all the other subteams with icon, name and the champion of each', async () => {
  const theirs = [3, 4, 5, 6, 7, 8].map((id) => cell({ cellId: id, team: 2, championId: id === 4 ? 157 : 0, championPickIntent: id === 6 ? 266 : 0 }));
  setupLoadout({
    gameflowSession: ready({ gameData: { queue: { id: 1740, gameMode: 'CHERRY' } } }),
    champSelect: ready({ ...lockedMe(), myTeam: [...lockedMe().myTeam, cell({ cellId: 1 }), cell({ cellId: 2 })], theirTeam: theirs, actions: [[action({ id: 6, type: 'pick', completed: true, championId: 103 }), action({ id: 9, actorCellId: 7, type: 'pick', isInProgress: true })]] }),
  });
  await settle();
  await settle();
  expect(root.querySelector('.rlc-cs-runes')).toBeNull();
  expect([...root.querySelectorAll<HTMLButtonElement>('.rlc-cs-spell-slots .rlc-cs-spell-slot')].every((b) => b.disabled)).toBe(true);
  expect(root.querySelectorAll('.rlc-cs-side[data-side="mine"] .rlc-cs-cell')).toHaveLength(3);
  const groups = [...root.querySelectorAll('.rlc-cs-subteam')].map((g) => [g.getAttribute('aria-label'), [...g.querySelectorAll('.rlc-cs-subteam-name')].map((n) => n.textContent)]);
  expect(groups).toEqual([
    ['Minion', ['Waiting', 'Yasuo', 'Waiting']],
    ['Scuttle', ['Aatrox', 'Picking…', 'Waiting']],
  ]);
  expect(root.querySelector('.rlc-cs-subteam-icon')!.getAttribute('src')).toBe('/fe/lol-champ-select/images/subteams/Minion.png');
  expect(root.querySelectorAll('.rlc-cs-subteam')[1]!.getAttribute('data-acting')).toBe('true');
});

test('Arena pairs: the LCU mixes the teams; my subteam is the one of my slots, the others go to the right', async () => {
  setupLoadout({
    gameflowSession: ready({ gameData: { queue: { id: 1700, gameMode: 'CHERRY' } } }),
    champSelect: ready({ ...lockedMe(), localPlayerCellId: 2, myTeam: [0, 1, 2, 3].map((id) => cell({ cellId: id })), theirTeam: [4, 5, 14, 15].map((id) => cell({ cellId: id, team: 2 })) }),
  });
  await settle();
  expect(root.querySelectorAll('.rlc-cs-side[data-side="mine"] .rlc-cs-cell')).toHaveLength(2);
  expect([...root.querySelectorAll('.rlc-cs-subteam')].map((g) => g.getAttribute('aria-label'))).toEqual(['Poro', 'Scuttle', 'Gromp']);
});

test('Arena: Bravery at the start of the grid (highlights -3 and locks), anvil on the crowd favorites, stage with the Bravery art', async () => {
  const arena = (championId: number) => session({ myTeam: [me, ally], theirTeam: [enemy], actions: [[action({ id: 6, type: 'pick', isInProgress: true, championId })]] });
  const lcu = setup(arena(0), { gameflowSession: ready({ gameData: { queue: { id: 1700, gameMode: 'CHERRY' } } }), crowdFavorites: ready([157]) });
  await settle();
  const tiles = [...root.querySelectorAll('.rlc-cs-tile')];
  expect(tiles[0]!.getAttribute('data-bravery')).toBe('true');
  expect(tiles[1]!.querySelector('button')!.getAttribute('aria-label')).toBe('Yasuo · crowd favorite (bonus when picked)');
  const names = () => [...root.querySelectorAll('.rlc-cs-tile:not([data-bravery]) .rlc-cs-tile-name')].map((n) => n.textContent!);
  expect(names().length).toBeGreaterThan(1);
  act(() => btn('All')!.click());
  expect(names()).toEqual([...names()].sort((a, b) => a.localeCompare(b)));
  expect(names()[0]).not.toBe('Yasuo');
  act(() => btn('All')!.click());
  expect(names()[0]).toBe('Yasuo');
  act(() => btn('Bravery')!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/actions/6')[0]![1].body)).toEqual({ championId: -3 });
  act(() => void (lcu.champSelect.value = ready(arena(-3))));
  await settle();
  expect(btn('Bravery')!.getAttribute('aria-pressed')).toBe('true');
  expect(stage()).toContain('bravery-splash-background.png');
  expect(root.querySelector('.rlc-cs-champ-name')!.textContent).toBe('Bravery');
  act(() => btn('Lock in')!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/actions/6')[1]![1].body)).toEqual({ championId: -3, completed: true });
});

test('outside Arena: no Bravery or anvil', async () => {
  setup(pickTurn(), { crowdFavorites: ready([157]) });
  await settle();
  expect(root.querySelector('.rlc-cs-tile[data-bravery]')).toBeNull();
  expect(root.querySelector('.rlc-cs-crowd')).toBeNull();
});

test('map rules: ARAM Mayhem without runes or ward; normal ARAM with runes and without ward', async () => {
  const maps = [{ id: 12, gameMode: 'ARAM', properties: { suppressRunesMasteriesPerks: false } }, { id: 12, gameMode: 'KIWI', properties: { suppressRunesMasteriesPerks: true } }];
  fetchMock.mockImplementation(async (url: string) => (url === '/lol-maps/v2/maps' ? new Response(JSON.stringify(maps), { status: 200 }) : new Response(null, { status: 204 })));
  setupLoadout({ gameflowSession: ready({ map: { id: 12 }, gameData: { queue: { gameMode: 'KIWI' } } }) });
  await settle();
  await settle();
  expect(root.querySelector('.rlc-cs-runes')).toBeNull();
  expect(root.querySelector('.rlc-cs-ward')).toBeNull();
  render(null, root);
  setupLoadout({ gameflowSession: ready({ map: { id: 12 }, gameData: { queue: { gameMode: 'ARAM' } } }) });
  await settle();
  await settle();
  expect(root.querySelector('.rlc-cs-runes')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-ward')).toBeNull();
});

const timed = (secondsLeft: number) => ({ phase: 'BAN_PICK', adjustedTimeLeftInPhase: secondsLeft * 1000, totalTimeInPhase: 30000, internalNowInEpochMs: Date.now(), isInfinite: false });

test('with a map, the selection starts with the grid closed while it builds; afterwards my turn opens the grid', async () => {
  vi.useFakeTimers();
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => CHAMPS };
  lcu.gameflowSession.value = ready({ map: { id: 11 }, gameData: { queue: { gameMode: 'CLASSIC' } } }) as never;
  lcu.champSelect.value = ready(session({ myTeam: [me], timer: timed(30), actions: [[action({ id: 6, type: 'pick', isInProgress: true })]] } as never));
  lcu.pickable.value = ready([103, 157]);
  act(() => render(<ChampSelect lcu={lcu} />, root));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(root.querySelector('.rlc-cs-drawer')).toBeNull();
  expect(btn('Show champions')).toBeDefined();
  await act(async () => void (await vi.advanceTimersByTimeAsync(MAP_INTRO_MS + 50)));
  expect(root.querySelector('.rlc-cs-drawer')).not.toBeNull();
});

test('with little time left on the turn, the grid opens right away even with the map building', async () => {
  vi.useFakeTimers();
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => CHAMPS };
  lcu.gameflowSession.value = ready({ map: { id: 11 }, gameData: { queue: { gameMode: 'CLASSIC' } } }) as never;
  lcu.champSelect.value = ready(session({ myTeam: [me], timer: timed(8), actions: [[action({ id: 6, type: 'pick', isInProgress: true })]] } as never));
  act(() => render(<ChampSelect lcu={lcu} />, root));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(root.querySelector('.rlc-cs-drawer')).not.toBeNull();
});

test('animated map off in the settings: on Summoner’s Rift the client art comes back', async () => {
  mapsOk(RIFT);
  setPrefs({ riftMap: false });
  try {
    const lcu = setup(session({ myTeam: [cell({ ...me, team: 2 } as never)], actions: [[action({ actorCellId: 3, type: 'pick', isInProgress: true })]] }));
    lcu.gameflowSession.value = ready({ map: { id: 11 }, gameData: { queue: { gameMode: 'CLASSIC' } } }) as never;
    await settle();
    await settle();
    expect(root.querySelector('.rlc-rift')).toBeNull();
    expect(root.querySelector('.rlc-cs-map img')!.getAttribute('src')).toBe('/m/north.png');
  } finally {
    setPrefs({ riftMap: true });
  }
});

const live = (over: Parameters<typeof session>[0]) => session({ id: 'room-1', ...over });
const screen = () => root.querySelector<HTMLElement>('.rlc-champselect')!;
const cards = (side: 'mine' | 'theirs') => [...root.querySelectorAll<HTMLElement>(`.rlc-cs-side[data-side="${side}"] .rlc-cs-cell`)];

test('red tone only in the ban phase: on at the ban turn, off at the pick, and not on during planning', async () => {
  const lcu = setup(live({ myTeam: [me], actions: [[action({ id: 1, type: 'ban', isInProgress: true })]] }));
  await settle();
  expect(screen().getAttribute('data-ban')).toBe('true');
  expect(root.querySelector('.rlc-cs-title')!.textContent).toBe('Ban phase');
  expect(root.querySelector('.rlc-cs-heat')).not.toBeNull();
  act(() => void (lcu.champSelect.value = ready(live({ myTeam: [me, ally], actions: [[action({ id: 1, type: 'ban', completed: true, championId: -1 }), action({ id: 2, type: 'ban', actorCellId: 1, isInProgress: true })]] }))));
  expect(screen().getAttribute('data-ban')).toBe('true');
  render(null, root);
  setup(pickTurn());
  await settle();
  expect(screen().getAttribute('data-ban')).toBeNull();
  expect(root.querySelector('.rlc-cs-title')!.textContent).toBe('Pick phase');
  render(null, root);
  setup(session({ myTeam: [me], timer: { phase: 'PLANNING', adjustedTimeLeftInPhase: 20000, totalTimeInPhase: 20000, internalNowInEpochMs: 0, isInfinite: false } as never, actions: [[action({ id: 1, type: 'ban', isInProgress: true })], [action({ id: 2, type: 'pick' })]] }));
  await settle();
  expect(screen().getAttribute('data-ban')).toBeNull();
  expect(root.querySelector('.rlc-cs-title')!.textContent).toBe('Planning');
});

test('phase texts', async () => {
  setLocale('en_US');
  setup(live({ myTeam: [me], actions: [[action({ id: 1, type: 'ban', isInProgress: true })]] }));
  await settle();
  expect(root.querySelector('.rlc-cs-title')!.textContent).toBe('Ban phase');
  expect(root.querySelector('.rlc-cs-team-title')!.textContent).toBe('Your team');
});

test('cards: empty, highlighted (dimmed) and locked; whoever is on turn gets the ring and the time bar', async () => {
  const hovering = cell({ cellId: 1, gameName: 'Zack', championPickIntent: 157 });
  const locked = cell({ cellId: 2, gameName: 'Bob', championId: 266 });
  setup(session({ myTeam: [me, hovering, locked], theirTeam: [enemy], actions: [[action({ id: 7, actorCellId: 1, type: 'pick', isInProgress: true, championId: 157 })]], timer: { phase: 'BAN_PICK', adjustedTimeLeftInPhase: 15000, totalTimeInPhase: 30000, internalNowInEpochMs: Date.now(), isInfinite: false } as never }));
  await settle();
  await settle();
  const [mine, zack, bob] = cards('mine');
  expect([mine, zack, bob].map((c) => c!.getAttribute('data-state'))).toEqual(['empty', 'hover', 'locked']);
  expect([mine, zack, bob].map((c) => c!.getAttribute('data-active'))).toEqual([null, 'true', null]);
  expect(zack!.querySelector('.rlc-cs-status')!.textContent).toBe('Yasuo · Picking…');
  expect(bob!.querySelector('.rlc-cs-status')!.textContent).toBe('Aatrox');
  expect(root.querySelectorAll('.rlc-cs-turnbar')).toHaveLength(1);
  expect(zack!.querySelector<HTMLElement>('.rlc-cs-turnbar i')!.style.transform).toBe('scaleX(0.5)');
  expect(root.querySelector<HTMLElement>('.rlc-cs-timebar i')!.style.transform).toBe('scaleX(0.5)');
  expect(root.querySelector('[data-fx]')).toBeNull();
});

test('"you" marks only my card', async () => {
  setup(session({ myTeam: [ally, me], theirTeam: [enemy], localPlayerCellId: 0 }));
  await settle();
  const marks = [...root.querySelectorAll('.rlc-cs-you')];
  expect(marks).toHaveLength(1);
  expect(marks[0]!.textContent).toBe('You');
  expect(marks[0]!.closest('.rlc-cs-cell')!.getAttribute('data-local')).toBe('true');
  expect(marks[0]!.closest('.rlc-cs-cell')!.textContent).toContain('Fred');
});

test('enemy pick: nothing shows before locking (not even with the action in progress); on lock-in, the card reveals with the animation once', async () => {
  const foe = (championId: number) => cell({ cellId: 5, team: 2, gameName: '', championId });
  const at = (championId: number, done: boolean) => live({ myTeam: [me], theirTeam: [foe(done ? championId : 0)], actions: [[action({ id: 9, actorCellId: 5, isAllyAction: false, type: 'pick', isInProgress: !done, completed: done, championId })]] });
  vi.useFakeTimers();
  const lcu = setup(at(157, false));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  let card = cards('theirs')[0]!;
  expect(card.getAttribute('data-state')).toBe('empty');
  expect(card.getAttribute('data-active')).toBe('true');
  expect(card.querySelector('.rlc-cs-art')).toBeNull();
  expect(card.textContent).not.toContain('Yasuo');
  expect(screen().getAttribute('data-stage')).toBe('foe');
  expect(root.querySelector('.rlc-cs-phase')!.textContent).toBe('The enemy is picking');
  expect(root.querySelector('.rlc-cs-splash')).toBeNull();
  act(() => void (lcu.champSelect.value = ready(at(157, true))));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  card = cards('theirs')[0]!;
  expect(card.getAttribute('data-state')).toBe('locked');
  expect(card.getAttribute('data-fx')).toBe('lock');
  expect(card.querySelector('.rlc-cs-status')!.textContent).toBe('Yasuo');
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(cards('theirs')[0]!.querySelector<HTMLElement>('.rlc-cs-art')!.style.backgroundImage).toContain('/splash/157000.jpg');
  expect(screen().getAttribute('data-stage')).toBe('foefull');
  expect(root.querySelector('.rlc-cs-stage-sub')!.textContent).toBe('Enemy 1 locked in');
  expect(root.querySelector('.rlc-cs-champ-name')!.textContent).toBe('Yasuo');
  await act(async () => void (await vi.advanceTimersByTimeAsync(CARD_FX_MS + 10)));
  expect(cards('theirs')[0]!.getAttribute('data-fx')).toBeNull();
  await act(async () => void (await vi.advanceTimersByTimeAsync(LOCK_SHOW_MS)));
  act(() => void (lcu.champSelect.value = ready(at(157, true))));
  expect(cards('theirs')[0]!.getAttribute('data-fx')).toBeNull();
  expect(screen().getAttribute('data-stage')).toBeNull();
});

test('ally picking off my turn: the stage shows their highlight dimmed, with name and lane', async () => {
  const zack = cell({ cellId: 1, gameName: 'Zack', assignedPosition: 'top' });
  setup(session({ myTeam: [me, zack], theirTeam: [enemy], actions: [[action({ id: 7, actorCellId: 1, type: 'pick', isInProgress: true, championId: 157 })]] }));
  await settle();
  await settle();
  await settle();
  expect(screen().getAttribute('data-stage')).toBe('dim');
  expect(stage()).toContain('/splash/157000.jpg');
  expect(root.querySelector('.rlc-cs-stage-sub')!.textContent).toBe('Zack is picking · Top');
  expect(root.querySelector('.rlc-cs-phase')!.textContent).toBe('Zack is picking');
});

test('ban phase: the ally intent with the ✕ on the card, the banned one is marked, and the strip shows the still hidden enemy ban', async () => {
  const zack = cell({ cellId: 1, gameName: 'Zack' });
  const bob = cell({ cellId: 2, gameName: 'Bob' });
  setup(session({ myTeam: [me, zack, bob], theirTeam: [enemy], actions: [[
    action({ id: 1, type: 'ban', isInProgress: true }),
    action({ id: 2, actorCellId: 1, type: 'ban', isInProgress: true, championId: 157 }),
    action({ id: 3, actorCellId: 2, type: 'ban', completed: true, championId: 266 }),
    action({ id: 4, actorCellId: 5, isAllyAction: false, type: 'ban', completed: true, championId: 0 }),
    action({ id: 5, actorCellId: 6, isAllyAction: false, type: 'ban', isInProgress: true }),
  ]] }));
  await settle();
  const [mine, wants, banned] = cards('mine');
  expect(mine!.querySelector('.rlc-cs-intent')).toBeNull();
  expect(wants!.querySelector('.rlc-cs-intent')!.getAttribute('aria-label')).toBe('Wants to ban: Yasuo');
  expect(wants!.querySelector('.rlc-cs-intent')!.getAttribute('data-done')).toBeNull();
  expect(banned!.querySelector('.rlc-cs-intent')!.getAttribute('aria-label')).toBe('Banned: Aatrox');
  expect(banned!.querySelector('.rlc-cs-intent')!.getAttribute('data-done')).toBe('true');
  const [stripMine, stripTheirs] = root.querySelectorAll('.rlc-cs-banstrip .rlc-cs-bans');
  expect([...stripMine!.children].map((e) => e.getAttribute('data-state'))).toEqual(['empty', 'empty', 'done']);
  expect([...stripTheirs!.children].map((e) => e.getAttribute('data-state'))).toEqual(['hidden', 'empty']);
});

test('ban reveal: once, when the round ends; then it goes away, and opening the screen with the bans already made does not reveal', async () => {
  const at = (done: boolean, left = 30000) =>
    live({
      myTeam: [me],
      theirTeam: [enemy],
      timer: { phase: 'BAN_PICK', adjustedTimeLeftInPhase: left, totalTimeInPhase: 30000, internalNowInEpochMs: 0, isInfinite: false } as never,
      actions: [
        [action({ id: 1, type: 'ban', isInProgress: !done, completed: done, championId: 157 }), action({ id: 2, actorCellId: 5, isAllyAction: false, type: 'ban', isInProgress: !done, completed: done, championId: done ? 266 : 0 })],
        [action({ id: 3, actorCellId: 5, isAllyAction: false, type: 'pick', isInProgress: done })],
      ],
    });
  vi.useFakeTimers();
  const lcu = setup(at(false));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(root.querySelector('.rlc-cs-reveal')).toBeNull();
  act(() => void (lcu.champSelect.value = ready(at(true))));
  expect([...root.querySelectorAll('.rlc-cs-reveal .rlc-cs-rv')].map((c) => [c.getAttribute('data-side'), c.textContent])).toEqual([['mine', '?Yasuo'], ['theirs', '?Aatrox']]);
  expect(root.querySelector('.rlc-cs-title')!.textContent).toBe('Bans revealed');
  expect(screen().getAttribute('data-ban')).toBe('true');
  expect(root.querySelector('.rlc-cs-banstrip img')).toBeNull();
  const first = root.querySelector('.rlc-cs-reveal');
  act(() => void (lcu.champSelect.value = ready(at(true, 25000))));
  expect(root.querySelector('.rlc-cs-reveal')).toBe(first);
  act(() => void vi.advanceTimersByTime(REVEAL_MS + 10));
  expect(root.querySelector('.rlc-cs-reveal')).toBeNull();
  expect(screen().getAttribute('data-ban')).toBeNull();
  expect(root.querySelectorAll('.rlc-cs-banstrip img')).toHaveLength(2);
  act(() => void (lcu.champSelect.value = ready(at(true, 20000))));
  expect(root.querySelector('.rlc-cs-reveal')).toBeNull();
  render(null, root);
  setup(at(true));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(root.querySelector('.rlc-cs-reveal')).toBeNull();
  act(() => btn('Show champions')!.click());
  expect(root.querySelectorAll('.rlc-cs-tile[data-state="banned"]')).toHaveLength(2);
});

test('animations off in the settings: no ban reveal (the strip just updates)', async () => {
  setPrefs({ motion: 'off' });
  try {
    const at = (done: boolean) => live({ myTeam: [me], actions: [[action({ id: 1, type: 'ban', isInProgress: !done, completed: done, championId: 157 })], [action({ id: 3, actorCellId: 5, isAllyAction: false, type: 'pick', isInProgress: done })]] });
    const lcu = setup(at(false));
    await settle();
    act(() => void (lcu.champSelect.value = ready(at(true))));
    expect(root.querySelector('.rlc-cs-reveal')).toBeNull();
    expect(root.querySelector('.rlc-cs-banstrip [data-state]')!.getAttribute('aria-label')).toBe('Yasuo');
    expect(root.querySelector('.rlc-cs-banstrip img')!.getAttribute('src')).toBe('/i/157.png');
    expect(screen().getAttribute('data-ban')).toBeNull();
  } finally {
    setPrefs({ motion: 'full' });
  }
});

test('after banning (confirmed by the LCU) the grid closes and the stage shows the banned one crossed out', async () => {
  const at = (done: boolean) => live({ myTeam: [me, ally], actions: [[action({ id: 1, type: 'ban', isInProgress: !done, completed: done, championId: 157 }), action({ id: 2, actorCellId: 1, type: 'ban', isInProgress: true })]] });
  const lcu = setup(at(false));
  await settle();
  expect(root.querySelector('.rlc-cs-grid')).not.toBeNull();
  expect(screen().getAttribute('data-stage')).toBe('ban');
  expect(root.querySelector('.rlc-cs-stage-sub')!.textContent).toBe('Ban');
  act(() => btn('Ban')!.click());
  expect(root.querySelector('.rlc-cs-grid')).not.toBeNull();
  act(() => void (lcu.champSelect.value = ready(at(true))));
  await settle();
  expect(root.querySelector('.rlc-cs-grid')).toBeNull();
  expect(screen().getAttribute('data-stage')).toBe('banned');
  expect(root.querySelector('.rlc-cs-stage-sub')!.textContent).toBe('Banned by you');
  expect(root.querySelector('.rlc-cs-champ-name')!.textContent).toBe('Yasuo');
});

test('lock-in cinematic: only when the LCU confirms the pick, not on click; it lasts its time and does not repeat', async () => {
  vi.useFakeTimers();
  const lcu = setup(live({ myTeam: [me], actions: [[action({ id: 6, type: 'pick', isInProgress: true, championId: 103 })]] }));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  act(() => btn('Lock in')!.click());
  await act(async () => void (await vi.advanceTimersByTimeAsync(50)));
  expect(call('/lol-champ-select/v1/session/actions/6')).toHaveLength(1);
  expect(screen().getAttribute('data-lockfx')).toBeNull();
  expect(cards('mine')[0]!.getAttribute('data-fx')).toBeNull();
  expect(cards('mine')[0]!.getAttribute('data-state')).toBe('empty');
  expect(root.querySelector('.rlc-cs-locked')).toBeNull();
  const lockedNow = live({ myTeam: [cell({ ...me, championId: 103, selectedSkinId: 103000 })], actions: [[action({ id: 6, type: 'pick', completed: true, championId: 103 })]] });
  act(() => void (lcu.champSelect.value = ready(lockedNow)));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(screen().getAttribute('data-lockfx')).toBe('now');
  expect(screen().getAttribute('data-stage')).toBe('full');
  expect(root.querySelector('.rlc-cs-flash')).not.toBeNull();
  expect(cards('mine')[0]!.getAttribute('data-fx')).toBe('lock');
  expect(cards('mine')[0]!.getAttribute('data-state')).toBe('locked');
  expect(root.querySelector('.rlc-cs-stage-sub')!.textContent).toBe('Locked in');
  expect(root.querySelector('.rlc-cs-locked')!.textContent).toBe('Locked in ✓');
  await act(async () => void (await vi.advanceTimersByTimeAsync(DIVE_MS + LOCK_FX_MS + 20)));
  expect(screen().getAttribute('data-lockfx')).toBeNull();
  act(() => void (lcu.champSelect.value = ready(lockedNow)));
  expect(screen().getAttribute('data-lockfx')).toBeNull();
  render(null, root);
  setup(lockedNow);
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(screen().getAttribute('data-lockfx')).toBeNull();
  expect(root.querySelector('[data-fx]')).toBeNull();
});

test('lock-in with a map: the cinematic waits for the dive', async () => {
  mapsOk(RIFT);
  const lcu = setup(live({ myTeam: [cell({ ...me })], actions: [[action({ id: 6, type: 'pick' })]] }));
  lcu.gameflowSession.value = ready({ map: { id: 11 }, gameData: { queue: { gameMode: 'CLASSIC' } } }) as never;
  await settle();
  await settle();
  act(() => void (lcu.champSelect.value = ready(live({ myTeam: [cell({ ...me, championId: 103, selectedSkinId: 103000 })], actions: [[action({ id: 6, type: 'pick', completed: true, championId: 103 })]] }))));
  await settle();
  expect(screen().getAttribute('data-lockfx')).toBe('dive');
  expect(root.querySelector('.rlc-rift[data-diving]')).not.toBeNull();
});

test('preparation: the skin strip stays as it was, with Show champions, countdown at the end and a locked seal', async () => {
  vi.useFakeTimers();
  const final = (selectedSkinId: number, left: number) =>
    live({
      myTeam: [cell({ cellId: 0, championId: 103, selectedSkinId })],
      actions: [[action({ id: 6, type: 'pick', completed: true, championId: 103 })]],
      timer: { phase: 'FINALIZATION', adjustedTimeLeftInPhase: left, totalTimeInPhase: 30000, internalNowInEpochMs: Date.now(), isInfinite: false } as never,
    });
  const lcu = setup(final(103001, 10000), { skins: ready([skin(103000, { isBase: true }), skin(103001), skin(103002), skin(103003, { unlocked: false })]) });
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(root.querySelector('.rlc-cs-title')!.textContent).toBe('Get ready');
  const strip = root.querySelector('.rlc-cs-carousel')!;
  expect(strip.hasAttribute('data-flow')).toBe(false);
  expect(screen().getAttribute('data-stage')).toBe('full');
  const tiles = [...strip.querySelectorAll<HTMLElement>('.rlc-cs-skins > .rlc-cs-skin')];
  expect(tiles.map((s) => [s.getAttribute('aria-label'), s.getAttribute('aria-pressed')])).toEqual([['Skin 103000', 'false'], ['Skin 103001', 'true'], ['Skin 103002', 'false']]);
  expect(tiles.every((s) => !s.style.transform)).toBe(true);
  expect(btn('Previous', strip)).toBeUndefined();
  expect(btn('Next', strip)).toBeUndefined();
  expect(btn('Show champions')).toBeDefined();
  expect(root.querySelector('.rlc-cs-skin-name')!.textContent).toBe('Skin 103001');
  expect(root.querySelector('.rlc-cs-locked')!.textContent).toBe('Locked in ✓');
  act(() => btn('Skin 103002', strip)!.click());
  expect(JSON.parse(call('/lol-champ-select/v1/session/my-selection')[0]![1].body)).toEqual({ selectedSkinId: 103002 });
  act(() => void (lcu.champSelect.value = ready(final(103002, 9000))));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(root.querySelector('.rlc-cs-skin-name')!.textContent).toBe('Skin 103002');
  expect(btn('Skin 103002', root.querySelector('.rlc-cs-carousel')!)!.getAttribute('aria-pressed')).toBe('true');
  act(() => void vi.advanceTimersByTime(7000));
  expect(root.querySelector('.rlc-cs-title')!.textContent).toBe('2');
});

const swapRows = (card: Element) => {
  const items = [...card.querySelectorAll('.rlc-cs-swap-item')].map((el) => el.querySelector('.rlc-cs-swap-label')!.textContent + (el.hasAttribute('data-after') ? '*' : ''));
  const who = [...card.querySelectorAll('.rlc-cs-swap-who')].map((el) => el.textContent);
  return who.map((w, n) => [w, items[n * 2], items[n * 2 + 1]]);
};

test('received champion swap: card next to the ally who asked, with what each has now and gets after', async () => {
  setup(session({ myTeam: [cell({ ...me, championId: 103 }), ally, cell({ cellId: 2, gameName: 'Zack', championId: 157 })], trades: [{ id: 7, cellId: 2, state: 'RECEIVED' }] as never }), {});
  await settle();
  const box = root.querySelector<HTMLElement>('.rlc-cs-swaps')!;
  expect(Number(box.style.getPropertyValue('--at'))).toBeCloseTo(2 / 3);
  const card = box.querySelector('.rlc-cs-swap')!;
  expect(card.getAttribute('data-kind')).toBe('champion');
  expect(card.querySelector('.rlc-cs-swap-kind')!.textContent).toBe('Champion swap');
  expect(swapRows(card)).toEqual([['You', 'Ahri', 'Yasuo*'], ['Zack', 'Yasuo', 'Ahri*']]);
  expect(card.querySelectorAll('.rlc-cs-swap-icon img')).toHaveLength(4);
  expect(card.querySelector('.rlc-cs-swap-result')!.textContent).toBe('If you accept, you get Yasuo');
});

test('received position swap: role icons and names for the role you have now and the one you end up with', async () => {
  setup(session({ myTeam: [cell({ ...me, assignedPosition: 'middle' }), cell({ cellId: 1, gameName: 'Zack', assignedPosition: 'jungle' })], positionSwaps: [{ id: 11, cellId: 1, state: 'RECEIVED' }] as never }));
  await settle();
  const card = root.querySelector('.rlc-cs-swap')!;
  expect(card.getAttribute('data-kind')).toBe('position');
  expect(card.querySelector('.rlc-cs-swap-kind')!.textContent).toBe('Position swap');
  expect(card.querySelector('.rlc-cs-swap-ask')!.textContent).toBe('Zack wants to swap positions');
  expect(swapRows(card)).toEqual([['You', 'Middle', 'Jungle*'], ['Zack', 'Jungle', 'Middle*']]);
  expect([...card.querySelectorAll('.rlc-cs-swap-icon .rlc-role')].map((i) => i.getAttribute('data-role'))).toEqual(['MIDDLE', 'JUNGLE', 'JUNGLE', 'MIDDLE']);
  expect(card.querySelector('.rlc-cs-swap-result')!.textContent).toBe('If you accept, you play Jungle');
  act(() => btn('Accept', card)!.click());
  expect(call('/lol-champ-select/v1/session/position-swaps/11/accept')).toHaveLength(1);
});

test('pick order swap: pick numbers from the turn order, and whether you pick earlier or later', async () => {
  const team = [cell({ ...me, cellId: 0 }), cell({ cellId: 1, gameName: 'Bob' }), cell({ cellId: 2, gameName: 'Zack' })];
  const picks = [[action({ id: 20, actorCellId: 0, type: 'pick' })], [action({ id: 21, actorCellId: 1, type: 'pick' })], [action({ id: 22, actorCellId: 2, type: 'pick' })]];
  const lcu = setup(session({ myTeam: team, actions: picks, pickOrderSwaps: [{ id: 8, cellId: 2, state: 'RECEIVED' }] as never }));
  await settle();
  let card = root.querySelector('.rlc-cs-swap')!;
  expect(card.getAttribute('data-kind')).toBe('order');
  expect(swapRows(card)).toEqual([['You', 'Pick 1', 'Pick 3*'], ['Zack', 'Pick 3', 'Pick 1*']]);
  expect([...card.querySelectorAll('.rlc-cs-swap-num')].map((n) => n.textContent)).toEqual(['1', '3', '3', '1']);
  expect(card.querySelector('.rlc-cs-swap-result')!.textContent).toBe('If you accept, you pick later: Pick 3');
  act(() => void (lcu.champSelect.value = ready(session({ myTeam: team, localPlayerCellId: 2, actions: picks, pickOrderSwaps: [{ id: 9, cellId: 1, state: 'SENT' }] as never }))));
  await settle();
  card = root.querySelector('.rlc-cs-swap')!;
  expect(card.getAttribute('data-state')).toBe('sent');
  expect(card.querySelector('.rlc-cs-swap-ask')!.textContent).toBe('Waiting for Bob');
  expect(swapRows(card)).toEqual([['You', 'Pick 3', 'Pick 2*'], ['Bob', 'Pick 2', 'Pick 3*']]);
  expect(card.querySelector('.rlc-cs-swap-result')!.textContent).toBe('If they accept, you pick earlier: Pick 2');
  expect(btn('Accept', card)).toBeUndefined();
});

test('swap with a hidden ally: named by lane and champion; the swap button says what you would get', async () => {
  setup(session({
    myTeam: [cell({ ...me, championId: 103, assignedPosition: 'middle' }), cell({ cellId: 1, gameName: '', puuid: '', championId: 157, assignedPosition: 'top' })],
    trades: [{ id: 7, cellId: 1, state: 'AVAILABLE' }] as never,
    positionSwaps: [{ id: 11, cellId: 1, state: 'RECEIVED' }] as never,
  }), {});
  await settle();
  const card = root.querySelector('.rlc-cs-swap')!;
  expect(card.querySelector('.rlc-cs-swap-ask')!.textContent).toBe('Top · Yasuo wants to swap positions');
  const side = root.querySelectorAll('.rlc-cs-team')[0]!.querySelectorAll('.rlc-cs-cell')[1]!;
  expect(acts(side).map((b) => [b.getAttribute('aria-label'), b.getAttribute('data-tip')])).toEqual([['Swap champion → Yasuo', 'Swap champion → Yasuo']]);
  expect(side.querySelector('.rlc-cs-act img')).not.toBeNull();
});

test('exit: when the game is about to start the screen tears down (columns, header and bar leave)', async () => {
  const lcu = setup(live({ myTeam: [cell({ ...me, championId: 103, selectedSkinId: 103000 })] }));
  await settle();
  expect(screen().getAttribute('data-exit')).toBeNull();
  act(() => void (lcu.champSelect.value = ready(live({ myTeam: [cell({ ...me, championId: 103, selectedSkinId: 103000 })], timer: { phase: 'GAME_STARTING', adjustedTimeLeftInPhase: 3000, totalTimeInPhase: 3000, internalNowInEpochMs: 0, isInfinite: false } as never }))));
  expect(screen().getAttribute('data-exit')).toBe('true');
  expect(root.querySelector('.rlc-cs-title')!.textContent).toBe('The game is starting');
});

const ABYSS = [{ id: 12, gameMode: 'ARAM', assets: { 'map-south': 'a/south.png', 'map-north': 'a/north.png' } }];
const aramFlow = () => ready({ map: { id: 12 }, gameData: { queue: { gameMode: 'ARAM' } } }) as never;
const tick = (ms = 0) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const aramMe = { ...me, assignedPosition: '' };
const zack = (championId = 0) => cell({ cellId: 1, gameName: 'Zack', championId });
const benchOf = (...ids: number[]) => ids.map((championId) => ({ championId, isPriority: false })) as never;
const cardSession = (over: Record<string, unknown> = {}) => live({ myTeam: [aramMe, zack()], allowSubsetChampionPicks: true, benchEnabled: true, timer: aramTimer('BAN_PICK'), actions: [[action({ id: 6, type: 'pick', isInProgress: true })]], ...over } as never);
const pickedSession = (championId: number, bench: number[], over: Record<string, unknown> = {}) =>
  live({ myTeam: [{ ...aramMe, championId }, zack()], allowSubsetChampionPicks: true, benchEnabled: true, benchChampions: benchOf(...bench), timer: aramTimer('BAN_PICK'), actions: [[action({ id: 6, type: 'pick', completed: true, championId })]], ...over } as never);
const cardEls = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-cs-card')];
const faceUp = () => cardEls().map((c) => c.hasAttribute('data-up'));
const flyers = () => [...root.querySelectorAll<HTMLElement>('.rlc-cs-flights .rlc-cs-flyer')];
function measurable() {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 10, top: 20, width: 40, height: 40, right: 50, bottom: 60, x: 10, y: 20, toJSON() {} } as DOMRect);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(40);
}

test('ARAM: the cards arrive face down and flip one by one, the lucky one last; face down they do not respond', async () => {
  vi.useFakeTimers();
  setup(cardSession(), { subset: subsetOf([103, 157, 266]) });
  await tick();
  expect(faceUp()).toEqual([false, false, false]);
  expect(cardEls().every((c) => c.disabled)).toBe(true);
  act(() => void cardEls()[0]!.dispatchEvent(new MouseEvent('mouseenter')));
  act(() => cardEls()[0]!.click());
  expect(root.querySelector('.rlc-cs-champ-name')!.textContent).not.toBe('Ahri');
  expect(call('/lol-champ-select/v1/session/actions/6')).toHaveLength(0);
  await tick(flipAt(0, 3));
  expect(faceUp()).toEqual([true, false, false]);
  await tick(flipAt(1, 3) - flipAt(0, 3));
  expect(faceUp()).toEqual([true, true, false]);
  expect(cardEls().map((c) => c.dataset.lucky)).toEqual([undefined, undefined, 'true']);
  await tick(flipAt(2, 3) - flipAt(1, 3) - 10);
  expect(faceUp()).toEqual([true, true, false]);
  await tick(10);
  expect(faceUp()).toEqual([true, true, true]);
  expect(cardEls().every((c) => !c.disabled)).toBe(true);
  render(null, root);
  setup(cardSession(), { subset: subsetOf([103, 157, 266]) });
  await tick();
  expect(faceUp()).toEqual([true, true, true]);
});

test('ARAM with two cards: none is the lucky one; motion off: they arrive already flipped', async () => {
  vi.useFakeTimers();
  setup(cardSession(), { subset: subsetOf([103, 157]) });
  await tick(flipAt(1, 2));
  expect(faceUp()).toEqual([true, true]);
  expect(cardEls().map((c) => c.dataset.lucky)).toEqual([undefined, undefined]);
  render(null, root);
  setPrefs({ motion: 'off' });
  try {
    setup(cardSession(), { subset: subsetOf([157, 266]) });
    await tick();
    expect(faceUp()).toEqual([true, true]);
  } finally {
    setPrefs({ motion: 'full' });
  }
});

test('ARAM: the chosen card only flies to my card (and the others to the bench) when the LCU confirms', async () => {
  vi.useFakeTimers();
  measurable();
  const lcu = setup(cardSession(), { subset: subsetOf([103, 157, 266]) });
  await tick(flipAt(2, 3));
  act(() => cardEls()[1]!.click());
  await tick();
  expect(call('/lol-champ-select/v1/session/actions/6')).toHaveLength(1);
  expect(cardEls()).toHaveLength(3);
  expect(flyers()).toHaveLength(0);
  expect(screen().getAttribute('data-lockfx')).toBeNull();
  act(() => void (lcu.champSelect.value = ready(pickedSession(157, [103, 266]))));
  await tick();
  expect(cardEls()).toHaveLength(0);
  expect(flyers().map((f) => /splash\/(\d+)/.exec(f.style.backgroundImage)?.[1])).toEqual(['157000', '103000', '266000']);
  expect(root.querySelector('[data-fly="cell:0"]')!.hasAttribute('data-landing')).toBe(true);
  expect(root.querySelector('[data-fly="cell:0"] img')!.getAttribute('src')).toBe('/i/157.png');
  expect(root.querySelector('[data-fly="bench:103"]')!.hasAttribute('data-landing')).toBe(true);
  expect(root.querySelector('[data-fly="bench:266"]')!.hasAttribute('data-landing')).toBe(true);
  expect(screen().getAttribute('data-lockfx')).toBe('now');
  expect(screen().getAttribute('data-stage')).toBe('full');
  await tick(FLY_MS + 150);
  expect(flyers()).toHaveLength(0);
});

test('ARAM: bench in the header with ten slots; whoever enters and leaves the bench flies between the slot and the card, only with the confirmed session', async () => {
  vi.useFakeTimers();
  measurable();
  const s = (mine: number, ally: number, bench: number[]) => live({ myTeam: [{ ...aramMe, championId: mine }, zack(ally)], benchEnabled: true, benchChampions: benchOf(...bench), timer: aramTimer('FINALIZATION') } as never);
  const lcu = setup(s(103, 157, [266]));
  await tick();
  const bench = () => root.querySelector('.rlc-cs-head .rlc-cs-bench')!;
  expect(bench().querySelectorAll('.rlc-cs-champ')).toHaveLength(1);
  expect(bench().querySelectorAll('.rlc-cs-bench-slot')).toHaveLength(BENCH_SLOTS - 1);
  expect(root.querySelector('.rlc-cs-pos')).toBeNull();
  expect(root.querySelector('[data-fly="cell:1"] img')!.getAttribute('src')).toBe('/i/157.png');
  expect(flyers()).toHaveLength(0);
  act(() => void (lcu.champSelect.value = ready(s(103, 266, [157]))));
  await tick();
  expect(flyers().map((f) => /i\/(\d+)/.exec(f.style.backgroundImage)?.[1])).toEqual(['266', '157']);
  expect(root.querySelector('[data-fly="cell:1"]')!.hasAttribute('data-landing')).toBe(true);
  expect(root.querySelector('[data-fly="bench:157"]')!.hasAttribute('data-landing')).toBe(true);
  expect(screen().getAttribute('data-lockfx')).toBeNull();
  await tick(FLY_MS + 150);
  expect(flyers()).toHaveLength(0);
  act(() => void (lcu.champSelect.value = ready(s(157, 266, [103]))));
  await tick();
  expect(flyers().map((f) => /i\/(\d+)/.exec(f.style.backgroundImage)?.[1])).toEqual(['157', '103']);
  expect(screen().getAttribute('data-lockfx')).toBe('now');
  await tick(FLY_MS + 150);
  act(() => void (lcu.champSelect.value = ready(s(157, 266, [103, 1]))));
  await tick();
  expect(bench().querySelectorAll('.rlc-cs-champ')).toHaveLength(2);
  expect(flyers()).toHaveLength(0);
});

test('ARAM: after my swap the bench shows the wait; on the cards turn the bench only displays', async () => {
  vi.useFakeTimers();
  setup(live({ myTeam: [{ ...aramMe, championId: 103 }], benchEnabled: true, benchChampions: benchOf(157, 266), timer: aramTimer('FINALIZATION') } as never));
  await tick();
  expect(root.querySelector('.rlc-cs-bench-cd')).toBeNull();
  act(() => btn('Yasuo', root.querySelector('.rlc-cs-bench')!)!.click());
  await tick();
  expect(root.querySelector('.rlc-cs-bench-cd')!.textContent).toBe('Bench on cooldown');
  expect(root.querySelector<HTMLElement>('.rlc-cs-bench')!.style.getPropertyValue('--cd')).toBe(`${BENCH_COOLDOWN_MS}ms`);
  await tick(BENCH_COOLDOWN_MS + 10);
  expect(root.querySelector('.rlc-cs-bench-cd')).toBeNull();
  render(null, root);
  setup(cardSession({ benchChampions: benchOf(103) }), { subset: subsetOf([103, 157]) });
  await tick();
  expect(btn('Ahri', root.querySelector('.rlc-cs-bench')!)!.disabled).toBe(true);
});

test('ARAM: no enemy column while the other team is hidden; if the LCU shows it, the column returns', async () => {
  setup(live({ myTeam: [aramMe], benchEnabled: true } as never));
  await settle();
  expect(screen().getAttribute('data-solo')).toBe('true');
  expect(root.querySelector('.rlc-cs-side[data-side="theirs"]')).toBeNull();
  render(null, root);
  setup(live({ myTeam: [aramMe], theirTeam: [enemy], benchEnabled: true } as never));
  await settle();
  expect(screen().getAttribute('data-solo')).toBeNull();
  expect(root.querySelector('.rlc-cs-side[data-side="theirs"]')).not.toBeNull();
  render(null, root);
  setup(live({ myTeam: [me] }));
  await settle();
  expect(root.querySelector('.rlc-cs-side[data-side="theirs"]')).not.toBeNull();
});

test('ARAM on Howling Abyss: the bridge builds before the cards, stays dimmed behind them and dives on each confirmed champion', async () => {
  mapsOk(ABYSS);
  vi.useFakeTimers();
  const timer = { phase: 'BAN_PICK', adjustedTimeLeftInPhase: 40000, totalTimeInPhase: 40000, internalNowInEpochMs: 0, isInfinite: false } as never;
  const lcu = setup(cardSession({ timer }), { subset: subsetOf([103, 157, 266]), gameflowSession: aramFlow() });
  await tick();
  await tick();
  const map = () => root.querySelector<HTMLElement>('.rlc-abyss');
  expect(map()!.getAttribute('data-side')).toBe('blue');
  expect(map()!.hasAttribute('data-dim')).toBe(false);
  expect(screen().getAttribute('data-scene')).toBe('intro');
  expect(map()!.querySelectorAll('.rlc-rift-pin')).toHaveLength(2);
  expect(map()!.querySelector('.rlc-rift-role')).toBeNull();
  expect(map()!.querySelector('.rlc-rift-pin:last-child')!.hasAttribute('data-me')).toBe(true);
  expect(cardEls()).toHaveLength(0);
  await tick(MAP_INTRO_MS);
  expect(cardEls()).toHaveLength(3);
  expect(map()!.getAttribute('data-dim')).toBe('true');
  expect(screen().getAttribute('data-scene')).toBeNull();
  act(() => void (lcu.champSelect.value = ready(pickedSession(157, [103, 266], { timer }))));
  await tick();
  expect(map()!.hasAttribute('data-diving')).toBe(true);
  expect(map()!.hasAttribute('data-dim')).toBe(false);
  expect(screen().getAttribute('data-lockfx')).toBe('dive');
  await tick(DIVE_MS + 20);
  expect(map()).toBeNull();
  await tick(LOCK_FX_MS);
  expect(screen().getAttribute('data-lockfx')).toBeNull();
  act(() => void (lcu.champSelect.value = ready(pickedSession(103, [157, 266], { timer }))));
  await tick();
  expect(map()!.hasAttribute('data-diving')).toBe(true);
  expect(screen().getAttribute('data-lockfx')).toBe('dive');
});

test('old ARAM: opened already with a champion it does not dive; a confirmed reroll dives', async () => {
  mapsOk(ABYSS);
  vi.useFakeTimers();
  const s = (championId: number, rerollsRemaining: number) => live({ myTeam: [{ ...aramMe, championId }], benchEnabled: true, allowRerolling: true, rerollsRemaining, timer: aramTimer('FINALIZATION') } as never);
  const lcu = setup(s(103, 1), { gameflowSession: aramFlow() });
  await tick();
  await tick();
  expect(screen().getAttribute('data-lockfx')).toBeNull();
  expect(root.querySelector('.rlc-abyss')).toBeNull();
  act(() => btn('Reroll (1)')!.click());
  await tick();
  expect(call('/lol-champ-select/v1/session/my-selection/reroll')).toHaveLength(1);
  expect(root.querySelector('.rlc-abyss')).toBeNull();
  act(() => void (lcu.champSelect.value = ready(s(157, 0))));
  await tick();
  expect(root.querySelector('.rlc-abyss[data-diving]')).not.toBeNull();
  expect(screen().getAttribute('data-lockfx')).toBe('dive');
  expect(btn('Reroll (0)')!.disabled).toBe(true);
});

test('ARAM in preparation: the skin strip stays and the bench stays in the header', async () => {
  setup(live({ myTeam: [{ ...aramMe, championId: 103, selectedSkinId: 103000 }], benchEnabled: true, benchChampions: benchOf(157), timer: aramTimer('FINALIZATION') } as never), { skins: ready([skin(103000, { isBase: true }), skin(103001)]) });
  await settle();
  expect(root.querySelector('.rlc-cs-carousel')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-carousel[data-flow]')).toBeNull();
  expect(screen().getAttribute('data-stage')).not.toBe('skin');
  expect(btn('Yasuo', root.querySelector('.rlc-cs-head .rlc-cs-bench')!)!.disabled).toBe(false);
});

const CHERRY = (queueId: number, map = false) => ready({ ...(map ? { map: { id: 30 } } : {}), gameData: { queue: { id: queueId, gameMode: 'CHERRY' } } });
const banAll = (count: number, over: (cellId: number) => Partial<Parameters<typeof action>[0]>) => Array.from({ length: count }, (_, i) => action({ id: 100 + i, actorCellId: i, type: 'ban', ...over(i) }));
const pickRounds = (size: number, teams: number, state: (round: number) => Partial<Parameters<typeof action>[0]>) =>
  Array.from({ length: teams / 2 }, (_, r) => Array.from({ length: size * 2 }, (_, i) => action({ id: 200 + r * 10 + i, actorCellId: r * size * 2 + i, type: 'pick', ...state(r) })));
const nameOf = (s: ReturnType<typeof arenaSession>, ids: number[]) => ids.map((id) => [...s.myTeam, ...s.theirTeam].find((c) => c.cellId === id)!.gameName);
const subteamsShown = () => [...root.querySelectorAll('.rlc-cs-subteam')].map((g) => [g.getAttribute('aria-label'), g.getAttribute('data-team'), g.querySelectorAll('.rlc-cs-subteam-pick').length]);
const order = () => [...root.querySelectorAll('.rlc-cs-rd')].map((r) => [r.getAttribute('data-state'), [...r.querySelectorAll('i')].map((i) => i.textContent)]);

test('Arena pairs: my team big on the left, the other seven compact on the right in each color, and the pick order from the actions', async () => {
  const duo = arenaSession(2, 8, 9, { actions: [banAll(16, () => ({ completed: true })), ...pickRounds(2, 8, (r) => (r === 0 ? { completed: true } : r === 1 ? { isInProgress: true } : {}))] });
  setup(duo, { gameflowSession: CHERRY(1700) });
  await settle();
  expect(screen().getAttribute('data-arena')).toBe('true');
  expect(root.querySelector('.rlc-cs-side[data-side="mine"] .rlc-cs-team-title')!.textContent).toBe('Your team · Raptor');
  expect(cards('mine').map((c) => c.querySelector('.rlc-cs-name')!.textContent)).toEqual(nameOf(duo, [8, 9]));
  expect(cards('mine')[1]!.getAttribute('data-local')).toBe('true');
  expect(subteamsShown()).toEqual([['Poro', '0', 2], ['Minion', '1', 2], ['Scuttle', '2', 2], ['Krug', '3', 2], ['Sentinel', '5', 2], ['Wolf', '6', 2], ['Gromp', '7', 2]]);
  expect(root.querySelector('.rlc-cs-subteam')!.getAttribute('data-size')).toBe('2');
  expect(root.querySelector('.rlc-cs-rounds')!.getAttribute('aria-label')).toBe('Pick order');
  expect(order()).toEqual([
    ['done', ['Poro', 'Minion']],
    ['now', ['Scuttle', 'Krug']],
    ['next', ['Raptor (you)', 'Sentinel']],
    ['next', ['Wolf', 'Gromp']],
  ]);
  const acting = [...root.querySelectorAll('.rlc-cs-subteam[data-acting]')];
  expect(acting.map((g) => g.getAttribute('aria-label'))).toEqual(['Scuttle', 'Krug']);
  expect(acting[0]!.querySelector('.rlc-cs-subteam-head em')!.textContent).toBe('Picking…');
  expect(acting[0]!.querySelector('.rlc-cs-subteam-bar')).not.toBeNull();
});

test('Arena trios: six teams of three; mine with three cards, the other five with three portraits, and the order in three rounds', async () => {
  const trio = arenaSession(3, 6, 4, { actions: [banAll(18, () => ({ completed: true })), ...pickRounds(3, 6, (r) => (r === 0 ? { isInProgress: true } : {}))] });
  setup(trio, { gameflowSession: CHERRY(1740) });
  await settle();
  expect(root.querySelector('.rlc-cs-side[data-side="mine"] .rlc-cs-team-title')!.textContent).toBe('Your team · Minion');
  expect(cards('mine').map((c) => c.querySelector('.rlc-cs-name')!.textContent)).toEqual(nameOf(trio, [3, 4, 5]));
  expect(subteamsShown()).toEqual([['Poro', '0', 3], ['Scuttle', '2', 3], ['Krug', '3', 3], ['Raptor', '4', 3], ['Sentinel', '5', 3]]);
  expect(root.querySelector('.rlc-cs-subteam')!.getAttribute('data-size')).toBe('3');
  expect(order()).toEqual([
    ['now', ['Poro', 'Minion (you)']],
    ['next', ['Scuttle', 'Krug']],
    ['next', ['Raptor', 'Sentinel']],
  ]);
  render(null, root);
  setup(arenaSession(3, 6, 4), { gameflowSession: CHERRY(1740) });
  await settle();
  expect(root.querySelector('.rlc-cs-rounds')).toBeNull();
  expect(root.querySelectorAll('.rlc-cs-subteam')).toHaveLength(5);
});

for (const [size, teams, me, queueId] of [[2, 8, 9, 1700], [3, 6, 4, 1740]] as const) {
  test(`Arena (${teams} teams of ${size}): each one bans one; the others stay hidden until the reveal, which groups by team and gives each ban back to whoever banned`, async () => {
    const mate = me - 1;
    const at = (done: boolean) =>
      arenaSession(size, teams, me, {
        id: 'arena-1',
        actions: [
          banAll(size * teams, (i) => (done ? { completed: true, championId: i === me ? 157 : i === mate ? 266 : i === 0 ? 103 : i === 1 ? 0 : 266 } : i === me ? { completed: true, championId: 157 } : i === mate ? { isInProgress: true, championId: 266 } : i === 0 ? { completed: true, championId: 103 } : { isInProgress: true })),
          ...pickRounds(size, teams, (r) => (done && r === 0 ? { isInProgress: true } : {})),
        ],
      });
    vi.useFakeTimers();
    const lcu = setup(at(false), { gameflowSession: CHERRY(queueId) });
    await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
    expect(screen().getAttribute('data-ban')).toBe('true');
    const intent = (cellId: number) => root.querySelector(`.rlc-cs-intent[data-ban-cell="${cellId}"]`);
    const chip = (cellId: number) => root.querySelector(`.rlc-cs-subteam-ban[data-ban-cell="${cellId}"]`);
    expect(intent(me)!.getAttribute('data-done')).toBe('true');
    expect(intent(me)!.getAttribute('aria-label')).toBe('Banned: Yasuo');
    expect(intent(mate)!.getAttribute('data-done')).toBeNull();
    expect(chip(0)!.getAttribute('data-state')).toBe('hidden');
    expect(chip(0)!.querySelector('img')).toBeNull();
    expect(chip(1)).toBeNull();
    expect(root.querySelector('.rlc-cs-banstrip')).toBeNull();
    act(() => void (lcu.champSelect.value = ready(at(true))));
    const reveal = root.querySelector<HTMLElement>('.rlc-cs-reveal')!;
    expect(reveal.getAttribute('data-arena')).toBe('true');
    expect(reveal.style.getPropertyValue('--cols')).toBe(String(teams / 2));
    const rows = [...reveal.querySelectorAll('.rlc-cs-rv-row')];
    expect(rows).toHaveLength(teams);
    expect(rows.map((r) => r.querySelectorAll('.rlc-cs-rv').length)).toEqual([size - 1, ...Array(teams - 1).fill(size)]);
    const mine = rows[Math.floor(me / size)]!;
    expect(mine.querySelector('.rlc-cs-rv-title')!.textContent).toBe('Your team');
    expect(rows[0]!.querySelector('.rlc-cs-rv-title')!.textContent).toBe('Poro');
    expect(rows[0]!.getAttribute('data-team')).toBe('0');
    expect([...mine.querySelectorAll<HTMLElement>('.rlc-cs-rv')].map((c) => c.dataset.cell)).toContain(String(me));
    expect(root.querySelector('.rlc-cs-title')!.textContent).toBe('Bans revealed');
    expect(chip(0)!.getAttribute('data-state')).toBe('hidden');
    for (const c of reveal.querySelectorAll<HTMLElement>('.rlc-cs-rv')) expect(root.querySelector(`[data-ban-cell="${c.dataset.cell}"]`)).not.toBeNull();
    act(() => void vi.advanceTimersByTime(REVEAL_MS + 10));
    expect(root.querySelector('.rlc-cs-reveal')).toBeNull();
    expect(chip(0)!.getAttribute('data-state')).toBe('done');
    expect(chip(0)!.getAttribute('aria-label')).toBe('Banned: Ahri');
    expect(chip(0)!.querySelector('img')!.getAttribute('src')).toBe('/i/103.png');
    expect(chip(1)!.getAttribute('data-state')).toBe('none');
    expect(intent(mate)!.getAttribute('data-done')).toBe('true');
    expect(screen().getAttribute('data-ban')).toBeNull();
  });
}

test('Arena: crowd favorites presented when the list arrives, then in the header strip; whoever locks one in gets the seal', async () => {
  const s = arenaSession(2, 8, 9, { id: 'arena-2', actions: [[action({ id: 300, actorCellId: 0, type: 'pick', completed: true, championId: 157 }), action({ id: 301, actorCellId: 2, type: 'pick', isInProgress: true })]] }, { 8: { championId: 103 }, 0: { championId: 157 }, 1: { championId: 266 } });
  vi.useFakeTimers();
  const lcu = setup(s, { gameflowSession: CHERRY(1700) });
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(root.querySelector('.rlc-cs-favs')).toBeNull();
  expect(root.querySelector('.rlc-cs-badge')).toBeNull();
  act(() => void (lcu.crowdFavorites.value = ready([157, 103])));
  expect([...root.querySelectorAll('.rlc-cs-favshow .rlc-cs-fvb')].map((f) => f.textContent)).toEqual(['Yasuo', 'Ahri']);
  expect(screen().getAttribute('data-favintro')).toBe('true');
  const favs = () => [...root.querySelectorAll('.rlc-cs-favs .rlc-cs-fv')].map((f) => [f.getAttribute('aria-label'), f.getAttribute('data-taken')]);
  expect(favs()).toEqual([['Yasuo', 'true'], ['Ahri', null]]);
  act(() => void vi.advanceTimersByTime(FAV_MS + 10));
  expect(root.querySelector('.rlc-cs-favshow')).toBeNull();
  expect(screen().getAttribute('data-favintro')).toBeNull();
  expect(favs()).toHaveLength(2);
  expect(cards('mine')[0]!.querySelector('.rlc-cs-badge')!.getAttribute('data-kind')).toBe('crowd');
  expect(cards('mine')[1]!.querySelector('.rlc-cs-badge')).toBeNull();
  const faces = [...root.querySelectorAll('.rlc-cs-subteam[aria-label="Poro"] .rlc-cs-subteam-face')];
  expect(faces.map((f) => f.querySelector('.rlc-cs-badge')?.getAttribute('data-kind') ?? null)).toEqual(['crowd', null]);
  act(() => void (lcu.crowdFavorites.value = ready([157, 103])));
  expect(root.querySelector('.rlc-cs-favshow')).toBeNull();
});

test('Arena: opening the screen with the favorites already known shows only the strip; in preparation it leaves', async () => {
  const lcu = setup(arenaSession(2, 8, 9), { gameflowSession: CHERRY(1700), crowdFavorites: ready([157]) });
  await settle();
  expect(root.querySelector('.rlc-cs-favshow')).toBeNull();
  expect(root.querySelectorAll('.rlc-cs-favs .rlc-cs-fv')).toHaveLength(1);
  act(() => void (lcu.champSelect.value = ready(arenaSession(2, 8, 9, { timer: { phase: 'FINALIZATION', adjustedTimeLeftInPhase: 30000, totalTimeInPhase: 30000, internalNowInEpochMs: 0, isInfinite: false } as never }))));
  expect(root.querySelector('.rlc-cs-favs')).toBeNull();
});

test('Arena: another player locks in Bravery: the reel spins in the center, the stage is theirs and the portrait gets the orange seal', async () => {
  const at = (championId: number) => arenaSession(3, 6, 4, { id: 'arena-3' }, { 9: { championId, gameName: 'Zack' } });
  vi.useFakeTimers();
  const lcu = setup(at(0), { gameflowSession: CHERRY(1740) });
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(root.querySelector('.rlc-cs-reel')).toBeNull();
  act(() => void (lcu.champSelect.value = ready(at(-3))));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  const reel = [...root.querySelectorAll<HTMLElement>('.rlc-cs-reel > span i')].map((i) => i.style.backgroundImage);
  expect(reel.length).toBeGreaterThan(1);
  expect(reel.at(-1)).toContain('bravery-champion.png');
  expect(root.querySelector('.rlc-cs-reel-flash')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-stage-sub')!.textContent).toBe('Zack went Bravery · Krug');
  expect(root.querySelector('.rlc-cs-champ-name')!.textContent).toBe('Bravery');
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(stage()).toContain('bravery-splash-background.png');
  const pick = () => root.querySelectorAll('.rlc-cs-subteam[aria-label="Krug"] .rlc-cs-subteam-pick')[0]!;
  expect(pick().getAttribute('data-rolling')).toBe('true');
  expect(pick().getAttribute('data-locked')).toBe('true');
  expect(pick().querySelector('.rlc-cs-badge')!.getAttribute('data-kind')).toBe('brave');
  expect(pick().querySelector('.rlc-cs-subteam-name')!.textContent).toBe('Bravery');
  await act(async () => void (await vi.advanceTimersByTimeAsync(BRAVE_MS + 10)));
  expect(root.querySelector('.rlc-cs-reel')).toBeNull();
  expect(pick().getAttribute('data-rolling')).toBeNull();
  expect(pick().querySelector('.rlc-cs-badge')!.getAttribute('data-kind')).toBe('brave');
  expect(root.querySelector('.rlc-cs-stage-sub')!.textContent).not.toContain('Bravery');
  act(() => void (lcu.champSelect.value = ready(at(-3))));
  expect(root.querySelector('.rlc-cs-reel')).toBeNull();
  render(null, root);
  setup(at(-3), { gameflowSession: CHERRY(1740) });
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(root.querySelector('.rlc-cs-reel')).toBeNull();
  expect(root.querySelector('.rlc-cs-subteam .rlc-cs-badge[data-kind="brave"]')).not.toBeNull();
});

test('Arena: my Bravery only counts when the LCU confirms: reel, orange seal on my card and "Locked in"', async () => {
  const at = (done: boolean) => arenaSession(2, 8, 9, { id: 'arena-4', actions: [[action({ id: 400, actorCellId: 9, type: 'pick', isInProgress: !done, completed: done, championId: -3 })]] }, { 9: { championId: done ? -3 : 0 } });
  vi.useFakeTimers();
  const lcu = setup(at(false), { gameflowSession: CHERRY(1700) });
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(root.querySelector('.rlc-cs-reel')).toBeNull();
  expect(cards('mine')[1]!.querySelector('.rlc-cs-badge')).toBeNull();
  act(() => btn('Lock in')!.click());
  expect(root.querySelector('.rlc-cs-reel')).toBeNull();
  act(() => void (lcu.champSelect.value = ready(at(true))));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(root.querySelector('.rlc-cs-reel')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-stage-sub')!.textContent).toBe('You went Bravery');
  const mine = cards('mine')[1]!;
  expect(mine.getAttribute('data-state')).toBe('locked');
  expect(mine.querySelector('.rlc-cs-badge')!.getAttribute('data-kind')).toBe('brave');
  expect(screen().getAttribute('data-stage')).toBe('full');
  await act(async () => void (await vi.advanceTimersByTimeAsync(BRAVE_MS + 10)));
  expect(root.querySelector('.rlc-cs-reel')).toBeNull();
  expect(root.querySelector('.rlc-cs-stage-sub')!.textContent).toBe('Locked in');
  expect(cards('mine')[1]!.querySelector('.rlc-cs-badge')!.getAttribute('data-kind')).toBe('brave');
});

test('Arena with the map: the 3D arena with all the teams (without needing the client art) and the dive when the LCU confirms my pick', async () => {
  const at = (done: boolean) => arenaSession(3, 6, 4, { id: 'arena-5', actions: [[action({ id: 500, actorCellId: 4, type: 'pick', isInProgress: !done, completed: done, championId: 103 })]] }, { 4: { championId: done ? 103 : 0 } });
  vi.useFakeTimers();
  const lcu = setup(at(false), { gameflowSession: CHERRY(1740, true) });
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  const scene = () => root.querySelector('.rlc-arena');
  expect(scene()).not.toBeNull();
  expect(scene()!.querySelectorAll('.rlc-rift-pin')).toHaveLength(18);
  expect(scene()!.querySelectorAll('.rlc-rift-pin[data-mine="true"]')).toHaveLength(3);
  expect(screen().getAttribute('data-scene')).toBe('intro');
  await act(async () => void (await vi.advanceTimersByTimeAsync(MAP_INTRO_MS + 10)));
  expect(scene()).toBeNull();
  expect(btn('Ahri')).toBeDefined();
  act(() => void (lcu.champSelect.value = ready(at(true))));
  await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
  expect(scene()!.getAttribute('data-diving')).toBe('true');
  expect(screen().getAttribute('data-lockfx')).toBe('dive');
  await act(async () => void (await vi.advanceTimersByTimeAsync(DIVE_MS + LOCK_FX_MS + 10)));
  expect(scene()).toBeNull();
});

test('Arena in preparation: skin carousel and spells, no runes', async () => {
  setupLoadout({
    gameflowSession: CHERRY(1700),
    champSelect: ready(arenaSession(2, 8, 9, { timer: { phase: 'FINALIZATION', adjustedTimeLeftInPhase: 30000, totalTimeInPhase: 30000, internalNowInEpochMs: 0, isInfinite: false } as never }, { 9: { championId: 103, selectedSkinId: 103000 } })),
    skins: ready([skin(103000, { isBase: true }), skin(103001)]),
  });
  await settle();
  await settle();
  expect(root.querySelector('.rlc-cs-carousel')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-carousel[data-flow]')).toBeNull();
  expect(screen().getAttribute('data-stage')).not.toBe('skin');
  expect(root.querySelectorAll('.rlc-cs-spell-slots .rlc-cs-spell-slot')).toHaveLength(2);
  expect(root.querySelector('.rlc-cs-runes')).toBeNull();
});

const rowsOf = (scope: ParentNode) =>
  [...scope.querySelectorAll('.rlc-spec-row')].map((r) => [r.querySelector('[data-side="blue"] .rlc-spec-who b')?.textContent ?? '', r.querySelector('.rlc-spec-lane small')!.textContent, r.querySelector('[data-side="red"] .rlc-spec-who b')?.textContent ?? '']);

const watched = () =>
  session({
    localPlayerCellId: -1,
    isSpectating: true,
    timer: { phase: 'GAME_STARTING', adjustedTimeLeftInPhase: 95000, totalTimeInPhase: 180000, internalNowInEpochMs: 0, isInfinite: false },
    myTeam: [cell({ cellId: 0, championId: 103, gameName: 'Blue1' }), cell({ cellId: 1, championId: 157, gameName: 'Blue2' })],
    theirTeam: [cell({ cellId: 5, championId: 266, team: 2, gameName: 'Red1' }), cell({ cellId: 6, championId: 0, team: 2, gameName: 'Red2' })],
  } as never);

test('spectator delay: instead of a champ select of someone else, a wait screen with a countdown, both teams (champions only) and Leave', async () => {
  vi.useFakeTimers();
  watchJob.value = { id: 'f1', name: 'Elaina', step: 'delay', tries: 0 };
  const lcu = setup(watched(), { gameflowPhase: ready('ChampSelect') });
  await act(() => vi.advanceTimersByTimeAsync(0).then(() => {}));
  const wait = root.querySelector('.rlc-spec')!;
  expect(wait).not.toBeNull();
  expect(root.querySelector('.rlc-cs-cell')).toBeNull();
  expect(wait.textContent).toContain('Spectate · Elaina');
  expect(wait.textContent).toContain('Waiting for the spectator delay');
  expect(wait.querySelector('.rlc-spec-clock')!.textContent).toBe('Opens in1:35');
  expect(rowsOf(wait)).toEqual([['Ahri', 'VS', 'Aatrox'], ['Yasuo', 'VS', '—']]);
  expect(wait.textContent).not.toMatch(/Blue1|Red1/);
  await act(() => vi.advanceTimersByTimeAsync(5000).then(() => {}));
  expect(wait.querySelector('.rlc-spec-clock time')!.textContent).toBe('1:30');
  expect(fetchMock).not.toHaveBeenCalledWith('/lol-gameflow/v1/spectate/quit', expect.anything());
  fetchMock.mockImplementation(async (url: string) => {
    if (url === '/lol-gameflow/v1/spectate/quit') lcu.gameflowPhase.value = ready('None');
    return new Response(null, { status: 204 });
  });
  await act(() => void btn('Leave')!.click());
  await act(() => vi.advanceTimersByTimeAsync(0).then(() => {}));
  expect(call('/lol-gameflow/v1/spectate/quit')).toHaveLength(1);
  expect(call('/lol-lobby/v1/lobby/custom/cancel-champ-select')).toHaveLength(0);
  expect(call('/lol-lobby-team-builder/champ-select/v1/session/quit')).toHaveLength(0);
  expect(watchJob.value).toBeNull();
});

test('spectator delay: if the client keeps the wait, Leave says so instead of hanging; a wait far past its time says it too', async () => {
  vi.useFakeTimers();
  setup(watched(), { gameflowPhase: ready('ChampSelect') });
  await act(() => vi.advanceTimersByTimeAsync(0).then(() => {}));
  await act(() => void btn('Leave')!.click());
  await act(() => vi.advanceTimersByTimeAsync(10_000).then(() => {}));
  expect(call('/lol-gameflow/v1/spectate/quit')).toHaveLength(1);
  expect(call('/lol-lobby/v1/lobby/custom/cancel-champ-select')).toHaveLength(1);
  expect(root.querySelector('.rlc-spec-note')!.textContent).toContain("doesn't let you leave");
  expect(btn('Leave')!.disabled).toBe(false);
  render(null, root);
  setup(watched(), { gameflowPhase: ready('ChampSelect') });
  await act(() => vi.advanceTimersByTimeAsync(95_000 + STALE_MS + 1000).then(() => {}));
  expect(root.querySelector('.rlc-spec-note')!.textContent).toContain('longer than usual');
  cancelWatch();
});

test('spectator delay: if the friend’s game has ended meanwhile, the wait screen says the spectator may not open', () => {
  watchJob.value = { id: 'f1@pvp.net', name: 'Elaina', step: 'delay', tries: 0 };
  setup(watched(), { gameflowPhase: ready('ChampSelect'), friends: ready([{ id: 'f1@pvp.net', gameName: 'Elaina', availability: 'chat', lol: { gameStatus: 'outOfGame' } }]) });
  expect(root.querySelector('.rlc-spec-note')!.textContent).toContain('has ended');
  cancelWatch();
});

test('a champ select without you in it while our spectate is loading also shows the wait screen; your own champ select never does', () => {
  watchJob.value = { id: 'f1', name: 'Elaina', step: 'loading', tries: 0 };
  setup(session({ localPlayerCellId: -1, myTeam: [cell({ cellId: 0, championId: 103 })] }));
  expect(root.querySelector('.rlc-spec')).not.toBeNull();
  render(null, root);
  cancelWatch();
  setup(session({ myTeam: [cell({ cellId: 0 })] }));
  expect(root.querySelector('.rlc-spec')).toBeNull();
  cancelWatch();
});

test('a champ select entered straight from home is the spectator delay: the waiting room from the first frame, no 3D map, even with a local cell and no spectating flag', () => {
  const lcu = fakeLcu();
  const stop = watchSpectateEntry(lcu);
  lcu.gameflowPhase.value = ready('ChampSelect');
  expect(spectateEntry.value).toBe(true);
  stop();
  const sessionLike = session({ myTeam: [cell({ cellId: 0, championId: 103 })], theirTeam: [cell({ cellId: 5, championId: 157, team: 2 })] });
  setup(sessionLike, { gameflowPhase: ready('ChampSelect') });
  expect(root.querySelector('.rlc-spec')).not.toBeNull();
  expect(root.querySelector('.rlc-cs-cell')).toBeNull();
  expect(root.querySelector('.rlc-cs-map, canvas')).toBeNull();
  spectateEntry.value = false;
});

test('a real champ select (after ready check, lobby or a custom lobby) never shows the waiting room', () => {
  for (const before of ['ReadyCheck', 'Lobby', 'Matchmaking']) {
    const lcu = fakeLcu();
    lcu.gameflowPhase.value = ready(before as never);
    const stop = watchSpectateEntry(lcu);
    lcu.gameflowPhase.value = ready('ChampSelect');
    expect(spectateEntry.value, before).toBe(false);
    stop();
  }
  setup(session({ myTeam: [cell({ cellId: 0 })] }), { gameflowPhase: ready('ChampSelect') });
  expect(root.querySelector('.rlc-spec')).toBeNull();
});

test('while our spectate is opening, any champ select is its delay, even with a local cell', () => {
  watchJob.value = { id: 'f1', name: 'Elaina', step: 'loading', tries: 0 };
  setup(session({ myTeam: [cell({ cellId: 0, championId: 103 })] }), { gameflowPhase: ready('ChampSelect') });
  expect(root.querySelector('.rlc-spec')).not.toBeNull();
  cancelWatch();
});

const FULL = new Map([
  [1, { id: 1, name: 'Annie', icon: '/i/1.png', roles: [] }], [2, { id: 2, name: 'Olaf', icon: '/i/2.png', roles: [] }], [3, { id: 3, name: 'Galio', icon: '/i/3.png', roles: [] }],
  [4, { id: 4, name: 'Twisted Fate', icon: '/i/4.png', roles: [] }], [5, { id: 5, name: 'Xin Zhao', icon: '/i/5.png', roles: [] }], [6, { id: 6, name: 'Urgot', icon: '/i/6.png', roles: [] }],
  [7, { id: 7, name: 'LeBlanc', icon: '/i/7.png', roles: [] }], [8, { id: 8, name: 'Vladimir', icon: '/i/8.png', roles: [] }], [9, { id: 9, name: 'Fiddlesticks', icon: '/i/9.png', roles: [] }],
  [10, { id: 10, name: 'Kayle', icon: '/i/10.png', roles: [] }],
]);
const LANE_DATA = { '1': { recommendedPositions: ['MIDDLE'] }, '2': { recommendedPositions: ['TOP', 'JUNGLE'] }, '3': { recommendedPositions: ['UTILITY', 'MIDDLE'] }, '4': { recommendedPositions: ['BOTTOM', 'MIDDLE'] }, '5': { recommendedPositions: ['JUNGLE'] } };

test('lanes: assigned positions are kept; the rest go by Smite (jungle) and the champion\u2019s usual lanes; only 5-player teams on the Rift get lanes', () => {
  const team = [cell({ cellId: 0, championId: 1 }), cell({ cellId: 1, championId: 2, spell1Id: 11 }), cell({ cellId: 2, championId: 3 }), cell({ cellId: 3, championId: 4 }), cell({ cellId: 4, championId: 5 })];
  expect(Object.fromEntries(assignLanes(team, LANE_DATA)!)).toEqual({ 0: 'MIDDLE', 1: 'JUNGLE', 2: 'UTILITY', 3: 'BOTTOM', 4: 'TOP' });
  const placed = team.map((c, i) => ({ ...c, assignedPosition: ['top', 'jungle', 'middle', 'bottom', 'utility'][i]! }));
  expect(Object.fromEntries(assignLanes(placed, LANE_DATA)!)).toEqual({ 0: 'TOP', 1: 'JUNGLE', 2: 'MIDDLE', 3: 'BOTTOM', 4: 'UTILITY' });
  expect(assignLanes(team.slice(0, 3), LANE_DATA)).toBeNull();
  expect(laneRows(team, team, LANE_DATA, false).map((r) => r.lane)).toEqual([null, null, null, null, null]);
  expect(laneRows(team, team.slice(0, 2), LANE_DATA, true).map((r) => r.lane)).toEqual([null, null, null, null, null]);
});

test('waiting room: both teams by lane, champion names, spells, your friend marked, and the Endfield mark slot', async () => {
  watchJob.value = { id: 'f1', name: 'Elaina', puuid: 'p-friend', step: 'delay', tries: 0 };
  const blue = [1, 2, 3, 4, 5].map((id, i) => cell({ cellId: i, championId: id, team: 1, assignedPosition: ['middle', 'jungle', 'utility', 'bottom', 'top'][i]!, spell1Id: 4, spell2Id: id === 2 ? 11 : 14, puuid: id === 4 ? 'p-friend' : `p${id}` }));
  const red = [6, 7, 8, 9, 10].map((id, i) => cell({ cellId: 5 + i, championId: id, team: 2, assignedPosition: ['top', 'middle', 'bottom', 'jungle', 'utility'][i]!, spell1Id: 4, spell2Id: 14 }));
  const fixed = fakeLcu();
  fixed.game = { ...fixed.game, champions: async () => FULL, spells: async () => new Map([[4, { id: 4, name: 'Flash', icon: '/s/4.png', gameModes: [] }], [11, { id: 11, name: 'Smite', icon: '/s/11.png', gameModes: [] }], [14, { id: 14, name: 'Ignite', icon: '/s/14.png', gameModes: [] }]]) };
  for (const [k, v] of Object.entries({ champSelect: ready(session({ localPlayerCellId: -1, isSpectating: true, myTeam: blue, theirTeam: red } as never)), gameflowPhase: ready('ChampSelect'), lanes: ready(LANE_DATA), gameflowSession: ready({ map: { id: 11 } }) })) (fixed[k as keyof Lcu] as { value: unknown }).value = v;
  act(() => render(<ChampSelect lcu={fixed} />, root));
  await settle();
  const wait = root.querySelector('.rlc-spec')!;
  expect(rowsOf(wait)).toEqual([
    ['Xin Zhao', 'Top', 'Urgot'],
    ['Olaf', 'Jungle', 'Fiddlesticks'],
    ['Annie', 'Mid', 'LeBlanc'],
    ['Twisted Fate', 'Bot', 'Vladimir'],
    ['Galio', 'Support', 'Kayle'],
  ]);
  const friendSeat = wait.querySelector('.rlc-spec-seat[data-friend="true"]')!;
  expect(friendSeat.querySelector('b')!.textContent).toBe('Twisted Fate');
  expect(friendSeat.textContent).toContain('Your friend');
  expect([...wait.querySelectorAll('.rlc-spec-row')][1]!.querySelector('[data-side="blue"] .rlc-spec-spells')!.querySelectorAll('img').length).toBe(2);
  expect([...wait.querySelectorAll('.rlc-spec-row')][1]!.querySelector('[data-side="blue"] .rlc-spec-spells img:last-child')!.getAttribute('src')).toBe('/s/11.png');
  expect(wait.querySelector('.rlc-spec-mark')).not.toBeNull();
  expect(wait.textContent).not.toMatch(/p-friend|p1/);
  cancelWatch();
});
