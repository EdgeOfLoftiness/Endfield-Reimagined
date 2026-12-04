import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
import { getJson } from '../../screens/profile/data';
import { readSetting, writeSetting } from '../../shell/storage';
import { asset } from '../assets';

export const LOCAL_BANNER = 'ef-xaihi';
export const OWN_BANNER_KEY = 'endfield-reimagined.banner';
export const ME = '\u0000me';

export const BANNER_ART: Record<string, string> = {
  'ef-xaihi': '原野香久山',
  'ef-argentflow': 'ALZiMi',
  'ef-camille': '起ID无能',
  'ef-ember': 'STAR影法师',
  'ef-perlica': 'STAR影法师',
  'ef-si': 'Maeka',
  faker_1: 'zizizi自闭人',
  lny2023: '科学',
  'op-akekuri': 'BBokyo',
  'op-alesh': '叶木森山',
  'op-antal': '黑犬',
  'op-arcane': 'Eteru',
  'op-arclight': 'Z3zz',
  'op-ardelia': '温泉瓜',
  'op-argentflow': '李吉吉',
  'op-avywenna': 'se_eeeee',
  'op-camille': 'se_eeeee',
  'op-catcher': '九鸟山',
  'op-chenqianyu': 'Kieed',
  'op-dapan': '黑犬',
  'op-ember': 'へいろー',
  'op-endministrator': '廻轉',
  'op-estella': '余音RinA',
  'op-fluorite': 'Doppel',
  'op-gilberta': 'LM7',
  'op-laevatain': '嘴広コウ',
  'op-lastrite': 'Cenm0',
  'op-lifeng': 'Eteru',
  'op-liino': '수줍',
  'op-mifu': 'u介',
  'op-perlica': '大明',
  'op-pogranichnik': 'FE',
  'op-purrchena': '黑犬',
  'op-rossi': 'Yukuso',
  'op-si': '수줍(Sjoop)',
  'op-tangtang': 'Samail',
  'op-typhoeus': 'LM7',
  'op-wulfgard': 'FE',
  'op-xaihi': 'se_eeeee',
  'op-yvonne': 'u介',
  'op-zhuangfangyi': 'LM7',
};

const storedOwn = (): string => {
  const value = readSetting<unknown>(OWN_BANNER_KEY, LOCAL_BANNER);
  return typeof value === 'string' && value ? value : LOCAL_BANNER;
};

export const ownBanner = signal(storedOwn());

export function syncOwnBanner(): void {
  ownBanner.value = storedOwn();
}

export function setOwnBanner(name: string): void {
  ownBanner.value = name;
  writeSetting(OWN_BANNER_KEY, name);
}

export const bannerUrl = (name: string): string => asset(`img/banners/${name}.jpg`);

let pool: Promise<string[]> | null = null;

export const bannerPool = (): Promise<string[]> =>
  (pool ??= getJson<unknown>(asset('img/banners/lista.json')).then((l) => (Array.isArray(l) ? l.filter((n): n is string => typeof n === 'string') : [])));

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

export function assignBanners(seats: Seat[], previous: Assigned, names: string[], own: string = LOCAL_BANNER): Assigned {
  const next: Assigned = new Map();
  const taken = new Set<string>([own]);
  for (const { key, who } of seats) {
    if (who === ME) {
      next.set(key, { who, banner: own });
      continue;
    }
    const prev = previous.get(key);
    const banner = prev && prev.who === who && prev.banner && !taken.has(prev.banner) ? prev.banner : undefined;
    next.set(key, { who, banner });
    if (banner) taken.add(banner);
  }
  const free = names.filter((n) => n !== own);
  for (const { key, who } of seats) {
    const seat = next.get(key)!;
    if (seat.banner || !who || !free.length) continue;
    let i = hash(who) % free.length;
    for (let k = 0; k < free.length && taken.has(free[i]!); k++) i = (i + 1) % free.length;
    seat.banner = free[i];
    taken.add(free[i]!);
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
  const own = names.length && !names.includes(ownBanner.value) ? LOCAL_BANNER : ownBanner.value;
  const next = assignBanners(seats, previous.current, names, own);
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
