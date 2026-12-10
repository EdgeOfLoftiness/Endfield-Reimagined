import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { musicState } from '../backgroundMusic';
import { DEFAULT_REDIRECT, disconnectSpotify, picksOf, protectedAudio, spotifyCanControl, spotifyConfig, spotifyError, spotifyOnAir, spotifyPlay, spotifyTrack, trackOf, type SpotifyTrack } from '../../plugins/spotify';
import { MusicTool } from '../lobby/MusicTool';
import { opsRequest } from '../../shell/nav';
import { DEFAULT_PREFS, prefs } from '../../shell/prefs';
import { callbackOf, CLIENT_ID, SEARCH_WAIT_MS, SPOTIFY_DASHBOARD, SpotifyDeck } from './SpotifyDeck';

const ID = '0123456789abcdef0123456789abcdef';
const API = 'https://api.spotify.com/v1';
const PLAYLISTS = {
  items: [
    { name: 'Focus', uri: 'spotify:playlist:p1', owner: { display_name: 'Hins' }, items: { total: 42 }, images: [{ url: 'big', width: 640 }, { url: 'small', width: 64 }] },
    null,
    { name: 'Old shape', uri: 'spotify:playlist:p2', owner: { display_name: null }, tracks: { total: 3 }, images: null },
    { name: 'No uri' },
  ],
};
const FOUND = {
  tracks: { items: [{ name: 'Blue', uri: 'spotify:track:t1', artists: [{ name: 'A' }, { name: 'B' }], album: { images: [{ url: 'cover', width: 64 }] } }] },
  playlists: { items: [null, { name: 'Blue mix', uri: 'spotify:playlist:p9', owner: { display_name: 'Spotify' } }] },
  albums: { items: [{ name: 'Blue LP', uri: 'spotify:album:a1', artists: [{ name: 'A' }], images: [{ url: 'lp', width: 300 }] }] },
};
const rowsOf = (root: ParentNode) => [...root.querySelectorAll<HTMLButtonElement>('.ef-sp-picks button')].map((b) => `${b.querySelector('b')!.textContent} | ${b.querySelector('small')!.textContent}`);
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const SONG: SpotifyTrack = { name: 'Song', artists: 'Artist', album: 'Album', art: null, playing: true, progressMs: 0, durationMs: 1000, volume: 50, at: 0 };

let host: HTMLElement;
let store: Map<string, unknown>;
let calls: Array<{ url: string; method: string; body: string }>;
let token: () => Response;
let spotify: (path: string, method: string, body: string) => Response | undefined;

const settle = async () => {
  for (let round = 0; round < 4; round++)
    await act(async () => {
      for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 0));
    });
};
const head = () => host.querySelector('.ef-deck-head span')!.textContent;
const button = (text: string) => [...host.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === text)!;
const steps = () => [...host.querySelectorAll<HTMLLIElement>('.ef-sp-steps li')].map((li) => li.dataset.state);
const field = (label: string) => host.querySelector<HTMLInputElement>(`input[aria-label="${label}"]`)!;
const type = (input: HTMLInputElement, value: string) =>
  act(() => {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
const clipboard = (readText: () => Promise<string>, writeText = vi.fn(async () => {})) => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { readText, writeText } });
const opened = () => calls.filter((c) => c.url === '/riotclient/open-url-in-browser').map((c) => JSON.parse(c.body) as string);

beforeEach(() => {
  store = new Map();
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  host = document.body.appendChild(document.createElement('div'));
  prefs.value = DEFAULT_PREFS;
  spotifyConfig.value = {};
  spotifyTrack.value = null;
  spotifyError.value = null;
  spotifyCanControl.value = true;
  calls = [];
  token = () => Response.json({ access_token: 'a1', expires_in: 3600, refresh_token: 'r1' });
  spotify = () => undefined;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, method: init?.method ?? 'GET', body: String(init?.body ?? '') });
      if (url.endsWith('/api/token')) return token();
      const hit = url.startsWith(API) ? spotify(url.slice(API.length), init?.method ?? 'GET', String(init?.body ?? '')) : undefined;
      return hit ?? new Response(null, { status: 204 });
    }),
  );
});

afterEach(() => {
  act(() => render(null, host));
  host.remove();
  disconnectSpotify();
  Reflect.deleteProperty(navigator, 'clipboard');
  vi.unstubAllGlobals();
});

test('spotify: the registered address is one the Spotify dashboard accepts (loopback over http with a port)', () => {
  expect(DEFAULT_REDIRECT).toBe('http://127.0.0.1:8000/rlc-spotify');
  expect(CLIENT_ID.test(ID)).toBe(true);
  expect(CLIENT_ID.test('my-client-id')).toBe(false);
});

test('spotify: only the address the login ends on counts as a callback, with or without the scheme', () => {
  expect(callbackOf(' http://127.0.0.1:8000/rlc-spotify?code=abc&state=s ')).toBe('http://127.0.0.1:8000/rlc-spotify?code=abc&state=s');
  expect(callbackOf('127.0.0.1:8000/rlc-spotify?code=abc&state=s')).toBe('http://127.0.0.1:8000/rlc-spotify?code=abc&state=s');
  expect(callbackOf('http://127.0.0.1:8000/rlc-spotify?error=access_denied&state=s')).not.toBeNull();
  expect(callbackOf('http://127.0.0.1:8000/rlc-spotify')).toBeNull();
  expect(callbackOf('http://127.0.0.1:9000/rlc-spotify?code=abc')).toBeNull();
  expect(callbackOf('https://example.com/rlc-spotify?code=abc')).toBeNull();
  expect(callbackOf(ID)).toBeNull();
  expect(callbackOf('some copied text')).toBeNull();
});

test('spotify: off shows one button; the guide walks three steps and ends connected', async () => {
  act(() => render(<SpotifyDeck />, host));
  await settle();
  expect(head()).toBe('SPOTIFY  //  OFF');
  expect(host.querySelector('.ef-sp-steps')).toBeNull();
  expect(host.querySelector('.ef-sp-probe')).toBeNull();

  act(() => button('CONNECT SPOTIFY').click());
  await settle();
  expect(prefs.value.spotify).toBe(true);
  expect(head()).toBe('SPOTIFY  //  NOT CONNECTED');
  expect(steps()).toEqual(['current', 'todo', 'todo']);
  expect(host.querySelector('[data-key=spotify-redirect]')!.textContent).toBe(DEFAULT_REDIRECT);
  expect(host.querySelector('.ef-sp-probe')!.textContent).toContain('cannot play Spotify by itself');
  expect(host.querySelectorAll('.ef-sp-steps input')).toHaveLength(0);

  act(() => button('OPEN DASHBOARD').click());
  await settle();
  expect(opened()).toEqual([SPOTIFY_DASHBOARD]);

  act(() => button('APP CREATED ›').click());
  expect(steps()).toEqual(['done', 'current', 'todo']);
  type(field('Spotify Client ID'), 'not-an-id');
  expect(host.querySelector('.ef-sp-steps small')!.textContent).toBe('A Client ID is 32 letters and digits.');
  expect(spotifyConfig.value.clientId).toBeUndefined();
  type(field('Spotify Client ID'), ` ${ID} `);
  expect(steps()).toEqual(['done', 'done', 'current']);
  expect(spotifyConfig.value.clientId).toBe(ID);
  expect(store.get('rlc.spotify')).toMatchObject({ clientId: ID });

  act(() => button('LOG IN WITH SPOTIFY').click());
  await settle();
  const authorize = new URL(opened()[1]!);
  expect(`${authorize.origin}${authorize.pathname}`).toBe('https://accounts.spotify.com/authorize');
  expect(authorize.searchParams.get('client_id')).toBe(ID);
  expect(authorize.searchParams.get('redirect_uri')).toBe(DEFAULT_REDIRECT);
  expect(authorize.searchParams.get('response_type')).toBe('code');
  expect(authorize.searchParams.get('code_challenge_method')).toBe('S256');
  expect(authorize.searchParams.get('code_challenge')).toMatch(/^[\w-]{43}$/);
  const state = authorize.searchParams.get('state')!;

  type(field('Address the browser ended on'), `${DEFAULT_REDIRECT}?code=the-code&state=${state}`);
  await settle();
  const exchange = new URLSearchParams(calls.find((c) => c.url.endsWith('/api/token'))!.body);
  expect(Object.fromEntries(exchange)).toMatchObject({ client_id: ID, grant_type: 'authorization_code', code: 'the-code', redirect_uri: DEFAULT_REDIRECT });
  expect(exchange.get('code_verifier')).toMatch(/^[\w-]{64}$/);
  expect(spotifyConfig.value.refresh).toBe('r1');
  expect(head()).toBe('SPOTIFY  //  CONNECTED');
  expect(host.querySelector('.ef-sp-steps')).toBeNull();
  expect(host.querySelector('.ef-sp-now')!.textContent).toContain('Nothing is playing');
  expect(button('PLAY').disabled).toBe(false);
  expect(button('‹ PREV').disabled).toBe(true);
  expect(new URL(opened()[1]!).searchParams.get('scope')).toContain('playlist-read-private');
});

test('spotify: connected shows the song and its controls; disconnect goes back to the last step', async () => {
  prefs.value = { ...DEFAULT_PREFS, spotify: true };
  spotifyConfig.value = { clientId: ID, refresh: 'r1' };
  act(() => render(<SpotifyDeck />, host));
  await settle();
  act(() => void (spotifyTrack.value = SONG));
  expect(host.querySelector('.ef-sp-now b')!.textContent).toBe('Song');
  expect(host.querySelector('.ef-sp-now small')!.textContent).toBe('Artist · Album');
  act(() => button('PAUSE').click());
  await settle();
  expect(spotifyTrack.value!.playing).toBe(false);
  expect(calls.some((c) => c.method === 'PUT' && c.url === 'https://api.spotify.com/v1/me/player/pause')).toBe(true);
  act(() => button('NEXT ›').click());
  await settle();
  expect(calls.some((c) => c.method === 'POST' && c.url === 'https://api.spotify.com/v1/me/player/next')).toBe(true);
  act(() => button('SONG AS CHAT STATUS').click());
  expect(prefs.value.spotifyStatus).toBe(true);

  act(() => button('DISCONNECT').click());
  await settle();
  expect(spotifyConfig.value.refresh).toBeUndefined();
  expect(head()).toBe('SPOTIFY  //  NOT CONNECTED');
  expect(steps()).toEqual(['done', 'done', 'current']);
  act(() => button('TURN OFF').click());
  expect(prefs.value.spotify).toBe(false);
  expect(head()).toBe('SPOTIFY  //  OFF');
});

test('spotify: what you copy in the browser is picked up when you come back, the Client ID and then the address', async () => {
  let copied = 'something else';
  clipboard(async () => copied);
  prefs.value = { ...DEFAULT_PREFS, spotify: true };
  act(() => render(<SpotifyDeck />, host));
  await settle();
  expect(steps()).toEqual(['current', 'todo', 'todo']);

  copied = ID;
  act(() => void window.dispatchEvent(new Event('focus')));
  await settle();
  expect(spotifyConfig.value.clientId).toBe(ID);
  expect(steps()).toEqual(['done', 'done', 'current']);
  expect(host.querySelector('[role=status]')!.textContent).toBe('Client ID picked up from your clipboard.');

  copied = `${DEFAULT_REDIRECT}?code=stale&state=old`;
  act(() => void window.dispatchEvent(new Event('focus')));
  await settle();
  expect(calls.some((c) => c.url.endsWith('/api/token'))).toBe(false);

  act(() => button('LOG IN WITH SPOTIFY').click());
  await settle();
  const state = new URL(opened()[0]!).searchParams.get('state')!;
  copied = `127.0.0.1:8000/rlc-spotify?code=fresh&state=${state}`;
  act(() => void window.dispatchEvent(new Event('focus')));
  await settle();
  expect(new URLSearchParams(calls.find((c) => c.url.endsWith('/api/token'))!.body).get('code')).toBe('fresh');
  expect(head()).toBe('SPOTIFY  //  CONNECTED');
});

test('spotify: without clipboard access the guide asks for Ctrl+V, and a paste anywhere on the screen is enough', async () => {
  clipboard(async () => {
    throw new Error('denied');
  });
  prefs.value = { ...DEFAULT_PREFS, spotify: true };
  act(() => render(<SpotifyDeck />, host));
  await settle();
  act(() => button('APP CREATED ›').click());
  expect(host.querySelector('.ef-sp-steps li[data-state=current] span')!.textContent).toContain('press Ctrl+V on this screen.');
  const paste = (text: string) => {
    const e = new Event('paste', { bubbles: true });
    Object.defineProperty(e, 'clipboardData', { value: { getData: () => text } });
    act(() => void document.body.dispatchEvent(e));
  };
  paste(ID);
  expect(spotifyConfig.value.clientId).toBe(ID);
  expect(steps()).toEqual(['done', 'done', 'current']);
});

test('spotify: a refused or mismatched address says so and keeps the guide open', async () => {
  prefs.value = { ...DEFAULT_PREFS, spotify: true };
  spotifyConfig.value = { clientId: ID };
  act(() => render(<SpotifyDeck />, host));
  await settle();
  expect(steps()).toEqual(['done', 'done', 'current']);
  act(() => button('LOG IN WITH SPOTIFY').click());
  await settle();
  const state = new URL(opened()[0]!).searchParams.get('state')!;
  type(field('Address the browser ended on'), `${DEFAULT_REDIRECT}?code=x&state=someone-else`);
  await settle();
  expect(host.querySelector('[role=status]')!.textContent).toBe('That address did not work. Press LOG IN WITH SPOTIFY again and copy the new address.');
  expect(calls.some((c) => c.url.endsWith('/api/token'))).toBe(false);

  token = () => Response.json({ error: 'invalid_client' }, { status: 400 });
  type(field('Address the browser ended on'), `${DEFAULT_REDIRECT}?code=x&state=${state}`);
  await settle();
  expect(host.querySelector('[role=alert]')!.textContent).toBe('Spotify refused the connection (invalid_client).');
  expect(head()).toBe('SPOTIFY  //  NOT CONNECTED');
});

test('spotify: the Endfield radio pauses while Spotify plays, and only while the remote is on', () => {
  expect(spotifyOnAir()).toBe(false);
  spotifyTrack.value = SONG;
  expect(spotifyOnAir()).toBe(false);
  prefs.value = { ...DEFAULT_PREFS, spotify: true };
  expect(spotifyOnAir()).toBe(true);
  expect(musicState({ visible: true, focused: true, phase: 'None', framed: spotifyOnAir(), volume: 1 })).toBe('pause');
  spotifyTrack.value = { ...SONG, playing: false };
  expect(spotifyOnAir()).toBe(false);
});

test('spotify: in-client playback is reported as unavailable when the client has no protected-audio module', async () => {
  expect(await protectedAudio({} as Navigator)).toBe(false);
  expect(await protectedAudio({ requestMediaKeySystemAccess: async () => Promise.reject(new Error('NotSupportedError')) } as unknown as Navigator)).toBe(false);
  expect(await protectedAudio({ requestMediaKeySystemAccess: async () => ({}) } as unknown as Navigator)).toBe(true);
});

test('spotify: playlists and search results keep what can be played, with who owns them and their cover', () => {
  expect(picksOf('playlist', PLAYLISTS)).toEqual([
    { kind: 'playlist', name: 'Focus', sub: 'Hins · 42 tracks', uri: 'spotify:playlist:p1', art: 'small' },
    { kind: 'playlist', name: 'Old shape', sub: '3 tracks', uri: 'spotify:playlist:p2', art: null },
  ]);
  expect(picksOf('track', FOUND.tracks)).toEqual([{ kind: 'track', name: 'Blue', sub: 'A, B', uri: 'spotify:track:t1', art: 'cover' }]);
  expect(picksOf('album', undefined)).toEqual([]);
  expect(trackOf({ shuffle_state: true, device: { name: 'PC' }, item: { name: 'x' } })).toMatchObject({ shuffle: true, device: 'PC' });
});

test('spotify: connected lists your playlists and a click plays one from the client; typing searches songs, playlists and albums', async () => {
  prefs.value = { ...DEFAULT_PREFS, spotify: true };
  spotifyConfig.value = { clientId: ID, refresh: 'r1' };
  spotify = (path) => (path.startsWith('/me/playlists') ? Response.json(PLAYLISTS) : path.startsWith('/search') ? Response.json(FOUND) : undefined);
  act(() => render(<SpotifyDeck />, host));
  await settle();
  expect(host.querySelector('.ef-sp-sub')!.textContent).toBe('PLAY FROM HERE  //  YOUR PLAYLISTS');
  expect(rowsOf(host)).toEqual(['Focus | PLAYLIST · Hins · 42 tracks', 'Old shape | PLAYLIST · 3 tracks']);

  act(() => host.querySelector<HTMLButtonElement>('.ef-sp-picks button')!.click());
  await settle();
  const played = calls.find((c) => c.method === 'PUT' && c.url === `${API}/me/player/play`)!;
  expect(JSON.parse(played.body)).toEqual({ context_uri: 'spotify:playlist:p1' });
  expect(host.querySelector('.ef-sp-browse [role=status]')!.textContent).toBe('Playing Focus.');

  type(field('Search Spotify'), 'b');
  await wait(SEARCH_WAIT_MS + 60);
  expect(calls.some((c) => c.url.includes('/search'))).toBe(false);
  type(field('Search Spotify'), ' blue ');
  expect(host.querySelector('.ef-sp-sub')!.textContent).toBe('PLAY FROM HERE  //  SEARCH');
  await wait(SEARCH_WAIT_MS + 60);
  await settle();
  expect(calls.filter((c) => c.url.includes('/search')).map((c) => c.url)).toEqual([`${API}/search?q=blue&type=track,playlist,album&limit=5`]);
  expect(rowsOf(host)).toEqual(['Blue | SONG · A, B', 'Blue mix | PLAYLIST · Spotify', 'Blue LP | ALBUM · A']);
  act(() => host.querySelector<HTMLButtonElement>('.ef-sp-picks button')!.click());
  await settle();
  expect(JSON.parse(calls.filter((c) => c.url === `${API}/me/player/play`).at(-1)!.body)).toEqual({ uris: ['spotify:track:t1'] });
});

test('spotify: with nothing active it plays on the device Spotify has open, and says so when there is none', async () => {
  spotifyConfig.value = { clientId: ID, refresh: 'r1' };
  let devices: unknown[] = [{ id: null, name: 'Ghost' }, { id: 'tv', name: 'TV', is_restricted: true }, { id: 'pc', name: 'My PC', type: 'Computer', is_active: false }];
  spotify = (path, method) => {
    if (path === '/me/player/devices') return Response.json({ devices });
    if (method === 'PUT' && path === '/me/player/play') return new Response(null, { status: 404 });
    if (method === 'PUT' && path === '/me/player/play?device_id=pc') return new Response(null, { status: 204 });
    return undefined;
  };
  expect(await spotifyPlay('spotify:album:a1')).toBe('ok');
  expect(calls.filter((c) => c.method === 'PUT').map((c) => c.url)).toEqual([`${API}/me/player/play`, `${API}/me/player/play?device_id=pc`]);
  devices = [];
  expect(await spotifyPlay()).toBe('no-device');
  spotify = () => Response.json({ error: { status: 403, reason: 'PREMIUM_REQUIRED' } }, { status: 403 });
  expect(await spotifyPlay('spotify:track:t1')).toBe('premium');
  expect(spotifyCanControl.value).toBe(false);
});

test('spotify: shuffle, the device list and the volume work from the card', async () => {
  prefs.value = { ...DEFAULT_PREFS, spotify: true };
  spotifyConfig.value = { clientId: ID, refresh: 'r1' };
  spotify = (path) => (path === '/me/player/devices' ? Response.json({ devices: [{ id: 'pc', name: 'My PC', is_active: true }, { id: 'ph', name: 'Phone' }] }) : path.startsWith('/me/playlists') ? Response.json({ items: [] }) : undefined);
  act(() => render(<SpotifyDeck />, host));
  await settle();
  expect(button('SHUFFLE').disabled).toBe(true);
  expect(host.querySelector('.ef-sp-browse .ef-ops-note')!.textContent).toBe('Your account has no playlists yet: search above.');
  act(() => void (spotifyTrack.value = { ...SONG, shuffle: false, device: 'My PC' }));
  expect(host.querySelector('.ef-sp-on')!.textContent).toBe('ON MY PC');
  act(() => button('SHUFFLE').click());
  await settle();
  expect(spotifyTrack.value!.shuffle).toBe(true);
  expect(calls.some((c) => c.method === 'PUT' && c.url === `${API}/me/player/shuffle?state=true`)).toBe(true);

  act(() => button('DEVICES').click());
  await settle();
  expect([...host.querySelectorAll<HTMLButtonElement>('.ef-sp-devices button')].map((b) => `${b.textContent}${b.getAttribute('aria-pressed') === 'true' ? '*' : ''}`)).toEqual(['MY PC*', 'PHONE']);
  act(() => button('PHONE').click());
  await settle();
  expect(JSON.parse(calls.find((c) => c.method === 'PUT' && c.url === `${API}/me/player`)!.body)).toEqual({ device_ids: ['ph'], play: true });
  expect(host.querySelector('.ef-sp-devices')).toBeNull();

  const volume = host.querySelector<HTMLInputElement>('input[data-key="spotify-volume"]')!;
  expect(volume.value).toBe('50');
  act(() => {
    volume.value = '20';
    volume.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await settle();
  expect(spotifyTrack.value!.volume).toBe(20);
  expect(calls.some((c) => c.url === `${API}/me/player/volume?volume_percent=20`)).toBe(true);
});

test('lobby music: the panel shows what Spotify plays with its controls, only when Spotify is connected', async () => {
  const panel = () => host.querySelector<HTMLElement>('.ef-mu-panel')!;
  act(() => render(<MusicTool doc={{ data: { musicVolume: 60, masterVolume: 50 } }} />, host));
  expect(panel().querySelector('.ef-mu-spotify .ef-wp-head')!.textContent).toBe('SPOTIFY  //  NOT CONNECTED');
  expect(panel().querySelector('.ef-sp-now')).toBeNull();
  expect(host.querySelector('.ef-tool small')!.textContent).toBe('30%');

  act(() => {
    prefs.value = { ...DEFAULT_PREFS, spotify: true };
    spotifyConfig.value = { clientId: ID, refresh: 'r1' };
  });
  expect(panel().querySelector('.ef-mu-spotify .ef-wp-head')!.textContent).toBe('SPOTIFY  //  IDLE');
  expect(panel().querySelector('.ef-mu-out')!.textContent).toBe('OUTPUT 30%');
  act(() => void (spotifyTrack.value = SONG));
  expect(panel().querySelector('.ef-mu-spotify .ef-wp-head')!.textContent).toBe('SPOTIFY  //  PLAYING');
  expect(panel().querySelector('.ef-sp-song b')!.textContent).toBe('Song');
  expect(panel().querySelector('.ef-mu-out')!.textContent).toBe('PAUSED FOR SPOTIFY');
  expect(host.querySelector('.ef-tool small')!.textContent).toBe('SPOTIFY');
  act(() => panel().querySelector<HTMLButtonElement>('button[aria-label="Pause Spotify"]')!.click());
  await settle();
  expect(calls.some((c) => c.method === 'PUT' && c.url === `${API}/me/player/pause`)).toBe(true);
  expect(panel().querySelector('.ef-mu-spotify .ef-wp-head')!.textContent).toBe('SPOTIFY  //  PAUSED');
  expect(host.querySelector('.ef-tool small')!.textContent).toBe('30%');
});

test('lobby music: with the panel open you can pick a playlist or search a song and play it without leaving the lobby', async () => {
  prefs.value = { ...DEFAULT_PREFS, spotify: true };
  spotifyConfig.value = { clientId: ID, refresh: 'r1' };
  spotify = (path) => (path.startsWith('/me/playlists') ? Response.json(PLAYLISTS) : path.startsWith('/search') ? Response.json(FOUND) : undefined);
  act(() => render(<MusicTool doc={{ data: {} }} />, host));
  await settle();
  const panel = host.querySelector<HTMLElement>('.ef-mu-panel')!;
  expect(panel.querySelector('.ef-sp-browse')).toBeNull();
  expect(calls.some((c) => c.url.includes('/me/playlists'))).toBe(false);

  act(() => host.querySelector<HTMLButtonElement>('.ef-mu-open')!.click());
  await settle();
  expect(rowsOf(panel)).toEqual(['Focus | PLAYLIST · Hins · 42 tracks', 'Old shape | PLAYLIST · 3 tracks']);
  act(() => panel.querySelectorAll<HTMLButtonElement>('.ef-sp-picks button')[1]!.click());
  await settle();
  expect(JSON.parse(calls.find((c) => c.url === `${API}/me/player/play`)!.body)).toEqual({ context_uri: 'spotify:playlist:p2' });

  type(panel.querySelector<HTMLInputElement>('input[aria-label="Search Spotify"]')!, 'blue');
  await wait(SEARCH_WAIT_MS + 60);
  await settle();
  expect(rowsOf(panel)).toEqual(['Blue | SONG · A, B', 'Blue mix | PLAYLIST · Spotify', 'Blue LP | ALBUM · A']);
  act(() => panel.querySelector<HTMLButtonElement>('.ef-sp-picks button')!.click());
  await settle();
  expect(JSON.parse(calls.filter((c) => c.url === `${API}/me/player/play`).at(-1)!.body)).toEqual({ uris: ['spotify:track:t1'] });
  expect(panel.hidden).toBe(false);

  act(() => void (spotifyCanControl.value = false));
  expect(panel.querySelector('.ef-sp-browse')).toBeNull();
});

test('lobby music: without Spotify the panel has a CONNECT SPOTIFY button that turns it on and opens the Radio guide', () => {
  opsRequest.value = null;
  act(() => render(<MusicTool doc={{ data: {} }} />, host));
  act(() => host.querySelector<HTMLButtonElement>('.ef-mu-open')!.click());
  const panel = host.querySelector<HTMLElement>('.ef-mu-panel')!;
  expect(panel.hidden).toBe(false);
  act(() => button('CONNECT SPOTIFY ›').click());
  expect(prefs.value.spotify).toBe(true);
  expect(opsRequest.value).toBe('radio');
  expect(panel.hidden).toBe(true);
  expect(panel.querySelector('.ef-mu-connect')).not.toBeNull();
  act(() => void (spotifyConfig.value = { clientId: ID, refresh: 'r1' }));
  expect(panel.querySelector('.ef-mu-connect')).toBeNull();
  opsRequest.value = null;
});