import type { Game } from '../../screens/profile/data';
import { readSetting, writeSetting } from '../../shell/storage';
import { counted, startOfDay, type LpMark, type Operation } from '../home/deckData';

export const DAY_MS = 86_400_000;
export const WEEK_DAYS = 7;
export const SESSION_HISTORY = 50;
export const SQUAD_GAMES = 40;
export const SQUAD_CACHE_KEY = 'endfield-reimagined.squad-games.v2';
export const ALLY_MIN_GAMES = 3;
export const MERGE_SLACK_MS = 60_000;
export const SQUAD_CACHE_SIZE = 150;

export const RANKED_QUEUE: Record<number, string> = { 420: 'RANKED_SOLO_5x5', 440: 'RANKED_FLEX_SR' };

export function dayStart(ms: number): number {
  return startOfDay(ms);
}

export function addDays(ms: number, days: number): number {
  const d = new Date(ms);
  d.setDate(d.getDate() + days);
  return startOfDay(d.getTime());
}

const lastBefore = (marks: LpMark[], t: number) => {
  let hit: LpMark | null = null;
  for (const m of marks) if (m.t <= t && (!hit || m.t >= hit.t)) hit = m;
  return hit;
};
const firstAfter = (marks: LpMark[], t: number) => {
  let hit: LpMark | null = null;
  for (const m of marks) if (m.t >= t && (!hit || m.t < hit.t)) hit = m;
  return hit;
};

export function gameLp(log: LpMark[], op: Operation, next: Operation | null): number | null {
  const q = RANKED_QUEUE[op.queueId];
  if (!q || op.remake) return null;
  const marks = log.filter((m) => m.q === q);
  const before = lastBefore(marks, op.at);
  const after = firstAfter(marks, op.at + op.seconds * 1000);
  if (!before || !after) return null;
  if (next && after.t > next.at) return null;
  return after.v - before.v;
}

export function dayLp(log: LpMark[], q: string, start: number, now = Date.now()): number | null {
  const end = Math.min(addDays(start, 1), now + 1);
  const marks = log.filter((m) => m.q === q);
  const last = lastBefore(marks, end - 1);
  if (!last || last.t < start) return null;
  const base = lastBefore(marks, start - 1) ?? marks.filter((m) => m.t >= start).sort((a, b) => a.t - b.t)[0]!;
  return last.v - base.v;
}

export interface DayRow {
  start: number;
  games: number;
  wins: number;
  losses: number;
  seconds: number;
  lp: number | null;
}

export function week(ops: Operation[], log: LpMark[], q: string | null, now = Date.now(), days = WEEK_DAYS): DayRow[] {
  const today = dayStart(now);
  const list = counted(ops);
  return Array.from({ length: days }, (_, i) => {
    const start = addDays(today, -i);
    const end = addDays(start, 1);
    const games = list.filter((o) => o.at >= start && o.at < end);
    const wins = games.filter((o) => o.win).length;
    return { start, games: games.length, wins, losses: games.length - wins, seconds: games.reduce((t, o) => t + o.seconds, 0), lp: q ? dayLp(log, q, start, now) : null };
  });
}

export interface SessionRow {
  op: Operation;
  lp: number | null;
}

export function sessionRows(ops: Operation[], log: LpMark[], now = Date.now()): SessionRow[] {
  const from = dayStart(now);
  return ops
    .map((op, i) => ({ op, lp: gameLp(log, op, i > 0 ? ops[i - 1]! : null) }))
    .filter((r) => r.op.at >= from);
}

export interface SquadGame {
  id: number | string;
  at: number;
  win: boolean;
  remake: boolean;
  queueId: number;
  champ: number;
  k: number;
  d: number;
  a: number;
  mates: Array<{ puuid: string; champ: number; name?: string; tag?: string }>;
  origin?: 'client' | 'opgg';
}

const isSquadGame = (g: unknown): g is SquadGame =>
  !!g && (typeof (g as SquadGame).id === 'number' || typeof (g as SquadGame).id === 'string') && typeof (g as SquadGame).k === 'number' && Array.isArray((g as SquadGame).mates);

export function squadGame(detail: Game | null | undefined, puuid: string): SquadGame | null {
  if (!detail?.participants?.length) return null;
  const pid = detail.participantIdentities?.find((p) => p.player?.puuid === puuid)?.participantId;
  const me = detail.participants.find((p) => p.participantId === pid);
  if (!me) return null;
  const team = (me as { teamId?: number }).teamId;
  const mates = detail.participants
    .filter((p) => p.participantId !== pid && (p as { teamId?: number }).teamId === team)
    .map((p) => {
      const who = detail.participantIdentities.find((i) => i.participantId === p.participantId)?.player;
      return { puuid: who?.puuid ?? '', champ: p.championId, name: who?.gameName ?? '', tag: who?.tagLine ?? '' };
    })
    .filter((m) => m.puuid);
  const stats = me.stats as Record<string, unknown> | undefined;
  const n = (key: string) => Number(stats?.[key] ?? 0);
  return {
    id: detail.gameId,
    at: detail.gameCreation ?? 0,
    win: stats?.win === true,
    remake: (detail.gameDuration ?? 0) < 300,
    queueId: detail.queueId,
    champ: me.championId,
    k: n('kills'),
    d: n('deaths'),
    a: n('assists'),
    mates,
    origin: 'client',
  };
}

export function readSquadCache(): SquadGame[] {
  const raw = readSetting<unknown>(SQUAD_CACHE_KEY, []);
  return Array.isArray(raw) ? raw.filter(isSquadGame) : [];
}

export function writeSquadCache(games: SquadGame[]): SquadGame[] {
  const byId = new Map<number | string, SquadGame>();
  for (const g of games) byId.set(g.id, g);
  const kept = [...byId.values()].sort((a, b) => b.at - a.at).slice(0, SQUAD_CACHE_SIZE);
  writeSetting(SQUAD_CACHE_KEY, kept);
  return kept;
}

export interface Friendish {
  puuid: string;
  gameName?: string;
  name?: string;
  gameTag?: string;
  icon?: number;
  availability?: string;
}

export interface SquadMate {
  key: string;
  lcuPuuid: string | null;
  name: string;
  tag: string;
  icon: number | null;
  availability: string;
  friend: boolean;
  games: number;
  wins: number;
  rate: number;
  last: number;
  champs: number[];
  kda: number;
  queue: number | null;
}

type Mate = SquadGame['mates'][number];

export const riotKey = (name: string | undefined, tag: string | undefined): string => (name && tag ? `${name}#${tag}`.trim().toLowerCase() : '');

export function friendMatcher(friends: Friendish[]): (m: Mate) => Friendish | null {
  const byPuuid = new Map(friends.filter((f) => f.puuid).map((f) => [f.puuid, f]));
  const byRiot = new Map<string, Friendish>();
  for (const f of friends) {
    const key = riotKey(f.gameName || f.name, f.gameTag);
    if (key) byRiot.set(key, f);
  }
  return (m) => byPuuid.get(m.puuid) ?? byRiot.get(riotKey(m.name, m.tag)) ?? null;
}

export function mergeSquad(opgg: SquadGame[] | null | undefined, local: SquadGame[]): SquadGame[] {
  if (!opgg?.length) return local;
  const newest = Math.max(...opgg.map((g) => g.at));
  return [...local.filter((g) => g.at > newest + MERGE_SLACK_MS), ...opgg].sort((a, b) => b.at - a.at);
}

const topOf = (counts: Map<number, number>) => [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

interface Who {
  key: string;
  lcuPuuid: string | null;
  name: string;
  tag: string;
  icon: number | null;
  availability: string;
  friend: boolean;
}

function tally(games: SquadGame[], who: (m: Mate, g: SquadGame) => Who | null): SquadMate[] {
  const rows = new Map<string, SquadMate & { k: number; d: number; a: number; champCount: Map<number, number>; queues: Map<number, number> }>();
  for (const g of games) {
    if (g.remake) continue;
    for (const m of g.mates) {
      const w = who(m, g);
      if (!w) continue;
      const row = rows.get(w.key) ?? { ...w, games: 0, wins: 0, rate: 0, last: 0, champs: [], kda: 0, queue: null, k: 0, d: 0, a: 0, champCount: new Map(), queues: new Map() };
      if (!row.name && w.name) Object.assign(row, { name: w.name, tag: w.tag });
      if (!row.lcuPuuid && w.lcuPuuid) row.lcuPuuid = w.lcuPuuid;
      row.games++;
      row.wins += g.win ? 1 : 0;
      row.last = Math.max(row.last, g.at);
      row.k += g.k;
      row.d += g.d;
      row.a += g.a;
      row.champCount.set(m.champ, (row.champCount.get(m.champ) ?? 0) + 1);
      row.queues.set(g.queueId, (row.queues.get(g.queueId) ?? 0) + 1);
      rows.set(w.key, row);
    }
  }
  return [...rows.values()]
    .map(({ k, d, a, champCount, queues, ...r }) => ({
      ...r,
      rate: Math.round((r.wins / r.games) * 100),
      kda: (k + a) / Math.max(1, d),
      queue: topOf(queues),
      champs: [...champCount.entries()].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([c]) => c),
    }))
    .sort((a, b) => b.games - a.games || b.rate - a.rate || b.last - a.last);
}

export function squadOf(games: SquadGame[], friends: Friendish[]): SquadMate[] {
  const match = friendMatcher(friends);
  return tally(games, (m) => {
    const f = match(m);
    return f ? { key: f.puuid, lcuPuuid: f.puuid, name: f.gameName || f.name || '', tag: f.gameTag ?? '', icon: f.icon ?? null, availability: f.availability ?? 'offline', friend: true } : null;
  });
}

export function alliesOf(games: SquadGame[], friends: Friendish[], self: string, min = ALLY_MIN_GAMES): SquadMate[] {
  const match = friendMatcher(friends);
  return tally(games, (m, g) => {
    if (m.puuid === self || match(m)) return null;
    const client = g.origin !== 'opgg';
    return { key: riotKey(m.name, m.tag) || m.puuid, lcuPuuid: client ? m.puuid : null, name: m.name ?? '', tag: m.tag ?? '', icon: null, availability: 'unknown', friend: false };
  }).filter((r) => r.games >= min);
}

export const soloRecord = (games: SquadGame[], friends: Friendish[]) => {
  const match = friendMatcher(friends);
  const solo = games.filter((g) => !g.remake && !g.mates.some((m) => match(m)));
  const wins = solo.filter((g) => g.win).length;
  return { games: solo.length, wins, rate: solo.length ? Math.round((wins / solo.length) * 100) : null };
};

export async function pool<T, R>(items: T[], limit: number, run: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await run(items[i]!);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}
