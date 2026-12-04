import { readFileSync } from 'node:fs';
import { signal } from '@preact/signals';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../i18n';
import type { Lcu } from '../lcu';
import { fakeLcu, friend, ready } from '../test/fixtures';
import { DEFAULT_PREFS, prefs } from './prefs';
import { RightColumn } from './RightColumn';
import { Wallet } from './Wallet';

let root: HTMLElement;
beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  render(null, root);
  root.remove();
  delete window.DataStore;
  vi.unstubAllGlobals();
  prefs.value = DEFAULT_PREFS;
});

const withValues = (values: Partial<Record<keyof Lcu, unknown>>) => {
  const lcu = fakeLcu();
  for (const [k, v] of Object.entries(values)) (lcu[k as keyof Lcu] as { value: unknown }).value = v;
  return lcu;
};
const me = { gameName: 'Fred', gameTag: 'TAG', icon: 29, availability: 'chat', statusMessage: 'hi', lol: { level: '312' } };
function fakeStore(initial: Record<string, unknown> = {}) {
  const data = new Map(Object.entries(initial));
  window.DataStore = { has: (k) => data.has(k), get: (k) => data.get(k), set: (k, v) => void data.set(k, v), remove: (k) => void data.delete(k) };
  return data;
}
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const titles = () => [...root.querySelectorAll('.rlc-rc-group-title')].map((g) => g.textContent!.replace(/\s+/g, ' ').trim());
const names = () => [...root.querySelectorAll('.rlc-rc-fname')].map((n) => n.textContent);
const hover = (type: 'mouseenter' | 'mouseleave', sel = '.rlc-rc-friend') => act(() => void root.querySelector(sel)!.dispatchEvent(new MouseEvent(type)));
const noop = () => {};

test('collapsed: my icon and only the friends who are not offline, playing first', () => {
  const lcu = withValues({
    chatMe: ready(me),
    friends: ready([
      friend({ gameName: 'Away', availability: 'away' }),
      friend({ gameName: 'Off', availability: 'offline' }),
      friend({ gameName: 'Playing', availability: 'dnd', lol: { gameStatus: 'inGame' } as never }),
      friend({ gameName: 'Online', availability: 'chat' }),
    ]),
  });
  act(() => render(<RightColumn lcu={lcu} open={false} onOpen={noop} onClose={noop} />, root));
  expect(root.querySelector('.rlc-rc-me img')!.getAttribute('src')).toBe('/lol-game-data/assets/v1/profile-icons/29.jpg');
  expect([...root.querySelectorAll('.rlc-rc-list .rlc-rc-avatar')].map((a) => a.getAttribute('aria-label'))).toEqual(['Playing', 'Online', 'Away']);
  expect(root.querySelector('.rlc-rc')!.getAttribute('data-open')).toBeNull();
});

test('my icon, add friend and chat are the same elements open and closed; avatars in the same cell', () => {
  const lcu = withValues({ chatMe: ready(me), friends: ready([friend({ gameName: 'Online', availability: 'chat' })]) });
  act(() => render(<RightColumn lcu={lcu} open={false} onOpen={noop} onClose={noop} onChat={noop} />, root));
  const fixed = ['.rlc-rc-me', '.rlc-rc-tool', '.rlc-rc-chatbtn'].map((s) => root.querySelector(s));
  expect(root.querySelector('.rlc-rc-list .rlc-rc-avatar')!.classList.contains('rlc-rc-cell')).toBe(true);
  act(() => render(<RightColumn lcu={lcu} open onOpen={noop} onClose={noop} onChat={noop} />, root));
  expect(['.rlc-rc-me', '.rlc-rc-tool', '.rlc-rc-chatbtn'].map((s) => root.querySelector(s))).toEqual(fixed);
  expect(root.querySelector('.rlc-rc-friend .rlc-rc-avatar')!.classList.contains('rlc-rc-cell')).toBe(true);
});

test('expanded: client folders with online/total, offline in the Offline folder and what each one is doing', () => {
  const lcu = withValues({
    chatMe: ready(me),
    queues: ready([{ id: 420, name: 'Ranked Solo/Duo' }]),
    friendGroups: ready([{ id: 0, name: '**Default', priority: 4 }, { id: 1, name: 'mom', priority: 5 }, { id: 2, name: 'empty', priority: 1 }]),
    friends: ready([
      friend({ gameName: 'Playing', availability: 'dnd', groupId: 0, lol: { gameStatus: 'inGame', gameQueueType: 'RANKED_SOLO_5x5', queueId: '420' } as never }),
      friend({ gameName: 'Off', availability: 'offline', groupId: 0 }),
      friend({ gameName: 'Phone', availability: 'mobile', groupId: 0 }),
      friend({ gameName: 'Disc', availability: 'offline', groupId: 0, discordOnlineStatus: 'online' } as never),
      friend({ gameName: 'Mom', availability: 'offline', groupId: 1 }),
    ]),
  });
  act(() => render(<RightColumn lcu={lcu} open onOpen={noop} onClose={noop} />, root));
  expect(root.querySelector('.rlc-rc-name')!.textContent).toBe('Fred#TAG');
  expect(titles()).toEqual(['mom 0/1', 'General 1/4', 'empty 0/0', 'Offline 1']);
  expect(names()).toEqual(['Playing', 'Phone', 'Disc']);
  expect([...root.querySelectorAll('.rlc-rc-friend-main small')].map((s) => s.textContent)).toEqual(['In game · Ranked Solo/Duo', 'On mobile', 'Online on Discord']);
  const open = (title: string) => act(() => [...root.querySelectorAll<HTMLButtonElement>('.rlc-rc-group-title')].find((b) => b.textContent!.startsWith(title))!.click());
  open('mom');
  open('Offline');
  expect(names()).toEqual(['Mom', 'Playing', 'Phone', 'Disc', 'Off']);
});

test('friends in a game that can be watched get an eye button to spectate; right click still opens the friend menu', () => {
  const watched: string[] = [];
  const lcu = withValues({
    chatMe: ready(me),
    friendGroups: ready([{ id: 0, name: '**Default', priority: 4 }]),
    friends: ready([
      friend({ gameName: 'Live', availability: 'dnd', groupId: 0, lol: { gameStatus: 'inGame', isObservable: 'ALL', spectatorKey: 'k' } as never }),
      friend({ gameName: 'Hidden', availability: 'dnd', groupId: 0, lol: { gameStatus: 'inGame', isObservable: 'NONE', spectatorKey: 'k' } as never }),
      friend({ gameName: 'Picking', availability: 'dnd', groupId: 0, lol: { gameStatus: 'championSelect' } as never }),
    ]),
  });
  const menu = vi.fn();
  act(() => render(<RightColumn lcu={lcu} open onOpen={noop} onClose={noop} onWatch={(f) => watched.push(f.gameName)} menuFor={() => <button type="button" class="rlc-col-menu" onClick={menu} />} />, root));
  const eyes = [...root.querySelectorAll<HTMLButtonElement>('.rlc-rc-watch')];
  expect(eyes.map((b) => b.getAttribute('aria-label'))).toEqual(['Spectate · Live']);
  act(() => eyes[0]!.click());
  expect(watched).toEqual(['Live']);
  act(() => void root.querySelector('.rlc-rc-friend')!.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })));
  expect(menu).toHaveBeenCalledTimes(1);
});

test('search filters across all folders and opens those with results', () => {
  const lcu = withValues({
    chatMe: ready(me),
    friendGroups: ready([{ id: 0, name: '**Default', priority: 4 }, { id: 1, name: 'mom', priority: 5 }]),
    friends: ready([friend({ gameName: 'Zack', availability: 'chat', groupId: 1 }), friend({ gameName: 'Zachary', availability: 'offline', groupId: 0 }), friend({ gameName: 'Ana', availability: 'offline', groupId: 0 })]),
  });
  act(() => render(<RightColumn lcu={lcu} open onOpen={noop} onClose={noop} />, root));
  const search = root.querySelector<HTMLInputElement>('.rlc-rc-search')!;
  act(() => {
    search.value = 'za';
    search.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(names()).toEqual(['Zack', 'Zachary']);
});

test('folders opened and closed by hand are remembered across openings', () => {
  const store = fakeStore();
  const lcu = withValues({
    chatMe: ready(me),
    friendGroups: ready([{ id: 0, name: '**Default', priority: 4 }]),
    friends: ready([friend({ gameName: 'Online', availability: 'chat', groupId: 0 }), friend({ gameName: 'Off', availability: 'offline', groupId: 0 })]),
  });
  act(() => render(<RightColumn lcu={lcu} open onOpen={noop} onClose={noop} />, root));
  const [general, offline] = root.querySelectorAll<HTMLButtonElement>('.rlc-rc-group-title');
  act(() => general!.click());
  act(() => offline!.click());
  expect(names()).toEqual(['Off']);
  expect(store.get('rlc.friendFolders')).toEqual({ '0': false, offline: true });
  render(null, root);
  act(() => render(<RightColumn lcu={lcu} open onOpen={noop} onClose={noop} />, root));
  expect(names()).toEqual(['Off']);
  expect(root.querySelector('.rlc-rc-group-title')!.getAttribute('aria-expanded')).toBe('false');
});

test('hovering opens and leaving closes; with the chat open the drawer does not open', () => {
  const onOpen = vi.fn();
  const onClose = vi.fn();
  act(() => render(<RightColumn lcu={withValues({ chatMe: ready(me) })} open={false} onOpen={onOpen} onClose={onClose} />, root));
  hover('mouseenter', '.rlc-rc');
  expect(onOpen).toHaveBeenCalledOnce();
  hover('mouseleave', '.rlc-rc');
  expect(onClose).toHaveBeenCalledOnce();
  act(() => render(<RightColumn lcu={withValues({ chatMe: ready(me) })} open onOpen={onOpen} onClose={onClose} chatOpen onChat={noop} />, root));
  hover('mouseenter', '.rlc-rc');
  expect(onOpen).toHaveBeenCalledOnce();
  expect(root.querySelector('.rlc-rc')!.getAttribute('data-open')).toBeNull();
});

test('in champ select the drawer does not open; the chat button remains', () => {
  const onOpen = vi.fn();
  const onChat = vi.fn();
  const lcu = withValues({ chatMe: ready(me), gameflowPhase: ready('ChampSelect') });
  act(() => render(<RightColumn lcu={lcu} open onOpen={onOpen} onClose={noop} onChat={onChat} />, root));
  hover('mouseenter', '.rlc-rc');
  expect(onOpen).not.toHaveBeenCalled();
  expect(root.querySelector('.rlc-rc')!.getAttribute('data-open')).toBeNull();
  act(() => root.querySelector<HTMLButtonElement>('.rlc-rc-chatbtn')!.click());
  expect(onChat).toHaveBeenCalledOnce();
});

test('open drawer: text left-aligned, ⋯ after the name and the avatar cell last', () => {
  const css = readFileSync('src/ui/css/social.css', 'utf8');
  expect(css).not.toMatch(/\.rlc-rc[^{]*\{[^}]*text-align: right/);
  expect(css).toMatch(/\.rlc-rc-label \{[^}]*text-align: left/);
  const lcu = withValues({ chatMe: ready(me), friends: ready([friend({ gameName: 'Online', availability: 'chat' })]) });
  act(() => render(<RightColumn lcu={lcu} open onOpen={noop} onClose={noop} menuFor={() => <button class="rlc-col-menu" />} />, root));
  const label = root.querySelector('.rlc-rc-friend .rlc-rc-label')!;
  expect([...label.children].map((c) => c.className)).toEqual(['rlc-rc-friend-main', 'rlc-col-menu']);
  expect(root.querySelector('.rlc-rc-friend')!.lastElementChild!.classList.contains('rlc-rc-cell')).toBe(true);
});

test('clicking my icon or my name opens the profile', () => {
  const onProfile = vi.fn();
  act(() => render(<RightColumn lcu={withValues({ chatMe: ready(me) })} open onOpen={noop} onClose={noop} onProfile={onProfile} />, root));
  act(() => root.querySelector<HTMLButtonElement>('.rlc-rc-me')!.click());
  act(() => root.querySelector<HTMLButtonElement>('.rlc-rc-name')!.click());
  expect(onProfile).toHaveBeenCalledTimes(2);
});

test('hover card on a friend in a game: Riot ID, message, queue, champion, time and rank', async () => {
  const ranked = { queueMap: { RANKED_SOLO_5x5: { tier: 'GOLD', division: 'II', leaguePoints: 40 } } };
  vi.stubGlobal('fetch', vi.fn(async (url: string) => (url.startsWith('/lol-ranked/v1/ranked-stats/') ? new Response(JSON.stringify(ranked), { status: 200 }) : new Response(null, { status: 404 }))));
  const lcu = withValues({
    chatMe: ready(me),
    queues: ready([{ id: 420, name: 'Ranked Solo/Duo' }]),
    friendGroups: ready([{ id: 0, name: '**Default', priority: 4 }]),
    friends: ready([
      friend({
        id: 'z@pvp', gameName: 'Zack', gameTag: 'BR1', groupId: 0, availability: 'dnd', statusMessage: 'mid only',
        lol: { gameStatus: 'inGame', queueId: '420', championId: '103', timeStamp: String(Date.now() - 754_000), level: '408' } as never,
      }),
    ]),
  });
  lcu.game = { ...lcu.game, champions: async () => new Map([[103, { id: 103, name: 'Ahri', icon: '/ahri.png', roles: [] }]]) };
  act(() => render(<RightColumn lcu={lcu} open onOpen={noop} onClose={noop} />, root));
  hover('mouseenter');
  await settle();
  await settle();
  const card = root.querySelector('.rlc-fcard')!;
  expect(card.textContent).toContain('Zack#BR1');
  expect(card.textContent).toContain('mid only');
  expect(card.querySelector('.rlc-fcard-state')!.textContent).toBe('In gameRanked Solo/Duo');
  expect(card.querySelector('.rlc-fcard-game')!.textContent).toContain('Ahri');
  expect(card.querySelector('.rlc-fcard-game img')!.getAttribute('src')).toBe('/ahri.png');
  expect(card.querySelector('time')!.textContent).toBe('12:34');
  expect(card.querySelector('.rlc-rank')!.textContent).toContain('Gold II 40');
  hover('mouseleave');
  expect(root.querySelector('.rlc-fcard')).toBeNull();
});

test('offline friend card shows when last seen and the solo/duo rank from presence', () => {
  fakeStore({ 'rlc.friendFolders': { offline: true } });
  const lcu = withValues({
    chatMe: ready(me),
    friendGroups: ready([{ id: 0, name: '**Default', priority: 4 }]),
    friends: ready([friend({ gameName: 'Vanished', groupId: 0, availability: 'offline', lastSeenOnlineTimestamp: String(Date.now() - 3 * 3600_000), lol: { rankedLeagueTier: 'PLATINUM', rankedLeagueDivision: 'IV' } as never })]),
  });
  act(() => render(<RightColumn lcu={lcu} open onOpen={noop} onClose={noop} />, root));
  hover('mouseenter');
  const card = root.querySelector('.rlc-fcard')!;
  expect(card.querySelector('.rlc-fcard-state')!.textContent).toBe('Offline');
  expect(card.querySelector('.rlc-fcard-seen')!.textContent).toBe('Last seen 3 hours ago');
  expect(card.querySelector('.rlc-rank')!.textContent).toBe('Solo/Duo • Platinum IV');
});

test('wallet: only the requested currencies, formatted and with an icon; missing ones do not appear', () => {
  const lcu = withValues({ wallet: ready({ lol_blue_essence: 12450, RP: 1380 }), orangeEssence: ready({ count: 320 }) });
  act(() => render(<Wallet lcu={lcu} show={['be', 'rp']} />, root));
  expect([...root.querySelectorAll('.rlc-cur')].map((c) => c.textContent)).toEqual(['12,450', '1,380']);
  expect(root.querySelector('.rlc-cur img')!.getAttribute('src')).toContain('icon-be');
  render(null, root);
  act(() => render(<Wallet lcu={lcu} show={['oe']} />, root));
  expect([...root.querySelectorAll('.rlc-cur')].map((c) => c.textContent)).toEqual(['320']);
  render(null, root);
  act(() => render(<Wallet lcu={withValues({ wallet: ready(null), orangeEssence: ready(null) })} show={['be', 'rp', 'oe']} />, root));
  expect(root.querySelector('.rlc-cur')).toBeNull();
});

test('pinned: open without hovering, also with the chat open, and hovering does not request opening', () => {
  prefs.value = { ...DEFAULT_PREFS, socialPinned: true };
  const onOpen = vi.fn();
  const lcu = withValues({ chatMe: ready(me), friends: ready([friend({ gameName: 'Online', availability: 'chat' })]) });
  act(() => render(<RightColumn lcu={lcu} open={false} onOpen={onOpen} onClose={noop} chatOpen onChat={noop} />, root));
  const rc = root.querySelector('.rlc-rc')!;
  expect(rc.getAttribute('data-open')).toBe('true');
  expect(rc.getAttribute('data-pinned')).toBe('true');
  expect(names()).toEqual(['Online']);
  hover('mouseenter', '.rlc-rc');
  expect(onOpen).not.toHaveBeenCalled();
});

test('pinned: collapses in champ select (without opening on hover) and comes back open afterwards', () => {
  prefs.value = { ...DEFAULT_PREFS, socialPinned: true };
  const phase = signal(ready('ChampSelect')) as Lcu['gameflowPhase'];
  const lcu = fakeLcu({ gameflowPhase: phase });
  lcu.chatMe.value = ready(me) as never;
  const onOpen = vi.fn();
  act(() => render(<RightColumn lcu={lcu} open={false} onOpen={onOpen} onClose={noop} onChat={noop} />, root));
  const rc = () => root.querySelector('.rlc-rc')!;
  expect(rc().getAttribute('data-open')).toBeNull();
  expect(rc().getAttribute('data-pinned')).toBeNull();
  hover('mouseenter', '.rlc-rc');
  expect(onOpen).not.toHaveBeenCalled();
  expect(root.querySelector('.rlc-rc-chatbtn')).not.toBeNull();
  act(() => void (phase.value = ready('InProgress')));
  expect(rc().getAttribute('data-open')).toBe('true');
  expect(rc().getAttribute('data-pinned')).toBe('true');
});

test('the pin in the header toggles the pinned drawer instantly and stores the preference', () => {
  const store = fakeStore();
  act(() => render(<RightColumn lcu={withValues({ chatMe: ready(me) })} open onOpen={noop} onClose={noop} />, root));
  const pin = () => root.querySelector<HTMLButtonElement>('.rlc-rc-me-row .rlc-rc-pin')!;
  expect(pin().getAttribute('aria-pressed')).toBe('false');
  expect(pin().getAttribute('aria-label')).toBe('Keep the friends list open');
  act(() => pin().click());
  expect(prefs.value.socialPinned).toBe(true);
  expect((store.get('rlc.prefs') as { socialPinned: boolean }).socialPinned).toBe(true);
  expect(pin().getAttribute('aria-pressed')).toBe('true');
  expect(root.querySelector('.rlc-rc')!.getAttribute('data-pinned')).toBe('true');
  act(() => pin().click());
  expect(prefs.value.socialPinned).toBe(false);
  expect(root.querySelector('.rlc-rc')!.getAttribute('data-pinned')).toBeNull();
});

test('the width reserved for the strip comes from --rlc-social-w: 56 px unpinned, 300 px pinned; pill and chat follow along', () => {
  const css = readFileSync('src/ui/css/social.css', 'utf8');
  expect(css).toMatch(/\.rlc-app \{ --rlc-social-w: 56px; \}/);
  expect(css).toMatch(/\.rlc-app\[data-social='pinned'\] \{ --rlc-social-w: 300px; \}/);
  expect(css).toMatch(/\.rlc-rc \{[^}]*width: var\(--rlc-social-w\)/);
  expect(css).toMatch(/\.rlc-qpill \{ right: calc\(var\(--rlc-social-w\)/);
  expect(css).toMatch(/\.rlc-chat-dock \{ right: calc\(var\(--rlc-social-w\)/);
});

test('the open header uses the splash of my profile background and switches when the background changes', async () => {
  class Img { src = ''; decode = async () => {}; }
  vi.stubGlobal('Image', Img);
  vi.stubGlobal('fetch', vi.fn(async (url: string) => (url === '/lol-summoner/v1/current-summoner/summoner-profile' ? new Response(JSON.stringify({ backgroundSkinId: 40067 }), { status: 200 }) : new Response(null, { status: 404 }))));
  let emit: (uri: string, t: string, d: unknown) => void = () => {};
  const lcu = withValues({ chatMe: ready(me) });
  lcu.game = { ...lcu.game, splash: async (id?: number) => `/splash/${id ?? 'default'}.jpg` };
  lcu.events = { onPrefix: (_p, fn) => ((emit = fn), () => {}) };
  act(() => render(<RightColumn lcu={lcu} open={false} onOpen={noop} onClose={noop} />, root));
  await settle();
  expect(root.querySelector('.rlc-rc-banner')).toBeNull();
  act(() => render(<RightColumn lcu={lcu} open onOpen={noop} onClose={noop} />, root));
  for (let i = 0; i < 6; i++) await settle();
  const banner = () => root.querySelector<HTMLElement>('.rlc-rc-me-row .rlc-rc-banner')?.style.backgroundImage;
  expect(banner()).toBe('url("/splash/40067.jpg")');
  act(() => emit('/lol-summoner/v1/current-summoner/summoner-profile', 'Update', { backgroundSkinId: 266001 }));
  for (let i = 0; i < 6; i++) await settle();
  expect(banner()).toBe('url("/splash/266001.jpg")');
});

test('folders: right-click opens the menu; General only creates and reorders; rename, delete (with confirmation), move up and create', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetchMock);
  const groups = [{ id: 0, name: '**Default', priority: 4, isMetaGroup: false }, { id: 1, name: 'mom', priority: 5, isMetaGroup: false }, { id: 2, name: 'duo', priority: 1, isMetaGroup: false }];
  const lcu = withValues({ chatMe: ready(me), friendGroups: ready(groups), friends: ready([friend({ gameName: 'Zack', availability: 'chat', groupId: 2 })]) });
  const refresh = vi.fn(async () => {});
  lcu.friendGroups.refresh = refresh;
  act(() => render(<RightColumn lcu={lcu} open onOpen={noop} onClose={noop} />, root));
  const head = (title: string) => [...root.querySelectorAll<HTMLElement>('.rlc-rc-group-head')].find((h) => h.querySelector('.rlc-rc-group-title')!.textContent!.startsWith(title))!;
  const menu = (title: string) => {
    act(() => void head(title).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })));
    return [...root.querySelectorAll<HTMLButtonElement>('.rlc-menu button')];
  };
  const pick = (title: string, label: string) => {
    const item = menu(title).find((b) => b.textContent === label)!;
    act(() => item.click());
  };
  const calls = () => fetchMock.mock.calls.map((c) => [c[1]?.method ?? 'GET', c[0], c[1]?.body ? JSON.parse(String(c[1].body)) : undefined]);

  expect(menu('General').map((b) => b.textContent)).toEqual(['New folder', 'Move up', 'Move down']);
  act(() => root.querySelector<HTMLElement>('.rlc-menu-backdrop')!.click());
  expect(menu('duo').map((b) => b.textContent)).toEqual(['New folder', 'Rename folder', 'Move up', 'Delete folder']);
  act(() => root.querySelector<HTMLElement>('.rlc-menu-backdrop')!.click());

  pick('duo', 'Move up');
  await act(async () => {});
  expect(calls().at(-1)).toEqual(['PUT', '/lol-chat/v1/friend-groups/order', { groups: ['mom', 'duo', '**Default'] }]);

  pick('duo', 'Rename folder');
  const input = () => root.querySelector<HTMLInputElement>('.rlc-move-friend input')!;
  const type = (v: string) => act(() => {
    input().value = v;
    input().dispatchEvent(new Event('input', { bubbles: true }));
  });
  type('Mom');
  expect(root.querySelector<HTMLButtonElement>('.rlc-move-friend [type="submit"]')!.disabled).toBe(true);
  type('duoq');
  await act(async () => void root.querySelector<HTMLFormElement>('.rlc-move-friend')!.requestSubmit());
  expect(calls().at(-1)).toEqual(['PUT', '/lol-chat/v1/friend-groups/2', { ...groups[2], name: 'duoq' }]);
  await act(async () => void (await new Promise((r) => setTimeout(r, 0))));
  expect(root.querySelector('.rlc-move-friend')).toBeNull();

  pick('duo', 'Delete folder');
  expect(root.querySelector('.rlc-veil p')!.textContent).toBe('Delete the folder duo? Its friends move to General.');
  expect(calls().some((c) => c[0] === 'DELETE')).toBe(false);
  act(() => root.querySelector<HTMLButtonElement>('.rlc-veil [data-variant="primary"]')!.click());
  expect(calls().at(-1)).toEqual(['DELETE', '/lol-chat/v1/friend-groups/2', undefined]);
  refresh.mockClear();
  await act(async () => void (await new Promise((r) => setTimeout(r, 0))));
  expect(refresh).toHaveBeenCalled();

  pick('General', 'New folder');
  type('clash');
  await act(async () => void root.querySelector<HTMLFormElement>('.rlc-move-friend')!.requestSubmit());
  expect(calls().at(-1)).toEqual(['POST', '/lol-chat/v1/friend-groups', { name: 'clash' }]);
  vi.unstubAllGlobals();
});
