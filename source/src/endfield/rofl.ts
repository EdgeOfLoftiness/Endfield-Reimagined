import { readSetting, writeSetting } from '../shell/storage';

export const REPLAY_LINK = 'Endfield Replays';
export const ROFL_CACHE_KEY = 'endfield-reimagined.rofl.v1';
const BASE = `https://plugins/${encodeURIComponent(REPLAY_LINK)}/`;
const TAIL_BYTES = 1 << 20;
const CACHE_SIZE = 150;

export type RoflStats = Record<string, string>;
export interface RoflFile {
  version: string;
  gameLength: number;
  players: RoflStats[];
}

export const roflName = (platformId: string, gameId: number) => `${platformId.toUpperCase()}-${gameId}.rofl`;
export const roflUrl = (name: string) => BASE + encodeURIComponent(name);

const concat = (parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((t, p) => t + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};

async function headAndTail(res: Response): Promise<{ head: Uint8Array; tail: Uint8Array }> {
  if (!res.body) {
    const all = new Uint8Array(await res.arrayBuffer());
    return {
      head: all.slice(0, 64),
      tail: all.slice(Math.max(0, all.length - TAIL_BYTES)),
    };
  }
  const reader = res.body.getReader();
  const kept: Uint8Array[] = [];
  let size = 0;
  let head: Uint8Array | null = null;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value?.length) continue;
    if (!head) head = value.slice(0, 64);
    kept.push(value);
    size += value.length;
    while (kept.length > 1 && size - kept[0]!.length >= TAIL_BYTES) size -= kept.shift()!.length;
  }
  return { head: head ?? new Uint8Array(), tail: concat(kept) };
}

export function parseRofl(head: Uint8Array, tail: Uint8Array): RoflFile | null {
  if (head.length < 16 || String.fromCharCode(...head.slice(0, 4)) !== 'RIOT' || head[4] !== 2) return null;
  if (tail.length < 8) return null;
  const n = new DataView(tail.buffer, tail.byteOffset, tail.byteLength).getUint32(tail.length - 4, true);
  if (!n || n + 4 > tail.length) return null;
  try {
    const meta = JSON.parse(new TextDecoder().decode(tail.subarray(tail.length - 4 - n, tail.length - 4))) as { gameLength?: number; statsJson?: string };
    const players = JSON.parse(meta.statsJson ?? '[]') as RoflStats[];
    if (!Array.isArray(players) || !players.length) return null;
    const len = head[14] ?? 0;
    const version = len > 0 && len < 40 && head.length >= 15 + len ? new TextDecoder().decode(head.subarray(15, 15 + len)) : '';
    return {
      version: /^\d+\.\d+/.test(version) ? version : '',
      gameLength: meta.gameLength ?? 0,
      players,
    };
  } catch {
    return null;
  }
}

export async function readRofl(name: string): Promise<RoflFile | null> {
  try {
    const res = await fetch(roflUrl(name), { cache: 'no-store' });
    if (!res.ok) return null;
    const { head, tail } = await headAndTail(res);
    return parseRofl(head, tail);
  } catch {
    return null;
  }
}

export const ROFL_KEYS = [
  'ALL_IN_PINGS',
  'ASSIST_ME_PINGS',
  'BASIC_PINGS',
  'COMMAND_PINGS',
  'DANGER_PINGS',
  'ENEMY_MISSING_PINGS',
  'ENEMY_VISION_PINGS',
  'GET_BACK_PINGS',
  'HOLD_PINGS',
  'NEED_VISION_PINGS',
  'ON_MY_WAY_PINGS',
  'PUSH_PINGS',
  'RETREAT_PINGS',
  'VISION_CLEARED_PINGS',
  'SPELL1_CAST',
  'SPELL2_CAST',
  'SPELL3_CAST',
  'SPELL4_CAST',
  'SUMMON_SPELL1_CAST',
  'SUMMON_SPELL2_CAST',
  'SUMMONER_SPELL_1',
  'SUMMONER_SPELL_2',
  'Missions_ChampionsHitWithAbilitiesEarlyGame',
  'Missions_ImmobilizeChampions',
  'Missions_TurretPlatesDestroyed',
  'Missions_GoldFromTurretPlatesTaken',
  'Missions_TakedownsBefore15Min',
  'Missions_TakedownsUnderTurret',
  'Missions_CannonMinionsKilled',
  'NEUTRAL_MINIONS_KILLED_ENEMY_JUNGLE',
  'TOTAL_DAMAGE_TAKEN_FROM_BUILDINGS',
  'TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS',
  'TOTAL_TIME_CROWD_CONTROL_DEALT_TO_CHAMPIONS',
  'DRAGON_KILLS',
  'BARON_KILLS',
  'RIFT_HERALD_KILLS',
  'HORDE_KILLS',
  'Missions_PlaceUsefulWards',
  'Missions_PlaceUsefulControlWards',
  'Missions_DamageToChampsWithItems',
  'EXP',
  'Missions_TakedownEpicMonsters',
  'Missions_TakedownDragons',
  'Missions_TakedownBaronsElderDragons',
  'OBJECTIVES_STOLEN',
  'OBJECTIVES_STOLEN_ASSISTS',
  'TURRET_TAKEDOWNS',
  'BARRACKS_TAKEDOWNS',
  'Missions_GoldFromStructuresDestroyed',
  'TOTAL_DAMAGE_DEALT_TO_EPIC_MONSTERS',
  'TOTAL_HEAL',
  'TOTAL_HEAL_ON_TEAMMATES',
  'TOTAL_DAMAGE_SHIELDED_ON_TEAMMATES',
  'TOTAL_UNITS_HEALED',
  'Missions_HealingFromLevelObjects',
  'TOTAL_TIME_SPENT_DEAD',
  'LONGEST_TIME_SPENT_LIVING',
  'TIME_PLAYED',
  'PING',
  'TIME_SPENT_DISCONNECTED',
  'WAS_AFK',
  'PLAYERS_I_MUTED',
  'PLAYERS_THAT_MUTED_ME',
  'WARD_PLACED_DETECTOR',
  'WARD_PLACED',
  'WARD_KILLED',
  'VISION_SCORE',
  'CHAMPIONS_KILLED',
  'NUM_DEATHS',
  'ASSISTS',
  'GOLD_EARNED',
  'TOTAL_DAMAGE_DEALT_TO_CHAMPIONS',
  'TOTAL_DAMAGE_TAKEN',
  'MINIONS_KILLED',
  'NEUTRAL_MINIONS_KILLED',
] as const;
export type RoflKey = (typeof ROFL_KEYS)[number];
export type RoflLine = Partial<Record<RoflKey, number>>;

export const PING_KEYS: ReadonlyArray<[RoflKey, string]> = [
  ['ENEMY_MISSING_PINGS', 'MISSING'],
  ['ON_MY_WAY_PINGS', 'ON MY WAY'],
  ['GET_BACK_PINGS', 'CAUTION'],
  ['ASSIST_ME_PINGS', 'ASSIST ME'],
  ['ALL_IN_PINGS', 'ALL IN'],
  ['PUSH_PINGS', 'PUSH'],
  ['HOLD_PINGS', 'HOLD'],
  ['RETREAT_PINGS', 'RETREAT'],
  ['DANGER_PINGS', 'DANGER'],
  ['ENEMY_VISION_PINGS', 'ENEMY VISION'],
  ['NEED_VISION_PINGS', 'NEED VISION'],
  ['VISION_CLEARED_PINGS', 'VISION CLEARED'],
  ['COMMAND_PINGS', 'COMMAND'],
  ['BASIC_PINGS', 'BASIC'],
];

export interface RoflGame {
  id: number;
  seconds: number;
  pos: string;
  me: RoflLine;
  opp: RoflLine | null;
}

const lineOf = (s: RoflStats): RoflLine => {
  const out: RoflLine = {};
  for (const k of ROFL_KEYS) {
    const v = Number(s[k]);
    if (s[k] !== undefined && s[k] !== '' && Number.isFinite(v)) out[k] = v;
  }
  return out;
};

export function extractRofl(file: RoflFile, puuid: string, id: number): RoflGame | null {
  const me = file.players.find((p) => p.PUUID === puuid);
  if (!me) return null;
  const pos = me.TEAM_POSITION || '';
  const opp = pos ? file.players.find((p) => p !== me && p.TEAM !== me.TEAM && p.TEAM_POSITION === pos) : undefined;
  const seconds = Number(me.TIME_PLAYED) || Math.round(file.gameLength / 1000);
  return { id, seconds, pos, me: lineOf(me), opp: opp ? lineOf(opp) : null };
}

type Packed = [number, number, string, Array<number | null>, Array<number | null> | 0];
interface CacheShape {
  keys: string;
  games: Packed[];
}

const pack = (l: RoflLine) => ROFL_KEYS.map((k) => l[k] ?? null);
const unpack = (a: Array<number | null>): RoflLine => {
  const out: RoflLine = {};
  ROFL_KEYS.forEach((k, i) => {
    const v = a[i];
    if (typeof v === 'number') out[k] = v;
  });
  return out;
};

export function readRoflCache(): Map<number, RoflGame> {
  const raw = readSetting<CacheShape | null>(ROFL_CACHE_KEY, null);
  const out = new Map<number, RoflGame>();
  if (!raw || raw.keys !== ROFL_KEYS.join(',') || !Array.isArray(raw.games)) return out;
  for (const g of raw.games) {
    if (!Array.isArray(g) || typeof g[0] !== 'number' || !Array.isArray(g[3])) continue;
    out.set(g[0], {
      id: g[0],
      seconds: g[1],
      pos: g[2],
      me: unpack(g[3]),
      opp: Array.isArray(g[4]) ? unpack(g[4]) : null,
    });
  }
  return out;
}

export function writeRoflCache(games: Map<number, RoflGame>): void {
  const list = [...games.values()].sort((a, b) => b.id - a.id).slice(0, CACHE_SIZE);
  writeSetting(ROFL_CACHE_KEY, {
    keys: ROFL_KEYS.join(','),
    games: list.map((g): Packed => [g.id, g.seconds, g.pos, pack(g.me), g.opp ? pack(g.opp) : 0]),
  } satisfies CacheShape);
}

const missing = new Set<string>();

export function forgetMissing(name?: string): void {
  if (name) missing.delete(name);
  else missing.clear();
}

export interface RoflTarget {
  id: number;
  platform: string;
}

export async function loadRoflGames(targets: RoflTarget[], puuid: string, onProgress?: (done: number, total: number) => void, alive: () => boolean = () => true): Promise<Map<number, RoflGame>> {
  const cache = readRoflCache();
  const out = new Map<number, RoflGame>();
  const todo: RoflTarget[] = [];
  for (const t of targets) {
    const hit = cache.get(t.id);
    if (hit) out.set(t.id, hit);
    else if (t.platform && !missing.has(roflName(t.platform, t.id))) todo.push(t);
  }
  let found = 0;
  for (let i = 0; i < todo.length && alive(); i++) {
    onProgress?.(i, todo.length);
    const t = todo[i]!;
    const name = roflName(t.platform, t.id);
    const file = await readRofl(name);
    const game = file ? extractRofl(file, puuid, t.id) : null;
    if (game) {
      out.set(t.id, game);
      cache.set(t.id, game);
      found++;
    } else missing.add(name);
  }
  if (found) writeRoflCache(cache);
  return out;
}

export async function readRoflGame(platform: string, id: number): Promise<RoflFile | null> {
  return platform ? readRofl(roflName(platform, id)) : null;
}
