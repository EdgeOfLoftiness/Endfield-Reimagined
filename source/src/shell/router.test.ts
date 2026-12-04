import { expect, test } from 'vitest';
import { screenFor } from './router';

const at = (phase: string) => screenFor({ status: 'ready', data: phase });

test('every gameflow phase has a screen of ours', () => {
  expect(at('None')).toBe('home');
  expect(at('TerminatedInError')).toBe('home');
  for (const p of ['Lobby', 'Matchmaking', 'ReadyCheck']) expect(at(p)).toBe('lobby');
  expect(at('ChampSelect')).toBe('champselect');
  for (const p of ['GameStart', 'InProgress', 'Reconnect', 'WaitingForStats']) expect(at(p)).toBe('ingame');
  expect(at('PreEndOfGame')).toBe('honor');
  expect(at('EndOfGame')).toBe('postgame');
});

test('an unknown phase gets the unknown-phase screen', () => {
  expect(at('NewPhase')).toBe('unknown');
  expect(at('CheckedIntoTournament')).toBe('unknown');
  expect(at('FailedToLaunch')).toBe('ingame');
});

test('a loading, unavailable or empty store has no screen', () => {
  expect(screenFor({ status: 'loading', data: null })).toBeNull();
  expect(screenFor({ status: 'unavailable', data: null })).toBeNull();
  expect(screenFor({ status: 'ready', data: null })).toBeNull();
});
