import { useEffect, useRef } from 'preact/hooks';
import { sfxVolume, type ClientAudio } from '../shell/sound';
import { asset } from './assets';

export const MATCH_FOUND_MUSIC = 'audio/match-found.ogg';
export const FADE_MS = 1200;
export const DECLINE_FADE_MS = 400;
const STEP_MS = 50;

export const matchFoundVolume = (audio: ClientAudio | null | undefined): number => Math.max(0, Math.min(1, audio ? sfxVolume(audio) : 1));

function start(a: HTMLAudioElement): void {
  try {
    const p = a.play() as Promise<void> | undefined;
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch {
    return;
  }
}

export function fadeOut(a: HTMLAudioElement, ms: number): void {
  const from = a.volume;
  const steps = Math.max(1, Math.round(ms / STEP_MS));
  let n = 0;
  const id = setInterval(() => {
    n++;
    a.volume = Math.max(0, from * (1 - n / steps));
    if (n < steps) return;
    clearInterval(id);
    try {
      a.pause();
    } catch {
      return;
    }
  }, STEP_MS);
}

export function useMatchFoundMusic(response: string | undefined, audio: ClientAudio | null | undefined): void {
  const music = useRef<HTMLAudioElement | null>(null);
  const volume = matchFoundVolume(audio);
  useEffect(() => {
    if (volume <= 0) return;
    const a = new Audio(asset(MATCH_FOUND_MUSIC));
    a.volume = volume;
    music.current = a;
    start(a);
    return () => {
      if (music.current !== a) return;
      music.current = null;
      fadeOut(a, FADE_MS);
    };
  }, []);
  useEffect(() => {
    if (music.current) music.current.volume = volume;
  }, [volume]);
  useEffect(() => {
    const a = music.current;
    if (response !== 'Declined' || !a) return;
    music.current = null;
    fadeOut(a, DECLINE_FADE_MS);
  }, [response]);
}
