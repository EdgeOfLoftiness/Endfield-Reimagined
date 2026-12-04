import { t } from '../../i18n';
import type { Lcu } from '../../lcu';

type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

export const GHOST_LOBBY = /CONTENT_RESPONSE_MISMATCH/i;
export const RESYNC_MS = 2500;

async function send(fetcher: Fetcher, method: string, path: string, body?: unknown): Promise<{ ok: boolean; message: string }> {
  try {
    const r = await fetcher(path, body === undefined ? { method } : { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const text = await r.text().catch(() => '');
    let message = '';
    try {
      message = (JSON.parse(text) as { message?: string } | null)?.message ?? '';
    } catch {
      message = '';
    }
    return { ok: r.ok, message };
  } catch (error) {
    return { ok: false, message: String(error) };
  }
}

const inLobby = (lcu: Lcu) => lcu.gameflowPhase.value.data === 'Lobby' && !!lcu.lobby.value.data;

function untilOut(lcu: Lcu, ms: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (!inLobby(lcu)) return resolve(true);
    const stops: Array<() => void> = [];
    let settled = false;
    const finish = (out: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      for (const stop of stops) stop();
      resolve(out);
    };
    const timer = setTimeout(() => finish(!inLobby(lcu)), ms);
    const check = () => {
      if (!inLobby(lcu)) finish(true);
    };
    stops.push(lcu.gameflowPhase.subscribe(check), lcu.lobby.subscribe(check));
    if (settled) for (const stop of stops) stop();
  });
}

export async function leaveLobby(lcu: Lcu, fetcher: Fetcher = (u, i) => fetch(u, i)): Promise<boolean> {
  const left = await send(fetcher, 'DELETE', '/lol-lobby/v2/lobby');
  if (left.ok) return true;
  if (!GHOST_LOBBY.test(left.message)) {
    window.Toast?.error(left.message || t('lcuError'));
    return false;
  }
  const type = lcu.lobby.value.data?.partyType === 'open' ? 'open' : 'closed';
  await send(fetcher, 'PUT', '/lol-lobby/v2/lobby/partyType', type === 'open' ? 'closed' : 'open');
  if (await untilOut(lcu, RESYNC_MS)) return true;
  await send(fetcher, 'PUT', '/lol-lobby/v2/lobby/partyType', type);
  window.Toast?.error(t('leaveLobbyStuck'));
  return false;
}
