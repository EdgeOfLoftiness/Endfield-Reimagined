import { effect } from '@preact/signals';
import type { Lcu } from '../lcu';
import { request } from '../lcu/request';
import { prefs, setPrefs } from '../shell/prefs';

export const SETTLE_MS = 1500;
export const MIN_GAP_MS = 5000;

let restoreTo = 'chat';

export function chooseAvailability(next: string): Promise<unknown> {
  if (next !== 'offline' && prefs.peek().appearOffline) {
    restoreTo = next;
    setPrefs({ appearOffline: false });
    return Promise.resolve();
  }
  return request('PUT', '/lol-chat/v1/me', { availability: next });
}

export function startAppearOffline(lcu: Lcu, now: () => number = Date.now): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastSent = -Infinity;
  let wasOn = false;
  const cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
  const stop = effect(() => {
    const on = prefs.value.appearOffline;
    const availability = lcu.chatMe.value.data?.availability;
    if (!on) {
      cancel();
      if (wasOn && availability === 'offline') void request('PUT', '/lol-chat/v1/me', { availability: restoreTo }).catch(() => {});
      wasOn = false;
      restoreTo = 'chat';
      return;
    }
    wasOn = true;
    if (!availability || availability === 'offline') return cancel();
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      if (!prefs.peek().appearOffline || lcu.chatMe.peek().data?.availability === 'offline') return;
      lastSent = now();
      void request('PUT', '/lol-chat/v1/me', { availability: 'offline' }).catch(() => {});
    }, Math.max(SETTLE_MS, lastSent + MIN_GAP_MS - now()));
  });
  return () => {
    stop();
    cancel();
  };
}
