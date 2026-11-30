import { signal } from '@preact/signals';
import { readSetting, writeSetting } from '../../shell/storage';

export const PROFILE_PREFS_KEY = 'endfield-reimagined.profile';

export type QueueFilter = 'all' | 'ranked' | 'normal' | 'aram';

export interface ProfilePrefs {
  bg: string | null;
  callsign: string;
  data: boolean;
  games: number;
  queue: QueueFilter;
  ghost: boolean;
  opgg: boolean;
}

export const DEFAULT_PROFILE_PREFS: ProfilePrefs = { bg: null, callsign: '', data: true, games: 20, queue: 'all', ghost: true, opgg: true };

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

const stored = signal<ProfilePrefs | null>(null);

export function profilePrefs(): ProfilePrefs {
  if (!stored.value) {
    const saved = readSetting<unknown>(PROFILE_PREFS_KEY, null);
    stored.value = { ...DEFAULT_PROFILE_PREFS, ...(isRecord(saved) ? (saved as Partial<ProfilePrefs>) : {}) };
  }
  return stored.value;
}

export function setProfilePrefs(patch: Partial<ProfilePrefs>): void {
  stored.value = { ...profilePrefs(), ...patch };
  writeSetting(PROFILE_PREFS_KEY, stored.value);
}

export function resetProfilePrefs(): void {
  stored.value = null;
}
