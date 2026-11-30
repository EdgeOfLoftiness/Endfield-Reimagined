import { signal } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import { prefs } from '../shell/prefs';

export type RoseStatus = 'off' | 'searching' | 'connected' | 'absent';
export interface RoseChroma {
  id: number;
  name: string;
  championId: number;
  baseSkinId: number;
}
export interface RoseMod {
  id: string;
  name: string;
  thumbnailUrl: string | null;
  raw: Record<string, unknown>;
}

export const roseStatus = signal<RoseStatus>('off');
export const roseChoice = signal<{ name: string; chroma: RoseChroma | null } | null>(null);
export const roseMods = signal<{ skinId: number; mods: RoseMod[] } | null>(null);
export const roseModSelected = signal<string | null>(null);

const FIRST_PORT = 50000;
const LAST_PORT = 50099;
const PORT_KEY = 'rose_bridge_port';
const RETRY_MIN = 1000;
const RETRY_MAX = 30000;

let ws: WebSocket | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let retry = RETRY_MIN;
let wanted = false;
let connecting = false;

const cachedPort = (): number => {
  try {
    return Number(localStorage.getItem(PORT_KEY)) || FIRST_PORT;
  } catch {
    return FIRST_PORT;
  }
};

export async function findPort(): Promise<number | null> {
  const ask = async (port: number) => {
    const r = await fetch(`http://127.0.0.1:${port}/bridge-port`, { signal: AbortSignal.timeout(400) });
    const n = r.ok ? parseInt((await r.text()).trim(), 10) : NaN;
    if (!(n > 0)) throw new Error('no port');
    return n;
  };
  const first = cachedPort();
  try {
    return await ask(first);
  } catch {
  }
  const rest: number[] = [];
  for (let p = FIRST_PORT; p <= LAST_PORT; p++) if (p !== first) rest.push(p);
  try {
    return await Promise.any(rest.map(ask));
  } catch {
    return null;
  }
}

function send(msg: Record<string, unknown>): void {
  if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}

function resend(): void {
  const c = roseChoice.value;
  if (!c) return;
  send({ skin: c.name, originalName: c.name, timestamp: Date.now() });
  if (c.chroma) sendChroma(c.chroma);
}

const sendChroma = (c: RoseChroma) =>
  send({ type: 'chroma-selection', skinId: c.id, chromaId: c.id, chromaName: c.name, championId: c.championId, baseSkinId: c.baseSkinId, timestamp: Date.now() });

const modOf = (m: Record<string, unknown>): RoseMod => ({
  id: String(m.relativePath || m.modName || ''),
  name: String((typeof m.displayName === 'string' && m.displayName.trim()) || m.modName || ''),
  thumbnailUrl: typeof m.thumbnailUrl === 'string' ? m.thumbnailUrl : null,
  raw: m,
});

function receive(data: Record<string, unknown>): void {
  switch (data.type) {
    case 'champion-locked':
      if (data.locked) resend();
      else roseModSelected.value = null;
      break;
    case 'phase-change':
      if (data.phase === 'Lobby') {
        roseChoice.value = null;
        roseMods.value = null;
        roseModSelected.value = null;
      }
      break;
    case 'skin-mods-response': {
      const skinId = Number(data.skinId);
      const list = Array.isArray(data.mods) ? (data.mods as Array<Record<string, unknown>>) : [];
      const fits = (m: Record<string, unknown>) =>
        m.availableForRequestedSkin === true || (Array.isArray(m.targetSkinIds) && m.targetSkinIds.map(Number).includes(skinId)) || (m.availableForRequestedSkin == null && Number(m.skinId) === skinId);
      roseMods.value = { skinId, mods: list.filter(fits).map(modOf).filter((m) => m.id) };
      break;
    }
    case 'custom-mod-selection-result':
      if (data.success) roseModSelected.value = data.operation === 'select' ? String(data.relativePath || data.modId || '') || null : null;
      break;
    case 'custom-mod-state':
      roseModSelected.value = data.active === false ? null : String(data.relativePath || data.modName || '') || null;
      break;
  }
}

function schedule(): void {
  if (!wanted || timer) return;
  timer = setTimeout(() => {
    timer = null;
    void connect();
  }, retry);
  retry = Math.min(retry * 2, RETRY_MAX);
}

async function connect(): Promise<void> {
  if (!wanted || ws || connecting) return;
  connecting = true;
  if (roseStatus.value === 'off') roseStatus.value = 'searching';
  const port = await findPort();
  connecting = false;
  if (!wanted) return;
  if (port === null) {
    roseStatus.value = 'absent';
    return schedule();
  }
  try {
    localStorage.setItem(PORT_KEY, String(port));
  } catch {
  }
  const socket = new WebSocket(`ws://127.0.0.1:${port}`);
  ws = socket;
  socket.onopen = () => {
    retry = RETRY_MIN;
    roseStatus.value = 'connected';
    resend();
  };
  socket.onmessage = (e) => {
    try {
      const data = JSON.parse(String(e.data));
      if (data && typeof data === 'object') receive(data as Record<string, unknown>);
    } catch {
    }
  };
  socket.onclose = () => {
    if (ws !== socket) return;
    ws = null;
    if (!wanted) return;
    roseStatus.value = 'absent';
    schedule();
  };
}

export function startRose(): void {
  wanted = true;
  void connect();
}

export function stopRose(): void {
  wanted = false;
  if (timer) clearTimeout(timer);
  timer = null;
  retry = RETRY_MIN;
  const socket = ws;
  ws = null;
  socket?.close();
  roseStatus.value = 'off';
}

export function useRose(on: boolean): void {
  useEffect(() => {
    if (!on) return;
    startRose();
    return () => {
      if (!prefs.value.rose) stopRose();
    };
  }, [on]);
}

export function roseFindMatchHover(): void {
  send({ type: 'find-match-hover', timestamp: Date.now() });
}

export function chooseRoseSkin(name: string): void {
  roseChoice.value = { name, chroma: null };
  send({ skin: name, originalName: name, timestamp: Date.now() });
}

export function chooseRoseChroma(skinName: string, chroma: RoseChroma): void {
  if (roseChoice.value?.name !== skinName) chooseRoseSkin(skinName);
  roseChoice.value = { name: skinName, chroma };
  sendChroma(chroma);
}

export function requestRoseMods(championId: number, skinId: number): void {
  send({ type: 'request-skin-mods', championId, skinId });
}

export function selectRoseMod(championId: number, skinId: number, mod: RoseMod | null): void {
  const requestId = `rlc-${Date.now()}`;
  if (mod) send({ type: 'select-skin-mod', championId, skinId, modId: mod.id, modData: mod.raw, requestId });
  else send({ type: 'select-skin-mod', championId, skinId, modId: null, expectedModId: roseModSelected.value, requestId });
}
