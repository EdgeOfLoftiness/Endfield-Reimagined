import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { fakeLcu } from '../../test/fixtures';
import { Voice } from './Voice';

afterEach(() => vi.unstubAllGlobals());
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const avail = (voiceChannelAvailable: boolean) => ({ enabled: true, showUI: true, voiceChannelAvailable, connectedToVoiceServer: true });

async function mount(routes: Record<string, unknown>) {
  setLocale('en_US');
  const f = vi.fn(async (url: string, _init?: RequestInit) => new Response(JSON.stringify(routes[url] ?? null), { status: url in routes ? 200 : 204 }));
  vi.stubGlobal('fetch', f);
  const root = document.createElement('div');
  act(() => render(<Voice lcu={fakeLcu()} />, root));
  await settle();
  await settle();
  return { root, f };
}

test('outside the channel: Join voice (disabled when alone in the party); click joins', async () => {
  const alone = await mount({ '/lol-premade-voice/v1/availability': avail(false), '/lol-premade-voice/v1/session': { id: '', participants: [] } });
  expect(alone.root.querySelector<HTMLButtonElement>('.rlc-voice')!.disabled).toBe(true);
  const { root, f } = await mount({ '/lol-premade-voice/v1/availability': avail(true), '/lol-premade-voice/v1/session': { id: '', participants: [] } });
  act(() => root.querySelector<HTMLButtonElement>('.rlc-voice')!.click());
  expect(f.mock.calls.some((c) => c[0] === '/lol-premade-voice/v1/session' && c[1]?.method === 'POST')).toBe(true);
});

test('in the channel: muting sends 1 and leaving deletes the session; push-to-talk disables the mute', async () => {
  const { root, f } = await mount({
    '/lol-premade-voice/v1/availability': avail(true),
    '/lol-premade-voice/v1/session': { id: 's1', participants: [] },
    '/lol-premade-voice/v1/settings': { inputMode: 'voiceActivity', localMicMuted: false },
    '/lol-premade-voice/v1/participants': [{ puuid: 'a', displayName: 'Zack', isSpeaking: true }],
  });
  act(() => root.querySelector<HTMLButtonElement>('.rlc-voice')!.click());
  const put = f.mock.calls.find((c) => c[0] === '/lol-premade-voice/v1/self/mute')!;
  expect(put[1]).toMatchObject({ method: 'PUT', body: '1' });
  act(() => root.querySelector<HTMLButtonElement>('.rlc-voice-leave')!.click());
  expect(f.mock.calls.some((c) => c[0] === '/lol-premade-voice/v1/session' && c[1]?.method === 'DELETE')).toBe(true);
  const ptt = await mount({ '/lol-premade-voice/v1/availability': avail(true), '/lol-premade-voice/v1/session': { id: 's1' }, '/lol-premade-voice/v1/settings': { inputMode: 'pushToTalk', pttKey: '[V]' } });
  const b = ptt.root.querySelector<HTMLButtonElement>('.rlc-voice')!;
  expect(b.disabled).toBe(true);
  expect(b.title).toBe('Push to talk: V');
});

test('in the channel: the button with the number opens the list of who is connected (who is speaking, who is muted, you)', async () => {
  const { root } = await mount({
    '/lol-premade-voice/v1/availability': avail(true),
    '/lol-premade-voice/v1/session': { id: 's1', participants: [] },
    '/lol-premade-voice/v1/settings': { inputMode: 'voiceActivity', localMicMuted: false },
    '/lol-premade-voice/v1/participants': [
      { puuid: 'a', displayName: 'Zack', isSpeaking: true, isMuted: false },
      { puuid: 'b', displayName: 'Fred', isSpeaking: false, isMuted: true },
    ],
  });
  const people = root.querySelector<HTMLButtonElement>('.rlc-voice-people')!;
  expect(people.getAttribute('aria-label')).toBe('In voice: 2');
  expect(root.querySelector('.rlc-voice-pop')).toBeNull();
  act(() => void people.dispatchEvent(new MouseEvent('mouseenter')));
  const rows = [...root.querySelectorAll('.rlc-voice-person')];
  expect(rows.map((r) => r.getAttribute('aria-label'))).toEqual(['Zack · speaking', 'Fred · Mic muted']);
  expect(rows[0]!.getAttribute('data-speaking')).toBe('true');
  expect(rows[1]!.querySelector('.rlc-voice-state')).not.toBeNull();
  act(() => void root.querySelector('.rlc-voice-group')!.dispatchEvent(new MouseEvent('mouseleave')));
  expect(root.querySelector('.rlc-voice-pop')).toBeNull();
  act(() => people.click());
  expect(root.querySelector('.rlc-voice-pop')).not.toBeNull();
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(root.querySelector('.rlc-voice-pop')).toBeNull();
});
