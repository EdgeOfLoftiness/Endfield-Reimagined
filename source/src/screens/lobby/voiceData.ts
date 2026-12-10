import { signal } from '@preact/signals';
import type { Lcu } from '../../lcu';
import type { LolPremadeVoicePremadeVoiceParticipantDto, LolPremadeVoiceVoiceAvailability } from '../../lcu/types';
import { getJson } from '../profile/data';

export const PARTY = '/lol-premade-voice/v1';
export const TEAM = '/lol-team-voice';
export const TEAM_ENABLED = '/lol-client-config/v3/client-config/lol.client_settings.team_voice.enabled';
export const HONOR = '/lol-summoner-profiles/v1/get-honor-view';

export const AGREEMENT = 'VOICE_COMPLIANCE_AGREEMENT_NOT_ACCEPTED';
export const HONOR_LOW = 'HONOR_LEVEL_TOO_LOW';
const MIN_HONOR = 3;

export interface TeamParticipant {
  id?: string;
  puuid: string;
  volume?: number;
  energy?: number;
  isMuted?: boolean;
  isSpeaking?: boolean;
}

export interface VoiceSettings {
  inputMode?: string;
  localMicMuted?: boolean;
  micLevel?: number;
  pttKey?: string;
  pushToTalkTeamKey?: string;
}

export interface VoiceState {
  loaded: boolean;
  availability: LolPremadeVoiceVoiceAvailability | null;
  session: { id?: string; isMuted?: boolean } | null;
  settings: VoiceSettings | null;
  participants: LolPremadeVoicePremadeVoiceParticipantDto[];
  teamEnabled: boolean;
  teamAvailability: { available?: boolean; reason?: string } | null;
  teamSession: { id?: string; isRestricted?: boolean; participants?: TeamParticipant[] } | null;
  honor: { honorLevel?: number } | null;
  parental: { enabled?: boolean; isVoiceChatRestricted?: boolean } | null;
}

type Key = Exclude<keyof VoiceState, 'loaded'>;

const EMPTY: VoiceState = { loaded: false, availability: null, session: null, settings: null, participants: [], teamEnabled: false, teamAvailability: null, teamSession: null, honor: null, parental: null };

const ROUTES: Array<[string, Key]> = [
  [`${PARTY}/availability`, 'availability'],
  [`${PARTY}/session`, 'session'],
  [`${PARTY}/settings`, 'settings'],
  [`${PARTY}/participants`, 'participants'],
  [`${PARTY}/parental-controls-status`, 'parental'],
  [TEAM_ENABLED, 'teamEnabled'],
  [`${TEAM}/v2/availability`, 'teamAvailability'],
  [`${TEAM}/v1/session`, 'teamSession'],
  [HONOR, 'honor'],
];

const FLUSH_MS = 120;

export const voice = signal<VoiceState>(EMPTY);

const shape = (key: Key, data: unknown): VoiceState[Key] => {
  if (key === 'participants') return (Array.isArray(data) ? data : []) as VoiceState[Key];
  if (key === 'teamEnabled') return (data === true) as VoiceState[Key];
  return (data && typeof data === 'object' ? data : null) as VoiceState[Key];
};

let watchers = 0;
let stop: (() => void) | null = null;

function start(lcu: Lcu): () => void {
  let live = true;
  let pending: Partial<Record<Key, unknown>> = {};
  let timer: ReturnType<typeof setTimeout> | null = null;
  const stale = new Set<Key>();
  const flush = () => {
    timer = null;
    if (!live) return;
    const patch: Partial<VoiceState> = {};
    for (const [key, data] of Object.entries(pending) as Array<[Key, unknown]>) (patch as Record<string, unknown>)[key] = shape(key, data);
    pending = {};
    if (Object.keys(patch).length) voice.value = { ...voice.value, ...patch };
    for (const key of stale) void load(key);
    stale.clear();
  };
  const later = () => void (timer ??= setTimeout(flush, FLUSH_MS));
  const load = async (key: Key) => {
    const url = ROUTES.find((r) => r[1] === key)![0];
    const data = await getJson<unknown>(url);
    if (!live) return;
    pending[key] = data;
    later();
  };
  void Promise.all(ROUTES.map(async ([url, key]) => [key, await getJson<unknown>(url)] as const)).then((all) => {
    if (!live) return;
    const next: VoiceState = { ...voice.value, loaded: true };
    for (const [key, data] of all) (next as unknown as Record<string, unknown>)[key] = shape(key, data);
    voice.value = next;
  });
  const onEvent = (uri: string, eventType: string, data: unknown) => {
    const exact = ROUTES.find((r) => r[0] === uri);
    if (exact && eventType !== 'Delete' && data !== undefined) pending[exact[1]] = data;
    else if (exact) pending[exact[1]] = null;
    else {
      const parent = ROUTES.find((r) => uri.startsWith(`${r[0]}/`));
      if (!parent) return;
      stale.add(parent[1]);
    }
    later();
  };
  const offs = [lcu.events.onPrefix(`${PARTY}/`, onEvent), lcu.events.onPrefix(`${TEAM}/`, onEvent), lcu.events.onPrefix(TEAM_ENABLED, onEvent), lcu.events.onPrefix(HONOR, onEvent)];
  return () => {
    live = false;
    for (const off of offs) off();
    if (timer) clearTimeout(timer);
    voice.value = EMPTY;
  };
}

export function watchVoice(lcu: Lcu): () => void {
  if (watchers++ === 0) stop = start(lcu);
  let done = false;
  return () => {
    if (done) return;
    done = true;
    if (--watchers === 0) {
      stop?.();
      stop = null;
    }
  };
}

export type Channel = 'on' | 'off' | 'locked';

export interface TeamStatus {
  channel: Channel;
  reason: string | null;
  muteOnly: boolean;
  agreement: boolean;
}

export const inParty = (v: VoiceState): boolean => !!v.session?.id;
export const teamPeople = (v: VoiceState): TeamParticipant[] => (v.teamEnabled ? (v.teamSession?.participants ?? []) : []);
export const inTeam = (v: VoiceState): boolean => teamPeople(v).length > 0;

export function partyChannel(v: VoiceState): Channel {
  if (inParty(v)) return 'on';
  return v.availability?.voiceChannelAvailable ? 'off' : 'locked';
}

export function teamStatus(v: VoiceState): TeamStatus {
  const on = inTeam(v);
  const available = v.teamAvailability?.available === true;
  const reason = v.teamAvailability?.reason || null;
  const lowHonor = typeof v.honor?.honorLevel === 'number' && v.honor.honorLevel < MIN_HONOR;
  if (v.teamSession?.isRestricted || (available && lowHonor)) return { channel: on ? 'on' : available ? 'off' : 'locked', reason: HONOR_LOW, muteOnly: true, agreement: false };
  if (reason === AGREEMENT && !on) return { channel: 'off', reason, muteOnly: false, agreement: true };
  if (available || on) return { channel: on ? 'on' : 'off', reason: null, muteOnly: false, agreement: false };
  return { channel: 'locked', reason, muteOnly: false, agreement: false };
}

export const voiceShown = (v: VoiceState): boolean => !!v.availability?.enabled && (v.availability.showUI || v.teamEnabled);

export type Mark = 'speaking' | 'muted' | 'in' | null;

export function markOf(v: VoiceState, ids: readonly string[]): Mark {
  if (!ids.length) return null;
  const has = (id: string | undefined) => !!id && ids.includes(id);
  const team = teamPeople(v).find((p) => has(p.puuid));
  const party = inParty(v) ? v.participants.find((p) => has(p.puuid)) : undefined;
  if (!team && !party) return null;
  if (team?.isSpeaking || party?.isSpeaking) return 'speaking';
  if ((team?.isMuted ?? true) && (party?.isMuted ?? true)) return 'muted';
  return 'in';
}

export const keyName = (binding: string | undefined): string => {
  if (!binding || binding === '[<Unbound>]') return '';
  return binding.split('],[')[0]!.replace(/^\[|\]$/g, '');
};
