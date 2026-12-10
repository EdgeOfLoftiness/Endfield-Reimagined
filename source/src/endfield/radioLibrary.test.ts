import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { DEFAULT_PREFS, prefs } from '../shell/prefs';
import { setAssetBase } from './assets';
import { memoryVault, type Vault } from './musicVault';
import { currentTrack, nextTrackId, playlist, playTrack, radioNow, trackById, TRACKS, USER_ALBUM, userTracks } from './radio';
import {
  addFiles,
  isAudio,
  libraryDurable,
  libraryPending,
  libraryReady,
  loadLibrary,
  MAX_TRACK_BYTES,
  MAX_TRACK_SECONDS,
  MAX_USER_TRACKS,
  nameOf,
  PROBE_MS,
  probeSeconds,
  removeTrack,
  resetLibrary,
  trackData,
  trackUrl,
} from './radioLibrary';

let vault: Vault;
let clock: number;
const open = () => Promise.resolve(vault);
const deps = (seconds: number | null = 200) => ({ open, probe: async () => seconds, now: () => ++clock, random: () => 0.5 });
const mp3 = (name: string, body = 'abc') => new File([body], name, { type: 'audio/mpeg' });

beforeEach(() => {
  vault = memoryVault();
  clock = 1000;
  prefs.value = DEFAULT_PREFS;
  radioNow.value = null;
  resetLibrary();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  setAssetBase('');
  prefs.value = DEFAULT_PREFS;
  resetLibrary();
});

test('names: "Artist - Title.ext" splits; underscores become spaces; an empty name is Untitled', () => {
  expect(nameOf('Lupa - Running For Your Life.mp3')).toEqual({ title: 'Running For Your Life', artists: 'Lupa' });
  expect(nameOf('my_song.final.flac')).toEqual({ title: 'my song.final', artists: '' });
  expect(nameOf('.mp3')).toEqual({ title: 'Untitled', artists: '' });
  expect(nameOf(`${'x'.repeat(200)}.ogg`).title).toHaveLength(80);
});

test('audio files are known by type or by extension', () => {
  expect(isAudio({ name: 'a.bin', type: 'audio/ogg' })).toBe(true);
  expect(isAudio({ name: 'A.MP3', type: '' })).toBe(true);
  expect(isAudio({ name: 'clip.webm', type: 'video/webm' })).toBe(true);
  expect(isAudio({ name: 'notes.txt', type: 'text/plain' })).toBe(false);
  expect(isAudio({ name: 'mp3', type: '' })).toBe(false);
});

test('adding: a good file is stored and joins the list after the built-in tracks', async () => {
  const r = await addFiles([mp3('Lupa - Running.mp3')], deps(201.4));
  expect(r).toEqual({ added: 1, refused: [] });
  const list = playlist();
  expect(list).toHaveLength(TRACKS.length + 1);
  const mine = list.at(-1)!;
  expect(mine).toMatchObject({ title: 'Running', artists: 'Lupa', album: USER_ALBUM, seconds: 201, user: true, loop: null });
  expect(mine.id).toMatch(/^user-[a-z0-9]+-[a-z0-9]{6}$/);
  expect(mine.file).toBe(`vault:${mine.id}`);
  expect(await vault.list()).toEqual([{ id: mine.id, title: 'Running', artists: 'Lupa', seconds: 201, added: expect.any(Number) }]);
  expect(await (await vault.get(mine.id))!.text()).toBe('abc');
  expect(libraryDurable.value).toBe(false);
});

test('adding: wrong type, too large, too long, unplayable and failed saves are refused one by one, with the reason', async () => {
  const big = mp3('big.mp3');
  Object.defineProperty(big, 'size', { value: MAX_TRACK_BYTES + 1 });
  const probe = vi.fn(async (b: Blob) => ((b as File).name === 'long.mp3' ? MAX_TRACK_SECONDS + 1 : (b as File).name === 'broken.mp3' ? null : 0));
  vault.put = vi.fn(vault.put).mockRejectedValueOnce(new Error('quota'));
  const r = await addFiles([new File(['x'], 'notes.txt', { type: 'text/plain' }), big, mp3('long.mp3'), mp3('broken.mp3'), mp3('first.mp3'), mp3('second.mp3')], { ...deps(), probe });
  expect(r.refused).toEqual([
    { name: 'notes.txt', why: 'type' },
    { name: 'big.mp3', why: 'size' },
    { name: 'long.mp3', why: 'length' },
    { name: 'broken.mp3', why: 'unreadable' },
    { name: 'first.mp3', why: 'save', detail: 'quota' },
  ]);
  expect(r.added).toBe(1);
  expect(userTracks.value.map((t) => [t.title, t.seconds])).toEqual([['second', 0]]);
  expect(probe).toHaveBeenCalledTimes(4);
});

test('adding: the list of your own tracks has a cap, and ids never repeat in one batch', async () => {
  const many = Array.from({ length: MAX_USER_TRACKS + 2 }, (_, i) => mp3(`t${i}.mp3`));
  let n = 0;
  const r = await addFiles(many, { ...deps(), now: () => 7, random: () => Math.floor(n++ / 2) / 100 });
  expect(r.added).toBe(MAX_USER_TRACKS);
  expect(r.refused).toEqual([
    { name: `t${MAX_USER_TRACKS}.mp3`, why: 'full' },
    { name: `t${MAX_USER_TRACKS + 1}.mp3`, why: 'full' },
  ]);
  expect(new Set(userTracks.value.map((t) => t.id)).size).toBe(MAX_USER_TRACKS);
});

test('a vault that cannot be opened refuses every file instead of throwing', async () => {
  const r = await addFiles([mp3('a.mp3'), mp3('b.mp3')], { ...deps(), open: () => Promise.reject(new Error('no')) });
  expect(r).toEqual({ added: 0, refused: [{ name: 'a.mp3', why: 'save', detail: 'no' }, { name: 'b.mp3', why: 'save', detail: 'no' }] });
});

test('loading: stored tracks come back in the order they were added; a broken vault still ends the wait', async () => {
  await vault.put({ id: 'user-b', title: 'Second', artists: '', seconds: 10, added: 20 }, new Blob(['b']));
  await vault.put({ id: 'user-a', title: 'First', artists: 'Me', seconds: 0, added: 10 }, new Blob(['a']));
  expect(libraryReady.value).toBe(false);
  await loadLibrary(open);
  expect(libraryReady.value).toBe(true);
  expect(userTracks.value.map((t) => [t.id, t.title, t.artists])).toEqual([
    ['user-a', 'First', 'Me'],
    ['user-b', 'Second', 'Local file'],
  ]);
  resetLibrary();
  await loadLibrary(() => Promise.reject(new Error('no')));
  expect(libraryReady.value).toBe(true);
  expect(userTracks.value).toEqual([]);
});

test('the playlist, shuffle and saved track include your own tracks', async () => {
  await addFiles([mp3('one.mp3'), mp3('two.mp3')], deps());
  const [one, two] = userTracks.value.map((t) => t.id) as [string, string];
  expect(nextTrackId('playlist', 'like-starlight')).toBe(one);
  expect(nextTrackId('playlist', two)).toBe('planters-trace');
  expect(nextTrackId('playlist', 'planters-trace', -1)).toBe(two);
  expect(nextTrackId('shuffle', 'planters-trace', 1, () => 0.999)).toBe(two);
  playTrack(one);
  expect(currentTrack().title).toBe('one');
  expect(prefs.value.radioTrack).toBe(one);
});

test('removing: the file leaves the vault; if it was playing the next one takes over; an unknown id does nothing', async () => {
  await addFiles([mp3('one.mp3'), mp3('two.mp3')], deps());
  const [one, two] = userTracks.value.map((t) => t.id) as [string, string];
  playTrack(two);
  await removeTrack(two, open);
  expect(currentTrack().id).toBe('planters-trace');
  expect(userTracks.value.map((t) => t.id)).toEqual([one]);
  expect(await vault.get(two)).toBeNull();
  expect((await vault.list()).map((t) => t.id)).toEqual([one]);
  playTrack('acid-fog');
  prefs.value = { ...prefs.value, radioOff: [one, 'heart-crumbles'] };
  await removeTrack(one, open);
  expect(prefs.value.radioOff).toEqual(['heart-crumbles']);
  expect(currentTrack().id).toBe('acid-fog');
  expect(trackById(one).id).toBe('planters-trace');
  const remove = vi.spyOn(vault, 'remove');
  await removeTrack('user-nope', open);
  expect(remove).not.toHaveBeenCalled();
});

test('audio data: built-in tracks are fetched from the plugin, your own are read from the vault', async () => {
  setAssetBase('https://plugins/x/');
  expect(trackUrl('audio/radio/acid-fog.webm')).toBe('https://plugins/x/endfield/audio/radio/acid-fog.webm');
  expect(trackUrl('vault:user-a')).toBe('vault:user-a');
  const fetched = vi.fn(async () => new Response(new Uint8Array([1, 2, 3])));
  vi.stubGlobal('fetch', fetched);
  expect(new Uint8Array(await trackData('https://plugins/x/endfield/audio/radio/acid-fog.webm', open))).toEqual(new Uint8Array([1, 2, 3]));
  await vault.put({ id: 'user-a', title: 'a', artists: '', seconds: 1, added: 1 }, new Blob([new Uint8Array([9, 8])]));
  expect(new Uint8Array(await trackData('vault:user-a', open))).toEqual(new Uint8Array([9, 8]));
  expect(fetched).toHaveBeenCalledTimes(1);
  await expect(trackData('vault:user-gone', open)).rejects.toThrow('not in the vault');
});

test('the music waits for the library only when the saved track is one of yours', async () => {
  expect(libraryPending()).toBe(false);
  prefs.value = { ...DEFAULT_PREFS, radioTrack: 'user-abc' };
  expect(libraryPending()).toBe(true);
  await loadLibrary(open);
  expect(libraryPending()).toBe(false);
  expect(currentTrack().id).toBe('planters-trace');
});

test('length probe: reads the duration from the file, 0 when it has none, null when it cannot be played or never answers', async () => {
  class FakeAudio {
    static next: 'ok' | 'endless' | 'error' | 'silent' = 'ok';
    preload = '';
    duration = 187.6;
    onloadedmetadata: (() => void) | null = null;
    onerror: (() => void) | null = null;
    removeAttribute(): void {}
    set src(_: string) {
      const kind = FakeAudio.next;
      if (kind === 'endless') this.duration = Infinity;
      queueMicrotask(() => (kind === 'error' ? this.onerror?.() : kind === 'silent' ? undefined : this.onloadedmetadata?.()));
    }
  }
  const urls = URL as unknown as Record<string, unknown>;
  const kept = { make: urls.createObjectURL, drop: urls.revokeObjectURL };
  const revoked = vi.fn();
  vi.stubGlobal('Audio', FakeAudio);
  urls.createObjectURL = undefined;
  expect(await probeSeconds(new Blob(['x']))).toBeNull();
  urls.createObjectURL = () => 'blob:x';
  urls.revokeObjectURL = revoked;
  expect(await probeSeconds(new Blob(['x']))).toBe(187.6);
  FakeAudio.next = 'endless';
  expect(await probeSeconds(new Blob(['x']))).toBe(0);
  FakeAudio.next = 'error';
  expect(await probeSeconds(new Blob(['x']))).toBeNull();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  FakeAudio.next = 'silent';
  const slow = probeSeconds(new Blob(['x']));
  vi.advanceTimersByTime(PROBE_MS);
  expect(await slow).toBeNull();
  expect(revoked).toHaveBeenCalledTimes(4);
  urls.createObjectURL = kept.make;
  urls.revokeObjectURL = kept.drop;
});
