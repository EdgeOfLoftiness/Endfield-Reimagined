import type { LottiePlayer } from 'lottie-web';
import { asset } from '../assets';

export const GENERIC_ASSETS = '/lol-game-data/assets/v1/generic-assets.json';
export const IMAGE_MAP = 'regalia-ranked-promotion-images';
export const CONTROL_LAYER = 'Animation Control Layer';
export const DIMMING_LAYER = 'Black Dimming';

export const EMERALD_PARTS = ['Base', 'Face', 'Crown_d1', 'Crown_d2', 'Crown_d3', 'Crown_d4', 'S1', 'S2', 'S3'];

export const originalUrl = (file: string, ext: 'json' | 'webm' | 'ogg'): string => asset(`rankup/${file}.${ext}`);

export const EMERALD_SHAPED = ['S1', 'S2'];

export const emeraldImages = (): Record<string, string> =>
  Object.fromEntries(
    [...EMERALD_PARTS.flatMap((part) => [part, `${part}_sheenG`]), ...EMERALD_SHAPED.map((part) => `${part}_hotG`)].map((name) => [`Emerald_${name}.png`, asset(`rankup/emerald/${name}.webp`)]),
  );

interface LottieValue {
  a?: number;
  k?: unknown;
  x?: unknown;
  s?: unknown;
  y?: unknown;
  [key: string]: unknown;
}

interface LottieEffect {
  nm?: string;
  ef?: { v?: LottieValue }[];
}

interface LottieLayer {
  nm?: string;
  ks?: Record<string, LottieValue>;
  ef?: LottieEffect[];
  [key: string]: unknown;
}

interface LottieAsset {
  id?: string;
  u?: string;
  p?: string;
  e?: number;
  layers?: LottieLayer[];
}

export interface LottieData {
  layers?: LottieLayer[];
  assets?: LottieAsset[];
  [key: string]: unknown;
}

const REFERENCE = /thisComp\.layer\('([^']+)'\)\.effect\('([^']+)'\)\('(Checkbox|Point)'\)/;

const pad = (v: unknown): unknown => (Array.isArray(v) && v.length === 2 ? [...(v as number[]), 0] : v);

function point(v: LottieValue): LottieValue {
  if (v.a !== 1 || !Array.isArray(v.k)) return { a: 0, k: pad(v.k) };
  return {
    a: 1,
    k: (v.k as Record<string, unknown>[]).map((frame) => {
      const next = { ...frame };
      for (const key of ['s', 'e', 'to', 'ti']) if (key in next) next[key] = pad(next[key]);
      return next;
    }),
  };
}

function hasExpression(o: unknown): boolean {
  if (Array.isArray(o)) return o.some(hasExpression);
  if (!o || typeof o !== 'object') return false;
  const v = o as Record<string, unknown>;
  return typeof v.x === 'string' || Object.values(v).some(hasExpression);
}

export function imagePaths(data: LottieData): string[] {
  return (data.assets ?? []).filter((a) => !a.layers && typeof a.p === 'string').map((a) => `${a.u ?? ''}${a.p}`);
}

export function bakeLottie(data: LottieData, images: Record<string, unknown>, flags: Record<string, boolean> = {}): LottieData | null {
  for (const a of data.assets ?? []) {
    if (a.layers || typeof a.p !== 'string') continue;
    const path = images[a.p.split('?')[0] ?? ''];
    if (typeof path !== 'string' || !path) return null;
    a.u = '';
    a.p = path;
    a.e = 0;
  }
  for (const a of data.assets ?? []) for (const l of a.layers ?? []) if (l.nm === DIMMING_LAYER && l.ks) l.ks.o = { a: 0, k: 0 };
  const layers = data.layers ?? [];
  const controls = new Map<string, LottieValue>();
  for (const e of layers.find((l) => l.nm === CONTROL_LAYER)?.ef ?? []) {
    const v = e.ef?.[0]?.v;
    if (!e.nm || !v) continue;
    if (e.nm in flags) v.k = flags[e.nm] ? 1 : 0;
    controls.set(e.nm, v);
  }
  for (const layer of layers) {
    for (const [name, value] of Object.entries(layer.ks ?? {})) {
      if (typeof value.x !== 'string') continue;
      const m = REFERENCE.exec(value.x);
      const control = m && m[1] === CONTROL_LAYER ? controls.get(m[2] ?? '') : undefined;
      if (!m || !control || !layer.ks) return null;
      layer.ks[name] = m[3] === 'Point' ? point(control) : { a: 0, k: control.k ? 100 : 0 };
    }
  }
  return hasExpression(data.layers) || hasExpression(data.assets) ? null : data;
}

async function json(url: string): Promise<unknown> {
  try {
    const r = await fetch(url);
    return r.ok ? ((await r.json()) as unknown) : null;
  } catch {
    return null;
  }
}

const loads = (src: string): Promise<boolean> =>
  new Promise((done) => {
    const img = new Image();
    img.onload = () => done(true);
    img.onerror = () => done(false);
    img.src = src;
  });

export async function loadOriginal(file: string, flags: Record<string, boolean> = {}): Promise<{ lottie: LottiePlayer; data: LottieData } | null> {
  const [mod, data, generic] = await Promise.all([import('lottie-web/build/player/lottie_light'), json(originalUrl(file, 'json')), json(GENERIC_ASSETS)]);
  const images = (generic as Record<string, unknown> | null)?.[IMAGE_MAP];
  if (!data || !images || typeof images !== 'object') return null;
  const baked = bakeLottie(data as LottieData, { ...(images as Record<string, unknown>), ...emeraldImages() }, flags);
  if (!baked) return null;
  const ok = await Promise.all(imagePaths(baked).map(loads));
  return ok.every(Boolean) ? { lottie: mod.default, data: baked } : null;
}
