import { afterEach, expect, test, vi } from 'vitest';
import { setAssetBase } from '../endfield/assets';
import { enabled } from './layer';
import { riotSfxRoute, routeRiotSfx, SILENCE } from './riotSfx';

afterEach(() => {
  enabled.value = false;
  setAssetBase('');
});

function riot() {
  const made: string[] = [];
  function Channel(this: { name: string }, name: string) {
    this.name = name;
  }
  Object.assign(Channel.prototype, {
    createSound(this: { name: string }, src: string) {
      made.push(`${this.name}:${src}`);
      return { src, play: () => Promise.resolve(null) };
    },
    playSound(this: { createSound(s: string): { play(): Promise<null> } }, src: string) {
      return this.createSound(src).play();
    },
  });
  type C = { createSound(src: string, o?: unknown): { src: string }; playSound(src: string): Promise<null> };
  const channels = new Map<string, C>(['sfx-ui', 'sfx-notifications', 'music'].map((n) => [n, new (Channel as unknown as new (n: string) => C)(n)]));
  return { api: { getChannel: (n: string) => channels.get(n) ?? null }, channels, made };
}

test('only the enter-lobby and banner sounds become silence; every other Riot sound stays original', () => {
  setAssetBase('https://plugins/x/');
  const silence = `https://plugins/x/endfield/${SILENCE}`;
  expect(riotSfxRoute('/fe/lol-parties/sfx-gameselect-trans-to-lobby.ogg')).toBe(silence);
  expect(riotSfxRoute('/fe/lol-parties/sfx-lobby-banner-intro-flare.ogg')).toBe(silence);
  expect(riotSfxRoute('/fe/lol-static-assets/sounds/sfx-parties-member-banner-invited.ogg')).toBe(silence);
  for (const kept of [
    '/fe/lol-parties/sfx-lobby-trans-to-gameselect.ogg',
    '/fe/lol-parties/sfx-lobby-notif-captain-granted.ogg',
    '/fe/lol-parties/sfx-lobby-button-find-match-click.ogg',
    '/fe/lol-parties/sfx-parties-button-toggle.ogg',
    '/fe/lol-static-assets/sounds/sfx-lobby-arena-player-swap.ogg',
    '/fe/lol-champ-select/sounds/sfx-ui-jade-champselect-yourturn.ogg',
    '/fe/lol-social/sounds/sfx-soc-notif-chat-rcvd.ogg',
  ])
    expect([kept, riotSfxRoute(kept)]).toEqual([kept, null]);
  expect(riotSfxRoute(undefined)).toBeNull();
});

test('both Riot sfx channels are routed once, only while the interface is on; music is left alone', async () => {
  const { api, channels, made } = riot();
  expect(routeRiotSfx(api)).toBe(2);
  expect(routeRiotSfx(api)).toBe(0);
  const ui = channels.get('sfx-ui')!;
  ui.playSound('/fe/lol-parties/sfx-lobby-banner-intro-flare.ogg');
  enabled.value = true;
  await ui.playSound('/fe/lol-parties/sfx-lobby-banner-intro-flare.ogg');
  channels.get('sfx-notifications')!.createSound('/fe/lol-static-assets/sounds/sfx-parties-member-banner-invited.ogg', { a: 1 });
  ui.createSound('/fe/lol-champ-select/sounds/sfx-ui-jade-champselect-yourturn.ogg');
  channels.get('music')!.createSound('/fe/lol-parties/sfx-lobby-banner-intro-flare.ogg');
  expect(made).toEqual([
    'sfx-ui:/fe/lol-parties/sfx-lobby-banner-intro-flare.ogg',
    `sfx-ui:endfield/${SILENCE}`,
    `sfx-notifications:endfield/${SILENCE}`,
    'sfx-ui:/fe/lol-champ-select/sounds/sfx-ui-jade-champselect-yourturn.ogg',
    'music:/fe/lol-parties/sfx-lobby-banner-intro-flare.ogg',
  ]);
  expect(routeRiotSfx(null)).toBe(0);
  expect(routeRiotSfx({ getChannel: vi.fn(() => false) })).toBe(0);
});
