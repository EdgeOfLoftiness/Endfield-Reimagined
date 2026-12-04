import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { friend } from '../../test/fixtures';
import { canBeInvitedBy, InviteFriends, matches, recentOrder } from './InviteFriends';

let root: HTMLElement;
let routes: Record<string, unknown>;
let fetchMock: ReturnType<typeof vi.fn>;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));

beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  routes = {};
  fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/lol-summoner/v1/summoners/aliases' && init?.method === 'POST') {
      const { gameName, tagLine } = (JSON.parse(String(init.body)) as Array<{ gameName: string; tagLine: string }>)[0]!;
      const hit = (routes.aliases as Record<string, unknown> | undefined)?.[`${gameName}#${tagLine}`];
      return new Response(JSON.stringify(hit ? [hit] : []), { status: 200 });
    }
    if (url in routes) return new Response(JSON.stringify(routes[url]), { status: 200 });
    if (init?.method === 'POST') return new Response(null, { status: 204 });
    return new Response(null, { status: 404 });
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

const bob = friend({ gameName: 'Bob', gameTag: 'LAS', name: 'Bob', availability: 'chat', summonerId: 77, displayGroupId: 1 });
const sleepy = friend({ gameName: 'Sleepy', gameTag: 'LAS', availability: 'offline', summonerId: 66, displayGroupId: 1 });
const groups = [
  { id: 1, name: '**Default', priority: 0, isMetaGroup: false, isLocalized: false, collapsed: false },
  { id: 2, name: 'Mids', priority: 5, isMetaGroup: false, isLocalized: false, collapsed: false },
  { id: 3, name: 'OFFLINE', priority: 9, isMetaGroup: true, isLocalized: false, collapsed: false },
];

function mount(onClose = vi.fn(), memberIds: number[] = [1]) {
  act(() => render(<InviteFriends friends={[bob, sleepy, friend({ gameName: 'Mia', gameTag: 'MID', availability: 'chat', summonerId: 88, displayGroupId: 2 })]} groups={groups as never} me={null} memberIds={memberIds} exclude={new Set()} onClose={onClose} />, root));
  return onClose;
}
const heads = () => [...root.querySelectorAll('.rlc-inv-head')].map((h) => h.textContent);
const players = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-inv-player')];
const names = () => players().map((p) => p.textContent);
const input = (label: string) => root.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;
const type = (label: string, value: string) =>
  act(() => {
    const el = input(label);
    el.value = value;
    el.dispatchEvent(new Event('input'));
  });
const enter = (label = 'Tagline') => act(() => void input(label).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })));
const button = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === text)!;

test('groups like the client: Invite by name, Recent, then the friend groups by priority (no meta groups)', async () => {
  routes['/lol-match-history/v1/recently-played-summoners'] = [
    { summonerId: 501, puuid: 'r1', summonerName: '', gameName: 'Old', tagLine: 'EUW', gameId: 10, championId: 1 },
    { summonerId: 502, puuid: 'r2', summonerName: '', gameName: 'New', tagLine: 'EUW', gameId: 30, championId: 2 },
    { summonerId: 503, puuid: 'r3', summonerName: '', gameName: 'Honored', tagLine: 'EUW', gameId: 5, championId: 3 },
  ];
  routes['/lol-honor-v2/v1/recognition-history'] = [{ summonerId: 503 }];
  mount();
  await settle();
  await settle();
  expect(heads()).toEqual(['Invite by name', 'Recent', 'Mids', 'General']);
  expect(names()).toEqual(['Honored#EUW', 'New#EUW', 'Old#EUW', 'Mia#MID', 'Bob#LAS']);
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-inv-head')[1]!.click());
  expect(names()).toEqual(['Mia#MID', 'Bob#LAS']);
});

test('no Recent group when the client turns it off', async () => {
  routes['/lol-client-config/v3/client-config/lol.client_settings.match_history.recently_played_summoners.invite_dialog_disabled'] = true;
  routes['/lol-match-history/v1/recently-played-summoners'] = [{ summonerId: 501, puuid: 'r1', summonerName: '', gameName: 'Old', tagLine: 'EUW', gameId: 10, championId: 1 }];
  mount();
  await settle();
  await settle();
  expect(heads()).toEqual(['Invite by name', 'Mids', 'General']);
});

test('typing filters every group by Game Name and Tagline', async () => {
  mount();
  await settle();
  type('Game Name', 'mi');
  expect(names()).toEqual(['Mia#MID']);
  type('Game Name', '');
  type('Tagline', 'las');
  expect(names()).toEqual(['Bob#LAS']);
});

test('invite by name: Enter looks the Riot ID up, adds the player checked to Invite by name and clears the search; Send invites includes them', async () => {
  routes.aliases = { 'Faker#KR1': { summonerId: 9001, puuid: 'f', displayName: 'Faker', gameName: 'Faker', tagLine: 'KR1' } };
  const onClose = mount();
  await settle();
  type('Game Name', 'Faker#KR1');
  expect(input('Game Name').value).toBe('Faker');
  expect(input('Tagline').value).toBe('KR1');
  enter();
  await settle();
  expect(JSON.parse(fetchMock.mock.calls.find((c) => c[0] === '/lol-summoner/v1/summoners/aliases')![1].body)).toEqual([{ gameName: 'Faker', tagLine: 'KR1' }]);
  expect(players()[0]!.textContent).toBe('Faker#KR1');
  expect(players()[0]!.getAttribute('aria-checked')).toBe('true');
  expect(input('Game Name').value).toBe('');
  act(() => button('Send invites').click());
  await settle();
  expect(JSON.parse(fetchMock.mock.calls.find((c) => c[0] === '/lol-lobby/v2/lobby/invitations')![1].body)).toEqual([{ toSummonerId: 9001 }]);
  expect(onClose).toHaveBeenCalledOnce();
});

test('invite by name: not found, missing tagline, already in the party, or an offline friend show the client’s messages', async () => {
  routes.aliases = { 'Me#LAS': { summonerId: 1, puuid: 'me', displayName: 'Me', gameName: 'Me', tagLine: 'LAS' }, 'Sleepy#LAS': { summonerId: 66, puuid: sleepy.puuid, displayName: 'Sleepy', gameName: 'Sleepy', tagLine: 'LAS' } };
  mount();
  await settle();
  type('Game Name', 'Ghost');
  enter('Game Name');
  expect(root.querySelector('.rlc-inv-error')!.textContent).toBe('Tagline is missing');
  await settle();
  type('Tagline', 'XYZ');
  enter();
  await settle();
  expect(root.querySelector('.rlc-inv-error')!.textContent).toBe('Player was not found');
  expect(root.querySelector('.rlc-inv-search')!.getAttribute('data-shake')).not.toBeNull();
  type('Game Name', 'Me');
  type('Tagline', 'LAS');
  enter();
  await settle();
  expect(root.querySelector('.rlc-inv-error')!.textContent).toBe('Player is not available');
  type('Game Name', 'Sleepy');
  type('Tagline', 'LAS');
  enter();
  await settle();
  expect(root.querySelector('.rlc-inv-error')!.textContent).toBe('Player is not available');
  expect(fetchMock.mock.calls.some((c) => c[0] === '/lol-lobby/v2/lobby/invitations')).toBe(false);
});

test('invite by name: a friend you can invite gets checked in their group, not added twice', async () => {
  routes.aliases = { 'Bob#LAS': { summonerId: 77, puuid: bob.puuid, displayName: 'Bob', gameName: 'Bob', tagLine: 'LAS' } };
  mount();
  await settle();
  type('Game Name', 'Bob');
  type('Tagline', 'LAS');
  enter();
  await settle();
  expect(names()).toEqual(['Mia#MID', 'Bob#LAS']);
  expect(players()[1]!.getAttribute('aria-checked')).toBe('true');
});

test('helpers: who can be invited, the filter and the Recent order', () => {
  const me = { platformId: 'LA2', product: 'league_of_legends' };
  expect(canBeInvitedBy({ availability: 'chat', platformId: 'LA2', product: 'league_of_legends' }, me)).toBe(true);
  expect(canBeInvitedBy({ availability: 'away', platformId: 'LA2', product: 'league_of_legends' }, me)).toBe(true);
  expect(canBeInvitedBy({ availability: 'dnd', platformId: 'LA2', product: 'league_of_legends' }, me)).toBe(false);
  expect(canBeInvitedBy({ availability: 'chat', platformId: 'NA1', product: 'league_of_legends' }, me)).toBe(false);
  expect(canBeInvitedBy({ availability: 'chat', platformId: 'LA2', product: 'valorant' }, me)).toBe(false);
  expect(matches({ name: '', gameName: 'Hide on bush', gameTag: 'KR1' }, ['hideon', 'kr'])).toBe(true);
  expect(matches({ name: '', gameName: 'Hide on bush', gameTag: 'KR1' }, ['faker'])).toBe(false);
  const r = (summonerId: number, gameId: number, honor = false) => ({ summonerId, gameId, honor }) as never;
  expect(recentOrder([r(1, 5), r(2, 9), r(3, 1, true), r(4, 7, true)]).map((x: { summonerId: number }) => x.summonerId)).toEqual([4, 3, 2, 1]);
});
