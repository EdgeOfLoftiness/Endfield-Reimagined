import { signal } from '@preact/signals';
import { useEffect, useRef } from 'preact/hooks';
import { LoopMusic, musicLevel, musicState } from '../endfield/backgroundMusic';
import { currentTrack, nextTrackId, playTrack, radioClock } from '../endfield/radio';
import { libraryPending, trackData, trackUrl } from '../endfield/radioLibrary';
import { request } from '../lcu/request';
import { spotifyOnAir } from '../plugins/spotify';
import { prefs } from './prefs';
import { celebrations } from './celebrations';
import { rankCeremonies } from './rankNotices';

export const SOUNDS = {
  click: '/fe/lol-parties/sfx-soc-ui-click-generic.ogg',
  confirm: '/fe/lol-parties/sfx-gameselect-button-confirm-click.ogg',
  tab: '/fe/lol-parties/sfx-uikit-grid-click.ogg',
  chat: '/fe/lol-social/sounds/sfx-soc-notif-chat-rcvd.ogg',
} as const;

function playSfx(kind: keyof typeof SOUNDS, audio: ClientAudio | null | undefined): void {
  const volume = prefs.value.clickVolume * sfxVolume(audio);
  if (volume <= 0) return;
  const a = new Audio(SOUNDS[kind]);
  a.volume = volume;
  void a.play().catch(() => {});
}

export function playChatSound(audio: ClientAudio | null | undefined): void {
  if (prefs.value.chatSound) playSfx('chat', audio);
}

export interface ClientAudio {
  masterSoundEnabled?: boolean;
  masterVolume?: number;
  musicEnabled?: boolean;
  musicVolume?: number;
  clientAmbienceMusicEnabled?: boolean;
  sfxEnabled?: boolean;
  sfxVolume?: number;
}

export const AUDIO_SETTINGS = '/lol-settings/v1/local/lol-audio';

export interface AudioDoc {
  data?: ClientAudio;
  schemaVersion?: number;
}

export function saveClientAudio(doc: AudioDoc | null | undefined, data: ClientAudio): Promise<void> {
  return request('PATCH', AUDIO_SETTINGS, { schemaVersion: doc?.schemaVersion ?? 5, data }).then(
    () => undefined,
    () => undefined,
  );
}

export const musicMuted = (a: ClientAudio | null | undefined) => a?.musicEnabled === false || a?.clientAmbienceMusicEnabled === false;
export const muteMusic = (muted: boolean): ClientAudio => ({ musicEnabled: !muted, clientAmbienceMusicEnabled: !muted });

export function sfxVolume(a: ClientAudio | null | undefined): number {
  if (!a || a.masterSoundEnabled === false || a.sfxEnabled === false) return 0;
  return ((a.sfxVolume ?? 100) / 100) * ((a.masterVolume ?? 100) / 100);
}

export function homeMusicVolume(a: ClientAudio | null | undefined): number {
  if (!a || a.masterSoundEnabled === false || a.musicEnabled === false || a.clientAmbienceMusicEnabled === false) return 0;
  return ((a.musicVolume ?? 100) / 100) * ((a.masterVolume ?? 100) / 100);
}

export const homeIframe = signal(false);

export const musicHeld = (screen: string, iframe: boolean, ceremonies: number): boolean => (screen === 'home' && iframe) || ceremonies > 0;

export function clickSound(target: Element | null): keyof typeof SOUNDS | null {
  const el = target?.closest('button, [role="button"], [role="tab"], a');
  if (!el || (el as HTMLButtonElement).disabled) return null;
  if (el.matches('[data-variant="primary"]')) return 'confirm';
  if (el.matches('[role="tab"], .rlc-queue-chip, .rlc-mode-card, .rlc-rail-item')) return 'tab';
  return 'click';
}

export function useSound(root: HTMLElement, screen: string, visible: boolean, focused: boolean, audio: ClientAudio | null | undefined, phase = ''): void {
  const p = prefs.value;
  const volume = homeMusicVolume(audio);
  const state = libraryPending() ? 'release' : musicState({ visible, focused, phase, framed: musicHeld(screen, homeIframe.value, rankCeremonies.value.length + celebrations.value.length) || spotifyOnAir(), volume });
  const level = musicLevel({ focused, volume });
  const track = currentTrack();
  const repeat = p.radioMode === 'repeat';
  const music = useRef<LoopMusic | null>(null);
  const audioNow = useRef(audio);
  audioNow.current = audio;

  useEffect(() => {
    if (state === 'release' && !music.current) return;
    if (!music.current) {
      const made = new LoopMusic(undefined, trackData, track, trackUrl);
      made.setTrack(track, repeat);
      made.onEnded = () => playTrack(nextTrackId(prefs.value.radioMode, currentTrack().id));
      radioClock.read = () => made.position();
      music.current = made;
    }
    music.current.set(state, level);
  }, [state, level]);
  useEffect(() => {
    music.current?.setTrack(track, repeat);
  }, [track.id, repeat]);
  useEffect(
    () => () => {
      music.current?.set('release', 0);
      radioClock.read = () => null;
    },
    [],
  );

  useEffect(() => {
    if (!visible || !p.clicks) return;
    const onClick = (e: MouseEvent) => {
      const kind = clickSound(e.target as Element | null);
      if (kind) playSfx(kind, audioNow.current);
    };
    root.addEventListener('click', onClick, true);
    return () => root.removeEventListener('click', onClick, true);
  }, [root, visible, p.clicks]);
}
