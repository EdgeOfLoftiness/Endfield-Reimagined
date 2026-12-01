import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { background, DEFAULT_BG } from '../../theme/background';
import { forgetDossiers } from '../profile/data';
import { PROFILE_PREFS_KEY, resetProfilePrefs } from '../profile/prefs';
import { resetWalls } from '../walls';
import { BannerPicker } from './BannerPicker';
import { assignBanners, LOCAL_BANNER, ME, OWN_BANNER_KEY, ownBanner, resetBannerPool, syncOwnBanner, type Assigned } from './banners';
import { LobbyTools } from './LobbyTools';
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
  vi.stubGlobal('fetch', vi.fn(async (url: string) => (url.endsWith('banners/lista.json') ? Response.json(['ef-xaihi', 'noxus', 'ef-si']) : new Response(null, { status: 404 }))));
  const host = root.appendChild(document.createElement('div'));
  act(() => render(<BannerPicker />, host));
  await settle();
  const button = host.querySelector<HTMLButtonElement>('.ef-bn-button')!;
  expect(button.getAttribute('aria-label')).toBe('Change your banner');
  act(() => button.click());
  const tiles = [...root.querySelectorAll<HTMLButtonElement>('.ef-bn-tile')];
  expect(tiles.map((t) => t.dataset.banner)).toEqual(['ef-xaihi', 'noxus', 'ef-si']);
  expect(tiles[0]!.getAttribute('aria-pressed')).toBe('true');
  expect(tiles[1]!.title).toBe('ART MAMAKO');
  act(() => tiles[1]!.click());
  expect(ownBanner.value).toBe('noxus');
  expect(store.get(OWN_BANNER_KEY)).toBe('noxus');
  expect(root.querySelector('.ef-bn-panel')).toBeNull();
  act(() => button.click());
  expect(root.querySelector('.ef-bn-tile[aria-pressed="true"]')!.getAttribute('data-banner')).toBe('noxus');
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  expect(root.querySelector('.ef-bn-panel')).toBeNull();
  act(() => render(null, host));
  ownBanner.value = LOCAL_BANNER;
  resetBannerPool();
});
