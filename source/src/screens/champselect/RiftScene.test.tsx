import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { shown } from '../../shell/layer';
import { setPrefs } from '../../shell/prefs';
import { cell } from '../../test/fixtures';
import type { Cell } from './logic';
import { MapSide, retryWebgl } from './MapSide';
import { forgetRiftIntro } from './RiftScene';
import { INTRO_S } from './scene/rift';

const gl = vi.hoisted(() => ({ on: true, calls: [] as string[] }));
vi.mock('./scene/gl', async (orig) => {
  const fake: unknown = new Proxy(() => fake, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'getExtension' ? () => ({ loseContext: () => gl.calls.push('loseContext') }) : (gl.calls.push(String(k)), fake)), apply: () => fake });
  return { ...(await orig<typeof import('./scene/gl')>()), createContext: () => (gl.on ? fake : null) };
});
vi.mock('./scene/riftAssets', async (orig) => ({
  ...(await orig<typeof import('./scene/riftAssets')>()),
  loadRift: async () => ({ hAt: () => 0, masks: new Uint8Array(4), lanes: new Uint8Array(4), light: new Uint8Array(4), albedo: document.createElement('canvas'), terrain: new Float32Array(6), index: new Uint16Array(3), mesh: new Float32Array(15), sprites: new Float32Array(10) }),
}));

const CHAMPS = new Map([
  [103, { id: 103, name: 'Ahri', icon: '/i/103.png', roles: [] }],
  [157, { id: 157, name: 'Yasuo', icon: '/i/157.png', roles: [] }],
]);
const ART = { south: '/m/south.png', north: '/m/north.png' };
const W = 1200;
const H = 700;

let root: HTMLElement;
let frames: Array<[number, FrameRequestCallback]> = [];
let frameId = 0;
let now = 0;
const run = (seconds: number) => {
  for (let i = 0; i < seconds * 20; i++) {
    now += 50;
    const pending = frames;
    frames = [];
    pending.forEach(([, fn]) => fn(now));
  }
};
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const draws = () => gl.calls.filter((c) => c === 'drawElements').length;

beforeEach(() => {
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  root.id = 'rlc-root';
  frames = [];
  gl.on = true;
  gl.calls = [];
  retryWebgl();
  forgetRiftIntro();
  shown.value = true;
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => (frames.push([++frameId, fn]), frameId));
  vi.stubGlobal('cancelAnimationFrame', (n: number) => void (frames = frames.filter(([i]) => i !== n)));
  vi.spyOn(HTMLCanvasElement.prototype, 'clientWidth', 'get').mockReturnValue(W);
  vi.spyOn(HTMLCanvasElement.prototype, 'clientHeight', 'get').mockReturnValue(H);
});
afterEach(() => {
  render(null, root);
  root.remove();
  shown.value = false;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const team = (): Cell[] => [
  cell({ cellId: 0, gameName: 'Zack', assignedPosition: 'top', championPickIntent: 103 }),
  cell({ cellId: 1, gameName: 'A Really Quite Long Name', assignedPosition: 'jungle' }),
  cell({ cellId: 2, gameName: 'Fred', assignedPosition: 'middle' }),
  cell({ cellId: 3, gameName: 'Bob', assignedPosition: 'bottom', championId: 157 }),
  cell({ cellId: 4, gameName: '', puuid: '', assignedPosition: 'utility' }),
];
async function mount(cells: Cell[], props: Partial<Parameters<typeof MapSide>[0]> = {}) {
  act(() => render(<MapSide art={ART} mapId={11} cells={cells} localCellId={2} champions={CHAMPS} name={async () => null} {...props} />, root));
  await settle();
}
const pins = () => [...root.querySelectorAll<HTMLElement>('.rlc-rift-pin')];
const at = (el: HTMLElement) => /translate3d\((-?\d+)px, ?(-?\d+)px/.exec(el.style.transform)!.slice(1).map(Number);

test('without WebGL: the client map art stays, with the picks of the allies; and it does not retry next time', async () => {
  gl.on = false;
  await mount(team());
  expect(root.querySelector('.rlc-rift')).toBeNull();
  expect(root.querySelector('canvas')).toBeNull();
  expect(root.querySelector('.rlc-cs-map-art')!.getAttribute('src')).toBe('/m/south.png');
  expect(root.querySelectorAll('.rlc-cs-map-pick')).toHaveLength(5);
  render(null, root);
  gl.on = true;
  await mount(team());
  expect(root.querySelector('.rlc-rift')).toBeNull();
  expect(root.querySelector('.rlc-cs-map-art')).not.toBeNull();
});

test('animated map off or another map: the client art, without creating a context', async () => {
  setPrefs({ riftMap: false });
  try {
    await mount(team());
    expect(root.querySelector('.rlc-rift')).toBeNull();
    expect(root.querySelector('.rlc-cs-map-art')).not.toBeNull();
  } finally {
    setPrefs({ riftMap: true });
  }
  render(null, root);
  await mount(team(), { mapId: 21 });
  expect(root.querySelector('.rlc-rift')).toBeNull();
  expect(gl.calls).toEqual([]);
});

test('one marker per ally: name, lane and what they are doing (picking, declared, locked); mine last and marked', async () => {
  await mount(team());
  const map = root.querySelector('.rlc-rift')!;
  expect(map.getAttribute('data-side')).toBe('blue');
  expect(map.querySelector('.rlc-cs-map-side')!.textContent).toBe('Blue side');
  const all = pins();
  expect(all).toHaveLength(5);
  const by = (name: string) => all.find((p) => p.textContent!.includes(name))!;
  expect(by('Zack').getAttribute('data-state')).toBe('hover');
  expect(by('Zack').querySelector('img')!.getAttribute('src')).toBe('/i/103.png');
  expect(by('Zack').querySelector('.rlc-rift-tag')!.textContent).toBe('ZackAhri');
  expect(by('Zack').querySelector('.rlc-rift-role')!.getAttribute('aria-label')).toBe('Top');
  expect(by('Zack').querySelector('.rlc-rift-role svg')!.getAttribute('data-role')).toBe('TOP');
  expect(by('Bob').getAttribute('data-state')).toBe('locked');
  expect(by('Bob').querySelector('.rlc-rift-tag')!.textContent).toBe('BobYasuo');
  const long = by('A Really Quite Long Name');
  expect(long.getAttribute('data-state')).toBe('empty');
  expect(long.querySelector('img')).toBeNull();
  expect(long.querySelector('.rlc-rift-face')!.textContent).toBe('?');
  expect(long.querySelector('.rlc-rift-tag i')!.textContent).toBe('Picking…');
  const hidden = all.find((p) => p.querySelector('[data-role="UTILITY"]'))!;
  expect(hidden.querySelector('.rlc-rift-who')).toBeNull();
  const mine = all.at(-1)!;
  expect(mine.getAttribute('data-me')).toBe('true');
  expect(mine.querySelector('.rlc-rift-tag')!.textContent).toBe('FredPicking…You');
  expect(all.filter((p) => p.hasAttribute('data-me'))).toHaveLength(1);
});

test('the lane of my role lights up; jungle, fill and no role light none', async () => {
  const lane = async (position: string) => {
    render(null, root);
    await mount([cell({ cellId: 2, assignedPosition: position })]);
    return root.querySelector('.rlc-rift')!.getAttribute('data-lane');
  };
  expect(await lane('middle')).toBe('mid');
  expect(await lane('top')).toBe('top');
  expect(await lane('utility')).toBe('bot');
  expect(await lane('jungle')).toBeNull();
  expect(await lane('fill')).toBeNull();
  expect(await lane('')).toBeNull();
});

test('intro: the map appears, allies drop one by one onto the lane points and mine last', async () => {
  await mount(team());
  const map = root.querySelector<HTMLElement>('.rlc-rift')!;
  run(0.2);
  expect(map.hasAttribute('data-ready')).toBe(true);
  expect(draws()).toBeGreaterThan(0);
  run(2);
  expect(pins().filter((p) => p.dataset.on)).toHaveLength(0);
  run(0.85);
  expect(pins().filter((p) => p.dataset.on === 'drop')).toHaveLength(4);
  expect(pins().at(-1)!.dataset.on).toBeUndefined();
  run(INTRO_S - 3);
  expect(pins().at(-1)!.dataset.on).toBe('drop');
  const [top, jungle, bottom, support, mid] = pins().map(at);
  for (const [x, y] of [top!, jungle!, bottom!, support!, mid!]) {
    expect(x).toBeGreaterThan(0);
    expect(x).toBeLessThan(W);
    expect(y).toBeGreaterThan(0);
    expect(y).toBeLessThan(H);
  }
  expect(top![0]).toBeLessThan(jungle![0]!);
  expect(jungle![0]).toBeLessThan(mid![0]!);
  expect(mid![0]).toBeLessThan(bottom![0]!);
  expect(bottom![0]).toBeLessThan(support![0]!);
  expect(mid![1]).toBeLessThan(bottom![1]!);
});

test('red side: the camera sits behind the red base, so top shows on the right and the bottom lane on the left', async () => {
  await mount(team().map((c) => ({ ...c, team: 2 })));
  expect(root.querySelector('.rlc-rift')!.getAttribute('data-side')).toBe('red');
  expect(root.querySelector('.rlc-cs-map-side')!.textContent).toBe('Red side');
  run(INTRO_S + 0.3);
  const [top, , bottom, , mid] = pins().map(at);
  expect(top![0]).toBeGreaterThan(mid![0]!);
  expect(bottom![0]).toBeLessThan(mid![0]!);
});

test('with our layer off screen the scene does not draw; when back, it resumes', async () => {
  await mount(team());
  run(0.5);
  const before = draws();
  expect(before).toBeGreaterThan(0);
  act(() => void (shown.value = false));
  run(2);
  expect(draws()).toBe(before);
  act(() => void (shown.value = true));
  run(0.2);
  expect(draws()).toBeGreaterThan(before);
});

test('motion off: one finished frame, with all markers in place, and no more', async () => {
  setPrefs({ motion: 'off' });
  try {
    await mount(team());
    run(0.2);
    expect(draws()).toBe(1);
    expect(pins().every((p) => p.dataset.on === 'now')).toBe(true);
    run(3);
    expect(draws()).toBe(1);
  } finally {
    setPrefs({ motion: 'full' });
  }
});

test('reopened in the same selection (closing the grid): it appears ready, without repeating the intro', async () => {
  await mount(team());
  run(1);
  render(null, root);
  await mount(team());
  run(0.2);
  expect(pins().every((p) => p.dataset.on === 'now')).toBe(true);
});

test('dive on lock-in: the markers are already in place and the camera drops to my spot, which moves to the center', async () => {
  await mount(team());
  run(INTRO_S + 0.3);
  const start = at(pins().at(-1)!);
  await mount(team(), { diving: true });
  expect(root.querySelector('.rlc-rift')!.hasAttribute('data-diving')).toBe(true);
  run(1.5);
  const [x, y] = at(pins().at(-1)!);
  expect(start).not.toEqual([x, y]);
  expect(Math.abs(x! - W / 2)).toBeLessThan(3);
  expect(Math.abs(y! - H / 2)).toBeLessThan(3);
});

test('when leaving the screen the WebGL context is released', async () => {
  await mount(team());
  run(0.2);
  render(null, root);
  expect(gl.calls).toContain('loseContext');
  expect(frames).toHaveLength(0);
});
