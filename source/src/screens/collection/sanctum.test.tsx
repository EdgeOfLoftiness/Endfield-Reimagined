import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { MythicShop, mythicTiles, type MarketStore } from './MythicShop';
import { Sanctum, timeLeft } from './Sanctum';

let root: HTMLElement;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const DAY = 86_400_000;
const loader = (data: Record<string, unknown>) => async <T,>(url: string) => {
  const key = Object.keys(data).find((k) => url.startsWith(k));
  return (key ? data[key] : null) as T | null;
};

beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

const banner = (id: string, skinId: number, over: Record<string, unknown> = {}) => ({
  id,
  bannerBackgroundTexture: `/art/${id}.jpg`,
  bannerSkin: { id: skinId, name: `DariusSkin${skinId}`, rarity: 'kMythic' },
  chasePityThreshold: 40,
  pityCounter: { active: true, amount: 12 },
  startDate: Math.floor((Date.now() - DAY) / 1000),
  endDate: Math.floor((Date.now() + 3 * DAY + 3_700_000) / 1000),
  ...over,
});
const skinDetail = (itemId: number, name: string) => ({ assets: { splashPath: `/s/${itemId}.jpg` }, item: { itemId, inventoryType: 'CHAMPION_SKIN', name } });

test('time left in days, hours or minutes', () => {
  expect(timeLeft(1000 + 3 * DAY + 3_700_000, 1000)).toBe('3 d 1 h');
  expect(timeLeft(1000 + 5_400_000, 1000)).toBe('1 h 30 min');
  expect(timeLeft(1000 + 600_000, 1000)).toBe('10 min');
  expect(timeLeft(0, 1000)).toBeNull();
});

test('Sanctum: chosen banner with catalog name, deadline, guarantee and balances; no technical name', async () => {
  const load = loader({
    '/lol-sanctum/v1/banners/selected/id': 'b2',
    '/lol-sanctum/v1/banners': [banner('b1', 122064), banner('b2', 86044, { pityCounter: { active: true, amount: 39 } })],
    '/lol-inventory/v1/wallet/0': { lol_mythic_essence: 102, lol_blessing_token: 7 },
    '/lol-catalog/v1/items-list-details': [skinDetail(122064, 'God-King Darius'), skinDetail(86044, 'Mythic Garen')],
  });
  act(() => render(<Sanctum load={load} />, root));
  await settle();
  await settle();
  expect(root.querySelector('.rlc-lt-hero h2')!.textContent).toBe('Mythic Garen');
  expect(root.querySelector('.rlc-lt-timer')!.textContent).toMatch(/^Ends in 3 d [01] h$/);
  expect(root.querySelector('.rlc-lt-pity')!.textContent).toBe('Mythic guaranteed on the next roll');
  expect(root.querySelector('.rlc-lt-wallet')!.textContent).toContain('102Mythic Essence');
  expect(root.querySelector('.rlc-lt-wallet')!.textContent).toContain('7Ancient Sparks');
  act(() => root.querySelector<HTMLButtonElement>('.rlc-lt-banners button[aria-label="God-King Darius"]')!.click());
  expect(root.querySelector('.rlc-lt-pity')!.textContent).toBe('Mythic guaranteed in 28 rolls');
  expect(root.textContent).not.toMatch(/DariusSkin|kMythic/);
});

test('Sanctum: an animated banner (.webm) plays as a looping muted video over its still splash; its thumbnail uses the splash', async () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
  const load = loader({
    '/lol-sanctum/v1/banners/selected/id': 'sona',
    '/lol-sanctum/v1/banners': [banner('akali', 84102), banner('sona', 37077, { bannerBackgroundTexture: '/Sona_Skin77_sanctum.webm' })],
    '/lol-inventory/v1/wallet/0': {},
    '/lol-catalog/v1/items-list-details': [skinDetail(84102, 'Akali'), skinDetail(37077, 'Sona')],
  });
  act(() => render(<Sanctum load={load} />, root));
  await settle();
  await settle();
  const hero = root.querySelector<HTMLElement>('.rlc-lt-hero')!;
  expect(hero.style.backgroundImage).toBe('url("/s/37077.jpg")');
  const video = hero.querySelector<HTMLVideoElement>(':scope > video.rlc-lt-hero-video')!;
  expect(video.getAttribute('src')).toBe('/Sona_Skin77_sanctum.webm');
  expect(video.getAttribute('poster')).toBe('/s/37077.jpg');
  expect([video.muted, video.loop, video.autoplay]).toEqual([true, true, true]);
  expect(play).toHaveBeenCalled();
  const thumbs = [...root.querySelectorAll<HTMLButtonElement>('.rlc-lt-banners button')].map((b) => b.style.backgroundImage);
  expect(thumbs).toEqual(['url("/art/akali.jpg")', 'url("/s/37077.jpg")']);
  act(() => root.querySelector<HTMLButtonElement>('.rlc-lt-banners button[aria-label="Akali"]')!.click());
  expect(root.querySelector('.rlc-lt-hero video')).toBeNull();
  expect(root.querySelector<HTMLElement>('.rlc-lt-hero')!.style.backgroundImage).toBe('url("/art/akali.jpg")');
  play.mockRestore();
});

test('empty Sanctum: no active banners (or an LCU failure) shows the notice', async () => {
  act(() => render(<Sanctum load={loader({ '/lol-sanctum/v1/banners': [banner('old', 1, { endDate: 100 })] })} />, root));
  await settle();
  expect(root.textContent).toContain('No active Sanctum right now.');
  render(null, root);
  act(() => render(<Sanctum load={loader({})} />, root));
  await settle();
  expect(root.textContent).toContain('No active Sanctum right now.');
});

const entry = (id: string, instance: string, price: number, owned = 0) => ({
  id,
  purchaseUnits: [{ fulfillment: { itemId: instance, name: `EN ${instance}`, ownedQuantity: owned, maxQuantity: 1 }, paymentOptions: [{ key: '0-lol_mythic_essence', payments: [{ name: 'lol_mythic_essence', finalDelta: price }] }] }],
});
const iso = (ms: number) => new Date(ms).toISOString();
const STORES: MarketStore[] = [
  { id: 's1', name: 'MYTHIC_SHOPPE_FEATURED_X', startTime: iso(Date.now() - DAY), endTime: iso(Date.now() + 10 * DAY), displayMetadata: {}, catalogEntries: [entry('e1', 'i-skin', 150), entry('e2', 'i-icon', 5, 1)] },
  { id: 's2', name: 'MYTHIC_SHOPPE_DAILY_ROTATION_V4', startTime: iso(Date.now() - DAY), endTime: iso(Date.now() + 2 * 3_600_000), displayMetadata: { shoppefront: { id: 'MYTHIC_SHOP', categories: ['DAILY'] } }, catalogEntries: [entry('e3', 'i-ward', 10)] },
  { id: 's3', name: 'MYTHIC_SHOPPE_WEEKLY_ROTATION_V5', startTime: iso(Date.now() - 9 * DAY), endTime: iso(Date.now() - DAY), displayMetadata: { shoppefront: { id: 'MYTHIC_SHOP', categories: ['WEEKLY'] } }, catalogEntries: [entry('e4', 'i-old', 10)] },
  { id: 's4', name: 'CLASSIC_PASS_2_TIER_1', catalogEntries: [entry('e5', 'i-pass', 1)] },
];

test('Mythic Shop: only active mythic storefronts, by rotation, priced in Mythic Essence', () => {
  const tiles = mythicTiles(STORES);
  expect(tiles.map((x) => [x.rotation, x.instanceId, x.price, x.owned])).toEqual([
    ['FEATURED', 'i-skin', 150, false],
    ['FEATURED', 'i-icon', 5, true],
    ['DAILY', 'i-ward', 10, false],
  ]);
});

test('Mythic Shop: tabs, catalog name and art, deadline, price and owned', async () => {
  const load = loader({
    '/lol-shoppefront/v1/stores/MYTHIC_SHOP': STORES,
    '/lol-inventory/v1/wallet/0': { lol_mythic_essence: 102 },
    '/lol-store/v1/itemKeysFromInstanceIds': { 'i-skin': { inventoryType: 'CHAMPION_SKIN', itemId: 235009 }, 'i-icon': { inventoryType: 'SUMMONER_ICON', itemId: 3351 }, 'i-ward': { inventoryType: 'WARD_SKIN', itemId: 9 } },
    '/lol-catalog/v1/items-list-details': [
      { assets: { tilePath: '/t/senna.jpg' }, item: { itemId: 235009, inventoryType: 'CHAMPION_SKIN', itemInstanceId: 'i-skin', name: 'Prestige True Damage Senna' } },
      { assets: { iconPath: '/i/3351.jpg' }, item: { itemId: 3351, inventoryType: 'SUMMONER_ICON', itemInstanceId: 'i-icon', name: 'Golden Sona Icon' } },
    ],
  });
  act(() => render(<MythicShop load={load} />, root));
  for (let i = 0; i < 4; i++) await settle();
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('.rlc-lt-subtabs button')];
  expect(tabs.map((b) => b.textContent)).toEqual(['Featured 2', 'Biweekly 0', 'Weekly 0', 'Daily 1']);
  const offers = [...root.querySelectorAll('.rlc-lt-offer')];
  expect(offers.map((o) => o.querySelector('b')!.textContent)).toEqual(['Prestige True Damage Senna', 'Golden Sona Icon']);
  expect(offers[0]!.querySelector('.rlc-lt-price')!.textContent).toBe('150 ME');
  expect(offers[1]!.querySelector('.rlc-lt-price')!.textContent).toBe('Owned');
  expect(offers[0]!.querySelector('small')!.textContent).toMatch(/^Ends in \d+ d/);
  expect((offers[1]!.querySelector('.rlc-lt-offer-art') as HTMLElement).style.backgroundImage).toContain('/i/3351.jpg');
  expect(root.querySelector('.rlc-lt-wallet')!.textContent).toContain('102');
  const buy = offers[0]!.querySelector<HTMLButtonElement>('.rlc-lt-buy')!;
  expect([buy.textContent, buy.disabled]).toEqual(['Not enough essence', true]);
  expect(offers[1]!.querySelector('.rlc-lt-buy')).toBeNull();
  act(() => tabs[2]!.click());
  expect(root.querySelector('.rlc-lt-empty')!.textContent).toBe('Nothing in this rotation right now.');
});

test('Mythic Shop with the LCU down: empty state, no error', async () => {
  act(() => render(<MythicShop load={loader({})} />, root));
  await settle();
  expect(root.querySelector('.rlc-lt-empty')!.textContent).toBe('Nothing in this rotation right now.');
});

const ME = '8ce03930-7079-5e3f-a49b-d4721b00dbb3';
const ODDS = {
  bannerId: 'b1',
  nodeIdToDropDetailsMap: {
    n1: { nodeId: 'n1', itemInstanceId: 'inst-skin', quantity: 1, type: 'ENTITLEMENT', isChaseItem: true },
    n2: { nodeId: 'n2', itemInstanceId: ME, quantity: 130, type: 'CURRENCY' },
  },
};
function rollSetup({ sparks = 12, status = 'Success', post }: { sparks?: number; status?: string; post?: () => Promise<Response> } = {}) {
  const load = loader({
    '/lol-sanctum/v1/banners/b1/odds': ODDS,
    '/lol-sanctum/v1/purchases/p1': { id: 'p1', status, rollResultNodeIds: ['n1', 'n2'] },
    '/lol-sanctum/v1/banners/selected/id': 'b1',
    '/lol-sanctum/v1/banners': [banner('b1', 122064)],
    '/lol-inventory/v1/wallet/0': { lol_mythic_essence: 102, lol_blessing_token: sparks },
    '/lol-store/v1/itemKeysFromInstanceIds': { 'inst-skin': { inventoryType: 'CHAMPION_SKIN', itemId: 122064 } },
    '/lol-catalog/v1/items-list-details': [skinDetail(122064, 'God-King Darius')],
  });
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => (init?.method === 'POST' && url === '/lol-sanctum/v1/purchase/roll' ? (post ? post() : new Response('"p1"', { status: 200 })) : new Response('null', { status: 404 })));
  vi.stubGlobal('fetch', fetchMock);
  return { load, posts: () => fetchMock.mock.calls.filter((c) => c[1]?.method === 'POST') };
}
const rollButton = (n: number) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-lt-roll')][n === 1 ? 0 : 1]!;
const lastDialog = () => [...root.querySelectorAll<HTMLElement>('[role="dialog"]')].at(-1)!;
async function mountSanctum(load: ReturnType<typeof loader>) {
  act(() => render(<Sanctum load={load} />, root));
  for (let i = 0; i < 4; i++) await settle();
}

test('roll x10: buttons with cost, confirmation with cost and balance, purchase POST and result reveal', async () => {
  const { load, posts } = rollSetup();
  await mountSanctum(load);
  expect(rollButton(1).textContent).toBe('Roll ×11 Ancient Spark');
  expect(rollButton(10).textContent).toBe('Roll ×1010 Ancient Sparks');
  act(() => rollButton(10).click());
  expect(lastDialog().textContent).toContain('Roll ×10 on God-King Darius? Costs 10 Ancient Sparks. Your balance goes from 12 to 2.');
  expect(posts()).toHaveLength(0);
  act(() => lastDialog().querySelector<HTMLButtonElement>('button[data-variant="primary"]')!.click());
  for (let i = 0; i < 6; i++) await settle();
  expect(posts()).toHaveLength(1);
  expect(posts()[0]![0]).toBe('/lol-sanctum/v1/purchase/roll');
  expect(JSON.parse(String(posts()[0]![1]!.body))).toEqual({ quantity: 10, bannerId: 'b1' });
  const cards = [...root.querySelectorAll('.rlc-lt-reveal-card')];
  expect(cards.map((c) => c.textContent)).toEqual(['God-King Darius', '130 Mythic Essence']);
  expect(cards[0]!.getAttribute('data-chase')).toBe('true');
});

test('roll: cancelling does not buy; insufficient balance disables only what is unaffordable', async () => {
  const { load, posts } = rollSetup({ sparks: 5 });
  await mountSanctum(load);
  expect(rollButton(1).disabled).toBe(false);
  expect(rollButton(10).disabled).toBe(true);
  expect(rollButton(10).title).toBe('Not enough Ancient Sparks');
  act(() => rollButton(1).click());
  act(() => [...lastDialog().querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === 'Cancel')!.click());
  await settle();
  expect(root.querySelector('[role="dialog"]')).toBeNull();
  expect(posts()).toHaveLength(0);
});

test('roll: buttons locked while the purchase is running (no double submit)', async () => {
  let release!: (r: Response) => void;
  const { load, posts } = rollSetup({ post: () => new Promise<Response>((r) => (release = r)) });
  await mountSanctum(load);
  act(() => rollButton(1).click());
  act(() => lastDialog().querySelector<HTMLButtonElement>('button[data-variant="primary"]')!.click());
  await settle();
  expect([rollButton(1).disabled, rollButton(10).disabled]).toEqual([true, true]);
  expect(rollButton(1).textContent).toContain('Rolling…');
  act(() => rollButton(1).click());
  expect(root.querySelector('[role="dialog"]')).toBeNull();
  expect(posts()).toHaveLength(1);
  release(new Response('"p1"', { status: 200 }));
  for (let i = 0; i < 6; i++) await settle();
});

test('roll: a purchase failure shows the error and does not retry', async () => {
  const { load, posts } = rollSetup({ status: 'Failure' });
  await mountSanctum(load);
  act(() => rollButton(1).click());
  act(() => lastDialog().querySelector<HTMLButtonElement>('button[data-variant="primary"]')!.click());
  for (let i = 0; i < 6; i++) await settle();
  expect(root.querySelector('[role="alert"]')!.textContent).toBe('The roll didn\'t go through. Check your Ancient Sparks balance before trying again.');
  expect(root.querySelector('.rlc-lt-reveal')).toBeNull();
  expect(posts()).toHaveLength(1);
});

test("roll: without the banner's odds the buttons stay off", async () => {
  const { posts } = rollSetup();
  await mountSanctum(loader({ '/lol-sanctum/v1/banners/b1/odds': null, '/lol-sanctum/v1/banners': [banner('b1', 1)], '/lol-inventory/v1/wallet/0': { lol_blessing_token: 50 } }));
  expect([rollButton(1).disabled, rollButton(10).disabled]).toEqual([true, true]);
  expect(posts()).toHaveLength(0);
});

const TOKEN_ENTRY = {
  id: '78caa2ef-c43c-4f53-817a-8a6384bee252',
  name: 'Purchase Ancient Spark with RP',
  purchaseLimits: [{ delta: 1, remaining: 250, ruleId: '7ab7ccfb-f2ab-491b-bb9b-525cef022a73' }],
  purchaseUnits: [{ fulfillment: { delta: 1, name: 'lol_blessing_token' }, paymentOptions: [{ key: '0-RP', payments: [{ currencyId: 'ee2b5bcb-83f0-5d53-a430-b7ef41c4f90f', finalDelta: 400, name: 'RP' }] }] }],
};
function sparkSetup({ rp = 4500, left = 250, status = 'Success', post }: { rp?: number; left?: number; status?: string; post?: () => Promise<Response> } = {}) {
  const reads: string[] = [];
  const base = loader({
    '/lol-sanctum/v1/banners/b1/token-catalog-entry': TOKEN_ENTRY,
    '/lol-sanctum/v1/banners/b1/odds': ODDS,
    '/lol-sanctum/v1/velocity-limits': { '7ab7ccfb-f2ab-491b-bb9b-525cef022a73': { availableTokens: left, refill: '' }, 'other-rule': { availableTokens: 1, refill: '' } },
    '/lol-sanctum/v1/purchases/t1': { id: 't1', status },
    '/lol-sanctum/v1/banners/selected/id': 'b1',
    '/lol-sanctum/v1/banners': [banner('b1', 122064)],
    '/lol-inventory/v1/wallet/0': { RP: rp, lol_mythic_essence: 102, lol_blessing_token: 0 },
    '/lol-catalog/v1/items-list-details': [skinDetail(122064, 'God-King Darius')],
  });
  const load = async <T,>(url: string) => (reads.push(url), base<T>(url));
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => (init?.method === 'POST' && url === '/lol-sanctum/v1/purchase/token' ? (post ? post() : new Response('"t1"', { status: 200 })) : new Response('null', { status: 404 })));
  vi.stubGlobal('fetch', fetchMock);
  return { load, reads, posts: () => fetchMock.mock.calls.filter((c) => c[1]?.method === 'POST') };
}
const sparkButton = () => root.querySelector<HTMLButtonElement>('.rlc-lt-sparkbuy')!;
const packs = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-lt-pack')];

test('Sparks: packs priced in RP with balance; confirmation with cost and balance before/after; official client body; balance reread', async () => {
  const { load, reads, posts } = sparkSetup();
  await mountSanctum(load);
  act(() => sparkButton().click());
  expect(lastDialog().querySelector('.rlc-lt-packs-info')!.textContent).toBe('Your balance: 4,500 RPYou can still buy 250');
  expect(packs().map((b) => [b.textContent, b.disabled])).toEqual([
    ['1 Ancient Spark400', false],
    ['5 Ancient Sparks2,000', false],
    ['10 Ancient Sparks4,000', false],
    ['20 Ancient Sparks8,000', true],
    ['50 Ancient Sparks20,000', true],
  ]);
  act(() => packs()[2]!.click());
  expect(lastDialog().textContent).toContain('Buy 10 Ancient Sparks for 4,000 RP? Your RP balance goes from 4,500 to 500.');
  expect(posts()).toHaveLength(0);
  const before = reads.filter((u) => u === '/lol-inventory/v1/wallet/0').length;
  act(() => lastDialog().querySelector<HTMLButtonElement>('button[data-variant="primary"]')!.click());
  for (let i = 0; i < 6; i++) await settle();
  expect(posts()).toHaveLength(1);
  expect(posts()[0]![0]).toBe('/lol-sanctum/v1/purchase/token');
  expect(JSON.parse(String(posts()[0]![1]!.body))).toEqual({ quantity: 10, bannerId: 'b1' });
  expect(reads).toContain('/lol-sanctum/v1/purchases/t1');
  expect(root.querySelector('[role="status"]')!.textContent).toBe('Bought: 10 Ancient Sparks');
  expect(reads.filter((u) => u === '/lol-inventory/v1/wallet/0').length).toBeGreaterThan(before);
});

test('Sparks: insufficient RP disables the packs; the limit cuts the largest; a zero limit disables the shortcut', async () => {
  const poor = sparkSetup({ rp: 63, left: 7 });
  await mountSanctum(poor.load);
  act(() => sparkButton().click());
  expect(packs().map((b) => [b.querySelector('span')!.textContent, b.disabled, b.title])).toEqual([
    ['1 Ancient Spark', true, 'Not enough RP'],
    ['5 Ancient Sparks', true, 'Not enough RP'],
  ]);
  expect(lastDialog().querySelector('.rlc-lt-error')!.textContent).toBe('Not enough RP');
  act(() => [...lastDialog().querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === 'Cancel')!.click());
  expect(root.querySelector('[role="dialog"]')).toBeNull();
  expect(poor.posts()).toHaveLength(0);
  render(null, root);
  const capped = sparkSetup({ left: 0 });
  await mountSanctum(capped.load);
  expect([sparkButton().disabled, sparkButton().title]).toEqual([true, 'Ancient Spark purchase limit reached']);
});

test('Sparks: no double submit while the purchase is running; a failure shows an error and does not retry', async () => {
  let release!: (r: Response) => void;
  const { load, posts } = sparkSetup({ status: 'Failure', post: () => new Promise<Response>((r) => (release = r)) });
  await mountSanctum(load);
  act(() => sparkButton().click());
  act(() => packs()[0]!.click());
  act(() => lastDialog().querySelector<HTMLButtonElement>('button[data-variant="primary"]')!.click());
  await settle();
  expect([sparkButton().disabled, sparkButton().textContent]).toEqual([true, 'Buying…']);
  expect(rollButton(1).disabled).toBe(true);
  act(() => sparkButton().click());
  expect(root.querySelector('[role="dialog"]')).toBeNull();
  release(new Response('"t1"', { status: 200 }));
  for (let i = 0; i < 6; i++) await settle();
  expect(root.querySelector('p[role="alert"]')!.textContent).toBe('The Spark purchase did not go through. Check your RP balance before trying again.');
  expect(posts()).toHaveLength(1);
});

test('Sanctum opened from a Home button starts on that banner, not the client-selected one', async () => {
  const load = loader({
    '/lol-sanctum/v1/banners/selected/id': 'b2',
    '/lol-sanctum/v1/banners': [banner('b1', 122064), banner('b2', 86044)],
    '/lol-inventory/v1/wallet/0': {},
    '/lol-catalog/v1/items-list-details': [skinDetail(122064, 'God-King Darius'), skinDetail(86044, 'Mythic Garen')],
  });
  act(() => render(<Sanctum load={load} initialBanner="b1" />, root));
  await settle();
  await settle();
  expect(root.querySelector('.rlc-lt-hero h2')!.textContent).toBe('God-King Darius');
});
