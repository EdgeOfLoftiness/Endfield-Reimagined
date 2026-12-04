import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Lcu } from '../../lcu';
import { fakeLcu, ready } from '../../test/fixtures';
import { resetWalls } from '../../endfield/walls';
import { recTitle, RuneEditor, type GamePage, type RecoContext } from './RuneEditor';

const CHAMPS = new Map([
  [157, { id: 157, name: 'Yasuo', icon: '', roles: [] }],
  [254, { id: 254, name: 'Vi', icon: '', roles: [] }],
  [234, { id: 234, name: 'Viego', icon: '', roles: [] }],
  [64, { id: 64, name: 'Lee Sin', icon: '', roles: [] }],
  [145, { id: 145, name: "Kai'Sa", icon: '', roles: [] }],
  [203, { id: 203, name: 'Kindred', icon: '', roles: [] }],
]);

let root: HTMLElement;
const WALLS = [
  { file: 'endfield-08.jpg', artist: 'Bright Artist', luma: 0.76 },
  { file: 'endfield-10.jpg', artist: 'Dark Artist', luma: 0.25 },
];
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const STYLES = [8000, 8200].map((id) => ({ id, name: `Style ${id}`, iconPath: '', allowedSubStyles: [8000, 8200], defaultSubStyle: id === 8000 ? 8200 : 8000, defaultPerks: [], slots: [] }));
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  resetWalls();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200 });
      if (url === '/lol-perks/v1/styles') return json(STYLES);
      if (url.endsWith('walls/lista.json')) return json(WALLS);
      return json([]);
    }),
  );
  vi.stubGlobal(
    'Image',
    class {
      onload: (() => void) | null = null;
      decode = () => Promise.resolve();
      set src(_: string) {
        queueMicrotask(() => this.onload?.());
      }
    },
  );
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

async function mount(name: string) {
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => CHAMPS, splash: async (id) => (id ? `/splash/${id}.jpg` : null) };
  lcu.perkPages.value = ready([{ id: 7, name, isEditable: true, current: true, primaryStyleId: 8000, subStyleId: 8200, selectedPerkIds: [] }]) as unknown as Lcu['perkPages']['value'];
  act(() => render(<RuneEditor lcu={lcu} mode="full" onClose={() => {}} />, root));
  for (let i = 0; i < 4; i++) await settle();
}
const splash = () => root.querySelector<HTMLElement>('.rlc-re-art-splash .rlc-xfade-layer:last-child')?.style.backgroundImage ?? null;
const art = () => root.querySelector<HTMLElement>('.rlc-re-art')!;

test('backdrop: a random Endfield wallpaper, dimmed and blurred by how bright it is, credited below and tinted by the two trees', async () => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0);
  await mount('Yasuo Top');
  expect(splash()).toBe('url("themes/endfield-nocturno/walls/endfield-08.jpg")');
  expect([art().style.getPropertyValue('--re-dim'), art().style.getPropertyValue('--re-blur')]).toEqual(['0.2', '17.29px']);
  expect(root.querySelector('.rlc-re-credit')!.textContent).toBe('ART Bright Artist');
  expect([art().dataset.primary, art().dataset.sub]).toEqual(['8000', '8200']);
  random.mockRestore();
});

test('backdrop: opening the editor again shows another wallpaper; a dark one keeps more of its light', async () => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0);
  await mount('Yasuo Top');
  render(null, root);
  await mount('Yasuo Top');
  expect(splash()).toBe('url("themes/endfield-nocturno/walls/endfield-10.jpg")');
  expect([art().style.getPropertyValue('--re-dim'), art().style.getPropertyValue('--re-blur')]).toEqual(['0.55', '10px']);
  expect(root.querySelector('.rlc-re-credit')!.textContent).toBe('ART Dark Artist');
  random.mockRestore();
});

test('the title of a game recommendation joins the keystone tags and its main attribute, like the client', () => {
  const page = (descriptor: string, attribute: string): GamePage => ({ keystone: { id: 1, name: 'Keystone', recommendationDescriptor: descriptor }, primaryRecommendationAttribute: attribute, primaryPerkStyleId: 8000, secondaryPerkStyleId: 8200 });
  expect(recTitle(page('Movement, Health Recovery', 'kMana'))).toBe('Movement, Health Recovery & Mana');
  expect(recTitle(page('Execute Enemies', 'kGold'))).toBe('Execute Enemies & Gold');
  expect(recTitle(page('Movement', 'kMoveSpeed'))).toBe('Movement');
  expect(recTitle(page('', 'kShieldPower'))).toBe('Shield Power');
  expect(recTitle(page('Earned by winning ranked games in Season 2020 - Split 1.', ''))).toBe('Keystone');
});

test('Recommender: the pages the game suggests for the champion, lane and map, also as shortcuts below the editor; picking one writes it and goes back to the editor', async () => {
  const ids = (k: number) => [k, 8009, 9103, 8014, 8234, 8236, 5008, 5008, 5001].map((id) => ({ id, iconPath: `/p/${id}.png` }));
  const recs = [
    { keystone: { id: 8021, name: 'Fleet Footwork', iconPath: '/p/8021.png', recommendationDescriptor: 'Movement, Health Recovery' }, perks: ids(8021), primaryPerkStyleId: 8000, secondaryPerkStyleId: 8200, primaryRecommendationAttribute: 'kMana', recommendationId: 'a' },
    { keystone: { id: 8128, name: 'Dark Harvest', iconPath: '/p/8128.png', recommendationDescriptor: 'Execute Enemies' }, perks: ids(8128), primaryPerkStyleId: 8100, secondaryPerkStyleId: 8000, primaryRecommendationAttribute: 'kGold', recommendationId: 'b' },
  ];
  const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => {
    const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200 });
    if (url === '/lol-perks/v1/styles') return json(STYLES);
    if (url === '/lol-perks/v1/recommended-pages/champion/202/position/BOTTOM/map/11') return json(recs);
    return json([]);
  });
  vi.stubGlobal('fetch', fetchMock);
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => CHAMPS, splash: async () => null };
  lcu.perkPages.value = ready([{ id: 7, name: 'Mine', isEditable: true, current: true, primaryStyleId: 8000, subStyleId: 8200, selectedPerkIds: [] }]) as unknown as Lcu['perkPages']['value'];
  const reco: RecoContext = { championId: 202, position: 'bottom', enemies: [], laneEnemy: 0, champions: new Map([[202, { name: 'Jhin' }]]), spells: new Map(), me: { spell1Id: 4, spell2Id: 7 }, mapId: 11 };
  act(() => render(<RuneEditor lcu={lcu} mode="overlay" reco={reco} onClose={() => {}} />, root));
  for (let i = 0; i < 4; i++) await settle();
  expect([...root.querySelectorAll('.rlc-re-quick-pick')].map((b) => b.getAttribute('aria-label'))).toEqual(['Fleet Footwork · Movement, Health Recovery & Mana', 'Dark Harvest · Execute Enemies & Gold']);
  act(() => [...root.querySelectorAll<HTMLButtonElement>('.rlc-re-tabs button')].find((b) => b.textContent === 'Recommender')!.click());
  const cards = [...root.querySelectorAll<HTMLButtonElement>('.rlc-re-gcard')];
  expect(cards.map((c) => c.querySelector('b')!.textContent)).toEqual(['Movement, Health Recovery & Mana', 'Execute Enemies & Gold']);
  expect(root.querySelector('.rlc-re-board')).toBeNull();
  act(() => cards[1]!.click());
  for (let i = 0; i < 3; i++) await settle();
  const put = fetchMock.mock.calls.find((c) => c[0] === '/lol-perks/v1/pages/7' && c[1]?.method === 'PUT')!;
  expect(JSON.parse(String(put[1]!.body))).toMatchObject({ name: 'Jhin Bottom', primaryStyleId: 8100, subStyleId: 8000, selectedPerkIds: [8128, 8009, 9103, 8014, 8234, 8236, 5008, 5008, 5001], current: true });
  expect(fetchMock.mock.calls.some((c) => c[0] === '/lol-champ-select/v1/session/my-selection')).toBe(false);
  expect(root.querySelector('.rlc-re')!.getAttribute('data-tab')).toBe('editor');
});
