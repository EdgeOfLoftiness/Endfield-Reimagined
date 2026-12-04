import { effect } from '@preact/signals';
import type { Lcu } from '../lcu';
import { enabled } from './layer';

export const ACCEPT_LOOP = 'sfx-readycheck-ringmagic-accepted-loop';
const CHANNEL = 'sfx-ui';
export const WATCH_MS = 10_000;
export const STEP_MS = 200;
export const READY_CHECK_SOUND = /\/sfx-readycheck-[^/]*$/i;
const PROBES = ['sfx-ui', 'music'];
const MUTED = '__efReadyCheckMuted';

interface RiotSound {
  get?: (key: string) => unknown;
  url?: unknown;
  stop?: () => unknown;
  dispose?: () => unknown;
}

interface RiotChannel {
  playingSounds?: unknown;
  createSound?: (url: string | null) => unknown;
}

export interface RiotAudio {
  getChannel(name: string): RiotChannel | false | null | undefined;
}

let riotAudio: RiotAudio | null = null;

export function setRiotAudio(api: unknown): void {
  riotAudio = api && typeof (api as RiotAudio).getChannel === 'function' ? (api as RiotAudio) : null;
  muteRiotReadyCheck(riotAudio, () => enabled.peek());
}

const urlOf = (sound: RiotSound): string => {
  const url = typeof sound.get === 'function' ? sound.get('url') : sound.url;
  return typeof url === 'string' ? url : '';
};

const quiet = (fn: () => unknown): void => {
  try {
    void Promise.resolve(fn()).catch(() => {});
  } catch {
    return;
  }
};

export function muteRiotReadyCheck(api: RiotAudio | null, active: () => boolean): number {
  if (!api) return 0;
  let patched = 0;
  for (const name of PROBES) {
    const channel = api.getChannel(name);
    if (!channel || typeof channel.createSound !== 'function') continue;
    let probe: RiotSound | null;
    try {
      probe = channel.createSound(null) as RiotSound | null;
    } catch {
      continue;
    }
    const proto = probe && typeof probe === 'object' ? (Object.getPrototypeOf(probe) as Record<string, unknown> | null) : null;
    quiet(() => probe?.dispose?.());
    if (!proto || proto === Object.prototype || typeof proto.play !== 'function' || proto[MUTED]) continue;
    const play = proto.play as (this: RiotSound, ...args: unknown[]) => unknown;
    proto.play = function (this: RiotSound, ...args: unknown[]) {
      if (active() && READY_CHECK_SOUND.test(urlOf(this))) return Promise.resolve(this);
      return play.apply(this, args);
    };
    proto[MUTED] = true;
    patched++;
  }
  return patched;
}

export function stopAcceptLoop(api: RiotAudio | null = riotAudio): number {
  const channel = api?.getChannel(CHANNEL);
  const playing = channel ? channel.playingSounds : null;
  if (!Array.isArray(playing)) return 0;
  let stopped = 0;
  for (const sound of [...playing] as RiotSound[]) {
    if (!urlOf(sound).includes(ACCEPT_LOOP) || typeof sound.stop !== 'function') continue;
    try {
      void Promise.resolve(sound.stop()).catch(() => {});
      stopped++;
    } catch {
      continue;
    }
  }
  return stopped;
}

export function startReadyCheckSound(lcu: Pick<Lcu, 'readyCheck'>, api: () => RiotAudio | null = () => riotAudio): () => void {
  let wasInProgress = false;
  let timer: ReturnType<typeof setInterval> | null = null;
  const halt = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };
  const stop = effect(() => {
    const inProgress = lcu.readyCheck.value.data?.state === 'InProgress';
    if (inProgress) {
      wasInProgress = true;
      halt();
      return;
    }
    if (!wasInProgress) return;
    wasInProgress = false;
    halt();
    stopAcceptLoop(api());
    let left = Math.ceil(WATCH_MS / STEP_MS);
    timer = setInterval(() => {
      stopAcceptLoop(api());
      if (--left <= 0) halt();
    }, STEP_MS);
  });
  return () => {
    stop();
    halt();
  };
}
