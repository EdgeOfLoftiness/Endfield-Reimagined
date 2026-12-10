import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../i18n';
import { ClientHealthNotice, clientHealth, HEALTH, healthOf, LOL_CONFIG, snapshot, useHealthWatch, type HealthSnapshot } from './ClientHealth';
import { enabled } from './layer';

const WELL: HealthSnapshot = {
  login: { state: 'SUCCEEDED' },
  config: { readiness: 'Ready' },
  lolConfig: 'ready',
  account: { puuid: 'me' },
  chat: { sessionState: 'loaded' },
  play: { isAvailable: true, state: 'Available' },
};
const STUCK: HealthSnapshot = {
  login: { state: 'IN_PROGRESS' },
  config: { readiness: 'NotReady' },
  lolConfig: 'missing',
  account: null,
  chat: { sessionState: 'initializing' },
  play: { isAvailable: false, state: 'Initializing' },
};
const MISSED: HealthSnapshot = { login: null, config: { readiness: 'Ready' }, lolConfig: 'missing', account: null, chat: null, play: { isAvailable: false, state: 'Configuration' } };

const NOT_AVAILABLE = () => new Response(JSON.stringify({ errorCode: 'RPC_ERROR', httpStatus: 400, message: 'CLIENT_CONFIG_NOT_AVAILABLE' }), { status: 400 });

let root: HTMLElement;
let current: HealthSnapshot;
let calls: string[];
const fetcher = vi.fn(async (url: string, init?: RequestInit) => {
  calls.push(`${init?.method ?? 'GET'} ${url}`);
  if (url === LOL_CONFIG) return current.lolConfig === 'missing' ? NOT_AVAILABLE() : new Response('false', { status: 200 });
  const pick: Record<string, unknown> = {
    '/lol-login/v1/session': current.login,
    '/client-config/v1/status/player': current.config,
    '/lol-summoner/v1/current-summoner': current.account,
    '/lol-chat/v1/session': current.chat,
    '/lol-gameflow/v1/availability': current.play,
  };
  const body = pick[url];
  return body ? new Response(JSON.stringify(body), { status: 200 }) : new Response(null, { status: 404 });
});
const reload = vi.fn();

function Harness() {
  useHealthWatch(fetcher, () => Date.now(), reload);
  return <ClientHealthNotice fetcher={fetcher} />;
}

beforeEach(() => {
  setLocale('en_US');
  vi.useFakeTimers();
  root = document.body.appendChild(document.createElement('div'));
  calls = [];
  reload.mockClear();
  clientHealth.value = null;
  enabled.value = true;
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.useRealTimers();
});

const tick = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const notice = () => root.querySelector('.rlc-health');

test('health: what each part says, which ones block, and logging out is not an outage', () => {
  expect(healthOf(WELL)).toMatchObject({ ok: true, blocking: false });
  const stuck = healthOf(STUCK);
  expect(stuck).toMatchObject({ ok: false, blocking: true });
  expect(stuck.parts.map((p) => [p.key, p.ok, p.text])).toEqual([
    ['login', false, 'logging in'],
    ['config', false, 'not ready'],
    ['account', false, 'not loaded'],
    ['friends', false, 'initializing'],
    ['play', false, 'initializing'],
  ]);
  expect(healthOf({ ...WELL, login: { state: 'ERROR', error: { description: 'Login queue full' } } }).parts[0]!.text).toBe('Login queue full');
  expect(healthOf({ ...WELL, chat: { sessionState: 'connecting' } })).toMatchObject({ ok: false, blocking: false });
  expect(healthOf({ ...WELL, play: { isAvailable: false, state: 'InGameFlow' } }).ok).toBe(true);
  expect(healthOf({ ...WELL, play: { isAvailable: false, state: 'Patching' } }).parts[4]!.text).toBe('updating');
  expect(healthOf({ ...STUCK, login: { state: 'LOGGING_OUT' } }).leaving).toBe(true);
  expect(stuck.missed).toBe(false);
});

test('config: League’s own copy decides; the Riot Client being ready while League has none is the missed case', () => {
  const missed = healthOf(MISSED);
  expect(missed).toMatchObject({ ok: false, blocking: true, missed: true });
  expect(missed.parts.map((p) => [p.key, p.ok, p.text])).toEqual([
    ['login', false, 'no answer'],
    ['config', false, 'not received'],
    ['account', false, 'not loaded'],
    ['friends', false, 'no answer'],
    ['play', false, 'configuration'],
  ]);
  expect(healthOf({ ...WELL, config: { readiness: 'NotReady' } }).parts[1]!.ok).toBe(true);
  expect(healthOf({ ...WELL, lolConfig: null }).parts[1]!.ok).toBe(true);
  expect(healthOf({ ...WELL, lolConfig: null, config: null }).parts[1]).toMatchObject({ ok: false, text: 'no answer' });
  expect(healthOf({ ...MISSED, login: { state: 'SUCCEEDED' } }).missed).toBe(false);
});

test('snapshot reads League’s config: a value or an unknown key is ready, CLIENT_CONFIG_NOT_AVAILABLE is missing, anything else is unknown', async () => {
  const answer = (r: () => Response | Promise<Response>) => snapshot(async (url) => (url === LOL_CONFIG ? r() : new Response(null, { status: 404 })));
  expect((await answer(() => new Response('true', { status: 200 }))).lolConfig).toBe('ready');
  expect((await answer(() => new Response(null, { status: 404 }))).lolConfig).toBe('ready');
  expect((await answer(NOT_AVAILABLE)).lolConfig).toBe('missing');
  expect((await answer(() => new Response('oops', { status: 500 }))).lolConfig).toBeNull();
  expect((await answer(() => Promise.reject(new Error('down')))).lolConfig).toBeNull();
});

test('a healthy client shows nothing and is checked rarely', async () => {
  current = WELL;
  act(() => render(<Harness />, root));
  await tick(HEALTH.wellPollMs - 1000);
  expect(notice()).toBeNull();
  expect(calls.filter((c) => c.endsWith('/lol-login/v1/session'))).toHaveLength(1);
});

test('a start that does not log in: "connecting" after a few seconds with every part, then "stuck" with Show Riot’s screen and a two-click Close client', async () => {
  current = STUCK;
  act(() => render(<Harness />, root));
  await tick(HEALTH.graceMs - 2000);
  expect(notice()).toBeNull();
  await tick(4000);
  expect(notice()!.getAttribute('data-level')).toBe('connecting');
  expect(notice()!.textContent).toContain('Connecting to Riot');
  expect([...notice()!.querySelectorAll('.rlc-health-parts li')].map((li) => li.textContent)).toEqual(['Loginlogging in', 'Confignot ready', 'Accountnot loaded', 'Friendsinitializing', 'Playinitializing']);
  expect(notice()!.querySelector('.rlc-health-btn')).toBeNull();
  await tick(HEALTH.stuckMs);
  expect(notice()!.getAttribute('data-level')).toBe('stuck');
  expect(notice()!.textContent).toContain('Close it and open it again from the Riot Client');
  const [riot, close] = [...notice()!.querySelectorAll<HTMLButtonElement>('.rlc-health-btn')];
  act(() => close!.click());
  expect(calls).not.toContain('POST /process-control/v1/process/quit');
  expect(close!.textContent).toBe('Click again to close');
  act(() => close!.click());
  expect(calls).toContain('POST /process-control/v1/process/quit');
  act(() => riot!.click());
  expect(enabled.value).toBe(false);
});

test('League missing settings the Riot Client already has: "connecting" first, then after 20 s it names the cause and offers Close client', async () => {
  current = MISSED;
  act(() => render(<Harness />, root));
  await tick(HEALTH.graceMs + 1000);
  expect(notice()!.getAttribute('data-level')).toBe('connecting');
  expect(notice()!.querySelector('.rlc-health-btn')).toBeNull();
  await tick(HEALTH.missedMs - HEALTH.graceMs);
  expect(notice()!.getAttribute('data-level')).toBe('stuck');
  expect(notice()!.textContent).toContain("League missed this account's settings");
  expect(notice()!.textContent).toContain('press Play in the Riot Client');
  expect([...notice()!.querySelectorAll('.rlc-health-parts li')].map((li) => li.textContent)).toContain('Confignot received');
  const close = notice()!.querySelectorAll<HTMLButtonElement>('.rlc-health-btn')[1]!;
  act(() => close.click());
  act(() => close.click());
  expect(calls).toContain('POST /process-control/v1/process/quit');
});

test('a start that is slow but not the missed case still waits the full minute before "stuck"', async () => {
  current = STUCK;
  act(() => render(<Harness />, root));
  await tick(HEALTH.missedMs + HEALTH.sickPollMs);
  expect(notice()!.getAttribute('data-level')).toBe('connecting');
});

test('when it finally connects it says so and reloads the interface, so profile and collection load', async () => {
  current = STUCK;
  act(() => render(<Harness />, root));
  await tick(HEALTH.graceMs + HEALTH.sickPollMs);
  expect(notice()!.getAttribute('data-level')).toBe('connecting');
  current = WELL;
  await tick(HEALTH.sickPollMs);
  expect(notice()!.getAttribute('data-level')).toBe('ok');
  expect(notice()!.textContent).toContain('Connected');
  expect(reload).not.toHaveBeenCalled();
  await tick(HEALTH.reloadMs);
  expect(reload).toHaveBeenCalledTimes(1);
});

test('a short hiccup at start-up does not reload; only some services missing is "partly connected" and can be closed', async () => {
  current = STUCK;
  act(() => render(<Harness />, root));
  await tick(HEALTH.sickPollMs);
  current = WELL;
  await tick(HEALTH.sickPollMs + HEALTH.reloadMs);
  expect(reload).not.toHaveBeenCalled();
  expect(notice()).toBeNull();
  render(null, root);
  current = { ...WELL, chat: { sessionState: 'connecting' } };
  act(() => render(<Harness />, root));
  await tick(HEALTH.graceMs + HEALTH.sickPollMs);
  expect(notice()!.getAttribute('data-level')).toBe('partial');
  act(() => notice()!.querySelector<HTMLButtonElement>('.rlc-health-x')!.click());
  expect(notice()).toBeNull();
});

test('logging out never shows the notice', async () => {
  current = { ...STUCK, login: { state: 'LOGGING_OUT' } };
  act(() => render(<Harness />, root));
  await tick(HEALTH.stuckMs + HEALTH.graceMs);
  expect(notice()).toBeNull();
});
