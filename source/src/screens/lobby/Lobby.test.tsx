import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Lcu } from '../../lcu';
import { fakeLcu, friend, leader, lobby, member, queue, ready, search } from '../../test/fixtures';
import { formatClock } from './format';
import { Lobby } from './Lobby';
import { profileRequest } from '../../shell/nav';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const buttons = () => [...root.querySelectorAll('button')];
const btn = (text: string) => buttons().find((b) => b.textContent?.includes(text) || b.getAttribute('aria-label') === text);
const call = (url: string) => fetchMock.mock.calls.find((c) => c[0] === url);
const mount = (lcu: Lcu, onModes = vi.fn()) => {
  act(() => render(<Lobby lcu={lcu} onModes={onModes} />, root));
  return onModes;
};

const me = leader({ summonerName: 'Fred', firstPositionPreference: 'MIDDLE', secondPositionPreference: 'TOP' });
const zack = member({ summonerName: 'Zack' });
const withSignals = (over: Partial<Record<keyof Lcu, unknown>>) => {
  const lcu = fakeLcu();
  const values: Partial<Record<keyof Lcu, unknown>> = {
    gameflowPhase: ready('Lobby'),
    lobby: ready(lobby([me, zack])),
    queues: ready([queue({ id: 400, name: 'Normal (Draft Pick)' })]),
    ...over,
  };
  for (const [k, v] of Object.entries(values)) (lcu[k as keyof Lcu] as { value: unknown }).value = v;
  return lcu;
};

test('formatClock', () => {
  expect(formatClock(72)).toBe('1:12');
  expect(formatClock(-3)).toBe('0:00');
  expect(formatClock(605.7)).toBe('10:05');
});

test('one column per slot: members with name and positions, empty slots with invite', () => {
  mount(withSignals({}));
  const cols = root.querySelectorAll('.rlc-col');
  expect(cols).toHaveLength(5);
  expect(cols[0]!.textContent).toContain('Fred');
  expect([...cols[0]!.querySelectorAll('.rlc-pos svg')].map((i) => i.getAttribute('data-role'))).toEqual(['MIDDLE', 'TOP']);
  expect(cols[1]!.textContent).toContain('Zack');
  expect([...cols].slice(2).every((c) => c.textContent?.includes('Invite'))).toBe(true);
});

test('a name with markup shows as text', () => {
  mount(withSignals({ lobby: ready(lobby([leader({ summonerName: '<img src=x>' })])) }));
  expect(root.querySelector('img:not(.rlc-pos img)')).toBeNull();
  expect(root.textContent).toContain('<img src=x>');
});

test('non-leader: no Find match, no clickable queue, no menu, no invite; with Leave', () => {
  const other = member({ summonerName: 'Zack' });
  mount(withSignals({ lobby: ready(lobby([leader(), other], other)) }));
  expect(btn('Find match')).toBeUndefined();
  expect(btn('Normal (Draft Pick)')).toBeUndefined();
  expect(root.textContent).toContain('Normal (Draft Pick)');
  expect(root.querySelector('.rlc-col-menu')).toBeNull();
  expect(root.querySelector('.rlc-col-invite')).toBeNull();
  expect(root.querySelector<HTMLButtonElement>('.ef-tool[data-kind="invite"]')!.disabled).toBe(true);
  expect(btn('Leave')).toBeDefined();
});

test('leader: Find match, queue opens the modes screen, Leave', async () => {
  const onModes = mount(withSignals({}));
  act(() => btn('Find match')!.click());
  expect(call('/lol-lobby/v2/lobby/matchmaking/search')![1]).toEqual({ method: 'POST' });
  act(() => btn('Change mode: Normal (Draft Pick)')!.click());
  expect(onModes).toHaveBeenCalledOnce();
  await settle();
  act(() => btn('Leave')!.click());
  expect(call('/lol-lobby/v2/lobby')![1]).toEqual({ method: 'DELETE' });
});

test('Find match disabled when the LCU says it cannot start', () => {
  mount(withSignals({ lobby: ready({ ...lobby([me]), canStartActivity: false }) }));
  expect(btn('Find match')!.disabled).toBe(true);
});

test('leader menu: promote, allow invites and kick with confirmation', async () => {
  mount(withSignals({}));
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-col-menu')[0]!.click());
  act(() => btn('Promote to leader')!.click());
  expect(call(`/lol-lobby/v2/lobby/members/${zack.summonerId}/promote`)![1]).toEqual({ method: 'POST' });
  await settle();
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-col-menu')[0]!.click());
  act(() => btn('Allow invites')!.click());
  expect(call(`/lol-lobby/v2/lobby/members/${zack.summonerId}/grant-invite`)).toBeDefined();
  await settle();
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-col-menu')[0]!.click());
  act(() => btn('Kick')!.click());
  expect(call(`/lol-lobby/v2/lobby/members/${zack.summonerId}/kick`)).toBeUndefined();
  act(() => root.querySelector<HTMLButtonElement>('[role="dialog"] button[data-variant="primary"]')!.click());
  expect(call(`/lol-lobby/v2/lobby/members/${zack.summonerId}/kick`)![1]).toEqual({ method: 'POST' });
});

test('leader toggles the open lobby', () => {
  mount(withSignals({}));
  act(() => btn('Closed lobby')!.click());
  expect(call('/lol-lobby/v2/lobby/partyType')![1]).toEqual({ method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '"open"' });
});

test('searching: the timer advances, estimate and Cancel', () => {
  vi.useFakeTimers();
  mount(withSignals({ gameflowPhase: ready('Matchmaking'), search: ready(search({ timeInQueue: 72, estimatedQueueTime: 150 })) }));
  expect(root.querySelector('.rlc-bar-clock')!.textContent).toBe('1:12');
  expect(root.textContent).toContain('2:30');
  act(() => void vi.advanceTimersByTime(3000));
  expect(root.querySelector('.rlc-bar-clock')!.textContent).toBe('1:15');
  act(() => btn('Cancel')!.click());
  expect(call('/lol-lobby/v2/lobby/matchmaking/search')![1]).toEqual({ method: 'DELETE' });
  expect(btn('Find match')).toBeUndefined();
});

test('search error shows the message and the penalty time', () => {
  mount(withSignals({ search: ready(search({ isCurrentlyInQueue: false, searchState: 'Error', errors: [{ id: 1, errorType: 'QUEUE_DODGER', penalizedSummonerId: 1, penaltyTimeRemaining: 300, message: 'Queue penalty' }] })) }));
  const band = root.querySelector('.rlc-bar-error')!;
  expect(band.textContent).toContain('Queue penalty');
  expect(band.textContent).toContain('5:00');
});

test('without a position selector, the column shows no positions', () => {
  mount(withSignals({ lobby: ready(lobby([me], me, { showPositionSelector: false })) }));
  expect(root.querySelector('.rlc-pos')).toBeNull();
});

const put = () => call('/lol-lobby/v2/lobby/members/localMember/position-preferences');
const slot = (i: number) => root.querySelectorAll<HTMLButtonElement>('.rlc-col[data-local="true"] button.rlc-pos-slot')[i]!;
const option = (label: string) => root.querySelector<HTMLButtonElement>(`.rlc-pos-picker button[aria-label="${label}"]`)!;

test('positions: the primary icon opens the picker with 5 roles and Fill, and choosing saves with PUT', () => {
  mount(withSignals({}));
  expect(root.querySelectorAll('button.rlc-pos-slot')).toHaveLength(2);
  act(() => slot(0).click());
  expect([...root.querySelectorAll('.rlc-pos-picker button')].map((b) => b.getAttribute('aria-label'))).toEqual(['Top', 'Jungle', 'Middle', 'Bottom', 'Support', 'Fill']);
  act(() => option('Jungle').click());
  expect(put()![1]).toEqual({ method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: '{"firstPreference":"JUNGLE","secondPreference":"TOP"}' });
  expect(root.querySelector('.rlc-pos-picker')).toBeNull();
  expect(slot(0).querySelector('svg')!.getAttribute('data-role')).toBe('JUNGLE');
});

test('positions: picking the role of the other slot swaps the two; Fill on the primary drops the secondary', async () => {
  mount(withSignals({}));
  act(() => slot(1).click());
  act(() => option('Middle').click());
  expect(JSON.parse(put()![1].body)).toEqual({ firstPreference: 'TOP', secondPreference: 'MIDDLE' });
  await settle();
  act(() => slot(0).click());
  act(() => option('Fill').click());
  expect(JSON.parse(fetchMock.mock.calls.filter((c) => c[0] === put()![0]).at(-1)![1].body)).toEqual({ firstPreference: 'FILL', secondPreference: 'UNSELECTED' });
  expect(root.querySelectorAll('.rlc-col[data-local="true"] .rlc-pos-slot')).toHaveLength(1);
});

test('positions: Escape closes the picker without saving', () => {
  mount(withSignals({}));
  act(() => slot(0).click());
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(root.querySelector('.rlc-pos-picker')).toBeNull();
  expect(put()).toBeUndefined();
});

test('rank: in a ranked queue each member shows icon • rank LP; outside it, nothing', async () => {
  const solo = leader({ summonerName: 'Fred', puuid: 'p-ranked' });
  fetchMock.mockImplementation(async (url: string) =>
    url === '/lol-ranked/v1/ranked-stats/p-ranked'
      ? new Response(JSON.stringify({ queueMap: { RANKED_SOLO_5x5: { tier: 'GOLD', division: 'II', leaguePoints: 45 } } }), { status: 200 })
      : new Response(null, { status: 204 }));
  mount(withSignals({ lobby: ready(lobby([solo], solo, { queueId: 420 })) }));
  await settle();
  await settle();
  const rank = root.querySelector('.rlc-col .rlc-rank')!;
  expect(rank.querySelector('img')!.getAttribute('src')).toContain('oldranks/assets/full%20crests/gold.webp');
  expect(rank.textContent).toBe('• Gold II 45 LP');
  render(null, root);
  mount(withSignals({ lobby: ready(lobby([solo], solo, { queueId: 400 })) }));
  await settle();
  expect(root.querySelector('.rlc-rank')).toBeNull();
});

test('invite lists the friends Riot lets you invite (online or away, not in the lobby) and sends every checked one at once', async () => {
  const bob = friend({ gameName: 'Bob', gameTag: 'LAS', availability: 'chat', summonerId: 77 });
  const amy = friend({ gameName: 'Amy', gameTag: 'LAS', availability: 'away', summonerId: 78 });
  const others = [friend({ gameName: 'Off', availability: 'offline' }), friend({ gameName: 'Phone', availability: 'mobile' }), friend({ gameName: 'Busy', availability: 'dnd' }), friend({ gameName: 'Zack', puuid: zack.puuid, summonerId: zack.summonerId })];
  mount(withSignals({ friends: ready([bob, amy, ...others]) }));
  act(() => btn('Invite')!.click());
  await settle();
  const players = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-inv-player')];
  expect(players().map((p) => p.textContent)).toEqual(['Bob#LAS', 'Amy#LAS']);
  const send = btn('Send invites')!;
  expect(send.disabled).toBe(true);
  act(() => players()[0]!.click());
  act(() => players()[1]!.click());
  expect(players().map((p) => p.getAttribute('aria-checked'))).toEqual(['true', 'true']);
  act(() => btn('Send invites')!.click());
  await settle();
  expect(JSON.parse(call('/lol-lobby/v2/lobby/invitations')![1].body)).toEqual([{ toSummonerId: 77 }, { toSummonerId: 78 }]);
  expect(root.querySelector('.rlc-invite-friends')).toBeNull();
});

test('a null lobby in the lobby phase does not break', () => {
  mount(withSignals({ lobby: ready(null) }));
  expect(root.querySelector('.rlc-lobby')).not.toBeNull();
  expect(root.querySelectorAll('.rlc-col')).toHaveLength(0);
});

test('profile splash becomes the background layer of the column', async () => {
  const lcu = withSignals({});
  lcu.profile = async (puuid) => (puuid === me.puuid ? { backgroundSkinId: 1001 } : null);
  lcu.game = { ...lcu.game, splash: async (skinId) => (skinId === 1001 ? '/lol-game-data/assets/ASSETS/annie_1.jpg' : null) };
  mount(lcu);
  await settle();
  await settle();
  const cols = root.querySelectorAll<HTMLElement>('.rlc-col');
  expect(cols[0]!.querySelector<HTMLElement>('.rlc-col-splash')!.style.backgroundImage).toContain('/lol-game-data/assets/ASSETS/annie_1.jpg');
  expect(cols[1]!.querySelector('.rlc-col-splash')).toBeNull();
});

test('without summonerName (Riot ID), the column shows the name fetched by puuid', async () => {
  const anon = leader({ summonerName: '' });
  const lcu = withSignals({ lobby: ready(lobby([anon])) });
  lcu.name = async (puuid) => (puuid === anon.puuid ? 'Fred' : null);
  mount(lcu);
  await settle();
  expect(root.querySelector('.rlc-col')!.textContent).toContain('Fred');
});

test('queued with the phase still Lobby (as the LCU does in normal queue), the bar shows the timer', () => {
  mount(withSignals({ gameflowPhase: ready('Lobby'), search: ready(search({ timeInQueue: 5 })) }));
  expect(root.querySelector('.rlc-bar-clock')!.textContent).toBe('0:05');
  expect(btn('Find match')).toBeUndefined();
});

test('a member who is not ready is dimmed with an ellipsis in the center', () => {
  const busy = member({ summonerName: 'Zack', ready: false });
  {
    mount(withSignals({ lobby: ready(lobby([me, busy], me)) }));
    const cols = [...root.querySelectorAll('.rlc-col:not([data-empty])')];
    expect(cols.map((c) => c.getAttribute('data-unready'))).toEqual([null, 'true']);
    expect(cols[1]!.querySelector('.rlc-col-wait')!.getAttribute('aria-label')).toBe('Not ready yet');
    expect(cols[0]!.querySelector('.rlc-col-wait')).toBeNull();
    act(() => render(null, root));
  }

  mount(withSignals({ lobby: ready(lobby([{ ...me, ready: false }, busy], me)), search: ready(search({ timeInQueue: 5 })) }));
  expect(root.querySelector('[data-unready]')).toBeNull();
});

test('Arena: team grid by LCU subteam and position, a free slot moves you there, invite in the bar', async () => {
  const self = leader({ summonerName: 'Fred', subteamIndex: 2, intraSubteamPosition: 3 });
  const other = member({ summonerName: 'Zack', subteamIndex: null as unknown as undefined });
  mount(withSignals({ lobby: ready(lobby([self, other], self, { gameMode: 'CHERRY', queueId: 1750, maxLobbySize: 18, showPositionSelector: false })) }));
  const teams = [...root.querySelectorAll('.rlc-arena-team')];
  expect(teams.map((s) => s.getAttribute('aria-label'))).toEqual(['Team 1', 'Team 2', 'Team 3', 'Team 4', 'Team 5', 'Team 6']);
  const names = (s: Element) => [...s.querySelectorAll('.rlc-col')].map((c) => c.querySelector('.rlc-col-nick')?.textContent ?? null);
  expect(names(teams[0]!)).toEqual(['Zack', null, null]);
  expect(names(teams[1]!)).toEqual([null, null, 'Fred']);
  expect(teams[1]!.getAttribute('data-mine')).toBe('true');
  expect(teams[1]!.textContent).toContain('1/3');
  expect(buttons().filter((b) => !b.closest('.ef-lobby-tools') && b.textContent?.includes('Invite'))).toHaveLength(1);
  expect(root.querySelector<HTMLButtonElement>('.ef-tool[data-kind="invite"]')!.disabled).toBe(true);
  act(() => teams[3]!.querySelectorAll<HTMLButtonElement>('.rlc-col-empty > button')[1]!.click());
  await settle();
  const put = call('/lol-lobby/v2/lobby/subteamData')!;
  expect(put[1].method).toBe('PUT');
  expect(JSON.parse(put[1].body)).toEqual({ subteamIndex: 4, intraSubteamPosition: 2 });
});

test('a friend dragged from the drawer and dropped on the lobby gets an invite; someone already in the lobby, or without invite permission, does not', () => {
  const drag = (type: 'dragover' | 'drop', id: number, types = ['application/x-rlc-friend']) => {
    const e = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(e, 'dataTransfer', { value: { types, getData: (k: string) => (k === 'application/x-rlc-friend' ? String(id) : ''), dropEffect: 'none' } });
    act(() => void root.querySelector('.rlc-lobby')!.dispatchEvent(e));
    return e;
  };
  const invites = () => fetchMock.mock.calls.filter((c) => c[0] === '/lol-lobby/v2/lobby/invitations').map((c) => JSON.parse(String(c[1].body)));
  mount(withSignals({}));
  expect(drag('dragover', 99, ['text/plain']).defaultPrevented).toBe(false);
  expect(drag('dragover', 99).defaultPrevented).toBe(true);
  expect(root.querySelector('.rlc-lobby')!.getAttribute('data-drop')).toBe('true');
  drag('drop', 99);
  expect(root.querySelector('.rlc-lobby')!.getAttribute('data-drop')).toBeNull();
  drag('drop', zack.summonerId);
  expect(invites()).toEqual([[{ toSummonerId: 99 }]]);

  render(null, root);
  fetchMock.mockClear();
  mount(withSignals({ lobby: ready(lobby([zack, me], zack)) }));
  expect(drag('dragover', 99).defaultPrevented).toBe(false);
  drag('drop', 99);
  expect(invites()).toEqual([]);
});

test('a pending invite takes the free slot with the name (by puuid) and "Invite sent"; accepted or already in the room, not', async () => {
  const data = lobby([me, zack]);
  data.invitations = [
    { invitationId: 'i1', toSummonerId: 7, toPuuid: 'p-bob', state: 'Pending', timestamp: '', toSummonerName: '', invitationType: 'invalid' as never },
    { invitationId: 'i2', toSummonerId: 8, toPuuid: zack.puuid, state: 'Pending', timestamp: '', toSummonerName: '', invitationType: 'invalid' as never },
    { invitationId: 'i3', toSummonerId: 9, toPuuid: 'p-sam', state: 'Accepted', timestamp: '', toSummonerName: '', invitationType: 'invalid' as never },
  ];
  const lcu = withSignals({ lobby: ready(data) });
  lcu.name = async (p) => (p === 'p-bob' ? 'Bob' : p === 'p-sam' ? 'Sam' : null);
  mount(lcu);
  await settle();
  const invited = [...root.querySelectorAll('.rlc-col-invited')];
  expect(invited).toHaveLength(1);
  expect(invited[0]!.textContent).toBe('BobInvite sent');
  expect(buttons().filter((b) => !b.closest('.ef-lobby-tools') && b.textContent?.includes('Invite'))).toHaveLength(3);
  expect(root.querySelector<HTMLButtonElement>('.ef-tool[data-kind="invite"]')!.disabled).toBe(false);
  expect(invited[0]!.parentElement!.querySelector('.rlc-col-invite')).not.toBeNull();
  expect(root.textContent).not.toContain('Sam');
});

test('invites card in the bar: everyone invited, with an ellipsis (waiting), ✓ (joined) and X (declined)', async () => {
  const data = lobby([me, zack]);
  const inv = (toPuuid: string, state: string) => ({ invitationId: toPuuid, toSummonerId: 0, toPuuid, state, timestamp: '', toSummonerName: '', invitationType: 'invalid' }) as never;
  data.invitations = [inv(me.puuid, 'Accepted'), inv('p1', 'Pending'), inv('p2', 'Pending'), inv('p3', 'Pending'), inv('p4', 'Pending'), inv('p5', 'Pending'), inv('p6', 'Accepted'), inv('p7', 'Declined')];
  const lcu = withSignals({ lobby: ready(data) });
  lcu.name = async (p) => `Player ${p}`;
  mount(lcu);
  const letter = btn('Invites: 7')!;
  expect(letter.textContent).toBe('5');
  act(() => letter.click());
  await settle();
  const rows = [...root.querySelectorAll('.rlc-inv-row')];
  expect(rows.map((r) => r.getAttribute('data-status'))).toEqual(['pending', 'pending', 'pending', 'pending', 'pending', 'joined', 'declined']);
  expect(rows[6]!.getAttribute('aria-label')).toBe('Player p7 · Declined');
  expect(rows[0]!.querySelectorAll('.rlc-inv-dots i')).toHaveLength(3);
});

test('no invites, no card', () => {
  mount(withSignals({}));
  expect(btn('Invites: 0')).toBeUndefined();
  expect(root.querySelector('.rlc-inv')).toBeNull();
});

test('invite again: someone who declined or did not answer gets another invite; someone who joined does not', async () => {
  const data = lobby([me, zack]);
  const inv = (toPuuid: string, toSummonerId: number, state: string) => ({ invitationId: toPuuid, toSummonerId, toPuuid, state, timestamp: '', toSummonerName: '', invitationType: 'invalid' }) as never;
  data.invitations = [inv('p1', 11, 'Declined'), inv('p2', 12, 'Pending'), inv('p3', 13, 'Accepted')];
  const lcu = withSignals({ lobby: ready(data) });
  lcu.name = async (p) => `Player ${p}`;
  mount(lcu);
  act(() => btn('Invites: 3')!.click());
  await settle();
  expect(btn('Invite again: Player p3')).toBeUndefined();
  act(() => btn('Invite again: Player p1')!.click());
  await settle();
  const sent = fetchMock.mock.calls.filter((c) => c[0] === '/lol-lobby/v2/lobby/invitations');
  expect(sent).toHaveLength(1);
  expect(JSON.parse(sent[0]![1].body as string)).toEqual([{ toSummonerId: 11, toPuuid: 'p1' }]);
});

test('invite again: only for those who can invite', async () => {
  const data = lobby([me, zack], zack);
  data.invitations = [{ invitationId: 'i', toSummonerId: 11, toPuuid: 'p1', state: 'Declined', timestamp: '', toSummonerName: '', invitationType: 'invalid' } as never];
  mount(withSignals({ lobby: ready(data) }));
  act(() => btn('Invites: 1')!.click());
  await settle();
  expect(root.querySelector('.rlc-inv-again')).toBeNull();
});

test('your card has the banner button and your banner; the other cards do not', () => {
  mount(withSignals({}));
  const cols = root.querySelectorAll<HTMLElement>('.rlc-col');
  expect(cols[0]!.dataset.efBanner).toBe('ef-xaihi');
  expect(cols[0]!.querySelector('.ef-bn-button')).not.toBeNull();
  expect(cols[1]!.querySelector('.ef-bn-button')).toBeNull();
});

const rightClick = (el: Element) => act(() => void el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 300, clientY: 200 })));
const menuItems = () => [...root.querySelectorAll('.rlc-menu[data-floating] button')].map((b) => b.textContent);
const menuItem = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-menu[data-floating] button')].find((b) => b.textContent === text)!;

test('right click on a teammate (not leader): friend request, block with confirmation, View profile', async () => {
  const ana = leader({ summonerName: 'Ana' });
  const mine = member({ summonerName: 'Zack' });
  mount(withSignals({ lobby: ready(lobby([ana, mine], mine)) }));
  const cols = root.querySelectorAll('.rlc-col');
  rightClick(cols[1]!);
  expect(menuItems()).toEqual([]);
  rightClick(cols[0]!);
  expect(menuItems()).toEqual(['Send friend request', 'Block', 'View profile']);
  act(() => menuItem('View profile').click());
  expect(profileRequest.value).toBe(ana.puuid);
  profileRequest.value = null;
  expect(menuItems()).toEqual([]);
  rightClick(cols[0]!);
  act(() => menuItem('Send friend request').click());
  expect(JSON.parse(call('/lol-chat/v2/friend-requests')![1].body)).toEqual({ direction: 'out', puuid: ana.puuid });
  await settle();
  rightClick(cols[0]!);
  expect(menuItems()).toEqual(['Block', 'View profile']);
  act(() => menuItem('Block').click());
  expect(call('/lol-chat/v1/blocked-players')).toBeUndefined();
  expect(root.querySelector('[role="dialog"]')!.textContent).toContain('Block this player? Ana');
  act(() => root.querySelector<HTMLButtonElement>('[role="dialog"] button[data-variant="primary"]')!.click());
  expect(JSON.parse(call('/lol-chat/v1/blocked-players')![1].body)).toEqual({ summonerId: ana.summonerId, puuid: ana.puuid });
});

test('right click as leader: owner tools and View profile; a friend gets no friend request; your own card has no menu', () => {
  mount(withSignals({ friends: ready([friend({ puuid: zack.puuid })]) }));
  const cols = root.querySelectorAll('.rlc-col');
  rightClick(cols[0]!);
  expect(menuItems()).toEqual([]);
  rightClick(cols[1]!);
  expect(menuItems()).toEqual(['Promote to leader', 'Kick', 'Allow invites', 'View profile']);
  act(() => menuItem('Promote to leader').click());
  expect(call(`/lol-lobby/v2/lobby/members/${zack.summonerId}/promote`)![1]).toEqual({ method: 'POST' });
  act(() => root.querySelectorAll<HTMLButtonElement>('.rlc-col-menu')[0]!.click());
  expect([...root.querySelectorAll('.rlc-menu button')].map((b) => b.textContent)).toEqual(['Promote to leader', 'Kick', 'Allow invites', 'View profile']);
});

test('right click as leader while in queue: no owner tools, like the client', () => {
  mount(withSignals({ gameflowPhase: ready('Matchmaking'), search: ready(search({ timeInQueue: 5 })) }));
  rightClick(root.querySelectorAll('.rlc-col')[1]!);
  expect(menuItems()).toEqual(['Send friend request', 'Block', 'View profile']);
});
