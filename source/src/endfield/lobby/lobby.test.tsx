import { existsSync, readFileSync } from 'node:fs';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { background, DEFAULT_BG } from '../../theme/background';
import { forgetDossiers } from '../profile/data';
import { PROFILE_PREFS_KEY, resetProfilePrefs } from '../profile/prefs';
import { resetWalls } from '../walls';
import { BannerPicker } from './BannerPicker';
import { assignBanners, BANNER_ART, LOCAL_BANNER, ME, OWN_BANNER_KEY, ownBanner, resetBannerPool, syncOwnBanner, type Assigned } from './banners';
import { LobbyTools } from './LobbyTools';
import { MusicTool, musicStatus, resetAudioView } from './MusicTool';
import { forgetPlates, PlatePeek } from './PlatePeek';

let root: HTMLElement;
let store: Map<string, unknown>;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const offsetParent = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetParent');

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'offsetParent', { configurable: true, get(this: HTMLElement) { return this.parentElement; } });
});
afterAll(() => {
  if (offsetParent) Object.defineProperty(HTMLElement.prototype, 'offsetParent', offsetParent);
});

beforeEach(() => {
  store = new Map<string, unknown>([[PROFILE_PREFS_KEY, { opgg: false }]]);
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  resetProfilePrefs();
  resetWalls();
  forgetDossiers();
  forgetPlates();
  resetAudioView();
  background.value = DEFAULT_BG;
  root = document.body.appendChild(document.createElement('div'));
  root.id = 'rlc-root';
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url.endsWith('walls/lista.json')) return Response.json([{ file: 'endfield-01.jpg', artist: 'Ann' }, { file: 'endfield-02.jpg', artist: 'Bea' }]);
      if (url === '/lol-game-data/assets/v1/champion-summary.json') return Response.json([{ id: 103, name: 'Ahri' }]);
      if (url.startsWith('/lol-match-history/v1/products/lol/p-elaina/matches')) {
        const game = (win: boolean) => ({ gameDuration: 1800, queueId: 420, participantIdentities: [{ participantId: 1, player: { puuid: 'p-elaina' } }], participants: [{ participantId: 1, championId: 103, stats: { win, kills: 6, deaths: 2, assists: 4, totalMinionsKilled: 150, neutralMinionsKilled: 0 } }] });
        return Response.json({ games: { games: [game(true), game(true), game(false)] } });
      }
      return new Response(null, { status: 404 });
    }),
  );
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete window.DataStore;
});

test('banners: the local player gets Xaihi; the rest one each from the pool by name, never repeated', () => {
  const pool = ['a', 'b', 'c'];
  const seats = [
    { key: 'me', who: ME },
    { key: 'p1', who: 'Elaina' },
    { key: 'p2', who: 'Perlica' },
    { key: 'p3', who: 'Laevatain' },
  ];
  const first = assignBanners(seats, new Map(), pool);
  expect(first.get('me')!.banner).toBe(LOCAL_BANNER);
  const others = ['p1', 'p2', 'p3'].map((k) => first.get(k)!.banner);
  expect(new Set(others).size).toBe(3);
  expect(others.every((b) => pool.includes(b!))).toBe(true);
});

test('banners: a seat keeps its banner while it is the same player, and changes when someone else takes it', () => {
  const pool = ['a', 'b', 'c', 'd', 'e'];
  const first = assignBanners([{ key: 'p1', who: 'Elaina' }], new Map(), pool);
  const kept = assignBanners([{ key: 'p1', who: 'Elaina' }, { key: 'p2', who: 'Perlica' }], first, pool);
  expect(kept.get('p1')!.banner).toBe(first.get('p1')!.banner);
  const prev: Assigned = new Map([['p1', { who: 'Elaina', banner: 'zzz' }]]);
  expect(assignBanners([{ key: 'p1', who: 'Xaihi' }], prev, pool).get('p1')!.banner).not.toBe('zzz');
});

test('banners: no name yet or no pool yet leaves other players without one', () => {
  const seats = [{ key: 'me', who: ME }, { key: 'p1', who: '' }, { key: 'p2', who: 'Perlica' }];
  const none = assignBanners(seats, new Map(), []);
  expect(none.get('me')!.banner).toBe(LOCAL_BANNER);
  expect(none.get('p1')!.banner).toBeUndefined();
  expect(none.get('p2')!.banner).toBeUndefined();
});

test('tools: invite follows the app, the wallpaper button shows the current wall, and the gallery marks the app while open', async () => {
  const onInvite = vi.fn();
  act(() => render(<LobbyTools canInvite inviteLabel="Invite" onInvite={onInvite} />, root));
  await settle();
  const invite = root.querySelector<HTMLButtonElement>('.ef-tool[data-kind="invite"]')!;
  act(() => invite.click());
  expect(onInvite).toHaveBeenCalledTimes(1);
  const wall = root.querySelector<HTMLButtonElement>('.ef-tool[data-kind="wallpaper"]')!;
  expect(wall.querySelector('small')!.textContent).toBe('THEME');
  act(() => void (background.value = { ...DEFAULT_BG, scope: 'screens', screens: { lobby: { kind: 'file', key: 'ef-wall-endfield-02', mime: 'image/jpeg' } } }));
  expect(wall.querySelector('small')!.textContent).toBe('02 / 2');
  act(() => void (background.value = { ...DEFAULT_BG, scope: 'screens', screens: { lobby: { kind: 'file', key: 'mine', mime: 'image/png' } } }));
  expect(wall.querySelector('small')!.textContent).toBe('CUSTOM');

  act(() => wall.click());
  expect(root.hasAttribute('data-ef-gallery')).toBe(true);
  expect(wall.getAttribute('aria-expanded')).toBe('true');
  expect([...root.querySelectorAll('.ef-wp-tile')].map((t) => t.textContent)).toEqual(['THEME', '01', '02']);
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(root.hasAttribute('data-ef-gallery')).toBe(false);
  expect(root.querySelector<HTMLElement>('.ef-wp-panel')!.hidden).toBe(true);
  act(() => wall.click());
  act(() => void document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  expect(root.querySelector<HTMLElement>('.ef-wp-panel')!.hidden).toBe(true);
});

const audioPatches = () =>
  vi
    .mocked(fetch)
    .mock.calls.filter(([url, init]) => url === '/lol-settings/v1/local/lol-audio' && init?.method === 'PATCH')
    .map(([, init]) => JSON.parse(String(init!.body)) as { schemaVersion: number; data: Record<string, unknown> });

test('music status: muted, client muted, or what is actually heard (music times master)', () => {
  expect(musicStatus({ musicVolume: 50, masterVolume: 40 })).toBe('20%');
  expect(musicStatus({})).toBe('100%');
  expect(musicStatus({ musicEnabled: false })).toBe('MUTED');
  expect(musicStatus({ clientAmbienceMusicEnabled: false })).toBe('MUTED');
  expect(musicStatus({ masterSoundEnabled: false, musicVolume: 80 })).toBe('CLIENT MUTED');
});

test('music tool: one click mutes or plays the background music through the client audio settings', async () => {
  const doc = { schemaVersion: 7, data: { musicVolume: 60, masterVolume: 50 } };
  act(() =>
    render(
      <LobbyTools canInvite inviteLabel="Invite" onInvite={() => {}}>
        <MusicTool doc={doc} />
      </LobbyTools>,
      root,
    ),
  );
  const tool = root.querySelector<HTMLElement>('.ef-tool[data-kind="music"]')!;
  const toggle = tool.querySelector<HTMLButtonElement>('.ef-mu-toggle')!;
  expect(tool.querySelector('small')!.textContent).toBe('30%');
  expect(toggle.getAttribute('aria-pressed')).toBe('false');
  expect(tool.querySelector('.ef-mu-eq')).not.toBeNull();
  await act(async () => toggle.click());
  expect(audioPatches().at(-1)).toEqual({ schemaVersion: 7, data: { musicEnabled: false, clientAmbienceMusicEnabled: false } });
  expect(tool.dataset.muted).toBe('true');
  expect(tool.querySelector('small')!.textContent).toBe('MUTED');
  expect(toggle.getAttribute('aria-label')).toBe('Play background music');
  await act(async () => toggle.click());
  expect(audioPatches().at(-1)!.data).toEqual({ musicEnabled: true, clientAmbienceMusicEnabled: true });
  expect(tool.dataset.muted).toBeUndefined();
});

test('music tool: playing again from zero volume brings it back to 50%', async () => {
  act(() => render(<MusicTool doc={{ data: { musicVolume: 0, musicEnabled: false } }} />, root));
  await act(async () => root.querySelector<HTMLButtonElement>('.ef-mu-toggle')!.click());
  expect(audioPatches().at(-1)).toEqual({ schemaVersion: 5, data: { musicEnabled: true, clientAmbienceMusicEnabled: true, musicVolume: 50 } });
  expect(root.querySelector('.ef-tool small')!.textContent).toBe('50%');
});

test('music tool: the panel shows the track, its credit and the real output, with music and client volumes; it closes like the gallery', async () => {
  const doc = { schemaVersion: 7, data: { musicVolume: 100, masterVolume: 2 } };
  act(() =>
    render(
      <LobbyTools canInvite inviteLabel="Invite" onInvite={() => {}}>
        <MusicTool doc={doc} />
      </LobbyTools>,
      root,
    ),
  );
  await settle();
  const open = root.querySelector<HTMLButtonElement>('.ef-mu-open')!;
  const panel = root.querySelector<HTMLElement>('.ef-mu-panel')!;
  expect(panel.hidden).toBe(true);
  act(() => open.click());
  expect(open.getAttribute('aria-expanded')).toBe('true');
  expect(panel.hidden).toBe(false);
  expect(panel.querySelector('.ef-mu-track b')!.textContent).toBe("The Planter's Trace");
  expect(panel.querySelector('.ef-mu-track small')!.textContent).toContain('Metal Scar Radio');
  expect(panel.querySelector('.ef-mu-out')!.textContent).toBe('OUTPUT 2%');
  expect([...panel.querySelectorAll('.rlc-st-line')].map((l) => l.getAttribute('data-name'))).toEqual(['Music', 'Client']);

  const master = panel.querySelector<HTMLInputElement>('input[data-key="lobby-masterVolume"]')!;
  master.value = '0.4';
  act(() => void master.dispatchEvent(new Event('input', { bubbles: true })));
  expect(panel.querySelector('.ef-mu-out')!.textContent).toBe('OUTPUT 40%');
  await act(async () => void master.dispatchEvent(new Event('change', { bubbles: true })));
  expect(audioPatches().at(-1)).toEqual({ schemaVersion: 7, data: { masterVolume: 40 } });
  expect(master.parentElement!.querySelector('output')!.textContent).toBe('40%');
  expect(panel.querySelector('.ef-mu-out')!.textContent).toBe('OUTPUT 40%');

  const music = panel.querySelector<HTMLInputElement>('input[data-key="lobby-musicVolume"]')!;
  music.value = '0.25';
  act(() => void music.dispatchEvent(new Event('input', { bubbles: true })));
  await act(async () => void music.dispatchEvent(new Event('change', { bubbles: true })));
  expect(audioPatches().at(-1)!.data).toEqual({ musicVolume: 25 });
  expect(music.parentElement!.querySelector('output')!.textContent).toBe('25%');
  expect(panel.querySelector('.ef-mu-out')!.textContent).toBe('OUTPUT 10%');
  expect(root.querySelector('.ef-tool[data-kind="music"] small')!.textContent).toBe('10%');

  await act(async () => panel.querySelector<HTMLButtonElement>('[data-key="lobby-musicVolume:mute"]')!.click());
  expect(audioPatches().at(-1)!.data).toEqual({ musicEnabled: false, clientAmbienceMusicEnabled: false });
  expect(panel.querySelector('.ef-mu-out')!.textContent).toBe('OUTPUT 0%');

  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(panel.hidden).toBe(true);
  act(() => open.click());
  act(() => void document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  expect(panel.hidden).toBe(true);
});

test('tools: opening the music panel closes the wallpaper gallery and the other way round', async () => {
  act(() =>
    render(
      <LobbyTools canInvite inviteLabel="Invite" onInvite={() => {}}>
        <MusicTool doc={{ data: {} }} />
      </LobbyTools>,
      root,
    ),
  );
  await settle();
  const wall = root.querySelector<HTMLButtonElement>('.ef-tool[data-kind="wallpaper"]')!;
  const open = root.querySelector<HTMLButtonElement>('.ef-mu-open')!;
  const order = [...root.querySelectorAll('.ef-lobby-tools > .ef-tool, .ef-lobby-tools > .ef-lobby-music > .ef-tool')].map((el) => (el as HTMLElement).dataset.kind);
  expect(order).toEqual(['invite', 'wallpaper', 'music']);
  act(() => wall.click());
  act(() => {
    open.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    open.click();
  });
  expect(root.querySelector<HTMLElement>('.ef-wp-panel')!.hidden).toBe(true);
  expect(root.querySelector<HTMLElement>('.ef-mu-panel')!.hidden).toBe(false);
  act(() => {
    wall.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    wall.click();
  });
  expect(root.querySelector<HTMLElement>('.ef-mu-panel')!.hidden).toBe(true);
  expect(root.querySelector<HTMLElement>('.ef-wp-panel')!.hidden).toBe(false);
});

test('tools: invite is disabled when the app has no invite to open', () => {
  act(() => render(<LobbyTools canInvite={false} inviteLabel="Invite" onInvite={() => {}} />, root));
  expect(root.querySelector<HTMLButtonElement>('.ef-tool[data-kind="invite"]')!.disabled).toBe(true);
});

function Lobby() {
  const ref = { current: null as HTMLElement | null };
  return (
    <section class="rlc-lobby" ref={(el) => void (ref.current = el)}>
      <div class="rlc-stage">
        <div class="rlc-col" data-ef-peek="p-elaina">
          <div class="rlc-col-info">Elaina</div>
        </div>
        <div class="rlc-col">
          <div class="rlc-col-info">Bot</div>
        </div>
      </div>
      <PlatePeek lobby={ref} />
    </section>
  );
}

test('hovering a player shows their season plate after a short wait; bots and leaving hide it', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  act(() => render(<Lobby />, root));
  const pop = root.querySelector<HTMLElement>('.ef-plate-pop')!;
  const [player, bot] = [...root.querySelectorAll<HTMLElement>('.rlc-col-info')];
  act(() => void player!.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })));
  expect(pop.hidden).toBe(true);
  act(() => void vi.advanceTimersByTime(220));
  expect(pop.hidden).toBe(false);
  expect(pop.textContent).toContain('SCANNING FIELD DATA');
  await act(async () => {
    for (let i = 0; i < 20; i++) await Promise.resolve();
  });
  await vi.waitFor(() => expect(pop.dataset.state).toBe('ready'));
  expect(pop.querySelector('h4')!.textContent).toBe('FIELD RECORD LAST 3');
  expect(pop.querySelector('.ef-dos-big')!.textContent).toBe('67%WIN RATE');
  act(() => void bot!.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })));
  expect(pop.hidden).toBe(true);
  act(() => void player!.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })));
  act(() => void vi.advanceTimersByTime(220));
  expect(pop.dataset.state).toBe('ready');
  act(() => void root.querySelector('.rlc-lobby')!.dispatchEvent(new PointerEvent('pointerleave')));
  expect(pop.hidden).toBe(true);
});

test('banners: a chosen own banner is yours alone, and whoever had it gets another one', () => {
  const pool = ['a', 'b', 'c'];
  const prev: Assigned = new Map([['p1', { who: 'Elaina', banner: 'b' }]]);
  const next = assignBanners([{ key: 'me', who: ME }, { key: 'p1', who: 'Elaina' }, { key: 'p2', who: 'Perlica' }], prev, pool, 'b');
  expect(next.get('me')!.banner).toBe('b');
  expect(next.get('p1')!.banner).not.toBe('b');
  expect(next.get('p2')!.banner).not.toBe('b');
  expect(next.get('p1')!.banner).not.toBe(next.get('p2')!.banner);
});

test('banner picker: lists the banners with their artists, marks yours, saves a pick and closes; Esc closes too', async () => {
  resetBannerPool();
  syncOwnBanner();
  vi.stubGlobal('fetch', vi.fn(async (url: string) => (url.endsWith('banners/lista.json') ? Response.json(['ef-xaihi', 'lny2023', 'ef-si']) : new Response(null, { status: 404 }))));
  const host = root.appendChild(document.createElement('div'));
  act(() => render(<BannerPicker />, host));
  await settle();
  const button = host.querySelector<HTMLButtonElement>('.ef-bn-button')!;
  expect(button.getAttribute('aria-label')).toBe('Change your banner');
  act(() => button.click());
  const tiles = [...root.querySelectorAll<HTMLButtonElement>('.ef-bn-tile')];
  expect(tiles.map((t) => t.dataset.banner)).toEqual(['ef-xaihi', 'lny2023', 'ef-si']);
  expect(tiles[0]!.getAttribute('aria-pressed')).toBe('true');
  expect(tiles[1]!.title).toBe('ART 科学');
  act(() => tiles[1]!.click());
  expect(ownBanner.value).toBe('lny2023');
  expect(store.get(OWN_BANNER_KEY)).toBe('lny2023');
  expect(root.querySelector('.ef-bn-panel')).toBeNull();
  act(() => button.click());
  expect(root.querySelector('.ef-bn-tile[aria-pressed="true"]')!.getAttribute('data-banner')).toBe('lny2023');
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(root.querySelector('.ef-bn-panel')).toBeNull();
  act(() => render(null, host));
  ownBanner.value = LOCAL_BANNER;
  resetBannerPool();
});

test('every banner in lista.json has its image, its artist and its lobby rule with the ART credit', () => {
  const list = JSON.parse(readFileSync('public/endfield/img/banners/lista.json', 'utf8')) as string[];
  const css = readFileSync('src/endfield/css/41-lobby-banners.css', 'utf8');
  expect(list.length).toBe(41);
  expect(list).toContain(LOCAL_BANNER);
  expect(Object.keys(BANNER_ART).sort()).toEqual([...list].sort());
  for (const name of list) {
    expect(existsSync(`public/endfield/img/banners/${name}.jpg`), name).toBe(true);
    expect(css, name).toContain(`[data-ef-banner="${name}"] .rlc-col-info::after { content: "ART  ${BANNER_ART[name]}"; }`);
  }
});

test('banner picker: opens toward the side with more room and never taller than that room', async () => {
  resetBannerPool();
  vi.stubGlobal('fetch', vi.fn(async (url: string) => (url.endsWith('banners/lista.json') ? Response.json(['ef-xaihi', 'lny2023']) : new Response(null, { status: 404 }))));
  const height = Object.getOwnPropertyDescriptor(window, 'innerHeight');
  Object.defineProperty(window, 'innerHeight', { value: 720, configurable: true });
  const host = root.appendChild(document.createElement('div'));
  act(() => render(<BannerPicker />, host));
  await settle();
  const button = host.querySelector<HTMLButtonElement>('.ef-bn-button')!;
  const at = (top: number) => void (button.getBoundingClientRect = () => ({ top, bottom: top + 24, right: 900, left: 876, width: 24, height: 24, x: 876, y: top, toJSON: () => ({}) }));
  const panel = () => root.querySelector<HTMLElement>('.ef-bn-panel')!;
  at(300);
  act(() => button.click());
  expect(panel().style.top).toBe('330px');
  expect(panel().style.maxHeight).toBe('382px');
  act(() => button.click());
  at(500);
  act(() => button.click());
  expect(panel().style.top).toBe('auto');
  expect(panel().style.bottom).toBe('226px');
  expect(panel().style.maxHeight).toBe('430px');
  act(() => button.click());
  if (height) Object.defineProperty(window, 'innerHeight', height);
  else delete (window as { innerHeight?: number }).innerHeight;
  act(() => render(null, host));
  resetBannerPool();
});

test('banner picker: with many banners it opens scrolled to yours', async () => {
  resetBannerPool();
  const names = Array.from({ length: 42 }, (_, i) => `op-${i}`);
  vi.stubGlobal('fetch', vi.fn(async (url: string) => (url.endsWith('banners/lista.json') ? Response.json(names) : new Response(null, { status: 404 }))));
  ownBanner.value = 'op-30';
  const scrolled: number[] = [];
  const spies = [
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
      return this.dataset.banner === 'op-30' ? 700 : 0;
    }),
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(100),
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(400),
    vi.spyOn(Element.prototype, 'scrollTop', 'set').mockImplementation((v: number) => void scrolled.push(v)),
  ];
  const host = root.appendChild(document.createElement('div'));
  act(() => render(<BannerPicker />, host));
  await settle();
  act(() => host.querySelector<HTMLButtonElement>('.ef-bn-button')!.click());
  expect(root.querySelectorAll('.ef-bn-tile')).toHaveLength(42);
  expect(root.querySelector('.ef-bn-tile[aria-pressed="true"] span')!.textContent).toBe('31');
  expect(scrolled).toEqual([550]);
  for (const s of spies) s.mockRestore();
  act(() => render(null, host));
  ownBanner.value = LOCAL_BANNER;
  resetBannerPool();
});
