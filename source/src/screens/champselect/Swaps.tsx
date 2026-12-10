import type { ComponentChildren } from 'preact';
import { t, type TextKey } from '../../i18n';
import type { Champion } from '../../data/gamedata';
import { request } from '../../lcu/request';
import type { TeamBuilderDirect_ChampSelectSwapContract } from '../../lcu/types';
import { positionKey } from '../lobby/format';
import { ContextMenu } from '../lobby/MemberMenu';
import { useEffect, useRef, useState } from 'preact/hooks';
import { localRect } from '../../ui/geometry';
import { RoleIcon } from '../../ui/RoleIcon';
import { useAction } from '../../ui/useAction';
import type { Cell, Session } from './logic';
import { isMuted, toggleMuted } from './muted';
import { reducedMotion } from './scene/stage';

const BASE = '/lol-champ-select/v1/session';

const KINDS = [
  { kind: 'champion', field: 'trades', route: 'champion-swaps', offer: 'swapChampion', incoming: 'swapChampionIncoming', title: 'swapKindChampion' },
  { kind: 'order', field: 'pickOrderSwaps', route: 'pick-order-swaps', offer: 'swapOrder', incoming: 'swapOrderIncoming', title: 'swapKindOrder' },
  { kind: 'position', field: 'positionSwaps', route: 'position-swaps', offer: 'swapPosition', incoming: 'swapPositionIncoming', title: 'swapKindPosition' },
] as const satisfies ReadonlyArray<{ kind: string; field: keyof Session; route: string; offer: TextKey; incoming: TextKey; title: TextKey }>;

type Kind = (typeof KINDS)[number];
type Contract = TeamBuilderDirect_ChampSelectSwapContract;
type Champions = ReadonlyMap<number, Champion>;
interface Holding {
  icon: ComponentChildren;
  label: string;
  rank?: number;
}

const contracts = (session: Session, field: Kind['field']): Contract[] => (session[field] as Contract[] | undefined) ?? [];
const cellOf = (session: Session, cellId: number): Cell | undefined => session.myTeam.find((c) => c.cellId === cellId);
const laneOf = (cell: Cell | undefined): TextKey | null => positionKey((cell?.assignedPosition ?? '').toUpperCase());
const send = (route: string, id: number, verb: 'request' | 'accept' | 'decline' | 'cancel') => request('POST', `${BASE}/${route}/${id}/${verb}`);

export function pickSlots(session: Session): Map<number, number> {
  const turn = new Map<number, number>();
  ((session.actions ?? []) as Array<Array<{ actorCellId: number; type: string }>>)
    .flat()
    .filter((a) => a.type === 'pick')
    .forEach((a, i) => void (turn.has(a.actorCellId) || turn.set(a.actorCellId, i)));
  const team = session.myTeam.map((c) => c.cellId);
  const ordered = team.every((id) => turn.has(id)) ? [...team].sort((a, b) => turn.get(a)! - turn.get(b)!) : team;
  return new Map(ordered.map((id, i) => [id, i + 1]));
}

function holding(kind: Kind['kind'], session: Session, cellId: number, champions?: Champions): Holding | null {
  const cell = cellOf(session, cellId);
  if (!cell) return null;
  if (kind === 'position') {
    const lane = laneOf(cell);
    return lane ? { icon: <RoleIcon role={cell.assignedPosition} />, label: t(lane) } : null;
  }
  if (kind === 'order') {
    const slot = pickSlots(session).get(cellId);
    return slot ? { icon: <b class="rlc-cs-swap-num">{slot}</b>, label: `${t('swapPick')} ${slot}`, rank: slot } : null;
  }
  const champ = champions?.get(cell.championId);
  return champ ? { icon: champ.icon ? <img src={champ.icon} alt="" /> : null, label: champ.name } : null;
}

function whoOf(session: Session, cellId: number, champions?: Champions): string {
  const cell = cellOf(session, cellId);
  if (cell?.gameName) return cell.gameName;
  const lane = laneOf(cell);
  const champ = champions?.get(cell?.championId || cell?.championPickIntent || 0)?.name;
  return [lane ? t(lane) : '', champ ?? ''].filter(Boolean).join(' · ') || '—';
}

function outcome(kind: Kind['kind'], mine: Holding, theirs: Holding): string {
  if (kind === 'position') return `${t('swapYouPlay')} ${theirs.label}`;
  if (kind === 'champion') return `${t('swapYouGet')} ${theirs.label}`;
  return `${t((theirs.rank ?? 0) < (mine.rank ?? 0) ? 'swapMoveUp' : 'swapMoveDown')} ${theirs.label}`;
}

export const CHAMP_SELECT_REPORT = '/lol-player-report-sender/v1/champ-select-reports';
const TEAM_VOICE = '/lol-client-config/v3/client-config/lol.client_settings.team_voice.enabled';
const RANKED_SOLO = 420;
const REASON: Record<string, TextKey> = {
  COMMS_ABUSE_VOICE: 'csReportVoice',
  COMMS_ABUSE_TEXT: 'csReportComms',
  DISRESPECTFUL_BEHAVIOR: 'csReportGriefing',
  INAPPROPRIATE_NAME: 'csReportName',
};

export const reportReasons = (queueId: number | null | undefined, teamVoice: boolean): string[] => [...(teamVoice ? ['COMMS_ABUSE_VOICE'] : []), 'COMMS_ABUSE_TEXT', 'DISRESPECTFUL_BEHAVIOR', ...(queueId === RANKED_SOLO ? [] : ['INAPPROPRIATE_NAME'])];

const reported = new Set<string>();
export const forgetReports = (): void => reported.clear();

let teamVoice: Promise<boolean> | null = null;
export const forgetTeamVoice = (): void => void (teamVoice = null);

function useTeamVoice(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let live = true;
    teamVoice ??= fetch(TEAM_VOICE)
      .then((r) => (r.ok ? r.json() : false))
      .then((v) => v === true)
      .catch(() => false);
    void teamVoice.then((v) => live && setOn(v));
    return () => void (live = false);
  }, []);
  return on;
}

export function CellActions({ session, cell, champions, queueId, notify }: { session: Session; cell: Cell; champions?: Champions; queueId?: number | null; notify?: (text: string) => boolean }) {
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [, redraw] = useState(0);
  const teamVoice = useTeamVoice();
  const offender = cell.puuid || cell.obfuscatedPuuid || '';
  const key = `${session.gameId ?? 0}:${offender}`;
  const who = whoOf(session, cell.cellId, champions);
  const muted = isMuted(cell);
  const mute = useAction(async () => {
    const now = await toggleMuted(cell);
    notify?.(t(now ? 'csMutedNotice' : 'csUnmutedNotice').replace('{name}', who));
  });
  const report = useAction(async (category: string) => {
    await request('POST', CHAMP_SELECT_REPORT, { offenderPuuid: cell.puuid ?? '', obfuscatedOffenderPuuid: cell.obfuscatedPuuid ?? '', gameId: session.gameId, categories: [category] });
    reported.add(key);
    redraw((n) => n + 1);
    if (!notify?.(t('csReportNotice').replace('{name}', who))) window.Toast?.success(`${t('csReportSent')}: ${who}`);
    if (category === 'COMMS_ABUSE_TEXT' && !isMuted(cell)) mute.run();
  });
  const swaps = KINDS.flatMap((k) =>
    contracts(session, k.field)
      .filter((c) => c.cellId === cell.cellId && c.state === 'AVAILABLE')
      .map((c) => ({ k, c, get: holding(k.kind, session, cell.cellId, champions) })),
  );
  if (!swaps.length && !offender) return null;
  const done = reported.has(key);
  const reportLabel = t(done ? 'csReportDone' : 'csReport');
  const muteLabel = t(muted ? 'csUnmute' : 'csMute');
  return (
    <div class="rlc-cs-acts" role="group" aria-label={`${t('memberActions')}: ${who}`}>
      {swaps.map(({ k, c, get }) => {
        const label = get ? `${t(k.offer)} → ${get.label}` : t(k.offer);
        return (
          <button type="button" key={`${k.route}-${c.id}`} class="rlc-cs-act" data-kind={k.kind} aria-label={label} data-tip={label} onClick={() => void send(k.route, c.id, 'request').catch(() => {})}>
            <span class="rlc-cs-act-icon" aria-hidden="true">
              {get?.icon ?? '⇄'}
            </span>
            <i class="rlc-cs-act-swap" aria-hidden="true">
              ⇄
            </i>
          </button>
        );
      })}
      {offender ? (
        <button type="button" class="rlc-cs-act" data-kind="mute" data-on={muted ? 'true' : undefined} aria-label={muteLabel} data-tip={muteLabel} aria-pressed={muted} disabled={mute.pending} onClick={() => mute.run()}>
          <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
            <path fill="currentColor" d="M2 6h2.6L8 3v10L4.6 10H2z" />
            {muted ? <path fill="none" stroke="currentColor" stroke-width="1.5" d="M10.2 6l3.6 4M13.8 6l-3.6 4" /> : <path fill="none" stroke="currentColor" stroke-width="1.4" d="M10.2 5.6a3.4 3.4 0 0 1 0 4.8M12 3.8a6 6 0 0 1 0 8.4" />}
          </svg>
        </button>
      ) : null}
      {offender ? (
        <button
          type="button"
          class="rlc-cs-act"
          data-kind="report"
          data-done={done ? 'true' : undefined}
          aria-label={reportLabel}
          data-tip={reportLabel}
          aria-expanded={!!menu}
          disabled={done || report.pending}
          onClick={(e) => {
            const r = localRect(e.currentTarget);
            setMenu(menu ? null : { x: r.right + 6, y: r.top });
          }}
        >
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
            <path fill="currentColor" d="M3 1h1.6v1H13l-1.8 3L13 8H4.6v7H3z" />
          </svg>
        </button>
      ) : null}
      {menu ? (
        <ContextMenu
          at={menu}
          onClose={() => setMenu(null)}
          items={[{ label: `${t('csReportFor')} ${who}`, heading: true, run: () => {} }, ...reportReasons(queueId, teamVoice).map((c) => ({ label: t(REASON[c]!), run: () => report.run(c) }))]}
        />
      ) : null}
    </div>
  );
}

export function SwapCards({ session, champions }: { session: Session; champions?: Champions }) {
  const open = KINDS.flatMap((k) => contracts(session, k.field).filter((c) => c.state === 'RECEIVED' || c.state === 'SENT').map((c) => ({ k, c })));
  if (!open.length) return null;
  const row = Math.max(0, session.myTeam.findIndex((c) => c.cellId === open[0]!.c.cellId));
  return (
    <aside class="rlc-cs-swaps" style={{ '--at': String(row / Math.max(1, session.myTeam.length)), '--n': String(open.length) }}>
      {open.map(({ k, c }) => (
        <SwapCard key={`${k.route}-${c.id}`} kind={k} contract={c} who={whoOf(session, c.cellId, champions)} mine={holding(k.kind, session, session.localPlayerCellId, champions)} theirs={holding(k.kind, session, c.cellId, champions)} />
      ))}
    </aside>
  );
}

function Held({ item, after = false }: { item: Holding; after?: boolean }) {
  return (
    <span class="rlc-cs-swap-item" data-after={after ? 'true' : undefined} title={item.label}>
      <span class="rlc-cs-swap-icon" aria-hidden="true">
        {item.icon}
      </span>
      <span class="rlc-cs-swap-label">{item.label}</span>
    </span>
  );
}

function SwapCard({ kind, contract, who, mine, theirs }: { kind: Kind; contract: Contract; who: string; mine: Holding | null; theirs: Holding | null }) {
  const act = useAction((verb: 'accept' | 'decline' | 'cancel') => send(kind.route, contract.id, verb));
  const sent = contract.state === 'SENT';
  return (
    <div class="rlc-cs-swap rlc-invite" data-kind={kind.kind} data-state={sent ? 'sent' : 'received'}>
      <p class="rlc-cs-swap-kind">{t(kind.title)}</p>
      {sent ? (
        <span class="rlc-cs-swap-ask">
          {t('swapWaiting')} <strong>{who}</strong>
        </span>
      ) : (
        <span class="rlc-cs-swap-ask">
          <strong>{who}</strong> {t(kind.incoming)}
        </span>
      )}
      {mine && theirs ? (
        <>
          <div class="rlc-cs-swap-table">
            <i />
            <small>{t('swapNow')}</small>
            <i />
            <small>{t('swapAfter')}</small>
            <b class="rlc-cs-swap-who" data-you="true">
              {t('swapYou')}
            </b>
            <Held item={mine} />
            <i class="rlc-cs-swap-arrow" aria-hidden="true">
              →
            </i>
            <Held item={theirs} after />
            <b class="rlc-cs-swap-who" title={who}>
              {who}
            </b>
            <Held item={theirs} />
            <i class="rlc-cs-swap-arrow" aria-hidden="true">
              →
            </i>
            <Held item={mine} after />
          </div>
          <p class="rlc-cs-swap-result">
            {t(sent ? 'swapIfTheyAccept' : 'swapIfAccept')} <b>{outcome(kind.kind, mine, theirs)}</b>
          </p>
        </>
      ) : null}
      <div class="rlc-invite-actions">
        {sent ? (
          <button type="button" class="rlc-button" data-variant="pill" disabled={act.pending} onClick={() => act.run('cancel')}>
            {t('cancel')}
          </button>
        ) : (
          <>
            <button type="button" class="rlc-button" data-variant="pill" data-accept="true" disabled={act.pending} onClick={() => act.run('accept')}>
              {t('accept')}
            </button>
            <button type="button" class="rlc-button" data-variant="pill" disabled={act.pending} onClick={() => act.run('decline')}>
              {t('decline')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export const BENCH_COOLDOWN_MS = 3000;

function useArrivals(ids: number[]): Set<number> {
  const seen = useRef<Set<number> | null>(null);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const [fresh, setFresh] = useState<Set<number>>(new Set());
  const key = ids.join(',');
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const before = seen.current;
    seen.current = new Set(ids);
    const arrived = before ? ids.filter((id) => !before.has(id)) : [];
    if (!arrived.length) return;
    setFresh((f) => new Set([...f, ...arrived]));
    timers.current.push(setTimeout(() => setFresh((f) => new Set([...f].filter((id) => !arrived.includes(id)))), BENCH_COOLDOWN_MS));
  }, [key]);
  return fresh;
}

export const BENCH_SLOTS = 10;

export function Bench({ session, champions, subset, pickable, readOnly = false }: { session: Session; champions: Map<number, Champion>; subset: number[]; pickable: number[] | null; readOnly?: boolean }) {
  const [cooldown, setCooldown] = useState(false);
  const cooling = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(cooling.current), []);
  const swap = useAction(async (id: number) => {
    try {
      await request('POST', `${BASE}/bench/swap/${id}`);
    } finally {
      setCooldown(true);
      clearTimeout(cooling.current);
      cooling.current = setTimeout(() => setCooldown(false), BENCH_COOLDOWN_MS);
    }
  });
  const reroll = useAction(() => request('POST', `${BASE}/my-selection/reroll`));
  const cards = session.allowSubsetChampionPicks === true;
  const phase = session.timer?.phase;
  const show = cards ? session.benchEnabled && (phase === 'BAN_PICK' || phase === 'FINALIZATION') : session.benchEnabled || session.allowRerolling;
  if (!show) return null;
  const bench = (session.benchChampions ?? []) as Array<{ championId: number }>;
  const fresh = useArrivals(bench.map((b) => b.championId));
  const canPlay = (id: number) => !pickable || pickable.includes(id);
  return (
    <div class="rlc-cs-bench" role="group" aria-label={t('csBench')} style={{ '--cd': `${BENCH_COOLDOWN_MS}ms` }}>
      {session.benchEnabled ? <span class="rlc-cs-bench-label">{t('csBench')}</span> : null}
      {bench.map(({ championId }) => {
        const champ = champions.get(championId);
        const name = champ?.name ?? String(championId);
        const wait = cards && phase === 'BAN_PICK' && !subset.includes(championId);
        const locked = !canPlay(championId);
        const label = locked ? `${name} · ${t('csBenchLocked')}` : wait ? `${name} · ${t('csBenchWait')}` : name;
        return (
          <button
            type="button"
            key={championId}
            class="rlc-cs-champ"
            data-fly={`bench:${championId}`}
            data-locked={locked || wait ? 'true' : undefined}
            data-cooldown={!locked && !wait && (cooldown || fresh.has(championId)) ? 'true' : undefined}
            aria-label={label}
            title={label}
            disabled={readOnly || swap.pending || cooldown || fresh.has(championId) || wait || locked}
            onClick={() => swap.run(championId)}
          >
            {champ?.icon ? <img src={champ.icon} alt="" /> : <span>{name}</span>}
          </button>
        );
      })}
      {session.benchEnabled ? Array.from({ length: Math.max(0, BENCH_SLOTS - bench.length) }, (_, i) => <i key={`empty-${i}`} class="rlc-cs-bench-slot" aria-hidden="true" />) : null}
      {session.allowRerolling && !cards ? (
        <button type="button" class="rlc-button" data-variant="pill" disabled={reroll.pending || session.rerollsRemaining <= 0} onClick={() => reroll.run()}>
          {t('reroll')} ({session.rerollsRemaining})
        </button>
      ) : null}
      {cooldown ? (
        <em class="rlc-cs-bench-cd" role="status">
          <span>{t('csBenchCooldown')}</span>
          <u aria-hidden="true">
            <i />
          </u>
        </em>
      ) : null}
    </div>
  );
}

export const DEAL_MS = 550;
export const FLIP_GAP_MS = 260;
export const LUCK_PAUSE_MS = 420;
export const flipAt = (index: number, count: number): number => DEAL_MS + index * FLIP_GAP_MS + (count === 3 && index === 2 ? LUCK_PAUSE_MS : 0);

let dealtKey = '';
export const forgetDeal = (): void => void (dealtKey = '');

function useDeal(ids: number[]): number {
  const key = ids.join(',');
  const [up, setUp] = useState(0);
  useEffect(() => {
    if (!ids.length || key === dealtKey) return;
    if (reducedMotion()) {
      dealtKey = key;
      setUp(ids.length);
      return;
    }
    setUp(0);
    const timers = ids.map((_, i) =>
      setTimeout(() => {
        if (i === ids.length - 1) dealtKey = key;
        setUp(i + 1);
      }, flipAt(i, ids.length)),
    );
    return () => timers.forEach(clearTimeout);
  }, [key]);
  return key === dealtKey ? ids.length : up;
}

export function SubsetCards({ ids, champions, splash, disabled, onPick, onHover }: { ids: number[]; champions: Map<number, Champion>; splash: (skinId: number) => Promise<string | null>; disabled: boolean; onPick: (id: number) => void; onHover: (id: number | null) => void }) {
  const up = useDeal(ids);
  return (
    <div class="rlc-cs-cards">
      <h2 class="rlc-cs-cards-title">{t('csCardsTitle')}</h2>
      <div class="rlc-cs-cards-row" onMouseLeave={() => onHover(null)}>
        {ids.map((id, i) => (
          <SubsetCard key={id} id={id} index={i} up={i < up} lucky={ids.length === 3 && i === 2} champ={champions.get(id)} splash={splash} disabled={disabled} onPick={onPick} onHover={onHover} />
        ))}
      </div>
    </div>
  );
}

function SubsetCard({ id, index, up, lucky, champ, splash, disabled, onPick, onHover }: { id: number; index: number; up: boolean; lucky: boolean; champ?: Champion; splash: (skinId: number) => Promise<string | null>; disabled: boolean; onPick: (id: number) => void; onHover: (id: number | null) => void }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void splash(id * 1000).then((u) => live && setUrl(u)).catch(() => {});
    return () => void (live = false);
  }, [id, splash]);
  const name = champ?.name ?? String(id);
  const hover = () => void (up && onHover(id));
  return (
    <button type="button" class="rlc-cs-card" style={{ '--i': String(index) }} data-fly={`card:${id}`} data-fly-img={url ?? undefined} data-up={up ? 'true' : undefined} data-lucky={lucky ? 'true' : undefined} aria-label={lucky ? `${name} · ${t('csLuckyCard')}` : name} disabled={disabled || !up} onMouseEnter={hover} onFocus={hover} onClick={() => onPick(id)}>
      <span class="rlc-cs-card-in">
        <span class="rlc-cs-card-back" aria-hidden="true" />
        <span class="rlc-cs-card-front">
          {url ? <span class="rlc-cs-card-art" style={{ backgroundImage: `url("${url}")` }} aria-hidden="true" /> : null}
          {lucky ? <span class="rlc-cs-card-lucky">{t('csLuckyCard')}</span> : null}
          <span class="rlc-cs-card-name">{name}</span>
        </span>
      </span>
    </button>
  );
}
