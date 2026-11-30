import { afterEach, expect, test, vi } from 'vitest';
import { REFRESH_BATCH_MS, friendRequestsStore, refreshOnPrefix } from './index';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('wallet (address with a query): inventory events, which come without a query, re-read once per burst', async () => {
  vi.useFakeTimers();
  const listeners: Array<[string, (uri: string) => void]> = [];
  const socket = { subscribePrefix: (prefix: string, fn: (uri: string) => void) => (listeners.push([prefix, fn]), () => {}) };
  const store = { refresh: vi.fn(async () => {}) };
  refreshOnPrefix(store, socket as never, '/lol-inventory/');
  const emit = (uri: string) => listeners.filter(([p]) => uri.startsWith(p)).forEach(([, fn]) => fn(uri));
  emit('/lol-inventory/v1/wallet/RP');
  emit('/lol-inventory/v1/wallet/lol_blue_essence');
  emit('/lol-inventory/v2/inventory/CHAMPION');
  expect(store.refresh).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(REFRESH_BATCH_MS + 10);
  expect(store.refresh).toHaveBeenCalledTimes(1);
});

test('the store\'s own address (which already has an event) does not re-read', async () => {
  vi.useFakeTimers();
  let fn: ((uri: string) => void) | undefined;
  const store = { refresh: vi.fn(async () => {}) };
  refreshOnPrefix(store, { subscribePrefix: (_p: string, f: (uri: string) => void) => ((fn = f), () => {}) } as never, '/lol-loot/', '/lol-loot/v1/player-loot');
  fn!('/lol-loot/v1/player-loot');
  await vi.advanceTimersByTimeAsync(REFRESH_BATCH_MS + 10);
  expect(store.refresh).not.toHaveBeenCalled();
  fn!('/lol-loot/v1/player-loot/CHAMPION_RENTAL_266');
  await vi.advanceTimersByTimeAsync(REFRESH_BATCH_MS + 10);
  expect(store.refresh).toHaveBeenCalledTimes(1);
});

test('friend requests: the LCU notifies on v1, and the list (read on v2) now shows the new request', async () => {
  vi.useFakeTimers();
  const prefixes: Array<[string, (uri: string) => void]> = [];
  const socket = { subscribe: () => () => {}, onReconnect: () => () => {}, subscribePrefix: (p: string, fn: (uri: string) => void) => (prefixes.push([p, fn]), () => {}) };
  const zack = { puuid: 'p-zack', gameName: 'Zack', tagLine: 'BR1', direction: 'in' };
  const fetch = vi.fn().mockResolvedValueOnce(new Response('[]')).mockResolvedValueOnce(new Response(JSON.stringify([zack])));
  vi.stubGlobal('fetch', fetch);
  const store = friendRequestsStore(socket as never);
  await vi.advanceTimersByTimeAsync(0);
  expect(store.value.data).toEqual([]);
  prefixes.filter(([p]) => '/lol-chat/v1/friend-requests/p-zack'.startsWith(p)).forEach(([, fn]) => fn('/lol-chat/v1/friend-requests/p-zack'));
  await vi.advanceTimersByTimeAsync(REFRESH_BATCH_MS + 10);
  expect(fetch).toHaveBeenLastCalledWith('/lol-chat/v2/friend-requests');
  expect(store.value.data).toEqual([zack]);
});
