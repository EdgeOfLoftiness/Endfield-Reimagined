import { locale, t, type TextKey } from '../../i18n';

export const getJson = async <T,>(url: string): Promise<T | null> => {
  try {
    const r = await fetch(url);
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
};

export interface Participant {
  participantId: number;
  teamId: number;
  championId: number;
  spell1Id?: number;
  spell2Id?: number;
  stats: Record<string, number | boolean | undefined>;
  timeline?: { lane?: string; role?: string };
}
export interface Identity {
  participantId: number;
  player: { gameName?: string; tagLine?: string; summonerName?: string; puuid?: string; summonerId?: number; profileIcon?: number };
}
export interface Game {
  gameId: number;
  platformId?: string;
  queueId: number;
  gameType?: string;
  gameVersion?: string;
  gameDuration: number;
  gameCreation: number;
  mapId?: number;
  gameMode?: string;
  participants: Participant[];
  teams?: TeamStats[];
  participantIdentities: Identity[];
}
export interface TeamStats {
  teamId: number;
  win?: string;
  towerKills?: number;
  inhibitorKills?: number;
  dragonKills?: number;
  baronKills?: number;
  riftHeraldKills?: number;
  hordeKills?: number;
  firstBlood?: boolean;
  firstTower?: boolean;
  firstDargon?: boolean;
  firstDragon?: boolean;
  firstBaron?: boolean;
  firstInhibitor?: boolean;
}
export interface ParticipantFrame {
  participantId: number;
  totalGold: number;
  currentGold?: number;
  xp?: number;
  level?: number;
  minionsKilled?: number;
  jungleMinionsKilled?: number;
  position?: { x: number; y: number };
}
export interface TimelineEvent {
  type: string;
  timestamp: number;
  killerId?: number;
  killerTeamId?: number;
  victimId?: number;
  assistingParticipantIds?: number[];
  position?: { x: number; y: number };
  teamId?: number;
  monsterType?: string;
  monsterSubType?: string;
  buildingType?: string;
  towerType?: string;
  laneType?: string;
}
export interface Timeline {
  frames: Array<{ timestamp: number; participantFrames: Record<string, ParticipantFrame>; events?: TimelineEvent[] }>;
}

export const num = (p: Participant | undefined, key: string) => Number(p?.stats?.[key] ?? 0);
export const kda = (p: Participant) => `${num(p, 'kills')}/${num(p, 'deaths')}/${num(p, 'assists')}`;
export const playerName = (g: Game, participantId: number) => {
  const p = g.participantIdentities.find((i) => i.participantId === participantId)?.player;
  return p?.gameName || p?.summonerName || '—';
};
export const mine = (g: Game, puuid: string) => {
  const id = g.participantIdentities.find((i) => i.player.puuid === puuid)?.participantId ?? g.participants[0]?.participantId;
  return g.participants.find((p) => p.participantId === id) ?? g.participants[0];
};

export type QueueFilter = 'all' | 'ranked' | 'normal' | 'aram';
const GROUPS: Record<Exclude<QueueFilter, 'all'>, number[]> = { ranked: [420, 440], normal: [400, 430, 480, 490], aram: [450, 2400] };
export const inFilter = (queueId: number, f: QueueFilter) => f === 'all' || GROUPS[f].includes(queueId);

const LANES: Record<string, TextKey> = { TOP: 'posTOP', JUNGLE: 'posJUNGLE', MIDDLE: 'posMIDDLE', MID: 'posMIDDLE', BOTTOM: 'posBOTTOM' };
export function laneOf(g: Game, p: Participant | undefined): TextKey | null {
  if (g.mapId !== 11) return null;
  const lane = LANES[p?.timeline?.lane ?? ''];
  if (lane === 'posBOTTOM' && p?.timeline?.role?.includes('SUPPORT')) return 'posUTILITY';
  return lane ?? null;
}

export const kdaRatio = (p: Participant | undefined) => (num(p, 'kills') + num(p, 'assists')) / Math.max(1, num(p, 'deaths'));

export function byDay<G extends { gameCreation: number }>(games: G[], now = Date.now()): Array<{ label: string; games: G[] }> {
  const out = new Map<string, { label: string; games: G[] }>();
  for (const g of games) {
    const key = new Date(g.gameCreation).toDateString();
    let d = out.get(key);
    if (!d) out.set(key, (d = { label: relativeDay(g.gameCreation, now), games: [] }));
    d.games.push(g);
  }
  return [...out.values()];
}

export const ordinal = (n: number) => `#${n}`;

export function relativeDay(ts: number, now = Date.now()): string {
  const day = (x: number) => new Date(x).toDateString();
  if (day(ts) === day(now)) return t('today');
  if (day(ts) === day(now - 86400000)) return t('yesterday');
  return new Date(ts).toLocaleDateString(locale(), { day: '2-digit', month: 'short' });
}

export function niceStep(max: number, count = 4): number {
  const raw = Math.max(1, max) / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 5, 10].find((m) => m * pow >= raw) ?? 10) * pow;
}

export interface Perk {
  name: string;
  icon: string;
}
let perkMap: Promise<Map<number, Perk>> | null = null;
export const perks = () =>
  (perkMap ??= Promise.all([
    getJson<Array<{ id: number; name?: string; iconPath?: string }>>('/lol-game-data/assets/v1/perks.json'),
    getJson<{ styles?: Array<{ id: number; name?: string; iconPath?: string }> }>('/lol-game-data/assets/v1/perkstyles.json'),
  ]).then(([list, styles]) => {
    const map = new Map<number, Perk>();
    for (const p of [...(Array.isArray(list) ? list : []), ...(styles?.styles ?? [])]) if (p.iconPath) map.set(p.id, { name: p.name ?? '', icon: p.iconPath });
    return map;
  }));

const TIERS: Record<string, TextKey> = {
  IRON: 'tierIron', BRONZE: 'tierBronze', SILVER: 'tierSilver', GOLD: 'tierGold', PLATINUM: 'tierPlatinum', EMERALD: 'tierEmerald',
  DIAMOND: 'tierDiamond', MASTER: 'tierMaster', GRANDMASTER: 'tierGrandmaster', CHALLENGER: 'tierChallenger',
};
export function tierLabel(tier: string | undefined, division: string | undefined): string {
  const key = TIERS[tier ?? ''];
  if (!key) return '';
  return ['MASTER', 'GRANDMASTER', 'CHALLENGER'].includes(tier!) || !division || division === 'NA' ? t(key) : `${t(key)} ${division}`;
}
