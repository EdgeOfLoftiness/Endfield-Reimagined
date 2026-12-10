import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Lcu } from '../../lcu';
import { fakeLcu, ready } from '../../test/fixtures';
import { actionLabel, championToBuy, Loot, lootGroup, lootName, lootStrings, rarityLabel, revealItems } from './Loot';
import { storeRequest } from '../../shell/nav';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const rail = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-lt-rail button')].find((b) => b.querySelector('span')!.textContent === text)!;
const names = () => [...root.querySelectorAll('.rlc-lt-tile')].map((c) => c.getAttribute('aria-label'));
const sections = () => [...root.querySelectorAll('.rlc-lt-section h3')].map((h) => h.textContent);
const tile = (name: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-lt-tile')].find((b) => b.getAttribute('aria-label') === name)!;

const item = (lootId: string, displayCategories: string, over: Record<string, unknown> = {}) => ({ lootId, lootName: lootId, displayCategories, type: displayCategories, localizedName: '', itemDesc: '', count: 1, rarity: 'DEFAULT', value: 0, tilePath: `/t/${lootId}.png`, splashPath: '', ...over });
const LOOT = [
  item('CHEST_generic', 'CHEST', { type: 'CHEST', localizedName: 'Hextech Chest', count: 2 }),
  item('MATERIAL_key', '', { type: 'MATERIAL', count: 3 }),
  item('CHAMPION_RENTAL_266', 'CHAMPION', { type: 'CHAMPION_RENTAL', itemDesc: 'Aatrox', isRental: true, value: 4800 }),
  item('CHAMPION_RENTAL_103', 'CHAMPION', { type: 'CHAMPION_RENTAL', itemDesc: 'Ahri', isRental: true, value: 9000 }),
  item('CHAMPION_SKIN_RENTAL_234010', 'SKIN', { type: 'SKIN_RENTAL', itemDesc: 'Viego Dissonance', rarity: 'EPIC', value: 1350 }),
  item('WARD_SKIN_RENTAL_1', 'WARDSKIN', { itemDesc: 'Poro Ward' }),
  item('CURRENCY_cosmetic', '', { type: 'CURRENCY', count: 754 }),
  item('CURRENCY_mythic', 'CHEST', { type: 'CURRENCY', localizedName: 'Mythic Essence', count: 102 }),
];

beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/lol-loot/v1/player-loot/CHEST_generic/context-menu') return new Response(JSON.stringify([{ name: 'CHEST_generic_OPEN', actionType: 'OPEN', recipeContextMenuAction: 'Open', enabled: true, requiredOthers: '' }, { name: 'CHEST_DISENCHANT', actionType: 'DISENCHANT', recipeContextMenuAction: 'Disenchant', enabled: false }]), { status: 200 });
    if (url === '/lol-loot/v1/recipes/initial-item/CHEST_generic') return new Response(JSON.stringify([{ recipeName: 'CHEST_generic_OPEN', type: 'OPEN', slots: [{ slotNumber: 0, quantity: 1, lootIds: ['CHEST_generic'] }, { slotNumber: 1, quantity: 1, lootIds: ['MATERIAL_key'] }] }]), { status: 200 });
    if (url.startsWith('/lol-loot/v1/recipes/CHEST_generic_OPEN/craft') && init?.method === 'POST') return new Response(JSON.stringify({ added: [{ playerLoot: { lootId: 'CHAMPION_SKIN_RENTAL_1', localizedName: '', itemDesc: 'Ahri skin', tilePath: '/t/x.png' }, deltaCount: 1 }], removed: [], redeemed: [] }), { status: 200 });
    return new Response('[]', { status: 200 });
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

function mount(loot = LOOT) {
  const lcu = fakeLcu();
  lcu.loot.value = ready(loot) as Lcu['loot']['value'];
  act(() => render(<Loot lcu={lcu} />, root));
  return lcu;
}

test('groups and names: never the technical id; currencies outside the grid', () => {
  expect(lootGroup(LOOT[0] as never)).toBe('chests');
  expect(lootGroup(LOOT[1] as never)).toBe('materials');
  expect(lootGroup(LOOT[2] as never)).toBe('champions');
  expect(lootGroup(LOOT[5] as never)).toBe('wards');
  expect(lootGroup({ displayCategories: 'ETERNALS' })).toBe('eternals');
  expect(lootGroup({ displayCategories: 'SUMMONERICON' })).toBe('icons');
  expect(lootName(LOOT[1] as never)).toBe('Hextech Key');
  expect(lootName(item('MATERIAL_new', '') as never)).toBe('Loot item');
  mount();
  expect(sections()).toEqual(['Chests 1', 'Materials 1', 'Champions 2', 'Skins 1', 'Wards 1']);
  expect(names()).toEqual(['Hextech Chest', 'Hextech Key', 'Aatrox', 'Ahri', 'Viego Dissonance', 'Poro Ward']);
  expect(root.textContent).not.toMatch(/CHAMPION_RENTAL|MATERIAL_key/);
});

test('rail filters with a count; search and sorting', () => {
  mount();
  expect(rail('Champions').querySelector('small')!.textContent).toBe('2');
  expect(rail('All').querySelector('small')!.textContent).toBe('6');
  act(() => rail('Champions').click());
  expect(names()).toEqual(['Aatrox', 'Ahri']);
  act(() => rail('All').click());
  const search = root.querySelector<HTMLInputElement>('.rlc-lt-search')!;
  act(() => {
    search.value = 'ah';
    search.dispatchEvent(new Event('input'));
  });
  expect(names()).toEqual(['Ahri']);
  act(() => {
    search.value = 'zzz';
    search.dispatchEvent(new Event('input'));
  });
  expect(root.querySelector('.rlc-lt-empty')!.textContent).toBe('No items found');
  act(() => {
    search.value = '';
    search.dispatchEvent(new Event('input'));
  });
  const sort = root.querySelector<HTMLSelectElement>('.rlc-lt-sort select')!;
  const pick = (v: string) =>
    act(() => {
      sort.value = v;
      sort.dispatchEvent(new Event('change'));
    });
  act(() => rail('Champions').click());
  pick('value');
  expect(names()).toEqual(['Ahri', 'Aatrox']);
  act(() => rail('All').click());
  pick('rarity');
  expect(sections()).toEqual(['Chests 1', 'Materials 1', 'Champions 2', 'Skins 1', 'Wards 1']);
  pick('name');
  expect(names().slice(2, 4)).toEqual(['Aatrox', 'Ahri']);
});

test('translated rarity (EPIC and kMythic); default has no label', () => {
  expect(rarityLabel('EPIC')).toBe('Epic');
  expect(rarityLabel('kMythic')).toBe('Mythic');
  expect(rarityLabel('LEGENDARY')).toBe('Legendary');
  expect(rarityLabel('DEFAULT')).toBeNull();
  mount();
  act(() => tile('Viego Dissonance').click());
  expect(root.querySelector('.rlc-lt-stage .rlc-lt-rarity')!.textContent).toBe('Epic');
});

test('stage shows the quantity and the LCU menu actions; disabled ones stay disabled', async () => {
  mount();
  await settle();
  await settle();
  expect(root.querySelector('.rlc-lt-stage h2')!.textContent).toBe('Hextech Chest');
  expect(root.querySelector('.rlc-lt-stage p')!.textContent).toContain('×2');
  const actions = [...root.querySelectorAll<HTMLButtonElement>('.rlc-lt-actions button')];
  expect(actions.map((b) => b.textContent)).toEqual(['Open', 'All ×2', 'Disenchant']);
  expect(actions[2]!.disabled).toBe(true);
});

test('action asks for confirmation, crafts through the recipe with the items involved and reveals what came out', async () => {
  mount();
  await settle();
  await settle();
  act(() => root.querySelector<HTMLButtonElement>('.rlc-lt-actions button')!.click());
  expect(root.querySelector('[role="dialog"]')!.textContent).toContain('Open: Hextech Chest?');
  expect(fetchMock.mock.calls.some((c) => String(c[0]).includes('/craft'))).toBe(false);
  act(() => root.querySelector<HTMLButtonElement>('[role="dialog"] button[data-variant="primary"]')!.click());
  await settle();
  await settle();
  const call = fetchMock.mock.calls.find((c) => String(c[0]).startsWith('/lol-loot/v1/recipes/CHEST_generic_OPEN/craft'))!;
  expect(call[0]).toBe('/lol-loot/v1/recipes/CHEST_generic_OPEN/craft?repeat=1');
  expect(JSON.parse(call[1].body)).toEqual(['CHEST_generic', 'MATERIAL_key']);
  const menu = fetchMock.mock.calls.find((c) => String(c[0]).endsWith('/CHEST_generic/context-menu'))!;
  expect(menu[1]?.method ?? 'GET').toBe('GET');
  expect(root.querySelector('.ef-case')!.getAttribute('data-phase')).toBe('open');
  expect(root.querySelector('.ef-cs-crate')!.getAttribute('src')).toBe('/t/CHEST_generic.png');
  expect(root.querySelector('.ef-cs-reveal')).toBeNull();
  act(() => root.querySelector<HTMLElement>('.ef-case')!.click());
  expect(root.querySelector('.ef-cs-reveal')!.textContent).toContain('Ahri skin');
});

test('cancelling the confirmation crafts nothing', async () => {
  mount();
  await settle();
  await settle();
  act(() => root.querySelector<HTMLButtonElement>('.rlc-lt-actions button')!.click());
  act(() => [...root.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find((b) => b.textContent === 'Cancel')!.click());
  await settle();
  expect(root.querySelector('[role="dialog"]')).toBeNull();
  expect(fetchMock.mock.calls.some((c) => String(c[0]).includes('/craft'))).toBe(false);
});

test('tray: Orange Essence, keys and chests', () => {
  mount();
  const tray = [...root.querySelectorAll('.rlc-lt-tray .rlc-lt-balance')].map((b) => b.textContent);
  expect(tray).toEqual(['754Orange Essence', '3Keys', '102Mythic Essence', '2Chests']);
  expect(root.querySelector<HTMLImageElement>('.rlc-lt-tray img')!.getAttribute('src')).toBe('/fe/lol-loot/assets/tray_icons/currency_cosmetic.png');
});

test('empty loot: an item without lootId is left out and the notice shows', () => {
  mount([item('', '', { count: 5 })]);
  expect(names()).toEqual([]);
  expect(root.querySelector('.rlc-lt-empty')!.textContent).toBe('Nothing here');
});

test('action label: LCU text when present; otherwise ours, with the essence gained or spent', () => {
  const m = (o: Record<string, unknown>) => ({ actionType: 'DISENCHANT', recipeContextMenuAction: '', essenceQuantity: 0, essenceType: '', ...o }) as never;
  expect(actionLabel(m({ actionType: 'OPEN', recipeContextMenuAction: 'Mystery Emote' }))).toBe('Open');
  expect(actionLabel(m({ actionType: 'NEW_ACTION', recipeContextMenuAction: 'Do something' }))).toBe('Do something');
  expect(actionLabel(m({ essenceQuantity: 104, essenceType: 'CURRENCY_cosmetic' }))).toBe('Disenchant (+104 OE)');
  expect(actionLabel(m({ actionType: 'UPGRADE', essenceQuantity: -220, essenceType: 'CURRENCY_cosmetic' }))).toBe('Unlock (−220 OE)');
  expect(actionLabel(m({ actionType: 'REROLL' }))).toBe('Reroll');
});

test('actions menu: one query per item (going back to the item uses the cache) and again when the loot changes', async () => {
  const lcu = mount();
  await settle();
  const menus = () => fetchMock.mock.calls.filter((c) => String(c[0]).endsWith('/context-menu')).map((c) => c[0]);
  act(() => tile('Hextech Key').click());
  await settle();
  act(() => tile('Hextech Chest').click());
  await settle();
  expect(menus()).toEqual(['/lol-loot/v1/player-loot/CHEST_generic/context-menu', '/lol-loot/v1/player-loot/MATERIAL_key/context-menu']);
  act(() => void (lcu.loot.value = ready([...LOOT, item('MATERIAL_key_fragment', '', { type: 'MATERIAL' })]) as Lcu['loot']['value']));
  await settle();
  expect(menus()).toHaveLength(3);
});

test('Loot tabs: Crafting, Sanctum and Mythic Shop', async () => {
  mount();
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('.rlc-lt-tabs button')];
  expect(tabs.map((b) => b.textContent)).toEqual(['Crafting', 'Sanctum', 'Mythic Shop']);
  act(() => tabs[1]!.click());
  await settle();
  expect(root.querySelector('.rlc-lt-craft')).toBeNull();
  expect(root.querySelector('.rlc-lt-sanctum')).not.toBeNull();
});

const VIEGO = 'CHAMPION_SKIN_RENTAL_234010';
const SHEN = 'CHAMPION_SKIN_RENTAL_98001';
function rerollFetch(craft: () => Promise<Response> = async () => new Response(JSON.stringify({ added: [{ playerLoot: { lootId: 'CHAMPION_SKIN_7', localizedName: '', itemDesc: 'New skin', tilePath: '/t/n.png' }, deltaCount: 1 }], removed: [], redeemed: [] }), { status: 200 })) {
  fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
    if (url === `/lol-loot/v1/player-loot/${VIEGO}/context-menu`) return new Response(JSON.stringify([{ name: 'SKIN_reroll', actionType: 'REROLL', recipeContextMenuAction: '', enabled: true, essenceQuantity: 0, essenceType: '', requiredOthers: '' }]), { status: 200 });
    if (url === `/lol-loot/v1/recipes/initial-item/${VIEGO}`) return new Response(JSON.stringify([{ recipeName: 'SKIN_reroll', type: 'REROLL', slots: [0, 1, 2].map((slotNumber) => ({ slotNumber, quantity: 1, lootIds: [VIEGO, SHEN] })) }]), { status: 200 });
    if (url.startsWith('/lol-loot/v1/recipes/SKIN_reroll/craft') && init?.method === 'POST') return craft();
    return new Response('[]', { status: 200 });
  });
}
const withShen = (count: number) => [...LOOT, item(SHEN, 'SKIN', { type: 'SKIN_RENTAL', itemDesc: 'Shen Yellow Jacket', rarity: 'DEFAULT', value: 520, count })];
const crafts = () => fetchMock.mock.calls.filter((c) => String(c[0]).includes('/craft'));
const dialogs = () => [...root.querySelectorAll<HTMLElement>('[role="dialog"]')];
const button = (scope: ParentNode, text: string) => [...scope.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === text)!;
async function openViego() {
  act(() => tile('Viego Dissonance').click());
  await settle();
  await settle();
  await settle();
}

test('reroll: picks 3 pieces (fill automatically), confirms and sends the 3 lootIds to SKIN_reroll', async () => {
  rerollFetch();
  mount(withShen(2));
  await openViego();
  const rr = button(root.querySelector('.rlc-lt-actions')!, 'Reroll');
  expect(rr.disabled).toBe(false);
  act(() => rr.click());
  const picker = root.querySelector('.rlc-lt-reroll')!;
  expect(picker.querySelector('.rlc-lt-slot-count')!.textContent).toBe('1 of 3');
  expect(button(picker, 'Reroll').disabled).toBe(true);
  act(() => button(picker, 'Fill automatically').click());
  expect(picker.querySelector('.rlc-lt-slot-count')!.textContent).toBe('3 of 3');
  act(() => button(picker, 'Reroll').click());
  expect(dialogs().at(-1)!.textContent).toContain('Reroll Viego Dissonance, Shen Yellow Jacket, Shen Yellow Jacket?');
  expect(crafts()).toHaveLength(0);
  act(() => dialogs().at(-1)!.querySelector<HTMLButtonElement>('button[data-variant="primary"]')!.click());
  await settle();
  await settle();
  expect(crafts()).toHaveLength(1);
  expect(crafts()[0]![0]).toBe('/lol-loot/v1/recipes/SKIN_reroll/craft?repeat=1');
  expect(JSON.parse(crafts()[0]![1].body)).toEqual([VIEGO, SHEN, SHEN]);
  expect(root.querySelector('.rlc-lt-reroll')).toBeNull();
  expect(root.querySelector('.ef-cs-name b')!.textContent).toBe('Skin reroll');
  expect(root.querySelectorAll('.ef-cs-shard')).toHaveLength(3);
  act(() => root.querySelector<HTMLElement>('.ef-case')!.click());
  expect(root.querySelector('.ef-cs-reveal')!.textContent).toContain('New skin');
});

test('reroll: manual pick respects the quantity; removing from the slot returns the piece', async () => {
  rerollFetch();
  mount(withShen(2));
  await openViego();
  act(() => button(root.querySelector('.rlc-lt-actions')!, 'Reroll').click());
  const picker = root.querySelector('.rlc-lt-reroll')!;
  const pool = (name: string) => [...picker.querySelectorAll<HTMLButtonElement>('.rlc-lt-reroll-pool .rlc-lt-tile')].find((b) => b.getAttribute('aria-label') === name)!;
  expect([...picker.querySelectorAll('.rlc-lt-reroll-pool .rlc-lt-tile')].map((b) => b.getAttribute('aria-label'))).toEqual(['Viego Dissonance', 'Shen Yellow Jacket']);
  expect(pool('Viego Dissonance').disabled).toBe(true);
  act(() => pool('Shen Yellow Jacket').click());
  act(() => pool('Shen Yellow Jacket').click());
  expect(pool('Shen Yellow Jacket').disabled).toBe(true);
  act(() => picker.querySelector<HTMLButtonElement>('.rlc-lt-slots button')!.click());
  expect(picker.querySelector('.rlc-lt-slot-count')!.textContent).toBe('2 of 3');
  expect(pool('Viego Dissonance').disabled).toBe(false);
  act(() => button(picker, 'Cancel').click());
  expect(root.querySelector('.rlc-lt-reroll')).toBeNull();
  expect(crafts()).toHaveLength(0);
});

test('reroll: with fewer than 3 accepted pieces the button stays off (the LCU menu says it can)', async () => {
  rerollFetch();
  mount(withShen(1));
  await openViego();
  const rr = button(root.querySelector('.rlc-lt-actions')!, 'Reroll');
  expect(rr.disabled).toBe(true);
  expect(root.querySelector('.rlc-lt-actions small')!.textContent).toBe('Rerolling needs 3 skin shards.');
});

test('reroll: no double submit while the craft is in progress', async () => {
  let release!: (r: Response) => void;
  rerollFetch(() => new Promise<Response>((r) => (release = r)));
  mount(withShen(2));
  await openViego();
  act(() => button(root.querySelector('.rlc-lt-actions')!, 'Reroll').click());
  act(() => button(root.querySelector('.rlc-lt-reroll')!, 'Fill automatically').click());
  act(() => button(root.querySelector('.rlc-lt-reroll')!, 'Reroll').click());
  act(() => dialogs().at(-1)!.querySelector<HTMLButtonElement>('button[data-variant="primary"]')!.click());
  await settle();
  expect(button(root.querySelector('.rlc-lt-actions')!, 'Reroll').disabled).toBe(true);
  expect(crafts()).toHaveLength(1);
  release(new Response('{"added":[],"removed":[],"redeemed":[]}', { status: 200 }));
  await settle();
});

test("chest without an LCU name uses the client's own text; the reveal adds up what came in and what was redeemed on the spot", () => {
  lootStrings.value = { loot_name_chest_128: 'Champion Capsule' };
  expect(lootName(item('CHEST_128', 'CHEST') as never)).toBe('Champion Capsule');
  lootStrings.value = {};
  const pl = (lootId: string, itemDesc: string, rarity = 'DEFAULT') => ({ lootId, itemDesc, localizedName: '', tilePath: `/t/${lootId}.png`, rarity });
  const r = { added: [{ deltaCount: 1, playerLoot: pl('CHAMPION_RENTAL_1', 'Annie') }, { deltaCount: 1, playerLoot: pl('CHAMPION_RENTAL_1', 'Annie') }], removed: [], redeemed: [{ deltaCount: 1, playerLoot: pl('EMOTE_9', 'Poro', 'MYTHIC') }] };
  expect(revealItems(r as never)).toEqual([
    { name: 'Annie', art: '/t/CHAMPION_RENTAL_1.png', count: 2, chase: false, rank: -1 },
    { name: 'Poro', art: '/t/EMOTE_9.png', count: 1, chase: true, rank: 2 },
  ]);
});

test("opening several at once uses the recipe's repeat", async () => {
  mount();
  await settle();
  await settle();
  act(() => [...root.querySelectorAll<HTMLButtonElement>('.rlc-lt-actions button')].find((b) => b.textContent === 'All ×2')!.click());
  expect(root.querySelector('[role="dialog"]')!.textContent).toContain('Open: Hextech Chest ×2?');
  act(() => root.querySelector<HTMLButtonElement>('[role="dialog"] button[data-variant="primary"]')!.click());
  await settle();
  expect(fetchMock.mock.calls.some((c) => c[0] === '/lol-loot/v1/recipes/CHEST_generic_OPEN/craft?repeat=2')).toBe(true);
  await settle();
  await settle();
});

test('after the craft it rereads the loot right away (the LCU sends no event for the list)', async () => {
  const lcu = mount();
  const refresh = vi.fn(async () => {});
  lcu.loot.refresh = refresh;
  await settle();
  await settle();
  act(() => root.querySelector<HTMLButtonElement>('.rlc-lt-actions button')!.click());
  act(() => root.querySelector<HTMLButtonElement>('[role="dialog"] button[data-variant="primary"]')!.click());
  await settle();
  await settle();
  expect(refresh).toHaveBeenCalled();
});

test('Disenchant many: starts with champion shards the account owns; confirms and sends one recipe per item with the copies', async () => {
  const dis = (over: Record<string, unknown>) => ({ disenchantLootName: 'CURRENCY_champion', disenchantRecipeName: 'CHAMPION_RENTAL_disenchant', disenchantValue: 100, itemStatus: 'OWNED', ...over });
  const lcu = mount([
    ...LOOT.filter((l) => !l.lootId.startsWith('CHAMPION')),
    item('CHAMPION_RENTAL_266', 'CHAMPION', { type: 'CHAMPION_RENTAL', itemDesc: 'Aatrox', count: 2, ...dis({}) }),
    item('CHAMPION_RENTAL_103', 'CHAMPION', { type: 'CHAMPION_RENTAL', itemDesc: 'Ahri', ...dis({ itemStatus: 'NONE', disenchantValue: 500 }) }),
    item('CHAMPION_SKIN_RENTAL_234010', 'SKIN', { type: 'SKIN_RENTAL', itemDesc: 'Viego Dissonance', ...dis({ disenchantLootName: 'CURRENCY_cosmetic', disenchantRecipeName: 'SKIN_RENTAL_disenchant', disenchantValue: 270, itemStatus: 'NONE' }) }),
  ]);
  const refreshed = vi.fn(async () => {});
  lcu.loot.refresh = refreshed;
  await settle();
  [...root.querySelectorAll<HTMLButtonElement>('.rlc-lt-tools button')].find((b) => b.textContent === 'Disenchant many')!.click();
  await settle();
  const dialog = root.querySelector('.rlc-lt-bulk')!;
  const pressed = () => [...dialog.querySelectorAll('.rlc-lt-tile[aria-pressed="true"]')].map((b) => b.getAttribute('aria-label'));
  expect(pressed()).toEqual(['Aatrox']);
  expect([...dialog.querySelectorAll('.rlc-lt-unowned')].length).toBe(2);
  expect(dialog.querySelector('.rlc-lt-slot-count')!.textContent).toBe('+200 BE');
  act(() => [...dialog.querySelectorAll<HTMLButtonElement>('.rlc-lt-tile')].find((b) => b.getAttribute('aria-label') === 'Viego Dissonance')!.click());
  expect(dialog.querySelector('.rlc-lt-slot-count')!.textContent).toBe('+200 BE · +270 OE');
  act(() => [...dialog.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === 'Disenchant ×3')!.click());
  expect(root.querySelector('.rlc-veil .rlc-veil p')!.textContent).toBe('Disenchant 3 items for +200 BE · +270 OE? This cannot be undone.');
  expect(fetchMock.mock.calls.some((c) => String(c[0]).includes('_disenchant/craft'))).toBe(false);
  act(() => root.querySelector<HTMLButtonElement>('.rlc-veil .rlc-veil [data-variant="primary"]')!.click());
  await settle();
  const crafts = fetchMock.mock.calls.filter((c) => String(c[0]).includes('/craft')).map((c) => [c[0], JSON.parse(String(c[1].body))]);
  expect(crafts).toEqual([
    ['/lol-loot/v1/recipes/CHAMPION_RENTAL_disenchant/craft?repeat=2', ['CHAMPION_RENTAL_266']],
    ['/lol-loot/v1/recipes/SKIN_RENTAL_disenchant/craft?repeat=1', ['CHAMPION_SKIN_RENTAL_234010']],
  ]);
  expect(root.querySelector('.rlc-lt-bulk')).toBeNull();
  expect(refreshed).toHaveBeenCalled();
});

test('Loot can open straight on the Sanctum tab', async () => {
  const lcu = fakeLcu();
  lcu.loot.value = ready(LOOT) as Lcu['loot']['value'];
  act(() => render(<Loot lcu={lcu} tab="sanctum" />, root));
  await settle();
  expect(root.querySelector('.rlc-lt-tabs button[aria-pressed="true"]')!.textContent).toBe('Sanctum');
  expect(root.querySelector('.rlc-lt-sanctum')).not.toBeNull();
  expect(root.querySelector('.rlc-lt-craft')).toBeNull();
});

function shardFetch() {
  fetchMock.mockImplementation(async (url: string) => {
    if (url === `/lol-loot/v1/player-loot/${VIEGO}/context-menu`)
      return new Response(
        JSON.stringify([
          { name: 'SKIN_RENTAL_upgrade', actionType: 'UPGRADE', recipeContextMenuAction: 'Unlock', enabled: true, essenceQuantity: -1050, essenceType: 'CURRENCY_cosmetic', requiredOthers: '' },
          { name: 'SKIN_RENTAL_disenchant', actionType: 'DISENCHANT', recipeContextMenuAction: 'Disenchant', enabled: true, essenceQuantity: 270, essenceType: 'CURRENCY_cosmetic', requiredOthers: '' },
          { name: 'SKIN_RENTAL_purchase_champion', actionType: 'purchase_champion', recipeContextMenuAction: 'Purchase Champion', enabled: true, essenceQuantity: 0, essenceType: '', requiredOthers: '' },
        ]),
        { status: 200 },
      );
    return new Response('[]', { status: 200 });
  });
}
const withOrange = (count: number) => LOOT.map((l) => (l.lootId === 'CURRENCY_cosmetic' ? { ...l, count } : l.lootId === VIEGO ? { ...l, parentStoreItemId: 234, storeItemId: 234010, parentItemStatus: 'NONE' } : l));

test('unlock: with less Orange Essence than it costs the button is off and says how much is missing', async () => {
  shardFetch();
  mount(withOrange(754));
  await openViego();
  const actions = root.querySelector('.rlc-lt-actions')!;
  const unlock = button(actions, 'Unlock (−1050 OE)');
  expect(unlock.disabled).toBe(true);
  expect(unlock.title).toBe('Not enough Orange Essence: you have 754, it costs 1,050.');
  expect(actions.querySelector('.rlc-lt-short')!.textContent).toBe('Not enough Orange Essence: you have 754, it costs 1,050.');
  expect(button(actions, 'Disenchant (+270 OE)').disabled).toBe(false);
  act(() => unlock.click());
  expect(dialogs()).toHaveLength(0);
});

test('unlock: with enough Orange Essence the button works as before', async () => {
  shardFetch();
  mount(withOrange(1050));
  await openViego();
  const actions = root.querySelector('.rlc-lt-actions')!;
  expect(button(actions, 'Unlock (−1050 OE)').disabled).toBe(false);
  expect(actions.querySelector('.rlc-lt-short')).toBeNull();
});

test('purchase champion: opens the store on the champion of the shard, never a craft', async () => {
  shardFetch();
  mount(withOrange(754));
  await openViego();
  const buy = button(root.querySelector('.rlc-lt-actions')!, 'Purchase champion');
  expect(buy.disabled).toBe(false);
  act(() => buy.click());
  expect(storeRequest.value).toBe(234);
  expect(dialogs()).toHaveLength(0);
  expect(crafts()).toHaveLength(0);
  storeRequest.value = null;
});

test('championToBuy: the parent store id, or the champion of the skin id', () => {
  expect(championToBuy({ parentStoreItemId: 234, storeItemId: 234010 })).toBe(234);
  expect(championToBuy({ parentStoreItemId: -1, storeItemId: 98001 })).toBe(98);
  expect(championToBuy({ parentStoreItemId: 0, storeItemId: 0 })).toBeNull();
});
