import { effect } from '@preact/signals';
import { enabled } from './layer';
import type { RiotAudio } from './readyCheckSound';

export const RIOT_MUSIC = 'music';

interface MusicChannel {
  get(key: string): unknown;
  set(key: string, value: unknown): unknown;
  __efMusicHeld?: boolean;
}

const isChannel = (c: unknown): c is MusicChannel =>
  !!c && typeof (c as MusicChannel).get === 'function' && typeof (c as MusicChannel).set === 'function';

export function holdRiotMusic(api: RiotAudio | null, active: () => boolean): (() => void) | null {
  const channel = api?.getChannel(RIOT_MUSIC);
  if (!isChannel(channel) || channel.__efMusicHeld) return null;
  const set = channel.set;
  let wanted = channel.get('volume');
  channel.set = function (this: MusicChannel, key: string, value: unknown) {
    if (key !== 'volume') return set.call(this, key, value);
    wanted = value;
    return set.call(this, key, active() ? 0 : value);
  };
  channel.__efMusicHeld = true;
  return () => {
    try {
      set.call(channel, 'volume', active() ? 0 : typeof wanted === 'number' ? wanted : 1);
    } catch {
      return;
    }
  };
}

export function silenceRiotMusic(api: unknown): () => void {
  const riot = api && typeof (api as RiotAudio).getChannel === 'function' ? (api as RiotAudio) : null;
  const sync = holdRiotMusic(riot, () => enabled.peek());
  if (!sync) return () => {};
  return effect(() => {
    void enabled.value;
    sync();
  });
}
