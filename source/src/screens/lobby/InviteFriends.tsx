import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { request } from '../../lcu/request';
import type { LolChatFriendResource, LolChatGroupResource, LolChatUserResource, LolMatchHistoryRecentlyPlayedSummoner, LolSummonerSummoner } from '../../lcu/types';
import { useAction } from '../../ui/useAction';
import { useEscape } from '../../ui/useEscape';
import { getJson } from '../profile/data';

export const FRIEND_DRAG = 'application/x-rlc-friend';

export function friendDrag(f: Pick<LolChatFriendResource, 'summonerId'>): { draggable?: boolean; onDragStart?: (e: DragEvent) => void } {
  if (!f.summonerId) return {};
  return {
    draggable: true,
    onDragStart: (e) => {
      e.dataTransfer?.setData(FRIEND_DRAG, String(f.summonerId));
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
    },
  };
}

const INVITABLE = new Set(['chat', 'away']);
const HIDDEN_GROUPS = new Set(['DISCORD', 'OFFLINE', 'MOBILE']);
const DEFAULT_GROUP = '**Default';
const RECENT_OFF = '/lol-client-config/v3/client-config/lol.client_settings.match_history.recently_played_summoners.invite_dialog_disabled';

type Me = Pick<LolChatUserResource, 'platformId' | 'product'> | null | undefined;

export interface Player {
  summonerId: number;
  puuid: string;
  name: string;
  gameName: string;
  gameTag: string;
}

export function canBeInvitedBy(f: Pick<LolChatFriendResource, 'availability' | 'platformId' | 'product'>, me: Me): boolean {
  const platform = !me?.platformId || !f.platformId || f.platformId === me.platformId;
  const product = !me?.product || !f.product || f.product === me.product;
  return INVITABLE.has(f.availability) && platform && product;
}

export function matches(p: Pick<Player, 'name' | 'gameName' | 'gameTag'>, words: string[]): boolean {
  const key = `${p.name || ''}${p.gameName || ''}#${p.gameTag || ''}`.toLowerCase().replace(/\s/g, '');
  return words.every((w) => key.includes(w.toLowerCase()));
}

type Recent = LolMatchHistoryRecentlyPlayedSummoner & { honor?: boolean };

export function recentOrder(list: Recent[]): Recent[] {
  return [...list].sort((a, b) => (a.honor === b.honor ? b.gameId - a.gameId : a.honor ? -1 : 1));
}

const fromFriend = (f: LolChatFriendResource): Player => ({ summonerId: f.summonerId, puuid: f.puuid, name: f.name, gameName: f.gameName, gameTag: f.gameTag });

export function InviteFriends({ friends, groups = [], me, memberIds = [], exclude, onClose }: { friends: LolChatFriendResource[]; groups?: LolChatGroupResource[]; me?: Me; memberIds?: number[]; exclude: Set<string>; onClose: () => void }) {
  useEscape(onClose);
  const [gameName, setGameName] = useState('');
  const [tagLine, setTagLine] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(0);
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [byName, setByName] = useState<Player[]>([]);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [closed, setClosed] = useState<Set<string>>(() => new Set());
  const tagInput = useRef<HTMLInputElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameInput.current?.focus();
    let live = true;
    void (async () => {
      if ((await getJson<boolean>(RECENT_OFF)) === true) return;
      const [list, honors] = await Promise.all([getJson<LolMatchHistoryRecentlyPlayedSummoner[]>('/lol-match-history/v1/recently-played-summoners'), getJson<Array<{ summonerId: number }>>('/lol-honor-v2/v1/recognition-history')]);
      const honored = new Set((Array.isArray(honors) ? honors : []).map((h) => h.summonerId));
      if (live && Array.isArray(list)) setRecent(recentOrder(list.map((r) => ({ ...r, honor: honored.has(r.summonerId) }))));
    })();
    return () => void (live = false);
  }, []);

  const members = new Set(memberIds);
  const inviteable = friends.filter((f) => f.summonerId && canBeInvitedBy(f, me) && !members.has(f.summonerId) && !exclude.has(f.puuid));
  const words = (gameName || tagLine ? `${gameName} ${tagLine}` : '').split(' ');
  const shown = (list: Player[]) => list.filter((p) => matches(p, words));

  const recentPlayers: Player[] = recent.filter((r) => r.summonerId && !members.has(r.summonerId)).map((r) => ({ summonerId: r.summonerId, puuid: r.puuid, name: r.summonerName, gameName: r.gameName, gameTag: r.tagLine }));
  const userGroups = groups.filter((g) => !g.isMetaGroup && !HIDDEN_GROUPS.has(g.name)).sort((a, b) => b.priority - a.priority);
  const grouped = userGroups.length
    ? userGroups.map((g) => ({ key: `g${g.id}`, name: g.name === DEFAULT_GROUP ? t('groupGeneral') : g.name, players: inviteable.filter((f) => f.displayGroupId === g.id && f.relationshipOnRiot !== 'none').map(fromFriend) }))
    : [{ key: 'gall', name: t('groupGeneral'), players: inviteable.map(fromFriend) }];
  const sections = [{ key: 'byname', name: t('inviteByName'), players: byName }, ...(recentPlayers.length ? [{ key: 'recent', name: t('inviteRecent'), players: recentPlayers }] : []), ...grouped];

  const fail = (text: string) => {
    setError(text);
    setShake((n) => n + 1);
  };
  const toggle = (id: number) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const add = (found: Pick<LolSummonerSummoner, 'summonerId' | 'puuid' | 'displayName' | 'gameName' | 'tagLine'>) => {
    const id = found.summonerId;
    const friend = friends.find((f) => f.summonerId === id);
    if (members.has(id) || (friend && !canBeInvitedBy(friend, me))) return fail(t('inviteNotAvailable'));
    const known = inviteable.some((f) => f.summonerId === id) || byName.some((p) => p.summonerId === id);
    if (!known) setByName((list) => [{ summonerId: id, puuid: found.puuid, name: found.displayName, gameName: found.gameName, gameTag: found.tagLine }, ...list]);
    setSelected((s) => new Set(s).add(id));
    setError('');
    setGameName('');
    setTagLine('');
  };

  const lookup = useAction(async () => {
    const name = gameName.trim();
    const tag = tagLine.trim();
    if (!name) return;
    if (!tag) return fail(t('inviteNoTagline'));
    let found: LolSummonerSummoner[] | null = null;
    try {
      found = await request<LolSummonerSummoner[]>('POST', '/lol-summoner/v1/summoners/aliases', [{ gameName: name, tagLine: tag }]);
    } catch {
      setShake((n) => n + 1);
      return;
    }
    const first = Array.isArray(found) ? found[0] : null;
    if (!first?.summonerId) return fail(t('inviteNotFound'));
    add(first);
  });

  const send = useAction(async () => {
    const ids = [...selected];
    if (!ids.length) return;
    await request('POST', '/lol-lobby/v2/lobby/invitations', ids.map((toSummonerId) => ({ toSummonerId })));
    onClose();
  });

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter') lookup.run();
  };

  return (
    <div class="rlc-veil" role="dialog" aria-modal="true" aria-label={t('invite')}>
      <div class="rlc-dialog rlc-invite-friends">
        <label class="rlc-inv-label" for="rlc-inv-name">
          {t('inviteFilter')}
        </label>
        <div class="rlc-inv-search" data-shake={shake ? String(shake % 2) : undefined}>
          <input
            id="rlc-inv-name"
            ref={nameInput}
            type="text"
            class="rlc-input rlc-inv-name"
            placeholder={t('inviteGameName')}
            aria-label={t('inviteGameName')}
            value={gameName}
            onInput={(e) => {
              const value = e.currentTarget.value;
              setError('');
              const hash = value.indexOf('#');
              if (hash >= 0) {
                setGameName(value.slice(0, hash));
                setTagLine(value.slice(hash + 1).replace(/#/g, ''));
                tagInput.current?.focus();
              } else setGameName(value);
            }}
            onKeyDown={onKey}
          />
          <span class="rlc-inv-hash" aria-hidden="true">
            #
          </span>
          <input
            ref={tagInput}
            type="text"
            class="rlc-input rlc-inv-tag"
            placeholder={t('inviteTagline')}
            aria-label={t('inviteTagline')}
            value={tagLine}
            onInput={(e) => {
              setError('');
              setTagLine(e.currentTarget.value.replace(/#/g, ''));
            }}
            onKeyDown={onKey}
          />
        </div>
        {error ? (
          <p class="rlc-inv-error" role="status">
            {error}
          </p>
        ) : null}
        <h3 class="rlc-inv-available">{t('inviteAvailable')}</h3>
        <div class="rlc-inv-groups">
          {sections.map((s) => {
            const open = !closed.has(s.key);
            const list = shown(s.players);
            return (
              <section key={s.key} class="rlc-inv-group" data-open={open ? 'true' : undefined}>
                <button type="button" class="rlc-inv-head" aria-expanded={open} onClick={() => setClosed((c) => (c.has(s.key) ? new Set([...c].filter((k) => k !== s.key)) : new Set(c).add(s.key)))}>
                  <span class="rlc-inv-caret" aria-hidden="true" />
                  {s.name}
                </button>
                {open
                  ? list.map((p) => (
                      <button type="button" key={`${s.key}-${p.summonerId}`} class="rlc-friend rlc-inv-player" role="checkbox" aria-checked={selected.has(p.summonerId)} onClick={() => toggle(p.summonerId)}>
                        <span class="rlc-inv-check" aria-hidden="true" />
                        <span class="rlc-inv-who">
                          {p.gameName || p.name}
                          {p.gameTag ? <small>#{p.gameTag}</small> : null}
                        </span>
                      </button>
                    ))
                  : null}
              </section>
            );
          })}
        </div>
        <div class="rlc-dialog-actions">
          <button type="button" class="rlc-button" onClick={onClose}>
            {t('cancel')}
          </button>
          <button type="button" class="rlc-button" data-variant="primary" disabled={!selected.size || send.pending} onClick={() => send.run()}>
            {t('inviteSend')}
          </button>
        </div>
      </div>
    </div>
  );
}
