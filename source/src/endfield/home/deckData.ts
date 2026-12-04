import type { Game } from '../../screens/profile/data';
import { readSetting, writeSetting } from '../../shell/storage';
import type { RankedEntry, RankedStats } from '../profile/Ranked';

export const REMAKE_S = 300;
export const HISTORY_SIZE = 20;
export const LP_LOG_KEY = 'endfield-reimagined.lp-log';
export const LP_LOG_DAYS = 14;
export const MAX_ORDERS = 3;

export interface Operation {
  id: number;
  champ: number;
  win: boolean;
  remake: boolean;
  k: number;
  d: number;
  a: number;
  cs: number;
  seconds: number;
  queueId: number;
  at: number;
}

const stat = (stats: Record<string, unknown> | undefined, key: string) => Number(stats?.[key] ?? 0);

export function operations(games: Game[] | null | undefined, puuid: string): Operation[] {
  return (games ?? [])
    .map((g) => {
      const id = g.participantIdentities?.find((p) => p.player?.puuid === puuid)?.participantId;
      const me = g.participants?.find((p) => p.participantId === id);
      if (!me) return null;
      const s = me.stats as Record<string, unknown> | undefined;
      return {
        id: g.gameId,
        champ: me.championId,
        win: s?.win === true,
        remake: (g.gameDuration ?? 0) < REMAKE_S,
        k: stat(s, 'kills'),
        d: stat(s, 'deaths'),
        a: stat(s, 'assists'),
        cs: stat(s, 'totalMinionsKilled') + stat(s, 'neutralMinionsKilled'),
        seconds: g.gameDuration ?? 0,
        queueId: g.queueId,
        at: g.gameCreation ?? 0,
      };
    })
    .filter((o): o is Operation => !!o)
    .sort((x, y) => y.at - x.at);
}

export const kdaOf = (o: Pick<Operation, 'k' | 'd' | 'a'>) => (o.k + o.a) / Math.max(1, o.d);
export const counted = (ops: Operation[]) => ops.filter((o) => !o.remake);

export function startOfDay(now = Date.now()): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export interface Today {
  games: number;
  wins: number;
  losses: number;
  seconds: number;
  form: boolean[];
}

export function todayOf(ops: Operation[], now = Date.now()): Today {
  const from = startOfDay(now);
  const list = counted(ops).filter((o) => o.at >= from);
  const wins = list.filter((o) => o.win).length;
  return { games: list.length, wins, losses: list.length - wins, seconds: list.reduce((t, o) => t + o.seconds, 0), form: list.map((o) => o.win).reverse() };
}

export function streakOf(ops: Operation[]): { win: boolean; count: number } | null {
  const list = counted(ops);
  if (!list.length) return null;
  const win = list[0]!.win;
  let count = 0;
  while (count < list.length && list[count]!.win === win) count++;
  return { win, count };
}

export interface RecentChamp {
  id: number;
  games: number;
  wins: number;
  rate: number;
  kda: number;
}

export function recentChamps(ops: Operation[], limit = 3): RecentChamp[] {
  const by = new Map<number, { id: number; games: number; wins: number; k: number; d: number; a: number }>();
  for (const o of counted(ops)) {
    const c = by.get(o.champ) ?? { id: o.champ, games: 0, wins: 0, k: 0, d: 0, a: 0 };
    c.games++;
    c.wins += o.win ? 1 : 0;
    c.k += o.k;
    c.d += o.d;
    c.a += o.a;
    by.set(o.champ, c);
  }
  return [...by.values()]
    .sort((x, y) => y.games - x.games || y.wins - x.wins)
    .slice(0, limit)
    .map((c) => ({ id: c.id, games: c.games, wins: c.wins, rate: Math.round((c.wins / c.games) * 100), kda: kdaOf(c) }));
}

const TIERS = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'];
const DIVISIONS = ['IV', 'III', 'II', 'I'];
const APEX_FROM = TIERS.indexOf('MASTER');

export function ladderValue(e: RankedEntry | undefined): number | null {
  const tier = TIERS.indexOf(e?.tier ?? '');
  if (tier < 0) return null;
  const lp = e?.leaguePoints ?? 0;
  if (tier >= APEX_FROM) return APEX_FROM * 400 + lp;
  return tier * 400 + Math.max(0, DIVISIONS.indexOf(e?.division ?? 'IV')) * 100 + lp;
}

export const DECK_QUEUES = ['RANKED_SOLO_5x5', 'RANKED_FLEX_SR'] as const;

export interface LpMark {
  t: number;
  q: string;
  v: number;
}

const isMark = (m: unknown): m is LpMark => !!m && typeof (m as LpMark).t === 'number' && typeof (m as LpMark).q === 'string' && typeof (m as LpMark).v === 'number';

export function noteLp(log: LpMark[], stats: RankedStats | null | undefined, now = Date.now()): LpMark[] {
  const keep = log.filter((m) => isMark(m) && now - m.t < LP_LOG_DAYS * 86_400_000);
  const next = [...keep];
  for (const q of DECK_QUEUES) {
    const v = ladderValue(stats?.queueMap?.[q]);
    if (v === null) continue;
    const last = [...next].reverse().find((m) => m.q === q);
    if (!last || last.v !== v) next.push({ t: now, q, v });
  }
  return next;
}

export function lpToday(log: LpMark[], q: string, now = Date.now()): number | null {
  const marks = log.filter((m) => m.q === q);
  if (!marks.length) return null;
  const from = startOfDay(now);
  const before = marks.filter((m) => m.t < from);
  const base = before.length ? before[before.length - 1]! : marks.find((m) => m.t >= from);
  if (!base) return null;
  return marks[marks.length - 1]!.v - base.v;
}

export function readLpLog(): LpMark[] {
  const raw = readSetting<unknown>(LP_LOG_KEY, []);
  return Array.isArray(raw) ? raw.filter(isMark) : [];
}

export function recordLp(stats: RankedStats | null | undefined, now = Date.now()): LpMark[] {
  const before = readLpLog();
  const after = noteLp(before, stats, now);
  if (after.length !== before.length || after.some((m, i) => m !== before[i])) writeSetting(LP_LOG_KEY, after);
  return after;
}

export interface RawMission {
  id?: string;
  status?: string;
  startTime?: number;
  endTime?: number;
  sequence?: number;
  display?: { locations?: string[] } | null;
  objectives?: Array<{ description?: string; progress?: { currentProgress?: number; totalCount?: number } | null }> | null;
}

export interface Order {
  id: string;
  kind: 'DAILY' | 'WEEKLY';
  mode: string;
  text: string;
  current: number;
  total: number;
  ends: number;
}

const SLOT = /^LOL_(?:([A-Z]+)_)?(DAILY|WEEKLY)$/;
const HIDDEN = /^\(?DNT\b/;

export function ordersOf(list: RawMission[] | null | undefined, now = Date.now()): Order[] {
  const out: Array<Order & { seq: number }> = [];
  for (const m of Array.isArray(list) ? list : []) {
    if (m.status !== 'PENDING' || (m.startTime ?? 0) > now || (m.endTime ?? 0) <= now) continue;
    const slot = (m.display?.locations ?? []).map((l) => SLOT.exec(l)).find(Boolean);
    const objectives = m.objectives ?? [];
    const o = objectives[0];
    if (!slot || objectives.length !== 1 || !o?.description || HIDDEN.test(o.description)) continue;
    const total = Math.max(1, o.progress?.totalCount ?? 1);
    const current = Math.min(total, o.progress?.currentProgress ?? 0);
    if (current >= total) continue;
    out.push({ id: m.id ?? `${slot[0]}:${o.description}`, kind: slot[2] as Order['kind'], mode: slot[1] ?? '', text: o.description, current, total, ends: m.endTime!, seq: m.sequence ?? 0 });
  }
  return out
    .sort((x, y) => (x.kind === y.kind ? 0 : x.kind === 'DAILY' ? -1 : 1) || x.ends - y.ends || x.seq - y.seq)
    .slice(0, MAX_ORDERS)
    .map(({ seq: _seq, ...o }) => o);
}

export function endsIn(ms: number, now = Date.now()): string {
  const min = Math.max(0, Math.round((ms - now) / 60000));
  if (min < 60) return `${min}M`;
  if (min < 2880) return `${Math.round(min / 60)}H`;
  return `${Math.round(min / 1440)}D`;
}

export function playTime(seconds: number): string {
  const min = Math.round(seconds / 60);
  return min < 60 ? `${min}M` : `${Math.floor(min / 60)}H ${String(min % 60).padStart(2, '0')}M`;
}
