import { useEffect, useRef, useState } from 'preact/hooks';
import { flatActions, type Cell, type Session } from './logic';

export function usePulse(on: boolean, ms: number): boolean {
  const [pulsing, setPulsing] = useState(false);
  const was = useRef(on);
  useEffect(() => {
    const start = on && !was.current;
    was.current = on;
    if (!start) {
      if (!on) setPulsing(false);
      return;
    }
    setPulsing(true);
    const timer = setTimeout(() => setPulsing(false), ms);
    return () => clearTimeout(timer);
  }, [on]);
  return pulsing;
}

export function useChangePulse(value: number, ms: number): boolean {
  const [pulsing, setPulsing] = useState(false);
  const was = useRef(value);
  useEffect(() => {
    const before = was.current;
    was.current = value;
    if (value === before) return;
    if (value <= 0 || before < 0) return setPulsing(false);
    setPulsing(true);
    const timer = setTimeout(() => setPulsing(false), ms);
    return () => clearTimeout(timer);
  }, [value]);
  return pulsing;
}

export const LOCK_SHOW_MS = 2400;

export interface LockEvent {
  cell: Cell;
  foe: boolean;
  index: number;
}

export function useLockEvent(session: Session | null): LockEvent | null {
  const seen = useRef<{ id: string; champs: Map<number, number> } | null>(null);
  const [event, setEvent] = useState<LockEvent | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const cells = session ? [...session.myTeam.map((c, index) => ({ cell: c, foe: false, index })), ...session.theirTeam.map((c, index) => ({ cell: c, foe: true, index }))] : [];
  const key = cells.map((c) => `${c.cell.cellId}:${c.cell.championId}`).join(',');
  useEffect(() => {
    if (!session) return;
    const before = seen.current?.id === session.id ? seen.current.champs : null;
    seen.current = { id: session.id, champs: new Map(cells.map((c) => [c.cell.cellId, c.cell.championId])) };
    if (!before) return;
    const fresh = cells.filter((c) => c.cell.cellId !== session.localPlayerCellId && c.cell.championId > 0 && before.has(c.cell.cellId) && !(before.get(c.cell.cellId)! > 0));
    if (!fresh.length) return;
    setEvent(fresh[fresh.length - 1]!);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setEvent(null), LOCK_SHOW_MS);
  }, [key, session?.id]);
  return event;
}

export const BRAVE_MS = 2600;

export function useBraveryEvent(session: Session | null, brave: number): Cell | null {
  const seen = useRef<{ id: string; on: Set<number> } | null>(null);
  const [event, setEvent] = useState<Cell | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const cells = session ? [...session.myTeam, ...session.theirTeam].filter((c) => c.championId === brave) : [];
  const key = cells.map((c) => c.cellId).join(',');
  useEffect(() => {
    if (!session) return;
    const before = seen.current?.id === session.id ? seen.current.on : null;
    seen.current = { id: session.id, on: new Set(cells.map((c) => c.cellId)) };
    const fresh = before ? cells.filter((c) => !before.has(c.cellId)) : [];
    if (!fresh.length) return;
    setEvent(fresh[fresh.length - 1]!);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setEvent(null), BRAVE_MS);
  }, [key, session?.id]);
  return event;
}

export interface Revealed {
  ally: boolean;
  slot: number;
  championId: number;
  cellId: number;
}

export const REVEAL_MS = 2900;

export function useBanReveal(session: Session | null): Revealed[] | null {
  const seen = useRef<{ id: string; done: Set<number>; banning: boolean } | null>(null);
  const [reveal, setReveal] = useState<Revealed[] | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const bans = session ? flatActions(session).filter((a) => a.type === 'ban') : [];
  const banning = bans.some((a) => a.isInProgress && !a.completed) && session?.timer?.phase === 'BAN_PICK';
  const key = bans.map((a) => `${a.id}:${a.completed ? a.championId : '-'}`).join(',') + banning;
  useEffect(() => {
    if (!session) return;
    const before = seen.current?.id === session.id ? seen.current : null;
    if (banning) {
      seen.current = { id: session.id, done: before?.done ?? new Set(), banning: true };
      return;
    }
    seen.current = { id: session.id, done: new Set(bans.filter((a) => a.completed).map((a) => a.id)), banning: false };
    if (!before?.banning) return;
    const slotOf = (id: number, ally: boolean) => bans.filter((a) => a.isAllyAction === ally).findIndex((a) => a.id === id);
    const fresh = bans.filter((a) => a.completed && a.championId > 0 && !before.done.has(a.id)).map((a) => ({ ally: a.isAllyAction, slot: slotOf(a.id, a.isAllyAction), championId: a.championId, cellId: a.actorCellId }));
    if (!fresh.length) return;
    setReveal(fresh);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setReveal(null), REVEAL_MS);
  }, [key, session?.id]);
  return reveal;
}
