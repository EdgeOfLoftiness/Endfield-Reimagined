export interface Prize {
  name: string;
  art?: string;
  count?: number;
  rank?: number;
  chase?: boolean;
}

export interface Cell {
  art?: string;
  symbol?: string;
  hot?: boolean;
  rank?: number;
}

export type Decoy = string | { art: string; rank?: number };

export interface Spin {
  cells: number;
  ms: number;
  power: number;
  rest: number;
  creep: number;
  creepMs: number;
  creepPower: number;
}

export interface Beside {
  lean: Cell | null;
  far: Cell | null;
}

export const RARE_SYMBOL = '★';
export const RARE_RANK = 3;
export const RARE_CHANCE = 0.015;
export const BLANK_SYMBOL = '?';
export const MISS_SYMBOL = '✕';
export const CASE_ODDS: Array<[number, number]> = [
  [0.74, -1],
  [0.93, 0],
  [0.985, 1],
  [1, 2],
];
export const LEAD = 5;
export const OPEN_MS = 800;
export const SETTLE_MS = 280;
export const REVEAL_PAUSE_MS = 900;
export const EDGE_CHANCE = 0.9;
export const EDGE_MAX = 0.475;
export const EDGE_SPREAD = 0.08;
export const CENTRE_MAX = 0.25;

export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rankOf = (p: Prize): number => (typeof p.rank === 'number' ? p.rank : p.chase ? 2 : -1);

export function ranked(prizes: Prize[]): Prize[] {
  return prizes
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rankOf(b.p) - rankOf(a.p) || a.i - b.i)
    .map((x) => x.p);
}

export function rollRank(random: () => number): number {
  const roll = random();
  return (CASE_ODDS.find(([upTo]) => roll < upTo) ?? [1, -1])[1];
}

export function poolOf(decoys: Decoy[], random: () => number): Cell[] {
  const seen = new Map<string, Cell>();
  const out: Cell[] = [];
  for (const d of decoys) {
    const art = typeof d === 'string' ? d : d.art;
    if (!art) continue;
    const rank = typeof d === 'string' ? undefined : d.rank;
    const cell = seen.get(art) ?? { art, rank: typeof rank === 'number' ? rank : rollRank(random) };
    seen.set(art, cell);
    out.push(cell);
  }
  return out;
}

export const rareCell = (): Cell => ({ symbol: RARE_SYMBOL, hot: true, rank: RARE_RANK });

const plainCell = (pool: Cell[], random: () => number): Cell => pool[Math.floor(random() * pool.length)] ?? { symbol: BLANK_SYMBOL, rank: rollRank(random) };

export function decoyCells(pool: Cell[], random: () => number, count: number): Cell[] {
  const out: Cell[] = [];
  for (let i = 0; i < count; i++) {
    const near = [out[i - 1], out[i - 2]];
    if (random() < RARE_CHANCE && !near.some((c) => c?.hot)) {
      out.push(rareCell());
      continue;
    }
    const far = pool.filter((c) => !near.some((n) => n?.art === c.art));
    const next = pool.filter((c) => out[i - 1]?.art !== c.art);
    out.push(plainCell(far.length ? far : next.length ? next : pool, random));
  }
  return out;
}

export const prizeCell = (p: Prize | null): Cell => (p ? (p.art ? { art: p.art, rank: rankOf(p) } : { symbol: BLANK_SYMBOL, rank: rankOf(p) }) : { symbol: MISS_SYMBOL, rank: -1 });

export const mystery = (p: Prize | null): boolean => !!p && (rankOf(p) >= 2 || !!p.chase);

export function stripOf(final: Cell, spin: Spin, pool: Cell[], random: () => number, beside: Beside, hide: string | undefined = final.art): Cell[] {
  const others = pool.filter((cell) => cell.art !== hide);
  const from = others.length >= 4 ? others : pool;
  const cells = decoyCells(from, random, LEAD + spin.cells + LEAD + 2);
  const at = LEAD + spin.cells;
  for (let n = -2; n <= 2; n++) if (cells[at + n]?.hot) cells[at + n] = plainCell(from, random);
  cells[at] = final;
  if (beside.lean) cells[at + sideOf(spin)] = beside.lean;
  if (beside.far) cells[at - sideOf(spin)] = beside.far;
  return cells;
}

export function restOf(random: () => number): number {
  const side = random() < 0.5 ? -1 : 1;
  const edge = random() < EDGE_CHANCE;
  const roll = random();
  return side * (edge ? EDGE_MAX - EDGE_SPREAD * roll * roll : CENTRE_MAX * roll);
}

export function reelSpin(random: () => number): Spin {
  return { cells: 64, ms: 16000, power: 3.2, rest: restOf(random), creep: 1, creepMs: 6500, creepPower: 2.6 };
}

export function besideOf(top: Prize | null, pool: Cell[], random: () => number): Beside {
  const rank = top ? rankOf(top) : -2;
  const others = pool.filter((c) => c.art !== top?.art);
  const pick = (list: Cell[], not?: Cell | null): Cell | null => {
    const free = list.filter((c) => c.art !== not?.art);
    const from = free.length ? free : list;
    return from[Math.floor(random() * from.length)] ?? null;
  };
  if (rank >= 1) {
    const floor = Math.min(...others.map((c) => c.rank ?? -1));
    const low = others.filter((c) => (c.rank ?? -1) === floor);
    const lean = pick(low);
    return { lean, far: pick(low, lean) };
  }
  const better = others.filter((c) => (c.rank ?? -1) > rank);
  const peak = Math.max(...better.map((c) => c.rank ?? -1));
  return { lean: rareCell(), far: pick(better.filter((c) => (c.rank ?? -1) === peak)) };
}

export const sideOf = (spin: Spin): number => (spin.rest < 0 ? -1 : 1);

export const spinEnd = (spin: Spin): number => spin.ms + SETTLE_MS;

export function reelAt(ms: number, spin: Spin): number {
  const goal = spin.cells + spin.rest;
  if (ms <= 0) return 0;
  if (ms >= spin.ms) return goal;
  const mainMs = spin.ms - spin.creepMs;
  const far = goal - spin.creep;
  const speed = (spin.creep * spin.creepPower) / spin.creepMs;
  if (ms < mainMs) return speed * ms + (far - speed * mainMs) * (1 - Math.pow(1 - ms / mainMs, spin.power));
  return far + spin.creep * (1 - Math.pow(1 - (ms - mainMs) / spin.creepMs, spin.creepPower));
}
