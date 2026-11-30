import { signal } from '@preact/signals';
import { expect, test, vi } from 'vitest';
import { canReload, reloadClient, safeToReload, watchPhase } from './reload';

test('safe phases: only outside queue, champ select and game', () => {
  for (const p of ['None', 'Lobby', 'EndOfGame']) expect(safeToReload(p)).toBe(true);
  for (const p of ['Matchmaking', 'ReadyCheck', 'ChampSelect', 'GameStart', 'InProgress', 'Reconnect', null, undefined]) expect(safeToReload(p)).toBe(false);
});

test('Reload respects the game phase', () => {
  const phase = signal<{ status: 'ready'; data: string | null }>({ status: 'ready', data: 'ChampSelect' });
  watchPhase({ gameflowPhase: phase } as unknown as Parameters<typeof watchPhase>[0]);
  const reload = vi.fn();
  expect(canReload.value).toBe(false);
  reloadClient(reload);
  expect(reload).not.toHaveBeenCalled();
  phase.value = { status: 'ready', data: 'Lobby' };
  expect(canReload.value).toBe(true);
  reloadClient(reload);
  expect(reload).toHaveBeenCalledTimes(1);
});
