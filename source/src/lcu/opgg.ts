import { getJson } from '../screens/profile/data';

const OPGG_QUEUE: Record<string, string> = { RANKED_SOLO_5x5: 'SOLORANKED', RANKED_FLEX_SR: 'FLEXRANKED' };
const API = 'https://lol-api-summoner.op.gg/api';

export function opggRegion(region: string): string {
  const r = region.toLowerCase();
  const odd: Record<string, string> = { la1: 'lan', la2: 'las', oc1: 'oce', eun1: 'eune', sg2: 'sea', ph2: 'sea', th2: 'sea', tw2: 'tw', vn2: 'vn' };
  return odd[r] ?? r.replace(/\d+$/, '');
}

interface Counts {
  tier?: string;
  wins?: number;
  losses?: number;
}

export const hidesLosses = (q: string, e: Counts | undefined) => q in OPGG_QUEUE && !!e?.tier && (e.wins ?? 0) > 0 && !e.losses;

type OpggLeague = { game_type?: string; win?: number | null; lose?: number | null };

async function lookup(puuid: string): Promise<Record<string, { wins: number; losses: number }> | null> {
  const [who, where] = await Promise.all([
    getJson<{ gameName?: string; tagLine?: string }>(`/lol-summoner/v2/summoners/puuid/${encodeURIComponent(puuid)}`),
    getJson<{ region?: string }>('/riotclient/region-locale'),
  ]);
  if (!who?.gameName || !who.tagLine || !where?.region) return null;
  const region = opggRegion(where.region);
  const found = await getJson<{ data?: Array<{ summoner_id?: string; game_name?: string; tagline?: string }> }>(
    `${API}/v3/${region}/summoners?riot_id=${encodeURIComponent(`${who.gameName}#${who.tagLine}`)}`,
  );
  const same = (a: string | undefined, b: string) => (a ?? '').toLowerCase() === b.toLowerCase();
  const hit = found?.data?.find((d) => same(d.game_name, who.gameName!) && same(d.tagline, who.tagLine!));
  if (!hit?.summoner_id) return null;
  const summary = await getJson<{ data?: { summoner?: { league_stats?: OpggLeague[] } } }>(`${API}/${region}/summoners/${encodeURIComponent(hit.summoner_id)}/summary`);
  const out: Record<string, { wins: number; losses: number }> = {};
  for (const [q, type] of Object.entries(OPGG_QUEUE)) {
    const l = summary?.data?.summoner?.league_stats?.find((x) => x.game_type === type);
    if (typeof l?.win === 'number' && typeof l.lose === 'number') out[q] = { wins: l.win, losses: l.lose };
  }
  return out;
}

const cache = new Map<string, ReturnType<typeof lookup>>();

export async function withLosses<E extends Counts>(puuid: string, map: Record<string, E> | null | undefined): Promise<Record<string, E> | null> {
  if (!map) return null;
  if (!Object.entries(map).some(([q, e]) => hidesLosses(q, e))) return map;
  let p = cache.get(puuid);
  if (!p) cache.set(puuid, (p = lookup(puuid).catch(() => null)));
  const opgg = await p;
  if (!opgg) return map;
  const out = { ...map };
  for (const [q, e] of Object.entries(map)) if (hidesLosses(q, e) && opgg[q]) out[q] = { ...e, ...opgg[q] };
  return out;
}

export const resetOpgg = () => cache.clear();
