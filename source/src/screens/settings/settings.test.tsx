import { signal } from '@preact/signals';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale, t } from '../../i18n';
import { DEFAULT_PREFS, effectiveLocale, prefs, sanitizePrefs } from '../../shell/prefs';
import { fakeLcu, fakeThemes } from '../../test/fixtures';
import type { ResolvedTheme } from '../../theme/resolve';
import * as bg from '../../theme/background';
import { readyCheckPreview } from '../../shell/overlays/ReadyCheck';
import { Settings } from './Settings';
import { formatBind, humanize } from './game';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const btn = (text: string, scope: ParentNode = root) => [...scope.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === text || b.getAttribute('aria-label') === text);
const area = (id: string) => act(() => root.querySelector<HTMLButtonElement>(`.rlc-st-navitem[data-area="${id}"]`)!.click());
const section = (id: string) => root.querySelector<HTMLElement>(`.rlc-st-area[data-area="${id}"]`)!;
const mute = (name: string) => root.querySelector<HTMLButtonElement>(`button.rlc-st-mute[aria-label$=": ${name}"]`)!;
const typeSearch = (v: string) =>
  act(() => {
    const search = root.querySelector<HTMLInputElement>('.rlc-st-search')!;
    search.value = v;
    search.dispatchEvent(new Event('input', { bubbles: true }));
  });
const sw = (label: string) => root.querySelector<HTMLInputElement>(`input[role="switch"][aria-label="${label}"]`)!;
const store = new Map<string, unknown>();
const chatSettings = { friendRequestToastsDisabled: false, messageNotificationsEnabled: false, chatGroupOffline: true, chatFilterDisabled: true, chatWindow: { width: 530 } };

const glass: ResolvedTheme = { name: 'glass', label: 'Glass', tokens: { 'color.bg': '#0b1020', 'color.accent': '#ffffff' }, transition: 'wipe', backgrounds: {} };

beforeEach(() => {
  setLocale('en_US');
  store.clear();
  prefs.value = DEFAULT_PREFS;
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  window.Toast = { success: vi.fn(), error: vi.fn() };
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn(async (url: string) => {
    if (url === '/lol-game-settings/v1/game-settings-schema')
      return new Response(JSON.stringify({ General: { EnableAudio: { default: true }, CursorScale: { default: 0.5 }, GameMouseSpeed: { default: 10 }, CoolCount: { default: 3 }, WindowMode: { default: 0 }, ShowCoolThing: { default: true } }, Volume: { MusicVolume: { default: 0.75 }, MusicMute: { default: false } }, FloatingText: { Gold_Enabled: { default: true } } }), { status: 200 });
    if (url === '/lol-game-settings/v1/game-settings') return new Response(JSON.stringify({ General: { EnableAudio: false, CursorScale: 0.7, WindowMode: 2 } }), { status: 200 });
    if (url === '/lol-chat/v1/settings') return new Response(JSON.stringify(chatSettings), { status: 200 });
    if (url === '/lol-game-settings/v1/input-settings') return new Response(JSON.stringify({ GameEvents: { evtCastSpell1: '[q]', evtOpenShop: '[Ctrl][p],[<Unbound>]' }, Quickbinds: { evtCastSpell1smart: true } }), { status: 200 });
    return new Response('true', { status: 200 });
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
  delete window.DataStore;
  delete window.Toast;
  bg.background.value = bg.DEFAULT_BG;
});

function mount(overrides: Partial<ReturnType<typeof fakeThemes>> = {}) {
  const set = vi.fn();
  const themes = { ...fakeThemes(signal(glass), [{ name: 'glass', label: 'Glass' }, { name: 'editorial', label: 'Editorial' }], set), ...overrides };
  act(() => render(<Settings lcu={fakeLcu()} themes={themes} />, root));
  return { set, themes };
}

test('preferences: known values only', () => {
  expect(sanitizePrefs({ motion: 'turbo', video: 'yes', champSelectLayout: 'classic', locale: 'en', openOnStart: true })).toMatchObject({ motion: 'full', video: true, locale: 'en', openOnStart: true });
  expect(sanitizePrefs(null)).toMatchObject({ motion: 'full', locale: 'auto', openOnStart: null });
  expect(sanitizePrefs({ readyCheckStyle: 'disc' }).readyCheckStyle).toBe('iris');
  expect(sanitizePrefs({ readyCheckStyle: 'band' }).readyCheckStyle).toBe('band');
});

test('layout: a side index with Client and In game groups; every setting is on one page, in order', async () => {
  mount();
  await settle();
  const groups = [...root.querySelectorAll<HTMLElement>('.rlc-st-navgroup')].map((g) => [g.querySelector('p')!.textContent, [...g.querySelectorAll<HTMLElement>('.rlc-st-navitem')].map((b) => b.dataset.area)]);
  expect(groups).toEqual([
    ['Client', ['sound', 'look', 'anim', 'notif', 'voice', 'privacy', 'blocked', 'plug', 'general']],
    ['In game', ['gaudio', 'controls', 'hud', 'gchat', 'graphics', 'keys', 'replays']],
  ]);
  expect([...root.querySelectorAll<HTMLElement>('.rlc-st-main > .rlc-st-area')].map((a) => a.dataset.area)).toEqual(['sound', 'look', 'anim', 'notif', 'voice', 'privacy', 'blocked', 'plug', 'general', 'gaudio', 'controls', 'hud', 'gchat', 'graphics', 'keys', 'replays']);
  expect(section('controls').querySelector('.rlc-st-areahead h2')!.textContent).toBe('Controls');
  expect(section('controls').querySelector('.rlc-st-areahead p')!.textContent).toBe('Mouse, camera, attacks and casting');
  expect(root.querySelector('.rlc-st-navitem[aria-current="true"]')!.getAttribute('data-area')).toBe('sound');
  area('graphics');
  expect(root.querySelector('.rlc-st-navitem[aria-current="true"]')!.getAttribute('data-area')).toBe('graphics');
  expect(sw('Click sounds')).toBeNull();
  expect(sw('Friend request alerts')).not.toBeNull();
});

test('game settings are sorted by what they do: mouse, window, volumes and the rest under their own titles', async () => {
  mount();
  await settle();
  const titles = (id: string) => [...section(id).querySelectorAll('.rlc-st-card > h3')].map((h) => h.textContent);
  expect(titles('controls')).toEqual(['Mouse and cursor', 'Other']);
  expect(titles('graphics')).toEqual(['Window']);
  expect(titles('gaudio')).toEqual(['Game sound', 'Volumes']);
  expect(titles('hud')).toEqual(['Combat text']);
  expect(section('controls').querySelector('[data-key="General.GameMouseSpeed"]')).not.toBeNull();
  expect(section('graphics').querySelector('[data-key="General.WindowMode"]')).not.toBeNull();
});

test('search: typing filters every area down to the matching settings, highlights the match and Escape clears it', async () => {
  mount();
  await settle();
  typeSearch('mouse speed');
  expect(root.querySelector('.rlc-st-panels')!.getAttribute('data-searching')).toBe('true');
  const lines = () => [...root.querySelectorAll<HTMLElement>('.rlc-st-line')].map((l) => l.dataset.name);
  expect(lines()).toEqual(['Mouse speed']);
  expect(root.querySelector('.rlc-st-line mark')!.textContent).toBe('Mouse speed');
  await settle();
  expect(root.querySelector('.rlc-st-results')!.textContent).toBe('1 settings match');
  const empty = (el: Element) => el.hasAttribute('data-empty');
  expect(empty(section('controls'))).toBe(false);
  expect(empty(section('graphics'))).toBe(true);
  expect(empty(section('controls').querySelector('[data-key="General.GameMouseSpeed"]')!.closest('.rlc-st-card')!)).toBe(false);
  expect([...section('controls').querySelectorAll('.rlc-st-card')].filter((c) => !empty(c))).toHaveLength(1);
  typeSearch('volumes');
  expect(lines()).toEqual(['Game audio', 'Music']);
  typeSearch('cool');
  expect(lines()).toEqual(['Cool count', 'Cool thing']);
  typeSearch('controls');
  expect(lines()).toEqual(expect.arrayContaining(['Mouse speed', 'Cursor size']));
  typeSearch('xyz-nothing');
  expect(lines()).toEqual([]);
  await settle();
  expect(root.querySelector('.rlc-st-results')!.textContent).toBe('Nothing found');
  const search = root.querySelector<HTMLInputElement>('.rlc-st-search')!;
  act(() => void search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  expect(search.value).toBe('');
  expect(root.querySelector('.rlc-st-panels')!.hasAttribute('data-searching')).toBe(false);
  expect(lines().length).toBeGreaterThan(20);
  act(() => void window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', ctrlKey: true })));
  expect(document.activeElement).toBe(search);
});

test('animations: transitions, video and animations write to the preferences', () => {
  mount();
  area('anim');
  act(() => btn('Off', root.querySelector('[role="group"][aria-label="Transitions"]')!)!.click());
  expect(prefs.value.motion).toBe('off');
  expect((store.get('rlc.prefs') as { motion: string }).motion).toBe('off');
  act(() => sw('Background video').click());
  act(() => sw('Match found').click());
  act(() => sw('Lobby entrance').click());
  expect(prefs.value).toMatchObject({ video: false, readyCheckAnim: false, lobbyAnim: false });

  const style = root.querySelector<HTMLSelectElement>('select[aria-label="Match found style"]')!;
  expect(style.value).toBe('iris');
  expect([...style.options].map((o) => o.textContent)).toEqual(['Iris', 'Glass curtain', 'Wave', 'Band', 'Card', 'Cinema']);
  style.value = 'cinema';
  act(() => void style.dispatchEvent(new Event('change')));
  expect(prefs.value.readyCheckStyle).toBe('cinema');
  act(() => btn('Preview')!.click());
  expect(readyCheckPreview.value).toBe(true);
  readyCheckPreview.value = false;
});

test('sound: one click mutes the click sounds; the slider sets their volume', () => {
  mount();
  area('sound');
  expect(mute('Click sounds').getAttribute('aria-pressed')).toBe('false');
  act(() => mute('Click sounds').click());
  expect(prefs.value.clicks).toBe(false);
  expect(mute('Click sounds').getAttribute('aria-pressed')).toBe('true');
  expect(section('sound').textContent).toContain('Muted');
  const clickVol = root.querySelector<HTMLInputElement>('input[type="range"][data-key="clickVolume"]')!;
  act(() => {
    clickVol.value = '0.2';
    clickVol.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(prefs.value.clickVolume).toBe(0.2);
  expect((store.get('rlc.prefs') as { clickVolume: number }).clickVolume).toBe(0.2);
});

test('sound: the client audio card shows the Riot client settings (music muted, master 2%) and writes each change back to the client', async () => {
  const lcu = fakeLcu({ audioSettings: signal({ status: 'ready', data: { schemaVersion: 5, data: { masterSoundEnabled: true, masterVolume: 2, musicEnabled: false, clientAmbienceMusicEnabled: true } } }) as never });
  act(() => render(<Settings lcu={lcu} themes={fakeThemes(signal(glass), [{ name: 'glass', label: 'Glass' }], vi.fn())} />, root));
  const card = root.querySelector('[data-card="client-audio"]')!;
  expect(card.querySelector('h3')!.textContent).toBe('Client audio');
  expect(mute('Background music').getAttribute('aria-pressed')).toBe('true');
  expect(mute('Master volume').getAttribute('aria-pressed')).toBe('false');
  const range = (key: string) => card.querySelector<HTMLInputElement>(`input[type="range"][data-key="${key}"]`)!;
  expect(range('masterVolume').value).toBe('0.02');
  expect(card.textContent).toContain('2%');
  const patches = () => fetchMock.mock.calls.filter(([u, i]) => u === '/lol-settings/v1/local/lol-audio' && (i as RequestInit | undefined)?.method === 'PATCH').map(([, i]) => JSON.parse(String((i as RequestInit).body)));
  act(() => mute('Background music').click());
  expect(patches().at(-1)).toEqual({ schemaVersion: 5, data: { musicEnabled: true, clientAmbienceMusicEnabled: true } });
  act(() => {
    range('musicVolume').value = '0.35';
    range('musicVolume').dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(patches()).toHaveLength(1);
  act(() => void range('musicVolume').dispatchEvent(new Event('change', { bubbles: true })));
  expect(patches().slice(-2)).toEqual([{ schemaVersion: 5, data: { musicVolume: 35 } }, { schemaVersion: 5, data: { musicEnabled: true, clientAmbienceMusicEnabled: true } }]);
  act(() => mute('Master volume').click());
  expect(patches().at(-1)).toEqual({ schemaVersion: 5, data: { masterSoundEnabled: false } });
  await settle();
});

test('switches say ON or OFF in the stylesheet', async () => {
  const css = (await import('node:fs')).readFileSync('src/ui/css/settings.css', 'utf8');
  expect(css).toMatch(/\.rlc-st-switch::before \{ content: 'OFF'/);
  expect(css).toMatch(/\.rlc-st-switch:checked::before \{ content: 'ON'/);
});

test('plugins: each switch writes its preference; splashes warns that others see it', () => {
  mount();
  area('plug');
  expect(root.textContent).toContain('Others see this background');
  for (const label of ['Recommended runes (OP.GG)', 'Use the matchup', 'Apply on lock-in', 'All splashes as profile background']) act(() => sw(label).click());
  expect(prefs.value).toMatchObject({ runesAuto: false, runesMatchup: false, runesApplyOnLock: true, allSplashes: true });
});

test('general: startup choice as buttons', () => {
  mount();
  area('general');
  act(() => btn('Original client')!.click());
  expect(prefs.value).toMatchObject({ openOnStart: false });
});

test('general: the all game modes switch is on by default and writes the preference', () => {
  expect(sanitizePrefs({}).showAllModes).toBe(true);
  expect(sanitizePrefs({ showAllModes: 'yes' }).showAllModes).toBe(true);
  expect(sanitizePrefs({ allModes: false }).showAllModes).toBe(true);
  expect(sanitizePrefs({ showAllModes: false }).showAllModes).toBe(false);
  mount();
  area('general');
  expect(sw('All game modes').checked).toBe(true);
  act(() => sw('All game modes').click());
  expect(prefs.value.showAllModes).toBe(false);
  act(() => {
    prefs.value = { ...prefs.value, showAllModes: true };
  });
});

test('background: dimming stops at 85%', () => {
  mount();
  area('look');
  const dim = root.querySelector<HTMLInputElement>('.rlc-st-bg input[type="range"][data-key="dim"]')!;
  expect(dim.max).toBe('0.85');
  act(() => {
    dim.value = '0.95';
    dim.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(bg.background.value.dim).toBeLessThanOrEqual(0.85);
});

test('Endfield Reimagined: appearance has no themes section, JSON import, new theme or custom CSS', () => {
  mount();
  area('look');
  expect(root.querySelector('.rlc-st-themes, .rlc-st-theme, .rlc-st-import')).toBeNull();
  expect(root.querySelector('.rlc-st-appearance input[type="file"][accept*="json"]')).toBeNull();
  expect(root.textContent).not.toContain('Import JSON');
  expect(root.textContent).not.toContain('New theme');
  expect(root.textContent).not.toContain('LoL themes');
  expect(root.querySelector('.rlc-st-css, .rlc-st-appearance textarea')).toBeNull();
  expect(root.textContent).toContain(t('homeBareSetting'));
  expect(root.textContent).toContain(t('riftMapSetting'));
  expect(root.querySelector('.rlc-st-bg')).not.toBeNull();
});

test('Endfield Reimagined: appearance has no transparent side bars or background framing', () => {
  mount();
  area('look');
  expect(root.textContent).not.toContain('Transparent side bars');
  expect(root.textContent).not.toContain('Horizontal framing');
  expect(root.textContent).not.toContain('Vertical framing');
  expect(root.querySelector('.rlc-st-bg input[data-key="posX"], .rlc-st-bg input[data-key="posY"]')).toBeNull();
  expect(root.querySelector('.rlc-st-bg input[data-key="dim"]')).not.toBeNull();
  expect(root.querySelector('.rlc-st-bg input[data-key="blur"]')).not.toBeNull();
});

test('game: readable names, never the schema key', async () => {
  mount();
  await settle();
  const text = section('controls').textContent! + section('gaudio').textContent!;
  expect(text).toContain('Game audio');
  expect(text).toContain('Cool thing');
  expect(text).toContain('Mouse speed');
  for (const raw of ['EnableAudio', 'General.', 'GameMouseSpeed', 'ShowCoolThing']) expect(text).not.toContain(raw);
  expect(humanize('EnableHUDAnimations')).toBe('Hud animations');
  expect(humanize('Damage_Enabled')).toBe('Damage');
  expect(humanize('evtCastSpell1')).toBe('Cast spell1');
});

test('game: window mode as named buttons', async () => {
  mount();
  await settle();
  const group = root.querySelector('[role="group"][data-key="General.WindowMode"]')!;
  expect(btn('Borderless', group)!.getAttribute('aria-pressed')).toBe('true');
  act(() => btn('Windowed', group)!.click());
  await settle();
  const patch = fetchMock.mock.calls.find((c) => c[1]?.method === 'PATCH')!;
  expect(JSON.parse(patch[1].body)).toEqual({ General: { WindowMode: 1 } });
});

test('game: form generated from the schema, with the current values; changing saves', async () => {
  mount();
  await settle();
  const audio = root.querySelector<HTMLInputElement>('input[type="checkbox"][data-key="General.EnableAudio"]')!;
  expect(audio.checked).toBe(false);
  act(() => audio.click());
  await settle();
  const patch = fetchMock.mock.calls.find((c) => c[0] === '/lol-game-settings/v1/game-settings' && c[1]?.method === 'PATCH')!;
  expect(JSON.parse(patch[1].body)).toEqual({ General: { EnableAudio: true } });
  expect(fetchMock.mock.calls.some((c) => c[0] === '/lol-game-settings/v1/save')).toBe(true);
});

test('game: an empty number does not save; an integer field saves an integer', async () => {
  mount();
  await settle();
  const speed = root.querySelector<HTMLInputElement>('input[data-key="General.CoolCount"]')!;
  const change = (v: string) =>
    act(() => {
      speed.value = v;
      speed.dispatchEvent(new Event('change', { bubbles: true }));
    });
  change('');
  await settle();
  expect(fetchMock.mock.calls.some((c) => c[1]?.method === 'PATCH')).toBe(false);
  change('7.6');
  await settle();
  const patch = fetchMock.mock.calls.find((c) => c[1]?.method === 'PATCH')!;
  expect(JSON.parse(patch[1].body)).toEqual({ General: { CoolCount: 8 } });
});

test('game: a write rejected by the LCU puts the box back to its previous value', async () => {
  mount();
  await settle();
  fetchMock.mockImplementation(async () => new Response(JSON.stringify({ message: 'no' }), { status: 500 }));
  const audio = root.querySelector<HTMLInputElement>('input[type="checkbox"][data-key="General.EnableAudio"]')!;
  act(() => audio.click());
  expect(audio.checked).toBe(true);
  await settle();
  await settle();
  expect(audio.checked).toBe(false);
});

test('notifications: friend request alert writes the opposite to chat, along with the rest of the settings', async () => {
  mount();
  area('notif');
  await settle();
  const toasts = sw('Friend request alerts');
  expect(toasts.checked).toBe(true);
  expect(root.textContent).toContain('Gold');
  act(() => toasts.click());
  await settle();
  const put = fetchMock.mock.calls.find((c) => c[0] === '/lol-chat/v1/settings' && c[1]?.method === 'PUT')!;
  expect(JSON.parse(put[1].body)).toMatchObject({ friendRequestToastsDisabled: true, chatWindow: { width: 530 } });
});

test('in-game audio: each channel is one row; its speaker button mutes it with one click', async () => {
  mount();
  await settle();
  const audio = section('gaudio');
  expect(audio.querySelector('input[type="range"][data-key="Volume.MusicVolume"]')).not.toBeNull();
  expect(audio.querySelector('input[data-key="Volume.MusicMute"]')).toBeNull();
  act(() => mute('Music').click());
  await settle();
  const patch = fetchMock.mock.calls.find((c) => c[0] === '/lol-game-settings/v1/game-settings' && c[1]?.method === 'PATCH')!;
  expect(JSON.parse(patch[1].body)).toEqual({ Volume: { MusicMute: true } });
});

test('shortcuts: readable keys and quick cast writes', async () => {
  expect(formatBind('[Ctrl][p],[<Unbound>]')).toBe('Ctrl + P');
  expect(formatBind('[<Unbound>]')).toBe('Unbound');
  expect(formatBind('[Alt] [Button 2], [Ctrl] [Button 2]')).toBe('Alt + Mouse 2 / Ctrl + Mouse 2');
  mount();
  area('keys');
  await settle();
  expect(root.textContent).toContain('Shop');
  act(() => sw('Quick cast: Ability 1').click());
  await settle();
  const patch = fetchMock.mock.calls.find((c) => c[0] === '/lol-game-settings/v1/input-settings' && c[1]?.method === 'PATCH')!;
  expect(JSON.parse(patch[1].body)).toEqual({ Quickbinds: { evtCastSpell1smart: false } });
});

test('language: a fixed preference beats the client locale', () => {
  expect(effectiveLocale('auto', 'en_US')).toBe('en_US');
  expect(effectiveLocale('en', 'pt_BR')).toBe('en_US');
  expect(effectiveLocale('auto', undefined)).toBeNull();
});

test('background: a new file deletes the previous one; a file too large or of the wrong type is rejected', async () => {
  const put = vi.spyOn(bg, 'putMedia').mockResolvedValue('kept');
  const del = vi.spyOn(bg, 'deleteMedia').mockResolvedValue();
  bg.background.value = { ...bg.DEFAULT_BG, global: { kind: 'file', key: 'bg-old', mime: 'image/png' } };
  mount();
  area('look');
  const input = root.querySelector<HTMLInputElement>('.rlc-st-bg input[type="file"]')!;
  const pick = async (file: File) => {
    Object.defineProperty(input, 'files', { value: [file], configurable: true });
    act(() => void input.dispatchEvent(new Event('change', { bubbles: true })));
    await settle();
    await settle();
  };
  await pick(new File(['x'], 'a.svg', { type: 'image/svg+xml' }));
  expect(put).not.toHaveBeenCalled();
  const big = new File(['x'], 'big.webm', { type: 'video/webm' });
  Object.defineProperty(big, 'size', { value: bg.MAX_MEDIA_BYTES + 1 });
  await pick(big);
  expect(put).not.toHaveBeenCalled();
  expect(window.Toast!.error).toHaveBeenCalledTimes(2);
  await pick(new File(['x'], 'b.png', { type: 'image/png' }));
  expect(put).toHaveBeenCalledTimes(1);
  expect(del).toHaveBeenCalledWith('bg-old');
  expect(bg.background.value.global).toMatchObject({ kind: 'file', mime: 'image/png' });
  put.mockRestore();
  del.mockRestore();
});

test('background: skins of the previous champion that arrive late do not show', async () => {
  let release!: () => void;
  const slow = new Promise<void>((r) => (release = r));
  fetchMock.mockImplementation(async (url: string) => {
    if (url === '/lol-game-data/assets/v1/champions/1.json') {
      await slow;
      return new Response(JSON.stringify({ skins: [{ id: 1000, name: 'Annie' }] }), { status: 200 });
    }
    if (url === '/lol-game-data/assets/v1/champions/103.json') return new Response(JSON.stringify({ skins: [{ id: 103000, name: 'Ahri' }] }), { status: 200 });
    return new Response('[]', { status: 200 });
  });
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => new Map([[1, { id: 1, name: 'Annie', icon: '', roles: [] }], [103, { id: 103, name: 'Ahri', icon: '', roles: [] }]]) };
  act(() => render(<Settings lcu={lcu} themes={fakeThemes(signal(glass), [{ name: 'glass', label: 'Glass' }], vi.fn())} />, root));
  area('look');
  act(() => btn('Splash')!.click());
  await settle();
  const search = root.querySelector<HTMLInputElement>('.rlc-st-picker input')!;
  act(() => {
    search.value = 'a';
    search.dispatchEvent(new Event('input', { bubbles: true }));
  });
  act(() => btn('Annie', root.querySelector('.rlc-st-picker')!)!.click());
  await settle();
  act(() => btn('Ahri', root.querySelector('.rlc-st-picker .rlc-chip-row')!)!.click());
  await settle();
  release();
  await settle();
  await settle();
  expect([...root.querySelectorAll('.rlc-st-picker .rlc-cn-card')].map((c) => c.getAttribute('aria-label'))).toEqual(['Ahri']);
});

test('general: the version names Endfield Reimagined and the report has no link to the original project', () => {
  mount();
  area('general');
  const general = root.querySelector('.rlc-st-general')!;
  expect(general.textContent).toContain(`Endfield Reimagined · ReimaginedLC ${__RLC_VERSION__}`);
  expect(general.textContent).toContain('by Hins, built on ReimaginedLC by Gian (kyso1)');
  expect(general.querySelector('a[href*="github.com"]')).toBeNull();
  expect(general.querySelector('[data-report="copy"]')).not.toBeNull();
});

test('no option depends on the old ReimaginedLC helper: no maximized window, no Wallpaper Engine', () => {
  for (const [id, gone] of [['general', 'Maximized window'], ['plug', 'Wallpaper Engine'], ['look', 'Wallpapers']] as const) {
    render(null, root);
    mount();
    area(id);
    expect(root.querySelector('.rlc-st-general, .rlc-st-card'), id).not.toBeNull();
    expect(root.textContent, id).not.toContain(gone);
    expect(root.textContent, id).not.toMatch(/install-helper|ReimaginedLC helper/);
  }
});

test('appearance: the animated champ select map switch writes the preference', () => {
  mount();
  area('look');
  expect(sw('Animated map in champ select').checked).toBe(true);
  act(() => sw('Animated map in champ select').click());
  expect(prefs.value.riftMap).toBe(false);
  act(() => sw('Animated map in champ select').click());
  expect(prefs.value.riftMap).toBe(true);
});
