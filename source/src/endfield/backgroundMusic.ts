import { asset } from './assets';

export const BACKGROUND_MUSIC = 'audio/background-loop.ogg';
export const LOOP_START_S = 1475664 / 48000;
export const LOOP_END_S = 9826960 / 48000;
export const DECODE_RATE = 32000;
export const FADE_IN_S = 2.5;
export const FADE_OUT_S = 0.9;

export interface MusicTrack {
  id: string;
  file: string;
  loop: [number, number] | null;
}

export const DEFAULT_TRACK: MusicTrack = { id: 'planters-trace', file: BACKGROUND_MUSIC, loop: [LOOP_START_S, LOOP_END_S] };

export const IN_GAME = new Set(['GameStart', 'InProgress', 'Reconnect']);
export const QUIET = new Set(['ReadyCheck', 'ChampSelect']);

export type MusicState = 'play' | 'pause' | 'release';

export interface MusicContext {
  visible: boolean;
  focused: boolean;
  phase: string;
  framed: boolean;
  volume: number;
}

export const BACKGROUND_SHARE = 0.2;

export function musicState({ visible, phase, framed, volume }: MusicContext): MusicState {
  if (!visible || volume <= 0 || IN_GAME.has(phase)) return 'release';
  if (framed || QUIET.has(phase)) return 'pause';
  return 'play';
}

export function musicLevel({ focused, volume }: Pick<MusicContext, 'focused' | 'volume'>): number {
  return focused ? volume : volume * BACKGROUND_SHARE;
}

type Ctx = AudioContext;

export class LoopMusic {
  private ctx: Ctx | null = null;
  private gain: GainNode | null = null;
  private source: AudioBufferSourceNode | null = null;
  private loading: Promise<void> | null = null;
  private state: MusicState = 'release';
  private volume = 0;
  private generation = 0;
  private suspendTimer: ReturnType<typeof setTimeout> | null = null;
  private repeat = true;
  private startedAt = 0;
  onEnded: (() => void) | null = null;

  constructor(
    private readonly make: () => Ctx | null = () => (typeof AudioContext === 'undefined' ? null : new AudioContext({ sampleRate: DECODE_RATE })),
    private readonly fetchData: (url: string) => Promise<ArrayBuffer> = (url) => fetch(url).then((r) => r.arrayBuffer()),
    private track: MusicTrack = DEFAULT_TRACK,
    private readonly resolve: (file: string) => string = asset,
  ) {}

  get trackId(): string {
    return this.track.id;
  }

  position(): { at: number; duration: number } | null {
    const source = this.source;
    const ctx = this.ctx;
    const duration = source?.buffer?.duration;
    if (!source || !ctx || !duration) return null;
    let at = Math.max(0, ctx.currentTime - this.startedAt);
    if (source.loop && at > source.loopEnd && source.loopEnd > source.loopStart) at = source.loopStart + ((at - source.loopStart) % (source.loopEnd - source.loopStart));
    return { at: Math.min(at, duration), duration };
  }

  setTrack(track: MusicTrack, repeat = true): void {
    const same = track.id === this.track.id;
    this.track = track;
    this.repeat = repeat;
    if (same) {
      if (this.source) this.loopOn(this.source);
      return;
    }
    this.generation++;
    this.loading = null;
    const old = this.source;
    const ctx = this.ctx;
    this.source = null;
    if (old && ctx) {
      this.ramp(0, FADE_OUT_S);
      try {
        old.stop(ctx.currentTime + FADE_OUT_S);
      } catch {
        old.disconnect?.();
      }
    }
    else if (ctx && this.gain) this.ramp(0, 0.05);
    if (this.state !== 'release') void this.apply(old && ctx ? ctx.currentTime + FADE_OUT_S : 0);
  }

  private loopOn(source: AudioBufferSourceNode): void {
    const loop = this.repeat;
    source.loop = loop;
    const duration = source.buffer?.duration ?? 0;
    const [start, end] = loop && this.track.loop ? this.track.loop : [0, duration];
    source.loopStart = start;
    source.loopEnd = Math.min(end, duration || end);
  }

  get current(): MusicState {
    return this.state;
  }

  get loaded(): boolean {
    return !!this.source;
  }

  set(state: MusicState, volume: number): void {
    this.volume = volume;
    this.state = state;
    if (state === 'release') this.release();
    else void this.apply();
  }

  private ramp(to: number, seconds: number): void {
    if (!this.ctx || !this.gain) return;
    const now = this.ctx.currentTime;
    const g = this.gain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(to, now + seconds);
  }

  private async apply(when = 0): Promise<void> {
    if (this.suspendTimer) {
      clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    if (!this.ctx) {
      const ctx = this.make();
      if (!ctx) return;
      this.ctx = ctx;
      this.gain = ctx.createGain();
      this.gain.gain.value = 0;
      this.gain.connect(ctx.destination);
    }
    if (!this.source) {
      const generation = this.generation;
      const ctx = this.ctx;
      const track = this.track;
      this.loading ??= this.fetchData(this.resolve(track.file))
        .then((data) => ctx.decodeAudioData(data))
        .then((buffer) => {
          if (generation !== this.generation || this.ctx !== ctx || !this.gain) return;
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          this.loopOn(source);
          source.connect(this.gain);
          source.onended = () => {
            if (this.source !== source) return;
            this.source = null;
            this.onEnded?.();
          };
          if (when > ctx.currentTime) source.start(when);
          else source.start();
          this.startedAt = Math.max(when, ctx.currentTime);
          this.source = source;
        })
        .catch(() => {})
        .finally(() => {
          this.loading = null;
        });
      await this.loading;
      if (generation !== this.generation || !this.source) return;
    }
    const ctx = this.ctx;
    if (!ctx) return;
    if (this.state === 'play') {
      if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
      if (when > ctx.currentTime && this.gain) {
        const g = this.gain.gain;
        g.cancelScheduledValues(when);
        g.setValueAtTime(0, when);
        g.linearRampToValueAtTime(this.volume, when + FADE_IN_S);
      } else {
        const lower = !!this.gain && this.gain.gain.value > this.volume;
        this.ramp(this.volume, lower ? FADE_OUT_S : FADE_IN_S);
      }
    } else if (this.state === 'pause') {
      this.ramp(0, FADE_OUT_S);
      this.suspendTimer = setTimeout(() => {
        this.suspendTimer = null;
        if (this.state === 'pause' && this.ctx === ctx) void ctx.suspend().catch(() => {});
      }, FADE_OUT_S * 1000 + 60);
    }
  }

  private release(): void {
    this.generation++;
    if (this.suspendTimer) {
      clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    const ctx = this.ctx;
    const source = this.source;
    if (!ctx) return;
    this.ramp(0, FADE_OUT_S);
    this.ctx = null;
    this.gain = null;
    this.source = null;
    setTimeout(() => {
      try {
        source?.stop();
      } catch {
        return void ctx.close().catch(() => {});
      }
      void ctx.close().catch(() => {});
    }, FADE_OUT_S * 1000 + 60);
  }
}
