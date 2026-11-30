import { afterEach, expect, test, vi } from 'vitest';
import { createNames, createProfiles } from './index';

afterEach(() => vi.unstubAllGlobals());

test('profile is cached per puuid and the puuid is encoded in the URL', async () => {
  const f = vi.fn().mockResolvedValue(new Response('{"backgroundSkinId":1001}', { status: 200 }));
  const profile = createProfiles(f);
  expect(await profile('a/b c')).toEqual({ backgroundSkinId: 1001 });
  expect(await profile('a/b c')).toEqual({ backgroundSkinId: 1001 });
  expect(f).toHaveBeenCalledTimes(1);
  expect(f).toHaveBeenCalledWith('/lol-summoner/v1/summoner-profile?puuid=a%2Fb%20c');
});

test('profile returns null on 404, invalid body and network failure', async () => {
  const profile = createProfiles(vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(new Response('x', { status: 200 }))
    .mockRejectedValueOnce(new TypeError('network')));
  expect(await profile('a')).toBeNull();
  expect(await profile('b')).toBeNull();
  expect(await profile('c')).toBeNull();
});

test('name by puuid uses gameName, is cached, and is null on failure', async () => {
  const f = vi.fn().mockResolvedValueOnce(new Response('{"gameName":"Fred","tagLine":"TAG"}', { status: 200 })).mockResolvedValueOnce(new Response(null, { status: 404 }));
  const name = createNames(f);
  expect(await name('p1')).toBe('Fred');
  expect(await name('p1')).toBe('Fred');
  expect(await name('p2')).toBeNull();
  expect(f).toHaveBeenCalledTimes(2);
  expect(f).toHaveBeenCalledWith('/lol-summoner/v1/summoners-by-puuid-cached/p1');
});

