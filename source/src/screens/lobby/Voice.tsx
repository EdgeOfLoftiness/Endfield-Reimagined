import { useComputed } from '@preact/signals';
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../i18n';
import type { Lcu } from '../../lcu';
import { request } from '../../lcu/request';
import { useAction } from '../../ui/useAction';
import { useEscape } from '../../ui/useEscape';
import { openVoiceAgreement } from './voiceAgreement';
import { AGREEMENT, HONOR_LOW, PARTY, TEAM, inParty, inTeam, keyName, markOf, partyChannel, teamPeople, teamStatus, voice, voiceShown, watchVoice, type Channel, type VoiceState } from './voiceData';

const PTT = 'pushToTalk';
const SLIDE_MS = 200;

const TEAM_REASON: Record<string, 'voiceTeamHonor' | 'voiceTeamOff' | 'voiceTeamQueue' | 'voiceTeamPhase' | 'voiceTeamAgreement'> = {
  [HONOR_LOW]: 'voiceTeamHonor',
  PLUGIN_DISABLED: 'voiceTeamOff',
  QUEUE_NOT_ENABLED: 'voiceTeamQueue',
  NOT_IN_ACTIVE_GAME_PHASE: 'voiceTeamPhase',
  [AGREEMENT]: 'voiceTeamAgreement',
};

export type VoiceNames = (puuid: string) => string | undefined;

interface Person {
  puuid: string;
  name: string;
  speaking: boolean;
  muted: boolean;
  volume: number;
}

export function Voice({ lcu, names, selfIds }: { lcu: Lcu; names?: VoiceNames; selfIds?: readonly string[] }) {
  useEffect(() => watchVoice(lcu), [lcu]);
  const v = voice.value;
  const [open, setOpen] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  useEscape(() => setOpen(false));
  useEffect(() => {
    if (!open) return;
    const doc = group.current?.ownerDocument ?? document;
    const away = (e: Event) => {
      if (!group.current?.contains(e.target as Node)) setOpen(false);
    };
    doc.addEventListener('pointerdown', away, true);
    return () => doc.removeEventListener('pointerdown', away, true);
  }, [open]);
  const mute = useAction((muted: boolean) => request('PUT', `${PARTY}/self/mute`, muted ? 1 : 0));
  if (!voiceShown(v)) return null;
  const live = inParty(v) || inTeam(v);
  const me = selfOf(lcu, selfIds);
  const count = new Set([...(inParty(v) ? v.participants.map((p) => p.puuid) : []), ...teamPeople(v).map((p) => p.puuid)].filter(Boolean)).size;
  const speaking = (inParty(v) && v.participants.some((p) => p.isSpeaking)) || teamPeople(v).some((p) => p.isSpeaking);
  const muted = v.settings?.localMicMuted ?? v.session?.isMuted ?? false;
  const muteOff = !v.teamEnabled && v.settings?.inputMode === PTT;
  return (
    <div class="rlc-voice-group" role="group" aria-label={t('voiceButton')} ref={group} data-live={live ? 'true' : undefined}>
      {open ? <VoicePanel v={v} me={me} names={names} lcu={lcu} muted={muted} muteOff={muteOff} onMute={() => mute.run(!muted)} onClose={() => setOpen(false)} /> : null}
      <button type="button" class="rlc-button rlc-voice" data-variant="pill" data-live={live ? 'true' : undefined} aria-haspopup="dialog" aria-expanded={open} title={t('voiceOpen')} onClick={() => setOpen(!open)}>
        <MicIcon />
        <span class="rlc-voice-label">{t('voiceButton')}</span>
        {live ? (
          <span class="rlc-voice-count" data-speaking={speaking ? 'true' : undefined} aria-label={`${t('voiceInChannel')}: ${count}`}>
            {count}
          </span>
        ) : null}
      </button>
      {live ? (
        <button
          type="button"
          class="rlc-button rlc-voice-self"
          data-variant="pill"
          data-muted={muted && !muteOff ? 'true' : undefined}
          aria-pressed={muteOff ? undefined : muted}
          aria-label={muted ? t('voiceUnmute') : t('voiceMute')}
          disabled={muteOff || mute.pending}
          title={muteOff ? `${t('voicePtt')}: ${keyName(v.settings?.pttKey)}` : muted ? t('voiceUnmute') : t('voiceMute')}
          onClick={() => mute.run(!muted)}
        >
          <MicIcon off={muted && !muteOff} />
        </button>
      ) : null}
    </div>
  );
}

const selfOf = (lcu: Lcu, selfIds?: readonly string[]): string[] => [lcu.chatMe.value.data?.puuid, ...(selfIds ?? [])].filter((id): id is string => !!id);

function VoicePanel({ v, me, names, lcu, muted, muteOff, onMute, onClose }: { v: VoiceState; me: string[]; names?: VoiceNames; lcu: Lcu; muted: boolean; muteOff: boolean; onMute: () => void; onClose: () => void }) {
  const joinParty = useAction(() => request('POST', `${PARTY}/session`));
  const leaveParty = useAction(() => request('DELETE', `${PARTY}/session`));
  const joinTeam = useAction(() => request('POST', `${TEAM}/v1/session`));
  const leaveTeam = useAction(() => request('DELETE', `${TEAM}/v1/session`));
  const party = partyChannel(v);
  const team = teamStatus(v);
  const partyVoice = inParty(v) ? v.participants : [];
  const partyIds = new Set(partyVoice.map((p) => p.puuid));
  const teamAll = teamPeople(v).filter((p) => !me.includes(p.puuid));
  const teamOnly = teamAll.filter((p) => !partyIds.has(p.puuid));
  const shared = teamAll.length - teamOnly.length;
  const found = useNames(lcu, teamOnly.map((p) => p.puuid).filter((id) => !names?.(id)));
  const partyRows: Person[] = partyVoice.filter((p) => !me.includes(p.puuid)).map((p) => ({ puuid: p.puuid, name: names?.(p.puuid) ?? p.displayName, speaking: p.isSpeaking, muted: p.isMuted, volume: p.volume }));
  const teamRows: Person[] = teamOnly.map((p, i) => ({ puuid: p.puuid, name: names?.(p.puuid) ?? found.get(p.puuid) ?? `${t('voiceTeammate')} ${i + 1}`, speaking: !!p.isSpeaking, muted: !!p.isMuted, volume: p.volume ?? 50 }));
  const partyKey = v.settings?.inputMode === PTT ? keyName(v.settings.pttKey) : '';
  const teamKey = keyName(v.settings?.pushToTalkTeamKey);
  const teamNote = (team.reason && TEAM_REASON[team.reason]) || (team.channel === 'locked' ? ('voiceTeamUnavailable' as const) : null);
  if (v.parental?.enabled && v.parental.isVoiceChatRestricted) {
    return (
      <div class="rlc-voice-pop" role="dialog" aria-label={t('voiceOpen')}>
        <PanelHead onClose={onClose} />
        <p class="rlc-voice-note">{t('voiceParental')}</p>
      </div>
    );
  }
  return (
    <div class="rlc-voice-pop" role="dialog" aria-label={t('voiceOpen')}>
      <PanelHead onClose={onClose} />
      <Section
        name={t('voiceParty')}
        channel={party}
        busy={joinParty.pending || leaveParty.pending}
        hotkey={partyKey}
        note={party === 'locked' ? t('voicePartyLocked') : party === 'on' && !partyRows.length ? t('voicePartyEmpty') : null}
        onToggle={(on) => (on ? joinParty.run() : leaveParty.run())}
      >
        {partyRows.map((p) => (
          <PersonRow key={p.puuid} person={p} onMute={(m) => request('PUT', `${PARTY}/participants/${p.puuid}/mute`, m ? 1 : 0)} onVolume={(n) => request('PUT', `${PARTY}/participants/${p.puuid}/volume`, n)} />
        ))}
      </Section>
      {v.teamEnabled ? (
        <Section
          name={t('voiceTeam')}
          channel={team.channel}
          busy={joinTeam.pending || leaveTeam.pending}
          hotkey={teamKey}
          note={teamNote ? t(teamNote) : team.channel === 'on' && !teamRows.length && !shared ? t('voiceTeamEmpty') : null}
          action={team.agreement ? { label: t('voiceTeamAgree'), run: openVoiceAgreement } : undefined}
          onToggle={(on) => (team.agreement ? void openVoiceAgreement() : on ? joinTeam.run() : leaveTeam.run())}
        >
          {teamRows.map((p) => (
            <PersonRow key={p.puuid} person={p} onMute={(m) => request('PUT', `${TEAM}/v1/participants/${p.puuid}/mute/${m}`)} onVolume={(n) => request('PUT', `${TEAM}/v1/participants/${p.puuid}/volume/${n}`)} />
          ))}
          {shared ? (
            <p class="rlc-voice-shared">
              {t('voiceInParty')}: {shared}
            </p>
          ) : null}
        </Section>
      ) : null}
      <footer class="rlc-voice-me">
        <button type="button" class="rlc-voice-mic" data-muted={muted && !muteOff ? 'true' : undefined} aria-pressed={muteOff ? undefined : muted} aria-label={muted ? t('voiceUnmute') : t('voiceMute')} title={muteOff ? t('voicePtt') : muted ? t('voiceUnmute') : t('voiceMute')} disabled={muteOff} onClick={onMute}>
          <MicIcon off={muted && !muteOff} />
        </button>
        <Level label={t('voiceMic')} value={v.settings?.micLevel ?? 50} onSet={(n) => request('PUT', `${PARTY}/self/micLevel`, n)} />
      </footer>
    </div>
  );
}

function PanelHead({ onClose }: { onClose: () => void }) {
  return (
    <header class="rlc-voice-head">
      <p class="rlc-voice-pop-title">{t('voiceOpen')}</p>
      <button type="button" class="rlc-voice-close" aria-label={t('close')} title={t('close')} onClick={onClose}>
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>
    </header>
  );
}

function Section({ name, channel, busy, hotkey, note, action, onToggle, children }: { name: string; channel: Channel; busy: boolean; hotkey: string; note: string | null; action?: { label: string; run: () => void }; onToggle: (on: boolean) => void; children?: ComponentChildren }) {
  const state = busy ? t('voiceConnecting') : channel === 'on' ? t('voiceConnected') : channel === 'off' ? t('voiceDisconnected') : t('voiceUnavailable');
  return (
    <section class="rlc-voice-sec" data-channel={channel} aria-label={name}>
      <div class="rlc-voice-sec-head">
        <h3>{name}</h3>
        {hotkey ? (
          <kbd class="rlc-voice-key" title={t('voicePtt')}>
            {hotkey}
          </kbd>
        ) : null}
        <small class="rlc-voice-sec-state">{state}</small>
        <input
          type="checkbox"
          role="switch"
          class="rlc-st-switch"
          aria-label={`${name}: ${channel === 'on' ? t('voiceLeave') : t('voiceJoin')}`}
          checked={channel === 'on'}
          disabled={channel === 'locked' || busy}
          onChange={(e) => {
            const on = e.currentTarget.checked;
            e.currentTarget.checked = channel === 'on';
            onToggle(on);
          }}
        />
      </div>
      {note ? <p class="rlc-voice-note">{note}</p> : null}
      {action ? (
        <button type="button" class="rlc-button rlc-voice-act" data-variant="pill" onClick={action.run}>
          {action.label}
        </button>
      ) : null}
      {children}
    </section>
  );
}

function PersonRow({ person, onMute, onVolume }: { person: Person; onMute: (muted: boolean) => Promise<unknown>; onVolume: (volume: number) => Promise<unknown> }) {
  const mute = useAction(onMute);
  const label = person.muted ? t('stUnmute') : t('stMute');
  return (
    <div class="rlc-voice-person" role="group" aria-label={[person.name, person.speaking ? t('voiceSpeaking') : '', person.muted ? t('voiceMuted') : ''].filter(Boolean).join(' · ')} data-speaking={person.speaking ? 'true' : undefined} data-muted={person.muted ? 'true' : undefined}>
      <i class="rlc-voice-dot" aria-hidden="true" />
      <span class="rlc-voice-name" title={person.name}>
        {person.name}
      </span>
      <Level label={`${t('voiceVolume')}: ${person.name}`} value={person.volume} onSet={onVolume} />
      <button type="button" class="rlc-voice-mic" data-muted={person.muted ? 'true' : undefined} aria-pressed={person.muted} aria-label={`${label}: ${person.name}`} title={label} disabled={mute.pending} onClick={() => mute.run(!person.muted)}>
        <SpeakerIcon off={person.muted} />
      </button>
    </div>
  );
}

function Level({ label, value, onSet }: { label: string; value: number; onSet: (n: number) => Promise<unknown> }) {
  const [drag, setDrag] = useState<number | null>(null);
  const sent = useRef(0);
  const send = (n: number, force: boolean) => {
    const now = Date.now();
    if (!force && now - sent.current < SLIDE_MS) return;
    sent.current = now;
    void onSet(n).catch(() => {});
  };
  const shown = drag ?? value;
  return (
    <span class="rlc-voice-level">
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        aria-label={label}
        title={`${label}: ${shown}%`}
        value={shown}
        onInput={(e) => {
          const n = Number(e.currentTarget.value);
          setDrag(n);
          send(n, false);
        }}
        onChange={(e) => {
          send(Number(e.currentTarget.value), true);
          setDrag(null);
        }}
      />
      <output>{shown}</output>
    </span>
  );
}

function useNames(lcu: Lcu, puuids: string[]): Map<string, string> {
  const [found, setFound] = useState<Map<string, string>>(() => new Map());
  const key = puuids.join(',');
  useEffect(() => {
    if (!key) return;
    let live = true;
    for (const puuid of key.split(',')) {
      void lcu
        .name(puuid)
        .then((n) => {
          if (live && n) setFound((m) => (m.get(puuid) === n ? m : new Map(m).set(puuid, n)));
        })
        .catch(() => {});
    }
    return () => void (live = false);
  }, [key, lcu]);
  return found;
}

export function VoiceMark({ ids }: { ids: readonly string[] }) {
  const key = ids.join(',');
  const mark = useComputed(() => markOf(voice.value, key ? key.split(',') : []));
  const state = mark.value;
  if (!state) return null;
  const label = state === 'speaking' ? t('voiceSpeaking') : state === 'muted' ? t('voiceMuted') : t('voiceInChannel');
  return (
    <span class="rlc-voice-mark" data-state={state} role="img" aria-label={label} title={label}>
      <MicIcon off={state === 'muted'} />
    </span>
  );
}

function SpeakerIcon({ off = false }: { off?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      <path d={off ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11'} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

function MicIcon({ off = false }: { off?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4m-3 0h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
      {off ? <path d="M4 4l16 16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" /> : null}
    </svg>
  );
}
