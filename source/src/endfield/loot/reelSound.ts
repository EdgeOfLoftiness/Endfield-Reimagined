type Wave = 'sine' | 'square' | 'triangle' | 'sawtooth';

interface Note {
  at: number;
  from: number;
  to?: number;
  ms: number;
  gain: number;
  wave: Wave;
}

const NOTE: Record<string, number> = { C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, G4: 392, C5: 523.25, E5: 659.25, G5: 783.99, C6: 1046.5, E6: 1318.5, G6: 1568, C7: 2093 };
const hz = (name: string): number => NOTE[name] ?? 440;

export const CHIME: string[][] = [
  ['C5', 'G5'],
  ['C5', 'E5', 'G5'],
  ['C5', 'E5', 'G5', 'C6'],
  ['C5', 'G5', 'C6', 'E6', 'G6'],
];

export class ReelSound {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private lastTick = -1;

  constructor(private readonly volume: number) {}

  private ready(): AudioContext | null {
    if (this.volume <= 0) return null;
    if (this.ctx) return this.ctx;
    const Ctor = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;
    if (!Ctor) return null;
    try {
      const ctx = new Ctor();
      const out = ctx.createGain();
      out.gain.value = Math.min(1, this.volume) * 0.6;
      out.connect(ctx.destination);
      this.ctx = ctx;
      this.out = out;
      return ctx;
    } catch {
      return null;
    }
  }

  private note(n: Note): void {
    const ctx = this.ready();
    if (!ctx || !this.out) return;
    try {
      const start = ctx.currentTime + n.at / 1000;
      const end = start + n.ms / 1000;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = n.wave;
      osc.frequency.setValueAtTime(n.from, start);
      if (n.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, n.to), end);
      amp.gain.setValueAtTime(0.0001, start);
      amp.gain.exponentialRampToValueAtTime(n.gain, start + Math.min(0.012, n.ms / 4000));
      amp.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(amp);
      amp.connect(this.out);
      osc.start(start);
      osc.stop(end + 0.02);
    } catch {
      return;
    }
  }

  tick(now: number, slow = 0): void {
    if (now - this.lastTick < 46) return;
    this.lastTick = now;
    this.note({ at: 0, from: 1250 - slow * 380, to: 760 - slow * 200, ms: 26 + slow * 18, gain: 0.1 + slow * 0.08, wave: 'square' });
  }

  open(): void {
    this.note({ at: 0, from: 340, to: 90, ms: 200, gain: 0.26, wave: 'triangle' });
    this.note({ at: 190, from: 120, to: 240, ms: 120, gain: 0.16, wave: 'triangle' });
  }

  stop(): void {
    this.note({ at: 0, from: 170, to: 62, ms: 150, gain: 0.5, wave: 'sine' });
    this.note({ at: 0, from: 1900, to: 900, ms: 22, gain: 0.14, wave: 'square' });
  }

  reveal(rank: number | null): void {
    if (rank === null) {
      this.note({ at: 0, from: hz('E4'), to: hz('C4'), ms: 420, gain: 0.16, wave: 'triangle' });
      return;
    }
    const notes = CHIME[Math.max(0, Math.min(CHIME.length - 1, rank + 1))] ?? [];
    notes.forEach((n, i) => this.note({ at: i * 95, from: hz(n), ms: i === notes.length - 1 ? 520 : 180, gain: 0.2, wave: 'triangle' }));
  }

  close(): void {
    const ctx = this.ctx;
    this.ctx = null;
    this.out = null;
    if (!ctx) return;
    try {
      void ctx.close();
    } catch {
      return;
    }
  }
}
