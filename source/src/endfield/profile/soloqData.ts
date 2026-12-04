import type { TextKey } from '../../i18n';
import { getJson, laneOf, mine, num, type Game } from '../../screens/profile/data';
import type { OpggGame } from '../opgg';

export const SOLO_QUEUE = 420;
export const PAGE_SIZE = 20;
export const MAX_SCANNED = 300;
export const TARGET_SOLO = 100;
const REMAKE_SECONDS = 300;

export interface SoloGame {
  id: number;
  platform: string;
  version: string;
  created: number;
  minutes: number;
  win: boolean;
  champ: number;
  lane: TextKey | null;
  side: number;
  k: number;
  d: number;
  a: number;
  cs: number;
  gold: number;
  dmg: number;
  taken: number;
  vision: number;
  firstBlood: boolean;
  firstTower: boolean;
  dmgPhys: number;
  dmgMagic: number;
  dmgTrue: number;
  takenPhys: number;
  takenMagic: number;
  takenTrue: number;
  mitigated: number;
  heal: number;
  cc: number;
  objDmg: number;
  turretDmg: number;
  wards: number;
  wardKills: number;
  controlWards: number;
  turrets: number;
  perks: Record<string, number>;
}

const perksOf = (stats: Record<string, unknown>) => {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(stats)) if (/^perk\d(Var\d)?$/.test(k) && typeof v === 'number') out[k] = v;
  return out;
};

export function soloGames(games: Game[], puuid: string): SoloGame[] {
  return games
    .filter((g) => g.queueId === SOLO_QUEUE && g.gameDuration >= REMAKE_SECONDS)
    .map((g): SoloGame | null => {
      const p = mine(g, puuid);
      if (!p) return null;
      return {
        id: g.gameId,
        platform: g.platformId ?? '',
        version: g.gameVersion ?? '',
        created: g.gameCreation,
        minutes: Math.max(1, g.gameDuration / 60),
        win: p.stats.win === true,
        champ: p.championId,
        lane: laneOf(g, p),
        side: p.teamId,
        k: num(p, 'kills'),
        d: num(p, 'deaths'),
        a: num(p, 'assists'),
        cs: num(p, 'totalMinionsKilled') + num(p, 'neutralMinionsKilled'),
        gold: num(p, 'goldEarned'),
        dmg: num(p, 'totalDamageDealtToChampions'),
        taken: num(p, 'totalDamageTaken'),
        vision: num(p, 'visionScore'),
        firstBlood: !!(p.stats.firstBloodKill || p.stats.firstBloodAssist),
        firstTower: !!(p.stats.firstTowerKill || p.stats.firstTowerAssist),
        dmgPhys: num(p, 'physicalDamageDealtToChampions'),
        dmgMagic: num(p, 'magicDamageDealtToChampions'),
        dmgTrue: num(p, 'trueDamageDealtToChampions'),
        takenPhys: num(p, 'physicalDamageTaken'),
        takenMagic: num(p, 'magicalDamageTaken'),
        takenTrue: num(p, 'trueDamageTaken'),
        mitigated: num(p, 'damageSelfMitigated'),
        heal: num(p, 'totalHeal'),
        cc: num(p, 'timeCCingOthers'),
        objDmg: num(p, 'damageDealtToObjectives'),
        turretDmg: num(p, 'damageDealtToTurrets'),
        wards: num(p, 'wardsPlaced'),
        wardKills: num(p, 'wardsKilled'),
        controlWards: num(p, 'visionWardsBoughtInGame'),
        turrets: num(p, 'turretKills'),
        perks: perksOf(p.stats as Record<string, unknown>),
      };
    })
    .filter((g): g is SoloGame => g !== null)
    .sort((a, b) => b.created - a.created);
}

export async function loadSoloGames(puuid: string, onPage?: (games: SoloGame[]) => void): Promise<SoloGame[]> {
  const seen = new Set<number>();
  const all: Game[] = [];
  let begin = 0;
  while (all.length < MAX_SCANNED) {
    const r = await getJson<{ games?: { games?: Game[] } }>(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=${begin}&endIndex=${begin + PAGE_SIZE}`);
    const list = r?.games?.games ?? [];
    const fresh = list.filter((g) => !seen.has(g.gameId));
    if (!fresh.length) break;
    for (const g of fresh) {
      seen.add(g.gameId);
      all.push(g);
    }
    const solo = soloGames(all, puuid);
    if (solo.length >= TARGET_SOLO) break;
    onPage?.(solo);
    begin += list.length;
  }
  return soloGames(all, puuid).slice(0, TARGET_SOLO);
}

const sum = (games: SoloGame[], f: (g: SoloGame) => number) => games.reduce((t, g) => t + f(g), 0);
export const kdaOf = (games: SoloGame[]) => (sum(games, (g) => g.k) + sum(games, (g) => g.a)) / Math.max(1, sum(games, (g) => g.d));
const perMin = (games: SoloGame[], f: (g: SoloGame) => number) => sum(games, f) / Math.max(1, sum(games, (g) => g.minutes));

export interface Averages {
  k: number;
  d: number;
  a: number;
  kda: number;
  csMin: number;
  goldMin: number;
  dmgMin: number;
  takenMin: number;
  visionMin: number;
  dmgPerGold: number;
  conv: number;
  minutes: number;
}

export function averages(games: SoloGame[]): Averages | null {
  if (!games.length) return null;
  const n = games.length;
  return {
    k: sum(games, (g) => g.k) / n,
    d: sum(games, (g) => g.d) / n,
    a: sum(games, (g) => g.a) / n,
    kda: kdaOf(games),
    csMin: perMin(games, (g) => g.cs),
    goldMin: perMin(games, (g) => g.gold),
    dmgMin: perMin(games, (g) => g.dmg),
    takenMin: perMin(games, (g) => g.taken),
    visionMin: perMin(games, (g) => g.vision),
    dmgPerGold: sum(games, (g) => g.dmg) / Math.max(1, sum(games, (g) => g.gold)),
    conv: sum(games, (g) => g.dmg) / Math.max(1, sum(games, (g) => g.taken)),
    minutes: sum(games, (g) => g.minutes) / n,
  };
}

export interface Mix {
  phys: number;
  magic: number;
  true: number;
}

export interface DamageProfile {
  conv: number;
  perLife: number;
  dealtMin: number;
  takenMin: number;
  mitigatedMin: number;
  healMin: number;
  dealt: Mix | null;
  taken: Mix | null;
}

const mixOf = (games: SoloGame[], phys: (g: SoloGame) => number, magic: (g: SoloGame) => number, tru: (g: SoloGame) => number): Mix | null => {
  const p = sum(games, phys);
  const m = sum(games, magic);
  const t = sum(games, tru);
  const all = p + m + t;
  return all > 0 ? { phys: p / all, magic: m / all, true: t / all } : null;
};

export function damageProfile(games: SoloGame[]): DamageProfile | null {
  if (!games.length || !sum(games, (g) => g.dmg) || !sum(games, (g) => g.taken)) return null;
  return {
    conv: sum(games, (g) => g.dmg) / sum(games, (g) => g.taken),
    perLife: sum(games, (g) => g.dmg) / sum(games, (g) => g.d + 1),
    dealtMin: perMin(games, (g) => g.dmg),
    takenMin: perMin(games, (g) => g.taken),
    mitigatedMin: perMin(games, (g) => g.mitigated),
    healMin: perMin(games, (g) => g.heal),
    dealt: mixOf(games, (g) => g.dmgPhys, (g) => g.dmgMagic, (g) => g.dmgTrue),
    taken: mixOf(games, (g) => g.takenPhys, (g) => g.takenMagic, (g) => g.takenTrue),
  };
}

export interface Utility {
  ccPerGame: number;
  objMin: number;
  turretMin: number;
  wardsMin: number;
  wardKillsMin: number;
  controlPerGame: number;
  turretsPerGame: number;
}

export function utility(games: SoloGame[]): Utility | null {
  if (!games.length) return null;
  const n = games.length;
  return {
    ccPerGame: sum(games, (g) => g.cc) / n,
    objMin: perMin(games, (g) => g.objDmg),
    turretMin: perMin(games, (g) => g.turretDmg),
    wardsMin: perMin(games, (g) => g.wards),
    wardKillsMin: perMin(games, (g) => g.wardKills),
    controlPerGame: sum(games, (g) => g.controlWards) / n,
    turretsPerGame: sum(games, (g) => g.turrets) / n,
  };
}

export function streakOf(games: SoloGame[]): { win: boolean; n: number } | null {
  const first = games[0];
  if (!first) return null;
  let n = 0;
  while (n < games.length && games[n]!.win === first.win) n++;
  return { win: first.win, n };
}

export interface Split {
  key: string;
  games: number;
  wins: number;
}

const split = (key: string, games: SoloGame[]): Split => ({ key, games: games.length, wins: games.filter((g) => g.win).length });

export interface RoleRow extends Split {
  lane: TextKey;
  kda: number;
}

export function byRole(games: SoloGame[]): RoleRow[] {
  const lanes = new Map<TextKey, SoloGame[]>();
  for (const g of games) if (g.lane) lanes.set(g.lane, [...(lanes.get(g.lane) ?? []), g]);
  return [...lanes]
    .map(([lane, list]) => ({ ...split(lane, list), lane, kda: kdaOf(list) }))
    .sort((a, b) => b.games - a.games || b.wins - a.wins);
}

export interface ChampionRow extends Split {
  id: number;
  kda: number;
  csMin: number;
}

export function byChampion(games: SoloGame[], limit = 5): ChampionRow[] {
  const champs = new Map<number, SoloGame[]>();
  for (const g of games) champs.set(g.champ, [...(champs.get(g.champ) ?? []), g]);
  return [...champs]
    .map(([id, list]) => ({ ...split(String(id), list), id, kda: kdaOf(list), csMin: perMin(list, (g) => g.cs) }))
    .sort((a, b) => b.games - a.games || b.wins - a.wins)
    .slice(0, limit);
}

export function conditions(games: SoloGame[]): Array<Split & { label: string }> {
  const rows: Array<[string, string, SoloGame[]]> = [
    ['blue', 'BLUE SIDE', games.filter((g) => g.side === 100)],
    ['red', 'RED SIDE', games.filter((g) => g.side === 200)],
    ['short', 'UNDER 25 MIN', games.filter((g) => g.minutes < 25)],
    ['mid', '25–35 MIN', games.filter((g) => g.minutes >= 25 && g.minutes < 35)],
    ['long', 'OVER 35 MIN', games.filter((g) => g.minutes >= 35)],
    ['fb', 'IN FIRST BLOOD', games.filter((g) => g.firstBlood)],
    ['ft', 'IN FIRST TOWER', games.filter((g) => g.firstTower)],
  ];
  return rows.map(([key, label, list]) => ({ ...split(key, list), label })).filter((r) => r.games > 0);
}

export interface Contrast {
  label: string;
  win: number;
  loss: number;
  lowerIsBetter?: boolean;
  digits: number;
}

export function winsVsLosses(games: SoloGame[]): Contrast[] {
  const wins = averages(games.filter((g) => g.win));
  const losses = averages(games.filter((g) => !g.win));
  if (!wins || !losses) return [];
  return [
    { label: 'KDA', win: wins.kda, loss: losses.kda, digits: 2 },
    { label: 'DMG ÷ TAKEN', win: wins.conv, loss: losses.conv, digits: 2 },
    { label: 'DEATHS', win: wins.d, loss: losses.d, lowerIsBetter: true, digits: 1 },
    { label: 'CS / MIN', win: wins.csMin, loss: losses.csMin, digits: 1 },
    { label: 'GOLD / MIN', win: wins.goldMin, loss: losses.goldMin, digits: 0 },
    { label: 'DMG / MIN', win: wins.dmgMin, loss: losses.dmgMin, digits: 0 },
    { label: 'VISION / MIN', win: wins.visionMin, loss: losses.visionMin, digits: 2 },
  ];
}

const mean = (values: Array<number | null>) => {
  const list = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  return list.length ? list.reduce((t, v) => t + v, 0) / list.length : null;
};

export interface LpTrend {
  games: number;
  net: number;
  gain: number | null;
  loss: number | null;
  changes: number[];
}

export function lpTrend(games: OpggGame[]): LpTrend | null {
  const ranked = games.filter((g) => g.lpChange !== null);
  if (!ranked.length) return null;
  const changes = ranked.map((g) => g.lpChange!).reverse();
  return {
    games: ranked.length,
    net: changes.reduce((t, v) => t + v, 0),
    gain: mean(ranked.filter((g) => g.win).map((g) => g.lpChange)),
    loss: mean(ranked.filter((g) => !g.win).map((g) => g.lpChange)),
    changes,
  };
}

export interface Performance {
  games: number;
  opScore: number | null;
  opRank: number | null;
  mvp: number;
  ace: number;
  kp: number | null;
  dmgShare: number | null;
  goldShare: number | null;
  visionShare: number | null;
  takenShare: number | null;
  deathShare: number | null;
  convRank: number | null;
  lobbyConv: number | null;
  laneScore: number | null;
  strongEarly: number | null;
  strongLate: number | null;
  keywords: Array<[string, number]>;
  lobby: { tier: string; division: number | null } | null;
}

export function performance(games: OpggGame[]): Performance | null {
  if (!games.length) return null;
  const rated = games.filter((g) => g.early || g.late);
  const words = new Map<string, number>();
  for (const g of games) if (g.keyword) words.set(g.keyword, (words.get(g.keyword) ?? 0) + 1);
  const lobbies = new Map<string, { tier: string; division: number | null; n: number }>();
  for (const g of games) {
    if (!g.avgTier) continue;
    const key = `${g.avgTier.tier}:${g.avgTier.division ?? ''}`;
    const hit = lobbies.get(key) ?? { ...g.avgTier, n: 0 };
    hit.n++;
    lobbies.set(key, hit);
  }
  const lobby = [...lobbies.values()].sort((a, b) => b.n - a.n)[0];
  return {
    games: games.length,
    opScore: mean(games.map((g) => g.opScore)),
    opRank: mean(games.map((g) => g.opRank)),
    mvp: games.filter((g) => g.best && g.win).length,
    ace: games.filter((g) => g.best && !g.win).length,
    kp: mean(games.map((g) => g.kp)),
    dmgShare: mean(games.map((g) => g.dmgShare)),
    goldShare: mean(games.map((g) => g.goldShare)),
    visionShare: mean(games.map((g) => g.visionShare)),
    takenShare: mean(games.map((g) => g.takenShare)),
    deathShare: mean(games.map((g) => g.deathShare)),
    convRank: mean(games.map((g) => g.convRank)),
    lobbyConv: mean(games.map((g) => g.lobbyConv)),
    laneScore: mean(games.map((g) => g.laneScore)),
    strongEarly: rated.length ? rated.filter((g) => g.early === 'UP').length / rated.length : null,
    strongLate: rated.length ? rated.filter((g) => g.late === 'UP').length / rated.length : null,
    keywords: [...words].sort((a, b) => b[1] - a[1]).slice(0, 3),
    lobby: lobby ? { tier: lobby.tier, division: lobby.division } : null,
  };
}

const LADDER = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND'];
const APEX = ['MASTER', 'GRANDMASTER', 'CHALLENGER'];
const ROMAN = ['', 'I', 'II', 'III', 'IV'];
export const APEX_BASE = LADDER.length * 400;

export function ladder(t: { tier: string | null; division: number | null; lp: number | null }): number | null {
  if (!t.tier) return null;
  const i = LADDER.indexOf(t.tier);
  if (i >= 0) return i * 400 + (4 - Math.min(4, Math.max(1, t.division ?? 4))) * 100 + Math.min(100, Math.max(0, t.lp ?? 0));
  return APEX.includes(t.tier) ? APEX_BASE + Math.max(0, t.lp ?? 0) : null;
}

export function ladderLabel(v: number): string {
  if (v >= APEX_BASE) return v === APEX_BASE ? 'MASTER' : `+${v - APEX_BASE} LP`;
  const tier = LADDER[Math.floor(v / 400)]!;
  return `${tier} ${ROMAN[4 - Math.floor((v % 400) / 100)]}`;
}

export interface LadderPoint {
  v: number;
  win?: boolean;
  label: string;
  name?: string;
}

const pointLabel = (t: { tier: string; division: number | null; lp: number | null }) =>
  `${t.tier}${APEX.includes(t.tier) || !t.division ? '' : ` ${ROMAN[t.division]}`}${t.lp === null ? '' : ` · ${t.lp} LP`}`;

export function lpSeries(games: OpggGame[]): LadderPoint[] {
  return games
    .filter((g) => g.after)
    .slice()
    .reverse()
    .flatMap((g): LadderPoint[] => {
      const v = ladder(g.after!);
      return v === null ? [] : [{ v, win: g.win, label: pointLabel(g.after!) }];
    });
}

export function seasonSeries(seasons: Array<{ label: string; tier: string | null; division: number | null; lp: number | null }>): LadderPoint[] {
  return seasons
    .slice()
    .reverse()
    .flatMap((s): LadderPoint[] => {
      const v = ladder(s);
      if (v === null || !s.tier) return [];
      return [{ v, name: s.label, label: `${s.label} · ${pointLabel({ tier: s.tier, division: s.division, lp: s.lp })}` }];
    });
}
