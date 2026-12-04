import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { prefs } from '../../shell/prefs';
import type { Lcu } from '../../lcu';
import { fakeLcu, ready } from '../../test/fixtures';
import { artOf, changePrimary, changeSub, fromIds, fromPage, pickSecondary, plain, selectedIds, slotsOf, type Style } from './runeLogic';
import { Runes } from './Runes';

const style = (id: number, base: number, sub: number, allowed: number[]): Style => ({
  id,
  name: `Style ${id}`,
  iconPath: `/st/${id}.png`,
  allowedSubStyles: allowed,
  defaultSubStyle: sub,
  defaultPerks: [base + 1, base + 11, base + 21, base + 31, sub + 11, sub + 21, 5005, 5008, 5001],
  slots: [
    { type: 'kKeyStone', perks: [base + 1, base + 2] },
    { type: 'kMixedRegularSplashable', perks: [base + 11, base + 12] },
    { type: 'kMixedRegularSplashable', perks: [base + 21, base + 22] },
    { type: 'kMixedRegularSplashable', perks: [base + 31, base + 32] },
    { type: 'kStatMod', perks: [5008, 5005, 5007] },
    { type: 'kStatMod', perks: [5008, 5010, 5001] },
    { type: 'kStatMod', perks: [5011, 5013, 5001] },
  ],
});
const STYLES = [style(8000, 8000, 8200, [8200, 8300]), style(8200, 8200, 8000, [8000, 8300]), style(8300, 8300, 8000, [8000, 8200])];
const page = { id: 7, name: 'Middle', isEditable: true, isDeletable: true, current: true, primaryStyleId: 8000, subStyleId: 8200, selectedPerkIds: [8001, 8011, 8021, 8031, 8211, 8221, 5005, 5008, 5001] };

test('splits keystone, rows and shards by slot type', () => {
  const s = slotsOf(STYLES[0]!);
  expect(s.keystone).toEqual([8001, 8002]);
  expect(s.rows).toHaveLength(3);
  expect(s.shards).toEqual([[5008, 5005, 5007], [5008, 5010, 5001], [5011, 5013, 5001]]);
});

test('draft from a page and back to the 9 ids', () => {
  const d = fromPage(page as never, STYLES);
  expect(d).toMatchObject({ primary: 8000, sub: 8200, keystone: 8001, primaryPerks: [8011, 8021, 8031], secondary: [8211, 8221], shards: [5005, 5008, 5001] });
  expect(selectedIds(d)).toEqual(page.selectedPerkIds);
});

test('secondary: at most two, from different rows; same row swaps, a third row drops the oldest', () => {
  let d = fromPage(page as never, STYLES);
  d = pickSecondary(d, 8212, STYLES);
  expect(d.secondary).toEqual([8221, 8212]);
  d = pickSecondary(d, 8231, STYLES);
  expect(d.secondary).toEqual([8212, 8231]);
});

test('changing the primary style uses its defaults and, if the secondary ends up equal, swaps the secondary', () => {
  const d = changePrimary(fromPage(page as never, STYLES), 8200, STYLES);
  expect(d.primary).toBe(8200);
  expect(d.keystone).toBe(8201);
  expect(d.primaryPerks).toEqual([8211, 8221, 8231]);
  expect(d.sub).toBe(8000);
  expect(d.secondary).toEqual([]);
  const e = changeSub(d, 8300);
  expect(e.sub).toBe(8300);
  expect(e.secondary).toEqual([]);
});

test('draft from a recommendation and combination art, from most specific to generic', () => {
  const d = fromIds(8000, 8200, page.selectedPerkIds);
  expect(selectedIds(d)).toEqual(page.selectedPerkIds);
  const st = { ...STYLES[0]!, assetMap: { p8000_s0_k0: '/a/base.jpg', p8000_s8200_k8001: '/a/exact.jpg' } };
  expect(artOf(st, d)).toBe('/a/exact.jpg');
  expect(artOf(st, { ...d, keystone: 8002 })).toBe('/a/base.jpg');
  expect(plain('<b>Attack</b><br>gives  speed')).toBe('Attack gives speed');
});

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
let canAdd = true;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const btn = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === text || b.getAttribute('aria-label') === text);
const rune = (id: number) => root.querySelector<HTMLButtonElement>(`.rlc-re-rune[data-id="${id}"]`)!;
const call = (url: string, method: string) => fetchMock.mock.calls.find((c) => c[0] === url && c[1]?.method === method);
const PERKS = [
  { id: 8001, name: 'Fleet Footwork', shortDesc: 'Attack speed', longDesc: '<b>Attack</b> gives speed', iconPath: '/p/8001.png' },
  { id: 8011, name: 'Triumph', shortDesc: 'Heals on takedown', longDesc: 'Takedowns restore health', iconPath: '/p/8011.png' },
];
beforeEach(() => {
  setLocale('en_US');
  prefs.value = { ...prefs.value, runeView: 'quick' };
  canAdd = true;
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/lol-perks/v1/styles') return new Response(JSON.stringify(STYLES), { status: 200 });
    if (url === '/lol-perks/v1/perks') return new Response(JSON.stringify(PERKS), { status: 200 });
    if (url === '/lol-perks/v1/inventory') return new Response(JSON.stringify({ canAddCustomPage: canAdd, ownedPageCount: 2 }), { status: 200 });
    if (url === '/lol-perks/v1/pages' && init?.method === 'POST') return new Response(JSON.stringify({ id: 9 }), { status: 200 });
    return new Response('{}', { status: 200 });
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

async function mount() {
  const lcu = fakeLcu();
  lcu.perkPages.value = ready([
    { ...page, pageKeystone: { iconPath: '/p/8001.png' }, secondaryStyleIconPath: '/st/8200.png' },
    { ...page, id: 8, name: 'Jungle', current: false },
  ]) as Lcu['perkPages']['value'];
  act(() => render(<Runes lcu={lcu} />, root));
  await settle();
  return lcu;
}
async function openEditor() {
  await mount();
  act(() => btn('Middle')!.click());
  await settle();
  await settle();
}

test('collection: pages as cards with keystone and secondary, plus Create new; clicking opens the editor', async () => {
  await mount();
  expect([...root.querySelectorAll('.rlc-rp-name')].map((p) => p.textContent)).toEqual(['Middle', 'Jungle', 'Create new']);
  expect(root.querySelector('.rlc-rp-card img.rlc-rp-key')!.getAttribute('src')).toBe('/p/8001.png');
  expect(root.querySelector('.rlc-re')).toBeNull();
  act(() => btn('Middle')!.click());
  await settle();
  expect(root.querySelector('.rlc-re[data-mode="full"]')).not.toBeNull();
  act(() => btn('Close')!.click());
  expect(root.querySelector('.rlc-re')).toBeNull();
});

test("collection: Create new sends the page with the first tree's defaults and opens the editor on it", async () => {
  await mount();
  act(() => root.querySelector<HTMLButtonElement>('.rlc-rp-card[data-kind="new"]')!.click());
  await settle();
  await settle();
  expect(JSON.parse(call('/lol-perks/v1/pages', 'POST')![1].body)).toEqual({ name: 'New page', primaryStyleId: 8000, subStyleId: 8200, selectedPerkIds: STYLES[0]!.defaultPerks, current: true });
  expect(root.querySelector('.rlc-re')).not.toBeNull();
});

test('editor: keystones and 3 rows in the primary, 3 rows and 3 shards in the secondary; the primary offers every tree in a fixed order and the secondary every other one', async () => {
  await openEditor();
  const [pri, sec] = root.querySelectorAll('.rlc-re-col');
  expect(pri!.querySelectorAll('.rlc-re-slot')).toHaveLength(4);
  expect(sec!.querySelectorAll('.rlc-re-slot')).toHaveLength(6);
  expect(pri!.textContent).toContain('Keystones');
  expect(rune(8001).getAttribute('aria-pressed')).toBe('true');
  expect(root.querySelector<HTMLInputElement>('.rlc-re-name-input')!.value).toBe('Middle');
  const picks = (col: Element) => [...col.querySelectorAll<HTMLButtonElement>('.rlc-re-tree-pick')].map((b) => [b.getAttribute('aria-label'), b.getAttribute('aria-pressed'), b.disabled].join(':'));
  expect(picks(pri!)).toEqual(['Style 8000:true:false', 'Style 8200:false:false', 'Style 8300:false:false']);
  expect(picks(sec!)).toEqual(['Style 8200:true:false', 'Style 8300:false:false']);
  act(() => btn('Style 8300')!.click());
  expect(picks(pri!)).toEqual(['Style 8000:false:false', 'Style 8200:false:false', 'Style 8300:true:false']);
  expect(picks(root.querySelectorAll('.rlc-re-col')[1]!)).toEqual(['Style 8000:false:false', 'Style 8200:true:false']);
});

test('editor: secondary swaps within the same row and keeps only the 2 most recent; a shard swaps only within its row', async () => {
  await openEditor();
  act(() => rune(8222).click());
  expect(rune(8221).getAttribute('aria-pressed')).toBe('false');
  expect(rune(8222).getAttribute('aria-pressed')).toBe('true');
  expect(rune(8211).getAttribute('aria-pressed')).toBe('true');
  act(() => rune(8231).click());
  expect(rune(8211).getAttribute('aria-pressed')).toBe('false');
  const shards = root.querySelectorAll('.rlc-re-slot[data-kind="shard"]');
  act(() => shards[1]!.querySelector<HTMLButtonElement>('[data-id="5010"]')!.click());
  expect(shards[0]!.querySelector('[data-id="5005"]')!.getAttribute('aria-pressed')).toBe('true');
  expect(shards[1]!.querySelector('[data-id="5008"]')!.getAttribute('aria-pressed')).toBe('false');
  expect(shards[1]!.querySelector('[data-id="5010"]')!.getAttribute('aria-pressed')).toBe('true');
  act(() => btn('Save')!.click());
  expect(JSON.parse(call('/lol-perks/v1/pages/7', 'PUT')![1].body).selectedPerkIds).toEqual([8001, 8011, 8021, 8031, 8222, 8231, 5005, 5010, 5001]);
});

test('editor: Quick shows every rune as an icon and the hovered one in a floating card that moves nothing', async () => {
  await openEditor();
  expect(root.querySelector('.rlc-re-line')).toBeNull();
  const board = root.querySelector('.rlc-re-board')!;
  const text = board.textContent;
  act(() => void rune(8011).dispatchEvent(new MouseEvent('mouseenter')));
  expect(root.querySelector('.rlc-re-tip')!.textContent).toBe('TriumphTakedowns restore health');
  expect(root.querySelector('.rlc-re-tip')!.parentElement).toBe(root.querySelector('.rlc-re'));
  act(() => void rune(8011).dispatchEvent(new MouseEvent('mouseleave')));
  expect(root.querySelector('.rlc-re-tip')).toBeNull();
  for (const id of [8002, 8012, 8022, 8032, 8222, 8231, 5007, 5010, 5013]) act(() => rune(id).click());
  expect(board.textContent).toBe(text);
});

test('editor: Detail lists the page with descriptions; a click turns that line into its options in place, a pick closes it; it is remembered', async () => {
  await openEditor();
  act(() => btn('Detail')!.click());
  expect(prefs.value.runeView).toBe('detail');
  const lines = () => [...root.querySelectorAll<HTMLElement>('.rlc-re-line')];
  expect(lines().map((l) => l.dataset.kind)).toEqual(['tree', 'key', 'minor', 'minor', 'minor', 'tree', 'minor', 'minor', 'shard', 'shard', 'shard']);
  expect(lines()[0]!.textContent).toContain('Style 8000');
  expect(lines()[1]!.textContent).toBe('Fleet FootworkAttack speed');
  expect(lines()[2]!.textContent).toBe('TriumphHeals on takedown');
  expect(root.querySelector('.rlc-re-rune')).toBeNull();
  act(() => lines()[2]!.querySelector<HTMLButtonElement>('.rlc-re-line-text')!.click());
  expect(lines()[2]!.hasAttribute('data-open')).toBe(true);
  expect([...lines()[2]!.querySelectorAll('.rlc-re-rune')].map((b) => [b.getAttribute('data-id'), b.getAttribute('aria-pressed')].join(':'))).toEqual(['8011:true', '8012:false']);
  expect(lines()[3]!.querySelector('.rlc-re-rune')).toBeNull();
  act(() => rune(8012).click());
  expect(lines()[2]!.hasAttribute('data-open')).toBe(false);
  act(() => lines()[6]!.querySelector<HTMLButtonElement>('.rlc-re-line-icon')!.click());
  expect([...lines()[6]!.querySelectorAll('.rlc-re-rune')].map((b) => b.getAttribute('data-id'))).toEqual(['8211', '8212', '8231', '8232']);
  act(() => rune(8232).click());
  act(() => btn('Save')!.click());
  expect(JSON.parse(call('/lol-perks/v1/pages/7', 'PUT')![1].body).selectedPerkIds).toEqual([8001, 8012, 8021, 8031, 8221, 8232, 5005, 5008, 5001]);
  act(() => btn('Quick')!.click());
  expect(prefs.value.runeView).toBe('quick');
  expect(root.querySelector('.rlc-re-line')).toBeNull();
});

test('editor: Save, New and Delete send the right bodies', async () => {
  await openEditor();
  act(() => rune(8002).click());
  act(() => btn('Save')!.click());
  expect(JSON.parse(call('/lol-perks/v1/pages/7', 'PUT')![1].body)).toMatchObject({ id: 7, name: 'Middle', primaryStyleId: 8000, subStyleId: 8200, selectedPerkIds: [8002, 8011, 8021, 8031, 8211, 8221, 5005, 5008, 5001] });
  await settle();
  act(() => btn('＋ New')!.click());
  expect(JSON.parse(call('/lol-perks/v1/pages', 'POST')![1].body)).toEqual({ name: 'New page', primaryStyleId: 8000, subStyleId: 8200, selectedPerkIds: [8002, 8011, 8021, 8031, 8211, 8221, 5005, 5008, 5001], current: true });
  await settle();
  act(() => btn('Delete')!.click());
  act(() => root.querySelector<HTMLButtonElement>('.rlc-dialog button[data-variant="primary"]')!.click());
  expect(call('/lol-perks/v1/pages/7', 'DELETE')).toBeTruthy();
});

test('editor: New disables at the page limit', async () => {
  canAdd = false;
  await openEditor();
  expect(btn('＋ New')!.disabled).toBe(true);
});

test('editor: the ▾ list switches page and makes it the current one', async () => {
  await openEditor();
  act(() => btn('Rune pages')!.click());
  const items = [...root.querySelectorAll<HTMLButtonElement>('.rlc-re-list-item')];
  expect(items.map((i) => i.textContent)).toEqual(['Middle', 'Jungle']);
  act(() => items[1]!.click());
  expect(call('/lol-perks/v1/currentpage', 'PUT')![1].body).toBe('8');
  await settle();
  expect(root.querySelector<HTMLInputElement>('.rlc-re-name-input')!.value).toBe('Jungle');
});
