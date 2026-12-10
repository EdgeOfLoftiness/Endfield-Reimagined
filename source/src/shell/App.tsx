import { useComputed, type Signal } from '@preact/signals';
import { h, type JSX } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { t, type TextKey } from '../i18n';
import type { Lcu } from '../lcu';
import { request } from '../lcu/request';
import { Honor } from '../screens/honor/Honor';
import { Home } from '../screens/home/Home';
import type { LootTab } from '../screens/collection/Loot';
import { InGame } from '../screens/ingame/InGame';
import { Lobby, lobbyPanelOpen } from '../screens/lobby/Lobby';
import { Unknown } from '../screens/unknown/Unknown';
import { CustomBrowser } from '../screens/modes/CustomBrowser';
import { LAST_QUEUE_KEY, Modes } from '../screens/modes/Modes';
import { queueGroup } from '../screens/modes/queues';
import { applyTheme, mediaUrl } from '../theme/apply';
import type { ThemeEngine } from '../theme/engine';
import { MediaBackground } from '../ui/MediaBackground';
import { opsRequest, profileRequest, storeRequest } from './nav';
import { Rail } from '../ui/Rail';
import { Boundary, RECOVERY, Safe, ScreenBoundary } from './Boundary';
import { enabled, hideRiot, shown as layerShown } from './layer';
import { Confirm } from './overlays/Confirm';
import { InvitationCards } from './overlays/Invitations';
import { QueuePill } from './QueuePill';
import { Rewards } from './overlays/Rewards';
import { ReadyCheckOverlay, ReadyCheckPreview, readyCheckPreview, showReadyCheck } from './overlays/ReadyCheck';
import { screenFor, type Screen } from './router';
import { readSetting } from './storage';
import { prefs, setPrefs } from './prefs';
import { freezeRiot, isLite, liteAuto } from './perf';
import { ChatDock } from '../screens/social/Chat';
import { ContextChat, roomChatOpen, type RoomJoin } from '../screens/social/ContextChat';
import { openParty } from '../screens/social/FriendCard';
import { canWatch, watchFriend } from '../screens/social/spectate';
import { SpectateNotice } from '../screens/social/SpectateNotice';
import { ClientHealthNotice, useHealthWatch } from './ClientHealth';
import { MemberMenu } from '../screens/lobby/MemberMenu';
import type { LolChatFriendResource } from '../lcu/types';
import { background, DEFAULT_BG, loadBg } from '../theme/background';
import { MoveFriend, RightColumn } from './RightColumn';
import { SpotifyWidget } from '../plugins/SpotifyWidget';
import { pendingClaims } from '../screens/events/data';
import { idle, lazyView } from './lazy';
import { useBackground } from './useBackground';
import { useSound } from './sound';
import { Ops } from '../endfield/ops/Ops';
import { useLpWatch } from '../endfield/home/lpWatch';
import { Notices } from '../endfield/celebrate/Celebrations';
import { operatorName } from '../endfield/rank/RankNotices';
import { WindowBar } from './WindowBar';
import { bootStatus, hideBoot } from './boot';
import { exposeShell } from './devhook';

const ChampSelect = lazyView(() => import('../screens/champselect/ChampSelect').then((m) => m.ChampSelect));
const PostGame = lazyView(() => import('../screens/postgame/PostGame').then((m) => m.PostGame));
const Collection = lazyView(() => import('../screens/collection/Collection').then((m) => m.Collection));
const Loot = lazyView(() => import('../screens/collection/Loot').then((m) => m.Loot));
const Settings = lazyView(() => import('../screens/settings/Settings').then((m) => m.Settings));
const Profile = lazyView(() => import('../screens/profile/Profile').then((m) => m.Profile));
const Store = lazyView(() => import('../screens/store/Store').then((m) => m.Store));
const Events = lazyView(() => import('../screens/events/Events').then((m) => m.Events));
const Clash = lazyView(() => import('../screens/clash/Clash').then((m) => m.Clash));
const NEXT: Partial<Record<string, { preload: () => Promise<void> }>> = { Lobby: ChampSelect, Matchmaking: ChampSelect, ReadyCheck: ChampSelect, InProgress: PostGame, WaitingForStats: PostGame, PreEndOfGame: PostGame };

const RAIL: Partial<Record<Screen, TextKey>> = { champselect: 'railChampSelect', ingame: 'railGame', honor: 'railHonor', postgame: 'railPostGame' };

const MAX_DIM = 0.85;
const RIGHT_OPEN_MS = 220;
const RIGHT_CLOSE_MS = 350;
const ENTER_LOBBY_MS = 2500;

export const RIOT_ROOT_ID = 'rcp-fe-viewport-root';

type HomeProps = Parameters<typeof Home>[0];
type LobbyProps = Parameters<typeof Lobby>[0];
interface Screens {
  home?: (props: HomeProps) => JSX.Element;
  lobby?: (props: LobbyProps) => JSX.Element;
  champselect?: (props: { lcu: Lcu }) => JSX.Element;
  ingame?: (props: { lcu: Lcu }) => JSX.Element;
  honor?: (props: { lcu: Lcu }) => JSX.Element;
  postgame?: (props: { lcu: Lcu }) => JSX.Element;
}

export type View = 'profile' | 'collection' | 'loot' | 'events' | 'clash' | 'store' | 'ops' | 'settings';
type Views = Partial<Record<View, (props: { lcu: Lcu }) => JSX.Element>>;
const VIEW_LABEL: Record<View, TextKey> = { profile: 'navProfile', collection: 'navCollection', loot: 'colLoot', events: 'navEvents', clash: 'navClash', store: 'navStore', ops: 'navOps', settings: 'navSettings' };

interface Props {
  root: HTMLElement;
  lcu: Lcu;
  themes: ThemeEngine;
  base: string;
  focused: Signal<boolean>;
  dom: Signal<number>;
  screens?: Screens;
  readyCheckOverlay?: typeof ReadyCheckOverlay;
  views?: Views;
}

export function App({ root, lcu, themes, base, focused, dom, screens = { home: Home, lobby: Lobby, champselect: ChampSelect, ingame: InGame, honor: Honor, postgame: PostGame }, readyCheckOverlay: ReadyCheck = ReadyCheckOverlay, views = {} }: Props) {
  const domVersion = dom.value;
  const csStatus = useComputed(() => lcu.champSelect.value.status);
  const hasLobby = useComputed(() => !!lcu.lobby.value.data);
  const lobbyQueue = useComputed(() => lcu.lobby.value.data?.gameConfig.queueId);
  const flowQueue = useComputed(() => lcu.gameflowSession.value.data?.gameData?.queue?.id);
  const lobbyRoom = useComputed(() => roomKey(lcu.lobby.value.data));
  const champRoom = useComputed(() => (lcu.champSelect.value.data?.isSpectating ? '' : roomKey(lcu.champSelect.value.data?.chatDetails)));
  const eogRoom = useComputed(() => roomKey(lcu.endOfGame.value.data));
  const unread = useComputed(() => (lcu.conversations.value.data ?? []).filter((c) => c.type === 'chat').reduce((n, c) => n + (c.unreadMessageCount ?? 0), 0));
  const lootDot = useComputed(() => (lcu.loot.value.data ?? []).some((l) => l.isNew && l.count > 0 && l.type !== 'CURRENCY'));
  const readyShown = useComputed(() => showReadyCheck(lcu.readyCheck.value));
  const myPuuid = useComputed(() => lcu.chatMe.value.data?.puuid);
  const route = screenFor(lcu.gameflowPhase.value);
  const screen = useHeld(route === 'champselect' && csStatus.value === 'unavailable' ? null : route, RECOVERY.screenHoldMs);
  const phaseName = lcu.gameflowPhase.value.data ?? '';
  const visible = enabled.value && screen !== null;
  const theme = themes.active.value;
  const hide = visible && hideRiot.value;
  const profileReady = lcu.currentSummoner.value.status !== 'loading';
  useEffect(() => {
    if (!enabled.value || (visible && profileReady)) hideBoot();
    else bootStatus(t(visible ? 'bootProfile' : 'bootClient'));
  }, [enabled.value, visible, profileReady]);
  const [confirmClose, setConfirmClose] = useState(false);
  useHealthWatch();
  const [view, setView] = useState<View | null>(null);
  const [rightOpen, setRightOpen] = useState(false);
  const rightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdRight = (open: boolean) => {
    if (rightTimer.current) clearTimeout(rightTimer.current);
    rightTimer.current = setTimeout(() => {
      rightTimer.current = null;
      setRightOpen(open);
    }, open ? RIGHT_OPEN_MS : RIGHT_CLOSE_MS);
  };
  useEffect(() => () => void (rightTimer.current && clearTimeout(rightTimer.current)), []);
  const [chat, setChat] = useState<{ open: boolean; active: string | null }>({ open: false, active: null });
  const [removing, setRemoving] = useState<LolChatFriendResource | null>(null);
  const [moving, setMoving] = useState<LolChatFriendResource | null>(null);
  const [profilePuuid, setProfilePuuid] = useState<string | null>(null);
  const [settingsArea, setSettingsArea] = useState<string | null>(null);
  const [lootStart, setLootStart] = useState<{ tab: LootTab; bannerId: string | null } | null>(null);
  const [storeChampion, setStoreChampion] = useState<number | null>(null);
  const free = screen === 'home' || screen === 'lobby' || screen === 'postgame';
  useEffect(() => {
    if (!free) setView(null);
  }, [free]);
  const shownView = free ? view : null;
  const asked = profileRequest.value;
  useEffect(() => {
    if (!asked) return;
    profileRequest.value = null;
    setProfilePuuid(asked === lcu.chatMe.value.data?.puuid ? null : asked);
    setView('profile');
  }, [asked]);
  const buyChampion = storeRequest.value;
  useEffect(() => {
    if (!buyChampion) return;
    storeRequest.value = null;
    setStoreChampion(buyChampion);
    setView('store');
  }, [buyChampion]);
  const opsTab = opsRequest.value;
  useEffect(() => {
    if (!opsTab) return;
    opsRequest.value = null;
    setPrefs({ opsTab });
    setView('ops');
  }, [opsTab]);
  useEffect(() => {
    const next = NEXT[phaseName];
    if (visible && next) idle(next.preload);
  }, [phaseName, visible]);
  const [atHome, setAtHome] = useState(false);
  useEffect(() => setAtHome(false), [screen]);
  const page: Screen | null = (screen === 'lobby' || screen === 'ingame') && atHome ? 'home' : screen;
  const [claims, setClaims] = useState(0);
  useEffect(() => {
    if (!visible || !free) return;
    let live = true;
    const read = () => void pendingClaims(lcu).then((n) => live && setClaims(n)).catch(() => {});
    read();
    const id = setInterval(read, 600_000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, [visible, free, shownView === 'events']);
  useEffect(() => {
    background.value = loadBg();
  }, []);
  const custom = useBackground(lcu, shownView ?? page ?? '');
  useSound(root, shownView ?? page ?? '', visible, focused.value, lcu.audioSettings.value.data?.data, phaseName);
  useLpWatch(phaseName);
  useEffect(() => {
    if (phaseName === 'TerminatedInError') window.Toast?.error(t('gameError'));
  }, [phaseName]);
  const [panel, setPanel] = useState<null | 'modes' | 'custom'>(null);
  useEffect(() => setPanel(null), [screen, visible]);
  const [entering, setEntering] = useState(false);
  useEffect(() => {
    if (!entering || screen !== 'lobby') return;
    setEntering(false);
    setPanel(null);
    setView(null);
    setAtHome(false);
  }, [entering, screen]);
  useEffect(() => {
    if (!entering) return;
    const id = setTimeout(() => setPanel(null), ENTER_LOBBY_MS);
    return () => clearTimeout(id);
  }, [entering]);
  const readyVisible = visible && readyShown.value;
  const queueId = lobbyQueue.value ?? flowQueue.value;
  const currentQueue = (lcu.queues.value.data ?? []).find((q) => q.id === queueId) ?? null;

  useEffect(() => {
    if (!readyVisible || focused.peek()) return;
    void request('POST', '/riotclient/ux-show').catch(() => {});
    void request('POST', '/riotclient/ux-flash').catch(() => {});
  }, [readyVisible]);

  useLayoutEffect(() => applyTheme(root, theme), [root, theme]);
  const lite = isLite(prefs.value.lite, liteAuto.value);
  useLayoutEffect(() => void (lite ? (root.dataset.lite = '') : delete root.dataset.lite), [root, lite]);
  const motion = lite && prefs.value.motion === 'full' ? 'reduced' : prefs.value.motion;
  useLayoutEffect(() => void (root.dataset.motion = motion), [root, motion]);
  useLayoutEffect(() => void delete root.dataset.glass, [root]);

  const hidden = useRef<{ el: HTMLElement; prev: string } | null>(null);
  const frozen = useRef<{ el: HTMLElement; stop: () => void } | null>(null);
  const sync = (show: boolean, hideIt: boolean) => {
    root.dataset.visible = String(show);
    layerShown.value = show;
    const riot = document.getElementById(RIOT_ROOT_ID);
    const mine = hidden.current;
    if (frozen.current && (frozen.current.el !== riot || !hideIt)) {
      frozen.current.stop();
      frozen.current = null;
    }
    if (riot && hideIt && !frozen.current) frozen.current = { el: riot, stop: freezeRiot(riot, root) };
    if (mine && mine.el !== riot) {
      if (mine.el.isConnected) mine.el.style.visibility = mine.prev;
      hidden.current = null;
    }
    if (!riot) return;
    if (hideIt) {
      hidden.current ??= { el: riot, prev: riot.style.visibility };
      riot.style.visibility = 'hidden';
    } else if (hidden.current) {
      riot.style.visibility = hidden.current.prev;
      hidden.current = null;
    }
  };
  useLayoutEffect(() => sync(visible, hide), [root, visible, hide, domVersion]);
  useLayoutEffect(() => () => sync(false, false), [root]);

  if (import.meta.env.MODE === 'client') {
    exposeShell(lcu, Object.keys(VIEW_LABEL), {
      state: { screen, page, view: shownView, panel, chat, profilePuuid, settingsArea },
      setView: (v) => setView(v as View | null),
      setPanel,
      goHome: () => (setPanel(null), setView(null), setAtHome(true)),
      openChat: (id) => setChat(id ? { open: true, active: id } : (c) => ({ ...c, open: false })),
      openProfile: (puuid) => (setProfilePuuid(puuid), setView('profile')),
      openSettings: (area) => (setSettingsArea(area), setView('settings')),
    });
  }

  if (!visible || screen === null) return null;

  const bare = page === 'home' && !shownView && prefs.value.homeBare;
  const withPanelClose = (items: Array<{ id: string; label: string; active?: boolean; onSelect: () => void }>) =>
    items.map((i) => ({ ...i, onSelect: () => (setPanel(null), i.onSelect()) }));
  const openChat = async (f: LolChatFriendResource) => {
    if (!lcu.conversations.value.data?.some((c) => c.id === f.id)) await request('POST', '/lol-chat/v1/conversations', { id: f.id, type: 'chat' }).catch(() => {});
    setChat({ open: true, active: f.id });
  };
  const partyItem = (f: LolChatFriendResource) => {
    const party = openParty(f, lcu.lobby.value.data?.partyId);
    if (!party) return [];
    const join = () => request('POST', `/lol-lobby/v2/party/${encodeURIComponent(party)}/join`, {}).catch(() => window.Toast?.error(t('joinPartyFailed')));
    return [{ label: t('joinParty'), run: () => void join() }];
  };
  const friendMenu = (f: LolChatFriendResource) => (
    <MemberMenu
      items={[
        { label: t('chatWith'), run: () => void openChat(f) },
        {
          label: t('viewProfile'),
          run: () => {
            setProfilePuuid(f.puuid);
            setView('profile');
          },
        },
        ...(canWatch(f) ? [{ label: t('spectate'), run: () => void watchFriend(lcu, f) }] : []),
        ...partyItem(f),
        ...(lcu.lobby.value.data ? [{ label: t('inviteToLobby'), run: () => void request('POST', '/lol-lobby/v2/lobby/invitations', [{ toSummonerId: f.summonerId }]).catch(() => {}) }] : []),
        { label: t('friendMove'), run: () => setMoving(f) },
        { label: t('removeFriend'), run: () => setRemoving(f) },
      ]}
    />
  );
  const room = page === 'lobby' ? roomOf(lobbyRoom.value, 'customGame') : screen === 'champselect' ? roomOf(champRoom.value, 'championSelect') : screen === 'postgame' ? roomOf(eogRoom.value, 'postGame') : null;
  const roomId = room?.id;
  const join: RoomJoin | undefined = room?.password && room.mucJwtDto ? { type: room.type, password: room.password, mucJwtDto: room.mucJwtDto as RoomJoin['mucJwtDto'] } : undefined;
  const onError = () => {
    enabled.value = false;
    window.Toast?.error(t('screenFailed'));
  };

  return (
    <div
      class="rlc-app"
      key={theme.name}
      data-screen={shownView ?? page ?? undefined}
      data-custom-bg={custom ? 'true' : undefined}
      data-room-chat={roomId && !shownView && roomChatOpen.value ? 'open' : undefined}
      data-lobby={lcu.lobby.value.data?.gameConfig?.isCustom ? 'custom' : undefined}
      data-social={prefs.value.socialPinned && phaseName !== 'ChampSelect' ? 'pinned' : undefined}
      style={{
        '--rlc-bg-dim': bare ? '0' : String(Math.min(background.value.dim, MAX_DIM)),
        '--rlc-bg-blur': bare ? '0px' : `${background.value.blur}px`,
        '--rlc-bg-pos': `${DEFAULT_BG.posX}% ${DEFAULT_BG.posY}%`,
      }}
    >
      <Boundary onError={onError}>
        <Safe reset={page}>
          <MediaBackground src={custom?.src ?? mediaUrl(theme, page ?? '', base)} video={custom?.video} playing={focused.value && prefs.value.video && (!lite || !!custom) && phaseName !== 'InProgress'} />
        </Safe>
        <div class="rlc-bg-dim" />
        <Safe reset={screen}>
          <Rail
            items={withPanelClose([
              { id: 'home', label: t('home'), active: page === 'home' && !shownView && panel !== 'modes', onSelect: () => (setView(null), setAtHome(true)) },
              ...(screen === 'home' || screen === 'lobby' ? [{ id: 'play', label: t('play'), active: panel === 'modes', onSelect: () => setPanel(panel === 'modes' ? null : 'modes') }] : []),
              ...(hasLobby.value ? [{ id: 'lobby', label: t('lobby'), active: page === 'lobby' && !shownView, onSelect: () => (setView(null), setAtHome(false)) }] : []),
              ...(RAIL[screen] ? [{ id: screen, label: t(RAIL[screen]!), active: page === screen && !shownView, onSelect: () => setAtHome(false) }] : []),
              ...(free
                ? (Object.keys(VIEW_LABEL) as View[]).map((v) => ({
                    id: v,
                    label: t(VIEW_LABEL[v]),
                    active: shownView === v,
                    dot: (v === 'events' && claims > 0) || (v === 'loot' && lootDot.value),
                    onSelect: () => {
                      if (v === 'profile') setProfilePuuid(null);
                      if (v === 'settings') setSettingsArea(null);
                      if (v === 'loot') setLootStart(null);
                      if (v === 'store') setStoreChampion(null);
                      setView(v);
                    },
                  }))
                : []),
            ])}
          />
        </Safe>
        <main class="rlc-screen">
          <ScreenBoundary key={shownView ?? page ?? screen} escalate={screen === 'champselect' && !shownView ? onError : undefined}>
          {shownView
            ? views[shownView]
              ? h(views[shownView]!, { lcu })
              : shownView === 'profile' && (profilePuuid ?? myPuuid.value)
                ? <Profile key={profilePuuid ?? 'me'} lcu={lcu} puuid={(profilePuuid ?? myPuuid.value)!} />
                : shownView === 'collection'
                  ? <Collection lcu={lcu} />
                : shownView === 'loot'
                  ? <section class="rlc-loot-view"><Loot key={lootStart ? `${lootStart.tab}:${lootStart.bannerId ?? ''}` : 'loot'} lcu={lcu} tab={lootStart?.tab} bannerId={lootStart?.bannerId ?? null} /></section>
                : shownView === 'events'
                  ? <Events lcu={lcu} />
                : shownView === 'clash'
                  ? <Clash lcu={lcu} />
                : shownView === 'store'
                  ? <Store key={storeChampion ?? 'store'} lcu={lcu} champion={storeChampion ?? undefined} />
                : shownView === 'ops'
                  ? <Ops lcu={lcu} onProfile={(puuid: string | null) => (setProfilePuuid(puuid), setView('profile'))} />
                : shownView === 'settings'
                  ? <Settings key={settingsArea ?? 'start'} lcu={lcu} themes={themes} initialArea={settingsArea} />
                : <section class="rlc-unknown"><h2>{t(VIEW_LABEL[shownView])}</h2></section>
            : page === 'home' && screens.home
            ? h(screens.home, { version: lcu.build.value.data?.version ?? null, locale: lcu.regionLocale.value.data?.locale ?? null, onPlay: () => setPanel('modes'), onStore: () => (setStoreChampion(null), setView('store')), onEvents: () => setView('events'), onLoot: (tab: LootTab, bannerId: string | null) => (setLootStart({ tab, bannerId }), setView('loot')), onProfile: () => (setProfilePuuid(null), setView('profile')), lcu })
            : page === 'lobby' && screens.lobby
              ? h(screens.lobby, { lcu, onModes: () => setPanel('modes') })
              : screen !== 'home' && screen !== 'lobby' && screen !== 'unknown' && screens[screen]
                ? h(screens[screen]!, { lcu })
                :
                  <Unknown phase={phaseName} />}
          </ScreenBoundary>
        </main>
        <Safe reset={screen}>
          <RightColumn
            lcu={lcu}
            open={rightOpen}
            onOpen={() => holdRight(true)}
            onClose={() => holdRight(false)}
            chatOpen={chat.open}
            chatUnread={unread.value}
            onChat={() => setChat((c) => ({ ...c, open: !c.open }))}
            onFriend={(f) => void openChat(f)}
            menuFor={friendMenu}
            onWatch={(f) => void watchFriend(lcu, f)}
            onProfile={() => {
              setProfilePuuid(null);
              setView('profile');
            }}
          />
        </Safe>
        <Safe reset={roomId}>{roomId && !shownView ? <ContextChat key={roomId} lcu={lcu} roomId={roomId} join={join} kind={room?.type} hidden={lobbyPanelOpen.value || panel === 'modes' || panel === 'custom'} /> : null}</Safe>
        <Safe>
          <SpectateNotice />
        </Safe>
        <Safe>
          <ClientHealthNotice />
        </Safe>
        <Safe reset={chat.active}>
          <ChatDock lcu={lcu} open={chat.open} active={chat.active} onActivate={(id) => setChat({ open: true, active: id })} onClose={() => setChat((c) => ({ ...c, open: false }))} />
        </Safe>
        {removing ? (
          <Confirm
            message={`${t('removeFriendConfirm')} ${removing.gameName}`}
            confirmLabel={t('removeFriend')}
            onConfirm={() => {
              void request('DELETE', `/lol-chat/v1/friends/${encodeURIComponent(removing.id)}`).catch(() => {});
              setRemoving(null);
            }}
            onCancel={() => setRemoving(null)}
          />
        ) : null}
        <Safe reset={moving}>{moving ? <MoveFriend lcu={lcu} friend={moving} onClose={() => setMoving(null)} /> : null}</Safe>
        <Safe reset={panel}>
          {panel === 'modes' ? (
            <Modes
              queues={lcu.queues.value.data ?? []}
              current={lobbyQueue.value ?? readSetting<number | null>(LAST_QUEUE_KEY, null)}
              onClose={() => setPanel(null)}
              onCustom={() => setPanel('custom')}
              onDone={() => setEntering(true)}
            />
          ) : null}
          {panel === 'custom' ? <CustomBrowser lcu={lcu} onClose={() => setPanel(null)} onDone={() => setEntering(true)} /> : null}
        </Safe>
        <Safe reset={phaseName}>
          <QueuePill lcu={lcu} onLobby={page === 'lobby' && !shownView} onOpen={() => (setPanel(null), setView(null), setAtHome(false))} />
        </Safe>
        <Safe reset={phaseName}>
          <Rewards lcu={lcu} />
        </Safe>
        <Safe>
          <Notices audio={lcu.audioSettings.value.data?.data} name={operatorName(lcu.currentSummoner.value.data)} />
        </Safe>
        <Safe reset={phaseName}>
          <InvitationCards invitations={lcu.invitations.value.data ?? []} queues={lcu.queues.value.data ?? []} name={lcu.name} />
        </Safe>
        <Safe escalate={onError}>
          {readyVisible ? (
            <ReadyNow lcu={lcu} overlay={ReadyCheck} mode={currentQueue ? queueGroup(currentQueue) : 'sr'} queueName={currentQueue?.name} audio={lcu.audioSettings.value.data?.data} />
          ) : visible && readyCheckPreview.value ? (
            <ReadyCheckPreview queueName={currentQueue?.name} audio={lcu.audioSettings.value.data?.data} />
          ) : null}
        </Safe>
        <Safe>
          <SpotifyWidget />
        </Safe>
        <Safe>
          <WindowBar onClose={() => setConfirmClose(true)} fullscreen={prefs.value.fullscreen} />
        </Safe>
        {confirmClose ? (
          <Confirm
            message={t('quitConfirm')}
            confirmLabel={t('quit')}
            onConfirm={() => {
              setConfirmClose(false);
              void request('POST', '/process-control/v1/process/quit').catch(() => {});
            }}
            onCancel={() => setConfirmClose(false)}
          />
        ) : null}
      </Boundary>
    </div>
  );
}

function useHeld<T>(value: T | null, ms: number): T | null {
  const last = useRef<T | null>(value);
  const [, expire] = useState(0);
  if (value !== null) last.current = value;
  const gone = value === null && last.current !== null;
  useLayoutEffect(() => {
    if (!gone) return;
    const id = setTimeout(() => {
      last.current = null;
      expire((n) => n + 1);
    }, ms);
    return () => clearTimeout(id);
  }, [gone]);
  return value ?? last.current;
}

type RoomJoinType = RoomJoin['type'];
type Room = { id?: string; password?: string; mucJwtDto?: unknown; type: RoomJoinType };

function roomKey(chat: { multiUserChatId?: string; multiUserChatPassword?: string; mucJwtDto?: unknown } | null | undefined): string {
  return chat ? JSON.stringify([chat.multiUserChatId, chat.multiUserChatPassword, chat.mucJwtDto ?? null]) : '';
}

function roomOf(key: string, type: RoomJoinType): Room | null {
  if (!key) return null;
  const [id, password, mucJwtDto] = JSON.parse(key) as [string | undefined, string | undefined, unknown];
  return { id, password, mucJwtDto: mucJwtDto ?? undefined, type };
}

function ReadyNow({ lcu, overlay: Overlay, ...rest }: { lcu: Lcu; overlay: typeof ReadyCheckOverlay } & Omit<Parameters<typeof ReadyCheckOverlay>[0], 'rc'>) {
  const rc = lcu.readyCheck.value.data;
  return rc ? <Overlay rc={rc} {...rest} /> : null;
}
