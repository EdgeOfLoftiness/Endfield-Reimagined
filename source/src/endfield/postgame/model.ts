const EOG: Record<string, string> = {
  kills: 'CHAMPIONS_KILLED',
  deaths: 'NUM_DEATHS',
  assists: 'ASSISTS',
  totalMinionsKilled: 'MINIONS_KILLED',
  neutralMinionsKilled: 'NEUTRAL_MINIONS_KILLED',
  goldEarned: 'GOLD_EARNED',
  goldSpent: 'GOLD_SPENT',
  champLevel: 'LEVEL',
  totalDamageDealtToChampions: 'TOTAL_DAMAGE_DEALT_TO_CHAMPIONS',
  physicalDamageDealtToChampions: 'PHYSICAL_DAMAGE_DEALT_TO_CHAMPIONS',
  magicDamageDealtToChampions: 'MAGIC_DAMAGE_DEALT_TO_CHAMPIONS',
  trueDamageDealtToChampions: 'TRUE_DAMAGE_DEALT_TO_CHAMPIONS',
  totalDamageTaken: 'TOTAL_DAMAGE_TAKEN',
  totalDamageTakenFromChampions: 'TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS',
  physicalDamageTaken: 'PHYSICAL_DAMAGE_TAKEN',
  magicalDamageTaken: 'MAGIC_DAMAGE_TAKEN',
  trueDamageTaken: 'TRUE_DAMAGE_TAKEN',
  damageSelfMitigated: 'TOTAL_DAMAGE_SELF_MITIGATED',
  totalHeal: 'TOTAL_HEAL',
  timeCCingOthers: 'TIME_CCING_OTHERS',
  visionScore: 'VISION_SCORE',
  wardsPlaced: 'WARD_PLACED',
  wardsKilled: 'WARD_KILLED',
  visionWardsBoughtInGame: 'VISION_WARDS_BOUGHT_IN_GAME',
  damageDealtToObjectives: 'TOTAL_DAMAGE_DEALT_TO_OBJECTIVES',
  damageDealtToTurrets: 'TOTAL_DAMAGE_DEALT_TO_TURRETS',
  turretKills: 'TURRETS_KILLED',
  largestKillingSpree: 'LARGEST_KILLING_SPREE',
  largestMultiKill: 'LARGEST_MULTI_KILL',
  longestTimeSpentLiving: 'LONGEST_TIME_SPENT_LIVING',
  totalTimeSpentDead: 'TOTAL_TIME_SPENT_DEAD',
  totalHealsOnTeammates: 'TOTAL_HEAL_ON_TEAMMATES',
  totalDamageShieldedOnTeammates: 'TOTAL_DAMAGE_SHIELDED_ON_TEAMMATES',
};

for (let slot = 0; slot < 6; slot++) {
  EOG[`perk${slot}`] = `PERK${slot}`;
  for (let v = 1; v <= 3; v++) EOG[`perk${slot}Var${v}`] = `PERK${slot}_VAR${v}`;
}

const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'boolean' ? Number(v) : undefined);

export type Position = 'TOP' | 'JUNGLE' | 'MIDDLE' | 'BOTTOM' | 'UTILITY';
const POSITIONS = new Set<string>(['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY']);
const POS_ALIAS: Record<string, string> = { MID: 'MIDDLE', SUPPORT: 'UTILITY', ADC: 'BOTTOM', BOT: 'BOTTOM' };
const validPos = (p: unknown): Position | null => {
  const v = String(p ?? '').toUpperCase();
  const a = POS_ALIAS[v] ?? v;
  return POSITIONS.has(a) ? (a as Position) : null;
};
export const POS_LABEL: Record<Position, string> = { TOP: 'TOP', JUNGLE: 'JUNGLE', MIDDLE: 'MID', BOTTOM: 'BOTTOM', UTILITY: 'SUPPORT' };

export interface Metrics {
  kda: number;
  cs: number;
  dpm?: number;
  tpm?: number;
  tpmChamps?: number;
  gpm?: number;
  cspm: number;
  vspm?: number;
  wpm?: number;
  conv?: number;
  dpg?: number;
  perLife?: number;
  kp?: number;
  killShare?: number;
  dmgShare?: number;
  goldShare?: number;
  takenShare?: number;
  deathShare?: number;
  visionShare?: number;
  cc?: number;
  obj?: number;
}

export interface Player {
  pid?: number;
  team: number;
  sub: number;
  champ: number;
  champName: string;
  name: string;
  puuid: string;
  bot: boolean;
  spells: Array<number | undefined>;
  pos: Position | null;
  lane?: string | null;
  win: boolean;
  st: Record<string, number>;
  squad: number | string;
  m: Metrics;
}

export interface Model {
  gameId?: number;
  duration: number;
  mode: string;
  map: number | null;
  players: Player[];
  source: 'eog' | 'game';
  replay?: boolean;
}

export interface TimelineFrame {
  timestamp?: number;
  participantFrames?: Record<string, { position?: { x: number; y: number }; minionsKilled?: number; jungleMinionsKilled?: number; totalGold?: number; xp?: number }>;
  events?: unknown[];
}
export interface Timeline {
  frames?: TimelineFrame[];
}

interface EogPlayer {
  teamId?: number;
  subteamId?: number;
  championId: number;
  championName?: string;
  riotIdGameName?: string;
  summonerName?: string;
  puuid?: string;
  botPlayer?: boolean;
  spell1Id?: number;
  spell2Id?: number;
  detectedTeamPosition?: string;
  selectedPosition?: string;
  stats?: Record<string, unknown>;
}
export interface Eog {
  gameId?: number;
  gameLength?: number;
  gameMode?: string;
  localPlayer?: { puuid?: string };
  teams?: Array<{ teamId?: number; isWinningTeam?: boolean; players?: EogPlayer[] }>;
}
export interface Game {
  gameId?: number;
  gameDuration?: number;
  gameMode?: string;
  mapId?: number;
  participantIdentities?: Array<{ participantId: number; player?: { gameName?: string; summonerName?: string; puuid?: string } }>;
  participants?: Array<{ participantId: number; teamId: number; championId: number; spell1Id?: number; spell2Id?: number; stats?: Record<string, unknown>; timeline?: { lane?: string } }>;
}

const empty = (): Pick<Player, 'squad' | 'm'> => ({ squad: 0, m: { kda: 0, cs: 0, cspm: 0 } });

export function fromEog(eog: Eog | null | undefined): Model | null {
  if (!eog?.teams?.length) return null;
  const players: Player[] = [];
  for (const t of eog.teams) {
    for (const p of t.players ?? []) {
      const st: Record<string, number> = {};
      for (const [key, up] of Object.entries(EOG)) {
        const v = num(p.stats?.[up]);
        if (v !== undefined) st[key] = v;
      }
      players.push({
        team: p.teamId || t.teamId || 0,
        sub: num(p.subteamId) || num(p.stats?.PLAYER_SUBTEAM) || 0,
        champ: p.championId,
        champName: p.championName || '',
        name: p.riotIdGameName || p.summonerName || '',
        puuid: p.puuid || '',
        bot: !!p.botPlayer,
        spells: [p.spell1Id, p.spell2Id],
        pos: validPos(p.detectedTeamPosition) ?? validPos(p.selectedPosition),
        win: !!t.isWinningTeam,
        st,
        ...empty(),
      });
    }
  }
  return { gameId: eog.gameId, duration: eog.gameLength ?? 0, mode: eog.gameMode ?? '', map: null, players, source: 'eog' };
}

export function fromGame(game: Game | null | undefined): Model | null {
  if (!game?.participants?.length) return null;
  const who = new Map((game.participantIdentities ?? []).map((i) => [i.participantId, i.player ?? {}]));
  const players = game.participants.map((p): Player => {
    const id = who.get(p.participantId) ?? {};
    const st: Record<string, number> = {};
    for (const [k, v] of Object.entries(p.stats ?? {})) {
      const n = num(v);
      if (n !== undefined) st[k] = n;
    }
    return {
      pid: p.participantId,
      team: p.teamId,
      sub: st.playerSubteamId || 0,
      champ: p.championId,
      champName: '',
      name: id.gameName || id.summonerName || '',
      puuid: id.puuid || '',
      bot: false,
      spells: [p.spell1Id, p.spell2Id],
      pos: null,
      lane: p.timeline?.lane ?? null,
      win: p.stats?.win === true,
      st,
      ...empty(),
    };
  });
  return { gameId: game.gameId, duration: game.gameDuration ?? 0, mode: game.gameMode ?? '', map: game.mapId ?? null, players, source: 'game' };
}

export function fromRofl(file: { gameLength: number; players: Array<Record<string, string>> } | null | undefined): Model | null {
  if (!file?.players?.length) return null;
  const teams = [100, 200].map((teamId) => {
    const players = file.players.filter((p) => Number(p.TEAM) === teamId);
    return {
      teamId,
      isWinningTeam: players.some((p) => p.WIN === 'Win'),
      players: players.map((p) => ({
        teamId,
        championId: 0,
        championName: '',
        riotIdGameName: p.RIOT_ID_GAME_NAME ?? '',
        puuid: p.PUUID ?? '',
        detectedTeamPosition: p.TEAM_POSITION ?? '',
        stats: Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Number(v)])),
      })),
    };
  });
  return fromEog({ gameLength: Math.round(file.gameLength / 1000), teams });
}

export function merge(fromG: Model | null, fromE: Model | null): Model | null {
  if (!fromG) return fromE;
  if (!fromE) return fromG;
  const pool = [...fromE.players];
  for (const p of fromG.players) {
    const i = pool.findIndex((e) => (p.puuid && e.puuid === p.puuid) || (e.team === p.team && e.champ === p.champ));
    if (i < 0) continue;
    const e = pool.splice(i, 1)[0]!;
    p.st = { ...e.st, ...p.st };
    p.pos = e.pos;
    p.champName = e.champName;
    p.bot = e.bot;
    if (!p.name) p.name = e.name;
  }
  return { ...fromG, mode: fromG.mode || fromE.mode };
}

function avgSpot(timeline: Timeline | null, pid: number) {
  const pts = (timeline?.frames ?? [])
    .slice(2, 11)
    .map((f) => f.participantFrames?.[String(pid)]?.position)
    .filter((p): p is { x: number; y: number } => !!p && (p.x > 0 || p.y > 0));
  return pts.length ? { x: pts.reduce((t, p) => t + p.x, 0) / pts.length, y: pts.reduce((t, p) => t + p.y, 0) / pts.length } : null;
}

export function assignPositions(model: Model, timeline: Timeline | null): void {
  for (const team of [100, 200]) {
    const mine = model.players.filter((p) => p.team === team);
    const given = mine.map((p) => p.pos);
    if (mine.length === 5 && given.every(Boolean) && new Set(given).size === 5) continue;
    const bottom: Player[] = [];
    for (const p of mine) {
      p.pos = null;
      if (p.spells.includes(11)) {
        p.pos = 'JUNGLE';
        continue;
      }
      const spot = p.pid ? avgSpot(timeline, p.pid) : null;
      const lane = spot ? (spot.y - spot.x > 4000 ? 'TOP' : spot.x - spot.y > 4000 ? 'BOTTOM' : 'MIDDLE') : validPos(p.lane);
      if (lane === 'BOTTOM') bottom.push(p);
      else p.pos = lane;
    }
    bottom
      .sort((a, b) => (b.st.totalMinionsKilled ?? 0) - (a.st.totalMinionsKilled ?? 0))
      .forEach((p, i) => {
        p.pos = i === 0 ? 'BOTTOM' : 'UTILITY';
      });
  }
}

export const S = (p: Player, k: string): number | undefined => p.st[k];
const ratio = (a: number | undefined, b: number | undefined) => (typeof a === 'number' && Number.isFinite(a) && typeof b === 'number' && Number.isFinite(b) && b > 0 ? a / b : undefined);

const squadOf = (p: Player) => (p.sub > 0 ? `s${p.sub}` : p.team);

export function derive(model: Model): void {
  const min = Math.max(1, model.duration / 60);
  const teams = new Map<number | string, { kills: number; deaths: number; gold: number; dmg: number; taken: number; vision: number }>();
  for (const p of model.players) {
    p.squad = squadOf(p);
    const t = teams.get(p.squad) ?? { kills: 0, deaths: 0, gold: 0, dmg: 0, taken: 0, vision: 0 };
    t.kills += S(p, 'kills') ?? 0;
    t.deaths += S(p, 'deaths') ?? 0;
    t.gold += S(p, 'goldEarned') ?? 0;
    t.dmg += S(p, 'totalDamageDealtToChampions') ?? 0;
    t.taken += S(p, 'totalDamageTaken') ?? 0;
    t.vision += S(p, 'visionScore') ?? 0;
    teams.set(p.squad, t);
  }
  for (const p of model.players) {
    const t = teams.get(p.squad)!;
    const k = S(p, 'kills') ?? 0;
    const d = S(p, 'deaths') ?? 0;
    const a = S(p, 'assists') ?? 0;
    const dmg = S(p, 'totalDamageDealtToChampions');
    const taken = S(p, 'totalDamageTaken');
    const gold = S(p, 'goldEarned');
    const cs = (S(p, 'totalMinionsKilled') ?? 0) + (S(p, 'neutralMinionsKilled') ?? 0);
    p.m = {
      kda: (k + a) / Math.max(1, d),
      cs,
      dpm: ratio(dmg, min),
      tpm: ratio(taken, min),
      tpmChamps: ratio(S(p, 'totalDamageTakenFromChampions'), min),
      gpm: ratio(gold, min),
      cspm: cs / min,
      vspm: ratio(S(p, 'visionScore'), min),
      wpm: ratio(S(p, 'wardsPlaced'), min),
      conv: ratio(dmg, taken),
      dpg: ratio(dmg, gold),
      perLife: ratio(dmg, d + 1),
      kp: t.kills ? (k + a) / t.kills : undefined,
      killShare: t.kills ? k / t.kills : undefined,
      dmgShare: ratio(dmg, t.dmg),
      goldShare: ratio(gold, t.gold),
      takenShare: ratio(taken, t.taken),
      deathShare: t.deaths ? d / t.deaths : undefined,
      visionShare: ratio(S(p, 'visionScore'), t.vision),
      cc: S(p, 'timeCCingOthers'),
      obj: S(p, 'damageDealtToObjectives'),
    };
  }
}

const finite = (v: number | null | undefined): v is number => typeof v === 'number' && Number.isFinite(v);

export const rank = (players: Player[], f: (p: Player) => number | null | undefined, me: Player, low = false): number | null => {
  const v = f(me);
  return finite(v) ? 1 + players.filter((p) => finite(f(p)) && (low ? f(p)! < v : f(p)! > v)).length : null;
};

export const lessIsBetterTaken = (pos: Position | null) => pos === 'BOTTOM' || pos === 'MIDDLE';

export const avg = (players: Player[], f: (p: Player) => number | null | undefined): number | undefined => {
  const vs = players.map(f).filter(finite);
  return vs.length ? vs.reduce((t, v) => t + v, 0) / vs.length : undefined;
};

export function csAt(timeline: Timeline | null, p: Player, minute: number): number | undefined {
  const f = timeline?.frames?.[minute]?.participantFrames?.[String(p.pid)];
  return f && p.pid ? (f.minionsKilled ?? 0) + (f.jungleMinionsKilled ?? 0) : undefined;
}
