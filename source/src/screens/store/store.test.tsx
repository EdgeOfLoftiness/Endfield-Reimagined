import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { fakeLcu, ready } from '../../test/fixtures';
import { applyFilters, buildCatalog, discount, NO_FILTERS, type CatalogItem } from './data';
import { liftModal, openRiotPurchase, openRiotRpPurchase, setPawApi, setSharedComponentsApi } from './purchase';
import { Store, STORE_REFRESH_MS } from './Store';

let root: HTMLElement;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const flush = async () => {
  for (let i = 0; i < 4; i++) await settle();
};
const tabs = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-tabs-text button')].map((b) => b.textContent);
const tab = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-tabs-text button')].find((b) => b.textContent === text)!;
const check = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-sto-ck')].find((b) => b.textContent === text)!;
const grid = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-sto-grid .rlc-sto-tile')];
const names = () => grid().map((c) => c.getAttribute('aria-label'));

const rp = (cost: number) => [{ cost, currency: 'RP' }];
const champs: CatalogItem[] = [
  { itemId: 103, inventoryType: 'CHAMPION', name: 'Ahri', owned: true, prices: [{ cost: 3150, currency: 'IP' }, { cost: 790, currency: 'RP' }], releaseDate: 1300000000 },
  { itemId: 266, inventoryType: 'CHAMPION', name: 'Aatrox', owned: false, prices: rp(880), releaseDate: 1370000000 },
];
const skinItems: CatalogItem[] = [
  { itemId: 103015, inventoryType: 'CHAMPION_SKIN', name: 'Arcade Ahri', owned: false, prices: rp(1350), releaseDate: 1700000000 },
  { itemId: 103027, inventoryType: 'CHAMPION_SKIN', name: 'K/DA Ahri', owned: true, prices: rp(1350), releaseDate: 1600000000 },
  { itemId: 266001, inventoryType: 'CHAMPION_SKIN', name: 'Justicar Aatrox', owned: false, prices: rp(520), releaseDate: 1500000000 },
  { itemId: 103016, inventoryType: 'CHAMPION_SKIN', subInventoryType: 'RECOLOR', name: 'Arcade Ahri (Ruby)', owned: false, prices: rp(290), imagePath: '/c/103016.png', releaseDate: 1700000001 },
  { itemId: 103099, inventoryType: 'CHAMPION_SKIN', name: 'Ahri Not For Sale', owned: false, prices: [], releaseDate: 1800000000 },
];
const skinsJson = {
  '103000': { id: 103000, loadScreenPath: '/l/103000.jpg', splashPath: '/s/103000.jpg' },
  '103015': { id: 103015, rarity: 'kEpic', loadScreenPath: '/l/103015.jpg', splashPath: '/s/103015.jpg', description: 'Arcade.', chromas: [{ id: 103016 }] },
  '103027': { id: 103027, rarity: 'kLegendary', loadScreenPath: '/l/103027.jpg', splashPath: '/s/103027.jpg' },
  '266001': { id: 266001, rarity: 'kNoRarity', loadScreenPath: '/l/266001.jpg', splashPath: '/s/266001.jpg' },
  '238015': { id: 238015, name: 'Zed PsyOps', rarity: 'kEpic', splashPath: '/s/238015.jpg' },
};
const sales = [{ item: { inventoryType: 'CHAMPION_SKIN', itemId: 103015 }, sale: { endDate: '2026-10-26T17:00:00.000+00:00', prices: [{ cost: 675, currency: 'RP', discount: 0 }] } }];
const featured = {
  carousel: { banners: [{ id: 1, imgUrl: '//cdn/b1.jpg', items: [{ inventoryType: 'CHAMPION_SKIN', itemId: 103015 }] }, { id: 2, imgUrl: '//cdn/b2.jpg' }] },
  catalog: [{ itemId: 999, inventoryType: 'BUNDLES', subInventoryType: 'CHROMA_BUNDLE', name: 'Chroma Bundle', rp: 1000, fullPrice: 1450, iconUrl: 'https://cdn/999.png' }],
};
const offers = [
  { id: 'o1', skinId: 238015, skinName: ' PsyOps Zed', championId: 238, originalPrice: 1350, discountPrice: 540, owned: false, revealed: true, expirationDate: '2026-11-10T17:00:00.000+00:00' },
  { id: 'o2', skinId: 120004, skinName: 'Arcade Hecarim', championId: 120, originalPrice: 1350, discountPrice: 540, owned: false, revealed: false, expirationDate: '2026-11-10T17:00:00.000+00:00' },
];

let routes: Record<string, unknown>;
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  root.id = 'rlc-root';
  routes = {
    '/lol-catalog/v1/items/CHAMPION': champs,
    '/lol-catalog/v1/items/CHAMPION_SKIN': skinItems,
    '/lol-catalog/v1/items/SUMMONER_ICON': [{ itemId: 29, inventoryType: 'SUMMONER_ICON', name: 'Test Icon', prices: rp(250), imagePath: '/i/29.png' }],
    '/lol-game-data/assets/v1/skins.json': skinsJson,
    '/lol-store/v1/catalog/sales': sales,
    '/lol-store/v1/featured': featured,
    '/lol-yourshop/v1/status': { hubEnabled: true },
    '/lol-yourshop/v1/offers': offers,
  };
  vi.stubGlobal('fetch', vi.fn(async (url: string) => (url in routes ? new Response(JSON.stringify(routes[url]), { status: 200 }) : new Response(null, { status: 404 }))));
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
  setPawApi(null);
  setSharedComponentsApi(null);
});

async function mount(purchase = vi.fn((_item: unknown): 'dialog' | 'store' => 'dialog'), buyRp = vi.fn(async (): Promise<'dialog' | 'store'> => 'dialog')) {
  act(() => render(<Store lcu={fakeLcu()} purchase={purchase} buyRp={buyRp} />, root));
  await flush();
  return purchase;
}

test('discount: rounded whole %, 0 without a higher full price', () => {
  expect(discount(675, 1350)).toBe(50);
  expect(discount(540, 1820)).toBe(70);
  expect(discount(1350, 1350)).toBe(0);
  expect(discount(1350, null)).toBe(0);
  expect(discount(null, 1350)).toBe(0);
});

test('catalog: merges sale, rarity and art; chroma and item without a price', () => {
  const items = buildCatalog([champs, skinItems], skinsJson, sales);
  const arcade = items.find((i) => i.itemId === 103015)!;
  expect(arcade).toMatchObject({ kind: 'skin', rp: 675, rpFull: 1350, rarity: 'epic', portrait: '/l/103015.jpg', championId: 103, release: 1700000000000 });
  expect(items.find((i) => i.itemId === 103016)).toMatchObject({ kind: 'chroma', splash: '/s/103015.jpg', portrait: '/c/103016.png', contain: true });
  expect(items.find((i) => i.itemId === 103)).toMatchObject({ rp: 790, be: 3150, portrait: '/l/103000.jpg' });
  expect(items.some((i) => i.itemId === 103099)).toBe(false);
  const by = (f: Partial<typeof NO_FILTERS>) => applyFilters(items, { ...NO_FILTERS, kinds: ['skin'], ...f }, new Set([103]), new Map([[103, 'Ahri'], [266, 'Aatrox']])).map((i) => i.name);
  expect(by({})).toEqual(['Arcade Ahri', 'Justicar Aatrox']);
  expect(by({ showOwned: true, sort: 'priceAsc' })).toEqual(['Justicar Aatrox', 'Arcade Ahri', 'K/DA Ahri']);
  expect(by({ q: 'aatrox' })).toEqual(['Justicar Aatrox']);
  expect(by({ champOwned: true })).toEqual(['Arcade Ahri']);
});

test('tabs, wallet and Your Shop only when enabled', async () => {
  await mount();
  expect(tabs()).toEqual(['Featured', 'Champions', 'Skins', 'Accessories', 'Loot', 'Your Shop']);
  render(null, root);
  routes['/lol-yourshop/v1/status'] = { hubEnabled: false };
  await mount();
  expect(tabs()).not.toContain('Your Shop');
});

test("featured: banner with Riot's art and shelves for sales, new items and bundles", async () => {
  await mount();
  expect(root.querySelector<HTMLElement>('.rlc-sto-hero .rlc-xfade .rlc-xfade-layer')!.style.backgroundImage).toContain('https://cdn/b1.jpg');
  expect(root.querySelector('.rlc-sto-hero-cap h2')!.textContent).toBe('Arcade Ahri');
  expect(root.querySelector('.rlc-sto-hero-cap .rlc-sto-price')!.textContent).toBe('6751,350');
  const shelves = [...root.querySelectorAll('.rlc-sto-shelf')].map((s) => [s.querySelector('h3')!.textContent, [...s.querySelectorAll('.rlc-sto-tile')].map((t) => t.getAttribute('aria-label'))]);
  expect(shelves).toEqual([
    ['On sale', ['Arcade Ahri', 'Chroma Bundle']],
    ['New', ['Arcade Ahri', 'Justicar Aatrox', 'Aatrox']],
    ['Bundles', ['Chroma Bundle']],
  ]);
  const sale = root.querySelector('.rlc-sto-shelf .rlc-sto-tile')!;
  expect(sale.querySelector('.rlc-sto-off')!.textContent).toBe('-50%');
  expect(sale.querySelector('s')!.textContent).toBe('1,350');
  act(() => root.querySelector<HTMLButtonElement>('.rlc-sto-hero-go')!.click());
  expect(root.querySelector('.rlc-sto-drawer h2')!.textContent).toBe('Arcade Ahri');
});

test('featured: a collection banner shows the banner name (without the patch), the count and opens its items', async () => {
  const b = featured.carousel.banners[0]!;
  Object.assign(b, { title: '26.21 Arcade Returns', items: [{ inventoryType: 'CHAMPION_SKIN', itemId: 103027 }, { inventoryType: 'CHAMPION_SKIN', itemId: 103015 }] });
  try {
    await mount();
    expect(root.querySelector('.rlc-sto-hero-cap h2')!.textContent).toBe('Arcade Returns');
    expect(root.querySelector('.rlc-sto-hero-row')!.textContent).toBe('2 items · You own 1');
    act(() => root.querySelector<HTMLButtonElement>('.rlc-sto-hero-go')!.click());
    const shelf = root.querySelector('.rlc-sto-banner')!;
    expect(shelf.querySelector('h3')!.textContent).toBe('Arcade Returns');
    expect([...shelf.querySelectorAll('.rlc-sto-tile')].map((t) => t.getAttribute('aria-label'))).toEqual(['K/DA Ahri', 'Arcade Ahri']);
    expect(root.querySelector('.rlc-sto-drawer')).toBeNull();
    render(null, root);
    b.items = [{ inventoryType: 'CHAMPION_SKIN', itemId: 103027 }, { inventoryType: 'CHAMPION', itemId: 103 }];
    await mount();
    expect(root.querySelector('.rlc-sto-hero-row')!.textContent).toBe('You own all 2 items');
  } finally {
    delete (b as { title?: string }).title;
    b.items = [{ inventoryType: 'CHAMPION_SKIN', itemId: 103015 }];
  }
});

test('featured: a banner without items (Mythic Shop) shows its name and no button', async () => {
  const b = featured.carousel.banners[0]!;
  const items = b.items;
  Object.assign(b, { title: '26.21 Prestige Fred', items: undefined });
  try {
    await mount();
    expect(root.querySelector('.rlc-sto-hero-cap h2')!.textContent).toBe('Prestige Fred');
    expect(root.querySelector('.rlc-sto-hero-go')).toBeNull();
  } finally {
    delete (b as { title?: string }).title;
    b.items = items;
  }
});

test('skins: kind, rarity, price range, search, sorting and the Owned badge', async () => {
  await mount();
  act(() => tab('Skins').click());
  expect(names()).toEqual(['Arcade Ahri', 'Justicar Aatrox']);
  act(() => check('Show owned').click());
  expect(names()).toEqual(['Arcade Ahri', 'K/DA Ahri', 'Justicar Aatrox']);
  const owned = grid().find((c) => c.getAttribute('aria-label') === 'K/DA Ahri')!;
  expect(owned.querySelector('.rlc-sto-own')).toBeNull();
  expect(owned.querySelector('.rlc-sto-price')!.textContent).toBe('Owned');
  act(() => check('Chroma').click());
  expect(names()).toContain('Arcade Ahri (Ruby)');
  act(() => check('Chroma').click());
  act(() => check('Epic').click());
  expect(names()).toEqual(['Arcade Ahri']);
  act(() => check('Epic').click());
  act(() => check('Up to 520').click());
  expect(names()).toEqual(['Justicar Aatrox']);
  act(() => check('Up to 520').click());
  act(() => check('On sale only').click());
  expect(names()).toEqual(['Arcade Ahri']);
  act(() => check('On sale only').click());
  act(() => check('For owned champions').click());
  act(() => check('Show owned').click());
  expect(names()).toEqual(['Arcade Ahri']);
  act(() => check('For owned champions').click());
  act(() => check('Show owned').click());
  const sort = root.querySelector<HTMLButtonElement>('.rlc-sto-sort')!;
  expect(sort.getAttribute('aria-haspopup')).toBe('listbox');
  act(() => sort.click());
  const opts = [...root.querySelectorAll<HTMLButtonElement>('.rlc-sto-tools .rlc-pf-menu [role="option"]')];
  expect(opts.map((o) => o.textContent)).toEqual(['Newest', 'Lowest price', 'Highest price', 'Name']);
  act(() => opts[3]!.click());
  expect(root.querySelector('.rlc-sto-tools .rlc-pf-menu')).toBeNull();
  expect(sort.textContent).toBe('Name');
  expect(names()).toEqual(['Arcade Ahri', 'Justicar Aatrox', 'K/DA Ahri']);
  const search = root.querySelector<HTMLInputElement>('.rlc-sto-search')!;
  act(() => {
    search.value = 'kda';
    search.dispatchEvent(new Event('input'));
  });
  expect(names()).toEqual([]);
  act(() => {
    search.value = 'k/da';
    search.dispatchEvent(new Event('input'));
  });
  expect(names()).toEqual(['K/DA Ahri']);
});

test('champions show RP and Blue Essence; accessories bring icons', async () => {
  await mount();
  act(() => tab('Champions').click());
  expect(names()).toEqual(['Aatrox']);
  act(() => check('Show owned').click());
  expect(names()).toEqual(['Aatrox', 'Ahri']);
  act(() => tab('Accessories').click());
  expect(names()).toEqual(['Test Icon']);
});

test("drawer: Buy calls openRiotPurchase with the item; an owned item can't be bought", async () => {
  const purchase = await mount();
  act(() => tab('Skins').click());
  act(() => grid()[0]!.click());
  const drawer = root.querySelector('.rlc-sto-drawer')!;
  expect(drawer.querySelector('h2')!.textContent).toBe('Arcade Ahri');
  expect(drawer.querySelector('small')!.textContent).toBe('Skin · Epic · Ahri');
  expect(drawer.querySelector('.rlc-sto-desc')!.textContent).toBe('Arcade.');
  expect(root.querySelector<HTMLElement>('.rlc-sto-sp .rlc-xfade-layer')!.style.backgroundImage).toContain('/s/103015.jpg');
  act(() => root.querySelector<HTMLButtonElement>('.rlc-sto-cta')!.click());
  expect(purchase).toHaveBeenCalledWith(expect.objectContaining({ itemId: 103015, inventoryType: 'CHAMPION_SKIN' }), expect.any(Function));
  expect(root.querySelector('.rlc-sto-riot')).toBeNull();
  act(() => root.querySelector<HTMLButtonElement>('.rlc-sto-x')!.click());
  expect(root.querySelector('.rlc-sto-drawer')).toBeNull();
  act(() => check('Show owned').click());
  act(() => grid()[1]!.click());
  expect(root.querySelector('.rlc-sto-drawer .rlc-sto-big')!.textContent).toBe('You already own this');
  expect(root.querySelector<HTMLButtonElement>('.rlc-sto-cta')!.disabled).toBe(true);
});

test("drawer: Preview opens the skin full screen with Buy; a chroma shows the model over its parent's splash; an icon has no preview", async () => {
  routes['/lol-game-data/assets/v1/champions/103.json'] = { id: 103, name: 'Ahri', skins: [{ id: 103000, name: 'Ahri', isBase: true, splashPath: '/s/103000.jpg' }, { id: 103015, name: 'Arcade Ahri', splashPath: '/s/103015.jpg', chromaPath: '/c/103015.png', chromas: [{ id: 103016, name: 'Arcade Ahri (Ruby)', chromaPath: '/c/103016.png' }] }] };
  const purchase = await mount();
  act(() => tab('Skins').click());
  act(() => check('Chroma').click());
  act(() => grid().find((c) => c.getAttribute('aria-label') === 'Arcade Ahri (Ruby)')!.click());
  expect(root.querySelector('.rlc-sto-sp')!.getAttribute('data-contain')).toBeNull();
  expect(root.querySelector('.rlc-sto-sp .rlc-sto-model')!.getAttribute('src')).toBe('/c/103016.png');
  act(() => root.querySelector<HTMLButtonElement>('.rlc-sto-preview')!.click());
  await flush();
  expect(root.querySelector('.rlc-sto-drawer')).toBeNull();
  expect(root.querySelector('.rlc-pv-model img')!.getAttribute('src')).toBe('/c/103016.png');
  act(() => root.querySelector<HTMLButtonElement>('.rlc-pv-actions .rlc-sto-cta')!.click());
  expect(purchase).toHaveBeenCalledWith(expect.objectContaining({ itemId: 103016 }), expect.any(Function));
  expect(root.querySelector('.rlc-pv')).toBeNull();
  act(() => tab('Accessories').click());
  act(() => grid()[0]!.click());
  expect(root.querySelector('.rlc-sto-preview')).toBeNull();
});

test("without a Riot window, Buy and Gift show Riot's store page, and Back returns", async () => {
  await mount(vi.fn((): 'dialog' | 'store' => 'store'));
  act(() => tab('Skins').click());
  act(() => grid()[0]!.click());
  act(() => root.querySelector<HTMLButtonElement>('.rlc-sto-cta')!.click());
  expect(root.querySelector('.rlc-sto-riot')).not.toBeNull();
  act(() => root.querySelector<HTMLButtonElement>('.rlc-sto-back')!.click());
  expect(root.querySelector('.rlc-sto-riot')).toBeNull();
  act(() => grid()[0]!.click());
  act(() => root.querySelector<HTMLButtonElement>('.rlc-sto-gift')!.click());
  expect(root.querySelector('.rlc-sto-riot')).not.toBeNull();
});

test("Your Shop: a revealed offer with discount and expiry; a hidden one doesn't show the item", async () => {
  const purchase = await mount();
  act(() => tab('Your Shop').click());
  const cards = [...root.querySelectorAll('.rlc-sto-offer')];
  expect(cards[0]!.getAttribute('aria-label')).toBe('Zed PsyOps');
  expect(cards[0]!.querySelector('.rlc-sto-off')!.textContent).toBe('-60%');
  expect(cards[0]!.textContent).toContain('Expires on');
  expect(cards[1]!.textContent).toBe('Hidden offerClick to reveal');
  act(() => (cards[0] as HTMLButtonElement).click());
  act(() => root.querySelector<HTMLButtonElement>('.rlc-sto-cta')!.click());
  expect(purchase).toHaveBeenCalledWith(expect.objectContaining({ itemId: 238015, yourShop: true }), expect.any(Function));
});

test('Your Shop: clicking a hidden offer reveals it through the LCU and the store rereads; it shows the item only after the response', async () => {
  const fetchMock = fetch as unknown as ReturnType<typeof vi.fn>;
  await mount();
  act(() => tab('Your Shop').click());
  const revealUrl = '/lol-yourshop/v1/offers/o2/reveal';
  routes[revealUrl] = [];
  routes['/lol-yourshop/v1/offers'] = [offers[0], { ...offers[1], revealed: true }];
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-sto-offer')[1]!.click());
  await flush();
  expect(fetchMock.mock.calls.some((c) => c[0] === revealUrl && (c[1] as RequestInit | undefined)?.method === 'POST')).toBe(true);
  expect(root.querySelectorAll('.rlc-sto-offer')[1]!.getAttribute('data-hidden')).toBeNull();
  expect(root.querySelector('.rlc-sto-riot')).toBeNull();
});

test("openRiotPurchase: without the API it goes to the store; with the API it opens Riot's window (never buys)", () => {
  expect(openRiotPurchase({ itemId: 1, inventoryType: 'CHAMPION' })).toBe('store');
  const createPAWModal = vi.fn(() => true);
  setPawApi({ createPAWModal });
  expect(openRiotPurchase({ itemId: 103015, inventoryType: 'CHAMPION_SKIN' })).toBe('dialog');
  expect(createPAWModal).toHaveBeenCalledWith({ itemId: 103015, inventoryType: 'CHAMPION_SKIN' }, 'store', null, null, null, expect.any(Function));
  expect(openRiotPurchase({ itemId: 238015, inventoryType: 'CHAMPION_SKIN', yourShop: true })).toBe('store');
  createPAWModal.mockReturnValue(false);
  expect(openRiotPurchase({ itemId: 1, inventoryType: 'CHAMPION' })).toBe('store');
});

test("featured: item name on the cards, with the champion when the name doesn't carry it", async () => {
  routes['/lol-catalog/v1/items/CHAMPION_SKIN'] = [...skinItems, { itemId: 266002, inventoryType: 'CHAMPION_SKIN', name: 'Mecha', owned: false, prices: rp(1350), releaseDate: 1710000000 }];
  await mount();
  const fresh = [...root.querySelectorAll('.rlc-sto-shelf')][1]!;
  const tile = (n: string) => [...fresh.querySelectorAll('.rlc-sto-tile')].find((x) => x.getAttribute('aria-label') === n)!;
  expect(tile('Mecha').querySelector('.rlc-sto-info')!.textContent).toBe('AatroxMecha1,350');
  expect(tile('Arcade Ahri').querySelector('.rlc-sto-info small')).toBeNull();
  expect(tile('Arcade Ahri').querySelector('.rlc-sto-info b')!.textContent).toBe('Arcade Ahri');
});

test(`wallet: "+" next to RP opens Riot's RP purchase; without the window, it shows Riot's store`, async () => {
  const buyRp = vi.fn(async (): Promise<'dialog' | 'store'> => 'dialog');
  const lcu = fakeLcu();
  lcu.wallet.value = ready({ RP: 63, lol_blue_essence: 117739 });
  act(() => render(<Store lcu={lcu} purchase={vi.fn((): 'dialog' | 'store' => 'dialog')} buyRp={buyRp} />, root));
  await flush();
  const plus = () => root.querySelector<HTMLButtonElement>('.rlc-cur[data-cur="rp"] .rlc-cur-add')!;
  expect(plus().getAttribute('aria-label')).toBe('Buy RP');
  expect(root.querySelector('.rlc-cur[data-cur="be"] .rlc-cur-add')).toBeNull();
  act(() => plus().click());
  await flush();
  expect(buyRp).toHaveBeenCalledTimes(1);
  expect(root.querySelector('.rlc-sto-riot')).toBeNull();
  buyRp.mockResolvedValue('store');
  act(() => plus().click());
  await flush();
  expect(root.querySelector('.rlc-sto-riot')).not.toBeNull();
});

test('openRiotRpPurchase: without the API it goes to the store; with the API it asks Riot for RP_PURCHASE (only opens the payment window)', async () => {
  expect(await openRiotRpPurchase()).toBe('store');
  const openPayments = vi.fn(async () => undefined);
  setSharedComponentsApi({ getApi_Payments: () => ({ openPayments }) });
  expect(await openRiotRpPurchase()).toBe('dialog');
  expect(openPayments).toHaveBeenCalledWith(expect.objectContaining({ action: 'RP_PURCHASE' }));
  openPayments.mockRejectedValueOnce(new Error('x'));
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(await openRiotRpPurchase()).toBe('store');
});

test(`bought: when Riot's window closes the store rereads and the item becomes "You already own this"; skins.json is not downloaded again`, async () => {
  let done: (() => void) | undefined;
  const purchase = vi.fn((_item: unknown, cb?: () => void): 'dialog' | 'store' => ((done = cb), 'dialog'));
  await mount(purchase);
  act(() => tab('Skins').click());
  act(() => grid()[0]!.click());
  act(() => root.querySelector<HTMLButtonElement>('.rlc-sto-cta')!.click());
  expect(root.querySelector<HTMLButtonElement>('.rlc-sto-cta')!.disabled).toBe(false);
  routes['/lol-catalog/v1/items/CHAMPION_SKIN'] = skinItems.map((i) => (i.itemId === 103015 ? { ...i, owned: true } : i));
  act(() => done!());
  await flush();
  expect(root.querySelector('.rlc-sto-drawer .rlc-sto-big')!.textContent).toBe('You already own this');
  expect(root.querySelector<HTMLButtonElement>('.rlc-sto-cta')!.disabled).toBe(true);
  const fetches = (globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.filter((c) => c[0] === '/lol-game-data/assets/v1/skins.json');
  expect(fetches.length).toBeLessThanOrEqual(1);
});

test('bought outside the store (Riot client, loot): the inventory notice rereads what is owned', async () => {
  vi.useFakeTimers();
  try {
    const lcu = fakeLcu();
    let listener: ((uri: string) => void) | undefined;
    lcu.events = { onPrefix: (prefix: string, fn: (uri: string) => void) => (prefix === '/lol-inventory/' ? ((listener = fn), () => {}) : () => {}) } as never;
    act(() => render(<Store lcu={lcu} purchase={vi.fn((): 'dialog' | 'store' => 'dialog')} />, root));
    for (let i = 0; i < 6; i++) await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
    act(() => tab('Champions').click());
    expect(grid().find((g) => g.getAttribute('aria-label')?.startsWith('Aatrox'))!.querySelector('.rlc-sto-price')!.textContent).not.toBe('Owned');
    routes['/lol-catalog/v1/items/CHAMPION'] = champs.map((c) => ({ ...c, owned: true }));
    listener!('/lol-inventory/v1/notifications/CHAMPION');
    listener!('/lol-inventory/v2/inventory/CHAMPION');
    await act(async () => void (await vi.advanceTimersByTimeAsync(STORE_REFRESH_MS + 20)));
    for (let i = 0; i < 6; i++) await act(async () => void (await vi.advanceTimersByTimeAsync(0)));
    expect(names()).not.toContain('Aatrox');
    act(() => check('Show owned').click());
    expect(grid().find((g) => g.getAttribute('aria-label')?.startsWith('Aatrox'))!.querySelector('.rlc-sto-price')!.textContent).toBe('Owned');
  } finally {
    vi.useRealTimers();
  }
});

test("purchase window: the modal is raised; Riot's layer manager keeps the riotNotices (no inline style here)", async () => {
  vi.useFakeTimers();
  try {
    const layer = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'lol-uikit-layer-manager' }));
    const wrap = layer.appendChild(document.createElement('div'));
    const modal = wrap.appendChild(Object.assign(document.createElement('div'), { className: 'modal' }));
    modal.appendChild(Object.assign(document.createElement('div'), { className: 'rcp-fe-lol-paw' }));
    const restore = liftModal(document, '.rcp-fe-lol-paw');
    vi.advanceTimersByTime(150);
    expect(layer.getAttribute('style')).toBeNull();
    expect(modal.style.zIndex).toBe('2147483001');
    modal.remove();
    vi.advanceTimersByTime(150);
    expect(layer.getAttribute('style')).toBeNull();
    restore();
    layer.remove();
  } finally {
    vi.useRealTimers();
  }
});

test('opened for a champion (Purchase champion from loot): Champions tab with that champion in the drawer, ready to buy', async () => {
  const purchase = vi.fn((_item: unknown): 'dialog' | 'store' => 'dialog');
  act(() => render(<Store lcu={fakeLcu()} champion={266} purchase={purchase} />, root));
  await flush();
  expect(root.querySelector('.rlc-tabs-text button[aria-current="page"]')!.textContent).toBe('Champions');
  expect(root.querySelector('.rlc-sto-drawer h2')!.textContent).toBe('Aatrox');
  act(() => root.querySelector<HTMLButtonElement>('.rlc-sto-cta')!.click());
  expect(purchase).toHaveBeenCalledWith(expect.objectContaining({ itemId: 266, inventoryType: 'CHAMPION' }), expect.any(Function));
});
