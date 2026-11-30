export const int = new Intl.NumberFormat('en');
export const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

export const dec = (n: number | null | undefined, digits = 1): string => (typeof n === 'number' && Number.isFinite(n) ? n.toFixed(digits) : '—');
export const pct = (x: number | null | undefined, digits = 0): string => (typeof x === 'number' && Number.isFinite(x) ? `${(x * 100).toFixed(digits)}%` : '—');
export const big = (n: number): string => (Math.abs(n) >= 10000 ? compact.format(n) : int.format(Math.round(n)));
export const clock = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const signed = (n: number, f: (v: number) => string = (v) => int.format(v)): string => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${f(Math.abs(n))}`;
export const two = (i: number): string => String(i).padStart(2, '0');

export const champIcon = (id: number): string => `/lol-game-data/assets/v1/champion-icons/${id}.png`;
export const profileIcon = (id: number): string => `/lol-game-data/assets/v1/profile-icons/${id}.jpg`;

export const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
