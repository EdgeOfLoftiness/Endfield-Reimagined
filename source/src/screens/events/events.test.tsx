import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { fakeLcu } from '../../test/fixtures';
import { eventPass, missionCards, type HubEvent } from './data';
import { Events, PassView, pendingClaims } from './Events';
import { setKiwiHubApi } from './kiwiHub';

const EV = 'ev-1';
const DAY = 86_400_000;
const iso = (offset: number) => new Date(Date.now() + offset).toISOString();
const event = (over: Partial<HubEvent['eventInfo']> = {}, id = EV): HubEvent => ({
  eventId: id,
  eventInfo: {
    eventName: 'Test Season', localizedShortName: '', eventType: 'kSeasonPass', startDate: iso(-DAY), endDate: iso(10 * DAY), progressEndDate: iso(5 * DAY),
    isPassPurchased: false, unclaimedRewardCount: 2, eventPassBundles: [{}], ...over,
  },
});
const option = (headerType: string, rewardName: string, state: string, types = ['SUMMONER_ICON']) => ({
  rewardGroupId: `grp-${rewardName}`, headerType, rewardName, rewardDescription: `Description of ${rewardName}`, thumbIconPath: `/i/${rewardName}.png`, rewardInventoryTypes: types, state,
});
const ITEMS = [
  { threshold: '1', rewardOptions: [option('FREE', 'Icon A', 'Selected')] },
  { threshold: '2', rewardOptions: [option('FREE', 'Coins', 'Unselected', ['CURRENCY']), option('PREMIUM', 'Orb', 'Locked', ['HEXTECH_CRAFTING'])] },
  { threshold: '3', rewardOptions: [option('FREE', 'Emote B', 'Unlocked', ['EMOTE'])] },
];
const OBJECTIVES = [{
  objectivesCategories: [{
    id: EV,
    objectives: [{
      localizedTitle: ['Daily'],
      missions: [{
        title: '', status: 'PENDING', startTime: Date.now() - DAY, endTime: Date.now() + DAY,
        objectives: [{ description: 'Win <a href="x">a</a> game', progress: { currentProgress: 0, totalCount: 1 } }],
        rewards: [{ description: '100 XP' }],
      }],
    }],
  }],
}];

let root: HTMLElement;
let routes: Record<string, unknown>;
let fetchMock: ReturnType<typeof vi.fn>;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const tabs = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-ev-tabs button')].map((b) => b.textContent);
const tab = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-ev-tabs button')].find((b) => b.textContent === text)!;

beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  routes = {
    '/lol-event-hub/v1/events': [event(), event({ eventType: 'kActivityCenterMilestones', eventName: 'Milestones' }, 'ev-2')],
    [`/lol-event-hub/v1/events/${EV}/reward-track/items`]: ITEMS,
    [`/lol-event-hub/v1/events/${EV}/reward-track/progress`]: { level: 2, currentLevelXP: 459, totalLevelXP: 500, totalLevels: 3 },
    [`/lol-event-hub/v1/events/${EV}/chapters`]: { chapters: [{ backgroundImage: '/bg/cap1.png', chapterStart: 1, chapterEnd: 8 }] },
    '/lol-objectives/v1/objectives/lol': OBJECTIVES,
    '/lol-clash/v1/player': { tier: 2, tickets: { BASIC: 1, PREMIUM: 0 }, isClashBanned: false },
    '/lol-clash/v1/rewards': { seasonVp: 1450 },
    '/lol-clash/v1/all-tournaments': [],
  };
  fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method && init.method !== 'GET') {
      if (url.endsWith('/claim-all')) {
        routes['/lol-event-hub/v1/events'] = [event({ unclaimedRewardCount: 0 })];
        routes[`/lol-event-hub/v1/events/${EV}/reward-track/items`] = ITEMS.map((it) => ({ ...it, rewardOptions: it.rewardOptions.map((o) => (o.state === 'Unselected' ? { ...o, state: 'Selected' } : o)) }));
      }
      return new Response(null, { status: 204 });
    }
    return url in routes ? new Response(JSON.stringify(routes[url]), { status: 200 }) : new Response('', { status: 404 });
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

async function mount() {
  act(() => render(<Events lcu={fakeLcu()} />, root));
  for (let i = 0; i < 4; i++) await settle();
}

test('tabs only for what has data: an event with a track; milestones and Clash (own screen) are left out', async () => {
  await mount();
  expect(tabs()).toEqual(['Test Season']);
});

test('track: three states (claimed, claimable, locked by pass or level), current level, art and deadline', async () => {
  await mount();
  const cells = [...root.querySelectorAll<HTMLElement>('.rlc-ev-lvl')];
  const cell = (i: number, row: string) => cells[i]!.querySelector<HTMLElement>(`[data-row="${row}"]`)!;
  expect(cells.map((c) => c.querySelector('i')!.textContent)).toEqual(['1', '2', '3']);
  expect(cells[1]!.dataset.current).toBe('true');
  expect(cell(0, 'free').dataset.state).toBe('claimed');
  expect(cell(0, 'free').querySelector('.rlc-ev-check')).not.toBeNull();
  expect(cell(0, 'free').querySelector('.rlc-ev-tag, .rlc-ev-lock')).toBeNull();
  expect(cell(1, 'free').dataset.state).toBe('ready');
  expect(cell(1, 'free').querySelector('.rlc-ev-tag')!.textContent).toBe('Claim');
  expect(cell(1, 'premium').dataset.state).toBe('pass');
  expect(cell(1, 'premium').querySelector('.rlc-ev-lock')).not.toBeNull();
  expect(cell(1, 'premium').title).toContain('Requires the premium pass');
  expect(cell(2, 'free').dataset.state).toBe('level');
  expect(cell(2, 'free').querySelector('.rlc-ev-lock')).not.toBeNull();
  expect(cell(2, 'free').querySelector('.rlc-ev-tag')).toBeNull();
  expect(cell(2, 'free').title).toContain('Available at level 3');
  expect(cells[0]!.querySelector('[data-row="premium"]')!.getAttribute('data-empty')).toBe('true');
  expect(root.querySelector<HTMLElement>('.rlc-ev-bg')!.style.backgroundImage).toContain('/bg/cap1.png');
  expect(root.querySelector('.rlc-ev-head')!.textContent).toContain('ends in 5 days');
});

test('the chosen level shows large on the left with kind, description and state', async () => {
  await mount();
  const sel = () => root.querySelector('.rlc-ev-sel')!.textContent!;
  expect(sel()).toContain('Coins');
  expect(sel()).toContain('Ready to claim');
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-ev-lvl')[1]!.querySelector<HTMLButtonElement>('[data-row="premium"]')!.click());
  expect(sel()).toContain('Orb');
  expect(sel()).toContain('Loot');
  expect(sel()).toContain('Requires the premium pass');
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-ev-lvl')[2]!.querySelector<HTMLButtonElement>('[data-row="free"]')!.click());
  expect(sel()).toContain('Emote B');
  expect(sel()).toContain('Description of Emote B');
  expect(sel()).toContain('Available at level 3');
  expect(fetchMock.mock.calls.some((c) => c[1]?.method)).toBe(false);
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-ev-lvl')[0]!.querySelector<HTMLButtonElement>('[data-row="free"]')!.click());
  expect(sel()).toContain('Claimed');
});

test('XP bar, Buy pass without a purchase and missions without HTML', async () => {
  await mount();
  const bar = root.querySelector<HTMLElement>('.rlc-ev-xp')!;
  expect(bar.getAttribute('aria-valuenow')).toBe('459');
  expect(bar.querySelector<HTMLElement>('i')!.style.width).toBe('91.8%');
  expect(root.querySelector('.rlc-ev-foot')!.textContent).toContain('459/500 XP');
  const buy = [...root.querySelectorAll<HTMLButtonElement>('.rlc-ev-buy button')].find((b) => b.textContent === 'Buy pass')!;
  act(() => buy.click());
  expect(root.querySelector('.rlc-ev-buy')!.textContent).toContain('original client');
  expect(fetchMock.mock.calls.some((c) => c[1]?.method)).toBe(false);
  const mission = root.querySelector('.rlc-ev-mission')!.textContent!;
  expect(mission).toContain('Win a game');
  expect(mission).toContain('0/1');
  expect(mission).toContain('100 XP');
});

const claimAllButton = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-ev-claimbar button')].find((b) => b.textContent === 'Claim all');
const claimCalls = () => fetchMock.mock.calls.filter((c) => String(c[0]).includes('claim-all'));

test('the top shows how many are left and Claim all calls claim-all; after claiming the button disappears', async () => {
  await mount();
  expect(root.querySelector('.rlc-ev-claimbar')!.textContent).toContain('2 to claim');
  act(() => claimAllButton()!.click());
  for (let i = 0; i < 8; i++) await settle();
  expect(claimCalls()).toHaveLength(1);
  expect(claimCalls()[0]![0]).toBe(`/lol-event-hub/v1/events/${EV}/reward-track/claim-all`);
  expect(claimCalls()[0]![1].method).toBe('POST');
  expect(root.querySelector('.rlc-ev-claimbar')).toBeNull();
  const free2 = root.querySelectorAll('.rlc-ev-lvl')[1]!.querySelector<HTMLElement>('[data-row="free"]')!;
  expect(free2.dataset.state).toBe('claimed');
  expect(free2.querySelector('.rlc-ev-tag')).toBeNull();
});

test('clicking the claimable block claims directly (claim-all, like the official client)', async () => {
  await mount();
  act(() => root.querySelectorAll('.rlc-ev-lvl')[1]!.querySelector<HTMLButtonElement>('[data-row="free"]')!.click());
  for (let i = 0; i < 8; i++) await settle();
  expect(claimCalls()).toHaveLength(1);
  expect(root.querySelector('.rlc-ev-lvl [data-state="ready"]')).toBeNull();
});

test('a choice reward opens the picker and confirms through the lol-rewards grant', async () => {
  routes['/lol-rewards/v1/grants'] = [{
    info: { id: 'g1', rewardGroupId: 'grp-Coins', status: 'PENDING_SELECTION' },
    rewardGroup: {
      selectionStrategyConfig: { minSelectionsAllowed: 1, maxSelectionsAllowed: 1 },
      rewards: [
        { id: 'r1', localizations: { title: 'Champion A' }, media: { iconUrl: '/a.png' } },
        { id: 'r2', localizations: { title: 'Champion B' }, media: { iconUrl: '/b.png' } },
      ],
    },
  }];
  await mount();
  const block = root.querySelectorAll('.rlc-ev-lvl')[1]!.querySelector<HTMLButtonElement>('[data-row="free"]')!;
  expect(block.querySelector('.rlc-ev-tag')!.textContent).toBe('Choose');
  act(() => block.click());
  expect(claimCalls()).toHaveLength(0);
  const dialog = root.querySelector('[role="dialog"]')!;
  const confirm = dialog.querySelector<HTMLButtonElement>('button[data-variant="primary"]')!;
  expect(confirm.disabled).toBe(true);
  act(() => [...dialog.querySelectorAll<HTMLButtonElement>('.rlc-ev-option')].find((b) => b.textContent === 'Champion B')!.click());
  act(() => root.querySelector<HTMLButtonElement>('[role="dialog"] button[data-variant="primary"]')!.click());
  await settle();
  const call = fetchMock.mock.calls.find((c) => String(c[0]).includes('/select'))!;
  expect(call[0]).toBe('/lol-rewards/v1/grants/g1/select');
  expect(call[1].method).toBe('POST');
  expect(JSON.parse(call[1].body)).toEqual({ grantId: 'g1', rewardGroupId: 'grp-Coins', selections: ['r2'] });
});

test('the track opens at the first claimable reward, even far from the start', () => {
  const items = Array.from({ length: 30 }, (_, i) => ({ threshold: String(i + 1), rewardOptions: [option('FREE', `R${i + 1}`, i < 19 ? 'Selected' : i === 19 ? 'Unselected' : 'Unlocked')] }));
  const pass = eventPass(event(), items, { level: 25, currentLevelXP: 0, totalLevelXP: 500, totalLevels: 30 }, null);
  act(() => render(<PassView pass={pass} missions={[]} onChanged={() => {}} />, root));
  const shown = [...root.querySelectorAll('.rlc-ev-lvl i')].map((i) => Number(i.textContent));
  expect(shown).toContain(20);
  expect(root.querySelector('.rlc-ev-sel')!.textContent).toContain('R20');
});

test('pendingClaims adds up what is pending across active events', async () => {
  expect(await pendingClaims(fakeLcu())).toBe(2);
});

test('with nothing active it shows the empty state', async () => {
  routes = {};
  await mount();
  expect(root.textContent).toContain('No active events');
});

test('ARAM Chaos: missions from another category with the event name go into a group of its own; expired ones are left out', () => {
  const now = Date.now();
  const mission = (title: string, over: Record<string, unknown> = {}) => ({ title, description: '', status: 'PENDING', startTime: now - DAY, endTime: now + DAY, objectives: [{ description: '(DNT) Unlock an Augment', progress: { currentProgress: 0, totalCount: 1 } }], rewards: [{ description: '300 BXP' }], ...over });
  const cats = [
    { id: 'chaos', objectives: [{ localizedTitle: ['Daily'], missions: [mission(''), mission('Old', { endTime: now - 1 })] }] },
    { id: 'season', objectives: [{ localizedTitle: ['Events'], missions: [mission('Road to Stardom (1 of 2)'), mission('Something else')] }] },
  ];
  const cards = missionCards(cats, 'chaos', now, 'Road to Stardom');
  expect(cards.map((c) => [c.group, c.title])).toEqual([['Daily', ''], ['Road to Stardom', 'Road to Stardom (1 of 2)']]);
  expect(cards[1]!.lines[0]!.text).toBe('Unlock an Augment');
});

test("pass: the track's to-claim count beats eventInfo's; the track's currency with an icon in place of XP", async () => {
  routes[`/lol-event-hub/v1/events/${EV}/reward-track/unclaimed-rewards`] = { rewardsCount: 0 };
  routes[`/lol-event-hub/v1/events/${EV}/info`] = { battleExpIcon: '/i/fame.svg' };
  await mount();
  expect(root.textContent).toContain('1 to claim');
  expect(root.querySelector('.rlc-ev-xpnum img')!.getAttribute('src')).toBe('/i/fame.svg');
  expect(eventPass(event(), ITEMS, null, null, undefined, { unclaimed: 0 }).unclaimed).toBe(0);
  expect(eventPass(event(), ITEMS, null, null).unclaimed).toBe(2);
});

test('LoL tabs follow the client menu (navigation-button-data): its order, and a new event of any type gets in', async () => {
  routes['/lol-event-hub/v1/events'] = [event(), event({ eventType: 'kNewType', eventName: 'Zack Event' }, 'ev-3'), event({ eventType: 'kDemaciaPass', eventName: 'Pass Out' }, 'ev-4')];
  routes['/lol-event-hub/v1/navigation-button-data'] = [{ activeEventId: 'ev-3' }, { activeEventId: EV }, { activeEventId: 'gone' }];
  routes['/lol-event-hub/v1/events/ev-3/reward-track/items'] = ITEMS;
  await mount();
  expect(tabs()).toEqual(['Zack Event', 'Test Season']);
  routes['/lol-event-hub/v1/navigation-button-data'] = [];
  expect(await pendingClaims(fakeLcu())).toBe(0);
});

test("Mayhem pass (MayhemCustomHub) shows the client's hub; without the API or if it fails, the regular track", async () => {
  routes['/lol-event-hub/v1/events'] = [event({ seasonPassSubType: 'MayhemCustomHub' })];
  const hub = { show: vi.fn(), hide: vi.fn() };
  setKiwiHubApi(hub);
  await mount();
  const box = root.querySelector<HTMLElement>('.rlc-ev-kiwi')!;
  expect(hub.show).toHaveBeenCalledWith({ targetDivId: box.id });
  expect(root.querySelector('.rlc-ev-pass')).toBeNull();
  act(() => render(null, root));
  expect(hub.hide).toHaveBeenCalled();

  setKiwiHubApi({ show: () => Promise.reject(new Error('x')), hide: vi.fn() });
  vi.spyOn(console, 'error').mockImplementation(() => {});
  await mount();
  expect(root.querySelector('.rlc-ev-kiwi')).toBeNull();
  expect(root.querySelector('.rlc-ev-pass')).not.toBeNull();
  setKiwiHubApi(null);
  vi.restoreAllMocks();
});
