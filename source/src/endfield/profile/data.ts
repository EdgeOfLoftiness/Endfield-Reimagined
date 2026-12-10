import { hidesLosses } from '../../lcu/opgg';
import { getJson } from '../../screens/profile/data';
import { opggMeta, opggProfile, type OpggChamp, type OpggLeague, type OpggMeta, type OpggProfile } from '../opgg';
import type { ProfilePrefs, QueueFilter } from './prefs';
import { divisionNumber } from './rankedData';

const REMAKE_SECONDS = 300;
const CACHE_MS = 3 * 60 * 1000;
const QUEUES: Record<QueueFilter, number[] | null> = { all: null, ranked: [420, 440], normal: [400, 430, 480, 490], aram: [450, 2400] };

interface MatchPlayer {
  participantId?: number;
  championId?: number;
  stats?: Record<string, unknown>;
}
interface Match {
  gameDuration?: number;
  queueId?: number;
  participantIdentities?: Array<{ participantId?: number; player?: { puuid?: string } }>;
  participants?: MatchPlayer[];
}
interface Mastery {
  championId: number;
  championLevel: number;
  championPoints: number;
}

export interface FieldRecord {
  games: number;
  wins: number;
  losses: number;
  rate: number;
  kda: number;
  csMin: number;
  form: boolean[];
}
export interface TopOperator {
  id: number;
  name: string;
  level: number;
  points: number;
}
export interface RecentOperator {
  id: number;
  name: string;
  games: number;
  wins: number;
  rate: number;
  kda: number;
}
export type SeasonOperator = OpggChamp & { name: string };
export type LeagueSource = 'client' | 'opgg';
export type SeasonLeague = OpggLeague & { rank: LeagueSource; counts: LeagueSource };
export interface DossierData {
  record: FieldRecord | null;
  top: TopOperator[];
  recent: RecentOperator[];
  op: (Omit<OpggProfile, 'champs' | 'solo' | 'flex'> & { champs: SeasonOperator[]; solo: SeasonLeague | null; flex: SeasonLeague | null }) | null;
  meta: OpggMeta | null;
}

export interface ClientLeague {
  tier?: string;
  division?: string;
  leaguePoints?: number;
  wins?: number;
  losses?: number;
}

export function liveLeague(queue: string, op: OpggLeague | null, client: ClientLeague | null | undefined): SeasonLeague | null {
  const tier = client?.tier && client.tier !== 'NONE' ? client.tier : null;
  if (!client || !tier) return op && { ...op, rank: 'opgg', counts: 'opgg' };
  const own = (client.wins ?? 0) + (client.losses ?? 0) > 0 && !hidesLosses(queue, client);
  if (!own && !op) return null;
  const wins = own ? (client.wins ?? 0) : op!.wins;
  const losses = own ? (client.losses ?? 0) : op!.losses;
  const games = wins + losses;
  return {
    tier,
    division: divisionNumber(client.division),
    lp: client.leaguePoints ?? 0,
    wins,
    losses,
    games,
    rate: games ? Math.round((wins / games) * 100) : null,
    hot: op?.hot ?? false,
    rank: 'client',
    counts: own ? 'client' : 'opgg',
  };
}

const cache = new Map<string, { at: number; promise: Promise<unknown> }>();
let championsPromise: Promise<Map<number, string>> | null = null;

const champions = () =>
  (championsPromise ??= getJson<Array<{ id: number; name: string }>>('/lol-game-data/assets/v1/champion-summary.json').then(
    (list) => new Map((Array.isArray(list) ? list : []).map((c) => [c.id, c.name])),
  ));

function cached<T>(kind: string, puuid: string, url: string): Promise<T | null> {
  const key = `${kind}:${puuid}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.promise as Promise<T | null>;
  const promise = getJson<T>(url);
  cache.set(key, { at: Date.now(), promise });
  return promise;
}

export function forgetDossiers(): void {
  cache.clear();
  championsPromise = null;
}

function meIn(game: Match, puuid: string): MatchPlayer | undefined {
  const id = game.participantIdentities?.find((p) => p.player?.puuid === puuid)?.participantId ?? game.participants?.[0]?.participantId;
  return game.participants?.find((p) => p.participantId === id) ?? game.participants?.[0];
}
const stat = (p: MatchPlayer | undefined, key: string) => Number(p?.stats?.[key] ?? 0);
const kda = (k: number, d: number, a: number) => (k + a) / Math.max(1, d);

export async function dossier(puuid: string, prefs: ProfilePrefs, lite = false): Promise<DossierData> {
  const enc = encodeURIComponent(puuid);
  const [history, mastery, names, op, meta, ranked] = await Promise.all([
    cached<{ games?: { games?: Match[] } }>('history', puuid, `/lol-match-history/v1/products/lol/${enc}/matches`),
    lite ? null : cached<Mastery[]>('mastery', puuid, `/lol-champion-mastery/v1/${enc}/champion-mastery`),
    champions(),
    prefs.opgg ? opggProfile(puuid).catch(() => null) : null,
    prefs.opgg && !lite ? opggMeta().catch(() => null) : null,
    prefs.opgg ? getJson<{ queueMap?: Record<string, ClientLeague> }>(`/lol-ranked/v1/ranked-stats/${enc}`) : null,
  ]);
  const allowed = QUEUES[prefs.queue] ?? null;
  const games = (history?.games?.games ?? []).filter((g) => (g.gameDuration ?? 0) >= REMAKE_SECONDS && (!allowed || allowed.includes(g.queueId ?? -1))).slice(0, prefs.games);
  const rows = games.map((g) => {
    const p = meIn(g, puuid);
    return {
      champ: p?.championId ?? 0,
      win: p?.stats?.win === true,
      k: stat(p, 'kills'),
      d: stat(p, 'deaths'),
      a: stat(p, 'assists'),
      cs: stat(p, 'totalMinionsKilled') + stat(p, 'neutralMinionsKilled'),
      min: Math.max(1, (g.gameDuration ?? 0) / 60),
    };
  });
  const sum = (f: (r: (typeof rows)[number]) => number) => rows.reduce((t, r) => t + f(r), 0);
  const wins = sum((r) => (r.win ? 1 : 0));
  const byChamp = new Map<number, { id: number; games: number; wins: number; k: number; d: number; a: number }>();
  for (const r of rows) {
    const c = byChamp.get(r.champ) ?? { id: r.champ, games: 0, wins: 0, k: 0, d: 0, a: 0 };
    c.games++;
    c.wins += r.win ? 1 : 0;
    c.k += r.k;
    c.d += r.d;
    c.a += r.a;
    byChamp.set(r.champ, c);
  }
  const nameOf = (id: number) => names.get(id) ?? `#${id}`;
  return {
    record: rows.length
      ? {
          games: rows.length,
          wins,
          losses: rows.length - wins,
          rate: Math.round((wins / rows.length) * 100),
          kda: kda(sum((r) => r.k), sum((r) => r.d), sum((r) => r.a)),
          csMin: sum((r) => r.cs) / sum((r) => r.min),
          form: rows.map((r) => r.win).reverse(),
        }
      : null,
    top: (Array.isArray(mastery) ? mastery : [])
      .slice()
      .sort((x, y) => y.championPoints - x.championPoints)
      .slice(0, 3)
      .map((m) => ({ id: m.championId, name: nameOf(m.championId), level: m.championLevel, points: m.championPoints })),
    recent: [...byChamp.values()]
      .sort((x, y) => y.games - x.games || y.wins - x.wins)
      .slice(0, 3)
      .map((c) => ({ id: c.id, name: nameOf(c.id), games: c.games, wins: c.wins, rate: Math.round((c.wins / c.games) * 100), kda: kda(c.k, c.d, c.a) })),
    op: op && {
      ...op,
      solo: liveLeague('RANKED_SOLO_5x5', op.solo, ranked?.queueMap?.RANKED_SOLO_5x5),
      flex: liveLeague('RANKED_FLEX_SR', op.flex, ranked?.queueMap?.RANKED_FLEX_SR),
      champs: op.champs.slice(0, 3).map((c) => ({ ...c, name: nameOf(c.id) })),
    },
    meta,
  };
}
