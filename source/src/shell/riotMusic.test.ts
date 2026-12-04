import { afterEach, expect, test } from 'vitest';
import { enabled } from './layer';
import type { RiotAudio } from './readyCheckSound';
import { holdRiotMusic, RIOT_MUSIC, silenceRiotMusic } from './riotMusic';

function riotChannel(name: string) {
  const changes: number[] = [];
  function Channel(this: { options: Record<string, unknown>; name: string }) {
    this.name = name;
    this.options = { volume: 1, defaultVolume: 1, maxConcurrent: 6 };
  }
  Object.assign(Channel.prototype, {
    get(this: { options: Record<string, unknown> }, key: string) {
      return this.options[key] ?? null;
    },
    set(this: { options: Record<string, unknown> }, key: string, value: unknown) {
      this.options[key] = value;
      if (key === 'volume') changes.push(value as number);
    },
    mute(this: { set: (k: string, v: unknown) => void }) {
      this.set('volume', 0);
    },
    unmute(this: { set: (k: string, v: unknown) => void; get: (k: string) => unknown }) {
      this.set('volume', this.get('defaultVolume'));
    },
  });
  type C = { get(k: string): unknown; set(k: string, v: unknown): void; mute(): void; unmute(): void };
  return { channel: new (Channel as unknown as new () => C)(), changes };
}

function riotLike() {
  const music = riotChannel(RIOT_MUSIC);
  const sfx = riotChannel('sfx-ui');
  const api: RiotAudio = { getChannel: (name) => (name === RIOT_MUSIC ? (music.channel as never) : name === 'sfx-ui' ? (sfx.channel as never) : false) };
  return { api, music, sfx };
}

let stop: (() => void) | null = null;
const was = enabled.value;
afterEach(() => {
  stop?.();
  stop = null;
  enabled.value = was;
});

test("with the interface on, Riot's music channel (home, login, events, champ select) stays at zero whatever the client settings ask; off, it gets the last asked volume back", () => {
  const riot = riotLike();
  let on = true;
  const sync = holdRiotMusic(riot.api, () => on)!;
  sync();
  expect(riot.music.channel.get('volume')).toBe(0);
  riot.music.channel.set('volume', 0.35);
  riot.music.channel.unmute();
  expect(riot.music.channel.get('volume')).toBe(0);
  riot.music.channel.set('maxConcurrent', 2);
  expect(riot.music.channel.get('maxConcurrent')).toBe(2);
  riot.music.channel.set('volume', 0.35);
  on = false;
  sync();
  expect(riot.music.channel.get('volume')).toBe(0.35);
  riot.music.channel.mute();
  on = true;
  sync();
  on = false;
  sync();
  expect(riot.music.channel.get('volume')).toBe(0);
  riot.sfx.channel.set('volume', 0.5);
  expect(riot.sfx.channel.get('volume')).toBe(0.5);
});

test("the channel is held only once, and without Riot's audio API nothing breaks", () => {
  const riot = riotLike();
  expect(holdRiotMusic(riot.api, () => true)).not.toBeNull();
  expect(holdRiotMusic(riot.api, () => true)).toBeNull();
  expect(holdRiotMusic(null, () => true)).toBeNull();
  expect(holdRiotMusic({ getChannel: () => false }, () => true)).toBeNull();
  expect(holdRiotMusic({ getChannel: () => ({ playingSounds: [] }) }, () => true)).toBeNull();
  expect(silenceRiotMusic(null)()).toBeUndefined();
  expect(silenceRiotMusic({})()).toBeUndefined();
});

test("Pengu's Riot audio API: Riot's music follows the interface switch", () => {
  const riot = riotLike();
  enabled.value = true;
  stop = silenceRiotMusic(riot.api);
  expect(riot.music.channel.get('volume')).toBe(0);
  riot.music.channel.set('volume', 0.6);
  expect(riot.music.channel.get('volume')).toBe(0);
  enabled.value = false;
  expect(riot.music.channel.get('volume')).toBe(0.6);
  enabled.value = true;
  expect(riot.music.channel.get('volume')).toBe(0);
});
