import { Voice } from './Voice';
import { ModeEmblem } from '../modes/Emblems';
import { queueGroup, queueLabel, type ModeGroupId } from '../modes/queues';
import type { ComponentChildren } from 'preact';
import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
import { prefs } from '../../shell/prefs';
import { t } from '../../i18n';
import type { Lcu } from '../../lcu';
import { request } from '../../lcu/request';
import { Confirm } from '../../shell/overlays/Confirm';
import { rankedQueueOf } from '../../ui/Rank';
import { useAction } from '../../ui/useAction';
import { BotPicker, useBots } from './BotPicker';
import { formatClock, useClock } from './format';
import { leaveLobby } from './leave';
import { FRIEND_DRAG, InviteFriends } from './InviteFriends';
import { Invites } from './Invites';
import { MemberMenu, type MenuItem } from './MemberMenu';
import { openProfile } from '../../shell/nav';
import { arenaTeams, Column, Invited, Stage, type Participant } from './Stage';
import { arenaTeamSize } from '../champselect/logic';
import { QuickPlayEditor, quickPlayProblem, SlotStrip } from './QuickPlay';
import type { Champion } from '../../data/gamedata';
import { roseFindMatchHover } from '../../plugins/rose';
import { ME, useBanners, useNames, type Seat } from '../../endfield/lobby/banners';
import { LobbyTools } from '../../endfield/lobby/LobbyTools';
import { MusicTool } from '../../endfield/lobby/MusicTool';
import type { AudioDoc } from '../../shell/sound';
import { BannerPicker } from '../../endfield/lobby/BannerPicker';
import { PlatePeek } from '../../endfield/lobby/PlatePeek';
import { useFlip } from '../../endfield/lobby/useFlip';
import { Safe } from '../../shell/Boundary';

const MEMBERS = '/lol-lobby/v2/lobby/members';

export const lobbyPanelOpen = signal(false);

function seatsOf(data: Lcu['lobby']['value']['data'], botName: (m: Participant) => string, names: Map<string, string>): Seat[] {
  if (!data) return [];
  const config = data.gameConfig;
  if (!config.isCustom && config.gameMode === 'CHERRY') return [];
  const local = data.localMember;
  const members = config.isCustom ? [...config.customTeam100, ...config.customTeam200] : data.members;
  return members.map((m) => ({
    key: m.puuid || m.botUuid,
    who: m.summonerId === local.summonerId ? ME : m.isBot ? botName(m) : m.summonerName || names.get(m.puuid) || '',
  }));
}

export function Lobby({ lcu, onModes }: { lcu: Lcu; onModes: () => void }) {
  const [panel, setPanel] = useState<null | 'invite' | { botTeam: number } | { qp: 0 | 1 }>(null);
  const [dropping, setDropping] = useState(false);
  const [champions, setChampions] = useState<Map<number, Champion>>(new Map());
  const quickPlay = lcu.lobby.value.data?.gameConfig.showQuickPlaySlotSelection === true;
  useEffect(() => {
    lobbyPanelOpen.value = panel !== null;
    return () => void (lobbyPanelOpen.value = false);
  }, [panel !== null]);
  useEffect(() => {
    if (!quickPlay) return;
    let live = true;
    void lcu.game.champions().then((m) => live && setChampions(m));
    return () => void (live = false);
  }, [quickPlay]);
  const [kicking, setKicking] = useState<Participant | null>(null);
  const [blocking, setBlocking] = useState<Participant | null>(null);
  const [requested, setRequested] = useState<Set<string>>(() => new Set());
  const bots = useBots(lcu.lobby.value.data?.gameConfig.isCustom === true, lcu.game);
  const switchTeam = useAction((team: number) => request('POST', `/lol-lobby/v2/lobby/team/TEAM${team === 100 ? 1 : 2}`));
  const moveTo = useAction((subteamIndex: number, intraSubteamPosition: number) => request('PUT', '/lol-lobby/v2/lobby/subteamData', { subteamIndex, intraSubteamPosition }));
  const data = lcu.lobby.value.data;
  const section = useRef<HTMLElement>(null);
  const botName = (m: Participant) => bots.find((b) => b.id === m.botChampionId)?.name ?? t('bot');
  const names = useNames(data ? data.members.filter((m) => !m.isBot && !m.summonerName).map((m) => m.puuid) : [], lcu.name);
  const banners = useBanners(seatsOf(data, botName, names));
  useFlip(section);
  if (!data)
    return (
      <section class="rlc-lobby" ref={section} data-ef-tools="">
        <LobbyTools canInvite={false} inviteLabel={t('invite')} onInvite={() => {}}>
          <Safe>
            <MusicTool doc={lcu.audioSettings.value.data as AudioDoc | null} />
          </Safe>
        </LobbyTools>
        <Safe>
          <PlatePeek lobby={section} />
        </Safe>
      </section>
    );

  const local = data.localMember;
  const config = data.gameConfig;
  const leader = local.isLeader;
  const canInvite = leader || local.allowedInviteOthers;
  const isLocal = (m: Participant) => m.summonerId === local.summonerId;

  const searching = lcu.search.value.data?.isCurrentlyInQueue === true;
  const friends = new Set((lcu.friends.value.data ?? []).map((f) => f.puuid));
  const nameOf = (m: Participant) => m.summonerName || names.get(m.puuid) || '';
  const befriend = (m: Participant) =>
    void request('POST', '/lol-chat/v2/friend-requests', { direction: 'out', puuid: m.puuid })
      .then(() => {
        setRequested((s) => new Set(s).add(m.puuid));
        window.Toast?.success(t('pgFriendSent'));
      })
      .catch(() => {});
  const actionsFor = (m: Participant, team: number = m.teamId): MenuItem[] => {
    if (m.isBot) return leader ? [{ label: t('removeBot'), run: () => void request('DELETE', `/lol-lobby/v1/lobby/custom/bots/${encodeURIComponent(m.summonerInternalName || 'bot')}/${encodeURIComponent(m.botUuid)}/${team}`).catch(() => {}) }] : [];
    if (isLocal(m)) return [];
    const friend = friends.has(m.puuid) || requested.has(m.puuid) ? [] : [{ label: t('sendFriendRequest'), run: () => befriend(m) }];
    const profile = { label: t('viewProfile'), run: () => openProfile(m.puuid) };
    if (leader && !searching)
      return [
        { label: t('promote'), run: () => void request('POST', `${MEMBERS}/${m.summonerId}/promote`).catch(() => {}) },
        { label: t('kick'), run: () => setKicking(m) },
        ...friend,
        m.allowedInviteOthers
          ? { label: t('revokeInvite'), run: () => void request('POST', `${MEMBERS}/${m.summonerId}/revoke-invite`).catch(() => {}) }
          : { label: t('grantInvite'), run: () => void request('POST', `${MEMBERS}/${m.summonerId}/grant-invite`).catch(() => {}) },
        profile,
      ];
    return [...friend, { label: t('blockPlayer'), run: () => setBlocking(m) }, profile];
  };
  const memberMenu = (m: Participant, team: number = m.teamId) => (leader && !isLocal(m) ? <MemberMenu items={actionsFor(m, team)} /> : null);

  const inviteSlot =
    leader || local.allowedInviteOthers ? (
      <button type="button" class="rlc-col-invite" onClick={() => setPanel('invite')}>
        + {t('invite')}
      </button>
    ) : null;

  const queue = lcu.queues.value.data?.find((q) => q.id === config.queueId);
  const queueName = queue ? queueLabel(queue) : '';
  const column = (m: Participant | null, key: string, empty: ComponentChildren, team?: number) => (
    <Column
      key={m ? m.puuid || m.botUuid : key}
      member={m}
      profile={lcu.profile}
      name={lcu.name}
      splash={lcu.game.splash}
      isLocal={m ? isLocal(m) : false}
      showPositions={!config.isCustom && config.showPositionSelector}
      scarce={data.scarcePositions ?? []}
      forceScarce={config.shouldForceScarcePositionSelection === true}
      primaryOnly={data.members.length >= 5}
      label={m?.isBot ? botName(m) : undefined}
      banner={m ? banners.get(m.puuid || m.botUuid) : undefined}
      peek={m && !m.isBot ? m.puuid : undefined}
      editPositions={m ? isLocal(m) : false}
      rankQueue={rankedQueueOf(config.queueId)}
      menu={m ? (isLocal(m) && banners.has(m.puuid || m.botUuid) ? <BannerPicker /> : memberMenu(m, team)) : null}
      actions={m ? actionsFor(m, team) : undefined}
      empty={empty}
      searching={searching}
      slots={quickPlay && m && !m.isBot ? <SlotStrip slots={m.playerSlots} champions={champions} onEdit={isLocal(m) ? (i) => setPanel({ qp: i }) : undefined} /> : undefined}
    />
  );

  let stage: ComponentChildren;
  let bar: ComponentChildren;
  let toolInvite = false;
  if (config.isCustom) {
    const size = Math.max(1, config.numPlayersPerTeam);
    const same = (a: Participant, b: Participant) => (a.puuid !== '' && a.puuid === b.puuid) || a.summonerId === b.summonerId;
    const localTeam = config.customTeam100.some((m) => same(m, local)) ? 100 : config.customTeam200.some((m) => same(m, local)) ? 200 : 0;
    const band = (team: 100 | 200, members: Participant[]) => (
      <Stage band={team === 100 ? 'blue' : 'red'}>
        {Array.from({ length: Math.max(size, members.length) }, (_, i) =>
          column(
            members[i] ?? null,
            `${team}-${i}`,
            <>
              {localTeam !== team ? (
                <button type="button" disabled={switchTeam.pending} onClick={() => switchTeam.run(team)}>
                  {t('switchTeam')}
                </button>
              ) : null}
              {leader ? (
                <button type="button" onClick={() => setPanel({ botTeam: team })}>
                  {t('addBot')}
                </button>
              ) : null}
            </>,
            team,
          ),
        )}
      </Stage>
    );
    const spectators = config.customSpectators.length;
    toolInvite = !!inviteSlot;
    stage = (
      <>
        {band(100, config.customTeam100)}
        {band(200, config.customTeam200)}
      </>
    );
    bar = (
      <LobbyBar
        lcu={lcu}
        title={config.customLobbyName}
        subtitle={[queueName, spectators === 1 ? t('spectatorOne') : spectators > 1 ? `${spectators} ${t('spectatorMany')}` : ''].filter(Boolean).join(' · ')}
        leader={leader}
        start={leader ? { label: t('start'), path: '/lol-lobby/v1/lobby/custom/start-champ-select', enabled: true } : null}
      >
        {inviteSlot}
      </LobbyBar>
    );
  } else {
    const arena = config.gameMode === 'CHERRY';
    if (arena) {
      const size = arenaTeamSize(config.queueId);
      stage = (
        <div class="rlc-arena" data-size={size}>
          {arenaTeams(data.members, config.maxLobbySize, size).map((row, ti) => {
            const label = `${t('arenaTeam')} ${ti + 1}`;
            return (
              <section key={ti} class="rlc-arena-team" aria-label={label} data-mine={row.some((m) => m && isLocal(m)) ? 'true' : undefined}>
                <header class="rlc-arena-head">
                  <span>{label}</span>
                  <small>
                    {row.filter(Boolean).length}/{size}
                  </small>
                </header>
                <div class="rlc-arena-slots">
                  {row.map((m, pi) =>
                    column(
                      m,
                      `arena-${ti}-${pi}`,
                      <button type="button" disabled={moveTo.pending} onClick={() => moveTo.run(ti + 1, pi + 1)}>
                        {t('arenaMoveHere')}
                      </button>,
                    ),
                  )}
                </div>
              </section>
            );
          })}
        </div>
      );
    } else {
      const slots = Array.from({ length: Math.max(config.maxLobbySize, data.members.length) }, (_, i) => data.members[i] ?? null);
      const pending = (data.invitations ?? []).filter((v) => v.state === 'Pending' && !data.members.some((m) => m.puuid === v.toPuuid));
      toolInvite = !!inviteSlot && slots.some((m) => !m);
      stage = (
        <Stage>
          {slots.map((m, i) => {
            const invite = pending[i - data.members.length];
            return column(
              m,
              `empty-${i}`,
              invite ? (
                <>
                  <Invited invite={invite} name={lcu.name} />
                  {inviteSlot}
                </>
              ) : (
                inviteSlot
              ),
            );
          })}
        </Stage>
      );
    }
    bar = (
      <LobbyBar
        lcu={lcu}
        title={queueName}
        subtitle={quickPlay ? (quickPlayProblem(data.restrictions, data.scarcePositions) ?? undefined) : undefined}
        onTitle={leader ? onModes : undefined}
        leader={leader}
        partyType={data.partyType}
        start={leader ? { label: t('findMatch'), path: '/lol-lobby/v2/lobby/matchmaking/search', enabled: data.canStartActivity && !(quickPlay && quickPlayProblem(data.restrictions, data.scarcePositions)) } : null}
      >
        {arena && (leader || local.allowedInviteOthers) ? (
          <button type="button" class="rlc-button" data-variant="pill" onClick={() => setPanel('invite')}>
            + {t('invite')}
          </button>
        ) : null}
      </LobbyBar>
    );
  }

  return (
    <section
      class="rlc-lobby"
      ref={section}
      data-ef-tools=""
      data-custom={config.isCustom ? 'true' : undefined}
      data-enter={prefs.value.lobbyAnim && prefs.value.motion !== 'off' ? 'true' : undefined}
      data-drop={dropping ? 'true' : undefined}
      onDragOver={(e) => {
        if (!canInvite || !e.dataTransfer?.types.includes(FRIEND_DRAG)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        if (!dropping) setDropping(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setDropping(false)}
      onDrop={(e) => {
        setDropping(false);
        const id = Number(e.dataTransfer?.getData(FRIEND_DRAG));
        if (!canInvite || !id) return;
        e.preventDefault();
        if (!data.members.some((m) => m.summonerId === id)) void request('POST', '/lol-lobby/v2/lobby/invitations', [{ toSummonerId: id }]).catch(() => {});
      }}
    >
      {stage}
      {bar}
      {panel === 'invite' ? (
        <InviteFriends
          friends={lcu.friends.value.data ?? []}
          groups={lcu.friendGroups.value.data ?? []}
          me={lcu.chatMe.value.data}
          memberIds={data.members.map((m) => m.summonerId)}
          exclude={new Set(data.members.map((m) => m.puuid))}
          onClose={() => setPanel(null)}
        />
      ) : null}
      {panel && typeof panel === 'object' && 'qp' in panel ? <QuickPlayEditor lcu={lcu} slots={local.playerSlots} queueId={config.queueId} summonerId={local.summonerId} initial={panel.qp} scarce={data.scarcePositions} onClose={() => setPanel(null)} /> : null}
      {panel && typeof panel === 'object' && 'botTeam' in panel ? <BotPicker bots={bots} teamId={panel.botTeam} onClose={() => setPanel(null)} /> : null}
      {kicking ? (
        <Confirm
          message={`${t('kickConfirm')} ${nameOf(kicking)}`}
          confirmLabel={t('kick')}
          onConfirm={() => {
            void request('POST', `${MEMBERS}/${kicking.summonerId}/kick`).catch(() => {});
            setKicking(null);
          }}
          onCancel={() => setKicking(null)}
        />
      ) : null}
      {blocking ? (
        <Confirm
          message={`${t('blockConfirm')} ${nameOf(blocking)}`}
          confirmLabel={t('blockPlayer')}
          onConfirm={() => {
            void request('POST', '/lol-chat/v1/blocked-players', { summonerId: blocking.summonerId, puuid: blocking.puuid }).catch(() => {});
            setBlocking(null);
          }}
          onCancel={() => setBlocking(null)}
        />
      ) : null}
      <LobbyTools canInvite={toolInvite} inviteLabel={t('invite')} onInvite={() => setPanel('invite')}>
        <Safe>
          <MusicTool doc={lcu.audioSettings.value.data as AudioDoc | null} />
        </Safe>
      </LobbyTools>
      <Safe>
        <PlatePeek lobby={section} />
      </Safe>
    </section>
  );
}

export function lobbyEmblem(lcu: Lcu): ModeGroupId {
  const config = lcu.lobby.value.data?.gameConfig;
  const q = lcu.queues.value.data?.find((x) => x.id === config?.queueId);
  if (q) return queueGroup(q);
  const mode = config?.gameMode ?? '';
  return mode === 'ARAM' || mode.startsWith('KIWI') ? 'aram' : mode === 'CLASSIC' || mode === 'SWIFTPLAY' ? 'sr' : 'other';
}

interface BarProps {
  lcu: Lcu;
  title: string;
  subtitle?: string;
  onTitle?: () => void;
  leader: boolean;
  partyType?: string;
  start: { label: string; path: string; enabled: boolean } | null;
  children?: ComponentChildren;
}

export function LobbyBar({ lcu, title, subtitle, onTitle, leader, partyType, start, children }: BarProps) {
  const leave = useAction(() => leaveLobby(lcu));
  const begin = useAction((path: string) => request('POST', path));
  const cancel = useAction(() => request('DELETE', '/lol-lobby/v2/lobby/matchmaking/search'));
  const party = useAction((type: string) => request('PUT', '/lol-lobby/v2/lobby/partyType', type));
  const search = lcu.search.value.data;
  const searching = search?.isCurrentlyInQueue === true;
  const clock = useClock(search?.timeInQueue ?? 0, searching);
  const error = search?.errors?.[0];

  return (
    <div class="rlc-bar-wrap">
      {error ? (
        <div class="rlc-bar-error" role="status">
          {error.message}
          {error.penaltyTimeRemaining > 0 ? <strong> {formatClock(error.penaltyTimeRemaining)}</strong> : null}
        </div>
      ) : null}
      <div class="rlc-bar">
        {onTitle && !searching ? (
          <button type="button" class="rlc-bar-mode" aria-label={`${t('changeMode')}: ${title}`} title={title} onClick={onTitle}>
            <ModeEmblem id={lobbyEmblem(lcu)} />
            <span class="rlc-bar-caret" aria-hidden="true">▾</span>
          </button>
        ) : (
          <span class="rlc-bar-mode" aria-hidden="true">
            <ModeEmblem id={lobbyEmblem(lcu)} />
          </span>
        )}
        {subtitle || !onTitle || searching ? (
          <div class="rlc-bar-title">
            {!onTitle || searching ? <span class="rlc-bar-queue">{title}</span> : null}
            {subtitle ? <small>{subtitle}</small> : null}
          </div>
        ) : null}
        {leader && partyType && !searching ? (
          <button type="button" class="rlc-button" data-variant="pill" disabled={party.pending} onClick={() => party.run(partyType === 'open' ? 'closed' : 'open')}>
            {partyType === 'open' ? t('openLobby') : t('closedLobby')}
          </button>
        ) : null}
        {children}
        {!searching ? (
          <button type="button" class="rlc-button" data-variant="danger" disabled={leave.pending} onClick={() => leave.run()}>
            {t('leave')}
          </button>
        ) : null}
        <Invites
          invitations={(lcu.lobby.value.data?.invitations ?? []).filter((v) => v.toPuuid !== lcu.lobby.value.data?.localMember.puuid)}
          name={lcu.name}
          canInvite={leader || lcu.lobby.value.data?.localMember.allowedInviteOthers === true}
        />
        <Voice lcu={lcu} />
        <div class="rlc-bar-end">
          {searching ? (
            <>
              <span class="rlc-bar-clock">{formatClock(clock)}</span>
              <small>
                {formatClock(search?.estimatedQueueTime ?? 0)} {t('estimated')}
              </small>
              {leader ? (
                <button type="button" class="rlc-button" disabled={cancel.pending} onClick={() => cancel.run()}>
                  {t('cancel')}
                </button>
              ) : null}
            </>
          ) : start ? (
            <button type="button" class="rlc-button" data-variant="primary" disabled={!start.enabled || begin.pending} onMouseEnter={roseFindMatchHover} onClick={() => begin.run(start.path)}>
              {start.label}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

