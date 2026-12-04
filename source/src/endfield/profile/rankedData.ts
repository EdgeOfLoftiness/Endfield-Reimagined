import { getJson } from '../../screens/profile/data';
import { ladder } from './soloqData';

export const LADDER_QUEUES = ['RANKED_SOLO_5x5', 'RANKED_FLEX_SR'] as const;
export const APEX_TIERS = ['MASTER', 'GRANDMASTER', 'CHALLENGER'] as const;
export const ROMAN = ['', 'I', 'II', 'III', 'IV'];
const CACHE_MS = 5 * 60 * 1000;
const NEAR = 3;

interface RawStanding {
  puuid?: string;
  position?: number;
  positionDelta?: number;
  leaguePoints?: number;
  wins?: number;
  losses?: number;
  tier?: string;
  division?: string;
}
interface RawDivision {
  tier?: string;
  division?: string;
  standings?: RawStanding[];
}
export interface RawLadder {
  queueType?: string;
  nextApexUpdateMillis?: number;
  divisions?: RawDivision[];
  requestedRankedEntry?: RawStanding | null;
}

export interface LadderBand {
  tier: string;
  players: number;
  cutoff: number | null;
  first: number;
}
export interface Neighbor {
  position: number;
  lp: number;
  wins: number;
  losses: number;
  me: boolean;
}
export interface LadderView {
  queue: string;
  apex: boolean;
  tier: string;
  division: string;
  position: number;
  total: number;
  delta: number;
  lp: number;
  bands: LadderBand[];
  bins: number[];
  binLp: number;
  neighbors: Neighbor[];
  nextUpdate: number | null;
}

const isApex = (tier: string | undefined) => !!tier && (APEX_TIERS as readonly string[]).includes(tier);

export function summarizeLadder(raw: RawLadder | null | undefined, puuid: string): LadderView | null {
  if (!raw?.divisions?.length) return null;
  const rows: RawStanding[] = raw.divisions.flatMap((d) => (d.standings ?? []).map((s) => ({ ...s, tier: s.tier || d.tier, division: s.division || d.division })));
  if (!rows.length) return null;
  rows.sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  const index = rows.findIndex((s) => s.puuid === puuid);
  if (index < 0) return null;
  const me = rows[index]!;
  const apex = isApex(me.tier);
  const lp = me.leaguePoints ?? 0;
  const bands: LadderBand[] = apex
    ? APEX_TIERS.map((tier) => {
        const of = rows.filter((s) => s.tier === tier);
        const first = of.length ? Math.min(...of.map((s) => s.position ?? 0)) : 0;
        return { tier, players: of.length, cutoff: tier !== 'MASTER' && of.length ? Math.min(...of.map((s) => s.leaguePoints ?? 0)) : null, first };
      })
    : [{ tier: me.tier ?? '', players: rows.length, cutoff: null, first: 1 }];
  const binLp = apex ? 50 : 10;
  const top = apex ? Math.max(binLp, ...rows.map((s) => s.leaguePoints ?? 0)) : 99;
  const bins = new Array<number>(Math.floor(top / binLp) + 1).fill(0);
  for (const s of rows) bins[Math.min(bins.length - 1, Math.max(0, Math.floor((s.leaguePoints ?? 0) / binLp)))]!++;
  const from = Math.max(0, Math.min(index - NEAR, rows.length - (NEAR * 2 + 1)));
  const neighbors = rows.slice(from, from + NEAR * 2 + 1).map((s, i) => ({
    position: s.position || from + i + 1,
    lp: s.leaguePoints ?? 0,
    wins: s.wins ?? 0,
    losses: s.losses ?? 0,
    me: s === me,
  }));
  return {
    queue: raw.queueType ?? '',
    apex,
    tier: me.tier ?? '',
    division: me.division ?? '',
    position: me.position || index + 1,
    total: rows.length,
    delta: me.positionDelta ?? 0,
    lp,
    bands,
    bins,
    binLp,
    neighbors,
    nextUpdate: apex && raw.nextApexUpdateMillis ? raw.nextApexUpdateMillis : null,
  };
}

export function lpToCutoff(view: LadderView, tier: string): number | null {
  const band = view.bands.find((b) => b.tier === tier);
  if (!band || band.cutoff === null) return null;
  return Math.max(0, band.cutoff - view.lp);
}

export function bandMark(view: LadderView): number | null {
  const band = view.bands.find((b) => b.tier === view.tier);
  if (!band || band.players < 2) return band ? 50 : null;
  const inside = view.position - band.first;
  return Math.max(0, Math.min(100, (1 - inside / (band.players - 1)) * 100));
}

const ladderCache = new Map<string, { at: number; promise: Promise<Map<string, LadderView>> }>();

export function loadLadders(puuid: string): Promise<Map<string, LadderView>> {
  const hit = ladderCache.get(puuid);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.promise;
  const promise = getJson<RawLadder[]>(`/lol-ranked/v1/league-ladders/${encodeURIComponent(puuid)}`).then((list) => {
    const out = new Map<string, LadderView>();
    for (const q of LADDER_QUEUES) {
      const view = summarizeLadder((list ?? []).find((l) => l.queueType === q), puuid);
      if (view) out.set(q, view);
    }
    return out;
  });
  ladderCache.set(puuid, { at: Date.now(), promise });
  return promise;
}

export function forgetLadders(): void {
  ladderCache.clear();
  serverPromise = null;
}

let serverPromise: Promise<string> | null = null;

export function serverName(): Promise<string> {
  serverPromise ??= getJson<{ region?: string; webRegion?: string }>('/riotclient/region-locale').then((r) => (r?.webRegion || r?.region || '').toUpperCase());
  return serverPromise;
}

export interface SeasonRow {
  label: string;
  tier: string | null;
  division: number | null;
  lp: number | null;
}

export const seasonName = (label: string): string => (/^\d{1,2}$/.test(label) ? `S${label}` : label);

export interface ServiceRecord {
  seasons: number;
  best: SeasonRow | null;
  apex: number;
}

export function serviceRecord(past: SeasonRow[]): ServiceRecord {
  const ranked = past.filter((p) => p.tier);
  let best: SeasonRow | null = null;
  for (const p of ranked) if (!best || (ladder(p) ?? -1) > (ladder(best) ?? -1)) best = p;
  return { seasons: ranked.length, best, apex: ranked.filter((p) => isApex(p.tier!)).length };
}

export const divisionNumber = (division: string | undefined): number | null => {
  const i = ROMAN.indexOf(division ?? '');
  return i > 0 ? i : null;
};

export function daysUntil(ms: number | undefined | null, now = Date.now()): number | null {
  if (!ms || ms <= now) return null;
  return Math.ceil((ms - now) / 86400000);
}

export const DECAY_RULES = {
  DIAMOND: { perGame: 7, max: 28, lpPerDay: 50 },
  APEX: { perGame: 1, max: 14, lpPerDay: 75 },
} as const;

export type DecayLevel = 'safe' | 'watch' | 'danger' | 'decaying';

export interface DecayEntry {
  tier?: string;
  division?: string;
  leaguePoints?: number;
  warnings?: { daysUntilDecay?: number; displayDecayWarning?: boolean } | null;
}

export interface DecayStatus {
  days: number;
  max: number;
  perGame: number;
  lpPerDay: number;
  level: DecayLevel;
  until: number;
  refill: number;
  seasonLeft: number | null;
  safeToEnd: boolean | null;
  gamesForEnd: number;
  dropTo: string;
  dropAfter: number;
}

const LOWER: Record<string, string> = { I: 'II', II: 'III', III: 'IV' };

export function decayStatus(entry: DecayEntry | undefined, seasonEnd?: number | null, now = Date.now()): DecayStatus | null {
  const tier = entry?.tier ?? '';
  const raw = entry?.warnings?.daysUntilDecay;
  if (!(tier === 'DIAMOND' || isApex(tier)) || typeof raw !== 'number' || raw < 0) return null;
  const rules = tier === 'DIAMOND' ? DECAY_RULES.DIAMOND : DECAY_RULES.APEX;
  const days = Math.min(rules.max, Math.floor(raw));
  const warned = !!entry?.warnings?.displayDecayWarning;
  const level: DecayLevel = days <= 0 ? 'decaying' : days <= 3 || warned ? 'danger' : days <= 7 ? 'watch' : 'safe';
  const seasonLeft = daysUntil(seasonEnd, now);
  const safeToEnd = seasonLeft === null ? null : days > seasonLeft;
  const gamesForEnd = seasonLeft !== null && !safeToEnd && seasonLeft + 1 <= rules.max ? Math.ceil((seasonLeft + 1 - days) / rules.perGame) : 0;
  const lp = Math.max(0, entry?.leaguePoints ?? 0);
  const division = entry?.division ?? '';
  return {
    days,
    max: rules.max,
    perGame: rules.perGame,
    lpPerDay: rules.lpPerDay,
    level,
    until: now + days * 86400000,
    refill: Math.max(0, Math.ceil((rules.max - days) / rules.perGame)),
    seasonLeft,
    safeToEnd,
    gamesForEnd,
    dropTo: tier === 'DIAMOND' ? (LOWER[division] ? `DIAMOND ${LOWER[division]}` : 'EMERALD I') : 'DIAMOND II',
    dropAfter: Math.max(1, Math.ceil(lp / rules.lpPerDay)),
  };
}

export function hoursUntil(ms: number | null, now = Date.now()): number | null {
  if (!ms || ms <= now) return null;
  return Math.max(1, Math.round((ms - now) / 3600000));
}
