import type { TeamBuilderDirect_ChampSelectPlayerSelection, TeamBuilderDirect_ChampSelectSession } from '../../lcu/types';

export type Session = TeamBuilderDirect_ChampSelectSession;
export type Cell = TeamBuilderDirect_ChampSelectPlayerSelection;

export interface Action {
  id: number;
  actorCellId: number;
  championId: number;
  completed: boolean;
  isInProgress: boolean;
  isAllyAction: boolean;
  pickTurn: number;
  type: string;
}

export type SelectPhase = 'ban' | 'pick' | 'waiting' | 'finalization' | 'planning' | 'none';
export interface MyTurn {
  action: Action;
  kind: 'ban' | 'pick' | 'intent';
}

export const flatActions = (session: Session): Action[] => ((session.actions ?? []) as Action[][]).flat();

export function myTurn(session: Session): MyTurn | null {
  if (session.timer?.phase === 'PLANNING') {
    const pick = flatActions(session).find((a) => a.actorCellId === session.localPlayerCellId && !a.completed && a.type === 'pick');
    return pick ? { action: pick, kind: 'intent' } : null;
  }
  const action = flatActions(session).find((a) => a.actorCellId === session.localPlayerCellId && a.isInProgress && !a.completed && (a.type === 'ban' || a.type === 'pick'));
  return action ? { action, kind: action.type as 'ban' | 'pick' } : null;
}

export function pickIntent(session: Session): MyTurn | null {
  const phase = session.timer?.phase;
  if (phase !== 'PLANNING' && phase !== 'BAN_PICK') return null;
  const mine = flatActions(session).filter((a) => a.actorCellId === session.localPlayerCellId);
  const pick = mine.find((a) => a.type === 'pick' && !a.completed);
  if (!pick) return null;
  if (phase === 'BAN_PICK' && mine.some((a) => a.isInProgress && !a.completed && (a.type === 'ban' || a.type === 'pick'))) return null;
  return { action: pick, kind: 'intent' };
}

export function selectPhase(session: Session): SelectPhase {
  switch (session.timer?.phase) {
    case 'FINALIZATION':
      return 'finalization';
    case 'PLANNING':
      return 'planning';
    case 'BAN_PICK': {
      const kind = myTurn(session)?.kind;
      return kind === 'ban' || kind === 'pick' ? kind : 'waiting';
    }
    default:
      return 'none';
  }
}

export function bansByTeam(session: Session): { mine: number[]; theirs: number[] } {
  const mine: number[] = [];
  const theirs: number[] = [];
  const add = (list: number[], id: number) => (id <= 0 ? list.push(0) : !list.includes(id) && list.push(id));
  for (const a of flatActions(session)) if (a.type === 'ban' && a.completed) add(a.isAllyAction ? mine : theirs, a.championId);
  for (const id of session.bans?.myTeamBans ?? []) if (id > 0) add(mine, id);
  for (const id of session.bans?.theirTeamBans ?? []) if (id > 0) add(theirs, id);
  return { mine, theirs };
}

export function unavailable(session: Session): Map<number, 'banned' | 'picked'> {
  const out = new Map<number, 'banned' | 'picked'>();
  const bans = bansByTeam(session);
  for (const id of [...bans.mine, ...bans.theirs]) if (id > 0) out.set(id, 'banned');
  if (session.allowDuplicatePicks) return out;
  for (const a of flatActions(session)) if (a.type === 'pick' && a.completed && a.championId > 0 && a.actorCellId !== session.localPlayerCellId && !out.has(a.championId)) out.set(a.championId, 'picked');
  return out;
}

export function allyWants(session: Session): Set<number> {
  const out = new Set<number>();
  for (const c of session.myTeam) if (c.cellId !== session.localPlayerCellId && c.championPickIntent > 0) out.add(c.championPickIntent);
  for (const a of flatActions(session)) if (a.type === 'pick' && a.isAllyAction && !a.completed && a.championId > 0 && a.actorCellId !== session.localPlayerCellId) out.add(a.championId);
  return out;
}

export function remainingSeconds(timeLeftMs: number, anchoredAt: number, now: number): number {
  return Math.max(0, Math.ceil((timeLeftMs - (now - anchoredAt)) / 1000));
}

export function displayedChampion(cell: Cell): { championId: number; locked: boolean } | null {
  if (cell.championId > 0) return { championId: cell.championId, locked: true };
  if (cell.championPickIntent > 0) return { championId: cell.championPickIntent, locked: false };
  return null;
}

export function actingCells(session: Session): Map<number, 'ban' | 'pick'> {
  const acting = new Map<number, 'ban' | 'pick'>();
  if (session.timer?.phase === 'PLANNING') return acting;
  for (const a of flatActions(session)) if (a.isInProgress && !a.completed && (a.type === 'ban' || a.type === 'pick')) acting.set(a.actorCellId, a.type);
  return acting;
}

export function laneOpponent(enemies: Cell[], position: string, lanes: Record<string, { recommendedPositions?: string[] }>): number {
  const pos = position.toUpperCase();
  if (!pos) return 0;
  const placed = enemies.find((c) => (c.assignedPosition ?? '').toUpperCase() === pos);
  if (placed) return placed.championId > 0 ? placed.championId : 0;
  const guess = enemies.filter((c) => c.championId > 0 && !c.assignedPosition && lanes[String(c.championId)]?.recommendedPositions?.[0] === pos);
  return guess.length === 1 ? guess[0]!.championId : 0;
}

export const BRAVERY = -3;
export const NO_BAN = -1;
export const NO_BAN_ICON = '/lol-game-data/assets/v1/champion-icons/-1.png';

const ARENA_TRIO_QUEUES = [1740, 1750, 1751, 1753, 1756, 1759, 1762, 1765];
export const arenaTeamSize = (queueId: number | null | undefined) => (ARENA_TRIO_QUEUES.includes(queueId ?? 0) ? 3 : 2);

export interface Subteam {
  index: number;
  cells: Cell[];
  mine: boolean;
}

export function arenaSubteams(session: Session, size: number): Subteam[] {
  const byCell = new Map<number, Cell>();
  for (const c of [...session.myTeam, ...session.theirTeam]) if (!byCell.has(c.cellId)) byCell.set(c.cellId, c);
  const groups = new Map<number, Cell[]>();
  for (const c of [...byCell.values()].sort((a, b) => a.cellId - b.cellId)) {
    const g = Math.floor(c.cellId / size);
    groups.set(g, [...(groups.get(g) ?? []), c]);
  }
  const mine = Math.floor(session.localPlayerCellId / size);
  return [...groups].map(([index, cells]) => ({ index, cells, mine: index === mine }));
}

export function arenaBans(session: Session, size: number): { mine: number[]; theirs: number[] } {
  const mine: number[] = [];
  const theirs: number[] = [];
  const team = Math.floor(session.localPlayerCellId / size);
  for (const a of flatActions(session)) if (a.type === 'ban' && a.completed) (Math.floor(a.actorCellId / size) === team ? mine : theirs).push(a.championId > 0 ? a.championId : 0);
  return { mine, theirs };
}

export interface ArenaRound {
  teams: number[];
  state: 'done' | 'now' | 'next';
}

export function arenaPickOrder(session: Session, size: number): ArenaRound[] {
  const out: ArenaRound[] = [];
  for (const group of (session.actions ?? []) as Action[][]) {
    const picks = group.filter((a) => a.type === 'pick');
    if (!picks.length) continue;
    const teams = [...new Set(picks.map((a) => Math.floor(a.actorCellId / size)))].sort((a, b) => a - b);
    const state = picks.every((a) => a.completed) ? 'done' : picks.some((a) => a.isInProgress) ? 'now' : 'next';
    const last = out[out.length - 1];
    if (last && last.teams.join() === teams.join()) last.state = last.state === state ? state : 'now';
    else out.push({ teams, state });
  }
  return out;
}

export interface ArenaBan {
  id: number;
  state: 'intent' | 'hidden' | 'done' | 'none';
}

export function arenaBanCells(session: Session, size: number, revealing = false): Map<number, ArenaBan> {
  const out = new Map<number, ArenaBan>();
  const team = Math.floor(session.localPlayerCellId / size);
  const hide = revealing || banPhase(session);
  for (const a of flatActions(session)) {
    if (a.type !== 'ban') continue;
    const mine = Math.floor(a.actorCellId / size) === team;
    if (!a.completed) {
      if (mine && a.isInProgress && a.championId > 0) out.set(a.actorCellId, { id: a.championId, state: 'intent' });
    } else if (!mine && hide) out.set(a.actorCellId, { id: 0, state: 'hidden' });
    else out.set(a.actorCellId, a.championId > 0 ? { id: a.championId, state: 'done' } : { id: 0, state: 'none' });
  }
  return out;
}

export function banPhase(session: Session): boolean {
  return session.timer?.phase === 'BAN_PICK' && flatActions(session).some((a) => a.type === 'ban' && a.isInProgress && !a.completed);
}

export interface BanSlot {
  key: number;
  id: number;
  state: 'empty' | 'hidden' | 'none' | 'done';
}

export function banSlots(session: Session): { mine: BanSlot[]; theirs: BanSlot[] } {
  const actions = flatActions(session).filter((a) => a.type === 'ban');
  const banning = actions.some((a) => a.isInProgress && !a.completed);
  const side = (ally: boolean, extra: number[]): BanSlot[] => {
    const out = actions
      .filter((a) => a.isAllyAction === ally)
      .map((a): BanSlot => (!a.completed ? { key: a.id, id: 0, state: 'empty' } : a.championId > 0 ? { key: a.id, id: a.championId, state: 'done' } : { key: a.id, id: 0, state: !ally && banning && a.championId === 0 ? 'hidden' : 'none' }));
    for (const id of extra) {
      if (id <= 0 || out.some((s) => s.id === id)) continue;
      const free = out.find((s) => s.state !== 'done');
      if (free) Object.assign(free, { id, state: 'done' });
      else out.push({ key: -1, id, state: 'done' });
    }
    return out;
  };
  return { mine: side(true, session.bans?.myTeamBans ?? []), theirs: side(false, session.bans?.theirTeamBans ?? []) };
}

export function banIntents(session: Session): Map<number, { championId: number; done: boolean }> {
  const out = new Map<number, { championId: number; done: boolean }>();
  if (!banPhase(session)) return out;
  for (const a of flatActions(session)) if (a.type === 'ban' && a.isAllyAction && a.championId > 0 && (a.completed || a.isInProgress)) out.set(a.actorCellId, { championId: a.championId, done: a.completed });
  return out;
}

export function watching(session: Session): { cell: Cell; foe: boolean; championId: number } | null {
  if (session.timer?.phase !== 'BAN_PICK') return null;
  const acting = flatActions(session).filter((a) => a.type === 'pick' && a.isInProgress && !a.completed && a.actorCellId !== session.localPlayerCellId);
  for (const a of acting) {
    const cell = session.myTeam.find((c) => c.cellId === a.actorCellId);
    if (cell) return { cell, foe: false, championId: a.championId > 0 ? a.championId : Math.max(0, cell.championPickIntent) };
  }
  for (const a of acting) {
    const cell = session.theirTeam.find((c) => c.cellId === a.actorCellId);
    if (cell) return { cell, foe: true, championId: 0 };
  }
  return null;
}
