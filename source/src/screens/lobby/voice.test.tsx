import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { fakeLcu } from '../../test/fixtures';
import { Voice, VoiceMark } from './Voice';
import { setVoiceAgreementApi } from './voiceAgreement';
import { markOf, teamStatus, voice, type VoiceState } from './voiceData';

const roots: HTMLElement[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) act(() => render(null, root));
  vi.unstubAllGlobals();
  setVoiceAgreementApi(null);
});
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));

const P = '/lol-premade-voice/v1';
const T = '/lol-team-voice';
const ENABLED = '/lol-client-config/v3/client-config/lol.client_settings.team_voice.enabled';
const avail = (voiceChannelAvailable: boolean) => ({ enabled: true, showUI: true, voiceChannelAvailable, connectedToVoiceServer: true });
const settings = { inputMode: 'voiceActivity', localMicMuted: false, micLevel: 50, pttKey: '', pushToTalkTeamKey: '[T]' };

async function mount(routes: Record<string, unknown>, props: Partial<Parameters<typeof Voice>[0]> = {}) {
  setLocale('en_US');
  const f = vi.fn(async (url: string, _init?: RequestInit) => new Response(JSON.stringify(routes[url] ?? null), { status: url in routes ? 200 : 204 }));
  vi.stubGlobal('fetch', f);
  const root = document.createElement('div');
  document.body.append(root);
  roots.push(root);
  act(() => render(<Voice lcu={fakeLcu()} {...props} />, root));
  await settle();
  await settle();
  const open = () => act(() => root.querySelector<HTMLButtonElement>('.rlc-voice')!.click());
  const sent = (method: string, url: string) => f.mock.calls.find((c) => c[0] === url && c[1]?.method === method);
  const section = (name: string) => root.querySelector<HTMLElement>(`.rlc-voice-sec[aria-label="${name}"]`)!;
  const toggle = (name: string) => section(name).querySelector<HTMLInputElement>('.rlc-st-switch')!;
  const unmount = () => act(() => render(null, root));
  return { root, f, open, sent, section, toggle, unmount };
}

test('hidden while the client has voice off; the Voice button opens the panel and Escape closes it', async () => {
  const off = await mount({});
  expect(off.root.querySelector('.rlc-voice')).toBeNull();
  off.unmount();
  const { root, open } = await mount({ [`${P}/availability`]: avail(false), [`${P}/settings`]: settings });
  expect(root.querySelector('.rlc-voice')!.textContent).toBe('Voice');
  expect(root.querySelector('.rlc-voice-pop')).toBeNull();
  open();
  expect(root.querySelector('.rlc-voice-pop')).not.toBeNull();
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(root.querySelector('.rlc-voice-pop')).toBeNull();
});

test('party: locked when alone, the switch joins and leaves the channel', async () => {
  const alone = await mount({ [`${P}/availability`]: avail(false) });
  alone.open();
  expect(alone.toggle('Party').disabled).toBe(true);
  expect(alone.section('Party').textContent).toContain('two or more players');
  expect(alone.root.querySelector('.rlc-voice-sec[aria-label="Team"]')).toBeNull();
  alone.unmount();

  const out = await mount({ [`${P}/availability`]: avail(true), [`${P}/session`]: { id: '', participants: [] } });
  out.open();
  act(() => out.toggle('Party').click());
  expect(out.sent('POST', `${P}/session`)).toBeTruthy();
  out.unmount();

  const inside = await mount({
    [`${P}/availability`]: avail(true),
    [`${P}/session`]: { id: 's1', participants: [] },
    [`${P}/settings`]: settings,
    [`${P}/participants`]: [
      { puuid: 'a', displayName: 'Zack', isSpeaking: true, isMuted: false, volume: 60 },
      { puuid: 'b', displayName: 'Fred', isSpeaking: false, isMuted: true, volume: 50 },
    ],
  });
  expect(inside.root.querySelector('.rlc-voice-count')!.textContent).toBe('2');
  inside.open();
  expect(inside.toggle('Party').checked).toBe(true);
  const rows = [...inside.section('Party').querySelectorAll('.rlc-voice-person')];
  expect(rows.map((r) => r.getAttribute('aria-label'))).toEqual(['Zack · speaking', 'Fred · Mic muted']);
  act(() => rows[1]!.querySelector<HTMLButtonElement>('.rlc-voice-mic')!.click());
  expect(inside.sent('PUT', `${P}/participants/b/mute`)![1]).toMatchObject({ body: '0' });
  act(() => inside.toggle('Party').click());
  expect(inside.sent('DELETE', `${P}/session`)).toBeTruthy();
});

test('team: the switch joins, teammates take the seat name and are muted by puuid', async () => {
  const base = { [`${P}/availability`]: avail(false), [`${P}/settings`]: settings, [ENABLED]: true };
  const out = await mount({ ...base, [`${T}/v2/availability`]: { available: true, reason: '' }, [`${T}/v1/session`]: { id: '', participants: [] } });
  out.open();
  expect(out.section('Team').querySelector('.rlc-voice-key')!.textContent).toBe('T');
  act(() => out.toggle('Team').click());
  expect(out.sent('POST', `${T}/v1/session`)).toBeTruthy();
  out.unmount();

  const names = new Map([['x', 'Top']]);
  const inside = await mount(
    {
      ...base,
      [`${T}/v2/availability`]: { available: true, reason: '' },
      [`${T}/v1/session`]: {
        id: 't1',
        participants: [
          { puuid: 'me', isSpeaking: false, isMuted: false, volume: 50 },
          { puuid: 'x', isSpeaking: true, isMuted: false, volume: 70 },
          { puuid: 'y', isSpeaking: false, isMuted: false, volume: 50 },
        ],
      },
    },
    { names: (id) => names.get(id), selfIds: ['me'] },
  );
  inside.open();
  const rows = [...inside.section('Team').querySelectorAll('.rlc-voice-person')];
  expect(rows.map((r) => r.querySelector('.rlc-voice-name')!.textContent)).toEqual(['Top', 'Teammate 2']);
  act(() => rows[0]!.querySelector<HTMLButtonElement>('.rlc-voice-mic')!.click());
  expect(inside.sent('PUT', `${T}/v1/participants/x/mute/true`)).toBeTruthy();
  act(() => inside.root.querySelector<HTMLButtonElement>('.rlc-voice-self')!.click());
  expect(inside.sent('PUT', `${P}/self/mute`)![1]).toMatchObject({ body: '1' });
  act(() => inside.toggle('Team').click());
  expect(inside.sent('DELETE', `${T}/v1/session`)).toBeTruthy();
});

test('team: outside champ select the switch is locked with the reason; the agreement opens the client window', async () => {
  const base = { [`${P}/availability`]: avail(false), [`${P}/settings`]: settings, [ENABLED]: true };
  const lobby = await mount({ ...base, [`${T}/v2/availability`]: { available: false, reason: 'NOT_IN_ACTIVE_GAME_PHASE' } });
  lobby.open();
  expect(lobby.toggle('Team').disabled).toBe(true);
  expect(lobby.section('Team').textContent).toContain('champion select');
  lobby.unmount();

  const show = vi.fn();
  setVoiceAgreementApi({ getApi_SharedPlayerBehaviorApps: () => ({ showCommunicationsAgreementModal: show }) });
  const pending = await mount({ ...base, [`${T}/v2/availability`]: { available: false, reason: 'VOICE_COMPLIANCE_AGREEMENT_NOT_ACCEPTED' } });
  pending.open();
  expect(pending.toggle('Team').disabled).toBe(false);
  act(() => pending.section('Team').querySelector<HTMLButtonElement>('.rlc-voice-act')!.click());
  expect(show).toHaveBeenCalledTimes(1);
  expect(pending.sent('POST', `${T}/v1/session`)).toBeUndefined();
});

test('push to talk without team voice disables the mute; the mic level goes to the client', async () => {
  const ptt = await mount({ [`${P}/availability`]: avail(true), [`${P}/session`]: { id: 's1' }, [`${P}/settings`]: { inputMode: 'pushToTalk', pttKey: '[V]' } });
  const self = ptt.root.querySelector<HTMLButtonElement>('.rlc-voice-self')!;
  expect(self.disabled).toBe(true);
  expect(self.title).toBe('Push to talk: V');
  ptt.open();
  expect(ptt.section('Party').querySelector('.rlc-voice-key')!.textContent).toBe('V');
  const level = ptt.root.querySelector<HTMLInputElement>('.rlc-voice-me input[type="range"]')!;
  level.value = '80';
  act(() => void level.dispatchEvent(new Event('change', { bubbles: true })));
  expect(ptt.sent('PUT', `${P}/self/micLevel`)![1]).toMatchObject({ body: '80' });
});

test('team status follows the client rules and the mark shows who is speaking', () => {
  const state = (over: Partial<VoiceState>): VoiceState => ({ ...voice.peek(), teamEnabled: true, ...over });
  expect(teamStatus(state({ teamAvailability: { available: true } }))).toMatchObject({ channel: 'off', reason: null });
  expect(teamStatus(state({ teamAvailability: { available: false, reason: 'QUEUE_NOT_ENABLED' } }))).toMatchObject({ channel: 'locked', reason: 'QUEUE_NOT_ENABLED' });
  expect(teamStatus(state({ teamAvailability: { available: true }, honor: { honorLevel: 2 } }))).toMatchObject({ channel: 'off', muteOnly: true });
  const talking = state({
    teamAvailability: { available: false, reason: 'NOT_IN_ACTIVE_GAME_PHASE' },
    teamSession: {
      id: 't',
      participants: [
        { puuid: 'x', isSpeaking: true },
        { puuid: 'y', isMuted: true },
      ],
    },
  });
  expect(teamStatus(talking)).toMatchObject({ channel: 'on' });
  expect(markOf(talking, ['x'])).toBe('speaking');
  expect(markOf(talking, ['y'])).toBe('muted');
  expect(markOf(talking, ['z'])).toBeNull();
  const root = document.createElement('div');
  roots.push(root);
  act(() => {
    voice.value = talking;
    render(<VoiceMark ids={['other', 'x']} />, root);
  });
  expect(root.querySelector('.rlc-voice-mark')!.getAttribute('data-state')).toBe('speaking');
  act(() => void (voice.value = state({ teamSession: null })));
  expect(root.querySelector('.rlc-voice-mark')).toBeNull();
});
