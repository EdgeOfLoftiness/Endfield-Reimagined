import { signal } from '@preact/signals';

export const profileRequest = signal<string | null>(null);
export const openProfile = (puuid: string): void => void (profileRequest.value = puuid);

export const storeRequest = signal<number | null>(null);
export const openStoreChampion = (championId: number): void => void (storeRequest.value = championId);
export const opsRequest = signal<'session' | 'squad' | 'replays' | 'radio' | null>(null);
