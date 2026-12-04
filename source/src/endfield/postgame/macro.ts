import type { Model, Player, Timeline } from './model';

export interface Pt {
  x: number;
  y: number;
}

export interface TimelineEvent {
  type: string;
  timestamp: number;
  position?: Pt;
  killerId?: number;
  victimId?: number;
  assistingParticipantIds?: number[];
  teamId?: number;
  killerTeamId?: number;
  buildingType?: string;
  towerType?: string;
  laneType?: string;
  monsterType?: string;
  monsterSubType?: string;
}

export type ObjKind = 'TOWER' | 'INHIBITOR' | 'DRAGON' | 'ELDER' | 'GRUBS' | 'HERALD' | 'BARON' | 'ATAKHAN';

export interface Objective {
  t: number;
  kind: ObjKind;
  team: number;
  by: number[];
  at: Pt | null;
  count: number;
}

export interface Kill {
  t: number;
  at: Pt | null;
  killer: number;
  victim: number;
  assists: number[];
}

export interface Fight {
  start: number;
  end: number;
  at: Pt;
  kills: Kill[];
  deaths: Record<number, number>;
  pids: Set<number>;
  winner: number;
  converted: Objective[];
}

export type Involvement = 'direct' | 'fight' | 'near';

export const MIN = 60_000;
export const PRE15_MS = 15 * MIN;
export const FIGHT_GAP_MS = 20_000;
export const FIGHT_RADIUS = 4200;
export const MIN_FIGHT_DEATHS = 3;
export const CONVERT_MS = 90_000;
export const NEAR = 2600;
export const AROUND = 5000;
export const AROUND_FRAME_MS = 45_000;
export const GRUB_MERGE_MS = 90_000;
export const MAP_SIZE = 14900;
const RIVER = MAP_SIZE - 100;
const RIVER_HALF = 1150;
const LANE_EDGE = 2100;
const MID_HALF = 1250;
const BASE = 3700;

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const real = (p: Pt | null | undefined): p is Pt => !!p && Number.isFinite(p.x) && Number.isFinite(p.y) && (p.x > 0 || p.y > 0);

export type Zone = 'base' | 'lane' | 'river' | 'jungle';

export function sideOf(p: Pt): 100 | 200 | 0 {
  const s = p.x + p.y - RIVER;
  if (Math.abs(s) < RIVER_HALF) return 0;
  return s < 0 ? 100 : 200;
}

export function laneOf(p: Pt): 'TOP' | 'MID' | 'BOT' | null {
  if (p.x < LANE_EDGE || p.y > MAP_SIZE - LANE_EDGE) return 'TOP';
  if (p.y < LANE_EDGE || p.x > MAP_SIZE - LANE_EDGE) return 'BOT';
  if (Math.abs(p.x - p.y) < MID_HALF) return 'MID';
  return null;
}

export function zoneOf(p: Pt): Zone {
  if ((p.x < BASE && p.y < BASE) || (p.x > MAP_SIZE - BASE && p.y > MAP_SIZE - BASE)) return 'base';
  if (laneOf(p)) return 'lane';
  if (sideOf(p) === 0) return 'river';
  return 'jungle';
}

export const enemyOf = (team: number) => (team === 100 ? 200 : 100);

export function eventsOf(timeline: Timeline | null): TimelineEvent[] {
  return (timeline?.frames ?? []).flatMap((f) => (f.events ?? []) as TimelineEvent[]).sort((a, b) => a.timestamp - b.timestamp);
}

const MONSTER: Record<string, ObjKind> = { DRAGON: 'DRAGON', RIFTHERALD: 'HERALD', BARON_NASHOR: 'BARON', HORDE: 'GRUBS', ATAKHAN: 'ATAKHAN' };

export function objectivesOf(events: TimelineEvent[], teamOf: (pid: number) => number | undefined): Objective[] {
  const out: Objective[] = [];
  for (const e of events) {
    const by = [e.killerId ?? 0, ...(e.assistingParticipantIds ?? [])].filter((id) => id > 0);
    if (e.type === 'BUILDING_KILL') {
      const kind: ObjKind | null = e.buildingType === 'TOWER_BUILDING' ? 'TOWER' : e.buildingType === 'INHIBITOR_BUILDING' ? 'INHIBITOR' : null;
      if (!kind || (e.teamId !== 100 && e.teamId !== 200)) continue;
      out.push({ t: e.timestamp, kind, team: enemyOf(e.teamId), by, at: real(e.position) ? e.position : null, count: 1 });
    } else if (e.type === 'ELITE_MONSTER_KILL') {
      const base = MONSTER[e.monsterType ?? ''];
      if (!base) continue;
      const kind: ObjKind = base === 'DRAGON' && e.monsterSubType === 'ELDER_DRAGON' ? 'ELDER' : base;
      const team = e.killerTeamId === 100 || e.killerTeamId === 200 ? e.killerTeamId : teamOf(e.killerId ?? 0);
      if (team !== 100 && team !== 200) continue;
      const merged = kind === 'GRUBS' ? [...out].reverse().find((o) => o.kind === 'GRUBS' && o.team === team && e.timestamp - o.t <= GRUB_MERGE_MS) : undefined;
      if (merged) {
        merged.count++;
        merged.by = [...new Set([...merged.by, ...by])];
        continue;
      }
      out.push({ t: e.timestamp, kind, team, by, at: real(e.position) ? e.position : null, count: 1 });
    }
  }
  return out;
}

export function killsOf(events: TimelineEvent[]): Kill[] {
  return events
    .filter((e) => e.type === 'CHAMPION_KILL' && (e.victimId ?? 0) > 0)
    .map((e) => ({ t: e.timestamp, at: real(e.position) ? e.position : null, killer: e.killerId ?? 0, victim: e.victimId!, assists: e.assistingParticipantIds ?? [] }));
}

const centroid = (pts: Pt[]): Pt => ({ x: pts.reduce((t, p) => t + p.x, 0) / pts.length, y: pts.reduce((t, p) => t + p.y, 0) / pts.length });

export function fightsOf(kills: Kill[], objectives: Objective[], teamOf: (pid: number) => number | undefined): Fight[] {
  const groups: Kill[][] = [];
  let cur: Kill[] = [];
  for (const k of kills) {
    const prev = cur[cur.length - 1];
    const pts = cur.map((c) => c.at).filter(real);
    const near = !k.at || !pts.length || dist(k.at, centroid(pts)) <= FIGHT_RADIUS;
    if (prev && k.t - prev.t <= FIGHT_GAP_MS && near) cur.push(k);
    else {
      if (cur.length) groups.push(cur);
      cur = [k];
    }
  }
  if (cur.length) groups.push(cur);
  return groups
    .filter((g) => g.length >= MIN_FIGHT_DEATHS)
    .map((g) => {
      const deaths: Record<number, number> = { 100: 0, 200: 0 };
      const pids = new Set<number>();
      for (const k of g) {
        const team = teamOf(k.victim);
        if (team) deaths[team] = (deaths[team] ?? 0) + 1;
        for (const id of [k.killer, k.victim, ...k.assists]) if (id > 0) pids.add(id);
      }
      const start = g[0]!.t;
      const end = g[g.length - 1]!.t;
      const pts = g.map((k) => k.at).filter(real);
      const winner = deaths[100]! === deaths[200]! ? 0 : deaths[100]! < deaths[200]! ? 100 : 200;
      return { start, end, at: pts.length ? centroid(pts) : { x: MAP_SIZE / 2, y: MAP_SIZE / 2 }, kills: g, deaths, pids, winner, converted: objectives.filter((o) => o.t >= start && o.t <= end + CONVERT_MS) };
    });
}

export function positionAt(timeline: Timeline | null, pid: number, t: number): Pt | null {
  const frames = timeline?.frames ?? [];
  const at = (i: number) => {
    const p = frames[i]?.participantFrames?.[String(pid)]?.position;
    return real(p) ? p : null;
  };
  const time = (i: number) => frames[i]?.timestamp ?? i * MIN;
  let i = 0;
  while (i + 1 < frames.length && time(i + 1) <= t) i++;
  const a = at(i);
  const b = at(i + 1);
  if (!a) return b;
  if (!b || time(i + 1) === time(i)) return a;
  const f = Math.min(1, Math.max(0, (t - time(i)) / (time(i + 1) - time(i))));
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}

export function involvement(o: Objective, pid: number, kills: Kill[], timeline: Timeline | null, fights: Fight[] = []): Involvement | null {
  if (o.by.includes(pid)) return 'direct';
  if (fights.some((f) => f.pids.has(pid) && f.converted.includes(o))) return 'fight';
  if (!o.at) return null;
  const skirmish = kills.some((k) => k.t >= o.t - MIN && k.t <= o.t + 10_000 && k.at && dist(k.at, o.at!) <= AROUND && [k.killer, k.victim, ...k.assists].includes(pid));
  if (skirmish) return 'near';
  const p = positionAt(timeline, pid, o.t);
  if (p && dist(p, o.at) <= AROUND) return 'near';
  const frames = timeline?.frames ?? [];
  return frames.some((f, i) => {
    const t = f.timestamp ?? i * MIN;
    const at = f.participantFrames?.[String(pid)]?.position;
    return Math.abs(t - o.t) <= AROUND_FRAME_MS && real(at) && dist(at, o.at!) <= AROUND;
  })
    ? 'near'
    : null;
}

export interface Presence {
  samples: number;
  enemyJungle: number;
  enemySide: number;
  awayFromBot: number;
}

export function presenceOf(timeline: Timeline | null, pid: number, team: number, from: number, to: number): Presence {
  const out: Presence = { samples: 0, enemyJungle: 0, enemySide: 0, awayFromBot: 0 };
  const frames = timeline?.frames ?? [];
  const foe = enemyOf(team);
  for (let i = 1; i < frames.length; i++) {
    const t = frames[i]?.timestamp ?? i * MIN;
    if (t < from || t > to) continue;
    const p = frames[i]?.participantFrames?.[String(pid)]?.position;
    if (!real(p)) continue;
    const zone = zoneOf(p);
    if (zone === 'base' && sideOf(p) === team) continue;
    out.samples++;
    if (sideOf(p) === foe) out.enemySide++;
    if (zone === 'jungle' && sideOf(p) === foe) out.enemyJungle++;
    if (laneOf(p) !== 'BOT') out.awayFromBot++;
  }
  return out;
}

export interface PlayerMacro {
  pid: number;
  team: number;
  involved: number;
  teamObjectives: number;
  pre15: Presence;
  late: Presence;
}

export interface Macro {
  objectives: Objective[];
  kills: Kill[];
  fights: Fight[];
  me: Player;
  team: number;
  involved: Map<Objective, Involvement>;
  joined: Fight[];
  players: PlayerMacro[];
  path: Array<{ t: number; at: Pt }>;
  myKills: Kill[];
  myDeaths: Kill[];
  preKills: { kills: number; deaths: number; assists: number; outsideBot: number };
  duration: number;
}

export function macroOf(model: Model, timeline: Timeline | null, me: Player): Macro | null {
  if (!me.pid || !timeline?.frames?.length) return null;
  const events = eventsOf(timeline);
  if (!events.length) return null;
  const teamByPid = new Map(model.players.filter((p) => p.pid).map((p) => [p.pid!, p.team]));
  const teamOf = (pid: number) => teamByPid.get(pid);
  const objectives = objectivesOf(events, teamOf);
  const kills = killsOf(events);
  const fights = fightsOf(kills, objectives, teamOf);
  const pid = me.pid;
  const involved = new Map<Objective, Involvement>();
  for (const o of objectives.filter((x) => x.team === me.team)) {
    const how = involvement(o, pid, kills, timeline, fights);
    if (how) involved.set(o, how);
  }
  const duration = model.duration * 1000;
  const players = model.players
    .filter((p) => p.pid)
    .map((p) => {
      const mine = objectives.filter((o) => o.team === p.team);
      return {
        pid: p.pid!,
        team: p.team,
        involved: mine.filter((o) => involvement(o, p.pid!, kills, timeline, fights)).length,
        teamObjectives: mine.length,
        pre15: presenceOf(timeline, p.pid!, p.team, MIN, PRE15_MS),
        late: presenceOf(timeline, p.pid!, p.team, MIN, duration),
      };
    });
  const path = (timeline.frames ?? [])
    .map((f, i) => ({ t: f.timestamp ?? i * MIN, at: f.participantFrames?.[String(pid)]?.position }))
    .filter((x): x is { t: number; at: Pt } => real(x.at));
  const early = kills.filter((k) => k.t <= PRE15_MS);
  const inEnemyJungle = (k: Kill) => !!k.at && zoneOf(k.at) === 'jungle' && sideOf(k.at) === enemyOf(me.team);
  const outsideBot = (k: Kill) => !!k.at && laneOf(k.at) !== 'BOT';
  return {
    objectives,
    kills,
    fights,
    me,
    team: me.team,
    involved,
    joined: fights.filter((f) => f.pids.has(pid)),
    players,
    path,
    myKills: kills.filter((k) => k.killer === pid),
    myDeaths: kills.filter((k) => k.victim === pid),
    preKills: {
      kills: early.filter((k) => k.killer === pid && inEnemyJungle(k)).length,
      deaths: early.filter((k) => k.victim === pid && inEnemyJungle(k)).length,
      assists: early.filter((k) => k.assists.includes(pid) && inEnemyJungle(k)).length,
      outsideBot: early.filter((k) => (k.killer === pid || k.assists.includes(pid)) && outsideBot(k)).length,
    },
    duration,
  };
}

export const share = (part: number, total: number): number | undefined => (total > 0 ? part / total : undefined);

export function fightResult(f: Fight, team: number): 'WON' | 'LOST' | 'EVEN' {
  return f.winner === 0 ? 'EVEN' : f.winner === team ? 'WON' : 'LOST';
}

export function convertedBy(f: Fight, team: number): Objective[] {
  return f.converted.filter((o) => o.team === team);
}
