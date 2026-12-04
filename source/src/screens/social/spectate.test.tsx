import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { LolChatFriendResource } from '../../lcu/types';
import { fakeLcu, friend, ready } from '../../test/fixtures';
import { cancelWatch, canWatch, leaveLobbyAndWatch, leaveSpectate, SPECTATE, spectateBody, watchFriend, watchJob } from './spectate';
import { SpectateNotice } from './SpectateNotice';

const PUUID = '11111111-2222-3333-4444-555555555555';
const playing = (over: Record<string, string> = {}) =>
  friend({ id: 'f1@pvp.net', puuid: PUUID, gameName: 'Elaina', name: '', lol: { gameStatus: 'inGame', gameQueueType: 'RANKED_SOLO_5x5', isObservable: 'ALL', puuid: PUUID, spectatorKey: 'key-1', ...over } } as Partial<LolChatFriendResource>);

interface Call {
  method: string;
  url: string;
  body: unknown;
}

function lcuApi(routes: { friend?: () => unknown; open?: () => boolean | null; launch?: () => number }) {
  const calls: Call[] = [];
  const reply = (status: number, data: unknown) => new Response(data === undefined ? null : JSON.stringify(data), { status });
  const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    calls.push({ method, url, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    if (url.startsWith('/lol-chat/v1/friends/')) return reply(200, routes.friend?.() ?? playing());
    if (url.startsWith('/lol-spectator/v3/buddy/can-spectate/')) {
      const open = routes.open?.() ?? true;
      return open === null ? reply(500, { message: 'RPC_ERROR' }) : reply(200, { availableForWatching: open, reason: '' });
    }
    if (url === '/lol-spectator/v1/spectate/launch') {
      const status = routes.launch?.() ?? 204;
      return status < 300 ? reply(status, undefined) : reply(status, { errorCode: 'RPC_ERROR', message: 'Error response for POST /lol-gameflow/v2/spectate/launch: Not Found' });
    }
    return reply(404, {});
  });
  return { calls, fetcher, launches: () => calls.filter((c) => c.url === '/lol-spectator/v1/spectate/launch') };
}

let root: HTMLElement;
beforeEach(() => {
  setLocale('en_US');
  vi.useFakeTimers();
  root = document.body.appendChild(document.createElement('div'));
  window.Toast = { success: vi.fn(), error: vi.fn(), promise: (p: unknown) => p } as never;
});
afterEach(() => {
  cancelWatch();
  render(null, root);
  root.remove();
  vi.useRealTimers();
  delete window.Toast;
});

const notice = () => root.querySelector('.rlc-watch');
const show = () => act(() => render(<SpectateNotice />, root));
const tick = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

test('the spectate request is built like the client does it: presence puuid, spectator key, queue and observe mode', () => {
  expect(spectateBody(playing())).toEqual({ dropInSpectateGameId: '', gameQueueType: 'RANKED_SOLO_5x5', allowObserveMode: 'ALL', puuid: PUUID, spectatorKey: 'key-1' });
  const relay = playing({ gameStatus: 'spectating', dropInSpectateGameId: 'Target', spectatingTargetPuuid: 'target-puuid' });
  expect(spectateBody(relay)).toMatchObject({ dropInSpectateGameId: 'Target', puuid: 'target-puuid', spectatorKey: 'key-1' });
  expect(spectateBody(playing({ puuid: '' }))?.puuid).toBe(PUUID);
});

test('only friends in a game that can be watched get the spectate option', () => {
  expect(canWatch(playing())).toBe(true);
  expect(canWatch(playing({ spectatorKey: '' }))).toBe(false);
  expect(canWatch(playing({ isObservable: 'NONE' }))).toBe(false);
  expect(canWatch(playing({ gameStatus: 'championSelect' }))).toBe(false);
  expect(canWatch(friend({ availability: 'chat' }))).toBe(false);
});

test('checks the game is open, launches with the fresh spectator key, and finishes once the game starts', async () => {
  const lcu = fakeLcu();
  const api = lcuApi({ friend: () => playing({ spectatorKey: 'key-2' }) });
  show();
  const run = watchFriend(lcu, playing(), api.fetcher);
  await tick(0);
  expect(api.calls.map((c) => `${c.method} ${c.url}`)).toEqual([
    'GET /lol-chat/v1/friends/f1%40pvp.net',
    `GET /lol-spectator/v3/buddy/can-spectate/${PUUID}/key-2`,
    'POST /lol-spectator/v1/spectate/launch',
  ]);
  expect(api.launches()[0]!.body).toMatchObject({ puuid: PUUID, spectatorKey: 'key-2' });
  expect(watchJob.value?.step).toBe('loading');
  expect(notice()?.textContent).toContain('Spectate · Elaina');
  expect(notice()?.textContent).toContain('Loading the game');
  await act(async () => void (lcu.gameflowPhase.value = ready('GameStart')));
  expect(await run).toBe('watching');
  expect(notice()?.getAttribute('data-step')).toBe('watching');
  await tick(SPECTATE.doneMs);
  expect(notice()).toBeNull();
});

test('when the game is not ready yet (launch refused) it says so and tries again by itself, without error toasts', async () => {
  const lcu = fakeLcu();
  let tries = 0;
  const api = lcuApi({ launch: () => (++tries < 3 ? 400 : 204) });
  show();
  const run = watchFriend(lcu, playing(), api.fetcher);
  await tick(0);
  expect(watchJob.value).toMatchObject({ step: 'waiting', tries: 1 });
  expect(notice()?.textContent).toContain('Not ready to watch yet');
  await tick(SPECTATE.retryMs);
  expect(watchJob.value).toMatchObject({ step: 'waiting', tries: 2 });
  expect(notice()?.textContent).toContain('(2)');
  await tick(SPECTATE.retryMs);
  expect(watchJob.value?.step).toBe('loading');
  expect(api.launches()).toHaveLength(3);
  await act(async () => void (lcu.gameflowPhase.value = ready('InProgress')));
  expect(await run).toBe('watching');
  expect(window.Toast!.error).not.toHaveBeenCalled();
});

test('a launch that never opens the game is tried again', async () => {
  const lcu = fakeLcu();
  const api = lcuApi({});
  const run = watchFriend(lcu, playing(), api.fetcher);
  await tick(SPECTATE.loadMs);
  expect(watchJob.value?.step).toBe('waiting');
  await tick(SPECTATE.retryMs);
  expect(api.launches()).toHaveLength(2);
  await act(async () => void (lcu.gameflowPhase.value = ready('GameStart')));
  expect(await run).toBe('watching');
});

test('a spectator that fails to launch is acknowledged (so the client does not stay on the error) and not launched again', async () => {
  const lcu = fakeLcu();
  const api = lcuApi({});
  show();
  const run = watchFriend(lcu, playing(), api.fetcher);
  await tick(0);
  await act(async () => void (lcu.gameflowPhase.value = ready('FailedToLaunch')));
  expect(await run).toBe('failed');
  expect(api.calls.filter((c) => c.url === '/lol-gameflow/v1/ack-failed-to-launch')).toHaveLength(1);
  expect(notice()?.textContent).toContain("didn't open");
  await tick(SPECTATE.retryMs * 3);
  expect(api.launches()).toHaveLength(1);
});

test('a client request that never answers does not freeze the notice; a launch that never answers is still watched', async () => {
  const lcu = fakeLcu();
  const calls: string[] = [];
  const fetcher = vi.fn((url: string) => {
    calls.push(url);
    if (url === '/lol-spectator/v1/spectate/launch') return new Promise<Response>(() => {});
    if (url.startsWith('/lol-chat/')) return new Promise<Response>(() => {});
    return Promise.resolve(new Response(JSON.stringify({ availableForWatching: true }), { status: 200 }));
  });
  const run = watchFriend(lcu, playing(), fetcher);
  await tick(SPECTATE.requestMs);
  expect(calls.filter((u) => u.includes('can-spectate'))).toHaveLength(1);
  await tick(SPECTATE.requestMs);
  expect(watchJob.value?.step).toBe('loading');
  await act(async () => void (lcu.gameflowPhase.value = ready('ChampSelect')));
  expect(watchJob.value?.step).toBe('delay');
  await act(async () => void (lcu.gameflowPhase.value = ready('InProgress')));
  expect(await run).toBe('watching');
  expect(calls.filter((u) => u === '/lol-spectator/v1/spectate/launch')).toHaveLength(1);
});

test('already spectating (or waiting for the delay) it does not launch a second one', async () => {
  const lcu = fakeLcu();
  lcu.spectating.value = ready(true);
  const api = lcuApi({});
  show();
  expect(await watchFriend(lcu, playing(), api.fetcher)).toBe('already');
  expect(notice()?.textContent).toContain('already spectating');
  const lcu2 = fakeLcu();
  lcu2.gameflowPhase.value = ready('ChampSelect');
  lcu2.champSelect.value = ready({ isSpectating: true } as never);
  expect(await watchFriend(lcu2, playing(), api.fetcher)).toBe('already');
  expect(api.calls).toEqual([]);
});

test('clicking again while the spectator is opening does not launch it twice', async () => {
  const lcu = fakeLcu();
  const api = lcuApi({});
  const run = watchFriend(lcu, playing(), api.fetcher);
  await tick(0);
  expect(watchJob.value?.step).toBe('loading');
  expect(await watchFriend(lcu, playing(), api.fetcher)).toBe('loading');
  await tick(0);
  expect(api.launches()).toHaveLength(1);
  await act(async () => void (lcu.gameflowPhase.value = ready('GameStart')));
  expect(await run).toBe('watching');
});

test('if the availability check itself fails, it still tries to launch', async () => {
  const lcu = fakeLcu();
  const api = lcuApi({ open: () => null });
  void watchFriend(lcu, playing(), api.fetcher);
  await tick(0);
  expect(api.launches()).toHaveLength(1);
});

test('a game closed to spectators is reported after a few checks, without launching', async () => {
  const lcu = fakeLcu();
  const api = lcuApi({ open: () => false });
  show();
  const run = watchFriend(lcu, playing(), api.fetcher);
  await tick(SPECTATE.retryMs * (SPECTATE.closedTries - 1));
  expect(await run).toBe('closed');
  expect(api.launches()).toHaveLength(0);
  expect(notice()?.textContent).toContain('closed to spectators');
});

test('if the friend’s game ends while waiting, it stops and says so', async () => {
  const lcu = fakeLcu();
  let over = false;
  const api = lcuApi({ friend: () => (over ? friend({ id: 'f1@pvp.net', puuid: PUUID, gameName: 'Elaina', availability: 'chat', lol: {} } as Partial<LolChatFriendResource>) : playing()), launch: () => 400 });
  const run = watchFriend(lcu, playing(), api.fetcher);
  await tick(0);
  over = true;
  await tick(SPECTATE.retryMs);
  expect(await run).toBe('ended');
});

test('in queue, champ select or a game of your own it does not try, and says why', async () => {
  for (const phase of ['Matchmaking', 'ChampSelect', 'InProgress'] as const) {
    const lcu = fakeLcu();
    lcu.gameflowPhase.value = ready(phase);
    const api = lcuApi({});
    expect(await watchFriend(lcu, playing(), api.fetcher)).toBe('busy');
    expect(api.calls).toEqual([]);
  }
});

test('Cancel stops the retries and hides the notice', async () => {
  const lcu = fakeLcu();
  const api = lcuApi({ launch: () => 400 });
  show();
  void watchFriend(lcu, playing(), api.fetcher);
  await tick(0);
  await act(() => void (notice()!.querySelector<HTMLButtonElement>('.rlc-watch-x')!.click()));
  expect(notice()).toBeNull();
  await tick(SPECTATE.retryMs * 3);
  expect(api.launches()).toHaveLength(1);
});

test('it gives up after a while and says the spectator did not open', async () => {
  const lcu = fakeLcu();
  const api = lcuApi({ launch: () => 400 });
  const run = watchFriend(lcu, playing(), api.fetcher);
  await tick(SPECTATE.giveUpMs + SPECTATE.retryMs);
  expect(await run).toBe('failed');
  expect(api.launches().length).toBeGreaterThan(10);
});

test('starting a new spectate replaces the previous one', async () => {
  const lcu = fakeLcu();
  const first = lcuApi({ launch: () => 400 });
  void watchFriend(lcu, playing(), first.fetcher);
  await tick(0);
  const second = lcuApi({});
  void watchFriend(lcu, playing(), second.fetcher);
  await tick(SPECTATE.retryMs * 2);
  expect(first.launches()).toHaveLength(1);
});

test('when the client enters its spectator delay (shown as champ select) it waits for it instead of calling you busy', async () => {
  const lcu = fakeLcu();
  const api = lcuApi({});
  show();
  const run = watchFriend(lcu, playing(), api.fetcher);
  await tick(0);
  await act(async () => void (lcu.gameflowPhase.value = ready('ChampSelect')));
  expect(watchJob.value?.step).toBe('delay');
  expect(notice()).toBeNull();
  await tick(SPECTATE.loadMs * 3);
  expect(watchJob.value?.step).toBe('delay');
  expect(api.launches()).toHaveLength(1);
  await act(async () => void (lcu.gameflowPhase.value = ready('GameStart')));
  expect(await run).toBe('watching');
});

test('a spectator delay that the client drops, or that never ends, is reported once and not launched again', async () => {
  const lcu = fakeLcu();
  const api = lcuApi({});
  const run = watchFriend(lcu, playing(), api.fetcher);
  await tick(0);
  await act(async () => void (lcu.gameflowPhase.value = ready('ChampSelect')));
  await act(async () => void (lcu.gameflowPhase.value = ready('None')));
  expect(await run).toBe('failed');
  const lcu2 = fakeLcu();
  const run2 = watchFriend(lcu2, playing(), api.fetcher);
  await tick(0);
  await act(async () => void (lcu2.gameflowPhase.value = ready('ChampSelect')));
  await tick(SPECTATE.delayMs);
  expect(await run2).toBe('failed');
  expect(api.launches()).toHaveLength(2);
});

test('leaving the spectator delay: quit spectate first, the custom game exit second, never the champ select dodge', async () => {
  const lcu = fakeLcu();
  lcu.gameflowPhase.value = ready('ChampSelect');
  const urls: string[] = [];
  const exitOn = (path: string) => vi.fn(async (url: string) => {
    urls.push(url);
    if (url === path) lcu.gameflowPhase.value = ready('None');
    return new Response(null, { status: 204 });
  });
  expect(await leaveSpectate(lcu, exitOn('/lol-gameflow/v1/spectate/quit'))).toBe(true);
  expect(urls).toEqual(['/lol-gameflow/v1/spectate/quit']);
  urls.length = 0;
  lcu.gameflowPhase.value = ready('ChampSelect');
  const second = leaveSpectate(lcu, exitOn('/lol-lobby/v1/lobby/custom/cancel-champ-select'));
  await tick(SPECTATE.leaveMs);
  expect(await second).toBe(true);
  expect(urls).toEqual(['/lol-gameflow/v1/spectate/quit', '/lol-lobby/v1/lobby/custom/cancel-champ-select']);
  urls.length = 0;
  lcu.gameflowPhase.value = ready('ChampSelect');
  const none = leaveSpectate(lcu, exitOn('nothing'));
  await tick(SPECTATE.leaveMs * 2);
  expect(await none).toBe(false);
  expect(urls.some((u) => u.includes('team-builder') || u.includes('dodge'))).toBe(false);
});

test('in a lobby the client refuses to spectate: it says so at once (no retries) and offers to leave the lobby and watch', async () => {
  const lcu = fakeLcu();
  lcu.gameflowPhase.value = ready('Lobby');
  const api = lcuApi({});
  const base = api.fetcher.getMockImplementation()!;
  api.fetcher.mockImplementation(async (url: string, init?: RequestInit) => {
    if (url === '/lol-lobby/v2/lobby' && init?.method === 'DELETE') {
      api.calls.push({ method: 'DELETE', url, body: undefined });
      lcu.gameflowPhase.value = ready('None');
      return new Response(null, { status: 204 });
    }
    return base(url, init);
  });
  show();
  expect(await watchFriend(lcu, playing(), api.fetcher)).toBe('lobby');
  expect(api.launches()).toHaveLength(0);
  expect(notice()?.textContent).toContain('Leave the lobby to spectate');
  await tick(SPECTATE.doneMs * 3);
  expect(notice()).not.toBeNull();
  await act(() => void notice()!.querySelector<HTMLButtonElement>('.rlc-watch-act')!.click());
  await tick(0);
  expect(api.calls.some((c) => c.method === 'DELETE' && c.url === '/lol-lobby/v2/lobby')).toBe(true);
  expect(api.launches()).toHaveLength(1);
  expect(watchJob.value?.step).toBe('loading');
});

test('a launch refused with "Already in gameflow" stops at once; other odd refusals stop after a few tries, only "not found" keeps retrying', async () => {
  const lcu = fakeLcu();
  const refuse = (message: string) => {
    const api = lcuApi({ launch: () => 400 });
    const base = api.fetcher.getMockImplementation()!;
    api.fetcher.mockImplementation(async (url: string, init?: RequestInit) =>
      url === '/lol-spectator/v1/spectate/launch' ? (api.calls.push({ method: 'POST', url, body: undefined }), new Response(JSON.stringify({ message }), { status: 400 })) : base(url, init),
    );
    return api;
  };
  const inFlow = refuse('Failed to set launch spectator mode: Error response for POST /lol-gameflow/v2/spectate/launch: Already in gameflow.');
  const run = watchFriend(lcu, playing(), inFlow.fetcher);
  await tick(SPECTATE.retryMs * 3);
  expect(await run).toBe('busy');
  expect(inFlow.launches()).toHaveLength(1);
  const odd = refuse('Something else went wrong');
  const run2 = watchFriend(lcu, playing(), odd.fetcher);
  await tick(SPECTATE.retryMs * 5);
  expect(await run2).toBe('failed');
  expect(odd.launches()).toHaveLength(SPECTATE.oddTries);
});

test('after Cancel, leaving the lobby has no spectate to resume and does nothing', async () => {
  const lcu = fakeLcu();
  lcu.gameflowPhase.value = ready('Lobby');
  const api = lcuApi({});
  await watchFriend(lcu, playing(), api.fetcher);
  cancelWatch();
  expect(await leaveLobbyAndWatch()).toBeNull();
  expect(api.calls).toEqual([]);
});
