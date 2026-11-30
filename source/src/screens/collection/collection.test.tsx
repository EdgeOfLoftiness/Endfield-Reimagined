import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Lcu } from '../../lcu';
import { fakeLcu, ready } from '../../test/fixtures';
import { Collection } from './Collection';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const flush = async () => {
  await settle();
  await settle();
  await settle();
};
const navBtn = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-cv-nav button')].find((b) => b.firstChild?.nextSibling?.textContent === text)!;
const count = (text: string) => navBtn(text).querySelector('small')!.textContent;
const chip = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-vt-chip')].find((b) => b.firstChild?.textContent === text)!;
const chipCount = (text: string) => chip(text).querySelector('small')?.textContent;
const select = (label: string) => root.querySelector<HTMLSelectElement>(`select[aria-label="${label}"]`)!;
const options = (label: string) => [...select(label).options].map((o) => o.textContent);
const pick = (label: string, value: string) =>
  act(() => {
    const s = select(label);
    s.value = value;
    s.dispatchEvent(new Event('change'));
  });
const groups = () => [...root.querySelectorAll('.rlc-vt-group')].map((g) => g.textContent);
let store: Map<string, unknown>;
const tiles = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-vt-tile')];
const tile = (name: string) => tiles().find((c) => c.getAttribute('aria-label') === name)!;
const names = () => tiles().map((c) => c.getAttribute('aria-label'));
const drawer = () => root.querySelector('.rlc-vt-drawer');
const type = (value: string) =>
  act(() => {
    const input = root.querySelector<HTMLInputElement>('.rlc-vt-search')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
  });

const champs = [
  { id: 103, name: 'Ahri', title: 'the Nine-Tailed Fox', roles: ['mage'], baseSplashPath: '/s/103.jpg', baseLoadScreenPath: '/l/103.jpg', squarePortraitPath: '/i/103.png', ownership: { owned: true }, purchased: 2000 },
  { id: 266, name: 'Aatrox', title: 'the Darkin Blade', roles: ['fighter'], baseSplashPath: '/s/266.jpg', baseLoadScreenPath: '/l/266.jpg', squarePortraitPath: '/i/266.png', ownership: { owned: false } },
  { id: 238, name: 'Zed', title: 'the Master of Shadows', roles: ['assassin'], baseSplashPath: '/s/238.jpg', baseLoadScreenPath: '/l/238.jpg', squarePortraitPath: '/i/238.png', ownership: { owned: true }, purchased: 1000 },
  { id: 60103, name: 'Ahri', title: 'the Nine-Tailed Fox', roles: ['mage'], baseSplashPath: '/s/103.jpg', squarePortraitPath: '/i/103.png', ownership: { owned: true } },
];
const skins = [
  { id: 103000, championId: 103, name: 'Ahri', isBase: true, splashPath: '/s/103000.jpg', tilePath: '/t/103000.jpg', ownership: { owned: true } },
  { id: 103015, championId: 103, name: 'Arcade Ahri', isBase: false, splashPath: '/s/103015.jpg', tilePath: '/t/103015.jpg', ownership: { owned: true } },
  { id: 103027, championId: 103, name: 'Ahri K/DA', isBase: false, splashPath: '/s/103027.jpg', tilePath: '/t/103027.jpg', ownership: { owned: false } },
  { id: 238001, championId: 238, name: 'Shockblade Zed', isBase: false, splashPath: '/s/238001.jpg', tilePath: '/t/238001.jpg', ownership: { owned: true } },
];
const routes: Record<string, unknown> = {
  '/lol-champions/v1/inventories/42/champions-minimal': champs,
  '/lol-champions/v1/inventories/42/skins-minimal': skins,
  '/lol-champion-mastery/v1/me/champion-mastery': [{ championId: 238, championLevel: 12, championPoints: 99000 }, { championId: 103, championLevel: 5, championPoints: 20000 }],
  '/lol-game-data/assets/v1/skins.json': {
    '103015': { rarity: 'kEpic', skinLines: [{ id: 5 }], loadScreenPath: '/l/103015.jpg', chromas: [{ id: 103016, name: 'Arcade Ahri (Ruby)', chromaPath: '/c/103016.png', colors: ['#e05a8a'] }, { id: 103017, name: 'Arcade Ahri (Sapphire)', chromaPath: '/c/103017.png', colors: ['#2756ce'] }] },
    '238001': { rarity: 'kLegendary', isLegacy: true, loadScreenPath: '/l/238001.jpg' },
  },
  '/lol-game-data/assets/v1/skinlines.json': [{ id: 0, name: '' }, { id: 5, name: 'Heartsteel' }],
  '/lol-inventory/v2/inventory/CHAMPION_SKIN': [{ itemId: 103015, owned: true }, { itemId: 103016, owned: true }, { itemId: 238001, owned: true }],
  '/lol-inventory/v2/inventory/SUMMONER_ICON': [{ itemId: 29, owned: true }, { itemId: 588, owned: true }],
  '/lol-game-data/assets/v1/summoner-icons.json': [
    { id: 29, title: 'Poro', yearReleased: 2015 },
    { id: 588, title: 'Crown', yearReleased: 2020 },
    { id: 900, title: 'Dragon', yearReleased: 2020 },
  ],
  '/lol-game-data/assets/v1/summoner-icon-sets.json': [
    { id: 1, displayName: 'Poros', icons: [29, 900] },
    { id: 2, hidden: true, displayName: 'Hidden', icons: [588] },
  ],
  '/lol-game-data/assets/v1/summoner-spells.json': [
    { id: 4, name: 'Flash', description: 'Teleports you.', iconPath: '/sp/4.png', gameModes: ['ARAM', 'RUBY_TRIAL_1', 'CLASSIC'] },
    { id: 4294967295, name: 'Unleashed Smite', description: '', iconPath: '/sp/x.png', gameModes: [] },
  ],
};

beforeEach(() => {
  setLocale('en_US');
  store = new Map();
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn(async (url: string) => (url in routes ? new Response(JSON.stringify(routes[url]), { status: 200 }) : new Response(null, { status: 204 })));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
  delete window.DataStore;
});

async function mount() {
  const lcu = fakeLcu();
  lcu.chatMe.value = ready({ puuid: 'me', summonerId: 42 }) as Lcu['chatMe']['value'];
  lcu.lanes.value = ready({ '103': { recommendedPositions: ['MIDDLE'] }, '266': { recommendedPositions: ['TOP'] }, '238': { recommendedPositions: ['MIDDLE'] } }) as Lcu['lanes']['value'];
  act(() => render(<Collection lcu={lcu} />, root));
  await flush();
}

test('sidebar: top-mastery favorite, four totals and a count per category', async () => {
  await mount();
  const hero = root.querySelector('.rlc-cv-hero-in')!;
  expect(hero.querySelector('b')!.textContent).toBe('Zed');
  expect(hero.textContent).toContain('Mastery 12');
  expect([...root.querySelectorAll('.rlc-cv-stats b')].map((b) => b.textContent)).toEqual(['2/3', '2', '17', '1']);
  expect(count('Champions')).toBe('2');
  expect(count('Skins')).toBe('2');
  expect(count('Chromas')).toBe('1');
  expect(count('Icons')).toBe('2');
  expect(count('Spells')).toBe('1');
  expect(navBtn('Champions').getAttribute('aria-current')).toBe('page');
});

test('Loot left Collection: it became its own view in the rail', async () => {
  await mount();
  const labels = [...root.querySelectorAll('.rlc-cv-nav button')].map((b) => b.firstChild?.nextSibling?.textContent);
  expect(labels).not.toContain('Loot');
  expect(labels).toContain('Spells');
  expect(root.querySelector('.rlc-loot')).toBeNull();
  expect(fetchMock.mock.calls.some((c) => String(c[0]).startsWith('/lol-loot/'))).toBe(false);
});

test('champions: A–Z, no mode variants, ones not owned are dimmed with a badge', async () => {
  await mount();
  expect(names()).toEqual(['Aatrox', 'Ahri', 'Zed']);
  expect(tile('Aatrox').getAttribute('data-owned')).toBe('false');
  expect(tile('Aatrox').querySelector('.rlc-vt-pill')!.textContent).toBe('Not owned');
  expect(tile('Zed').querySelector('.rlc-vt-pill')!.textContent).toBe('M12');
  expect(tile('Ahri').querySelector('img')!.getAttribute('src')).toBe('/l/103.jpg');
});

test('champions: search, lane with counter, ownership, class, mastery and sort', async () => {
  await mount();
  type('ze');
  expect(names()).toEqual(['Zed']);
  type('');
  expect(chipCount('Middle')).toBe('2');
  act(() => chip('Top').click());
  expect(names()).toEqual(['Aatrox']);
  act(() => chip('All').click());
  expect(options('Ownership')).toEqual(['All (3)', 'Owned (2)', 'Not owned (1)']);
  pick('Ownership', 'owned');
  expect(names()).toEqual(['Ahri', 'Zed']);
  expect(chipCount('Middle')).toBe('2');
  expect(chipCount('Top')).toBe('0');
  expect(options('Class')).toEqual(['All classes', 'Assassin (1)', 'Mage (1)']);
  pick('Class', 'mage');
  expect(names()).toEqual(['Ahri']);
  pick('Class', '');
  pick('Mastery', '10');
  expect(names()).toEqual(['Zed']);
  pick('Mastery', '');
  pick('Sort', 'mastery');
  expect(names()).toEqual(['Zed', 'Ahri']);
  pick('Sort', 'recent');
  expect(names()).toEqual(['Ahri', 'Zed']);
});

test('champion drawer opens with title, mastery and skins with chromas; ✕ closes', async () => {
  await mount();
  act(() => tile('Ahri').click());
  const d = drawer()!;
  expect(d.querySelector('.rlc-vt-title')!.textContent).toBe('Ahri');
  expect(d.querySelector('.rlc-vt-kicker')!.textContent).toBe('the Nine-Tailed Fox');
  expect(d.textContent).toContain('Mage');
  expect(d.textContent).toContain('Mastery 5');
  expect([...d.querySelectorAll('.rlc-vt-skin figcaption')].map((f) => f.textContent)).toEqual(['Arcade Ahri']);
  expect([...d.querySelectorAll('.rlc-vt-dot')].map((c) => [c.getAttribute('aria-label'), c.getAttribute('data-owned')])).toEqual([
    ['Arcade Ahri (Ruby)', 'true'],
    ['Arcade Ahri (Sapphire)', 'false'],
  ]);
  act(() => d.querySelector<HTMLButtonElement>('.rlc-vt-close')!.click());
  expect(drawer()).toBeNull();
});

test('switching category: skins grouped by champion, only mine by default', async () => {
  await mount();
  act(() => navBtn('Skins').click());
  expect(navBtn('Skins').getAttribute('aria-current')).toBe('page');
  expect(names()).toEqual(['Arcade Ahri', 'Shockblade Zed']);
  expect(groups()).toEqual(['Ahri', 'Zed']);
  pick('Ownership', 'all');
  expect(names()).toContain('Ahri K/DA');
});

test('skins: rarity with readable name and counter, legacy, collection and search by champion or collection', async () => {
  await mount();
  act(() => navBtn('Skins').click());
  await flush();
  expect([...root.querySelectorAll('.rlc-vt-chip')].map((b) => b.textContent)).toEqual(['All2', 'Epic1', 'Legendary1', 'Legacy1']);
  expect(root.textContent).not.toContain('kEpic');
  act(() => chip('Legendary').click());
  expect(names()).toEqual(['Shockblade Zed']);
  act(() => chip('All').click());
  pick('Ownership', 'all');
  expect(chipCount('Common')).toBe('1');
  pick('Group', 'line');
  expect(groups()).toEqual(['Heartsteel', 'No collection']);
  pick('Group', 'rarity');
  expect(groups()).toEqual(['Legendary', 'Epic', 'Common']);
  type('heartsteel');
  expect(names()).toEqual(['Arcade Ahri']);
  type('zed');
  expect(names()).toEqual(['Shockblade Zed']);
});

test('chosen filter is saved per section and comes back on reopen', async () => {
  await mount();
  act(() => navBtn('Skins').click());
  await flush();
  act(() => chip('Legendary').click());
  pick('Group', 'none');
  expect(store.get('rlc.collection.filters')).toEqual({ skins: { own: 'owned', rarity: 'kLegendary', group: 'none', sort: 'name' } });
  render(null, root);
  await mount();
  act(() => navBtn('Skins').click());
  await flush();
  expect(chip('Legendary').getAttribute('aria-pressed')).toBe('true');
  expect(select('Group').value).toBe('none');
  expect(names()).toEqual(['Shockblade Zed']);
  act(() => navBtn('Champions').click());
  expect(names()).toEqual(['Aatrox', 'Ahri', 'Zed']);
});

test('icons: sets with counter (without hidden ones), year in groups, most recent first', async () => {
  await mount();
  act(() => navBtn('Icons').click());
  await flush();
  expect(groups()).toEqual(['2020', '2015']);
  expect(options('Set')).toEqual(['All sets', 'Poros (1)', 'No set (1)']);
  pick('Set', '1');
  expect(names()).toEqual(['Poro']);
  pick('Set', '');
  pick('Ownership', 'all');
  expect(names()).toEqual(['Dragon', 'Crown', 'Poro']);
  expect(options('Set')).toEqual(['All sets', 'Poros (2)', 'No set (1)']);
  pick('Year', '2020');
  expect(names()).toEqual(['Dragon', 'Crown']);
  act(() => tile('Dragon').click());
  expect(fetchMock.mock.calls.some((c) => c[0] === '/lol-summoner/v1/current-summoner/icon')).toBe(false);
  pick('Sort', 'name');
  expect(groups()).toEqual([]);
  expect(names()).toEqual(['Crown', 'Dragon']);
});

test('icons show the name and clicking equips', async () => {
  await mount();
  act(() => navBtn('Icons').click());
  await flush();
  expect(names()).toEqual(['Crown', 'Poro']);
  act(() => tile('Crown').click());
  const call = fetchMock.mock.calls.find((c) => c[0] === '/lol-summoner/v1/current-summoner/icon');
  expect(JSON.parse(call![1].body)).toEqual({ profileIconId: 588 });
});

test('spells: modes with readable name, no internal ids, and no spell without a mode', async () => {
  await mount();
  act(() => navBtn('Spells').click());
  expect(names()).toEqual(['Flash']);
  expect(options('Modes')).toEqual(['All modes (1)', "Summoner's Rift (1)", 'ARAM (1)']);
  act(() => tile('Flash').click());
  const d = drawer()!;
  expect(d.textContent).toContain('Teleports you.');
  expect([...d.querySelectorAll('.rlc-vt-modes span')].map((s) => s.textContent)).toEqual(["Summoner's Rift", 'ARAM']);
  expect(d.textContent).not.toContain('CLASSIC');
});
