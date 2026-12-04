import { signal } from '@preact/signals';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Lcu } from '../lcu';
import { readyCheck, ready } from '../test/fixtures';
import { enabled } from './layer';
import { ACCEPT_LOOP, muteRiotReadyCheck, setRiotAudio, startReadyCheckSound, STEP_MS, stopAcceptLoop, WATCH_MS, type RiotAudio } from './readyCheckSound';

type Check = NonNullable<Lcu['readyCheck']['value']['data']>;

const LOOP_URL = `/fe/lol-static-assets/sounds/${ACCEPT_LOOP}.ogg`;
const OTHER_URL = '/fe/lol-static-assets/sounds/sfx-readycheck-lowspec-outro-accepted.ogg';

class FakeSound {
  constructor(
    private readonly url: string,
    private readonly channel: { playingSounds: FakeSound[] },
  ) {}
  get(key: string) {
    return key === 'url' ? this.url : undefined;
  }
  start() {
    this.channel.playingSounds.push(this);
  }
  stop = vi.fn(() => {
    this.channel.playingSounds.splice(this.channel.playingSounds.indexOf(this), 1);
    return Promise.resolve(this);
  });
}

let channel: { playingSounds: FakeSound[] };
let audio: RiotAudio;
let rc: Lcu['readyCheck'];
let stop: (() => void) | null;

beforeEach(() => {
  vi.useFakeTimers();
  channel = { playingSounds: [] };
  audio = { getChannel: (name) => (name === 'sfx-ui' ? channel : false) };
  rc = signal(ready(readyCheck({ playerResponse: 'None' }))) as Lcu['readyCheck'];
  stop = null;
});

afterEach(() => {
  stop?.();
  setRiotAudio(null);
  vi.useRealTimers();
});

test('stops only the accepted loop that is playing', () => {
  const loop = new FakeSound(LOOP_URL, channel);
  const outro = new FakeSound(OTHER_URL, channel);
  loop.start();
  outro.start();
  expect(stopAcceptLoop(audio)).toBe(1);
  expect(loop.stop).toHaveBeenCalledTimes(1);
  expect(outro.stop).not.toHaveBeenCalled();
  expect(channel.playingSounds).toEqual([outro]);
});

test('without the Riot audio API or a channel nothing breaks', () => {
  expect(stopAcceptLoop(null)).toBe(0);
  expect(stopAcceptLoop({ getChannel: () => false })).toBe(0);
  expect(stopAcceptLoop({ getChannel: () => ({ playingSounds: 'x' }) })).toBe(0);
  setRiotAudio({});
  expect(stopAcceptLoop()).toBe(0);
});

test('a loop that starts late, after everyone accepted, is stopped once it plays', () => {
  stop = startReadyCheckSound({ readyCheck: rc }, () => audio);
  rc.value = ready(readyCheck({ playerResponse: 'Accepted' }));
  rc.value = ready(readyCheck({ playerResponse: 'Accepted', state: 'EveryoneReady' }));
  rc.value = ready<Check>(null);
  const loop = new FakeSound(LOOP_URL, channel);
  vi.advanceTimersByTime(STEP_MS * 3);
  loop.start();
  vi.advanceTimersByTime(STEP_MS);
  expect(loop.stop).toHaveBeenCalledTimes(1);
  expect(channel.playingSounds).toEqual([]);
});

test('while waiting for the others the loop keeps playing', () => {
  stop = startReadyCheckSound({ readyCheck: rc }, () => audio);
  rc.value = ready(readyCheck({ playerResponse: 'Accepted' }));
  const loop = new FakeSound(LOOP_URL, channel);
  loop.start();
  vi.advanceTimersByTime(WATCH_MS);
  expect(loop.stop).not.toHaveBeenCalled();
});

test('the watch ends after a while', () => {
  stop = startReadyCheckSound({ readyCheck: rc }, () => audio);
  rc.value = ready<Check>(null);
  vi.advanceTimersByTime(WATCH_MS + STEP_MS);
  const loop = new FakeSound(LOOP_URL, channel);
  loop.start();
  vi.advanceTimersByTime(WATCH_MS);
  expect(loop.stop).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

const INTRO_URL = '/fe/lol-static-assets/sounds/sfx-readycheck-lowspec-intro.ogg';
const PORTAL_URL = '/lol-game-data/assets/content/src/LeagueClient/GameModeAssets/Classic_SRU/Sound/sfx-readycheck-sr-portal.ogg';
const CHAT_URL = '/fe/lol-social/sounds/sfx-soc-notif-chat-rcvd.ogg';

function riotLike() {
  const played: string[] = [];
  const disposed: Array<string | null> = [];
  type Sound = { url: string | null; play: () => Promise<unknown> };
  function RiotSound(this: Sound, url: string | null) {
    this.url = url;
  }
  Object.assign(RiotSound.prototype, {
    get(this: Sound, key: string) {
      return key === 'url' ? this.url : undefined;
    },
    play(this: Sound) {
      played.push(String(this.url));
      return Promise.resolve(this);
    },
    dispose(this: Sound) {
      disposed.push(this.url);
      return Promise.resolve(this);
    },
  });
  const make = (url: string | null) => new (RiotSound as unknown as new (u: string | null) => Sound)(url);
  const channel = () => ({ playingSounds: [], createSound: vi.fn(make) });
  const channels: Record<string, ReturnType<typeof channel>> = { 'sfx-ui': channel(), music: channel() };
  const api: RiotAudio = { getChannel: (name) => channels[name] ?? false };
  return { api, played, disposed, make };
}

test("with the interface on, Riot's ready check sounds (intro, countdown, map portal, accept loop) do not play; other sounds do", async () => {
  const riot = riotLike();
  let on = true;
  expect(muteRiotReadyCheck(riot.api, () => on)).toBe(1);
  expect(riot.disposed).toEqual([null, null]);
  const intro = riot.make(INTRO_URL);
  await expect(intro.play()).resolves.toBe(intro);
  await riot.make(PORTAL_URL).play();
  await riot.make(`/fe/lol-static-assets/sounds/${ACCEPT_LOOP}.ogg`).play();
  await riot.make(CHAT_URL).play();
  expect(riot.played).toEqual([CHAT_URL]);
  on = false;
  await riot.make(INTRO_URL).play();
  expect(riot.played).toEqual([CHAT_URL, INTRO_URL]);
});

test("Riot's sound is patched only once, and without the Riot audio API nothing breaks", async () => {
  const riot = riotLike();
  expect(muteRiotReadyCheck(riot.api, () => true)).toBe(1);
  expect(muteRiotReadyCheck(riot.api, () => true)).toBe(0);
  await riot.make(INTRO_URL).play();
  await riot.make(CHAT_URL).play();
  expect(riot.played).toEqual([CHAT_URL]);
  expect(muteRiotReadyCheck(null, () => true)).toBe(0);
  expect(muteRiotReadyCheck({ getChannel: () => ({ playingSounds: [] }) }, () => true)).toBe(0);
  expect(muteRiotReadyCheck({ getChannel: () => ({ createSound: () => { throw new Error('x'); } }) }, () => true)).toBe(0);
  expect(muteRiotReadyCheck({ getChannel: () => ({ createSound: () => ({}) }) }, () => true)).toBe(0);
});

test("Pengu's Riot audio API mutes the ready check only while the interface is on", async () => {
  const riot = riotLike();
  const was = enabled.value;
  setRiotAudio(riot.api);
  enabled.value = true;
  await riot.make(INTRO_URL).play();
  enabled.value = false;
  await riot.make(PORTAL_URL).play();
  enabled.value = was;
  expect(riot.played).toEqual([PORTAL_URL]);
});

test('the Riot audio API set by Pengu is used by default', () => {
  setRiotAudio(audio);
  stop = startReadyCheckSound({ readyCheck: rc });
  rc.value = ready(readyCheck({ state: 'EveryoneReady', playerResponse: 'Accepted' }));
  const loop = new FakeSound(LOOP_URL, channel);
  loop.start();
  vi.advanceTimersByTime(STEP_MS);
  expect(loop.stop).toHaveBeenCalledTimes(1);
});
