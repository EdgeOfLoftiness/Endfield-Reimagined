import { getJson } from '../profile/data';
import { roleOf, type Role } from '../../ui/RoleIcon';

export interface Recent {
  kda: number | null;
  lane: Role | null;
  games: number;
}
interface Game {
  participants?: Array<{ stats?: { kills?: number; deaths?: number; assists?: number }; timeline?: { lane?: string; role?: string } }>;
}

export function summarize(games: Game[]): Recent {
  let k = 0;
  let d = 0;
  let a = 0;
  const lanes = new Map<Role, number>();
  let n = 0;
  for (const g of games) {
    const p = g.participants?.[0];
    if (!p?.stats) continue;
    n++;
    k += p.stats.kills ?? 0;
    d += p.stats.deaths ?? 0;
    a += p.stats.assists ?? 0;
    const role = roleOf(p.timeline?.lane === 'BOTTOM' && /SUPPORT/.test(p.timeline.role ?? '') ? 'UTILITY' : p.timeline?.lane);
    if (role !== 'UNSELECTED') lanes.set(role, (lanes.get(role) ?? 0) + 1);
  }
  const lane = [...lanes].sort((x, y) => y[1] - x[1])[0]?.[0] ?? null;
  return { kda: n ? (k + a) / Math.max(1, d) : null, lane, games: n };
}

const recent = new Map<string, Promise<Recent | null>>();
export const clearRecentCache = () => recent.clear();
export function recentOf(puuid: string): Promise<Recent | null> {
  let p = recent.get(puuid);
  if (!p) {
    p = getJson<{ games?: { games?: Game[] } }>(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=0&endIndex=20`).then((r) => (r?.games?.games ? summarize(r.games.games) : null));
    recent.set(puuid, p);
  }
  return p;
}
