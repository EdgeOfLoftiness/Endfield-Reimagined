import { signal } from '@preact/signals';
import type { Lcu } from '../../lcu';
import { friendName, type Friend } from './FriendCard';
import { leaveLobby } from '../lobby/leave';

export type WatchStep = 'checking' | 'waiting' | 'launching' | 'loading' | 'delay' | 'watching' | 'ended' | 'busy' | 'lobby' | 'already' | 'closed' | 'failed';

export interface WatchJob {
  id: string;
  name: string;
  puuid?: string;
  step: WatchStep;
  tries: number;
}

export interface SpectateBody {
  dropInSpectateGameId: string;
  gameQueueType: string;
  allowObserveMode: string;
  puuid: string;
  spectatorKey: string;
}

type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;
type Outcome = 'started' | 'failed' | 'delayed' | 'left' | 'timeout';

export const SPECTATE = { retryMs: 8000, giveUpMs: 300_000, loadMs: 40_000, delayMs: 420_000, requestMs: 10_000, closedTries: 3, oddTries: 3, doneMs: 6000, leaveMs: 2500 };

export const watchJob = signal<WatchJob | null>(null);

const BUSY: ReadonlySet<string> = new Set(['Matchmaking', 'ReadyCheck', 'ChampSelect', 'GameStart', 'InProgress', 'Reconnect', 'WaitingForStats', 'PreEndOfGame', 'CheckedIntoTournament']);
const STARTED: ReadonlySet<string> = new Set(['GameStart', 'InProgress']);
const BROKEN: ReadonlySet<string> = new Set(['FailedToLaunch', 'TerminatedInError']);
export const FINAL: ReadonlySet<WatchStep> = new Set(['watching', 'ended', 'busy', 'lobby', 'already', 'closed', 'failed']);
const STICKY: ReadonlySet<WatchStep> = new Set(['lobby']);
const IN_FLOW = /already in gameflow/i;
const NOT_FOUND = /not ?found|404/i;
const IN_FLIGHT: ReadonlySet<WatchStep> = new Set(['launching', 'loading', 'delay']);

export function spectateBody(f: Friend): SpectateBody | null {
  const lol: Partial<Record<string, string>> = f.lol ?? {};
  const status = lol.gameStatus;
  if (status !== 'inGame' && status !== 'spectating') return null;
  const key = lol.spectatorKey ?? '';
  if (!key || lol.isObservable === 'NONE') return null;
  const relay = status === 'spectating';
  const puuid = (relay ? lol.spectatingTargetPuuid : lol.puuid || f.puuid) ?? '';
  if (!puuid) return null;
  return {
    dropInSpectateGameId: (relay ? lol.dropInSpectateGameId : f.name) ?? '',
    gameQueueType: lol.gameQueueType ?? '',
    allowObserveMode: lol.isObservable || 'ALL',
    puuid,
    spectatorKey: key,
  };
}

export const canWatch = (f: Friend): boolean => spectateBody(f) !== null;

interface Reply<T> {
  ok: boolean;
  data: T | null;
  lost: boolean;
}

async function call<T>(fetcher: Fetcher, method: string, path: string, body?: unknown): Promise<Reply<T>> {
  const attempt = (async (): Promise<Reply<T>> => {
    try {
      const r = await fetcher(path, body === undefined ? { method } : { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const text = await r.text().catch(() => '');
      let data: T | null = null;
      try {
        data = text ? (JSON.parse(text) as T) : null;
      } catch {
        data = null;
      }
      return { ok: r.ok, data, lost: false };
    } catch {
      return { ok: false, data: null, lost: false };
    }
  })();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<Reply<T>>((resolve) => {
    timer = setTimeout(() => resolve({ ok: false, data: null, lost: true }), SPECTATE.requestMs);
  });
  const reply = await Promise.race([attempt, timeout]);
  clearTimeout(timer);
  return reply;
}

const pause = (ms: number, stop: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (stop.aborted) return resolve();
    const done = () => {
      clearTimeout(timer);
      stop.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    stop.addEventListener('abort', done);
  });

function untilPhase(lcu: Lcu, ms: number, stop: AbortSignal, decide: (phase: string) => Outcome | null): Promise<Outcome> {
  return new Promise((resolve) => {
    let settled = false;
    let unsubscribe: (() => void) | null = null;
    const finish = (r: Outcome) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      stop.removeEventListener('abort', aborted);
      unsubscribe?.();
      resolve(r);
    };
    const aborted = () => finish('timeout');
    const timer = setTimeout(() => finish('timeout'), ms);
    stop.addEventListener('abort', aborted);
    unsubscribe = lcu.gameflowPhase.subscribe((s) => {
      const r = decide(s.data ?? '');
      if (r) finish(r);
    });
    if (settled) unsubscribe();
  });
}

const afterLaunch = (p: string): Outcome | null => (STARTED.has(p) ? 'started' : BROKEN.has(p) ? 'failed' : p === 'ChampSelect' ? 'delayed' : null);
const afterDelay = (p: string): Outcome | null => (STARTED.has(p) ? 'started' : BROKEN.has(p) ? 'failed' : p === 'ChampSelect' || p === '' ? null : 'left');

const phaseOf = (lcu: Lcu): string => lcu.gameflowPhase.value.data ?? '';

export const spectateEntry = signal(false);

export function watchSpectateEntry(lcu: Lcu): () => void {
  let prev = lcu.gameflowPhase.peek().data ?? '';
  return lcu.gameflowPhase.subscribe((state) => {
    const phase = state.data ?? '';
    if (!phase || phase === prev) return;
    if (phase === 'ChampSelect') spectateEntry.value = prev === 'None';
    else spectateEntry.value = false;
    prev = phase;
  });
}

export function spectatorSession(lcu: Lcu, session: { isSpectating?: boolean; localPlayerCellId: number; myTeam: Array<{ cellId: number }>; theirTeam: unknown[] }): boolean {
  if (session.isSpectating === true) return true;
  const step = watchJob.value?.step;
  if (step === 'loading' || step === 'delay' || spectateEntry.value) return true;
  const local = session.myTeam.some((c) => c.cellId === session.localPlayerCellId);
  return !local && session.myTeam.length + session.theirTeam.length > 0 && phaseOf(lcu) === 'ChampSelect';
}

export const spectatingNow = (lcu: Lcu): boolean =>
  lcu.spectating.value.data === true || (lcu.gameflowPhase.value.data === 'ChampSelect' && lcu.champSelect.value.data?.isSpectating === true);

let current: AbortController | null = null;
let last: { lcu: Lcu; friend: Friend; fetcher: Fetcher } | null = null;
let clearTimer: ReturnType<typeof setTimeout> | undefined;

export function cancelWatch(): void {
  current?.abort();
  current = null;
  last = null;
  clearTimeout(clearTimer);
  watchJob.value = null;
}

export async function watchFriend(lcu: Lcu, f: Friend, fetcher: Fetcher = (u, i) => fetch(u, i)): Promise<WatchStep> {
  const running = watchJob.value;
  if (current && running && IN_FLIGHT.has(running.step)) return running.step;
  cancelWatch();
  const ctl = new AbortController();
  current = ctl;
  const stop = ctl.signal;
  last = { lcu, friend: f, fetcher };
  const job: WatchJob = { id: f.id, name: friendName(f), puuid: f.puuid, step: 'checking', tries: 0 };
  const set = (step: WatchStep): WatchStep => {
    if (stop.aborted) return step;
    job.step = step;
    watchJob.value = { ...job };
    if (FINAL.has(step)) {
      current = null;
      if (!STICKY.has(step)) {
        clearTimer = setTimeout(() => {
          if (watchJob.value?.id === job.id && watchJob.value.step === step) watchJob.value = null;
        }, SPECTATE.doneMs);
      }
    }
    return step;
  };
  set('checking');
  const deadline = Date.now() + SPECTATE.giveUpMs;
  let friend = f;
  let refused = 0;
  let odd = 0;
  while (!stop.aborted) {
    if (spectatingNow(lcu)) return set('already');
    if (phaseOf(lcu) === 'Lobby') return set('lobby');
    if (BUSY.has(phaseOf(lcu))) return set('busy');
    const fresh = await call<Friend>(fetcher, 'GET', `/lol-chat/v1/friends/${encodeURIComponent(f.id)}`);
    if (stop.aborted) break;
    if (fresh.ok && fresh.data) friend = fresh.data;
    const body = spectateBody(friend);
    if (!body) return set('ended');
    const open = await call<{ availableForWatching?: boolean }>(fetcher, 'GET', `/lol-spectator/v3/buddy/can-spectate/${encodeURIComponent(friend.puuid)}/${encodeURIComponent(body.spectatorKey)}`);
    if (stop.aborted) break;
    if (open.ok && open.data?.availableForWatching === false) {
      refused += 1;
      if (refused >= SPECTATE.closedTries) return set('closed');
    } else {
      set('launching');
      const launch = await call<{ message?: string }>(fetcher, 'POST', '/lol-spectator/v1/spectate/launch', body);
      if (stop.aborted) break;
      const said = launch.data?.message ?? '';
      if (!launch.ok && IN_FLOW.test(said)) return set(phaseOf(lcu) === 'Lobby' ? 'lobby' : 'busy');
      if (!launch.ok && !launch.lost && !NOT_FOUND.test(said) && ++odd >= SPECTATE.oddTries) return set('failed');
      if (launch.ok || launch.lost) {
        set('loading');
        let result = await untilPhase(lcu, SPECTATE.loadMs, stop, afterLaunch);
        if (stop.aborted) break;
        const delayed = result === 'delayed';
        if (delayed) {
          set('delay');
          result = await untilPhase(lcu, SPECTATE.delayMs, stop, afterDelay);
          if (stop.aborted) break;
        }
        if (result === 'started') return set('watching');
        if (result === 'failed') {
          if (phaseOf(lcu) === 'FailedToLaunch') await call(fetcher, 'POST', '/lol-gameflow/v1/ack-failed-to-launch');
          return set('failed');
        }
        if (delayed) return set('failed');
      }
    }
    if (Date.now() + SPECTATE.retryMs > deadline) return set('failed');
    job.tries += 1;
    set('waiting');
    await pause(SPECTATE.retryMs, stop);
  }
  return job.step;
}

export async function leaveLobbyAndWatch(): Promise<WatchStep | null> {
  const run = last;
  if (!run) return null;
  cancelWatch();
  await leaveLobby(run.lcu, run.fetcher);
  return watchFriend(run.lcu, run.friend, run.fetcher);
}

const EXITS = ['/lol-gameflow/v1/spectate/quit', '/lol-lobby/v1/lobby/custom/cancel-champ-select'];

export async function leaveSpectate(lcu: Lcu, fetcher: Fetcher = (u, i) => fetch(u, i)): Promise<boolean> {
  cancelWatch();
  const stop = new AbortController().signal;
  for (const path of EXITS) {
    if (lcu.gameflowPhase.value.data !== 'ChampSelect') return true;
    await call(fetcher, 'POST', path);
    const r = await untilPhase(lcu, SPECTATE.leaveMs, stop, (p) => (p === 'ChampSelect' || p === '' ? null : 'left'));
    if (r === 'left') return true;
  }
  return false;
}
