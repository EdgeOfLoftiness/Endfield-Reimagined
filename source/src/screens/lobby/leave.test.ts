import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Lcu } from '../../lcu';
import { fakeLcu, ready } from '../../test/fixtures';
import { leaveLobby, RESYNC_MS } from './leave';

beforeEach(() => {
  setLocale('en_US');
  window.Toast = { success: vi.fn(), error: vi.fn(), promise: (p: unknown) => p } as never;
});
afterEach(() => {
  vi.useRealTimers();
  delete window.Toast;
});

function inLobby(partyType = 'open') {
  const lcu = fakeLcu();
  lcu.gameflowPhase.value = ready('Lobby');
  lcu.lobby.value = ready({ partyId: 'p1', partyType } as never);
  return lcu;
}

function client(lcu: Lcu, onDelete: () => Response, onPut: (type: string) => void = () => {}) {
  const calls: string[] = [];
  const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    calls.push(`${method} ${url}${init?.body ? ` ${String(init.body)}` : ''}`);
    if (method === 'DELETE') return onDelete();
    if (method === 'PUT') {
      onPut(JSON.parse(String(init!.body)) as string);
      return new Response(JSON.stringify({ message: 'PARTY_NOT_FOUND' }), { status: 400 });
    }
    return new Response(null, { status: 404 });
  });
  return { calls, fetcher };
}

const mismatch = () => new Response(JSON.stringify({ errorCode: 'RPC_ERROR', httpStatus: 500, message: 'CONTENT_RESPONSE_MISMATCH' }), { status: 500 });

test('a normal leave is just the leave', async () => {
  const lcu = inLobby();
  const api = client(lcu, () => new Response(null, { status: 204 }));
  expect(await leaveLobby(lcu, api.fetcher)).toBe(true);
  expect(api.calls).toEqual(['DELETE /lol-lobby/v2/lobby']);
  expect(window.Toast!.error).not.toHaveBeenCalled();
});

test('when Riot answers the leave with CONTENT_RESPONSE_MISMATCH (party already gone, client keeps a ghost lobby), one party call makes the client drop it, with no error toast', async () => {
  const lcu = inLobby('open');
  const api = client(lcu, mismatch, () => {
    lcu.lobby.value = ready(null as never);
    lcu.gameflowPhase.value = ready('None');
  });
  expect(await leaveLobby(lcu, api.fetcher)).toBe(true);
  expect(api.calls).toEqual(['DELETE /lol-lobby/v2/lobby', 'PUT /lol-lobby/v2/lobby/partyType "closed"']);
  expect(window.Toast!.error).not.toHaveBeenCalled();
});

test('if the party was real after all, its type is put back and the error is shown once', async () => {
  vi.useFakeTimers();
  const lcu = inLobby('closed');
  const api = client(lcu, mismatch);
  const run = leaveLobby(lcu, api.fetcher);
  await vi.advanceTimersByTimeAsync(RESYNC_MS);
  expect(await run).toBe(false);
  expect(api.calls).toEqual(['DELETE /lol-lobby/v2/lobby', 'PUT /lol-lobby/v2/lobby/partyType "open"', 'PUT /lol-lobby/v2/lobby/partyType "closed"']);
  expect(window.Toast!.error).toHaveBeenCalledTimes(1);
  expect(window.Toast!.error).toHaveBeenCalledWith('The client did not leave the lobby. Try again in a moment.');
});

test('any other leave error is shown as before, without touching the party', async () => {
  const lcu = inLobby();
  const api = client(lcu, () => new Response(JSON.stringify({ message: 'LOBBY_NOT_FOUND' }), { status: 404 }));
  expect(await leaveLobby(lcu, api.fetcher)).toBe(false);
  expect(api.calls).toEqual(['DELETE /lol-lobby/v2/lobby']);
  expect(window.Toast!.error).toHaveBeenCalledWith('LOBBY_NOT_FOUND');
});
