import { computed, signal, type ReadonlySignal } from '@preact/signals';
import type { Lcu } from '../lcu';

const SAFE = new Set(['None', 'Lobby', 'EndOfGame', 'PreEndOfGame', 'WaitingForStats']);
export const safeToReload = (phase: unknown): boolean => typeof phase === 'string' && SAFE.has(phase);

const phase = signal<ReadonlySignal<{ data: unknown }> | null>(null);
export const canReload = computed(() => safeToReload(phase.value?.value.data));

export function reloadClient(reload = () => window.location.reload()): void {
  if (canReload.value) reload();
}

export function watchPhase(lcu: Pick<Lcu, 'gameflowPhase'>): void {
  phase.value = lcu.gameflowPhase;
}
