import { effect } from '@preact/signals';
import { shown } from '../../../shell/layer';
import { isLite, liteAuto } from '../../../shell/perf';
import { prefs } from '../../../shell/prefs';
import { layoutScale } from '../../../ui/geometry';
import { createContext, type GL } from './gl';

export interface Frame {
  t: number;
  w: number;
  h: number;
  still: boolean;
}
export interface Scene {
  init(gl: GL): void;
  resize?(w: number, h: number): void;
  draw(frame: Frame): void;
}
export interface Stage {
  invalidate(): void;
  dispose(): void;
}
export interface StageOptions {
  dprCap?: number;
  fps?: number;
}

export const reducedMotion = (): boolean =>
  prefs.value.motion !== 'full' || isLite(prefs.value.lite, liteAuto.value) || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

export const SCENE_FPS = 30;

export function createStage(canvas: HTMLCanvasElement, scene: Scene, { dprCap = 1.5, fps = 0 }: StageOptions = {}): Stage | null {
  const gl = createContext(canvas);
  if (!gl) return null;
  try {
    scene.init(gl);
  } catch {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }
  let raf = 0;
  let last = -1;
  let t = 0;
  let w = 0;
  let h = 0;
  let lost = false;
  let active = false;
  let still = false;
  let dirty = true;
  let sized = false;

  const tick = (now: number) => {
    raf = 0;
    if (fps && last >= 0 && now - last < 1000 / fps - 1) return void (raf = requestAnimationFrame(tick));
    if (last >= 0) t += Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!sized) {
      sized = true;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      const dpr = Math.min((globalThis.devicePixelRatio || 1) / layoutScale.peek(), dprCap);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      scene.resize?.(w, h);
    }
    dirty = false;
    if (w > 0 && h > 0) scene.draw({ t, w, h, still });
    sync();
  };
  const sync = () => {
    const run = active && !lost && (!still || dirty);
    if (run && !raf) raf = requestAnimationFrame(tick);
    else if (!run) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = -1;
    }
  };
  const invalidate = () => {
    dirty = true;
    sync();
  };
  const stop = effect(() => {
    active = shown.value && !document.hidden;
    still = reducedMotion();
    dirty = true;
    sync();
  });
  const onVisible = () => {
    active = shown.peek() && !document.hidden;
    sync();
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
    sync();
  };
  const onRestored = () => {
    try {
      scene.init(gl);
    } catch {
      return;
    }
    lost = false;
    onResize();
  };
  const onResize = () => {
    sized = false;
    invalidate();
  };
  document.addEventListener('visibilitychange', onVisible);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  const media = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const onMedia = () => {
    still = reducedMotion();
    invalidate();
  };
  media?.addEventListener('change', onMedia);
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(onResize) : null;
  observer?.observe(canvas);

  return {
    invalidate,
    dispose() {
      stop();
      active = false;
      sync();
      observer?.disconnect();
      media?.removeEventListener('change', onMedia);
      document.removeEventListener('visibilitychange', onVisible);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
