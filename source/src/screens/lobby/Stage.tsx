import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { t } from '../../i18n';
import type { Lcu } from '../../lcu';
import type { LolLobbyLobbyInvitationDto, LolLobbyLobbyParticipantDto } from '../../lcu/types';
import { Rank } from '../../ui/Rank';
import { useDecoded } from '../../ui/useDecoded';
import { local } from '../../ui/geometry';
import { useInviteName } from './Invites';
import { ContextMenu, type MenuItem } from './MemberMenu';
import { PositionIcons } from './Positions';
import { VoiceMark } from './Voice';

export type Participant = LolLobbyLobbyParticipantDto;

export function Stage({ band, children }: { band?: 'blue' | 'red'; children: ComponentChildren }) {
  return (
    <div class="rlc-stage" data-band={band}>
      {children}
    </div>
  );
}

interface ColumnProps {
  member: Participant | null;
  profile: Lcu['profile'];
  name: Lcu['name'];
  splash: Lcu['game']['splash'];
  isLocal?: boolean;
  showPositions?: boolean;
  scarce?: readonly string[];
  forceScarce?: boolean;
  primaryOnly?: boolean;
  label?: string;
  editPositions?: boolean;
  rankQueue?: string | null;
  menu?: ComponentChildren;
  actions?: MenuItem[];
  empty?: ComponentChildren;
  slots?: ComponentChildren;
  searching?: boolean;
  banner?: string;
  peek?: string;
}

export function Column({ member, profile, name, splash: splashOf, isLocal = false, showPositions = false, scarce, forceScarce, primaryOnly, label, editPositions = false, rankQueue = null, menu, actions, empty, slots, searching = false, banner, peek }: ColumnProps) {
  const splash = useDecoded(useSplash(member, profile, splashOf));
  const resolved = useName(member, name);
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null);
  if (!member) {
    return (
      <div class="rlc-col" data-empty="true">
        <div class="rlc-col-empty">{empty}</div>
      </div>
    );
  }
  const body = (
    <>
      <span class="rlc-col-name">
        <span class="rlc-col-nick">{label ?? resolved}</span>
        {member.isLeader ? <span class="rlc-col-leader" title={t('leaderMark')} aria-label={t('leaderMark')}> ★</span> : null}
        {member.isBot ? null : <VoiceMark ids={[member.puuid]} />}
      </span>
      {showPositions ? <PositionIcons first={member.firstPositionPreference} second={member.secondPositionPreference} editable={editPositions} scarce={scarce} force={forceScarce} primaryOnly={primaryOnly} /> : null}
      {member.isBot ? null : <Rank puuid={member.puuid} queue={rankQueue} />}
      {slots}
    </>
  );
  const waiting = member.ready === false && !member.isBot && !searching;
  const hasActions = !!actions?.length;
  return (
    <div
      class="rlc-col"
      data-local={isLocal ? 'true' : undefined}
      data-unready={waiting ? 'true' : undefined}
      data-ef-banner={banner}
      data-ef-peek={peek}
      onContextMenu={
        hasActions
          ? (e) => {
              e.preventDefault();
              setMenuAt({ x: local(e.clientX), y: local(e.clientY) });
            }
          : undefined
      }
    >
      {waiting ? (
        <span class="rlc-col-wait" role="status" aria-label={t('socNotReady')} title={t('socNotReady')}>
          <i />
          <i />
          <i />
        </span>
      ) : null}
      {splash ? <div class="rlc-col-splash" style={{ backgroundImage: `url("${splash}")` }} /> : null}
      <div class="rlc-col-info">{body}</div>
      {menu}
      {menuAt && hasActions ? <ContextMenu items={actions!} at={menuAt} onClose={() => setMenuAt(null)} /> : null}
    </div>
  );
}

export function Invited({ invite, name }: { invite: LolLobbyLobbyInvitationDto; name: Lcu['name'] }) {
  const who = useInviteName(invite, name);
  return (
    <div class="rlc-col-invited">
      <span class="rlc-col-nick">{who}</span>
      <small>{t('invitePending')}</small>
    </div>
  );
}

function useName(member: Participant | null, name: Lcu['name']): string {
  const [found, setFound] = useState<string | null>(null);
  const direct = member?.summonerName || null;
  const puuid = member && !direct && !member.isBot ? member.puuid : null;
  useEffect(() => {
    setFound(null);
    if (!puuid) return;
    let live = true;
    void name(puuid).then((n) => live && setFound(n));
    return () => void (live = false);
  }, [puuid, name]);
  return direct ?? found ?? '';
}

function useSplash(member: Participant | null, profile: Lcu['profile'], splashOf: Lcu['game']['splash']): string | null {
  const [url, setUrl] = useState<string | null>(null);
  const puuid = member && !member.isBot ? member.puuid : null;
  useEffect(() => {
    setUrl(null);
    if (!puuid) return;
    let live = true;
    void profile(puuid)
      .then((p) => splashOf(p?.backgroundSkinId))
      .then((u) => live && setUrl(u));
    return () => void (live = false);
  }, [puuid, profile, splashOf]);
  return url;
}

export function arenaTeams(members: Participant[], slots: number, size: number): (Participant | null)[][] {
  const teams = Array.from({ length: Math.ceil(Math.max(slots, members.length) / size) }, () => Array<Participant | null>(size).fill(null));
  const loose: Participant[] = [];
  for (const m of members) {
    const row = teams[(m.subteamIndex ?? 0) - 1];
    const i = (m.intraSubteamPosition ?? 0) - 1;
    if (row && i >= 0 && i < size && !row[i]) row[i] = m;
    else loose.push(m);
  }
  for (const m of loose) {
    const row = teams.find((r) => r.includes(null))!;
    row[row.indexOf(null)] = m;
  }
  return teams;
}
