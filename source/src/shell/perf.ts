import { effect, signal, type Signal } from '@preact/signals';
import { request } from '../lcu/request';
import type { Prefs } from './prefs';

const RIOT_PAGE = '.rlc-sto-riot';

export function freezeRiot(riot: HTMLElement, ours: HTMLElement, doc: Document = document): () => void {
  const paused = new Set<HTMLVideoElement>();
  let held = false;
  const pause = (v: HTMLVideoElement) => {
    if (v.paused) return;
    v.pause();
    paused.add(v);
  };
  const onPlay = (e: Event) => {
    if (!held && e.target instanceof HTMLVideoElement && riot.contains(e.target)) pause(e.target);
  };
  const freeze = () => {
    riot.dataset.rlcFrozen = '';
    riot.querySelectorAll('video').forEach(pause);
  };
  const thaw = () => {
    delete riot.dataset.rlcFrozen;
    for (const v of paused) if (v.isConnected && !v.ended) void v.play()?.catch(() => {});
    paused.clear();
  };
  const check = () => {
    const page = !!ours.querySelector(RIOT_PAGE);
    if (page === held) return;
    held = page;
    if (page) thaw();
    else freeze();
  };
  const observer = new MutationObserver(check);
  observer.observe(ours, { childList: true, subtree: true });
  doc.addEventListener('play', onPlay, true);
  held = !!ours.querySelector(RIOT_PAGE);
  if (!held) freeze();
  return () => {
    observer.disconnect();
    doc.removeEventListener('play', onPlay, true);
    thaw();
  };
}

export const liteAuto = signal(false);

export const weakHardware = (nav: Pick<Navigator, 'hardwareConcurrency'> & { deviceMemory?: number } = navigator): boolean =>
  (nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4) || (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4);

export const isLite = (pref: Prefs['lite'], auto: boolean): boolean => (pref === 'auto' ? auto : pref === 'on');

export function measureFps(ms = 3000, raf: (fn: () => void) => unknown = (fn) => requestAnimationFrame(fn), now = () => performance.now()): Promise<number> {
  return new Promise((resolve) => {
    let frames = 0;
    const start = now();
    const tick = () => {
      frames++;
      const elapsed = now() - start;
      if (elapsed < ms) raf(tick);
      else resolve((frames * 1000) / elapsed);
    };
    raf(tick);
  });
}

const MIN_FPS = 40;
const PROBE_WINDOW_MS = 60_000;

export function probeLite(focused: Signal<boolean>, nav?: Parameters<typeof weakHardware>[0], measure: () => Promise<number> = () => measureFps()): void {
  if (weakHardware(nav)) {
    liteAuto.value = true;
    return;
  }
  let done = false;
  let running = false;
  const stop = effect(() => {
    const isFocused = focused.value;
    if (done || running || !isFocused) return;
    running = true;
    void measure().then((fps) => {
      running = false;
      if (done || !focused.peek()) return;
      done = true;
      if (fps < MIN_FPS) liteAuto.value = true;
    });
  });
  setTimeout(() => {
    done = true;
    stop();
  }, PROBE_WINDOW_MS);
}

const UX = '/lol-settings/v1/local/lol-user-experience';

export async function readPotato(fetcher: typeof fetch = (u) => fetch(u)): Promise<boolean | null> {
  try {
    const r = await fetcher(UX);
    if (!r.ok) return null;
    const body = (await r.json()) as { data?: { potatoModeEnabled?: unknown } } | null;
    return body?.data?.potatoModeEnabled === true;
  } catch {
    return null;
  }
}

export const writePotato = (on: boolean) => request('PATCH', UX, { schemaVersion: 3, data: { potatoModeEnabled: on } });
