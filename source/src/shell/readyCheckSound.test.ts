import { signal } from '@preact/signals';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Lcu } from '../lcu';
import { readyCheck, ready } from '../test/fixtures';
import { ACCEPT_LOOP, setRiotAudio, startReadyCheckSound, STEP_MS, stopAcceptLoop, WATCH_MS, type RiotAudio } from './readyCheckSound';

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

test('the Riot audio API set by Pengu is used by default', () => {
  setRiotAudio(audio);
  stop = startReadyCheckSound({ readyCheck: rc });
  rc.value = ready(readyCheck({ state: 'EveryoneReady', playerResponse: 'Accepted' }));
  const loop = new FakeSound(LOOP_URL, channel);
  loop.start();
  vi.advanceTimersByTime(STEP_MS);
  expect(loop.stop).toHaveBeenCalledTimes(1);
});
