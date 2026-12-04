import type { StoreState } from '../lcu';

export type Screen = 'home' | 'lobby' | 'champselect' | 'ingame' | 'honor' | 'postgame' | 'unknown';

const ROUTES: Record<string, Screen> = {
  None: 'home',
  TerminatedInError: 'home',
  Lobby: 'lobby',
  Matchmaking: 'lobby',
  ReadyCheck: 'lobby',
  ChampSelect: 'champselect',
  GameStart: 'ingame',
  InProgress: 'ingame',
  Reconnect: 'ingame',
  FailedToLaunch: 'ingame',
  WaitingForStats: 'ingame',
  PreEndOfGame: 'honor',
  EndOfGame: 'postgame',
};

export function screenFor(phase: StoreState<string>): Screen | null {
  if (phase.status !== 'ready' || !phase.data) return null;
  return Object.hasOwn(ROUTES, phase.data) ? ROUTES[phase.data]! : 'unknown';
}
