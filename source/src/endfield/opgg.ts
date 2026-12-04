import { signal } from '@preact/signals';
import { getJson } from '../screens/profile/data';

const SUMMONER = 'https://lol-api-summoner.op.gg/api';
const CHAMPION = 'https://lol-api-champion.op.gg/api';
const CACHE_MS = 10 * 60 * 1000;
const REGION: Record<string, string> = { la1: 'lan', la2: 'las', oc1: 'oce', eun1: 'eune', sg2: 'sea', ph2: 'sea', th2: 'sea', tw2: 'tw', vn2: 'vn' };

export interface OpggLeague {
  tier: string | null;
  division: number | null;
  lp: number | null;
  wins: number;
  losses: number;
  games: number;
  rate: number | null;
  hot: boolean;
}

export interface OpggChamp {
  id: number;
  games: number;
  wins: number;
  rate: number;
  kda: number;
  csMin: number;
  opScore: number | null;
}

export interface OpggProfile {
  updated: number | null;
  season: string | null;
  solo: OpggLeague | null;
  flex: OpggLeague | null;
  past: Array<{ label: string; tier: string | null; division: number | null }>;
  champs: OpggChamp[];
}

export interface MetaEntry {
  position: string | null;
  tier: number | null;
  rate: number | null;
  pick: number | null;
}

export interface OpggMeta {
  patch: string | null;
  map: Map<number, MetaEntry>;
}

interface TierInfo {
  tier?: string;
  division?: number;
  lp?: number;
}
interface Stats {
  play?: number;
  win_rate?: number;
  pick_rate?: number;
  tier_data?: { tier?: number };
}
interface ChampionRanked {
  id: number;
  positions?: Array<{ name?: string; stats?: Stats }>;
  average_stats?: Stats;
}
interface SummaryData {
  updated_at?: string;
  league_stats?: Array<{ game_type?: string; win?: number; lose?: number; is_hot_streak?: boolean; tier_info?: TierInfo }>;
  previous_seasons?: Array<{ season_id: number; tier_info?: TierInfo }>;
  most_champions?: {
    season_id?: number;
    champion_stats?: Array<{ id: number; play: number; win: number; kill: number; death: number; assist: number; minion_kill: number; neutral_minion_kill: number; game_length_second: number; op_score?: number }>;
  };
}

const same = (a: string | undefined, b: string | undefined) => (a ?? '').toLowerCase() === (b ?? '').toLowerCase();

let regionPromise: Promise<string | null> | null = null;
let seasonsPromise: Promise<Map<number, string>> | null = null;
const metaPromises = new Map<string, Promise<OpggMeta | null>>();
const cache = new Map<string, { at: number; data: OpggProfile }>();

function opggRegion(): Promise<string | null> {
  regionPromise ??= getJson<{ region?: string }>('/riotclient/region-locale').then((r) => {
    const id = String(r?.region ?? '').toLowerCase();
    return id ? (REGION[id] ?? id.replace(/\d+$/, '')) : null;
  });
  return regionPromise;
}

function seasons(): Promise<Map<number, string>> {
  seasonsPromise ??= getJson<{ data?: Array<{ id: number; display_value: string; split?: number }> }>(`${SUMMONER}/meta/seasons`).then(
    (j) => new Map((j?.data ?? []).map((s) => [s.id, `${s.display_value}${s.split ? ` S${s.split}` : ''}`])),
  );
  return seasonsPromise;
}

export async function opggMeta(): Promise<OpggMeta | null> {
  const region = await opggRegion();
  if (!region) return null;
  if (!metaPromises.has(region)) {
    metaPromises.set(
      region,
      getJson<{ data?: ChampionRanked[]; meta?: { version?: string } }>(`${CHAMPION}/${region}/champions/ranked`).then((j) => {
        const map = new Map<number, MetaEntry>();
        for (const c of j?.data ?? []) {
          const pos = (c.positions ?? []).slice().sort((a, b) => (b.stats?.play ?? 0) - (a.stats?.play ?? 0))[0];
          const st = pos?.stats ?? c.average_stats;
          if (!st) continue;
          map.set(c.id, {
            position: pos?.name ?? null,
            tier: (pos?.stats?.tier_data ?? c.average_stats?.tier_data)?.tier ?? null,
            rate: st.win_rate ?? null,
            pick: st.pick_rate ?? null,
          });
        }
        return map.size ? { patch: j?.meta?.version ?? null, map } : null;
      }),
    );
  }
  return metaPromises.get(region)!;
}

interface Account {
  region: string;
  id: string;
  summary: SummaryData;
  names: Map<number, string>;
}

const accounts = new Map<string, { at: number; promise: Promise<Account | null> }>();

async function findAccount(puuid: string): Promise<Account | null> {
  const [summ, region] = await Promise.all([getJson<{ gameName?: string; tagLine?: string }>(`/lol-summoner/v2/summoners/puuid/${encodeURIComponent(puuid)}`), opggRegion()]);
  if (!summ?.gameName || !summ.tagLine || !region) return null;
  const found = await getJson<{ data?: Array<{ game_name?: string; tagline?: string; summoner_id?: string }> }>(
    `${SUMMONER}/v3/${region}/summoners?riot_id=${encodeURIComponent(`${summ.gameName}#${summ.tagLine}`)}`,
  );
  const who = found?.data?.find((s) => same(s.game_name, summ.gameName) && same(s.tagline, summ.tagLine));
  if (!who?.summoner_id) return null;
  const [summary, names] = await Promise.all([getJson<{ data?: { summoner?: SummaryData } }>(`${SUMMONER}/${region}/summoners/${encodeURIComponent(who.summoner_id)}/summary`), seasons()]);
  const s = summary?.data?.summoner;
  return s ? { region, id: who.summoner_id, summary: s, names } : null;
}

function opggAccount(puuid: string): Promise<Account | null> {
  const hit = accounts.get(puuid);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.promise;
  const promise = findAccount(puuid).catch(() => null);
  accounts.set(puuid, { at: Date.now(), promise });
  return promise;
}

export function forgetOpgg(): void {
  accounts.clear();
  cache.clear();
  soloCache.clear();
  squadCache.clear();
  squadLoad.value = null;
  regionPromise = null;
  seasonsPromise = null;
  metaPromises.clear();
}

export async function opggProfile(puuid: string): Promise<OpggProfile | null> {
  const hit = cache.get(puuid);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;
  const account = await opggAccount(puuid);
  if (!account) return null;
  const { summary: s, names } = account;
  const league = (type: string): OpggLeague | null => {
    const l = s.league_stats?.find((x) => x.game_type === type);
    if (!l) return null;
    const wins = l.win ?? 0;
    const losses = l.lose ?? 0;
    const games = wins + losses;
    return {
      tier: l.tier_info?.tier ?? null,
      division: l.tier_info?.division ?? null,
      lp: l.tier_info?.lp ?? null,
      wins,
      losses,
      games,
      rate: games ? Math.round((wins / games) * 100) : null,
      hot: !!l.is_hot_streak,
    };
  };
  const mc = s.most_champions;
  const data: OpggProfile = {
    updated: s.updated_at ? Date.parse(s.updated_at) : null,
    season: (mc?.season_id !== undefined ? names.get(mc.season_id) : undefined) ?? null,
    solo: league('SOLORANKED'),
    flex: league('FLEXRANKED'),
    past: (s.previous_seasons ?? [])
      .map((p) => ({ label: names.get(p.season_id) ?? `#${p.season_id}`, tier: p.tier_info?.tier ?? null, division: p.tier_info?.division ?? null }))
      .filter((p) => p.tier)
      .slice(0, 4),
    champs: (mc?.champion_stats ?? [])
      .filter((c) => c.play > 0)
      .map((c) => ({
        id: c.id,
        games: c.play,
        wins: c.win,
        rate: Math.round((c.win / c.play) * 100),
        kda: (c.kill + c.assist) / Math.max(1, c.death),
        csMin: (c.minion_kill + c.neutral_minion_kill) / Math.max(1, c.game_length_second / 60),
        opScore: c.op_score ? c.op_score / c.play : null,
      }))
      .sort((a, b) => b.games - a.games),
  };
  cache.set(puuid, { at: Date.now(), data });
  return data;
}

export interface OpggSeasons {
  updated: number | null;
  season: string | null;
  past: Array<{ label: string; tier: string | null; division: number | null; lp: number | null }>;
}

const pastOf = (s: SummaryData, names: Map<number, string>): OpggSeasons['past'] =>
  (s.previous_seasons ?? [])
    .map((p) => ({ label: names.get(p.season_id) ?? `#${p.season_id}`, tier: p.tier_info?.tier ?? null, division: p.tier_info?.division ?? null, lp: p.tier_info?.lp ?? null }))
    .filter((p) => p.tier);

export async function opggSeasons(puuid: string): Promise<OpggSeasons | null> {
  const account = await opggAccount(puuid);
  if (!account) return null;
  const { summary: s, names } = account;
  const seasonId = s.most_champions?.season_id;
  return {
    updated: s.updated_at ? Date.parse(s.updated_at) : null,
    season: (seasonId !== undefined ? names.get(seasonId) : undefined) ?? null,
    past: pastOf(s, names),
  };
}

export interface OpggSeasonChamp {
  id: number;
  games: number;
  wins: number;
  kda: number;
  csMin: number;
  dmgMin: number;
  opScore: number | null;
}

export interface OpggGame {
  id: string;
  created: number;
  minutes: number;
  win: boolean;
  champ: number;
  position: string | null;
  kp: number | null;
  dmgShare: number | null;
  goldShare: number | null;
  visionShare: number | null;
  takenShare: number | null;
  deathShare: number | null;
  conv: number | null;
  convRank: number | null;
  lobbyConv: number | null;
  opScore: number | null;
  opRank: number | null;
  best: boolean;
  laneScore: number | null;
  keyword: string | null;
  early: string | null;
  late: string | null;
  lpChange: number | null;
  after: { tier: string; division: number | null; lp: number } | null;
  avgTier: { tier: string; division: number | null } | null;
}

export interface OpggSolo {
  updated: number | null;
  season: string | null;
  league: OpggLeague | null;
  champs: OpggSeasonChamp[];
  championGames: number;
  games: OpggGame[];
}

interface RawParticipant {
  champion_id: number;
  team_key: string;
  position?: string | null;
  summoner?: { puuid?: string; summoner_id?: string; game_name?: string; tagline?: string };
  tier_diff?: { lp_change?: number | null; after?: { tier?: string; division?: number | null; lp?: number | null } | null } | null;
  stats?: {
    kill?: number;
    death?: number;
    assist?: number;
    total_damage_dealt_to_champions?: number;
    total_damage_taken?: number;
    gold_earned?: number;
    vision_score?: number;
    result?: string;
    op_score?: number | null;
    op_score_rank?: number | null;
    is_opscore_max_in_team?: boolean;
    lane_score?: number | null;
    keyword?: string | null;
    op_score_timeline_analysis?: { left?: string; right?: string; last?: string } | null;
  };
}
interface RawGame {
  id: string;
  created_at: string;
  game_length_second: number;
  is_remake?: boolean;
  queue_id?: number;
  average_tier_info?: { tier?: string; division?: number | null } | null;
  participants?: RawParticipant[];
}

export const OPGG_GAME_PAGES = 2;
export const OPGG_SQUAD_PAGES = 10;
const soloCache = new Map<string, { at: number; promise: Promise<OpggSolo | null> }>();
const squadCache = new Map<string, { at: number; promise: Promise<OpggSquad | null> }>();

export interface OpggSquadGame {
  id: string;
  at: number;
  win: boolean;
  remake: boolean;
  queueId: number;
  champ: number;
  k: number;
  d: number;
  a: number;
  mates: Array<{ puuid: string; champ: number; name: string; tag: string }>;
  origin: 'opgg';
}

export type SquadEnd = 'all' | 'limit' | 'cut';

export interface OpggSquad {
  updated: number | null;
  games: OpggSquadGame[];
  end: SquadEnd;
  pages: number;
}

export interface SquadLoad {
  puuid: string;
  found: boolean;
  page: number;
  pages: number;
  games: number;
}

export const squadLoad = signal<SquadLoad | null>(null);

export function readSquadGame(g: RawGame, puuid: string, summonerId: string): OpggSquadGame | null {
  const all = g.participants ?? [];
  const me = all.find((p) => p.summoner?.puuid === puuid) ?? all.find((p) => p.summoner?.summoner_id === summonerId);
  if (!me?.stats) return null;
  return {
    id: g.id,
    at: Date.parse(g.created_at),
    win: me.stats.result === 'WIN',
    remake: !!g.is_remake,
    queueId: g.queue_id ?? 0,
    champ: me.champion_id,
    k: me.stats.kill ?? 0,
    d: me.stats.death ?? 0,
    a: me.stats.assist ?? 0,
    mates: all
      .filter((p) => p !== me && p.team_key === me.team_key && p.summoner?.puuid)
      .map((p) => ({ puuid: p.summoner!.puuid!, champ: p.champion_id, name: p.summoner?.game_name ?? '', tag: p.summoner?.tagline ?? '' })),
    origin: 'opgg',
  };
}

async function loadSquad(puuid: string, pages: number): Promise<OpggSquad | null> {
  squadLoad.value = { puuid, found: false, page: 0, pages, games: 0 };
  const account = await opggAccount(puuid);
  if (!account) return null;
  const base = `${SUMMONER}/${account.region}/summoners/${encodeURIComponent(account.id)}`;
  const games: OpggSquadGame[] = [];
  let endedAt: string | null = null;
  let end: SquadEnd = 'limit';
  let read = 0;
  squadLoad.value = { puuid, found: true, page: 0, pages, games: 0 };
  for (let page = 0; page < pages; page++) {
    const r: { data?: RawGame[]; meta?: { last_game_created_at?: string } } | null = await getJson(
      `${base}/games?limit=20&game_type=total&hl=en_US${endedAt ? `&ended_at=${encodeURIComponent(endedAt)}` : ''}`,
    );
    if (!r) {
      end = 'cut';
      break;
    }
    read = page + 1;
    const list = r.data ?? [];
    for (const g of list) {
      const one = readSquadGame(g, puuid, account.id);
      if (one && !games.some((x) => x.id === one.id)) games.push(one);
    }
    squadLoad.value = { puuid, found: true, page: read, pages, games: games.length };
    endedAt = r.meta?.last_game_created_at ?? null;
    if (list.length < 20 || !endedAt) {
      end = 'all';
      break;
    }
  }
  const updated = account.summary.updated_at ? Date.parse(account.summary.updated_at) : null;
  return games.length ? { updated, games: games.sort((a, b) => b.at - a.at), end, pages: read } : null;
}

export function opggSquad(puuid: string, pages = OPGG_SQUAD_PAGES): Promise<OpggSquad | null> {
  const hit = squadCache.get(puuid);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.promise;
  const promise = loadSquad(puuid, pages).catch(() => null);
  squadCache.set(puuid, { at: Date.now(), promise });
  return promise;
}

const share = (mine: number | undefined, total: number) => (typeof mine === 'number' && total > 0 ? mine / total : null);

export function readGame(g: RawGame, puuid: string, summonerId: string): OpggGame | null {
  const all = g.participants ?? [];
  const me = all.find((p) => p.summoner?.puuid === puuid) ?? all.find((p) => p.summoner?.summoner_id === summonerId);
  if (!me?.stats || g.is_remake) return null;
  const team = all.filter((p) => p.team_key === me.team_key);
  const total = (key: 'kill' | 'death' | 'total_damage_dealt_to_champions' | 'total_damage_taken' | 'gold_earned' | 'vision_score') => team.reduce((t, p) => t + (p.stats?.[key] ?? 0), 0);
  const s = me.stats;
  const convOf = (p: RawParticipant) => {
    const taken = p.stats?.total_damage_taken ?? 0;
    return taken > 0 ? (p.stats?.total_damage_dealt_to_champions ?? 0) / taken : null;
  };
  const conv = convOf(me);
  const convs = all.map(convOf).filter((v): v is number => v !== null);
  const tier = g.average_tier_info?.tier;
  return {
    id: g.id,
    created: Date.parse(g.created_at),
    minutes: Math.max(1, g.game_length_second / 60),
    win: s.result === 'WIN',
    champ: me.champion_id,
    position: me.position ?? null,
    kp: share((s.kill ?? 0) + (s.assist ?? 0), total('kill')),
    dmgShare: share(s.total_damage_dealt_to_champions, total('total_damage_dealt_to_champions')),
    goldShare: share(s.gold_earned, total('gold_earned')),
    visionShare: share(s.vision_score, total('vision_score')),
    takenShare: share(s.total_damage_taken, total('total_damage_taken')),
    deathShare: share(s.death, total('death')),
    conv,
    convRank: conv === null ? null : 1 + convs.filter((v) => v > conv).length,
    lobbyConv: convs.length ? convs.reduce((t, v) => t + v, 0) / convs.length : null,
    opScore: s.op_score ?? null,
    opRank: s.op_score_rank ?? null,
    best: !!s.is_opscore_max_in_team,
    laneScore: s.lane_score ?? null,
    keyword: s.keyword ?? null,
    early: s.op_score_timeline_analysis?.left ?? null,
    late: s.op_score_timeline_analysis?.right ?? null,
    lpChange: typeof me.tier_diff?.lp_change === 'number' ? me.tier_diff.lp_change : null,
    after: me.tier_diff?.after?.tier && typeof me.tier_diff.after.lp === 'number' ? { tier: me.tier_diff.after.tier, division: me.tier_diff.after.division ?? null, lp: me.tier_diff.after.lp } : null,
    avgTier: tier ? { tier, division: g.average_tier_info?.division ?? null } : null,
  };
}

async function loadSolo(puuid: string): Promise<OpggSolo | null> {
  const account = await opggAccount(puuid);
  if (!account) return null;
  const { region, id, summary: s, names } = account;
  const base = `${SUMMONER}/${region}/summoners/${encodeURIComponent(id)}`;
  const seasonId = s.most_champions?.season_id;
  const champsReq =
    seasonId !== undefined
      ? getJson<{ data?: { play?: number; champion_stats?: Array<{ id: number; play: number; win: number; kill: number; death: number; assist: number; minion_kill: number; neutral_minion_kill: number; game_length_second: number; damage_dealt_to_champions?: number; op_score?: number }> } }>(
          `${base}/most-champions/rank?game_type=SOLORANKED&season_id=${seasonId}`,
        )
      : Promise.resolve(null);
  const games: OpggGame[] = [];
  let endedAt: string | null = null;
  for (let page = 0; page < OPGG_GAME_PAGES; page++) {
    const r: { data?: RawGame[]; meta?: { last_game_created_at?: string } } | null = await getJson(
      `${base}/games?limit=20&game_type=soloranked&hl=en_US${endedAt ? `&ended_at=${encodeURIComponent(endedAt)}` : ''}`,
    );
    const list = r?.data ?? [];
    for (const g of list) {
      if (g.queue_id !== undefined && g.queue_id !== 420) continue;
      const read = readGame(g, puuid, id);
      if (read && !games.some((x) => x.id === read.id)) games.push(read);
    }
    endedAt = r?.meta?.last_game_created_at ?? null;
    if (list.length < 20 || !endedAt) break;
  }
  const season = await champsReq;
  const l = s.league_stats?.find((x) => x.game_type === 'SOLORANKED');
  const wins = l?.win ?? 0;
  const losses = l?.lose ?? 0;
  return {
    updated: s.updated_at ? Date.parse(s.updated_at) : null,
    season: (seasonId !== undefined ? names.get(seasonId) : undefined) ?? null,
    league: l
      ? { tier: l.tier_info?.tier ?? null, division: l.tier_info?.division ?? null, lp: l.tier_info?.lp ?? null, wins, losses, games: wins + losses, rate: wins + losses ? Math.round((wins / (wins + losses)) * 100) : null, hot: !!l.is_hot_streak }
      : null,
    champs: (season?.data?.champion_stats ?? [])
      .filter((c) => c.play > 0)
      .map((c) => {
        const minutes = Math.max(1, c.game_length_second / 60);
        return {
          id: c.id,
          games: c.play,
          wins: c.win,
          kda: (c.kill + c.assist) / Math.max(1, c.death),
          csMin: (c.minion_kill + c.neutral_minion_kill) / minutes,
          dmgMin: (c.damage_dealt_to_champions ?? 0) / minutes,
          opScore: c.op_score ? c.op_score / c.play : null,
        };
      })
      .sort((a, b) => b.games - a.games || b.wins - a.wins),
    championGames: season?.data?.play ?? 0,
    games: games.sort((a, b) => b.created - a.created),
  };
}

export function opggSolo(puuid: string): Promise<OpggSolo | null> {
  const hit = soloCache.get(puuid);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.promise;
  const promise = loadSolo(puuid).catch(() => null);
  soloCache.set(puuid, { at: Date.now(), promise });
  return promise;
}
