import { effect } from '@preact/signals';
import { layoutScale } from '../ui/geometry';
import { prefs, type Prefs } from './prefs';

export const UI_SCALE = { balanced: 0.3 };

export function layoutFor(zoom: number, mode: Prefs['uiScale']): number {
  if (!(zoom > 1) || mode === 'client') return 1;
  const size = mode === 'room' ? 1 : 1 + (zoom - 1) * UI_SCALE.balanced;
  return Math.round((zoom / size) * 10000) / 10000;
}

export function applyLayout(root: HTMLElement, k: number): void {
  const s = root.style;
  if (k === 1) {
    s.removeProperty('width');
    s.removeProperty('height');
    s.removeProperty('transform');
    return;
  }
  s.width = `${innerWidth * k}px`;
  s.height = `${innerHeight * k}px`;
  s.transform = `scale(${1 / k})`;
}

export function watchLayout(root: HTMLElement): () => void {
  let media: MediaQueryList | null = null;
  const update = () => {
    const k = layoutFor(globalThis.devicePixelRatio || 1, prefs.value.uiScale);
    applyLayout(root, k);
    layoutScale.value = k;
  };
  const onZoom = () => {
    watchZoom();
    update();
  };
  const watchZoom = () => {
    media?.removeEventListener?.('change', onZoom);
    media = globalThis.matchMedia?.(`(resolution: ${globalThis.devicePixelRatio || 1}dppx)`) ?? null;
    media?.addEventListener?.('change', onZoom);
  };
  watchZoom();
  window.addEventListener('resize', update);
  const stop = effect(update);
  return () => {
    stop();
    window.removeEventListener('resize', update);
    media?.removeEventListener?.('change', onZoom);
  };
}
