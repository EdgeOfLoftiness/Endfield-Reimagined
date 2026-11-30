import { signal } from '@preact/signals';

export const profileRequest = signal<string | null>(null);
export const openProfile = (puuid: string): void => void (profileRequest.value = puuid);
