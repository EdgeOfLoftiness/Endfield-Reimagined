import { signal } from '@preact/signals';
import { readSetting, writeSetting } from './storage';

export type ReadyStyle = 'iris' | 'curtain' | 'wave' | 'band' | 'card' | 'cinema';

export interface Prefs {
  motion: 'full' | 'reduced' | 'off';
  video: boolean;
  locale: 'auto' | 'en';
  openOnStart: boolean | null;
  clicks: boolean;
  clickVolume: number;
  readyCheckAnim: boolean;
  readyCheckStyle: ReadyStyle;
  lobbyAnim: boolean;
  runesAuto: boolean;
  runesMatchup: boolean;
  runesApplyOnLock: boolean;
  allSplashes: boolean;
  autoAccept: boolean;
  acceptDelay: number;
  appearOffline: boolean;
  socialPinned: boolean;
  lite: 'auto' | 'on' | 'off';
  chatSound: boolean;
  rose: boolean;
  spotify: boolean;
  spotifyStatus: boolean;
  dodge: boolean;
  homeBare: boolean;
  sidebarGlass: boolean;
  riftMap: boolean;
  fullscreen: boolean;
  fullscreenOn: boolean;
  allModes: boolean;
}

export const DEFAULT_PREFS: Prefs = {
  motion: 'full',
  video: true,
  locale: 'auto',
  openOnStart: null,
  clicks: true,
  clickVolume: 0.6,
  readyCheckAnim: true,
  readyCheckStyle: 'iris',
  lobbyAnim: true,
  runesAuto: true,
  runesMatchup: true,
  runesApplyOnLock: false,
  allSplashes: false,
  autoAccept: false,
  acceptDelay: 3,
  appearOffline: false,
  socialPinned: false,
  lite: 'auto',
  chatSound: true,
  rose: false,
  spotify: false,
  spotifyStatus: false,
  dodge: false,
  homeBare: false,
  sidebarGlass: false,
  riftMap: true,
  fullscreen: false,
  fullscreenOn: false,
  allModes: false,
};
const KEY = 'rlc.prefs';
const oneOf = <T extends string>(v: unknown, options: readonly T[], def: T): T => (options.includes(v as T) ? (v as T) : def);
const bool = (v: unknown, def: boolean): boolean => (typeof v === 'boolean' ? v : def);
const unit = (v: unknown, def: number): number => (typeof v === 'number' && v >= 0 && v <= 1 ? v : def);

export function sanitizePrefs(v: unknown): Prefs {
  const o = typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {};
  return {
    motion: oneOf(o.motion, ['full', 'reduced', 'off'], 'full'),
    video: o.video !== false,
    locale: oneOf(o.locale, ['auto', 'en'], 'auto'),
    openOnStart: typeof o.openOnStart === 'boolean' ? o.openOnStart : null,
    clicks: bool(o.clicks, DEFAULT_PREFS.clicks),
    clickVolume: unit(o.clickVolume, DEFAULT_PREFS.clickVolume),
    readyCheckAnim: bool(o.readyCheckAnim, DEFAULT_PREFS.readyCheckAnim),
    readyCheckStyle: oneOf(o.readyCheckStyle, ['iris', 'curtain', 'wave', 'band', 'card', 'cinema'], DEFAULT_PREFS.readyCheckStyle),
    lobbyAnim: bool(o.lobbyAnim, DEFAULT_PREFS.lobbyAnim),
    runesAuto: bool(o.runesAuto, DEFAULT_PREFS.runesAuto),
    runesMatchup: bool(o.runesMatchup, DEFAULT_PREFS.runesMatchup),
    runesApplyOnLock: bool(o.runesApplyOnLock, DEFAULT_PREFS.runesApplyOnLock),
    allSplashes: bool(o.allSplashes, DEFAULT_PREFS.allSplashes),
    autoAccept: bool(o.autoAccept, DEFAULT_PREFS.autoAccept),
    acceptDelay: typeof o.acceptDelay === 'number' && Number.isFinite(o.acceptDelay) ? Math.min(10, Math.max(0, Math.round(o.acceptDelay))) : DEFAULT_PREFS.acceptDelay,
    appearOffline: bool(o.appearOffline, DEFAULT_PREFS.appearOffline),
    socialPinned: bool(o.socialPinned, DEFAULT_PREFS.socialPinned),
    lite: oneOf(o.lite, ['auto', 'on', 'off'], 'auto'),
    chatSound: bool(o.chatSound, DEFAULT_PREFS.chatSound),
    rose: bool(o.rose, DEFAULT_PREFS.rose),
    spotify: bool(o.spotify, DEFAULT_PREFS.spotify),
    spotifyStatus: bool(o.spotifyStatus, DEFAULT_PREFS.spotifyStatus),
    dodge: bool(o.dodge, DEFAULT_PREFS.dodge),
    homeBare: bool(o.homeBare, DEFAULT_PREFS.homeBare),
    sidebarGlass: bool(o.sidebarGlass, DEFAULT_PREFS.sidebarGlass),
    riftMap: bool(o.riftMap, DEFAULT_PREFS.riftMap),
    fullscreen: bool(o.fullscreen, DEFAULT_PREFS.fullscreen),
    fullscreenOn: bool(o.fullscreenOn, DEFAULT_PREFS.fullscreenOn),
    allModes: bool(o.allModes, DEFAULT_PREFS.allModes),
  };
}

export const prefs = signal<Prefs>(DEFAULT_PREFS);
export const loadPrefs = (): Prefs => (prefs.value = sanitizePrefs(readSetting<unknown>(KEY, null)));
export function setPrefs(patch: Partial<Prefs>): void {
  prefs.value = { ...prefs.value, ...patch };
  writeSetting(KEY, prefs.value);
}

export function effectiveLocale(pref: Prefs['locale'], client: string | undefined): string | null {
  if (pref === 'en') return 'en_US';
  return client ?? null;
}
