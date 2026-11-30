import { useEffect, useRef, useState } from 'preact/hooks';
import { getJson } from '../../screens/profile/data';
import { asset } from '../assets';

export const LOCAL_BANNER = 'ef-xaihi';
export const ME = '\u0000me';

let pool: Promise<string[]> | null = null;

export const bannerPool = (): Promise<string[]> =>
  (pool ??= getJson<unknown>(asset('img/banners/lista.json')).then((l) => (Array.isArray(l) ? l.filter((n): n is string => typeof n === 'string' && n !== LOCAL_BANNER) : [])));

export function resetBannerPool(): void {
  pool = null;
}

export function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface Seat {
  key: string;
  who: string;
}

export type Assigned = Map<string, { who: string; banner?: string }>;

export function assignBanners(seats: Seat[], previous: Assigned, names: string[]): Assigned {
  const next: Assigned = new Map();
  const taken = new Set<string>();
  for (const { key, who } of seats) {
    const prev = previous.get(key);
    const banner = prev && prev.who === who ? prev.banner : undefined;
    next.set(key, { who, banner });
    if (banner) taken.add(banner);
  }
  for (const { key, who } of seats) {
    const seat = next.get(key)!;
    if (seat.banner) continue;
    if (who === ME) {
      seat.banner = LOCAL_BANNER;
      continue;
    }
    if (!who || !names.length) continue;
    let i = hash(who) % names.length;
    for (let k = 0; k < names.length && taken.has(names[i]!); k++) i = (i + 1) % names.length;
    seat.banner = names[i];
    taken.add(names[i]!);
  }
  return next;
}

export function useBanners(seats: Seat[]): Map<string, string> {
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    void bannerPool().then((l) => live && setNames(l));
    return () => void (live = false);
  }, []);
  const previous = useRef<Assigned>(new Map());
  const next = assignBanners(seats, previous.current, names);
  previous.current = next;
  const out = new Map<string, string>();
  for (const [key, { banner }] of next) if (banner) out.set(key, banner);
  return out;
}

export function useNames(puuids: string[], resolve: (puuid: string) => Promise<string | null>): Map<string, string> {
  const [names, setNames] = useState<Map<string, string>>(new Map());
  const key = puuids.join('|');
  useEffect(() => {
    let live = true;
    for (const puuid of puuids) {
      void resolve(puuid).then((name) => {
        if (live && name) setNames((m) => (m.get(puuid) === name ? m : new Map(m).set(puuid, name)));
      });
    }
    return () => void (live = false);
  }, [key]);
  return names;
}
