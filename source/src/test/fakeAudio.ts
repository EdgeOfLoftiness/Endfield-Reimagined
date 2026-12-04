import { vi } from 'vitest';

export class FakeParam {
  value = 0;
  ramps: Array<[number, number]> = [];
  cancelScheduledValues() {}
  setValueAtTime(v: number) {
    this.value = v;
  }
  linearRampToValueAtTime(v: number, t: number) {
    this.value = v;
    this.ramps.push([v, t]);
  }
}

export interface FakeSource {
  buffer: unknown;
  loop: boolean;
  loopStart: number;
  loopEnd: number;
  connect: ReturnType<typeof vi.fn>;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
}

export class FakeContext {
  static made: FakeContext[] = [];
  state: AudioContextState = 'running';
  currentTime = 10;
  destination = {};
  gain = { gain: new FakeParam(), connect: vi.fn() };
  sources: FakeSource[] = [];
  constructor(public options?: AudioContextOptions) {
    FakeContext.made.push(this);
  }
  createGain() {
    return this.gain;
  }
  createBufferSource() {
    const s: FakeSource = { buffer: null, loop: false, loopStart: 0, loopEnd: 0, connect: vi.fn(), start: vi.fn(), stop: vi.fn() };
    this.sources.push(s);
    return s;
  }
  decodeAudioData = vi.fn(async () => ({ duration: 210 }));
  resume = vi.fn(async () => void (this.state = 'running'));
  suspend = vi.fn(async () => void (this.state = 'suspended'));
  close = vi.fn(async () => void (this.state = 'closed'));
}
