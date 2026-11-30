import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { shown } from '../../../shell/layer';
import { setPrefs } from '../../../shell/prefs';
import type { GL } from './gl';
import { createStage, type Frame, type Scene } from './stage';

const context = vi.hoisted(() => ({ make: (): unknown => null }));
vi.mock('./gl', async (orig) => ({ ...(await orig<typeof import('./gl')>()), createContext: () => context.make() }));

let lostCalls = 0;
const fakeGl = () => ({ getExtension: () => ({ loseContext: () => void lostCalls++ }) }) as unknown as GL;
let frames: Array<[number, FrameRequestCallback]> = [];
let now = 0;
const step = (ms = 16) => {
  now += ms;
  const run = frames;
  frames = [];
  run.forEach(([, fn]) => fn(now));
};
let canvas: HTMLCanvasElement;
const scene = () => {
  const drawn: Frame[] = [];
  const s: Scene & { drawn: Frame[]; inits: number; sizes: number[][] } = { drawn, inits: 0, sizes: [], init: () => void s.inits++, resize: (w, h) => void s.sizes.push([w, h]), draw: (f) => void drawn.push(f) };
  return s;
};

beforeEach(() => {
  frames = [];
  now = 0;
  lostCalls = 0;
  let id = 0;
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => (frames.push([++id, fn]), id));
  vi.stubGlobal('cancelAnimationFrame', (n: number) => void (frames = frames.filter(([i]) => i !== n)));
  canvas = document.createElement('canvas');
  Object.defineProperty(canvas, 'clientWidth', { value: 800 });
  Object.defineProperty(canvas, 'clientHeight', { value: 450 });
  context.make = fakeGl;
  shown.value = true;
});
afterEach(() => {
  vi.unstubAllGlobals();
  shown.value = false;
  setPrefs({ motion: 'full' });
});

test('without WebGL there is no stage (the caller uses the flat drawing); a scene that fails to mount neither', () => {
  context.make = () => null;
  expect(createStage(canvas, scene())).toBeNull();
  context.make = fakeGl;
  const broken = scene();
  broken.init = () => {
    throw new Error('shader');
  };
  expect(createStage(canvas, broken)).toBeNull();
  expect(lostCalls).toBe(1);
  expect(frames).toHaveLength(0);
});

test('runs one frame after another, with the clock in seconds and the canvas at screen size (density with a cap)', () => {
  vi.stubGlobal('devicePixelRatio', 3);
  const s = scene();
  const stage = createStage(canvas, s)!;
  expect(s.inits).toBe(1);
  step();
  step(500);
  step(16);
  expect(s.drawn).toHaveLength(3);
  expect(s.drawn[0]).toEqual({ t: 0, w: 800, h: 450, still: false });
  expect(s.drawn[1]!.t).toBeCloseTo(0.1);
  expect(s.drawn[2]!.t).toBeCloseTo(0.116);
  expect(s.sizes).toEqual([[800, 450]]);
  expect([canvas.width, canvas.height]).toEqual([1200, 675]);
  stage.dispose();
});

test('with our layer off screen the loop stops; when back, it continues from where it was', () => {
  const s = scene();
  const stage = createStage(canvas, s)!;
  step();
  step();
  const t = s.drawn.at(-1)!.t;
  shown.value = false;
  expect(frames).toHaveLength(0);
  step(5000);
  expect(s.drawn).toHaveLength(2);
  shown.value = true;
  step();
  expect(s.drawn).toHaveLength(3);
  expect(s.drawn[2]!.t).toBe(t);
  stage.dispose();
});

test('motion reduced or off: one still frame, and another only on request', () => {
  setPrefs({ motion: 'off' });
  const s = scene();
  const stage = createStage(canvas, s)!;
  step();
  expect(s.drawn).toHaveLength(1);
  expect(s.drawn[0]!.still).toBe(true);
  expect(frames).toHaveLength(0);
  stage.invalidate();
  stage.invalidate();
  step();
  expect(s.drawn).toHaveLength(2);
  expect(frames).toHaveLength(0);
  setPrefs({ motion: 'full' });
  step();
  step();
  expect(s.drawn.at(-1)!.still).toBe(false);
  expect(frames).toHaveLength(1);
  setPrefs({ motion: 'reduced' });
  step();
  expect(s.drawn.at(-1)!.still).toBe(true);
  expect(frames).toHaveLength(0);
  stage.dispose();
});

test('a lost context pauses without error; when it returns, the scene is rebuilt and the loop resumes', () => {
  const s = scene();
  const stage = createStage(canvas, s)!;
  step();
  const lost = new Event('webglcontextlost', { cancelable: true });
  canvas.dispatchEvent(lost);
  expect(lost.defaultPrevented).toBe(true);
  expect(frames).toHaveLength(0);
  step();
  expect(s.drawn).toHaveLength(1);
  canvas.dispatchEvent(new Event('webglcontextrestored'));
  expect(s.inits).toBe(2);
  step();
  expect(s.drawn).toHaveLength(2);
  expect(s.sizes).toHaveLength(2);
  stage.dispose();
});

test('on unmount: the loop stops, the context is released and nothing reacts any more', () => {
  const s = scene();
  const stage = createStage(canvas, s)!;
  step();
  stage.dispose();
  expect(frames).toHaveLength(0);
  expect(lostCalls).toBe(1);
  shown.value = false;
  shown.value = true;
  stage.invalidate();
  canvas.dispatchEvent(new Event('webglcontextrestored'));
  step();
  expect(s.drawn).toHaveLength(1);
  expect(s.inits).toBe(1);
});
