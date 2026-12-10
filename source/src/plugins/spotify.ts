import { effect, signal } from '@preact/signals';
import type { Lcu } from '../lcu';
import { request } from '../lcu/request';
import { prefs } from '../shell/prefs';
import { readSetting, writeSetting } from '../shell/storage';

export interface SpotifyTrack {
  name: string;
  artists: string;
  album: string;
  art: string | null;
  playing: boolean;
  progressMs: number;
  durationMs: number;
  volume: number | null;
  at: number;
  shuffle?: boolean;
  device?: string;
}

export interface SpotifyPick {
  kind: 'track' | 'playlist' | 'album';
  name: string;
  sub: string;
  uri: string;
  art: string | null;
}

export interface SpotifyDevice {
  id: string;
  name: string;
  type: string;
  active: boolean;
}

export type PlayResult = 'ok' | 'no-device' | 'premium' | 'failed';

interface Saved {
  clientId?: string;
  redirect?: string;
  refresh?: string;
  prevStatus?: string;
}

const KEY = 'rlc.spotify';
const ACCOUNTS = 'https://accounts.spotify.com';
const API = 'https://api.spotify.com/v1';
const SCOPES = 'user-read-playback-state user-modify-playback-state user-read-currently-playing playlist-read-private';
export const SEARCH_LIMIT = 5;
export const PLAYLIST_LIMIT = 50;
export const DEFAULT_REDIRECT = 'http://127.0.0.1:8000/rlc-spotify';
export const FAST_MS = 5000;
export const SLOW_MS = 30000;

export const spotifyConfig = signal<Saved>({});
export const spotifyTrack = signal<SpotifyTrack | null>(null);
export const spotifyCanControl = signal(true);
export const spotifyError = signal<string | null>(null);

export const spotifyOnAir = (): boolean => prefs.value.spotify && spotifyTrack.value?.playing === true;

export async function protectedAudio(nav: Pick<Navigator, 'requestMediaKeySystemAccess'> = navigator): Promise<boolean> {
  try {
    if (typeof nav.requestMediaKeySystemAccess !== 'function') return false;
    await nav.requestMediaKeySystemAccess('com.widevine.alpha', [{ initDataTypes: ['cenc'], audioCapabilities: [{ contentType: 'audio/mp4; codecs="mp4a.40.2"' }] }]);
    return true;
  } catch {
    return false;
  }
}

const save = (patch: Partial<Saved>) => {
  spotifyConfig.value = { ...spotifyConfig.value, ...patch };
  writeSetting(KEY, spotifyConfig.value);
};
export const loadSpotify = () => (spotifyConfig.value = readSetting<Saved>(KEY, {}) ?? {});
export const setSpotifyClient = (clientId: string, redirect?: string) => save({ clientId: clientId.trim(), redirect: redirect?.trim() || undefined });

const b64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const randomString = (n = 48) => b64url(crypto.getRandomValues(new Uint8Array(n)));
export async function challengeOf(verifier: string): Promise<string> {
  return b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
}

export function redirectFor(registered: string, origin: string = location.origin): string {
  try {
    const u = new URL(registered);
    const page = new URL(origin);
    if ((u.hostname === '127.0.0.1' || u.hostname === '[::1]') && !u.port && u.protocol === page.protocol) u.port = page.port;
    return u.href;
  } catch {
    return registered;
  }
}

export function readCallback(href: string, state: string): { code: string } | { error: string } | null {
  let u: URL;
  try {
    u = new URL(href.trim());
  } catch {
    return null;
  }
  const q = u.searchParams;
  if (q.get('state') !== state) return null;
  const error = q.get('error');
  if (error) return { error };
  const code = q.get('code');
  return code ? { code } : null;
}

let access: { token: string; until: number } | null = null;
let pending: { verifier: string; state: string; redirect: string } | null = null;

async function tokenRequest(body: Record<string, string>): Promise<boolean> {
  const r = await fetch(`${ACCOUNTS}/api/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: spotifyConfig.peek().clientId ?? '', ...body }),
  });
  const json = (await r.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; refresh_token?: string; error?: string };
  if (!r.ok || !json.access_token) {
    if (json.error === 'invalid_grant' || json.error === 'invalid_client') disconnectSpotify();
    spotifyError.value = json.error ?? `HTTP ${r.status}`;
    return false;
  }
  access = { token: json.access_token, until: Date.now() + (json.expires_in ?? 3600) * 1000 - 60000 };
  if (json.refresh_token) save({ refresh: json.refresh_token });
  spotifyError.value = null;
  return true;
}

async function accessToken(force = false): Promise<string | null> {
  if (!force && access && access.until > Date.now()) return access.token;
  const refresh = spotifyConfig.peek().refresh;
  if (!refresh) return null;
  return (await tokenRequest({ grant_type: 'refresh_token', refresh_token: refresh })) ? access!.token : null;
}

let backoffUntil = 0;

export async function api(method: string, path: string, now: () => number = Date.now, body?: unknown): Promise<Response | null> {
  if (now() < backoffUntil) return null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const token = await accessToken(attempt > 0);
    if (!token) return null;
    const auth = { Authorization: `Bearer ${token}` };
    const r = await fetch(`${API}${path}`, body === undefined ? { method, headers: auth } : { method, headers: { ...auth, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.status === 401) continue;
    if (r.status === 429) {
      backoffUntil = now() + (Number(r.headers.get('Retry-After')) || 5) * 1000;
      return null;
    }
    return r;
  }
  return null;
}

async function authorizeUrl(): Promise<string | null> {
  const { clientId, redirect } = spotifyConfig.peek();
  if (!clientId) return null;
  const verifier = randomString();
  pending = { verifier, state: randomString(16), redirect: redirectFor(redirect || DEFAULT_REDIRECT) };
  const q = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: pending.redirect,
    code_challenge_method: 'S256',
    code_challenge: await challengeOf(verifier),
    scope: SCOPES,
    state: pending.state,
  });
  return `${ACCOUNTS}/authorize?${q}`;
}

export async function finishSpotifyLogin(href: string): Promise<boolean> {
  if (!pending) return false;
  const got = readCallback(href, pending.state);
  if (!got) return false;
  if ('error' in got) {
    spotifyError.value = got.error;
    return false;
  }
  const { verifier, redirect } = pending;
  pending = null;
  const ok = await tokenRequest({ grant_type: 'authorization_code', code: got.code, redirect_uri: redirect, code_verifier: verifier });
  if (ok) kick();
  return ok;
}

export async function connectSpotifyInBrowser(): Promise<void> {
  const url = await authorizeUrl();
  if (url) void request('POST', '/riotclient/open-url-in-browser', url).catch(() => {});
}

export function disconnectSpotify(): void {
  access = null;
  save({ refresh: undefined });
  spotifyTrack.value = null;
}

type Img = { url?: string; width?: number | null };
type PlayerJson = {
  is_playing?: boolean;
  shuffle_state?: boolean;
  progress_ms?: number | null;
  device?: { name?: string; volume_percent?: number | null; supports_volume?: boolean };
  item?: { name?: string; duration_ms?: number; artists?: Array<{ name?: string }>; album?: { name?: string; images?: Img[] }; show?: { name?: string; images?: Img[] }; images?: Img[] } | null;
};

export function trackOf(j: PlayerJson, at: number = Date.now()): SpotifyTrack | null {
  const item = j.item;
  if (!item?.name) return null;
  const images = item.album?.images ?? item.images ?? item.show?.images ?? [];
  const art = images.filter((i) => (i.width ?? 300) >= 64).pop()?.url ?? images[0]?.url ?? null;
  return {
    name: item.name,
    artists: (item.artists ?? []).map((a) => a.name).filter(Boolean).join(', ') || item.show?.name || '',
    album: item.album?.name ?? item.show?.name ?? '',
    art,
    playing: !!j.is_playing,
    progressMs: j.progress_ms ?? 0,
    durationMs: item.duration_ms ?? 0,
    volume: j.device?.supports_volume === false ? null : (j.device?.volume_percent ?? null),
    at,
    ...(typeof j.shuffle_state === 'boolean' ? { shuffle: j.shuffle_state } : {}),
    ...(j.device?.name ? { device: j.device.name } : {}),
  };
}

let timer: ReturnType<typeof setTimeout> | null = null;
let running = false;
let slow: () => boolean = () => false;

async function poll(): Promise<void> {
  timer = null;
  if (!running) return;
  try {
    const r = await api('GET', '/me/player?additional_types=episode');
    if (r?.status === 204) spotifyTrack.value = null;
    else if (r?.ok) spotifyTrack.value = trackOf((await r.json()) as PlayerJson);
  } catch {
  }
  if (!running) return;
  if (!spotifyConfig.peek().refresh) spotifyTrack.value = null;
  timer = setTimeout(poll, Math.max(slow() ? SLOW_MS : FAST_MS, backoffUntil - Date.now()));
}

function kick(delay = 0): void {
  if (!running) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(poll, delay);
}

export async function spotifyControl(action: 'play' | 'pause' | 'next' | 'previous' | 'volume' | 'seek' | 'shuffle', value?: number): Promise<void> {
  const path =
    action === 'shuffle' ? `/me/player/shuffle?state=${value ? 'true' : 'false'}` : action === 'volume' ? `/me/player/volume?volume_percent=${Math.round(value ?? 0)}` : action === 'seek' ? `/me/player/seek?position_ms=${Math.round(value ?? 0)}` : `/me/player/${action}`;
  const t = spotifyTrack.peek();
  if (t && (action === 'play' || action === 'pause')) spotifyTrack.value = { ...t, playing: action === 'play', progressMs: t.progressMs + (t.playing ? Date.now() - t.at : 0), at: Date.now() };
  if (t && action === 'seek') spotifyTrack.value = { ...t, progressMs: value ?? 0, at: Date.now() };
  if (t && action === 'volume') spotifyTrack.value = { ...t, volume: value ?? 0 };
  if (t && action === 'shuffle') spotifyTrack.value = { ...t, shuffle: !!value };
  const r = await api(action === 'next' || action === 'previous' ? 'POST' : 'PUT', path).catch(() => null);
  if (r?.status === 403) spotifyCanControl.value = false;
  else if (r?.ok) spotifyCanControl.value = true;
  kick(400);
}

type Named = { name?: string };
type PickJson = { name?: string; uri?: string; images?: Img[] | null; artists?: Named[]; album?: { images?: Img[] }; owner?: { display_name?: string | null }; items?: { total?: number }; tracks?: { total?: number } } | null;
type Paging = { items?: PickJson[] };

const thumb = (images?: Img[] | null): string | null => {
  const all = images ?? [];
  return all.filter((i) => (i.width ?? 300) >= 64).pop()?.url ?? all[0]?.url ?? null;
};
const names = (list?: Named[]) => (list ?? []).map((a) => a.name).filter(Boolean).join(', ');

export function picksOf(kind: SpotifyPick['kind'], page?: Paging | null): SpotifyPick[] {
  const out: SpotifyPick[] = [];
  for (const it of page?.items ?? []) {
    if (!it?.name || !it.uri) continue;
    const total = it.items?.total ?? it.tracks?.total;
    const sub = kind === 'playlist' ? [it.owner?.display_name, typeof total === 'number' ? `${total} tracks` : ''].filter(Boolean).join(' · ') : names(it.artists);
    out.push({ kind, name: it.name, sub, uri: it.uri, art: thumb(kind === 'track' ? it.album?.images : it.images) });
  }
  return out;
}

async function read<T>(path: string): Promise<T | null> {
  const r = await api('GET', path).catch(() => null);
  return r?.ok ? ((await r.json().catch(() => null)) as T | null) : null;
}

export async function spotifyPlaylists(): Promise<SpotifyPick[] | null> {
  const page = await read<Paging>(`/me/playlists?limit=${PLAYLIST_LIMIT}`);
  return page ? picksOf('playlist', page) : null;
}

export async function spotifySearch(query: string): Promise<SpotifyPick[] | null> {
  const found = await read<{ tracks?: Paging; playlists?: Paging; albums?: Paging }>(`/search?q=${encodeURIComponent(query.trim().slice(0, 250))}&type=track,playlist,album&limit=${SEARCH_LIMIT}`);
  return found ? [...picksOf('track', found.tracks), ...picksOf('playlist', found.playlists), ...picksOf('album', found.albums)] : null;
}

export async function spotifyDevices(): Promise<SpotifyDevice[]> {
  const got = await read<{ devices?: Array<{ id?: string | null; name?: string; type?: string; is_active?: boolean; is_restricted?: boolean }> }>('/me/player/devices');
  return (got?.devices ?? []).filter((d) => d.id && !d.is_restricted).map((d) => ({ id: d.id!, name: d.name || 'Device', type: d.type ?? '', active: !!d.is_active }));
}

export async function spotifyPlay(uri?: string, deviceId?: string): Promise<PlayResult> {
  const body = !uri ? undefined : /^spotify:(track|episode):/.test(uri) ? { uris: [uri] } : { context_uri: uri };
  const send = (id?: string) => api('PUT', `/me/player/play${id ? `?device_id=${encodeURIComponent(id)}` : ''}`, Date.now, body).catch(() => null);
  let r = await send(deviceId);
  if (r?.status === 404 && !deviceId) {
    const devices = await spotifyDevices();
    const target = devices.find((d) => d.active) ?? devices[0];
    if (!target) return 'no-device';
    r = await send(target.id);
  }
  if (r?.ok) {
    spotifyCanControl.value = true;
    kick(700);
    return 'ok';
  }
  if (r?.status === 404) return 'no-device';
  if (r?.status === 403) {
    const reason = ((await r.json().catch(() => null)) as { error?: { reason?: string } } | null)?.error?.reason;
    if (reason === 'PREMIUM_REQUIRED') {
      spotifyCanControl.value = false;
      return 'premium';
    }
  }
  return 'failed';
}

export async function spotifyTransfer(deviceId: string): Promise<boolean> {
  const r = await api('PUT', '/me/player', Date.now, { device_ids: [deviceId], play: true }).catch(() => null);
  kick(700);
  return !!r?.ok;
}

export const statusText = (t: SpotifyTrack) => `♪ ${t.name}${t.artists ? ` — ${t.artists}` : ''}`.slice(0, 120);

let sent: string | null = null;

function syncStatus(lcu: Lcu, want: string | null): void {
  const current = lcu.chatMe.peek().data?.statusMessage ?? '';
  const prev = spotifyConfig.peek().prevStatus;
  if (want === null) {
    if (prev === undefined) return;
    save({ prevStatus: undefined });
    sent = null;
    if (current !== prev) void request('PUT', '/lol-chat/v1/me', { statusMessage: prev }).catch(() => {});
    return;
  }
  if (!lcu.chatMe.peek().data) return;
  if (prev === undefined) save({ prevStatus: current });
  if (current === want || sent === want) return;
  sent = want;
  void request('PUT', '/lol-chat/v1/me', { statusMessage: want }).catch(() => {});
}

export function startSpotify(lcu: Lcu): () => void {
  loadSpotify();
  slow = () => document.hidden || lcu.gameflowPhase.peek().data === 'InProgress';
  const onVisible = () => !document.hidden && kick();
  document.addEventListener('visibilitychange', onVisible);
  const stopPoll = effect(() => {
    const on = prefs.value.spotify && !!spotifyConfig.value.refresh;
    if (on === running) return;
    running = on;
    if (on) kick();
    else {
      if (timer) clearTimeout(timer);
      timer = null;
      spotifyTrack.value = null;
    }
  });
  const stopStatus = effect(() => {
    const t = spotifyTrack.value;
    const on = prefs.value.spotify && prefs.value.spotifyStatus;
    void lcu.chatMe.value;
    syncStatus(lcu, on && t?.playing ? statusText(t) : null);
  });
  return () => {
    document.removeEventListener('visibilitychange', onVisible);
    stopPoll();
    stopStatus();
    running = false;
    if (timer) clearTimeout(timer);
    timer = null;
  };
}
