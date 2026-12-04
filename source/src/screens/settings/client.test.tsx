import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { FALLBACK_SIZES, resetWindowManager, setUikitApi, windowSizes } from '../../shell/riotWindow';
import { DEFAULT_PREFS, prefs, setPrefs } from '../../shell/prefs';
import { AboutRows, anonymityFromGame, anonymityToGame, BlockListArea, NotificationRows, PrivacyArea, ReplaysArea, UiScaleRow, VoiceArea, WindowSizeRow } from './client';

let root: HTMLElement;
let routes: Record<string, unknown>;
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  routes = {};
  fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method && init.method !== 'GET') return new Response(null, { status: 204 });
    return url in routes ? Response.json(routes[url]) : new Response(null, { status: 404 });
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
  resetWindowManager();
});

const settle = async () => {
  for (let i = 0; i < 3; i++)
    await act(async () => {
      for (let j = 0; j < 4; j++) await new Promise((r) => setTimeout(r, 0));
    });
};
const sent = (method: string, url: string) =>
  fetchMock.mock.calls.filter(([u, i]) => u === url && (i as RequestInit | undefined)?.method === method).map(([, i]) => {
    const body = (i as RequestInit).body;
    return body === undefined ? undefined : JSON.parse(String(body));
  });
const sw = (key: string) => root.querySelector<HTMLInputElement>(`[data-key="${key}"]`)!;
const toggle = (key: string) => act(() => void sw(key).click());

test('window sizes come from Riot\u2019s window manager; without it, the three standard sizes', async () => {
  expect(await windowSizes()).toEqual(FALLBACK_SIZES);
  setUikitApi({ getWindowManager: () => ({ getValidWindowSizes: async () => [{ width: 1600, height: 900, scale: 1.25 }, { width: 1280, height: 720, scale: 1 }, { width: 'x' }] }) });
  expect(await windowSizes()).toEqual([
    { width: 1280, height: 720, scale: 1 },
    { width: 1600, height: 900, scale: 1.25 },
  ]);
  setUikitApi({ getWindowManager: () => ({ getValidWindowSizes: async () => [] }) });
  expect(await windowSizes()).toEqual(FALLBACK_SIZES);
});

test('window size: shows the current size and resizes through the same setting Riot\u2019s panel writes', async () => {
  routes['/riotclient/zoom-scale'] = 1;
  routes['/lol-settings/v1/local/video'] = { data: null, schemaVersion: 0 };
  act(() => render(<WindowSizeRow />, root));
  await settle();
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-key="video.ZoomScale"] button')];
  expect(buttons.map((b) => [b.textContent, b.getAttribute('aria-pressed')])).toEqual([
    ['1024 × 576', 'false'],
    ['1280 × 720', 'true'],
    ['1600 × 900', 'false'],
  ]);
  act(() => buttons[2]!.click());
  expect(sent('PATCH', '/lol-settings/v1/local/video')).toEqual([{ schemaVersion: 1, data: { ZoomScale: 1.25 } }]);
  expect(buttons[2]!.getAttribute('aria-pressed')).toBe('true');
});

test('interface size: more room, balanced (default) or like the client', () => {
  act(() => render(<UiScaleRow />, root));
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-key="uiScale"] button')];
  expect(buttons.map((b) => [b.textContent, b.getAttribute('aria-pressed')])).toEqual([
    ['More room', 'false'],
    ['Balanced', 'true'],
    ['Like the client', 'false'],
  ]);
  act(() => buttons[0]!.click());
  expect(prefs.value.uiScale).toBe('room');
  act(() => setPrefs({ uiScale: DEFAULT_PREFS.uiScale }));
});

test('notifications: invites from non-friends, collection and esports notices, saved to the account like Riot does', async () => {
  routes['/lol-settings/v2/account/LCUPreferences/lol-notifications'] = { data: { blockNonFriendGameInvites: false, disableEsportsNotifications: true }, schemaVersion: 1 };
  act(() => render(<NotificationRows />, root));
  await settle();
  expect([sw('notif.blockNonFriendGameInvites').checked, sw('notif.disableCollectionsNotifications').checked, sw('notif.disableEsportsNotifications').checked]).toEqual([false, true, false]);
  toggle('notif.blockNonFriendGameInvites');
  toggle('notif.disableEsportsNotifications');
  expect(sent('PATCH', '/lol-settings/v2/account/LCUPreferences/lol-notifications')).toEqual([
    { schemaVersion: 1, data: { blockNonFriendGameInvites: true } },
    { schemaVersion: 1, data: { disableEsportsNotifications: false } },
  ]);
});

test('anonymous mode follows Riot\u2019s mapping between the client toggles and the game representation', () => {
  expect(anonymityFromGame({ anonymityEnabled: false, nameOnlyAnonymityEnabled: false })).toEqual({ everything: false, mine: false });
  expect(anonymityFromGame({ anonymityEnabled: true, nameOnlyAnonymityEnabled: true })).toEqual({ everything: false, mine: true });
  expect(anonymityFromGame({ anonymityEnabled: true, nameOnlyAnonymityEnabled: false })).toEqual({ everything: true, mine: true });
  expect(anonymityToGame({ everything: false, mine: false }, 'mine', true)).toEqual({ anonymityEnabled: true, nameOnlyAnonymityEnabled: true });
  expect(anonymityToGame({ everything: false, mine: true }, 'everything', true)).toEqual({ anonymityEnabled: true, nameOnlyAnonymityEnabled: false });
  expect(anonymityToGame({ everything: true, mine: true }, 'everything', false)).toEqual({ anonymityEnabled: false, nameOnlyAnonymityEnabled: false });
});

test('privacy: hide my name posts the privacy view, hiding others is the game HUD setting, private profile only where Riot enables it', async () => {
  routes['/lol-summoner-profiles/v1/get-privacy-view'] = { anonymityEnabled: false, nameOnlyAnonymityEnabled: false };
  routes['/lol-summoner/v1/current-summoner/profile-privacy'] = { enabledState: 'DISABLED', setting: 'PUBLIC' };
  routes['/lol-game-settings/v1/game-settings'] = { HUD: { HidePlayerNames: false } };
  act(() => render(<PrivacyArea />, root));
  await settle();
  toggle('privacy.mine');
  expect(sent('POST', '/lol-summoner-profiles/v1/pco/privacy')).toEqual([{ anonymityEnabled: true, nameOnlyAnonymityEnabled: true }]);
  toggle('privacy.others');
  expect(sent('PATCH', '/lol-game-settings/v1/game-settings')).toEqual([{ HUD: { HidePlayerNames: true } }]);
  expect(root.querySelector('[data-key="privacy.profile"]')).toBeNull();
  expect(root.textContent).toContain('Riot has not enabled private profiles in your region.');
});

test('voice: join and mute options, input mode, a push-to-talk key captured in Riot\u2019s format, mic volume', async () => {
  routes['/lol-settings/v2/account/LCUPreferences/lol-premade-voice'] = { data: { autoJoin: false, inputMode: 'voiceActivity', pushToTalkKey: '' }, schemaVersion: 1 };
  routes['/lol-settings/v1/local/lol-premade-voice'] = { data: { inputVolume: 40, vadAuto: false, vadSensitivity: 65 }, schemaVersion: 1 };
  routes['/lol-premade-voice/v1/capturedevices'] = [{ handle: 'Default System Device', name: 'Default' }, { handle: 'mic-2', name: 'Headset' }];
  act(() => render(<VoiceArea />, root));
  await settle();
  expect(sw('voice.autoJoin').checked).toBe(false);
  expect(root.querySelector('[data-key="voice.pushToTalkKey"]')).toBeNull();
  expect(sw('voice.vadSensitivity')).not.toBeNull();
  act(() => void [...root.querySelectorAll<HTMLButtonElement>('[data-key="voice.inputMode"] button')].find((b) => b.textContent === 'Push to talk')!.click());
  const account = '/lol-settings/v2/account/LCUPreferences/lol-premade-voice';
  expect(sent('PATCH', account).at(-1)).toEqual({ schemaVersion: 1, data: { inputMode: 'pushToTalk' } });
  expect(root.querySelector('[data-key="voice.vadSensitivity"]')).toBeNull();
  const key = root.querySelector<HTMLButtonElement>('[data-key="voice.pushToTalkKey"]')!;
  expect(key.textContent).toBe('Unbound');
  act(() => key.click());
  expect(key.textContent).toBe('Press a key…');
  act(() => void window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyV', key: 'v' })));
  expect(sent('PATCH', account).at(-1)).toEqual({ schemaVersion: 1, data: { pushToTalkKey: '[v]' } });
  expect(key.textContent).toBe('V');
  const device = root.querySelector<HTMLSelectElement>('[data-key="voice.currentCaptureDeviceHandle"]')!;
  device.value = 'mic-2';
  act(() => void device.dispatchEvent(new Event('change', { bubbles: true })));
  expect(sent('PATCH', '/lol-settings/v1/local/lol-premade-voice').at(-1)).toEqual({ schemaVersion: 1, data: { currentCaptureDeviceHandle: 'mic-2' } });
});

test('blocked players: listed by Riot ID and unblocked by their chat id', async () => {
  routes['/lol-chat/v1/blocked-players'] = [{ id: 'abc@pvp.net', gameName: 'Rude', gameTag: 'LAS' }];
  act(() => render(<BlockListArea />, root));
  await settle();
  expect(root.querySelector('.rlc-st-line b')!.textContent).toBe('Rude #LAS');
  act(() => void root.querySelector<HTMLButtonElement>('.rlc-st-line button')!.click());
  expect(sent('DELETE', '/lol-chat/v1/blocked-players/abc@pvp.net')).toHaveLength(1);
  expect(root.textContent).toContain('Nobody blocked');
});

test('replay folders show Riot\u2019s defaults as hints and save what you type', async () => {
  routes['/lol-settings/v1/local/lol-replays'] = { data: {}, schemaVersion: 1 };
  routes['/lol-replays/v1/rofls/path/default'] = 'C:/Replays';
  routes['/lol-highlights/v1/highlights-folder-path/default'] = 'C:/Highlights';
  act(() => render(<ReplaysArea />, root));
  await settle();
  const input = root.querySelector<HTMLInputElement>('[data-key="replays.replays-folder-path"]')!;
  expect(input.placeholder).toBe('C:/Replays');
  input.value = ' D:/LoL replays ';
  act(() => void input.dispatchEvent(new Event('change', { bubbles: true })));
  expect(sent('PATCH', '/lol-settings/v1/local/lol-replays')).toEqual([{ schemaVersion: 1, data: { 'replays-folder-path': 'D:/LoL replays' } }]);
});

test('about: client and game versions; repair asks first, then requests it', async () => {
  routes['/system/v1/builds'] = { version: '16.23.843.1362' };
  routes['/lol-patch/v1/game-version'] = '16.23.8418428+branch.releases-16-23';
  act(() => render(<AboutRows />, root));
  await settle();
  expect(root.querySelector('.rlc-st-value')!.textContent).toBe('Client 16.23.843.1362 · Game 16.23.8418428');
  const button = (label: string) => [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === label)!;
  act(() => button('Repair').click());
  expect(sent('POST', '/lol-patch/v1/products/league_of_legends/partial-repair-request')).toHaveLength(0);
  act(() => button('Start repair').click());
  expect(sent('POST', '/lol-patch/v1/products/league_of_legends/partial-repair-request')).toHaveLength(1);
  expect(root.textContent).toContain('Repair requested');
});
