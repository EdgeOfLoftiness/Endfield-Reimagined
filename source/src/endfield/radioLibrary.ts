import { signal } from '@preact/signals';
import { prefs, setPrefs } from '../shell/prefs';
import { asset } from './assets';
import { openVault, TRACK_ID, type Vault, type VaultTrack } from './musicVault';
import { currentTrack, nextTrackId, playTrack, USER_ALBUM, userTracks, type RadioTrack } from './radio';

export const VAULT_FILE = 'vault:';
export const USER_ID = 'user-';
export const MAX_TRACK_BYTES = 40 * 1024 * 1024;
export const MAX_TRACK_SECONDS = 600;
export const MAX_USER_TRACKS = 50;
export const PROBE_MS = 8000;
export const AUDIO_FILES = '.mp3,.ogg,.oga,.opus,.wav,.flac,.webm,audio/*';
const AUDIO_NAME = /\.(mp3|ogg|oga|opus|wav|flac|webm|m4a|aac)$/i;

export const libraryReady = signal(false);
export const libraryDurable = signal(true);

export type Refusal = 'type' | 'size' | 'length' | 'unreadable' | 'full' | 'save';

export interface AddResult {
  added: number;
  refused: Array<{ name: string; why: Refusal; detail?: string }>;
}

export interface LibraryDeps {
  open: () => Promise<Vault>;
  probe: (blob: Blob) => Promise<number | null>;
  now: () => number;
  random: () => number;
}

const toTrack = (v: VaultTrack): RadioTrack => ({ id: v.id, file: `${VAULT_FILE}${v.id}`, loop: null, title: v.title, album: USER_ALBUM, artists: v.artists || 'Local file', seconds: v.seconds, user: true });

export const isAudio = (file: { name: string; type: string }): boolean => file.type.startsWith('audio/') || AUDIO_NAME.test(file.name);

export function nameOf(fileName: string): { title: string; artists: string } {
  const base = fileName
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/_+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const cut = base.indexOf(' - ');
  const title = (cut > 0 ? base.slice(cut + 3) : base).trim().slice(0, 80);
  const artists = (cut > 0 ? base.slice(0, cut) : '').trim().slice(0, 80);
  return { title: title || 'Untitled', artists };
}

export function probeSeconds(blob: Blob): Promise<number | null> {
  if (typeof Audio === 'undefined' || typeof URL.createObjectURL !== 'function') return Promise.resolve(null);
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const done = (seconds: number | null) => {
      if (timer) clearTimeout(timer);
      audio.onloadedmetadata = null;
      audio.onerror = null;
      audio.removeAttribute('src');
      URL.revokeObjectURL(url);
      resolve(seconds);
    };
    timer = setTimeout(() => done(null), PROBE_MS);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => done(Number.isFinite(audio.duration) ? audio.duration : 0);
    audio.onerror = () => done(null);
    audio.src = url;
  });
}

let loading: Promise<void> | null = null;

export function loadLibrary(open: () => Promise<Vault> = openVault): Promise<void> {
  return (loading ??= open()
    .then(async (vault) => {
      libraryDurable.value = vault.durable;
      const rows = await vault.list();
      userTracks.value = rows.sort((a, b) => a.added - b.added).map(toTrack);
    })
    .catch(() => {})
    .finally(() => {
      libraryReady.value = true;
    }));
}

export function resetLibrary(): void {
  loading = null;
  userTracks.value = [];
  libraryReady.value = false;
  libraryDurable.value = true;
}

function newId(now: () => number, random: () => number): string {
  for (;;) {
    const tail = Math.floor(random() * 36 ** 6)
      .toString(36)
      .padStart(6, '0');
    const id = `${USER_ID}${now().toString(36)}-${tail}`;
    if (TRACK_ID.test(id) && !userTracks.value.some((t) => t.id === id)) return id;
  }
}

export async function addFiles(files: File[], deps: Partial<LibraryDeps> = {}): Promise<AddResult> {
  const { open = openVault, probe = probeSeconds, now = Date.now, random = Math.random } = deps;
  const out: AddResult = { added: 0, refused: [] };
  const refuse = (file: File, why: Refusal, error?: unknown) => void out.refused.push({ name: file.name, why, ...(error instanceof Error && error.message ? { detail: error.message.slice(0, 80) } : {}) });
  let vault: Vault;
  try {
    vault = await open();
  } catch (e) {
    for (const file of files) refuse(file, 'save', e);
    return out;
  }
  libraryDurable.value = vault.durable;
  for (const file of files) {
    if (!isAudio(file)) {
      refuse(file, 'type');
      continue;
    }
    if (file.size > MAX_TRACK_BYTES) {
      refuse(file, 'size');
      continue;
    }
    if (userTracks.value.length >= MAX_USER_TRACKS) {
      refuse(file, 'full');
      continue;
    }
    const seconds = await probe(file);
    if (seconds === null) {
      refuse(file, 'unreadable');
      continue;
    }
    if (seconds > MAX_TRACK_SECONDS) {
      refuse(file, 'length');
      continue;
    }
    const meta: VaultTrack = { id: newId(now, random), ...nameOf(file.name), seconds: Math.round(seconds), added: now() };
    try {
      await vault.put(meta, file);
    } catch (e) {
      refuse(file, 'save', e);
      continue;
    }
    userTracks.value = [...userTracks.value, toTrack(meta)];
    out.added++;
  }
  return out;
}

export async function removeTrack(id: string, open: () => Promise<Vault> = openVault): Promise<void> {
  if (!userTracks.value.some((t) => t.id === id)) return;
  if (currentTrack().id === id) playTrack(nextTrackId('playlist', id));
  userTracks.value = userTracks.value.filter((t) => t.id !== id);
  if (prefs.value.radioOff.includes(id)) setPrefs({ radioOff: prefs.value.radioOff.filter((x) => x !== id) });
  try {
    await (await open()).remove(id);
  } catch {
  }
}

export const trackUrl = (file: string): string => (file.startsWith(VAULT_FILE) ? file : asset(file));

export function trackData(url: string, open: () => Promise<Vault> = openVault): Promise<ArrayBuffer> {
  if (!url.startsWith(VAULT_FILE)) return fetch(url).then((r) => r.arrayBuffer());
  return open()
    .then((vault) => vault.get(url.slice(VAULT_FILE.length)))
    .then((blob) => {
      if (!blob) throw new Error('track not in the vault');
      return blob.arrayBuffer();
    });
}

export const libraryPending = (): boolean => !libraryReady.value && prefs.value.radioTrack.startsWith(USER_ID);
