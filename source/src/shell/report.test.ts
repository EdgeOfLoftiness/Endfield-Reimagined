import { afterEach, expect, test } from 'vitest';
import { errorReport } from './report';

afterEach(() => sessionStorage.clear());

test('report carries version, phase, theme and the last error', () => {
  sessionStorage.setItem('rlc:lastError', '2026-10-24T00:00:00Z TypeError: boom\n    at Lobby');
  const text = errorReport({ phase: 'Lobby', theme: 'glass' });
  expect(text).toContain('### Endfield Reimagined report');
  expect(text).toContain(`ReimaginedLC ${__RLC_VERSION__} base`);
  expect(text).toContain('Game phase: Lobby');
  expect(text).toContain('Theme: glass');
  expect(text).toContain('TypeError: boom');
});

test('with no error in the session, says so', () => {
  expect(errorReport({ phase: null, theme: 'glass' })).toContain('none recorded in this session');
});
