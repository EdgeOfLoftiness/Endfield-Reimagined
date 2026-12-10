import { effect } from '@preact/signals';
import { t } from '../i18n';
import { shown } from './layer';
import { prefs, setPrefs } from './prefs';

export const RESIZE_SETTLE_MS = 600;

let leavingForRiot = false;
let disarm: (() => void) | null = null;

const want = () => shown.value && prefs.value.fullscreen && prefs.value.fullscreenOn;
const minimized = (doc: Document) => doc.visibilityState === 'hidden';

type Exit = (this: Document) => unknown;

function keepThroughClientShow(doc: Document): () => void {
  const host = doc as Document & { webkitExitFullscreen?: Exit };
  const original = host.webkitExitFullscreen;
  if (typeof original !== 'function') return () => {};
  const own = Object.getOwnPropertyDescriptor(doc, 'webkitExitFullscreen');
  Object.defineProperty(doc, 'webkitExitFullscreen', {
    configurable: true,
    writable: true,
    value: function (this: Document) {
      if (want() && doc.fullscreenElement === doc.documentElement) return undefined;
      return original.call(this);
    },
  });
  return () => {
    if (own) Object.defineProperty(doc, 'webkitExitFullscreen', own);
    else delete host.webkitExitFullscreen;
  };
}

function request(doc: Document, warn: boolean): Promise<void> {
  const r = doc.documentElement.requestFullscreen?.() ?? Promise.reject(new Error('no Fullscreen API'));
  return r.catch((e: unknown) => {
    if (warn) window.Toast?.error(t('fullscreenFailed'));
    throw e;
  });
}

const activated = () => (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation?.isActive !== false;

function arm(doc: Document): void {
  if (disarm) return;
  const go = () => {
    if (!want() || doc.fullscreenElement) return disarm?.();
    if (!activated()) return;
    disarm?.();
    request(doc, false).catch(() => want() && !doc.fullscreenElement && arm(doc));
  };
  doc.addEventListener('pointerdown', go, true);
  doc.addEventListener('keydown', go, true);
  disarm = () => {
    doc.removeEventListener('pointerdown', go, true);
    doc.removeEventListener('keydown', go, true);
    disarm = null;
  };
}

export function toggleFullscreen(doc: Document = document): void {
  if (doc.fullscreenElement) {
    setPrefs({ fullscreenOn: false });
    void doc.exitFullscreen().catch(() => {});
  } else {
    setPrefs({ fullscreenOn: true });
    void request(doc, true).catch(() => {});
  }
}

export function startFullscreen(doc: Document = document): () => void {
  const view = doc.defaultView ?? window;
  let full: [number, number] = [0, 0];
  const onChange = () => {
    if (doc.fullscreenElement) {
      full = [view.outerWidth, view.outerHeight];
      return;
    }
    if (leavingForRiot || minimized(doc)) {
      leavingForRiot = false;
      if (want()) arm(doc);
      return;
    }
    if (prefs.value.fullscreenOn) setPrefs({ fullscreenOn: false });
  };
  doc.addEventListener('fullscreenchange', onChange);
  const releaseExit = keepThroughClientShow(doc);
  let check: ReturnType<typeof setTimeout> | undefined;
  const onResize = () => {
    clearTimeout(check);
    check = setTimeout(() => {
      if (!doc.fullscreenElement || minimized(doc)) return;
      const w = view.outerWidth;
      const h = view.outerHeight;
      if (w >= full[0] - 8 && h >= full[1] - 8) {
        full = [Math.max(w, full[0]), Math.max(h, full[1])];
        return;
      }
      leavingForRiot = true;
      void doc.exitFullscreen().catch(() => {});
    }, RESIZE_SETTLE_MS);
  };
  view.addEventListener('resize', onResize);
  const stop = effect(() => {
    const on = shown.value;
    const allowed = prefs.value.fullscreen;
    if (!on || !allowed) {
      disarm?.();
      if (doc.fullscreenElement) {
        leavingForRiot = !on && allowed;
        void doc.exitFullscreen().catch(() => {});
      }
      return;
    }
    if (want() && !doc.fullscreenElement) arm(doc);
  });
  return () => {
    stop();
    disarm?.();
    doc.removeEventListener('fullscreenchange', onChange);
    releaseExit();
    view.removeEventListener('resize', onResize);
    clearTimeout(check);
  };
}
