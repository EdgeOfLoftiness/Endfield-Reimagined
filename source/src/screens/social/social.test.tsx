import { render } from 'preact';
import { act } from 'preact/test-utils';
import { signal } from '@preact/signals';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Lcu } from '../../lcu';
import { DEFAULT_PREFS, prefs } from '../../shell/prefs';
import { fakeLcu, friend, ready } from '../../test/fixtures';
import { ChatDock, ChatWindow, messageTime } from './Chat';
import { ContextChat, roomChatOpen } from './ContextChat';
import { openParty } from './FriendCard';
import { AddFriend, FriendRequests, StatusEditor } from './FriendTools';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
let emit: (uri: string, type: string, data: unknown) => void;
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
});

const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const btn = (text: string, scope: ParentNode = root) => [...scope.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === text || b.getAttribute('aria-label') === text);
const calls = (url: string) => fetchMock.mock.calls.filter((c) => c[0] === url);
const type = (el: HTMLInputElement | HTMLSelectElement, value: string) =>
  act(() => {
    el.value = value;
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
const key = (el: HTMLElement, k: string) => act(() => void el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })));

function withValues(values: Partial<Record<keyof Lcu, unknown>> = {}) {
  const lcu = fakeLcu();
  const listeners: Array<{ prefix: string; fn: (u: string, t: string, d: unknown) => void }> = [];
  lcu.events = { onPrefix: (prefix, fn) => (listeners.push({ prefix, fn }), () => {}) };
  emit = (uri, t, d) => listeners.filter((l) => uri.startsWith(l.prefix)).forEach((l) => l.fn(uri, t, d));
  for (const [k, v] of Object.entries(values)) (lcu[k as keyof Lcu] as { value: unknown }).value = v;
  return lcu;
}
const msg = (id: string, body: string, fromPuuid = 'zack', timestamp = '2026-10-05T14:20:00.000Z') => ({ id, body, fromPuuid, timestamp, type: 'chat' });

test('chat window: loads the history, receives a new message by event and sends with Enter', async () => {
  fetchMock.mockImplementation(async (url: string) => (url === '/lol-chat/v1/conversations/zack%40pvp.net/messages' ? new Response(JSON.stringify([msg('m1', 'wanna play one?')]), { status: 200 }) : new Response(null, { status: 204 })));
  const lcu = withValues({ chatMe: ready({ puuid: 'me' }) });
  act(() => render(<ChatWindow lcu={lcu} conversationId="zack@pvp.net" title="Zack" onClose={() => {}} />, root));
  await settle();
  expect(root.querySelector('.rlc-chat-msgs')!.textContent).toContain('wanna play one?');
  act(() => emit('/lol-chat/v1/conversations/zack@pvp.net/messages/m2', 'Create', msg('m2', '<b>5 min</b>', 'me')));
  const mine = [...root.querySelectorAll('.rlc-chat-msg[data-mine="true"]')];
  expect(mine.map((m) => m.textContent)).toEqual([expect.stringContaining('<b>5 min</b>')]);
  expect(root.querySelector('.rlc-chat-msgs b')).toBeNull();
  const input = root.querySelector<HTMLInputElement>('.rlc-chat-input')!;
  type(input, 'deal');
  key(input, 'Enter');
  expect(JSON.parse(calls('/lol-chat/v1/conversations/zack%40pvp.net/messages').find((c) => c[1]?.method === 'POST')![1].body)).toEqual({ body: 'deal', type: 'chat' });
});

test('dock: recent conversations first, unread dot, clicking activates and — minimizes', () => {
  const lcu = withValues({
    conversations: ready([
      { id: 'a', gameName: 'Zack', unreadMessageCount: 0, type: 'chat', lastMessage: { timestamp: '2026-10-01T10:00:00Z', body: 'old' } },
      { id: 'b', gameName: 'Jane', unreadMessageCount: 2, type: 'chat', lastMessage: { timestamp: '2026-10-05T10:00:00Z', body: 'ready?' } },
      { id: 'room@lol-pre-game', unreadMessageCount: 0, type: 'customGame' },
    ]),
  });
  const onActivate = vi.fn();
  const onClose = vi.fn();
  act(() => render(<ChatDock lcu={lcu} open active="a" onActivate={onActivate} onClose={onClose} />, root));
  const items = [...root.querySelectorAll('.rlc-chat-item')];
  expect(items.map((t) => t.querySelector('b')!.textContent)).toEqual(['Jane', 'Zack']);
  expect(items[0]!.textContent).toContain('ready?');
  expect(items[0]!.getAttribute('data-unread')).toBe('true');
  expect(items[1]!.getAttribute('aria-pressed')).toBe('true');
  expect(root.querySelector('.rlc-chat-window')!.getAttribute('aria-label')).toBe('Zack');
  act(() => (items[0] as HTMLButtonElement).click());
  expect(onActivate).toHaveBeenCalledWith('b');
  expect(root.querySelector('.rlc-chat-list .rlc-winbtn')).toBeNull();
});

test('dock: clicking the open conversation only closes it; the X removes it from the list (DELETE), and is hidden with an unread message', async () => {
  const lcu = withValues({
    conversations: ready([
      { id: 'a@pvp.net', gameName: 'Zack', unreadMessageCount: 0, type: 'chat' },
      { id: 'b@pvp.net', gameName: 'Jane', unreadMessageCount: 2, type: 'chat' },
      { id: 'c@pvp.net', gameName: 'Bob', unreadMessageCount: 1, isMuted: true, type: 'chat' },
    ]),
  });
  const onActivate = vi.fn();
  act(() => render(<ChatDock lcu={lcu} open active="a@pvp.net" onActivate={onActivate} onClose={vi.fn()} />, root));
  const item = (name: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-chat-item')].find((b) => b.textContent!.includes(name))!;
  act(() => item('Zack').click());
  expect(onActivate).toHaveBeenLastCalledWith(null);
  act(() => item('Jane').click());
  expect(onActivate).toHaveBeenLastCalledWith('b@pvp.net');
  const removes = [...root.querySelectorAll('.rlc-chat-remove')].map((b) => b.getAttribute('aria-label'));
  expect(removes).toEqual(['Remove conversation: Zack', 'Remove conversation: Bob']);
  await act(async () => btn('Remove conversation: Zack')!.click());
  expect(onActivate).toHaveBeenLastCalledWith(null);
  expect(calls('/lol-chat/v1/conversations/a%40pvp.net').map((c) => c[1]?.method)).toEqual(['DELETE']);
});

test('dock: the corner X exists without an open conversation; clicking outside hides it, inside and on the friends column does not', () => {
  const lcu = withValues({ conversations: ready([{ id: 'a', gameName: 'Zack', unreadMessageCount: 0, type: 'chat' }]) });
  const onClose = vi.fn();
  const side = document.body.appendChild(document.createElement('aside'));
  side.className = 'rlc-rc';
  const outside = document.body.appendChild(document.createElement('div'));
  act(() => render(<ChatDock lcu={lcu} open active={null} onActivate={vi.fn()} onClose={onClose} />, root));
  act(() => btn('Close conversation', root.querySelector('.rlc-chat-window')!)!.click());
  expect(onClose).toHaveBeenCalledTimes(1);
  const down = (el: Element) => act(() => void el.dispatchEvent(new Event('pointerdown', { bubbles: true })));
  down(root.querySelector('.rlc-chat-item')!);
  down(side);
  expect(onClose).toHaveBeenCalledTimes(1);
  down(outside);
  expect(onClose).toHaveBeenCalledTimes(2);
  act(() => render(<ChatDock lcu={lcu} open={false} active={null} onActivate={vi.fn()} onClose={onClose} />, root));
  down(outside);
  expect(onClose).toHaveBeenCalledTimes(2);
  side.remove();
  outside.remove();
});

test('dock: closing the open conversation closes the whole chat', () => {
  const lcu = withValues({ conversations: ready([{ id: 'a', gameName: 'Zack', unreadMessageCount: 0, type: 'chat' }]) });
  const onActivate = vi.fn();
  const onClose = vi.fn();
  act(() => render(<ChatDock lcu={lcu} open active="a" onActivate={onActivate} onClose={onClose} />, root));
  act(() => btn('Close conversation', root.querySelector('.rlc-chat-window')!)!.click());
  expect(onClose).toHaveBeenCalledOnce();
  expect(onActivate).not.toHaveBeenCalled();
});

test('context chat: finds the conversation by room id and starts open; collapsed by hand it stays collapsed in that room, a new room opens', async () => {
  fetchMock.mockImplementation(async (url: string) => (url.endsWith('/messages') ? new Response(JSON.stringify([msg('m1', 'mid?')]), { status: 200 }) : new Response(null, { status: 204 })));
  const lcu = withValues({ conversations: ready([{ id: 'abc-123@champ-select.pvp.net', unreadMessageCount: 3, type: 'championSelect' }, { id: 'new-9@champ-select.pvp.net', unreadMessageCount: 0, type: 'championSelect' }, { id: 'zack@pvp.net', unreadMessageCount: 1, type: 'chat' }]) });
  act(() => render(<ContextChat key="abc-123" lcu={lcu} roomId="abc-123" />, root));
  await settle();
  expect(root.querySelector('.rlc-ctx')!.getAttribute('data-open')).toBe('true');
  expect(root.querySelector('.rlc-chat-msgs')!.textContent).toContain('mid?');
  act(() => root.querySelector<HTMLButtonElement>('.rlc-ctx-toggle')!.click());
  expect(root.querySelector('.rlc-ctx-count')!.textContent).toBe('3');
  act(() => render(null, root));
  act(() => render(<ContextChat key="abc-123" lcu={lcu} roomId="abc-123" />, root));
  expect(root.querySelector('.rlc-ctx')!.getAttribute('data-open')).toBeNull();
  act(() => render(<ContextChat key="new-9" lcu={lcu} roomId="new-9" />, root));
  expect(root.querySelector('.rlc-ctx')!.getAttribute('data-open')).toBe('true');
});

test("context chat: roomChatOpen tracks opening, collapsing, hiding and leaving the room (the lobby raises slot 1's name through it)", async () => {
  const lcu = withValues({ conversations: ready([{ id: 'room-7@lol-lobby.pvp.net', unreadMessageCount: 0, type: 'customGame' }]) });
  act(() => render(<ContextChat key="room-7" lcu={lcu} roomId="room-7" />, root));
  await settle();
  expect(roomChatOpen.value).toBe(true);
  act(() => root.querySelector<HTMLButtonElement>('.rlc-ctx-toggle')!.click());
  expect(roomChatOpen.value).toBe(false);
  act(() => root.querySelector<HTMLButtonElement>('.rlc-ctx-toggle')!.click());
  expect(roomChatOpen.value).toBe(true);
  act(() => render(<ContextChat key="room-7" lcu={lcu} roomId="room-7" hidden />, root));
  expect(roomChatOpen.value).toBe(false);
  act(() => render(<ContextChat key="room-7" lcu={lcu} roomId="room-7" />, root));
  expect(roomChatOpen.value).toBe(true);
  act(() => render(null, root));
  expect(roomChatOpen.value).toBe(false);
});

test('message sound: only a new message from someone else; not mine, not a system one, not history, not from the visible focused conversation', () => {
  const play = vi.fn().mockResolvedValue(undefined);
  const srcs: string[] = [];
  const made: { volume: number }[] = [];
  vi.stubGlobal('Audio', vi.fn(function (this: { play: typeof play; volume: number }, src: string) { srcs.push(src); this.play = play; this.volume = 1; made.push(this); }));
  const focus = vi.spyOn(document, 'hasFocus').mockReturnValue(true);
  const audio = signal(ready({ data: { masterSoundEnabled: true, sfxEnabled: true, sfxVolume: 50 } }));
  const lcu = withValues({ chatMe: ready({ puuid: 'me', id: 'me-id', pid: 'me-pid' }) });
  lcu.audioSettings = audio as Lcu['audioSettings'];
  act(() => render(<ChatDock lcu={lcu} open active="zack@pvp.net" onActivate={() => {}} onClose={() => {}} />, root));
  const room = '/lol-chat/v1/conversations/room@champ-select.pvp.net/messages/';
  act(() => emit(`${room}a`, 'Create', { ...msg('a', 'me', ''), fromPid: 'me-pid' }));
  act(() => emit(`${room}b`, 'Create', { ...msg('b', 'joined_room', 'x'), type: 'system' }));
  act(() => emit(`${room}c`, 'Create', { ...msg('c', 'old', 'x'), isHistorical: true }));
  act(() => emit(`${room}d`, 'Update', msg('d', 'edited', 'x')));
  act(() => emit('/lol-chat/v1/conversations/zack@pvp.net/messages/e', 'Create', msg('e', 'in view')));
  expect(play).not.toHaveBeenCalled();
  act(() => emit(`${room}f`, 'Create', { ...msg('f', 'mid?', 'x'), type: 'groupchat' }));
  act(() => emit('/lol-chat/v1/conversations/room%40champ-select.pvp.net/messages/f', 'Create', { ...msg('f', 'mid?', 'x'), type: 'groupchat' }));
  expect(play).toHaveBeenCalledTimes(1);
  expect(srcs).toEqual(['/fe/lol-social/sounds/sfx-soc-notif-chat-rcvd.ogg']);
  expect(made[0]!.volume).toBeCloseTo(0.3);
  focus.mockReturnValue(false);
  act(() => emit('/lol-chat/v1/conversations/zack@pvp.net/messages/g', 'Create', msg('g', 'hi?')));
  expect(play).toHaveBeenCalledTimes(2);
  audio.value = ready({ data: { masterSoundEnabled: true, sfxEnabled: false, sfxVolume: 50 } });
  act(() => emit('/lol-chat/v1/conversations/zack@pvp.net/messages/g2', 'Create', msg('g2', 'hi?')));
  expect(play).toHaveBeenCalledTimes(2);
  audio.value = ready({ data: { masterSoundEnabled: true, sfxEnabled: true, sfxVolume: 50 } });
  prefs.value = { ...DEFAULT_PREFS, chatSound: false };
  act(() => emit('/lol-chat/v1/conversations/zack@pvp.net/messages/h', 'Create', msg('h', 'hi??')));
  expect(play).toHaveBeenCalledTimes(2);
  prefs.value = DEFAULT_PREFS;
  focus.mockRestore();
});

test('message sound: my own message that comes back with only the obfuscated puuid (select) does not play', () => {
  const play = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('Audio', vi.fn(function (this: { play: typeof play }) { this.play = play; }));
  fetchMock.mockImplementation(async () => new Response(JSON.stringify([]), { status: 200 }));
  const lcu = withValues({ chatMe: ready({ puuid: 'me' }), conversations: ready([{ id: 'room@champ-select.pvp.net', unreadMessageCount: 0, type: 'championSelect' }]) });
  act(() => render(<><ContextChat lcu={lcu} roomId="room" /><ChatDock lcu={lcu} open={false} active={null} onActivate={() => {}} onClose={() => {}} /></>, root));
  const input = root.querySelector<HTMLInputElement>('.rlc-ctx .rlc-chat-input')!;
  type(input, 'mid');
  key(input, 'Enter');
  act(() => emit('/lol-chat/v1/conversations/room@champ-select.pvp.net/messages/z', 'Create', { ...msg('z', 'mid', ''), fromObfuscatedPuuid: 'obfuscated' }));
  expect(play).not.toHaveBeenCalled();
});

function scrollBox(el: HTMLElement, height: number, view = 100) {
  Object.defineProperty(el, 'scrollHeight', { configurable: true, get: () => height });
  Object.defineProperty(el, 'clientHeight', { configurable: true, get: () => view });
}

test('room chat: one compact line per message with the author every time; the time only shows on hover (it is still there)', async () => {
  fetchMock.mockImplementation(async (url: string) => (url.endsWith('/messages') ? new Response(JSON.stringify([msg('m1', 'mid?'), msg('m2', 'top then'), { ...msg('m3', 'ok', 'me'), type: 'groupchat' }]), { status: 200 }) : new Response(null, { status: 204 })));
  const lcu = withValues({ conversations: ready([{ id: 'room@lol-lobby.pvp.net', unreadMessageCount: 0, type: 'customGame' }]), chatMe: ready({ puuid: 'me' }) });
  act(() => render(<ContextChat lcu={lcu} roomId="room" />, root));
  await settle();
  expect(root.querySelector('.rlc-chat-body')!.getAttribute('data-compact')).toBe('true');
  expect([...root.querySelectorAll('.rlc-chat-msg')].map((m) => m.querySelector('.rlc-chat-author')?.textContent)).toEqual([expect.any(String), expect.any(String), 'You']);
  expect(root.querySelectorAll('.rlc-chat-msg small')).toHaveLength(3);
});

test('chat scroll: new messages follow you only while you are at the bottom; reading above shows "N new messages" instead of jumping; your own message always goes down', async () => {
  fetchMock.mockImplementation(async (url: string) => (url.endsWith('/messages') ? new Response(JSON.stringify([msg('m1', 'one'), msg('m2', 'two')]), { status: 200 }) : new Response(null, { status: 204 })));
  const lcu = withValues({ conversations: ready([{ id: 'room@lol-lobby.pvp.net', unreadMessageCount: 0, type: 'customGame' }]), chatMe: ready({ puuid: 'me' }) });
  act(() => render(<ContextChat lcu={lcu} roomId="room" />, root));
  await settle();
  const list = root.querySelector<HTMLElement>('.rlc-chat-msgs')!;
  scrollBox(list, 1000);
  list.scrollTop = 900;
  act(() => void list.dispatchEvent(new Event('scroll')));
  act(() => emit('/lol-chat/v1/conversations/room@lol-lobby.pvp.net/messages/m3', 'Create', { ...msg('m3', 'three'), type: 'groupchat' }));
  expect(list.scrollTop).toBe(1000);
  expect(root.querySelector('.rlc-chat-unseen')).toBeNull();
  list.scrollTop = 200;
  act(() => void list.dispatchEvent(new Event('scroll')));
  act(() => emit('/lol-chat/v1/conversations/room@lol-lobby.pvp.net/messages/m4', 'Create', { ...msg('m4', 'four'), type: 'groupchat' }));
  act(() => emit('/lol-chat/v1/conversations/room@lol-lobby.pvp.net/messages/m5', 'Create', { ...msg('m5', 'five'), type: 'groupchat' }));
  expect(list.scrollTop).toBe(200);
  expect(root.querySelector('.rlc-chat-unseen')!.textContent).toBe('2 new messages ↓');
  act(() => root.querySelector<HTMLButtonElement>('.rlc-chat-unseen')!.click());
  expect(list.scrollTop).toBe(1000);
  expect(root.querySelector('.rlc-chat-unseen')).toBeNull();
  list.scrollTop = 100;
  act(() => void list.dispatchEvent(new Event('scroll')));
  act(() => emit('/lol-chat/v1/conversations/room@lol-lobby.pvp.net/messages/m6', 'Create', { ...msg('m6', 'mine', 'me'), type: 'groupchat' }));
  expect(list.scrollTop).toBe(1000);
  list.scrollTop = 100;
  act(() => void list.dispatchEvent(new Event('scroll')));
  act(() => emit('/lol-chat/v1/conversations/room@lol-lobby.pvp.net/messages/m7', 'Create', { ...msg('m7', 'seven'), type: 'groupchat' }));
  expect(root.querySelector('.rlc-chat-unseen')!.textContent).toBe('1 new message ↓');
  list.scrollTop = 1000 - 100 - 10;
  act(() => void list.dispatchEvent(new Event('scroll')));
  expect(root.querySelector('.rlc-chat-unseen')).toBeNull();
});

test('context chat without a matching room does not show', () => {
  act(() => render(<ContextChat lcu={withValues({ conversations: ready([]) })} roomId="none" />, root));
  expect(root.querySelector('.rlc-ctx')).toBeNull();
});

test('context chat: a room without a conversation and with credentials joins the room once', () => {
  const join = { type: 'customGame' as const, password: 'pw', mucJwtDto: { jwt: 'j', targetRegion: 'br1' } };
  act(() => render(<ContextChat lcu={withValues({ conversations: ready([]) })} roomId="room-1" join={join} />, root));
  const posts = calls('/lol-chat/v1/conversations');
  expect(posts).toHaveLength(1);
  expect(JSON.parse(posts[0]![1].body)).toMatchObject({ id: 'room-1', type: 'customGame', password: 'pw', targetRegion: 'br1' });
});

test('requests: incoming accepts and declines, outgoing cancels', async () => {
  const lcu = withValues({ friendRequests: ready([{ puuid: 'p-in', gameName: 'Bob', tagLine: 'BR', direction: 'in' }, { puuid: 'p-out', gameName: 'Cody', tagLine: 'BR', direction: 'out' }]) });
  act(() => render(<FriendRequests lcu={lcu} />, root));
  const rows = root.querySelectorAll('.rlc-req');
  expect(rows[0]!.textContent).toContain('Bob');
  act(() => btn('Accept', rows[0]!)!.click());
  expect(JSON.parse(calls('/lol-chat/v2/friend-requests/p-in')[0]![1].body)).toEqual({ direction: 'both' });
  await settle();
  act(() => btn('Decline', rows[0]!)!.click());
  expect(calls('/lol-chat/v2/friend-requests/p-in')[1]![1].method).toBe('DELETE');
  await settle();
  act(() => btn('Cancel', rows[1]!)!.click());
  expect(calls('/lol-chat/v2/friend-requests/p-out')[0]![1].method).toBe('DELETE');
});

test('add friend by Riot ID: requires Name#TAG and sends the request', async () => {
  act(() => render(<AddFriend />, root));
  const input = root.querySelector<HTMLInputElement>('input')!;
  type(input, 'Zack');
  expect(btn('Add')!.disabled).toBe(true);
  type(input, ' Zack Smith#NA1 ');
  act(() => btn('Add')!.click());
  expect(JSON.parse(calls('/lol-chat/v2/friend-requests')[0]![1].body)).toEqual({ gameName: 'Zack Smith', tagLine: 'NA1', direction: 'out' });
  await settle();
  expect(input.value).toBe('');
});

test('status: availability and message', () => {
  act(() => render(<StatusEditor lcu={withValues({ chatMe: ready({ availability: 'chat', statusMessage: 'hi' }) })} />, root));
  type(root.querySelector('select')!, 'away');
  expect(JSON.parse(calls('/lol-chat/v1/me')[0]![1].body)).toEqual({ availability: 'away' });
  const input = root.querySelector<HTMLInputElement>('input')!;
  expect(input.value).toBe('hi');
  type(input, 'playing ranked');
  key(input, 'Enter');
  expect(JSON.parse(calls('/lol-chat/v1/me')[1]![1].body)).toEqual({ statusMessage: 'playing ranked' });
});

test('friends fixture is still valid', () => {
  expect(friend().availability).toBe('chat');
});

test('message time: only the time today; date and time on other days', () => {
  const now = new Date('2026-10-05T15:00:00.000Z');
  expect(messageTime('2026-10-05T14:20:00.000Z', now)).not.toContain('/');
  expect(messageTime('2026-10-02T15:00:00.000Z', now)).toContain('10/02');
  expect(messageTime('garbage', now)).toBe('');
});

test('system messages read like the client: who joined and who left the room, my own entry left out, local notices as they come', async () => {
  const sys = (id: string, body: string, from: string) => ({ ...msg(id, body, from), type: 'system' });
  const list = [sys('s0', 'joined_room', 'me'), sys('s1', 'joined_room', 'amy'), msg('m1', 'hi', 'amy'), { ...msg('c1', 'Amy is muted.', ''), type: 'celebration' }, sys('s2', 'left_room', 'amy'), sys('s3', 'left_room', 'stranger'), sys('s4', 'something_new', 'amy')];
  fetchMock.mockImplementation(async (url: string) =>
    url.endsWith('/messages') ? new Response(JSON.stringify(list), { status: 200 }) : url.endsWith('/participants') ? new Response(JSON.stringify([{ puuid: 'amy', gameName: 'Amy' }]), { status: 200 }) : new Response(null, { status: 204 }),
  );
  const lcu = withValues({ chatMe: ready({ puuid: 'me' }) });
  lcu.name = vi.fn(async (p: string) => (p === 'stranger' ? 'Stranger' : null));
  act(() => render(<ChatWindow lcu={lcu} conversationId="room@lol-post-game.pvp.net" title="Room" onClose={() => {}} />, root));
  await settle();
  await settle();
  const rows = [...root.querySelectorAll('.rlc-chat-msg')];
  expect(rows.map((e) => e.querySelector('.rlc-chat-text')!.textContent)).toEqual(['Amy joined the lobby', 'hi', 'Amy is muted.', 'Amy left the lobby', 'Stranger left the lobby', 'something_new']);
  expect(rows.map((e) => e.getAttribute('data-event'))).toEqual(['joined_room', null, null, 'left_room', 'left_room', 'something_new']);
  expect(rows.map((e) => e.getAttribute('data-system'))).toEqual(['true', null, 'true', 'true', 'true', 'true']);
});

test('a status refused by the LCU goes back to the previous value', async () => {
  window.Toast = { success: vi.fn(), error: vi.fn() };
  fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: 'no' }), { status: 500 }));
  act(() => render(<StatusEditor lcu={withValues({ chatMe: ready({ availability: 'chat', statusMessage: '' }) })} />, root));
  const select = root.querySelector('select')!;
  type(select, 'away');
  await settle();
  await settle();
  expect(select.value).toBe('chat');
  delete window.Toast;
});

test('history of a conversation that no longer exists shows no error', async () => {
  window.Toast = { success: vi.fn(), error: vi.fn() };
  fetchMock.mockResolvedValue(new Response(JSON.stringify({ message: 'not found' }), { status: 404 }));
  act(() => render(<ChatWindow lcu={withValues({ chatMe: ready({ puuid: 'me' }) })} conversationId="gone@pvp.net" title="Gone" onClose={() => {}} />, root));
  await settle();
  expect(window.Toast.error).not.toHaveBeenCalled();
  delete window.Toast;
});

test('each run of messages shows who sent it: friend, room participant, Riot ID by puuid; mine as You', async () => {
  const room = 'room@lol-pre-game.pvp.net';
  const list = [msg('m1', 'hi', 'zack'), msg('m2', 'lets go too', 'zack'), msg('m3', 'lets go', 'me'), msg('m4', 'top?', 'amy'), msg('m5', 'me', 'stranger'), { ...msg('s1', 'notice'), type: 'system' }, msg('m6', 'again', 'stranger')].map((m) => ({ ...m, type: m.type === 'chat' ? 'groupchat' : m.type }));
  fetchMock.mockImplementation(async (url: string) =>
    url.endsWith('/messages')
      ? new Response(JSON.stringify(list), { status: 200 })
      : url.endsWith('/participants')
        ? new Response(JSON.stringify([{ puuid: 'amy', id: 'amy@pvp.net', gameName: 'Amy' }]), { status: 200 })
        : new Response(null, { status: 204 }),
  );
  const lcu = withValues({ chatMe: ready({ puuid: 'me' }), friends: ready([friend({ gameName: 'Zack', puuid: 'zack' })]) });
  const name = vi.fn(async (p: string) => (p === 'stranger' ? 'Stranger' : null));
  lcu.name = name;
  act(() => render(<ChatWindow lcu={lcu} conversationId={room} title="Room" onClose={() => {}} />, root));
  await settle();
  await settle();
  const authors = [...root.querySelectorAll('.rlc-chat-msg')].map((m) => m.querySelector('.rlc-chat-author')?.textContent ?? null);
  expect(authors).toEqual(['Zack', null, 'You', 'Amy', 'Stranger', null, 'Stranger']);
  expect(root.querySelectorAll('.rlc-chat-msg[data-mine="true"]').length).toBe(1);
  expect(name).toHaveBeenCalledWith('stranger');
  expect(name).not.toHaveBeenCalledWith('zack');
});

test('an author without a known name (select with hidden names) shows as Player', async () => {
  fetchMock.mockImplementation(async (url: string) => (url.endsWith('/messages') ? new Response(JSON.stringify([{ ...msg('m1', 'hi', ''), fromObfuscatedPuuid: 'x1', type: 'groupchat' }]), { status: 200 }) : new Response(null, { status: 204 })));
  act(() => render(<ChatWindow lcu={withValues({ chatMe: ready({ puuid: 'me' }) })} conversationId="cs@champ-select.pvp.net" title="Room" onClose={() => {}} />, root));
  await settle();
  expect(root.querySelector('.rlc-chat-author')!.textContent).toBe('Player');
  expect(root.querySelector('.rlc-chat-msg[data-mine]')).toBeNull();
});

const csRoom = { id: 'cs1@champ-select.pvp.net', unreadMessageCount: 0, type: 'championSelect' };
const hidden = (id: string, body: string, obf: string) => ({ ...msg(id, body, ''), fromObfuscatedPuuid: obf, fromObfuscatedSummonerId: 0, type: 'groupchat' });
const cell = (over: Record<string, unknown>) => ({ cellId: 0, championId: 0, championPickIntent: 0, assignedPosition: '', puuid: '', obfuscatedPuuid: '', summonerId: 0, obfuscatedSummonerId: 0, gameName: '', tagLine: '', ...over });

test('champ select room chat: each teammate shows as the lane they play (hidden names included), with its icon; your own line stays You', async () => {
  fetchMock.mockImplementation(async (url: string) =>
    url.endsWith('/messages')
      ? new Response(JSON.stringify([hidden('m1', 'jinx', 'o-bot'), hidden('m2', 'pero si quieres voy mid', 'o-sup'), { ...msg('m3', 'no puedo ver los roles', 'me'), type: 'groupchat' }, { ...msg('m4', 'mid', 'amy-puuid'), type: 'groupchat' }, hidden('m5', 'who?', 'o-gone')]), { status: 200 })
      : new Response(null, { status: 204 }),
  );
  const myTeam = [cell({ cellId: 0, obfuscatedPuuid: 'o-bot', assignedPosition: 'bottom' }), cell({ cellId: 1, obfuscatedPuuid: 'o-sup', assignedPosition: 'UTILITY' }), cell({ cellId: 2, puuid: 'me', assignedPosition: 'JUNGLE' }), cell({ cellId: 3, puuid: 'amy-puuid', assignedPosition: 'MIDDLE', gameName: 'Amy', tagLine: 'LAS' })];
  const lcu = withValues({ conversations: ready([csRoom]), chatMe: ready({ puuid: 'me' }), champSelect: ready({ myTeam, theirTeam: [], localPlayerCellId: 2 }) });
  act(() => render(<ContextChat lcu={lcu} roomId="cs1" kind="championSelect" />, root));
  await settle();
  const authors = [...root.querySelectorAll('.rlc-chat-author')];
  expect(authors.map((a) => a.textContent)).toEqual(['Bottom', 'Support', 'You', 'Middle', 'Player']);
  expect(authors.map((a) => a.querySelector('.rlc-role')?.getAttribute('data-role') ?? null)).toEqual(['BOTTOM', 'UTILITY', null, 'MIDDLE', null]);
  expect(authors[3]!.getAttribute('title')).toBe('Amy#LAS');
  expect(authors[0]!.getAttribute('title')).toBeNull();
  act(() => void (lcu.champSelect.value = ready({ myTeam: [cell({ cellId: 0, obfuscatedPuuid: 'o-bot', assignedPosition: 'TOP' }), ...myTeam.slice(1)], theirTeam: [], localPlayerCellId: 2 }) as never));
  expect(root.querySelector('.rlc-chat-author')!.textContent).toBe('Top');
});

test('champ select room chat without lanes (blind, ARAM): the teammate shows as the champion they picked, or the one they are hovering', async () => {
  fetchMock.mockImplementation(async (url: string) => (url.endsWith('/messages') ? new Response(JSON.stringify([hidden('m1', 'gl', 'o-1'), hidden('m2', 'hf', 'o-2'), hidden('m3', '?', 'o-3')]), { status: 200 }) : new Response(null, { status: 204 })));
  const lcu = withValues({ conversations: ready([csRoom]), chatMe: ready({ puuid: 'me' }), champSelect: ready({ myTeam: [cell({ obfuscatedPuuid: 'o-1', championId: 222 }), cell({ cellId: 1, obfuscatedPuuid: 'o-2', championPickIntent: 103 }), cell({ cellId: 2, obfuscatedPuuid: 'o-3' })], theirTeam: [] }) });
  lcu.game = { ...lcu.game, champions: async () => new Map([[222, { id: 222, name: 'Jinx', icon: '', roles: [] }], [103, { id: 103, name: 'Ahri', icon: '', roles: [] }]]) };
  act(() => render(<ContextChat lcu={lcu} roomId="cs1" kind="championSelect" />, root));
  await settle();
  await settle();
  expect([...root.querySelectorAll('.rlc-chat-author')].map((a) => a.textContent)).toEqual(['Jinx', 'Ahri', 'Player']);
  expect(root.querySelector('.rlc-chat-author .rlc-role')).toBeNull();
});

test('only the champ select room uses lanes: a lobby or post-game room keeps the names', async () => {
  fetchMock.mockImplementation(async (url: string) => (url.endsWith('/messages') ? new Response(JSON.stringify([hidden('m1', 'gg', 'o-1')]), { status: 200 }) : new Response(null, { status: 204 })));
  const lcu = withValues({ conversations: ready([{ id: 'pg@post-game.pvp.net', unreadMessageCount: 0, type: 'postGame' }]), chatMe: ready({ puuid: 'me' }), champSelect: ready({ myTeam: [cell({ obfuscatedPuuid: 'o-1', assignedPosition: 'TOP' })], theirTeam: [] }) });
  act(() => render(<ContextChat lcu={lcu} roomId="pg" kind="postGame" />, root));
  await settle();
  expect(root.querySelector('.rlc-chat-author')!.textContent).toBe('Player');
});

test('opening the conversation marks it active (the client zeroes the unread count) and closing releases it', async () => {
  const lcu = withValues({ chatMe: ready({ puuid: 'me' }) });
  act(() => render(<ChatWindow lcu={lcu} conversationId="zack@pvp.net" title="Zack" onClose={() => {}} />, root));
  await settle();
  const active = () => calls('/lol-chat/v1/conversations/active').map((c) => [c[1]?.method, c[1]?.body]);
  expect(active()).toContainEqual(['PUT', JSON.stringify({ id: 'zack@pvp.net' })]);
  fetchMock.mockClear();
  act(() => render(null, root));
  expect(active()).toEqual([['DELETE', undefined]]);
});

test("friend's open party: party id in the presence (pty), only open, with a free slot and not my own", () => {
  const pty = (over: object) => friend({ lol: { pty: JSON.stringify({ partyId: 'party-1', isPartyOpen: true, maxPlayers: 5, summonerPuuids: ['zack'], ...over }) } });
  expect(openParty(pty({}))).toBe('party-1');
  expect(openParty(pty({ isPartyOpen: false }))).toBe(null);
  expect(openParty(pty({ summonerPuuids: ['a', 'b', 'c', 'd', 'e'] }))).toBe(null);
  expect(openParty(pty({}), 'party-1')).toBe(null);
  expect(openParty(friend())).toBe(null);
  expect(openParty(friend({ lol: { pty: '{broken' } }))).toBe(null);
});
