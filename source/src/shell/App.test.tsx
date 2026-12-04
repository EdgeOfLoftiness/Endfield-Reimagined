import { signal } from '@preact/signals';
import { render } from 'preact';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../i18n';
import type { Lcu, StoreState } from '../lcu';
import type { ResolvedTheme } from '../theme/resolve';
import type { ThemeEngine } from '../theme/engine';
import { fakeLcu, fakeThemes, friend as friendFixture, invitation, leader as leaderFixture, lobby as lobbyFixture, queue, readyCheck, search as searchFixture, session as sessionFixture } from '../test/fixtures';
import { background } from '../theme/background';
import { DEFAULT_BG } from '../theme/background';
import { App, RIOT_ROOT_ID } from './App';
import { RECOVERY, Safe } from './Boundary';
import { enabled, hideRiot, syncLayer } from './layer';
import { DEFAULT_PREFS, prefs } from './prefs';
import { liteAuto } from './perf';
import { FakeContext } from '../test/fakeAudio';

const glass: ResolvedTheme = { name: 'glass', label: 'Glass', tokens: { 'color.bg': '#0b1020' }, transition: 'wipe', backgrounds: { default: { theme: 'glass', path: '/fe/x/a.jpg' } } };
const editorial: ResolvedTheme = { name: 'editorial', label: 'Editorial', tokens: { 'color.bg': '#0e0e10' }, transition: 'fade', backgrounds: { default: { theme: 'editorial', path: '' } } };

let root: HTMLElement;
let riot: HTMLElement;
let phase: Lcu['gameflowPhase'];
let lcu: Lcu;
let themes: ThemeEngine;
const focused = signal(true);

const ready = <T,>(data: T): StoreState<T> => ({ status: 'ready', data });
const flush = async () => {
  await new Promise((r) => setTimeout(r, 0));
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
};
const shows = (sel: string, msg?: string) => vi.waitFor(() => expect(root.querySelector(sel), msg).not.toBeNull(), { timeout: 10_000 });
const short = () => new Promise((r) => setTimeout(r, 0));
const dom = signal(0);
const mount = (extra: Partial<Parameters<typeof App>[0]> = {}) => render(<App root={root} lcu={lcu} themes={themes} base="https://plugins/ReimaginedLC/" focused={focused} dom={dom} {...extra} />, root);

const SLOW = { ...RECOVERY };
beforeEach(() => {
  Object.assign(RECOVERY, { delays: [0, 0, 0], widgetDelays: [0, 0, 0], screenHoldMs: 0 });
  setLocale('en_US');
  delete window.DataStore;
  window.Toast = { success: vi.fn(), error: vi.fn() };
  HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined) as unknown as HTMLMediaElement['play'];
  HTMLMediaElement.prototype.pause = vi.fn() as unknown as HTMLMediaElement['pause'];
  syncLayer();
  enabled.value = false;
  focused.value = true;
  riot = document.body.appendChild(Object.assign(document.createElement('div'), { id: RIOT_ROOT_ID }));
  root = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'rlc-root' }));
  phase = signal(ready('None')) as Lcu['gameflowPhase'];
  lcu = fakeLcu({ gameflowPhase: phase });
  const active = signal(glass);
  themes = fakeThemes(active, [glass, editorial].map(({ name, label }) => ({ name, label })), (name) => void (active.value = name === 'editorial' ? editorial : glass));
});

afterEach(() => {
  Object.assign(RECOVERY, SLOW);
  render(null, root);
  root.remove();
  riot.remove();
  delete window.Toast;
  prefs.value = DEFAULT_PREFS;
});

test('with the layer off nothing shows and the Riot interface stays visible', async () => {
  mount();
  await flush();
  expect(root.dataset.visible).toBe('false');
  expect(root.querySelector('.rlc-app')).toBeNull();
  expect(riot.style.visibility).toBe('');
});

test('on in the None phase shows the home screen, applies the theme and hides the Riot interface', async () => {
  enabled.value = true;
  mount();
  await flush();
  expect(root.dataset.visible).toBe('true');
  expect(root.textContent).toContain('Play');
  expect(root.textContent).toContain('16.19');
  expect(root.style.getPropertyValue('--rlc-color-bg')).toBe('#0b1020');
  expect(root.dataset.transition).toBe('wipe');
  expect(root.querySelector('img.rlc-bg')!.getAttribute('src')).toBe('/fe/x/a.jpg');
  expect(riot.style.visibility).toBe('hidden');
});

test('Endfield Reimagined: stored transparent sidebars and framing do not apply', async () => {
  prefs.value = { ...DEFAULT_PREFS, sidebarGlass: true };
  enabled.value = true;
  mount();
  await flush();
  background.value = { ...DEFAULT_BG, posX: 10, posY: 90 };
  await flush();
  try {
    expect(root.hasAttribute('data-glass')).toBe(false);
    expect(root.querySelector<HTMLElement>('.rlc-app')!.style.getPropertyValue('--rlc-bg-pos')).toBe(`${DEFAULT_BG.posX}% ${DEFAULT_BG.posY}%`);
  } finally {
    background.value = DEFAULT_BG;
  }
});

test('with hideRiot off the Riot interface is not hidden', async () => {
  enabled.value = true;
  hideRiot.value = false;
  mount();
  await flush();
  expect(riot.style.visibility).toBe('');
});

test('a phase that stops answering keeps the last screen for a moment (no flash of Riot); if it stays unknown Riot comes back, and None shows it again', async () => {
  RECOVERY.screenHoldMs = 60;
  enabled.value = true;
  mount();
  await flush();
  phase.value = { status: 'loading', data: null };
  await flush();
  expect(root.dataset.visible).toBe('true');
  expect(riot.style.visibility).toBe('hidden');
  phase.value = ready('None');
  await flush();
  phase.value = { status: 'unavailable', data: null };
  await new Promise((r) => setTimeout(r, 120));
  await flush();
  expect(root.dataset.visible).toBe('false');
  expect(root.querySelector('.rlc-app')).toBeNull();
  expect(riot.style.visibility).toBe('');
  phase.value = ready('None');
  await flush();
  expect(root.dataset.visible).toBe('true');
  expect(riot.style.visibility).toBe('hidden');
});

test('an unavailable phase store never leaves an empty root covering the client', async () => {
  enabled.value = true;
  phase.value = { status: 'unavailable', data: null };
  mount();
  await flush();
  expect(root.dataset.visible).toBe('false');
  expect(riot.style.visibility).toBe('');
});

test('switching theme changes variables, transition and background without remounting', async () => {
  enabled.value = true;
  mount();
  await flush();
  themes.set('editorial');
  await short();
  expect(root.style.getPropertyValue('--rlc-color-bg')).toBe('#0e0e10');
  await flush();
  expect(root.style.getPropertyValue('--rlc-color-bg')).toBe('#0e0e10');
  expect(root.dataset.transition).toBe('fade');
  expect(root.querySelector('img.rlc-bg')).toBeNull();
});

test('no "Original client" button in the menu: the layer only turns off via the shortcut', async () => {
  enabled.value = true;
  mount();
  await flush();
  expect(Array.from(root.querySelectorAll('button')).some((b) => b.textContent?.includes('Original client') || b.getAttribute('aria-label') === 'Original client')).toBe(false);
  expect(enabled.value).toBe(true);
});

test('a screen that keeps throwing while rendering shows the notice in it after retrying; menu and layer carry on', async () => {
  enabled.value = true;
  const noise = vi.spyOn(console, 'error').mockImplementation(() => {});
  mount({ screens: { home: () => { throw new Error('broke'); } } });
  await vi.waitFor(() => expect(root.querySelector('.rlc-screen .rlc-lazy[data-failed="true"]')).not.toBeNull());
  expect(enabled.value).toBe(true);
  expect(root.dataset.visible).toBe('true');
  expect(root.querySelector('.rlc-screen .rlc-lazy[data-failed="true"]')).not.toBeNull();
  expect(root.querySelector('.rlc-rail')).not.toBeNull();
  expect(window.Toast!.error).not.toHaveBeenCalled();
  noise.mockRestore();
});

test('without the Riot root element the layer works the same way', async () => {
  riot.remove();
  enabled.value = true;
  expect(() => mount()).not.toThrow();
  await flush();
  expect(root.dataset.visible).toBe('true');
});

test('once the hold runs out with no screen, Riot comes back without waiting for the frame', async () => {
  enabled.value = true;
  mount();
  await flush();
  phase.value = { status: 'loading', data: null };
  await short();
  await short();
  expect(root.dataset.visible).toBe('false');
  expect(riot.style.visibility).toBe('');
});

test('turning the layer off while it is showing gives Riot back immediately', async () => {
  enabled.value = true;
  mount();
  await flush();
  enabled.value = false;
  await short();
  expect(root.dataset.visible).toBe('false');
  expect(riot.style.visibility).toBe('');
});

test('a champ select that keeps throwing gives Riot back after retrying and also removes the bar and the background', async () => {
  enabled.value = true;
  phase.value = ready('ChampSelect');
  const noise = vi.spyOn(console, 'error').mockImplementation(() => {});
  mount({ screens: { home: () => <div />, champselect: () => { throw new Error('broke'); } } });
  await vi.waitFor(() => expect(root.dataset.visible).toBe('false'));
  expect(riot.style.visibility).toBe('');
  expect(root.querySelector('.rlc-rail')).toBeNull();
  expect(root.querySelector('.rlc-bg')).toBeNull();
  noise.mockRestore();
});

test('unmounting the App gives Riot back and hides the root', async () => {
  enabled.value = true;
  mount();
  await flush();
  expect(riot.style.visibility).toBe('hidden');
  render(null, root);
  expect(riot.style.visibility).toBe('');
  expect(root.dataset.visible).toBe('false');
});

test('a disabled layer does not touch the visibility Riot set', async () => {
  riot.style.visibility = 'collapse';
  mount();
  await flush();
  expect(riot.style.visibility).toBe('collapse');
});

test('when the layer is turned off, Riot returns to the value it had before we hid it', async () => {
  riot.style.visibility = 'collapse';
  enabled.value = true;
  mount();
  await flush();
  expect(riot.style.visibility).toBe('hidden');
  enabled.value = false;
  await flush();
  expect(riot.style.visibility).toBe('collapse');
});

test('the Riot root appears after mount: it starts being hidden', async () => {
  riot.remove();
  enabled.value = true;
  mount();
  await flush();
  riot = document.body.appendChild(Object.assign(document.createElement('div'), { id: RIOT_ROOT_ID }));
  dom.value++;
  await short();
  expect(riot.style.visibility).toBe('hidden');
});

test('the Riot root is replaced while hidden: the new element keeps its own value', async () => {
  enabled.value = true;
  mount();
  await flush();
  expect(riot.style.visibility).toBe('hidden');
  riot.remove();
  riot = document.body.appendChild(Object.assign(document.createElement('div'), { id: RIOT_ROOT_ID }));
  riot.style.visibility = 'collapse';
  dom.value++;
  await short();
  expect(riot.style.visibility).toBe('hidden');
  enabled.value = false;
  await short();
  expect(riot.style.visibility).toBe('collapse');
});

test('the window bar shows; closing asks for confirmation before quitting the client', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetchMock);
  enabled.value = true;
  mount();
  await flush();
  root.querySelector<HTMLButtonElement>('button[aria-label="Close"]')!.click();
  await flush();
  expect(fetchMock.mock.calls.filter((c) => String(c[0]).includes('process-control'))).toHaveLength(0);
  const dialog = root.querySelector('[role="dialog"]')!;
  expect(dialog.textContent).toContain('Close League of Legends?');
  dialog.querySelector<HTMLButtonElement>('button[data-variant="primary"]')!.click();
  await flush();
  expect(fetchMock).toHaveBeenCalledWith('/process-control/v1/process/quit', { method: 'POST' });
  vi.unstubAllGlobals();
});

const LobbyStub = () => <div class="lobby-stub">lobby</div>;

test('in ReadyCheck shows the ready check over the screen; with suppressUx it does not', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
  enabled.value = true;
  phase.value = ready('ReadyCheck');
  lcu.readyCheck.value = ready(readyCheck());
  mount({ screens: { home: () => <div />, lobby: LobbyStub } });
  await flush();
  expect(root.querySelector('.lobby-stub')).not.toBeNull();
  expect(root.querySelector('.rlc-readycheck')).not.toBeNull();
  lcu.readyCheck.value = ready(readyCheck({ suppressUx: true }));
  await flush();
  expect(root.querySelector('.rlc-readycheck')).toBeNull();
  vi.unstubAllGlobals();
});

test('a ready check with the window unfocused brings the window to the front once', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal('fetch', fetchMock);
  enabled.value = true;
  focused.value = false;
  phase.value = ready('ReadyCheck');
  lcu.readyCheck.value = ready(readyCheck());
  mount({ screens: { home: () => <div />, lobby: LobbyStub } });
  await flush();
  lcu.readyCheck.value = ready(readyCheck({ timer: 3 }));
  await flush();
  const calls = fetchMock.mock.calls.map((c) => c[0]);
  expect(calls.filter((u) => u === '/riotclient/ux-show')).toHaveLength(1);
  expect(calls.filter((u) => u === '/riotclient/ux-flash')).toHaveLength(1);
  vi.unstubAllGlobals();
});

test('an exception in the ready check overlay turns the layer off and gives Riot back', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  enabled.value = true;
  phase.value = ready('ReadyCheck');
  lcu.readyCheck.value = ready(readyCheck());
  const Broken = (): never => {
    throw new Error('broke');
  };
  mount({ screens: { home: () => <div />, lobby: LobbyStub }, readyCheckOverlay: Broken });
  await vi.waitFor(() => expect(enabled.value).toBe(false));
  expect(riot.style.visibility).toBe('');
  vi.mocked(console.error).mockRestore();
});

test('a pending invitation shows on the home screen', async () => {
  enabled.value = true;
  lcu.invitations.value = ready([invitation()]);
  mount();
  await flush();
  expect(root.querySelector('.rlc-invite')!.textContent).toContain('Zack');
});

test('Play opens the modes screen and Back closes it', async () => {
  enabled.value = true;
  lcu.queues.value = ready([queue({ id: 400, name: 'Normal (Draft Pick)' })]);
  mount();
  await flush();
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Play')!.click();
  await flush();
  expect(root.querySelector('.rlc-modes')).not.toBeNull();
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Back')!.click();
  await flush();
  expect(root.querySelector('.rlc-modes')).toBeNull();
});

test('in the Lobby phase shows the Stage and the rail gets the Lobby item active', async () => {
  enabled.value = true;
  phase.value = ready('Lobby');
  lcu.lobby.value = ready(lobbyFixture([leaderFixture({ summonerName: 'Fred' })]));
  mount();
  await flush();
  expect(root.querySelector('.rlc-lobby')!.textContent).toContain('Fred');
  const lobbyItem = root.querySelector('.rlc-rail-item[aria-label="Lobby"]')!;
  expect(lobbyItem.getAttribute('aria-current')).toBe('page');
  expect(riot.style.visibility).toBe('hidden');
});

test('Custom on the modes screen opens the room list', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('[]', { status: 200 })));
  enabled.value = true;
  mount();
  await flush();
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Play')!.click();
  await flush();
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Custom')!.click();
  await flush();
  expect(root.querySelector('.rlc-modes:not(.rlc-custom)')).toBeNull();
  expect(root.querySelector('.rlc-custom')!.textContent).toContain('Create room');
  vi.unstubAllGlobals();
});

test('the modes screen open on the home screen closes when the route goes to the lobby (invitation accepted)', async () => {
  enabled.value = true;
  mount();
  await flush();
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Play')!.click();
  await flush();
  expect(root.querySelector('.rlc-modes')).not.toBeNull();
  lcu.lobby.value = ready(lobbyFixture([leaderFixture()]));
  phase.value = ready('Lobby');
  await flush();
  expect(root.querySelector('.rlc-lobby')).not.toBeNull();
  expect(root.querySelector('.rlc-modes')).toBeNull();
});

test('creating a lobby from Play while on Profile goes straight to the lobby once it exists, not back to Profile', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
  enabled.value = true;
  lcu.queues.value = ready([queue({ id: 400, name: 'Normal (Draft Pick)' })]);
  mount({ screens: { home: () => <div class="home-stub" />, lobby: LobbyStub }, views: { profile: () => <div class="stub-profile" /> } });
  await flush();
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Profile"]')!.click();
  await flush();
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Play"]')!.click();
  await flush();
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Normal (Draft Pick)')!.click();
  await flush();
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Confirm')!.click();
  await flush();
  expect(fetchMock).toHaveBeenCalledWith('/lol-lobby/v2/lobby', expect.objectContaining({ method: 'POST', body: '{"queueId":400}' }));
  expect(root.querySelector('.rlc-modes[aria-busy="true"]')).not.toBeNull();
  lcu.lobby.value = ready(lobbyFixture([leaderFixture()]));
  phase.value = ready('Lobby');
  await flush();
  expect(root.querySelector('.lobby-stub')).not.toBeNull();
  expect(root.querySelector('.stub-profile')).toBeNull();
  expect(root.querySelector('.home-stub')).toBeNull();
  expect(root.querySelector('.rlc-modes')).toBeNull();
  expect(root.querySelector('.rlc-rail-item[aria-label="Lobby"]')!.getAttribute('aria-current')).toBe('page');
  vi.unstubAllGlobals();
});

test('changing the mode of an existing lobby from Profile or Home goes back to the lobby', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 200 })));
  enabled.value = true;
  phase.value = ready('Lobby');
  lcu.lobby.value = ready(lobbyFixture([leaderFixture()]));
  lcu.queues.value = ready([queue({ id: 400, name: 'Normal (Draft Pick)' })]);
  mount({ screens: { home: () => <div class="home-stub" />, lobby: LobbyStub }, views: { profile: () => <div class="stub-profile" /> } });
  await flush();
  for (const from of ['Profile', 'Home']) {
    root.querySelector<HTMLButtonElement>(`.rlc-rail-item[aria-label="${from}"]`)!.click();
    await flush();
    expect(root.querySelector('.lobby-stub')).toBeNull();
    root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Play"]')!.click();
    await flush();
    [...root.querySelectorAll('button')].find((b) => b.textContent === 'Confirm')!.click();
    await flush();
    expect(root.querySelector('.lobby-stub'), from).not.toBeNull();
    expect(root.querySelector('.rlc-modes'), from).toBeNull();
  }
  vi.unstubAllGlobals();
});

test("an unknown phase shows the phase's readable name and the layer stays on", async () => {
  enabled.value = true;
  phase.value = ready('NewPhase' as never);
  mount();
  await flush();
  const screen = root.querySelector('.rlc-unknown')!;
  expect(screen.textContent).toContain('New phase');
  expect(screen.querySelector('button')).toBeNull();
  expect(enabled.value).toBe(true);
});

test('TerminatedInError shows the home screen and warns once', async () => {
  enabled.value = true;
  phase.value = ready('TerminatedInError');
  mount();
  await flush();
  expect(root.textContent).toContain('Play');
  dom.value++;
  await flush();
  expect(window.Toast!.error).toHaveBeenCalledTimes(1);
  expect(window.Toast!.error).toHaveBeenCalledWith('The game ended with an error');
});

test('ChampSelect shows the selection; with the session unavailable for longer than the hold, the original client', async () => {
  enabled.value = true;
  phase.value = ready('ChampSelect');
  lcu.champSelect.value = ready(sessionFixture());
  mount();
  await flush();
  await shows('.rlc-champselect');
  expect(riot.style.visibility).toBe('hidden');
  lcu.champSelect.value = { status: 'unavailable', data: null };
  await vi.waitFor(() => expect(root.dataset.visible).toBe('false'));
  expect(riot.style.visibility).toBe('');
});

test("an exception in champ select turns the layer off and gives Riot's selection back", async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  enabled.value = true;
  phase.value = ready('ChampSelect');
  const Broken = (): never => {
    throw new Error('broke');
  };
  mount({ screens: { home: () => <div />, champselect: Broken } });
  await vi.waitFor(() => expect(enabled.value).toBe(false));
  expect(riot.style.visibility).toBe('');
  vi.mocked(console.error).mockRestore();
});

test('a champ select error that clears up by itself recovers in place: the layer stays on and no warning shows', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  enabled.value = true;
  phase.value = ready('ChampSelect');
  let fails = 2;
  const Flaky = () => {
    if (fails-- > 0) throw new Error('half-updated session');
    return <section class="rlc-champselect ok" />;
  };
  mount({ screens: { home: () => <div />, champselect: Flaky } });
  await shows('.rlc-champselect.ok');
  expect(enabled.value).toBe(true);
  expect(window.Toast!.error).not.toHaveBeenCalled();
  vi.mocked(console.error).mockRestore();
});

test('a broken widget only hides itself and comes back on its own or when its key changes', async () => {
  const noise = vi.spyOn(console, 'error').mockImplementation(() => {});
  const box = document.body.appendChild(document.createElement('div'));
  let fails = 1;
  const Widget = () => {
    if (fails-- > 0) throw new Error('widget');
    return <p class="w">ok</p>;
  };
  render(<div><Safe><Widget /></Safe><p class="next">next</p></div>, box);
  expect(box.querySelector('.next')).not.toBeNull();
  await vi.waitFor(() => expect(box.querySelector('.w')).not.toBeNull());
  fails = 9;
  const Again = ({ k }: { k: number }) => <Safe reset={k}><Widget key={k} /></Safe>;
  render(<Again k={1} />, box);
  await flush();
  await flush();
  expect(box.querySelector('.w')).toBeNull();
  fails = 0;
  render(<Again k={2} />, box);
  await vi.waitFor(() => expect(box.querySelector('.w')).not.toBeNull());
  render(null, box);
  box.remove();
  noise.mockRestore();
});

test('game, honor and post-game have screens of ours and the rail marks the current screen', async () => {
  enabled.value = true;
  mount();
  for (const [p, cls, label] of [['InProgress', '.rlc-ingame', 'Game'], ['PreEndOfGame', '.rlc-honor', 'Honor'], ['EndOfGame', '.rlc-postgame', 'Results'], ['ChampSelect', '.rlc-champselect', 'Champion select']] as const) {
    phase.value = ready(p);
    await shows(cls, p);
    expect(root.querySelector(`.rlc-rail-item[aria-label="${label}"]`)!.getAttribute('aria-current')).toBe('page');
    expect(riot.style.visibility).toBe('hidden');
  }
});

test('in queue, Home leads to the home screen with the queue pill; Lobby (or the pill) goes back and the pill disappears', async () => {
  enabled.value = true;
  phase.value = ready('Matchmaking');
  lcu.lobby.value = ready(lobbyFixture([leaderFixture({ summonerName: 'Fred' })]));
  lcu.search.value = ready(searchFixture({ queueId: 420, isCurrentlyInQueue: true }));
  mount({ screens: { home: () => <div class="home-stub" />, lobby: LobbyStub } });
  await flush();
  expect(root.querySelector('.lobby-stub')).not.toBeNull();
  expect(root.querySelector('.rlc-qpill')).toBeNull();
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Home"]')!.click();
  await flush();
  expect(root.querySelector('.home-stub')).not.toBeNull();
  expect(root.querySelector('.lobby-stub')).toBeNull();
  expect(root.querySelector('.rlc-rail-item[aria-label="Home"]')!.getAttribute('aria-current')).toBe('page');
  expect(root.querySelector('.rlc-qpill')).not.toBeNull();
  root.querySelector<HTMLButtonElement>('.rlc-qpill-open')!.click();
  await flush();
  expect(root.querySelector('.lobby-stub')).not.toBeNull();
  expect(root.querySelector('.rlc-qpill')).toBeNull();
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Home"]')!.click();
  await flush();
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Lobby"]')!.click();
  await flush();
  expect(root.querySelector('.lobby-stub')).not.toBeNull();
});

test('the rail navigates to Profile, Collection and Settings outside the match flow; Home goes back', async () => {
  enabled.value = true;
  const Profile = () => <div class="stub-profile" />;
  mount({ views: { profile: Profile } });
  await flush();
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Profile"]')!.click();
  await flush();
  expect(root.querySelector('.stub-profile')).not.toBeNull();
  expect(root.querySelector('.rlc-rail-item[aria-label="Profile"]')!.getAttribute('aria-current')).toBe('page');
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Home"]')!.click();
  await flush();
  expect(root.querySelector('.stub-profile')).toBeNull();
  expect(root.textContent).toContain('Play');
});

test('entering champion select replaces the free screen with the phase', async () => {
  enabled.value = true;
  const Profile = () => <div class="stub-profile" />;
  mount({ views: { profile: Profile } });
  await flush();
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Profile"]')!.click();
  await flush();
  phase.value = ready('ChampSelect');
  lcu.champSelect.value = ready(sessionFixture());
  await flush();
  expect(root.querySelector('.stub-profile')).toBeNull();
  expect(root.querySelector('.rlc-champselect')).not.toBeNull();
  expect(root.querySelector('.rlc-rail-item[aria-label="Profile"]')).toBeNull();
});

test('right column and currency chip show up with the layer', async () => {
  enabled.value = true;
  mount();
  await flush();
  expect(root.querySelector('.rlc-rc')).not.toBeNull();
});

test('clicking a friend opens the conversation in the dock (creating it if needed); the chat button minimizes', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response('[]', { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
  enabled.value = true;
  lcu.friends.value = ready([friendFixture({ id: 'zack@pvp.net', gameName: 'Zack', availability: 'chat' })]);
  mount();
  await flush();
  root.querySelector<HTMLButtonElement>('.rlc-rc-avatar[aria-label="Zack"]')!.click();
  await flush();
  expect(fetchMock.mock.calls.some((c) => c[0] === '/lol-chat/v1/conversations' && JSON.parse(c[1].body).id === 'zack@pvp.net')).toBe(true);
  expect(root.querySelector('.rlc-chat-dock')!.getAttribute('data-open')).toBe('true');
  expect(root.querySelector('.rlc-chat-window')!.getAttribute('aria-label')).toBe('Zack');
  root.querySelector<HTMLButtonElement>('.rlc-chat-window button[aria-label="Close conversation"]')!.click();
  await flush();
  expect(root.querySelector('.rlc-chat-window[aria-label="Zack"]')).toBeNull();
  expect(root.querySelector('.rlc-chat-dock')!.getAttribute('data-open')).toBeNull();
  root.querySelector<HTMLButtonElement>('.rlc-rc-chatbtn')!.click();
  await flush();
  expect(root.querySelector('.rlc-chat-dock')!.getAttribute('data-open')).toBe('true');
  root.querySelector<HTMLButtonElement>('.rlc-rc-chatbtn')!.click();
  await flush();
  expect(root.querySelector('.rlc-chat-dock')!.getAttribute('data-open')).toBeNull();
  vi.unstubAllGlobals();
});

test('the room chat shows in the lobby from the room id', async () => {
  enabled.value = true;
  phase.value = ready('Lobby');
  lcu.lobby.value = ready({ ...lobbyFixture([leaderFixture()]), multiUserChatId: 'room-1' });
  lcu.conversations.value = ready([{ id: 'room-1@lol-lobby.pvp.net', unreadMessageCount: 0, type: 'customGame' }] as never);
  mount();
  await flush();
  expect(root.querySelector('.rlc-ctx')).not.toBeNull();
});

test('the room chat hides while the modes screen is open and comes back when it closes', async () => {
  enabled.value = true;
  phase.value = ready('Lobby');
  lcu.lobby.value = ready({ ...lobbyFixture([leaderFixture()]), multiUserChatId: 'room-1' });
  lcu.conversations.value = ready([{ id: 'room-1@lol-lobby.pvp.net', unreadMessageCount: 0, type: 'customGame' }] as never);
  mount();
  await flush();
  expect(root.querySelector('.rlc-ctx')!.getAttribute('data-hidden')).toBeNull();
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Play"]')!.click();
  await flush();
  expect(root.querySelector('.rlc-modes')).not.toBeNull();
  expect(root.querySelector('.rlc-ctx')!.getAttribute('data-hidden')).toBe('true');
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Play"]')!.click();
  await flush();
  expect(root.querySelector('.rlc-ctx')!.getAttribute('data-hidden')).toBeNull();
});

test('the champ select room chat is not joined while waiting to spectate someone else’s game', async () => {
  enabled.value = true;
  phase.value = ready('ChampSelect');
  const chatDetails = { multiUserChatId: 'cs-room', multiUserChatPassword: 'pw', mucJwtDto: null };
  lcu.champSelect.value = ready({ id: 's', localPlayerCellId: -1, isSpectating: true, myTeam: [], theirTeam: [], actions: [], chatDetails, timer: { phase: 'GAME_STARTING', adjustedTimeLeftInPhase: 60000, totalTimeInPhase: 60000, internalNowInEpochMs: 0, isInfinite: false } } as never);
  lcu.conversations.value = ready([{ id: 'cs-room', unreadMessageCount: 0, type: 'championSelect' }] as never);
  mount();
  await flush();
  expect(root.querySelector('.rlc-app')!.getAttribute('data-screen')).toBe('champselect');
  expect(root.querySelector('.rlc-ctx')).toBeNull();
});

test('custom background: the chosen splash replaces the theme background on the home screen, with dimming', async () => {
  enabled.value = true;
  lcu.game = { ...lcu.game, splash: async (id) => (id === 103001 ? '/s/103001.jpg' : null) };
  mount();
  await flush();
  background.value = { ...DEFAULT_BG, global: { kind: 'splash', skinId: 103001 }, dim: 0.4 };
  await flush();
  expect(root.querySelector('img.rlc-bg')!.getAttribute('src')).toBe('/s/103001.jpg');
  expect(root.querySelector<HTMLElement>('.rlc-app')!.style.getPropertyValue('--rlc-bg-dim')).toBe('0.4');
  background.value = DEFAULT_BG;
});

test('Settings opens the settings screen', async () => {
  enabled.value = true;
  mount();
  await flush();
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Settings"]')!.click();
  await shows('.rlc-settings');
});

test('preferences: transitions go to data-motion and a disabled video does not play', async () => {
  enabled.value = true;
  themes.active.value = { ...themes.active.value, backgrounds: { default: { theme: 'glass', path: '/fe/x/a.webm' } } };
  prefs.value = { ...DEFAULT_PREFS, motion: 'off', video: false };
  mount();
  await flush();
  expect(root.dataset.motion).toBe('off');
  const play = HTMLMediaElement.prototype.play as unknown as ReturnType<typeof vi.fn>;
  play.mockClear();
  focused.value = false;
  await flush();
  focused.value = true;
  await flush();
  expect(play).not.toHaveBeenCalled();
});

const music = () => {
  FakeContext.made = [];
  vi.stubGlobal('AudioContext', FakeContext);
  const real = globalThis.fetch;
  vi.stubGlobal('fetch', vi.fn(async (u: string, init?: RequestInit) => (String(u).endsWith('background-loop.ogg') ? new Response(new ArrayBuffer(8)) : real(u, init))));
  const ctx = () => FakeContext.made.at(-1);
  const level = () => ctx()?.gain.gain.value ?? 0;
  return { ctx, level };
};
const clientAudio = (over: Record<string, unknown> = {}) => signal(ready({ schemaVersion: 5, data: { masterSoundEnabled: true, musicEnabled: true, clientAmbienceMusicEnabled: true, musicVolume: 40, ...over } })) as Lcu['audioSettings'];

test("background music: the Endfield loop plays on every screen at the client's music volume, drops to a fifth unfocused, stops in champ select and is released in game", async () => {
  enabled.value = true;
  prefs.value = { ...DEFAULT_PREFS, video: false };
  lcu = fakeLcu({ gameflowPhase: phase, audioSettings: clientAudio() });
  const m = music();
  mount();
  await vi.waitFor(() => expect(m.ctx()?.sources).toHaveLength(1));
  await vi.waitFor(() => expect(m.level()).toBeCloseTo(0.4));
  expect(m.ctx()!.options).toEqual({ sampleRate: 32000 });
  expect(m.ctx()!.sources[0]!.loop).toBe(true);
  expect(vi.mocked(fetch).mock.calls.some(([u]) => String(u).endsWith('endfield/audio/background-loop.ogg'))).toBe(true);
  focused.value = false;
  await vi.waitFor(() => expect(m.level()).toBeCloseTo(0.08));
  expect(m.ctx()!.suspend).not.toHaveBeenCalled();
  focused.value = true;
  await vi.waitFor(() => expect(m.level()).toBeCloseTo(0.4));
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Profile"]')!.click();
  await shows('.rlc-app[data-screen="profile"]');
  await flush();
  expect(m.level()).toBeCloseTo(0.4);
  expect(FakeContext.made).toHaveLength(1);
  const first = m.ctx()!;
  phase.value = ready('ChampSelect');
  await vi.waitFor(() => expect(m.level()).toBe(0));
  await vi.waitFor(() => expect(first.suspend).toHaveBeenCalled(), { timeout: 3000 });
  phase.value = ready('InProgress');
  await vi.waitFor(() => expect(first.close).toHaveBeenCalled(), { timeout: 3000 });
  vi.unstubAllGlobals();
});

test('background music: with the client music off nothing loads; turning it on starts it and volume changes apply without reloading', async () => {
  enabled.value = true;
  prefs.value = { ...DEFAULT_PREFS, video: false };
  const audio = clientAudio({ clientAmbienceMusicEnabled: false });
  lcu = fakeLcu({ gameflowPhase: phase, audioSettings: audio });
  const m = music();
  mount();
  await flush();
  expect(FakeContext.made).toHaveLength(0);
  audio.value = clientAudio({ musicVolume: 20 }).value;
  await vi.waitFor(() => expect(m.level()).toBeCloseTo(0.2));
  audio.value = clientAudio({ musicVolume: 60 }).value;
  await vi.waitFor(() => expect(m.level()).toBeCloseTo(0.6));
  expect(FakeContext.made).toHaveLength(1);
  expect(m.ctx()!.sources).toHaveLength(1);
  vi.unstubAllGlobals();
});

test("button clicks follow the client's effects: pref volume times the effects channel; effects or master sound off silence them", async () => {
  enabled.value = true;
  prefs.value = { ...DEFAULT_PREFS, video: false, clickVolume: 0.5 };
  const audio = clientAudio({ musicEnabled: false, sfxEnabled: true, sfxVolume: 40 });
  lcu = fakeLcu({ gameflowPhase: phase, audioSettings: audio });
  const clicks: HTMLAudioElement[] = [];
  const Real = window.Audio;
  vi.stubGlobal('Audio', function (src?: string) {
    const a = new Real(src);
    if (src?.includes('/sfx-')) clicks.push(a);
    return a;
  });
  mount();
  await flush();
  const profile = () => root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Profile"]')!;
  profile().click();
  expect(clicks).toHaveLength(1);
  expect(clicks[0]!.volume).toBeCloseTo(0.2);
  audio.value = clientAudio({ sfxEnabled: false, sfxVolume: 40 }).value;
  await flush();
  profile().click();
  audio.value = clientAudio({ masterSoundEnabled: false, sfxEnabled: true, sfxVolume: 40 }).value;
  await flush();
  profile().click();
  expect(clicks).toHaveLength(1);
  vi.unstubAllGlobals();
});

test('background music: a framed tab (Riot site, like Worlds) pauses the music, as in the client', async () => {
  enabled.value = true;
  prefs.value = { ...DEFAULT_PREFS, video: false, homeView: 'bulletin' };
  lcu = fakeLcu({ gameflowPhase: phase, audioSettings: clientAudio() });
  const nav = { data: [{ title: 'ARAM: Mayhem', action: { type: 'lc_home_tab', payload: { tabId: 'aram' } } }, { title: 'Worlds', action: { type: 'iframed', payload: { url: 'https://embed.example/worlds' } } }] };
  const m = music();
  vi.stubGlobal('fetch', vi.fn(async (u: string) => (String(u).endsWith('background-loop.ogg') ? new Response(new ArrayBuffer(8)) : new Response(JSON.stringify(String(u).includes('client-nav') ? nav : {}), { status: 200 }))));
  mount();
  await shows('.rlc-feat-tabs button');
  await vi.waitFor(() => expect(m.level()).toBeCloseTo(0.4));
  [...root.querySelectorAll<HTMLButtonElement>('.rlc-feat-tabs button')].find((b) => b.textContent === 'Worlds')!.click();
  await vi.waitFor(() => expect(m.level()).toBe(0));
  [...root.querySelectorAll<HTMLButtonElement>('.rlc-feat-tabs button')].find((b) => b.textContent === 'ARAM: Mayhem')!.click();
  await vi.waitFor(() => expect(m.level()).toBeCloseTo(0.4));
  vi.unstubAllGlobals();
});

test('the rail has Loot between Collection and Events and opens its own view; a dot marks a new item', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('[]', { status: 200 })));
  enabled.value = true;
  mount();
  await flush();
  const labels = [...root.querySelectorAll('.rlc-rail-item')].map((b) => b.getAttribute('aria-label'));
  expect(labels.slice(labels.indexOf('Collection'), labels.indexOf('Collection') + 3)).toEqual(['Collection', 'Loot', 'Events']);
  const loot = () => root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Loot"]')!;
  expect(loot().querySelector('svg')).not.toBeNull();
  expect(loot().querySelector('.rlc-rail-dot')).toBeNull();
  loot().click();
  await shows('.rlc-loot-view .rlc-loot');
  expect(root.querySelector('.rlc-app')!.getAttribute('data-screen')).toBe('loot');
  expect(loot().getAttribute('aria-current')).toBe('page');
  lcu.loot.value = ready([{ lootId: 'CHEST_generic', type: 'CHEST', count: 1, isNew: true }] as never);
  await flush();
  expect(loot().querySelector('.rlc-rail-dot')).not.toBeNull();
  vi.unstubAllGlobals();
});

test('the global background applies on every screen and view, including the game one', async () => {
  enabled.value = true;
  lcu.game = { ...lcu.game, splash: async (id) => (id === 7 ? '/s/mine.jpg' : null) };
  const stub = () => <div class="stub" />;
  const views = { profile: stub, collection: stub, loot: stub, events: stub, store: stub, settings: stub };
  mount({ views, screens: { home: stub, lobby: stub, champselect: stub, postgame: stub, honor: stub, ingame: stub } });
  await flush();
  background.value = { ...DEFAULT_BG, global: { kind: 'splash', skinId: 7 }, dim: 0.9, blur: 3 };
  await flush();
  const bg = () => root.querySelector('img.rlc-bg')!.getAttribute('src');
  expect(bg()).toBe('/s/mine.jpg');
  expect(root.querySelector('.rlc-app')!.getAttribute('data-custom-bg')).toBe('true');
  expect(root.querySelector<HTMLElement>('.rlc-app')!.style.getPropertyValue('--rlc-bg-dim')).toBe('0.85');
  for (const label of ['Profile', 'Collection', 'Loot', 'Events', 'Store', 'Settings']) {
    root.querySelector<HTMLButtonElement>(`.rlc-rail-item[aria-label="${label}"]`)!.click();
    await flush();
    expect(bg(), label).toBe('/s/mine.jpg');
  }
  lcu.lobby.value = ready(lobbyFixture([leaderFixture()]));
  for (const p of ['Lobby', 'ChampSelect', 'EndOfGame', 'PreEndOfGame'] as const) {
    if (p === 'ChampSelect') lcu.champSelect.value = ready(sessionFixture());
    phase.value = ready(p);
    await flush();
    expect(bg(), p).toBe('/s/mine.jpg');
  }
  for (const p of ['GameStart', 'InProgress', 'WaitingForStats'] as const) {
    phase.value = ready(p);
    await flush();
    expect(bg(), p).toBe('/s/mine.jpg');
    expect(root.querySelector('.rlc-app')!.getAttribute('data-custom-bg'), p).toBe('true');
  }
  background.value = DEFAULT_BG;
});

test('pinned friends drawer: the App sets data-social so screens shrink; in champion select it removes the mark', async () => {
  enabled.value = true;
  mount({ screens: { champselect: () => <div class="cs-stub" /> } });
  await flush();
  const app = () => root.querySelector('.rlc-app')!;
  expect(app().getAttribute('data-social')).toBeNull();
  prefs.value = { ...DEFAULT_PREFS, socialPinned: true };
  await flush();
  expect(app().getAttribute('data-social')).toBe('pinned');
  expect(root.querySelector('.rlc-rc')!.getAttribute('data-open')).toBe('true');
  phase.value = ready('ChampSelect');
  lcu.champSelect.value = ready({}) as never;
  await flush();
  expect(app().getAttribute('data-social')).toBeNull();
  phase.value = ready('None');
  await flush();
  expect(app().getAttribute('data-social')).toBe('pinned');
});

test('lite mode: data-lite attribute according to auto/on/off and full transitions become reduced', async () => {
  enabled.value = true;
  liteAuto.value = false;
  prefs.value = { ...DEFAULT_PREFS, lite: 'on' };
  mount();
  await flush();
  expect(root.dataset.lite).toBe('');
  expect(root.dataset.motion).toBe('reduced');
  prefs.value = { ...DEFAULT_PREFS, lite: 'auto' };
  await flush();
  expect(root.dataset.lite).toBeUndefined();
  expect(root.dataset.motion).toBe('full');
  liteAuto.value = true;
  await flush();
  expect(root.dataset.lite).toBe('');
  prefs.value = { ...DEFAULT_PREFS, lite: 'off' };
  await flush();
  expect(root.dataset.lite).toBeUndefined();
  liteAuto.value = false;
});

test('Riot interface frozen only while the layer is visible', async () => {
  enabled.value = true;
  prefs.value = { ...DEFAULT_PREFS };
  mount();
  await flush();
  expect(riot.dataset.rlcFrozen).toBe('');
  enabled.value = false;
  await flush();
  expect(riot.dataset.rlcFrozen).toBeUndefined();
});

test('friends drawer: a quick hover does not open it; resting for a moment opens it and it closes right on leaving', async () => {
  enabled.value = true;
  mount();
  await flush();
  const rc = () => root.querySelector('.rlc-rc')!;
  const wait = async (ms: number) => {
    await new Promise((r) => setTimeout(r, ms));
    await flush();
  };
  rc().dispatchEvent(new MouseEvent('mouseenter'));
  rc().dispatchEvent(new MouseEvent('mouseleave'));
  await wait(300);
  expect(rc().getAttribute('data-open')).toBeNull();
  rc().dispatchEvent(new MouseEvent('mouseenter'));
  await wait(300);
  expect(rc().getAttribute('data-open')).toBe('true');
  rc().dispatchEvent(new MouseEvent('mouseleave'));
  await wait(450);
  expect(rc().getAttribute('data-open')).toBeNull();
});

test('Home with only the background: image without dimming or blurring', async () => {
  enabled.value = true;
  prefs.value = { ...DEFAULT_PREFS, homeBare: true };
  mount();
  await flush();
  background.value = { ...DEFAULT_BG, dim: 0.9, blur: 3 };
  await flush();
  const app = () => root.querySelector<HTMLElement>('.rlc-app')!;
  expect(app().style.getPropertyValue('--rlc-bg-dim')).toBe('0');
  expect(app().style.getPropertyValue('--rlc-bg-blur')).toBe('0px');
  prefs.value = { ...DEFAULT_PREFS };
  await flush();
  expect(app().style.getPropertyValue('--rlc-bg-dim')).toBe('0.85');
  background.value = DEFAULT_BG;
});

test('during the game you can go to Home to see the background and return to the game through the rail', async () => {
  enabled.value = true;
  mount({ screens: { home: () => <div class="home-stub" />, ingame: () => <div class="ingame-stub" /> } });
  phase.value = ready('InProgress');
  await flush();
  expect(root.querySelector('.ingame-stub')).not.toBeNull();
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Home"]')!.click();
  await flush();
  expect(root.querySelector('.home-stub')).not.toBeNull();
  expect(root.querySelector('.ingame-stub')).toBeNull();
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Game"]')!.click();
  await flush();
  expect(root.querySelector('.ingame-stub')).not.toBeNull();
});

test('at the end of the game, View profile of a player opens their profile; Home goes back to the scoreboard', async () => {
  enabled.value = true;
  phase.value = ready('EndOfGame');
  mount();
  await shows('.rlc-postgame');
  const { openProfile } = await import('./nav');
  openProfile('other-puuid');
  await shows('.rlc-profile');
  expect(root.querySelector('.rlc-postgame')).toBeNull();
  (root.querySelector('.rlc-rail-item[aria-label="Home"]') as HTMLButtonElement).click();
  await shows('.rlc-postgame');
});

test('Play in the rail, right below Home, opens and closes the mode choice (also with Home showing only the background)', async () => {
  enabled.value = true;
  prefs.value = { ...DEFAULT_PREFS, homeBare: true };
  lcu.queues.value = ready([queue({ id: 400, name: 'Normal (Draft Pick)' })]);
  mount();
  await flush();
  const items = [...root.querySelectorAll('.rlc-rail-item')].map((b) => b.getAttribute('aria-label'));
  expect(items.slice(0, 2)).toEqual(['Home', 'Play']);
  const play = root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Play"]')!;
  play.click();
  await flush();
  expect(root.querySelector('.rlc-modes')).not.toBeNull();
  expect(play.getAttribute('aria-current')).toBe('page');
  expect(root.querySelector('.rlc-rail-item[aria-label="Home"]')!.getAttribute('aria-current')).toBeNull();
  play.click();
  await flush();
  expect(root.querySelector('.rlc-modes')).toBeNull();
});

test('an error inside a screen stays in it (notice and Try again); the layer stays on', async () => {
  const { ScreenBoundary } = await import('./Boundary');
  const { render: r, h } = await import('preact');
  let boom = true;
  const Bad = () => {
    if (boom) throw new Error('new Riot field');
    return h('p', { class: 'ok' }, 'back');
  };
  const box = document.body.appendChild(document.createElement('div'));
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
  r(h(ScreenBoundary, null, h(Bad, null)), box);
  await vi.waitFor(() => expect(box.querySelector('.rlc-lazy[data-failed="true"]')!.textContent).toContain('Try again'));
  boom = false;
  box.querySelector<HTMLButtonElement>('.rlc-lazy button')!.click();
  await flush();
  expect(box.querySelector('.ok')!.textContent).toBe('back');
  spy.mockRestore();
  r(null, box);
  box.remove();
});

test('game screen: video background stays paused during the game and plays again while waiting for the results', async () => {
  enabled.value = true;
  themes.active.value = { ...glass, backgrounds: { default: { theme: 'glass', path: '/fe/x/v.webm' } } };
  phase.value = ready('InProgress');
  const play = vi.mocked(HTMLMediaElement.prototype.play);
  const pause = vi.mocked(HTMLMediaElement.prototype.pause);
  mount();
  await flush();
  expect(root.querySelector('video.rlc-bg')!.getAttribute('src')).toBe('/fe/x/v.webm');
  expect(pause).toHaveBeenCalled();
  expect(play).not.toHaveBeenCalled();
  phase.value = ready('WaitingForStats');
  await flush();
  expect(play).toHaveBeenCalled();
});

test('friend in an open party: their menu has Join party, which requests to join by the presence id', async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
  enabled.value = true;
  const pty = JSON.stringify({ partyId: 'party-1', isPartyOpen: true, maxPlayers: 5, summonerPuuids: ['zack'] });
  prefs.value = { ...DEFAULT_PREFS, socialPinned: true };
  lcu.friends.value = ready([friendFixture({ id: 'zack@pvp.net', gameName: 'Zack', availability: 'chat', lol: { pty } }), friendFixture({ gameName: 'Fred', availability: 'chat' })]);
  mount();
  await flush();
  const menuOf = (name: string) => {
    const row = [...root.querySelectorAll('.rlc-rc-friend')].find((r) => r.querySelector('.rlc-rc-fname')?.textContent === name)!;
    row.querySelector<HTMLButtonElement>('.rlc-col-menu')!.click();
  };
  const items = () => [...root.querySelectorAll('.rlc-menu button')].map((b) => b.textContent);
  menuOf('Fred');
  await flush();
  expect(items()).not.toContain('Join party');
  root.querySelector<HTMLElement>('.rlc-menu-backdrop')!.click();
  await flush();
  menuOf('Zack');
  await flush();
  [...root.querySelectorAll<HTMLButtonElement>('.rlc-menu button')].find((b) => b.textContent === 'Join party')!.click();
  await flush();
  expect(fetchMock.mock.calls.some((c) => c[0] === '/lol-lobby/v2/party/party-1/join' && c[1].method === 'POST')).toBe(true);
});

test('Move to folder: an existing folder moves directly; a new name creates the folder and moves the friend into it', async () => {
  const groups = [{ id: 0, name: '**Default', priority: 4, isMetaGroup: false }, { id: 1, name: 'Duo', priority: 5, isMetaGroup: false }];
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/lol-chat/v1/friend-groups' && init?.method === 'POST') groups.push({ id: 7, name: JSON.parse(String(init.body)).name, priority: 1, isMetaGroup: false });
    if (url === '/lol-chat/v1/friend-groups' && init?.method === 'GET') return new Response(JSON.stringify(groups), { status: 200 });
    return new Response(null, { status: 204 });
  });
  vi.stubGlobal('fetch', fetchMock);
  enabled.value = true;
  prefs.value = { ...DEFAULT_PREFS, socialPinned: true };
  lcu.friendGroups.value = ready(groups as never);
  lcu.friends.value = ready([friendFixture({ id: 'zack@pvp.net', gameName: 'Zack', availability: 'chat', groupId: 0 })]);
  mount();
  await flush();
  const open = async () => {
    root.querySelector<HTMLButtonElement>('.rlc-rc-friend .rlc-col-menu')!.click();
    await flush();
    [...root.querySelectorAll<HTMLButtonElement>('.rlc-menu button')].find((b) => b.textContent === 'Move to folder')!.click();
    await flush();
  };
  const puts = () => fetchMock.mock.calls.filter((c) => c[0] === '/lol-chat/v1/friends/zack%40pvp.net' && c[1]?.method === 'PUT').map((c) => JSON.parse(String(c[1]!.body)));
  await open();
  const pills = [...root.querySelectorAll<HTMLButtonElement>('.rlc-move-groups button')];
  expect(pills.map((b) => b.textContent)).toEqual(['Duo', 'General']);
  expect(pills[1]!.disabled).toBe(true);
  pills[0]!.click();
  await flush();
  expect(puts()).toEqual([{ groupId: 1 }]);
  expect(root.querySelector('.rlc-move-friend')).toBeNull();

  await open();
  const input = root.querySelector<HTMLInputElement>('.rlc-move-new input')!;
  input.value = 'Clash';
  input.dispatchEvent(new Event('input'));
  await flush();
  root.querySelector<HTMLFormElement>('.rlc-move-new')!.requestSubmit();
  await flush();
  expect(fetchMock.mock.calls.some((c) => c[0] === '/lol-chat/v1/friend-groups' && c[1]?.method === 'POST' && JSON.parse(String(c[1].body)).name === 'Clash')).toBe(true);
  expect(puts()).toEqual([{ groupId: 1 }, { groupId: 7 }]);
});

test('home opens on the command deck; its profile link opens your own profile', async () => {
  const ranked = { queueMap: { RANKED_SOLO_5x5: { tier: 'GOLD', division: 'II', leaguePoints: 10, wins: 1, losses: 1 } } };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (u: string) => {
      const url = String(u);
      const body = url.includes('current-ranked-stats') ? ranked : url.includes('missions') || url.includes('champion-summary') ? [] : {};
      return new Response(JSON.stringify(body), { status: 200 });
    }),
  );
  enabled.value = true;
  lcu = fakeLcu({ currentSummoner: signal({ status: 'ready', data: { puuid: 'me', gameName: 'Hins', tagLine: 'LAS', summonerLevel: 30 } }) as Lcu['currentSummoner'] });
  mount();
  await shows('.ef-deck-rank .ef-deck-link');
  expect(root.querySelector('.ef-deck-id h1')!.textContent).toBe('Hins#LAS');
  root.querySelector<HTMLButtonElement>('.ef-deck-rank .ef-deck-link')!.click();
  await vi.waitFor(() => expect(root.querySelector('.rlc-app')!.getAttribute('data-screen')).toBe('profile'));
  vi.unstubAllGlobals();
});

test('the rail has Field ops right before Settings and it opens the ops view on the remembered tab', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('[]', { status: 200 })));
  prefs.value = { ...DEFAULT_PREFS, opsTab: 'radio' };
  enabled.value = true;
  mount();
  await flush();
  const labels = [...root.querySelectorAll('.rlc-rail-item')].map((b) => b.getAttribute('aria-label'));
  expect(labels.slice(-2)).toEqual(['Field ops', 'Settings']);
  root.querySelector<HTMLButtonElement>('.rlc-rail-item[aria-label="Field ops"]')!.click();
  await shows('.ef-ops');
  expect(root.querySelector('.rlc-app')!.getAttribute('data-screen')).toBe('ops');
  expect(root.querySelector('.ef-ops')!.getAttribute('data-tab')).toBe('radio');
  expect(root.querySelector('.rlc-rail-item[aria-label="Field ops"] svg')).not.toBeNull();
  vi.unstubAllGlobals();
});

