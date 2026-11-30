import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../i18n';
import { ABILITY_CDN, findSkin, SkinPreview, type ChampionJson } from './SkinPreview';

const spot = vi.hoisted(() => ({ of: (_id: number | undefined): string | null => null }));
vi.mock('../data/skinSpotlights', () => ({ spotlightOf: (id: number | undefined) => spot.of(id) }));

let root: HTMLElement;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const tabs = () => [...root.querySelectorAll('.rlc-pv-tabs button')].map((b) => b.textContent);
const tab = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-pv-tabs button')].find((b) => b.textContent === text)!;

const champ: ChampionJson = {
  id: 901,
  name: 'Fred',
  skins: [
    { id: 901000, name: 'Fred', isBase: true, splashPath: '/s/0.jpg', uncenteredSplashPath: '/u/0.jpg', loadScreenPath: '/l/0.jpg' },
    { id: 901001, name: 'Fred Arcade', splashPath: '/s/1.jpg', loadScreenPath: '/l/1.jpg', chromaPath: '/c/901001.png', chromas: [{ id: 901002, name: 'Fred Arcade (Ruby)', chromaPath: '/c/901002.png', colors: ['#f00'] }] },
    { id: 901003, name: 'Fred Legendary', splashPath: '/s/3.jpg', splashVideoPath: '/v/3.webm', skinFeaturePreviewData: [{ description: 'Strike', iconPath: 'ASSETS/x/q.png', videoPath: 'ASSETS/x/q.webm' }] },
  ],
  passive: { name: 'Passive', abilityIconPath: '/i/p.png', abilityVideoPath: 'champion-abilities/0901/ability_0901_P1.webm', abilityVideoImagePath: 'champion-abilities/0901/ability_0901_P1.jpg' },
  spells: [{ spellKey: 'q', name: 'Strike Q', abilityIconPath: '/i/q.png', abilityVideoPath: 'champion-abilities/0901/ability_0901_Q1.webm', description: 'Hits.' }],
};

beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  root.id = 'rlc-root';
  vi.stubGlobal('fetch', vi.fn(async (url: string) => (url === '/lol-game-data/assets/v1/champions/901.json' ? new Response(JSON.stringify(champ), { status: 200 }) : new Response(null, { status: 404 }))));
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

test('findSkin: skin, chroma by its parent, and the base when not found', () => {
  expect(findSkin(champ, 901001)!.id).toBe(901001);
  expect(findSkin(champ, 901002)!.id).toBe(901001);
  expect(findSkin(champ, 999999)!.id).toBe(901000);
  expect(findSkin(champ, undefined)!.id).toBe(901000);
});

test('skin with chromas: tabs only for what exists; a chroma opens on the chromas tab with its model', async () => {
  act(() => render(<SkinPreview championId={901} skinId={901002} onClose={() => {}} />, root));
  await settle();
  expect(root.querySelector('.rlc-pv-head h2')!.textContent).toBe('Fred Arcade (Ruby)');
  expect(tabs()).toEqual(['Splash', 'Loading screen', 'Chromas', 'Abilities']);
  expect(root.querySelector('.rlc-pv-model img')!.getAttribute('src')).toBe('/c/901002.png');
  const def = root.querySelector<HTMLButtonElement>('.rlc-pv-swatch[aria-label="Default"]')!;
  act(() => def.click());
  expect(root.querySelector('.rlc-pv-model img')!.getAttribute('src')).toBe('/c/901001.png');
  act(() => tab('Loading screen').click());
  expect(root.querySelector('.rlc-pv-load')!.getAttribute('src')).toBe('/l/1.jpg');
});

test('skin without chromas: animated splash, skin features via the LCU and abilities via the CDN', async () => {
  act(() => render(<SkinPreview championId={901} skinId={901003} onClose={() => {}} />, root));
  await settle();
  expect(tabs()).toEqual(['Splash', 'Features', 'Abilities']);
  expect(root.querySelector('video.rlc-pv-splash')!.getAttribute('src')).toBe('/v/3.webm');
  act(() => tab('Features').click());
  expect(root.querySelector('.rlc-pv-video')!.getAttribute('src')).toBe('/lol-game-data/assets/ASSETS/x/q.webm');
  act(() => tab('Abilities').click());
  expect(root.querySelector('.rlc-pv-video')!.getAttribute('src')).toBe(`${ABILITY_CDN}champion-abilities/0901/ability_0901_P1.webm`);
  act(() => root.querySelector<HTMLButtonElement>('.rlc-pv-ability[aria-label="Strike Q"]')!.click());
  expect(root.querySelector('.rlc-pv-video')!.getAttribute('src')).toBe(`${ABILITY_CDN}champion-abilities/0901/ability_0901_Q1.webm`);
  expect(root.querySelector('.rlc-pv-caption')!.textContent).toContain('Hits.');
});

test('Escape and ✕ close; actions stay in the footer', async () => {
  const onClose = vi.fn();
  act(() => render(<SkinPreview championId={901} start="abilities" onClose={onClose}><button type="button">Buy</button></SkinPreview>, root));
  await settle();
  expect(root.querySelector('.rlc-pv-tabs [aria-current="page"]')!.textContent).toBe('Abilities');
  expect(root.querySelector('.rlc-pv-actions button')!.textContent).toBe('Buy');
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  act(() => root.querySelector<HTMLButtonElement>('.rlc-pv-x')!.click());
  expect(onClose).toHaveBeenCalledTimes(2);
});

test('champion JSON fails to load: a notice, without breaking', async () => {
  act(() => render(<SkinPreview championId={404} onClose={() => {}} />, root));
  await settle();
  expect(root.querySelector('.rlc-pv-wait')!.textContent).toBe('The preview didn\'t load.');
});

test('an ability video that fails to load becomes a large icon with a notice', async () => {
  act(() => render(<SkinPreview championId={901} start="abilities" onClose={() => {}} />, root));
  await settle();
  act(() => void root.querySelector('.rlc-pv-video')!.dispatchEvent(new Event('error')));
  expect(root.querySelector('.rlc-pv-novideo img')!.getAttribute('src')).toBe('/i/p.png');
  expect(root.querySelector('.rlc-pv-novideo')!.textContent).toContain("isn't available yet");
});

test('skin with a SkinSpotlights video: the abilities tab becomes its video (cookie-free YouTube, muted, looped)', async () => {
  spot.of = (id) => (id === 901001 ? 'abcdefghijk' : null);
  act(() => render(<SkinPreview championId={901} skinId={901002} start="abilities" onClose={() => {}} />, root));
  await settle();
  expect(tabs()).toEqual(['Splash', 'Loading screen', 'Chromas', 'Skin video']);
  const frame = root.querySelector<HTMLIFrameElement>('iframe.rlc-pv-spot')!;
  expect(frame.src).toBe('https://www.youtube-nocookie.com/embed/abcdefghijk?autoplay=1&mute=1&loop=1&playlist=abcdefghijk&rel=0&playsinline=1&modestbranding=1');
  render(null, root);
  act(() => render(<SkinPreview championId={901} skinId={901003} onClose={() => {}} />, root));
  await settle();
  expect(tabs()).toContain('Abilities');
  expect(tabs()).not.toContain('Skin video');
  spot.of = () => null;
});
