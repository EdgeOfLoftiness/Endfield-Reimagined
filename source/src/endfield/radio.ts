import { signal } from '@preact/signals';
import { prefs, setPrefs, type Prefs } from '../shell/prefs';
import { DEFAULT_TRACK, type MusicTrack } from './backgroundMusic';

export const RADIO_ARTIST = 'Metal Scar Radio';

export interface RadioTrack extends MusicTrack {
  title: string;
  album: string;
  artists: string;
  seconds: number;
}

const radio = (id: string, title: string, album: string, artists: string, seconds: number): RadioTrack => ({ id, title, album, artists, seconds, file: `audio/radio/${id}.webm`, loop: null });

export const TRACKS: RadioTrack[] = [
  { ...DEFAULT_TRACK, title: "The Planter's Trace", album: 'Zeroth Directive OST Vol. 1', artists: 'Metal Scar Radio, Hybrid', seconds: 205 },
  radio('heart-crumbles', 'The Heart Crumbles', 'Homecoming OST', 'Metal Scar Radio, Ceru_, Christian Wright', 235),
  radio('growth-gaze-crawl', 'Growth/Gaze & Crawl', "Meeting You in the World o'Shrooms OST", 'Metal Scar Radio, Hybrid', 226),
  radio('day-for-ourselves', 'A Day for Ourselves', 'Zeroth Directive OST Vol. 2', 'Metal Scar Radio, MeLo_綠蘿組', 217),
  radio('verdant-tubes', 'Charged by Verdant Tubes', 'Zeroth Directive OST Vol. 2', 'Metal Scar Radio, Kirara Magic', 191),
  radio('acid-fog', 'Fort in the Acid Fog', 'Zeroth Directive OST Vol. 1', 'Metal Scar Radio, Hybrid', 216),
  radio('joyous-now', 'Joyous Now', 'Zeroth Directive OST Vol. 1', 'Metal Scar Radio, Hybrid', 169),
  radio('initial-process', 'Initial Process', 'Zeroth Directive OST Vol. 1', 'Metal Scar Radio, Gareth Coker', 154),
  radio('like-starlight', 'Dispersing Like Starlight', "Meeting You in the World o'Shrooms OST", 'Metal Scar Radio, Gareth Coker', 239),
];

export type RadioMode = Prefs['radioMode'];
export const RADIO_MODES: Array<[RadioMode, string]> = [
  ['repeat', 'REPEAT ONE'],
  ['playlist', 'PLAYLIST'],
  ['shuffle', 'SHUFFLE'],
];

export const trackById = (id: string | null | undefined): RadioTrack => TRACKS.find((t) => t.id === id) ?? TRACKS[0]!;

export const radioNow = signal<string | null>(null);
export const radioClock: { read: () => { at: number; duration: number } | null } = { read: () => null };

export const currentTrack = (): RadioTrack => trackById(radioNow.value ?? prefs.value.radioTrack);

export function playTrack(id: string): void {
  const track = trackById(id);
  radioNow.value = track.id;
  setPrefs({ radioTrack: track.id });
}

export function nextTrackId(mode: RadioMode, current: string, step = 1, random: () => number = Math.random): string {
  const i = Math.max(0, TRACKS.findIndex((t) => t.id === current));
  if (mode === 'shuffle' && TRACKS.length > 1) {
    const pick = Math.floor(random() * (TRACKS.length - 1));
    return TRACKS[pick >= i ? pick + 1 : pick]!.id;
  }
  return TRACKS[(i + step + TRACKS.length) % TRACKS.length]!.id;
}

export function skip(step: 1 | -1): void {
  const mode = prefs.value.radioMode;
  playTrack(nextTrackId(mode === 'repeat' ? 'playlist' : mode, currentTrack().id, step));
}

export const minutes = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
