import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../i18n';
import { LcuError, request } from './request';

const res = (status: number, body = '') => new Response(body || null, { status });

beforeEach(() => {
  setLocale('en_US');
  window.Toast = { success: vi.fn(), error: vi.fn() };
});
afterEach(() => void delete window.Toast);

test('sends the method and JSON and returns the body', async () => {
  const f = vi.fn().mockResolvedValue(res(200, '{"a":1}'));
  expect(await request('POST', '/x', { q: 1 }, f)).toEqual({ a: 1 });
  expect(f).toHaveBeenCalledWith('/x', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"q":1}' });
});

test('204 and empty body return null; without a body it sends no Content-Type', async () => {
  const f = vi.fn().mockResolvedValue(res(204));
  expect(await request('DELETE', '/x', undefined, f)).toBeNull();
  expect(f).toHaveBeenCalledWith('/x', { method: 'DELETE' });
});

test('a string body is sent as a JSON string', async () => {
  const f = vi.fn().mockResolvedValue(res(204));
  await request('PUT', '/x', 'open', f);
  expect(f.mock.calls[0]![1].body).toBe('"open"');
});

test('an error with an LCU message becomes a Toast and an LcuError', async () => {
  const f = vi.fn().mockResolvedValue(res(400, '{"errorCode":"RPC_ERROR","message":"INVALID_LOBBY"}'));
  await expect(request('POST', '/x', {}, f)).rejects.toBeInstanceOf(LcuError);
  expect(window.Toast!.error).toHaveBeenCalledWith('INVALID_LOBBY');
});

test('an error with no body or a non-JSON body uses a generic message with the status', async () => {
  for (const r of [res(500), res(502, '<html>')]) {
    vi.mocked(window.Toast!.error).mockClear();
    await expect(request('GET', '/x', undefined, vi.fn().mockResolvedValue(r))).rejects.toBeInstanceOf(LcuError);
    expect(window.Toast!.error).toHaveBeenCalledWith(expect.stringMatching(/^LCU error \(5\d\d\)$/));
  }
});

test('network failure becomes a Toast and an LcuError', async () => {
  await expect(request('GET', '/x', undefined, vi.fn().mockRejectedValue(new TypeError('x')))).rejects.toBeInstanceOf(LcuError);
  expect(window.Toast!.error).toHaveBeenCalledWith('No connection to the client');
});
