import { useEffect, useMemo, useState } from 'preact/hooks';
import type { Champion, Spell } from '../../data/gamedata';
import { t, type TextKey } from '../../i18n';
import type { Lcu } from '../../lcu';
import { RoleIcon, roleOf, type Role } from '../../ui/RoleIcon';
import { formatClock } from '../lobby/format';
import { leaveSpectate, SPECTATE, watchJob } from '../social/spectate';
import { EyeIcon } from '../social/SpectateNotice';
import type { Cell, Session } from './logic';

export const STALE_MS = 60_000;
export const LANE_ORDER: readonly Role[] = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'];
const LANE_TEXT: Record<string, TextKey> = { TOP: 'specLaneTop', JUNGLE: 'specLaneJungle', MIDDLE: 'specLaneMid', BOTTOM: 'specLaneBot', UTILITY: 'specLaneSup' };
const SMITE = 11;

type Lanes = Record<string, { recommendedPositions?: string[] }>;

export interface LaneRow {
  lane: Role | null;
  blue: Cell | null;
  red: Cell | null;
}

function permutations<T>(items: readonly T[]): T[][] {
  if (items.length <= 1) return [items.slice()];
  return items.flatMap((item, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]));
}

function fit(c: Cell, lane: Role, lanes: Lanes): number {
  const smite = c.spell1Id === SMITE || c.spell2Id === SMITE;
  let score = smite ? (lane === 'JUNGLE' ? 100 : -100) : 0;
  const rank = (lanes[String(c.championId)]?.recommendedPositions ?? []).map(roleOf).indexOf(lane);
  if (rank >= 0) score += 10 - 3 * rank;
  return score;
}

export function assignLanes(cells: Cell[], lanes: Lanes): Map<number, Role> | null {
  if (cells.length !== LANE_ORDER.length) return null;
  const placed = new Map<number, Role>();
  for (const c of cells) {
    const role = roleOf(c.assignedPosition);
    if (LANE_ORDER.includes(role) && ![...placed.values()].includes(role)) placed.set(c.cellId, role);
  }
  const free = cells.filter((c) => !placed.has(c.cellId));
  const open = LANE_ORDER.filter((l) => ![...placed.values()].includes(l));
  let best = -Infinity;
  let pick: Role[] = open.slice();
  for (const order of permutations(open)) {
    const score = order.reduce((sum, lane, i) => sum + fit(free[i]!, lane, lanes), 0);
    if (score > best) {
      best = score;
      pick = order;
    }
  }
  free.forEach((c, i) => placed.set(c.cellId, pick[i]!));
  return placed;
}

export function laneRows(blue: Cell[], red: Cell[], lanes: Lanes, rift: boolean): LaneRow[] {
  const b = rift ? assignLanes(blue, lanes) : null;
  const r = rift ? assignLanes(red, lanes) : null;
  if (b && r) return LANE_ORDER.map((lane) => ({ lane, blue: blue.find((c) => b.get(c.cellId) === lane) ?? null, red: red.find((c) => r.get(c.cellId) === lane) ?? null }));
  return Array.from({ length: Math.max(blue.length, red.length) }, (_, i) => ({ lane: null, blue: blue[i] ?? null, red: red[i] ?? null }));
}

function useNow(): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

interface SeatProps {
  cell: Cell | null;
  side: 'blue' | 'red';
  champions: Map<number, Champion>;
  spells: Map<number, Spell>;
  friend: string;
}

function Seat({ cell, side, champions, spells, friend }: SeatProps) {
  if (!cell) return <div class="rlc-spec-seat" data-side={side} data-empty="true" />;
  const champ = cell.championId > 0 ? champions.get(cell.championId) : undefined;
  const mine = !!friend && cell.puuid === friend;
  return (
    <div class="rlc-spec-seat" data-side={side} data-friend={mine ? 'true' : undefined}>
      <span class="rlc-spec-champ">{champ?.icon ? <img src={champ.icon} alt="" /> : null}</span>
      <span class="rlc-spec-who">
        <b>{champ?.name ?? '—'}</b>
        {mine ? (
          <small class="rlc-spec-friend">
            <EyeIcon />
            {t('specFriend')}
          </small>
        ) : null}
      </span>
      <span class="rlc-spec-spells" aria-hidden="true">
        {[cell.spell1Id, cell.spell2Id].map((id, i) => {
          const spell = id ? spells.get(id) : undefined;
          return spell?.icon ? <img key={i} src={spell.icon} alt="" /> : <i key={i} />;
        })}
      </span>
    </div>
  );
}

export function SpectateWait({ lcu, session, champions, spells = new Map() }: { lcu: Lcu; session: Session; champions: Map<number, Champion>; spells?: Map<number, Spell> }) {
  const now = useNow();
  const [start] = useState(() => Date.now());
  const [status, setStatus] = useState<'idle' | 'leaving' | 'stuck'>('idle');
  const timer = session.timer;
  const endAt = useMemo(() => (timer && !timer.isInfinite && timer.adjustedTimeLeftInPhase > 0 ? Date.now() + timer.adjustedTimeLeftInPhase : 0), [timer?.adjustedTimeLeftInPhase, timer?.internalNowInEpochMs, timer?.isInfinite]);
  const job = watchJob.value;
  const name = job?.name ?? '';
  const friend = job ? lcu.friends.value.data?.find((f) => f.id === job.id) : undefined;
  const over = !!friend && friend.lol?.gameStatus !== 'inGame' && friend.lol?.gameStatus !== 'spectating';
  const cells = [...session.myTeam, ...session.theirTeam];
  const red = cells.filter((c) => c.team === 2);
  const blue = cells.filter((c) => c.team !== 2);
  const rift = (lcu.gameflowSession.value.data?.map?.id ?? 11) === 11;
  const rows = laneRows(blue, red, lcu.lanes.value.data ?? {}, rift);
  const left = endAt ? Math.max(0, endAt - now) : 0;
  const total = timer?.totalTimeInPhase && timer.totalTimeInPhase > 0 ? timer.totalTimeInPhase : 0;
  const stale = endAt ? now > endAt + STALE_MS : now - start > SPECTATE.delayMs;
  const leave = async () => {
    setStatus('leaving');
    setStatus((await leaveSpectate(lcu)) ? 'idle' : 'stuck');
  };
  return (
    <section class="rlc-champselect rlc-spec">
      <div class="rlc-spec-card" role="status" aria-live="polite">
        <header class="rlc-spec-head">
          <span class="rlc-spec-mark" aria-hidden="true" />
          <div class="rlc-spec-title">
            <p class="rlc-spec-kicker">
              <EyeIcon />
              <span>{name ? `${t('spectate')} · ${name}` : t('spectate')}</span>
            </p>
            <h2>{t('specWaitTitle')}</h2>
            <p class="rlc-spec-text">{t('specWaitText')}</p>
          </div>
          <div class="rlc-spec-clock">
            <small>{endAt ? t('specOpensIn') : t('specWaiting')}</small>
            <time>{formatClock((endAt ? left : now - start) / 1000)}</time>
            {endAt && total ? (
              <span class="rlc-spec-progress" aria-hidden="true">
                <i style={{ width: `${Math.round(Math.min(1, Math.max(0, 1 - left / total)) * 100)}%` }} />
              </span>
            ) : null}
          </div>
        </header>
        {rows.length ? (
          <div class="rlc-spec-board">
            <p class="rlc-spec-sides">
              <span data-side="blue">{t('specBlue')}</span>
              <span data-side="red">{t('specRed')}</span>
            </p>
            <ol class="rlc-spec-rows">
              {rows.map((row, i) => (
                <li key={row.lane ?? i} class="rlc-spec-row">
                  <Seat cell={row.blue} side="blue" champions={champions} spells={spells} friend={job?.puuid ?? ''} />
                  <span class="rlc-spec-lane" title={row.lane ? t(LANE_TEXT[row.lane]!) : undefined}>
                    {row.lane ? (
                      <>
                        <RoleIcon role={row.lane} />
                        <small>{t(LANE_TEXT[row.lane]!)}</small>
                      </>
                    ) : (
                      <small>VS</small>
                    )}
                  </span>
                  <Seat cell={row.red} side="red" champions={champions} spells={spells} friend={job?.puuid ?? ''} />
                </li>
              ))}
            </ol>
          </div>
        ) : null}
        <footer class="rlc-spec-foot">
          {status === 'stuck' ? <p class="rlc-spec-note">{t('specStuck')}</p> : stale ? <p class="rlc-spec-note">{t('specLong')}</p> : over ? <p class="rlc-spec-note">{t('specFriendDone')}</p> : <span />}
          <button type="button" class="rlc-spec-leave" disabled={status === 'leaving'} onClick={() => void leave()}>
            {status === 'leaving' ? t('specLeaving') : t('leave')}
          </button>
        </footer>
      </div>
    </section>
  );
}
