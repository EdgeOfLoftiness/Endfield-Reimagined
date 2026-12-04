import { asset } from '../endfield/assets';
import { enabled } from './layer';
import type { RiotAudio } from './readyCheckSound';

export const SFX_CHANNELS = ['sfx-ui', 'sfx-notifications'] as const;
export const SILENCE = 'audio/silence.wav';

export const SILENCED_SOUNDS: RegExp[] = [/sfx-gameselect-trans-to-lobby\.ogg$/, /sfx-lobby-banner-intro-flare\.ogg$/, /sfx-parties-member-banner-invited\.ogg$/];

export function riotSfxRoute(src: unknown): string | null {
  if (typeof src !== 'string') return null;
  return SILENCED_SOUNDS.some((r) => r.test(src)) ? asset(SILENCE) : null;
}

interface SfxChannel {
  createSound(src: unknown, options?: unknown): unknown;
  __efSfxRouted?: boolean;
}

const isSfxChannel = (c: unknown): c is SfxChannel => !!c && typeof (c as SfxChannel).createSound === 'function';

export function routeRiotSfx(api: unknown, active: () => boolean = () => enabled.peek()): number {
  const riot = api && typeof (api as RiotAudio).getChannel === 'function' ? (api as RiotAudio) : null;
  let routed = 0;
  for (const name of SFX_CHANNELS) {
    const channel = riot?.getChannel(name);
    if (!isSfxChannel(channel) || channel.__efSfxRouted) continue;
    const create = channel.createSound;
    channel.createSound = function (this: SfxChannel, src: unknown, options?: unknown) {
      const to = active() ? riotSfxRoute(src) : null;
      return create.call(this, to ?? src, options);
    };
    channel.__efSfxRouted = true;
    routed++;
  }
  return routed;
}
