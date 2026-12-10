import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { t, type TextKey } from '../../i18n';
import type { Lcu } from '../../lcu';
import { request } from '../../lcu/request';
import { PickWave } from '../../endfield/PickWave';
import { Crossfade } from '../../ui/Crossfade';
import { useAction } from '../../ui/useAction';
import { useDecoded } from '../../ui/useDecoded';
import { ChampionGrid, Drawer, GridControls, LANES, useGridControls, useMasteryPoints, type Lane } from './Drawer';
import { Loadout, SkinCarousel, skinOf } from './Loadout';
import { RuneEditor, useApplyOnLock, type RecoContext } from './RuneEditor';
import { Bench, SubsetCards, SwapCards, CellActions } from './Swaps';
import { watchMuted } from './muted';
import { roomNotice } from '../social/Chat';
import { actingCells, allyWants, arenaBanCells, arenaPickOrder, arenaSubteams, arenaTeamSize, banIntents, banPhase, banSlots, BRAVERY, displayedChampion, NO_BAN, flatActions, laneOpponent, myTurn, pickIntent, remainingSeconds, selectPhase, unavailable, watching, type Cell, type SelectPhase, type Session } from './logic';
import { ArenaTeams, BRAVERY_BG, foeName, subteamLabel, Team, voiceIds, voiceLabels } from './Teams';
import { ArenaOrder, BraveReel, CrowdFavs, CrowdIntro, FAV_MS } from './Arena';
import { BanReveal, BanStrip, type RevealGroup } from './Bans';
import { useBanReveal, useBraveryEvent, useChangePulse, useLockEvent, usePulse } from './fx';
import { Flights, type FlightSnapshot } from './aramFx';
import { ABYSS_MAP_ID } from './scene/abyss';
import { ARENA_MAP_ID } from './scene/arena';
import { positionKey } from '../lobby/format';
import { Voice } from '../lobby/Voice';
import { MapSide, retryWebgl, sceneOnly, useMapArt, useMapRules } from './MapSide';
import { rankedQueueOf } from '../../ui/Rank';
import { useEscape } from '../../ui/useEscape';
import { prefs } from '../../shell/prefs';
import { roseStatus, useRose } from '../../plugins/rose';
import { dodge, dodgeAvailable } from '../../plugins/dodge';
import { Confirm } from '../../shell/overlays/Confirm';
import { Safe } from '../../shell/Boundary';
import { spectatorSession } from '../social/spectate';
import { SpectateWait } from './SpectateWait';

const PHASE_TEXT: Record<SelectPhase, TextKey | null> = {
  ban: 'phaseBan',
  pick: 'phasePick',
  waiting: 'phaseWaiting',
  finalization: 'phaseFinal',
  planning: 'phasePlanning',
  none: null,
};

export function ChampSelect({ lcu }: { lcu: Lcu }) {
  const session = useLastSession(lcu.champSelect.value);
  const champions = useLoaded(lcu.game.champions, EMPTY);
  const spells = useLoaded(lcu.game.spells, EMPTY);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const [noBanFor, setNoBanFor] = useState<number | null>(null);
  const seconds = useSelectClock(session);
  const local = session?.myTeam.find((c) => c.cellId === session.localPlayerCellId) ?? null;
  const shown = local ? displayedChampion(local) : null;
  const turn = session ? myTurn(session) : null;
  const aim = turn ?? (session ? pickIntent(session) : null);
  const locked = shown?.locked === true;
  const cards = session?.allowSubsetChampionPicks === true;
  const gridless = !!session && (cards || session.benchEnabled || session.allowRerolling);
  const cardTurn = cards && turn?.kind === 'pick';
  const subset = lcu.subset.value.data ?? [];
  useEffect(() => {
    if (cards) void lcu.subset.refresh();
  }, [cards, session?.id]);
  const [intro, setIntro] = useState(true);
  useEffect(() => retryWebgl, []);
  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), MAP_INTRO_MS);
    return () => clearTimeout(timer);
  }, []);
  const holdGrid = intro && !!lcu.gameflowSession.value.data?.map?.id && seconds > INTRO_MIN_SECONDS;
  useEffect(() => {
    if (turn && !holdGrid) setDrawerOpen(true);
    else if (!turn) setDrawerOpen(false);
  }, [turn?.action.id, locked, holdGrid]);
  const gridOpen = drawerOpen && !gridless;
  const gridControls = useGridControls(gridOpen);
  const mastery = useMasteryPoints(lcu.chatMe.value.data?.puuid);
  const dealt = cardTurn && !holdGrid;
  const previewing = (gridOpen || dealt) && preview ? preview : 0;
  useRose(prefs.value.rose);
  const rose = prefs.value.rose && roseStatus.value === 'connected';
  const [rosePick, setRosePick] = useState<number | null>(null);
  useEffect(() => setRosePick(null), [shown?.championId]);
  const pick = rose ? rosePick : null;
  const arenaMode = lcu.gameflowSession.value.data?.gameData?.queue?.gameMode === 'CHERRY';
  const brave = arenaMode && !!local && (local.championId === BRAVERY || (turn?.kind === 'pick' && turn.action.championId === BRAVERY));
  const braveLocked = arenaMode && local?.championId === BRAVERY;
  const mineSkin = brave && !previewing ? undefined : previewing ? previewing * 1000 : shown ? (shown.locked && (pick ?? local!.selectedSkinId) > 0 ? (pick ?? local!.selectedSkinId) : shown.championId * 1000) : undefined;
  const banning = !!session && banPhase(session);
  const revealed = useBanReveal(session);
  const reveal = prefs.value.motion === 'full' ? revealed : null;
  const lockEvent = useLockEvent(session);
  const braveEvent = useBraveryEvent(arenaMode ? session : null, BRAVERY);
  const braveShow = braveEvent && !gridOpen && !reveal && session?.timer?.phase === 'BAN_PICK' ? braveEvent : null;
  const crowdIds = arenaMode ? (lcu.crowdFavorites.value.data ?? []) : [];
  const favPulse = usePulse(crowdIds.length > 0 && !banning && !reveal && session?.timer?.phase === 'BAN_PICK', FAV_MS);
  const favIntro = favPulse && !turn && prefs.value.motion === 'full';
  const myChamp = !session ? -1 : gridless ? Math.max(0, local?.championId ?? 0) : 0;
  const swapFx = useChangePulse(myChamp, DIVE_MS + LOCK_FX_MS);
  const lockFx = usePulse(locked && !gridless, DIVE_MS + LOCK_FX_MS) || swapFx;
  const justLocked = lockEvent && !turn && !previewing && !lockFx ? lockEvent : null;
  const acting = session ? watching(session) : null;
  const watch = !previewing && !turn && !locked && !justLocked && !banning && !reveal ? acting : null;
  const myBan = session && banning && !turn && !previewing ? (flatActions(session).filter((a) => a.type === 'ban' && a.actorCellId === session.localPlayerCellId && a.completed && a.championId > 0).pop()?.championId ?? 0) : 0;
  const banPick = turn?.kind === 'ban' && !previewing ? Math.max(0, turn.action.championId) : 0;
  const stage: { id: number; skin?: number; mode?: StageMode } =
    turn?.kind === 'ban'
      ? { id: previewing || banPick, skin: (previewing || banPick) * 1000 || undefined, mode: 'ban' }
      : previewing
        ? { id: previewing, skin: mineSkin, mode: 'dim' }
        : myBan
          ? { id: myBan, skin: myBan * 1000, mode: 'banned' }
          : braveShow
            ? { id: 0, mode: 'full' }
            : justLocked
            ? { id: justLocked.cell.championId, skin: justLocked.cell.championId * 1000, mode: justLocked.foe ? 'foefull' : 'full' }
            : watch && arenaMode && !watch.championId
              ? { id: 0 }
              : watch
              ? { id: watch.championId, skin: watch.championId * 1000 || undefined, mode: watch.foe ? 'foe' : 'dim' }
              : { id: shown?.championId ?? 0, skin: mineSkin, mode: mineSkin || brave ? (locked || braveLocked ? 'full' : 'dim') : undefined };
  const stageSkin = stage.skin;
  const splashUrl = useLoaded(() => lcu.game.splash(stageSkin), null, [stageSkin]);
  const splash = useDecoded(splashUrl);
  const flow = lcu.gameflowSession.value.data;
  const mapArt = useMapArt(flow?.map?.id, flow?.gameData?.queue?.gameMode);
  const arenaMap = flow?.map?.id === ARENA_MAP_ID;
  const hasMap = !!mapArt || sceneOnly(flow?.map?.id);
  const swapDive = useChangePulse(myChamp, DIVE_MS);
  const diving = (usePulse((locked || braveLocked) && !gridless, DIVE_MS) || swapDive) && hasMap;
  const abyss = flow?.map?.id === ABYSS_MAP_ID;
  const arenaScene = arenaMap && arenaMode;
  const sceneIntro = (abyss || arenaScene) && holdGrid && !diving;
  const [view, setView] = useState<'champion' | 'map'>('champion');
  const mapView = view === 'map' && hasMap;
  const mapShown =
    mapView ||
    (hasMap && (diving || (abyss ? sceneIntro || dealt || (!stageSkin && !stage.mode) : arenaScene ? sceneIntro || (!stageSkin && !gridOpen && !brave && !braveShow) : !stageSkin && !stage.mode && !gridOpen && !cardTurn)));

  const hover = useAction((id: number, championId: number) => request('PATCH', `/lol-champ-select/v1/session/actions/${id}`, { championId }));
  const commit = useAction((id: number, championId: number) => request('PATCH', `/lol-champ-select/v1/session/actions/${id}`, { championId, completed: true }));
  const [favOverrides, setFavOverrides] = useState<Map<number, string[]>>(new Map());
  const favorite = useAction(async (id: number, lane: Lane) => {
    await request('POST', `/lol-champ-select/v1/toggle-favorite/${id}/${lane.toLowerCase()}`);
    const fresh = await request<{ positionsFavorited?: string[] }>('GET', `/lol-champ-select/v1/grid-champions/${id}`);
    setFavOverrides((prev) => new Map(prev).set(id, fresh?.positionsFavorited ?? []));
  });
  const quit = useAction(() => request('POST', '/lol-lobby-team-builder/champ-select/v1/session/quit'));
  const leave = useAction(dodge);
  const [dodging, setDodging] = useState(false);

  const [runesTab, setRunesTab] = useState<'editor' | 'recommender' | null>(null);
  const runesOpen = runesTab !== null;
  const setRunesOpen = (open: false) => setRunesTab(open || null);
  const gameStarting = session?.timer?.phase === 'GAME_STARTING';
  const chatRoom = session?.chatDetails?.multiUserChatId;
  const notify = (text: string) => roomNotice(lcu, chatRoom, text);
  useEffect(() => watchMuted(lcu), [lcu]);
  useEffect(() => {
    if (!gameStarting || !chatRoom || startNoticeRoom === chatRoom) return;
    const id = setTimeout(() => {
      if (roomNotice(lcu, chatRoom, t('csStartingSoon'))) startNoticeRoom = chatRoom;
    }, START_NOTICE_MS);
    return () => clearTimeout(id);
  }, [gameStarting, chatRoom]);
  useEffect(() => {
    if (gameStarting) setRunesOpen(false);
  }, [gameStarting]);
  useEscape(() => !runesOpen && setDrawerOpen(false));
  const sectionRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLElement>(null);
  useHeadHeight(sectionRef, headRef, runesOpen);
  const lanes = lcu.lanes.value.data ?? {};
  const position = local ? local.assignedPosition || (lanes[String(shown?.championId ?? 0)]?.recommendedPositions?.[0] ?? '') : '';
  const gameMode = lcu.gameflowSession.value.data?.gameData?.queue?.gameMode ?? null;
  const rules = useMapRules(flow?.map?.id, gameMode);
  const reco: RecoContext | null =
    session && local && rules.runes
      ? {
          championId: shown?.championId ?? 0,
          position,
          enemies: session.theirTeam.map((c) => (c.championId > 0 ? c.championId : 0)),
          laneEnemy: laneOpponent(session.theirTeam, position, lanes),
          champions,
          spells,
          me: local,
          mapId: flow?.map?.id,
        }
      : null;
  useApplyOnLock(lcu, reco, locked, session?.id ?? '');

  if (!session) return <section class="rlc-champselect" />;
  if (spectatorSession(lcu, session)) return <SpectateWait lcu={lcu} session={session} champions={champions} spells={spells} />;
  const voiceSeats = voiceLabels(session.myTeam, champions);
  const voiceNames = (id: string) => voiceSeats.get(id);

  const phase = selectPhase(session);
  const arenaSize = arenaTeamSize(flow?.gameData?.queue?.id);
  const subteams = arenaMode ? arenaSubteams(session, arenaSize) : [];
  const myCells = arenaMode ? (subteams.find((g) => g.mine)?.cells ?? session.myTeam) : session.myTeam;
  const allowed = (turn?.kind === 'ban' ? lcu.bannable.value.data : lcu.pickable.value.data) ?? [];
  const arenaBanMap = arenaMode ? arenaBanCells(session, arenaSize, !!reveal) : null;
  const intents = arenaBanMap ? new Map([...arenaBanMap].filter(([, b]) => b.id > 0 && b.state !== 'hidden').map(([id, b]) => [id, { championId: b.id, done: b.state === 'done' }])) : banIntents(session);
  const myTeamIndex = Math.floor(session.localPlayerCellId / arenaSize);
  const teamOf = (c: Cell) => subteamLabel(Math.floor(c.cellId / arenaSize));
  const arenaWho = (c: Cell) => (c.cellId === session.localPlayerCellId ? t('socYou') : (c.nameVisibilityType !== 'HIDDEN' && c.gameName) || teamOf(c));
  const revealGroups: RevealGroup[] | undefined =
    reveal && arenaMode ? subteams.map((g) => ({ team: g.index, title: g.mine ? t('csYourTeam') : subteamLabel(g.index), list: reveal.filter((r) => g.cells.some((c) => c.cellId === r.cellId)) })).filter((g) => g.list.length) : undefined;
  const strip = arenaMode ? { mine: [], theirs: [] } : banSlots(session);
  const active = actingCells(session);
  const blocked = unavailable(session);
  const braveryOn = arenaMode && turn?.kind === 'pick';
  const noBan = turn?.kind === 'ban' && noBanFor === turn.action.id;
  const aimChamp = !aim ? 0 : aim.kind !== 'intent' || aim.action.championId > 0 ? aim.action.championId : Math.max(0, local?.championPickIntent ?? 0);
  const highlighted = noBan ? NO_BAN : aim && ((allowed.includes(aimChamp) && !blocked.has(aimChamp)) || (braveryOn && aimChamp === BRAVERY)) ? aimChamp : 0;
  const wants = allyWants(session);
  const owned = new Set((lcu.gridChampions.value.data ?? []).filter((c) => c.owned || c.rented || c.freeToPlayForQueue).map((c) => c.id));
  const gridIds = [...new Set([...(turn ? allowed : (lcu.pickable.value.data ?? [])), ...[...blocked.keys()].filter((id) => turn?.kind === 'ban' || !owned.size || owned.has(id))])];
  const banWarn = turn?.kind === 'ban' && highlighted > 0 && wants.has(highlighted);
  const phaseKey = PHASE_TEXT[phase];
  const total = Math.max(1, Math.round((session.timer?.totalTimeInPhase ?? 0) / 1000));
  const left = session.timer?.isInfinite ? 1 : Math.min(1, seconds / total);
  const allyName = (c: Cell) => c.gameName || t('csAlly');
  const roleOf = (c: Cell) => {
    const key = positionKey((c.assignedPosition ?? '').toUpperCase());
    return key ? ` · ${t(key)}` : '';
  };
  const rounds = arenaMode ? arenaPickOrder(session, arenaSize) : [];
  const nowTeams = (rounds.find((r) => r.state === 'now')?.teams ?? []).map(subteamLabel).join(' · ');
  const phaseLabel = phase === 'waiting' && acting && nowTeams ? nowTeams : phase === 'waiting' && acting ? (acting.foe ? t('csFoePicking') : `${allyName(acting.cell)} ${t('csIsPicking')}`) : phaseKey ? t(phaseKey) : null;
  const rawPhase = session.timer?.phase;
  const starting = rawPhase === 'GAME_STARTING';
  const title = reveal
    ? t('csTitleReveal')
    : rawPhase === 'PLANNING'
      ? t('csTitlePlanning')
      : rawPhase === 'FINALIZATION'
        ? seconds > 0 && seconds <= 3 && !session.timer?.isInfinite
          ? String(seconds)
          : t('csTitleFinal')
        : rawPhase === 'BAN_PICK'
          ? t(banning ? 'csTitleBan' : 'csTitlePick')
          : starting
            ? t('csTitleStarting')
            : null;

  const assigned = (local?.assignedPosition ?? '').toUpperCase();
  const favorites = new Map((lcu.gridChampions.value.data ?? []).map((c) => [c.id, c.positionsFavorited ?? []]));
  for (const [id, lanes] of favOverrides) favorites.set(id, lanes);
  const quitButton = (session as Session & { showQuitButton?: boolean }).showQuitButton ? (
    <button type="button" class="rlc-button" data-variant="danger" disabled={quit.pending} onClick={() => quit.run()}>
      {t('quitSelect')}
    </button>
  ) : null;

  const dodgeButton =
    prefs.value.dodge && dodgeAvailable() && session.timer?.phase !== 'GAME_STARTING' ? (
      <button type="button" class="rlc-button" data-variant="danger" disabled={leave.pending} onClick={() => setDodging(true)}>
        {t('csDodge')}
      </button>
    ) : null;

  const mainAction =
    turn && turn.kind !== 'intent' && !cardTurn ? (
      <button type="button" class="rlc-button rlc-cs-lock" data-variant="primary" data-kind={turn.kind} disabled={!highlighted || commit.pending || hover.pending} onClick={() => commit.run(turn.action.id, highlighted)}>
        {turn.kind === 'ban' ? t(noBan ? 'csBanNone' : 'banAction') : t('csLock')}
      </button>
    ) : null;

  const stageId = stage.id;
  const stageSub =
    stage.mode === 'ban'
      ? t(stageId ? 'banAction' : 'csTitleBan')
      : stage.mode === 'banned'
        ? t('csBannedByYou')
        : braveShow
          ? `${arenaWho(braveShow)} ${t('csWentBravery')}${braveShow.cellId === session.localPlayerCellId ? '' : ` · ${teamOf(braveShow)}`}`
          : justLocked && arenaMode
            ? `${arenaWho(justLocked.cell)} ${t('csLockedIn')} · ${teamOf(justLocked.cell)}${crowdIds.includes(justLocked.cell.championId) ? ` · ${t('csCrowdFavorite')}` : ''}`
            : justLocked
          ? `${justLocked.foe ? foeName(justLocked.cell, justLocked.index) : allyName(justLocked.cell)} ${t('csLockedIn')}${roleOf(justLocked.cell)}`
          : watch
            ? arenaMode
              ? ''
              : watch.foe
              ? t('csEnemyTeam')
              : `${allyName(watch.cell)} ${t('csIsPicking')}${roleOf(watch.cell)}`
            : previewing
              ? ''
              : locked || braveLocked
                ? t('csLockedYou')
                : turn?.kind === 'pick'
                  ? t('phasePick')
                  : shown
                    ? t('csIntent')
                    : '';
  const stageName = stage.mode === 'ban' && !stageId ? t('csBanAsk') : (brave || braveShow) && !previewing ? t('csBravery') : watch && arenaMode && !stageId ? '' : watch?.foe ? '? ? ?' : (stageId && champions.get(stageId)?.name) || '';
  const crowd = arenaMode ? new Set(crowdIds) : undefined;
  const skins = lcu.skins.value.data ?? [];
  const chosen = locked && local ? skinOf(skins, pick ?? local.selectedSkinId) : undefined;
  const skin = previewing || justLocked ? undefined : chosen;
  const solo = gridless && !arenaMode && session.theirTeam.length === 0;
  const flightSnap: FlightSnapshot | null = gridless
    ? { me: session.localPlayerCellId, cells: session.myTeam.map((c) => [c.cellId, c.championId]), bench: ((session.benchChampions ?? []) as Array<{ championId: number }>).map((b) => b.championId), cards: dealt ? subset : [] }
    : null;

  return (
    <section
      ref={sectionRef}
      class="rlc-champselect"
      data-phase={phase}
      data-grid={gridOpen || dealt ? 'open' : undefined}
      data-gridless={gridless ? 'true' : undefined}
      data-ban={banning || reveal ? 'true' : undefined}
      data-reveal={reveal ? 'true' : undefined}
      data-turn={turn && turn.kind !== 'intent' ? 'true' : undefined}
      data-stage={stage.mode}
      data-lockfx={lockFx ? (hasMap ? 'dive' : 'now') : undefined}
      data-arena={arenaMode ? 'true' : undefined}
      data-favintro={favIntro ? 'true' : undefined}
      data-exit={starting ? 'true' : undefined}
      data-scene={sceneIntro && mapShown ? 'intro' : undefined}
      data-solo={solo ? 'true' : undefined}
      data-view={mapView ? 'map' : undefined}
      data-runes={runesOpen ? prefs.value.runeView : undefined}
    >
      <Safe>
        <Flights snap={flightSnap} sessionId={session.id} champions={champions} />
      </Safe>
      {mapView ? null : stageSkin ? <Crossfade src={splash} class="rlc-cs-splash" position="center 15%" /> : (brave || braveShow) && stage.mode !== 'ban' ? <Crossfade src={BRAVERY_BG} class="rlc-cs-splash" position="center 15%" /> : null}
      <i class="rlc-cs-shade" aria-hidden="true" />
      <i class="rlc-cs-foeglow" aria-hidden="true" />
      <i class="rlc-cs-slash" aria-hidden="true" />
      <Safe reset={mapView}>{mapShown ? <MapSide art={mapArt} mapId={flow?.map?.id} cells={myCells} subteams={arenaScene ? subteams : undefined} localCellId={session.localPlayerCellId} champions={champions} name={lcu.name} diving={diving} dim={abyss && dealt} /> : null}</Safe>
      <i class="rlc-cs-heat" aria-hidden="true" />
      <Safe>{turn?.kind === 'pick' ? <PickWave seconds={seconds} /> : null}</Safe>
      {rose && chosen ? (
        <span class="skin-name-text rlc-rose-mirror" aria-hidden="true">
          {chosen.name}
        </span>
      ) : null}
      <Safe reset={phase}>
        <Team cells={myCells} side="mine" title={arenaMode ? `${t('csYourTeam')} · ${subteamLabel(myTeamIndex)}` : undefined} crowd={crowd} footer={arenaMode ? <ArenaOrder rounds={rounds} mine={myTeamIndex} /> : null} active={active} left={left} intents={intents} localCellId={session.localPlayerCellId} champions={champions} spells={spells} name={lcu.name} splash={lcu.game.splash} rankQueue={rankedQueueOf(lcu.gameflowSession.value.data?.gameData?.queue?.id) ?? 'RANKED_SOLO_5x5'} menuFor={(c) => (c.cellId === session.localPlayerCellId ? null : <CellActions key={c.cellId} session={session} cell={c} champions={champions} queueId={lcu.gameflowSession.value.data?.gameData?.queue?.id} notify={notify} />)} icons={gridless} />
      </Safe>
      <div class="rlc-cs-center">
        {hasMap ? (
          <div class="rlc-cs-view" role="group" aria-label={t('csViewLabel')}>
            <button type="button" aria-pressed={!mapView} onClick={() => setView('champion')}>
              {t('csViewChampion')}
            </button>
            <button type="button" aria-pressed={mapView} onClick={() => setView('map')}>
              {t('csViewMap')}
            </button>
          </div>
        ) : null}
        <header class="rlc-cs-head" ref={headRef}>
          <p class="rlc-cs-clock">
            {phaseLabel ? <span class="rlc-cs-phase">{phaseLabel}</span> : null}
            <span>
              <span class="rlc-cs-timer">{seconds}</span> s
            </span>
          </p>
          {title ? (
            <strong key={title} class="rlc-cs-title">
              {title}
            </strong>
          ) : null}
          <span class="rlc-cs-timebar" aria-hidden="true">
            <i style={{ transform: `scaleX(${left})` }} />
          </span>
          <BanStrip slots={strip} champions={champions} flying={reveal} />
          {arenaMode && phase !== 'finalization' && !starting ? <CrowdFavs ids={crowdIds} champions={champions} taken={blocked} /> : null}
          {gridless ? <Bench session={session} champions={champions} subset={subset} pickable={lcu.pickable.value.data ?? null} readOnly={cardTurn} /> : null}
        </header>
        <div class="rlc-cs-nameplate">
          <small class="rlc-cs-stage-sub" data-empty={stageSub && (stageName || !mapShown) ? undefined : 'true'}>
            {stageSub || ' '}
          </small>
          <h1 key={justLocked ? `lock-${justLocked.cell.cellId}` : 'name'} class="rlc-cs-champ-name" data-empty={stageName ? undefined : 'true'} aria-hidden={stageName ? undefined : 'true'}>
            {stageName || ' '}
          </h1>
          <i class="rlc-cs-stage-line" aria-hidden="true" />
          {watch?.foe && !arenaMode ? (
            <p class="rlc-cs-skin-name">{t('csFoeHidden')}</p>
          ) : chosen && !chosen.isBase ? (
            <p class="rlc-cs-skin-name" data-empty={skin ? undefined : 'true'} aria-hidden={skin ? undefined : 'true'}>
              {chosen.name}
            </p>
          ) : null}
        </div>
        {dealt ? <SubsetCards ids={subset} champions={champions} splash={lcu.game.splash} disabled={commit.pending} onHover={setPreview} onPick={(id) => commit.run(turn.action.id, id)} /> : null}
        {cardTurn ? null : gridOpen ? (
          <Drawer onClose={() => setDrawerOpen(false)} tools={<GridControls {...gridControls} />}>
            <ChampionGrid
              query={gridControls.query}
              order={gridControls.order}
              mastery={mastery}
              ids={gridIds}
              blocked={blocked}
              wanted={turn?.kind === 'ban' ? wants : undefined}
              crowd={crowd}
              bravery={braveryOn ? { selected: highlighted === BRAVERY, onPick: () => hover.run(turn!.action.id, BRAVERY) } : undefined}
              none={turn?.kind === 'ban' ? { selected: noBan, onPick: () => setNoBanFor(turn.action.id) } : undefined}
              champions={champions}
              selected={highlighted}
              lanes={lanes}
              favorites={favorites}
              initialLane={(LANES as readonly string[]).includes(assigned) ? (assigned as Lane) : null}
              onFavorite={(id, lane) => favorite.run(id, lane)}
              onHover={setPreview}
              onPick={(id) => {
                setNoBanFor(null);
                if (aim) hover.run(aim.action.id, id);
              }}
            />
          </Drawer>
        ) : (
          <>
            {gridless ? null : (
              <button type="button" class="rlc-button rlc-cs-reopen" data-variant="pill" onClick={() => setDrawerOpen(true)}>
                {t('csDrawerOpen')}
              </button>
            )}
            <Safe>{local ? <SkinCarousel skins={skins} me={local} rose={rose} pick={pick} onPick={setRosePick} /> : null}</Safe>
          </>
        )}
        <Safe>
          {reveal ? <BanReveal key={reveal.map((r) => r.championId).join('-')} bans={reveal} champions={champions} groups={revealGroups} /> : null}
          {favIntro ? <CrowdIntro ids={crowdIds} champions={champions} /> : null}
          {braveShow && prefs.value.motion === 'full' ? <BraveReel key={braveShow.cellId} champions={champions} seed={braveShow.cellId} /> : null}
        </Safe>
      </div>
      <Safe reset={phase}>
        {arenaMode ? (
          <ArenaTeams subteams={subteams.filter((g) => !g.mine)} champions={champions} bans={arenaBanMap ?? new Map()} active={active} left={left} crowd={crowd} rolling={braveShow?.cellId} />
        ) : solo ? null : (
          <Team cells={session.theirTeam} side="theirs" active={active} left={left} localCellId={-1} champions={champions} spells={spells} name={lcu.name} splash={lcu.game.splash} />
        )}
      </Safe>
      <Safe>
        <SwapCards session={session} champions={champions} />
      </Safe>
      <footer class="rlc-cs-bar">
        <Safe reset={phase}>
          {local ? (
            <Loadout
              me={local}
              spells={spells}
              gameMode={lcu.gameflowSession.value.data?.gameData?.queue?.gameMode ?? null}
              pageName={lcu.currentPerkPage.value.data?.name ?? null}
              keystone={lcu.currentPerkPage.value.data?.selectedPerkIds?.[0]}
              onRunes={setRunesTab}
              summonerId={lcu.chatMe.value.data?.summonerId}
              runes={rules.runes}
              ward={rules.ward}
            />
          ) : null}
        </Safe>
        {local && locked && skins.some((s) => s.unlocked) ? (
          <button type="button" class="rlc-button rlc-cs-skin-chip" data-variant="pill" aria-pressed={!gridOpen} onClick={() => setDrawerOpen(false)}>
            {t('tabSkins')}
            {skin ? <small>{skin.name}</small> : null}
          </button>
        ) : null}
        <Safe>
          <Voice lcu={lcu} names={voiceNames} selfIds={local ? voiceIds(local) : undefined} />
        </Safe>
        <div class="rlc-cs-action">
          {banWarn ? (
            <p class="rlc-cs-warn" role="alert">
              {t('csBanAllyWarn')}
            </p>
          ) : null}
          {quitButton}
          {dodgeButton}
          {mainAction}
          {locked && !mainAction && !gridless ? <span class="rlc-cs-locked">{t('csLockedYou')} ✓</span> : null}
        </div>
      </footer>
      {dodging ? (
        <Confirm
          message={t('csDodgeConfirm')}
          confirmLabel={t('csDodge')}
          onConfirm={() => {
            setDodging(false);
            leave.run();
          }}
          onCancel={() => setDodging(false)}
        />
      ) : null}
      <i class="rlc-cs-flash" aria-hidden="true" />
      <Safe>{runesOpen ? <RuneEditor key={runesTab ?? ''} lcu={lcu} mode="overlay" initialTab={runesTab ?? 'editor'} reco={reco} onClose={() => setRunesOpen(false)} /> : null}</Safe>
    </section>
  );
}

const EMPTY = new Map<number, never>();

function useHeadHeight(section: { current: HTMLElement | null }, head: { current: HTMLElement | null }, on: boolean) {
  useLayoutEffect(() => {
    const box = section.current;
    const el = head.current;
    if (!on || !box || !el) return;
    const set = () => box.style.setProperty('--cs-head-h', `${Math.ceil(el.offsetTop + el.offsetHeight)}px`);
    set();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(set);
    watch.observe(el);
    return () => watch.disconnect();
  }, [on]);
}

function useLastSession(state: { status: string; data: Session | null }): Session | null {
  const last = useRef<Session | null>(null);
  if (state.data) last.current = state.data;
  else if (state.status !== 'unavailable') last.current = null;
  return state.data ?? last.current;
}

function useLoaded<T>(load: () => Promise<T>, fallback: T, deps: unknown[] = [load]): T {
  const [value, setValue] = useState<T>(fallback);
  useEffect(() => {
    let live = true;
    void load().then((v) => live && setValue(v)).catch(() => {});
    return () => void (live = false);
  }, deps);
  return value;
}

function useSelectClock(session: Session | null): number {
  const timer = session?.timer;
  const left = timer?.adjustedTimeLeftInPhase ?? 0;
  const at = useMemo(() => ((timer?.internalNowInEpochMs ?? 0) > 0 ? timer!.internalNowInEpochMs : Date.now()), [left, timer?.phase, timer?.internalNowInEpochMs]);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!timer || timer.isInfinite) return;
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [timer?.isInfinite, !!timer]);
  return remainingSeconds(left, at, Date.now());
}

export const MAP_INTRO_MS = 3800;
export const INTRO_MIN_SECONDS = 12;

export const DIVE_MS = 1500;

export const LOCK_FX_MS = 1000;

type StageMode = 'dim' | 'ban' | 'banned' | 'full' | 'foe' | 'foefull';

export const START_NOTICE_MS = 4000;
let startNoticeRoom = '';
