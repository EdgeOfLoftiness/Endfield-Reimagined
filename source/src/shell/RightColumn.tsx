import { createPortal, type ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { t, type TextKey } from '../i18n';
import type { Lcu } from '../lcu';
import { request } from '../lcu/request';
import type { LolChatGroupResource } from '../lcu/types';
import { activityLine, FriendCard, friendName, isActive, PRESENCE_ORDER, presenceOf, profileIcon, type Friend } from '../screens/social/FriendCard';
import { AddFriend, Folder, FriendRequests, StatusEditor } from '../screens/social/FriendTools';
import { friendDrag } from '../screens/lobby/InviteFriends';
import { MemberMenu } from '../screens/lobby/MemberMenu';
import { canWatch } from '../screens/social/spectate';
import { EyeIcon } from '../screens/social/SpectateNotice';
import { getJson } from '../screens/profile/data';
import { useAction } from '../ui/useAction';
import { useDecoded } from '../ui/useDecoded';
import { useEscape } from '../ui/useEscape';
import { Confirm } from './overlays/Confirm';
import { prefs, setPrefs } from './prefs';
import { localRect } from '../ui/geometry';

export { friendName, presenceOf, profileIcon, type Presence } from '../screens/social/FriendCard';

const byPresence = (a: Friend, b: Friend) => PRESENCE_ORDER.indexOf(presenceOf(a)) - PRESENCE_ORDER.indexOf(presenceOf(b)) || friendName(a).localeCompare(friendName(b));
const groupLabel = (g: Pick<LolChatGroupResource, 'name'>) => (g.name === '**Default' ? t('groupGeneral') : g.name);
const availabilityKey = (a: string | undefined): TextKey => (a === 'away' ? 'statusAway' : a === 'offline' ? 'statusInvisible' : a === 'dnd' ? 'statusDnd' : a === 'mobile' ? 'statusMobile' : 'statusOnline');
const CARD_ROOM = 300;

const MY_PROFILE = '/lol-summoner/v1/current-summoner/summoner-profile';

function useMySplash(lcu: Lcu, open: boolean): string | null {
  const [skin, setSkin] = useState<number | null>(null);
  useEffect(() => {
    if (!open) return;
    let live = true;
    void getJson<{ backgroundSkinId?: number }>(MY_PROFILE).then((p) => live && p && setSkin(p.backgroundSkinId ?? 0));
    const off = lcu.events.onPrefix(MY_PROFILE, (_u, _t, data) => {
      const id = (data as { backgroundSkinId?: unknown } | null)?.backgroundSkinId;
      if (typeof id === 'number') setSkin(id);
    });
    return () => {
      live = false;
      off();
    };
  }, [lcu, open]);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (skin === null) return;
    let live = true;
    void lcu.game.splash(skin || undefined).then((u) => live && setUrl(u));
    return () => void (live = false);
  }, [lcu, skin]);
  return useDecoded(url);
}

interface Props {
  lcu: Lcu;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onFriend?: (f: Friend) => void;
  onProfile?: () => void;
  menuFor?: (f: Friend) => ComponentChildren;
  onWatch?: (f: Friend) => void;
  chatOpen?: boolean;
  chatUnread?: number;
  onChat?: () => void;
}

export function RightColumn({ lcu, open: wanted, onOpen, onClose, onFriend, onProfile, menuFor, onWatch, chatOpen = false, chatUnread = 0, onChat }: Props) {
  const champ = lcu.gameflowPhase.value.data === 'ChampSelect';
  const pinned = prefs.value.socialPinned && !champ;
  const locked = champ || (chatOpen && !pinned);
  const open = pinned || (wanted && !locked);
  const me = lcu.chatMe.value.data;
  const friends = [...((lcu.friends.value.data ?? []) as Friend[])].sort(byPresence);
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  const [hover, setHover] = useState<{ friend: Friend; top: number } | null>(null);
  const [editing, setEditing] = useState<FolderEdit | null>(null);
  const aside = useRef<HTMLElement>(null);
  const showCard = (f: Friend, row: HTMLElement) => {
    const box = localRect(aside.current!);
    const top = localRect(row).top - box.top;
    setHover({ friend: f, top: Math.max(8, Math.min(top, box.height - CARD_ROOM)) });
  };
  const hovered = hover && open ? friends.find((f) => f.id === hover.friend.id) : undefined;
  const banner = useMySplash(lcu, open);
  const avatar = (f: Friend) => (f.icon ? <img src={profileIcon(f.icon)} alt="" /> : null);
  return (
    <aside
      ref={aside}
      class="rlc-rc"
      data-open={open ? 'true' : undefined}
      data-pinned={pinned ? 'true' : undefined}
      onMouseEnter={() => !locked && !pinned && onOpen()}
      onMouseLeave={() => {
        setHover(null);
        onClose();
      }}
    >
      <div class="rlc-rc-drawer">
        <div class="rlc-rc-inner">
          <div class="rlc-rc-row rlc-rc-me-row">
            {banner ? <div class="rlc-rc-banner" aria-hidden="true" style={{ backgroundImage: `url("${banner}")` }} /> : null}
            <div class="rlc-rc-label">
              <div class="rlc-rc-head">
                <button type="button" class="rlc-rc-name" onClick={onProfile}>
                  {me?.gameName ?? ''}
                  {me?.gameTag ? <small>#{me.gameTag}</small> : null}
                </button>
                <button type="button" class="rlc-rc-pin" aria-label={t('socialPin')} title={t('socialPin')} aria-pressed={prefs.value.socialPinned} onClick={() => setPrefs({ socialPinned: !prefs.value.socialPinned })}>
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                    <path d="M9 3.5h6M10 3.5v5.2L6.8 12v1.8h10.4V12L14 8.7V3.5M12 13.8v6.7" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>
              </div>
              <StatusEditor lcu={lcu} />
            </div>
            <button type="button" class="rlc-rc-cell rlc-rc-me" data-avail={me?.availability} aria-label={t('viewProfile')} title={`${me?.gameName ?? ''} · ${t(availabilityKey(me?.availability))}`} onClick={onProfile}>
              {me?.icon ? <img src={profileIcon(me.icon)} alt="" /> : null}
            </button>
          </div>
          <div class="rlc-rc-row rlc-rc-tools">
            <div class="rlc-rc-label">
              {adding ? (
                <AddFriend onDone={() => setAdding(false)} />
              ) : (
                <input type="search" class="rlc-input rlc-rc-search" placeholder={t('searchFriendsList')} aria-label={t('searchFriendsList')} value={query} onInput={(e) => setQuery(e.currentTarget.value)} />
              )}
            </div>
            <button type="button" class="rlc-rc-cell rlc-rc-tool" aria-label={t('addFriend')} title={t('addFriend')} aria-pressed={adding} onClick={() => setAdding(!adding)}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <circle cx="10" cy="8" r="3.6" fill="none" stroke="currentColor" stroke-width="1.7" />
                <path d="M3.5 19.5c.8-3.4 3.4-5.2 6.5-5.2s5.7 1.8 6.5 5.2M18.5 6.5v6M15.5 9.5h6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
              </svg>
            </button>
          </div>
          <div class="rlc-rc-list">
            {open ? (
              <>
                <FriendRequests lcu={lcu} />
                <FriendFolders lcu={lcu} friends={friends} groups={lcu.friendGroups.value.data ?? []} query={query} avatar={avatar} onFriend={onFriend} menuFor={menuFor} onWatch={onWatch} onHover={showCard} onLeave={() => setHover(null)} onEdit={setEditing} />
              </>
            ) : (
              friends
                .filter((f) => isActive(presenceOf(f)))
                .map((f) => (
                  <div key={f.puuid || f.id} class="rlc-rc-row" {...friendDrag(f)}>
                    <button type="button" class="rlc-rc-cell rlc-rc-avatar" data-group={presenceOf(f)} aria-label={friendName(f)} title={friendName(f)} onClick={() => onFriend?.(f)}>
                      {avatar(f)}
                    </button>
                  </div>
                ))
            )}
          </div>
          {onChat ? (
            <div class="rlc-rc-row rlc-rc-foot">
              <span class="rlc-rc-label">{t('chatRecent')}</span>
              <button type="button" class="rlc-rc-cell rlc-rc-chatbtn" aria-label={t('chatRecent')} title={t('chatRecent')} aria-pressed={chatOpen} onClick={onChat}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
                </svg>
                {chatUnread > 0 ? <span class="rlc-rc-badge">{chatUnread > 99 ? '99+' : chatUnread}</span> : null}
              </button>
            </div>
          ) : null}
        </div>
      </div>
      {hovered ? <FriendCard key={hovered.id} lcu={lcu} friend={hovered} top={hover!.top} /> : null}
      {editing ? portal(<FolderDialog edit={editing} groups={lcu.friendGroups.value.data ?? []} refresh={lcu.friendGroups.refresh} onClose={() => setEditing(null)} />) : null}
    </aside>
  );
}

interface FolderProps {
  lcu: Lcu;
  friends: Friend[];
  groups: LolChatGroupResource[];
  query: string;
  avatar: (f: Friend) => ComponentChildren;
  onFriend?: (f: Friend) => void;
  menuFor?: (f: Friend) => ComponentChildren;
  onWatch?: (f: Friend) => void;
  onHover: (f: Friend, row: HTMLElement) => void;
  onLeave: () => void;
  onEdit: (edit: FolderEdit) => void;
}

function FriendFolders({ lcu, friends, groups, query, avatar, onFriend, menuFor, onWatch, onHover, onLeave, onEdit }: FolderProps) {
  const q = query.trim().toLowerCase();
  const shown = q ? friends.filter((f) => friendName(f).toLowerCase().includes(q)) : friends;
  const folders = [...groups];
  for (const f of friends) if (!folders.some((g) => g.id === f.groupId)) folders.push({ id: f.groupId, name: f.groupName, priority: -1, collapsed: false, isLocalized: false, isMetaGroup: false });
  folders.sort((a, b) => b.priority - a.priority);
  const own = (f: Friend) => folders.some((g) => g.id === f.groupId && g.name !== DEFAULT_GROUP);
  const offline = shown.filter((f) => presenceOf(f) === 'offline' && !own(f));
  const row = (f: Friend) => {
    const p = presenceOf(f);
    return (
      <div
        key={f.puuid || f.id}
        class="rlc-rc-row rlc-rc-friend"
        data-group={p}
        {...friendDrag(f)}
        onMouseEnter={(e) => onHover(f, e.currentTarget)}
        onMouseLeave={onLeave}
        onContextMenu={(e) => {
          const more = e.currentTarget.querySelector<HTMLButtonElement>('.rlc-col-menu');
          if (!more) return;
          e.preventDefault();
          onLeave();
          more.click();
        }}
      >
        <div class="rlc-rc-label">
          <button type="button" class="rlc-rc-friend-main" onClick={() => onFriend?.(f)}>
            <span class="rlc-rc-fname">{friendName(f)}</span>
            <small>{activityLine(lcu, f)}</small>
          </button>
          {onWatch && canWatch(f) ? (
            <button type="button" class="rlc-rc-watch" aria-label={`${t('spectate')} · ${friendName(f)}`} title={t('spectate')} onClick={() => onWatch(f)}>
              <EyeIcon />
            </button>
          ) : null}
          {menuFor?.(f)}
        </div>
        <button type="button" class="rlc-rc-cell rlc-rc-avatar" data-group={p} aria-label={friendName(f)} tabIndex={-1} onClick={() => onFriend?.(f)}>
          {avatar(f)}
        </button>
      </div>
    );
  };
  return (
    <>
      {folders.map((g) => {
        const list = shown.filter((f) => f.groupId === g.id && (g.name !== DEFAULT_GROUP || presenceOf(f) !== 'offline'));
        const total = friends.filter((f) => f.groupId === g.id);
        if ((!total.length && g.isMetaGroup) || (q && !list.length)) return null;
        const on = total.filter((f) => isActive(presenceOf(f))).length;
        return (
          <Folder key={g.id} id={String(g.id)} title={groupLabel(g)} count={`${on}/${total.length}`} auto={on > 0} forceOpen={!!q} menu={<FolderMenu group={g} groups={groups} refresh={lcu.friendGroups.refresh} onEdit={onEdit} />}>
            {() => list.map(row)}
          </Folder>
        );
      })}
      {offline.length ? (
        <Folder id="offline" title={t('groupOffline')} count={String(offline.length)} auto={false} forceOpen={!!q}>
          {() => offline.map(row)}
        </Folder>
      ) : null}
    </>
  );
}

export function MoveFriend({ lcu, friend, onClose }: { lcu: Lcu; friend: Friend; onClose: () => void }) {
  const [name, setName] = useState('');
  useEscape(onClose);
  const groups = (lcu.friendGroups.value.data ?? []).filter((g) => !g.isMetaGroup).sort((a, b) => b.priority - a.priority);
  const move = useAction(async (target: { id: number } | { name: string }) => {
    let id = 'id' in target ? target.id : undefined;
    if (id === undefined) {
      const wanted = (target as { name: string }).name;
      await request('POST', '/lol-chat/v1/friend-groups', { name: wanted });
      void lcu.friendGroups.refresh();
      const list = await request<LolChatGroupResource[]>('GET', '/lol-chat/v1/friend-groups');
      id = list?.find((g) => g.name === wanted)?.id;
      if (id === undefined) return;
    }
    await request('PUT', `/lol-chat/v1/friends/${encodeURIComponent(friend.id)}`, { groupId: id });
    onClose();
  });
  const typed = name.trim();
  const same = groups.find((g) => groupLabel(g).toLowerCase() === typed.toLowerCase() || g.name.toLowerCase() === typed.toLowerCase());
  return (
    <div class="rlc-veil" role="dialog" aria-modal="true" aria-label={t('friendMoveTitle')}>
      <div class="rlc-dialog rlc-move-friend">
        <p>
          {t('friendMoveTitle')}: <b>{friendName(friend)}</b>
        </p>
        <div class="rlc-move-groups">
          {groups.map((g) => (
            <button type="button" key={g.id} class="rlc-button" data-variant="pill" aria-pressed={g.id === friend.groupId} disabled={move.pending || g.id === friend.groupId} onClick={() => move.run({ id: g.id })}>
              {groupLabel(g)}
            </button>
          ))}
        </div>
        <form
          class="rlc-move-new"
          onSubmit={(e) => {
            e.preventDefault();
            if (typed) move.run(same ? { id: same.id } : { name: typed });
          }}
        >
          <input class="rlc-input" maxLength={40} placeholder={t('friendNewFolder')} aria-label={t('friendNewFolder')} value={name} onInput={(e) => setName(e.currentTarget.value)} />
          <button type="submit" class="rlc-button" data-variant="primary" disabled={!typed || move.pending || same?.id === friend.groupId}>
            {same ? t('friendMoveHere') : t('friendCreateMove')}
          </button>
        </form>
        <div class="rlc-dialog-actions">
          <button type="button" class="rlc-button" onClick={onClose}>
            {t('cancel')}
          </button>
        </div>
      </div>
    </div>
  );
}

const portal = (node: ComponentChildren) => {
  const host = document.getElementById('rlc-root');
  return host ? createPortal(node, host) : node;
};

export type FolderEdit ={ kind: 'new' } | { kind: 'rename' | 'delete'; group: LolChatGroupResource };

const GROUPS = '/lol-chat/v1/friend-groups';
const DEFAULT_GROUP = '**Default';

const userGroups = (groups: LolChatGroupResource[]) => groups.filter((g) => !g.isMetaGroup).sort((a, b) => b.priority - a.priority);

export function reorder(groups: LolChatGroupResource[], name: string, dir: -1 | 1): string[] {
  const names = userGroups(groups).map((g) => g.name);
  const i = names.indexOf(name);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= names.length) return names;
  [names[i], names[j]] = [names[j]!, names[i]!];
  return names;
}

function FolderMenu({ group: g, groups, refresh, onEdit }: { group: LolChatGroupResource; groups: LolChatGroupResource[]; refresh: () => Promise<void>; onEdit: (edit: FolderEdit) => void }) {
  const order = userGroups(groups);
  const i = order.findIndex((x) => x.id === g.id);
  if (i < 0) return null;
  const fixed = g.name === DEFAULT_GROUP;
  const move = (dir: -1 | 1) =>
    void request('PUT', `${GROUPS}/order`, { groups: reorder(groups, g.name, dir) })
      .then(refresh)
      .catch(() => {});
  return (
    <MemberMenu
      items={[
        { label: t('folderNew'), run: () => onEdit({ kind: 'new' }) },
        ...(fixed ? [] : [{ label: t('folderRename'), run: () => onEdit({ kind: 'rename', group: g }) }]),
        ...(i > 0 ? [{ label: t('folderUp'), run: () => move(-1) }] : []),
        ...(i < order.length - 1 ? [{ label: t('folderDown'), run: () => move(1) }] : []),
        ...(fixed ? [] : [{ label: t('folderDelete'), run: () => onEdit({ kind: 'delete', group: g }) }]),
      ]}
    />
  );
}

function FolderDialog({ edit, groups, refresh, onClose }: { edit: FolderEdit; groups: LolChatGroupResource[]; refresh: () => Promise<void>; onClose: () => void }) {
  const [name, setName] = useState(edit.kind === 'rename' ? edit.group.name : '');
  useEscape(onClose);
  const save = useAction(async (value: string) => {
    if (edit.kind === 'rename') await request('PUT', `${GROUPS}/${edit.group.id}`, { ...edit.group, name: value });
    else await request('POST', GROUPS, { name: value });
    void refresh();
    onClose();
  });
  if (edit.kind === 'delete') {
    return (
      <Confirm
        message={t('folderDeleteConfirm').replace('{name}', edit.group.name)}
        confirmLabel={t('folderDelete')}
        onConfirm={() => {
          void request('DELETE', `${GROUPS}/${edit.group.id}`)
            .then(refresh)
            .catch(() => {});
          onClose();
        }}
        onCancel={onClose}
      />
    );
  }
  const value = name.trim();
  const taken = groups.some((g) => g.name.toLowerCase() === value.toLowerCase() && !(edit.kind === 'rename' && g.id === edit.group.id)) || value.toLowerCase() === DEFAULT_GROUP.toLowerCase();
  const same = edit.kind === 'rename' && value === edit.group.name;
  return (
    <div class="rlc-veil" role="dialog" aria-modal="true" aria-label={t(edit.kind === 'new' ? 'folderNew' : 'folderRename')}>
      <form
        class="rlc-dialog rlc-move-friend"
        onSubmit={(e) => {
          e.preventDefault();
          if (value && !taken && !same) save.run(value);
        }}
      >
        <p>{t(edit.kind === 'new' ? 'folderNew' : 'folderRename')}</p>
        <input class="rlc-input" maxLength={40} placeholder={t('folderName')} aria-label={t('folderName')} value={name} onInput={(e) => setName(e.currentTarget.value)} autoFocus />
        {taken ? <small class="rlc-muted">{t('folderExists')}</small> : null}
        <div class="rlc-dialog-actions">
          <button type="submit" class="rlc-button" data-variant="primary" disabled={!value || taken || same || save.pending}>
            {t(edit.kind === 'new' ? 'folderCreate' : 'folderSave')}
          </button>
          <button type="button" class="rlc-button" onClick={onClose}>
            {t('cancel')}
          </button>
        </div>
      </form>
    </div>
  );
}
