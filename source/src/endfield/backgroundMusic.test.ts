import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { FakeContext, type FakeSource } from '../test/fakeAudio';
import { BACKGROUND_SHARE, DECODE_RATE, DEFAULT_TRACK, FADE_IN_S, FADE_OUT_S, LOOP_END_S, LOOP_START_S, LoopMusic, musicLevel, musicState } from './backgroundMusic';

const X = { ...DEFAULT_TRACK, file: '/x.ogg' };
const same = (f: string) => f;

const settle = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

beforeEach(() => {
  FakeContext.made = [];
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
});
afterEach(() => vi.useRealTimers());

test('the music plays on every screen and only stops for ready check, champ select or a framed tab; in game, disabled or with the client music off it is released', () => {
  const base = { visible: true, focused: true, phase: 'None', framed: false, volume: 0.4 };
  expect(musicState(base)).toBe('play');
  expect(musicState({ ...base, phase: 'Lobby' })).toBe('play');
  expect(musicState({ ...base, phase: 'EndOfGame' })).toBe('play');
  expect(musicState({ ...base, focused: false })).toBe('play');
  expect(musicState({ ...base, phase: 'ReadyCheck' })).toBe('pause');
  expect(musicState({ ...base, phase: 'ChampSelect' })).toBe('pause');
  expect(musicState({ ...base, framed: true })).toBe('pause');
  expect(musicState({ ...base, phase: 'InProgress' })).toBe('release');
  expect(musicState({ ...base, phase: 'GameStart' })).toBe('release');
  expect(musicState({ ...base, volume: 0 })).toBe('release');
  expect(musicState({ ...base, visible: false })).toBe('release');
});

test('with the client in the background the music drops 80%, to a fifth of the client volume', () => {
  expect(BACKGROUND_SHARE).toBe(0.2);
  expect(musicLevel({ focused: true, volume: 0.5 })).toBe(0.5);
  expect(musicLevel({ focused: false, volume: 0.5 })).toBeCloseTo(0.1);
});

test('going to the background fades down quickly and keeps playing; coming back fades up', async () => {
  const music = new LoopMusic(() => new FakeContext() as unknown as AudioContext, vi.fn(async () => new ArrayBuffer(8)), X, same);
  music.set('play', 0.5);
  await settle();
  await settle();
  const ctx = FakeContext.made[0]!;
  music.set('play', 0.1);
  await settle();
  expect(ctx.gain.gain.ramps.at(-1)).toEqual([0.1, 10 + FADE_OUT_S]);
  vi.advanceTimersByTime(5000);
  expect(ctx.suspend).not.toHaveBeenCalled();
  music.set('play', 0.5);
  await settle();
  expect(ctx.gain.gain.ramps.at(-1)).toEqual([0.5, 10 + FADE_IN_S]);
});

test('the loop is sample exact: the intro plays once, then 0:30.743 to 3:24.728 repeats; it fades in at the client volume', async () => {
  const fetchData = vi.fn(async () => new ArrayBuffer(8));
  vi.stubGlobal('AudioContext', FakeContext);
  const music = new LoopMusic(undefined, fetchData, X, same);
  music.set('play', 0.4);
  await settle();
  await settle();
  vi.unstubAllGlobals();
  const ctx = FakeContext.made[0]!;
  expect(ctx.options).toEqual({ sampleRate: DECODE_RATE });
  expect(fetchData).toHaveBeenCalledWith('/x.ogg');
  const source = ctx.sources[0]!;
  expect([source.loop, source.loopStart, source.loopEnd]).toEqual([true, LOOP_START_S, LOOP_END_S]);
  expect(LOOP_START_S).toBeCloseTo(30.743, 3);
  expect(LOOP_END_S).toBeCloseTo(204.728, 3);
  expect(source.start).toHaveBeenCalledWith();
  expect(ctx.gain.gain.ramps.at(-1)).toEqual([0.4, 10 + FADE_IN_S]);
  music.set('play', 0.2);
  await settle();
  expect(ctx.gain.gain.ramps.at(-1)![0]).toBe(0.2);
  expect(ctx.sources).toHaveLength(1);
});

test('pausing fades out and suspends the context (keeping its place); playing again resumes it without reloading', async () => {
  const fetchData = vi.fn(async () => new ArrayBuffer(8));
  const music = new LoopMusic(() => new FakeContext() as unknown as AudioContext, fetchData, X, same);
  music.set('play', 0.5);
  await settle();
  await settle();
  const ctx = FakeContext.made[0]!;
  music.set('pause', 0.5);
  await settle();
  expect(ctx.gain.gain.ramps.at(-1)).toEqual([0, 10 + FADE_OUT_S]);
  vi.advanceTimersByTime(FADE_OUT_S * 1000 + 100);
  expect(ctx.suspend).toHaveBeenCalled();
  music.set('play', 0.5);
  await settle();
  expect(ctx.resume).toHaveBeenCalled();
  expect(FakeContext.made).toHaveLength(1);
  expect(fetchData).toHaveBeenCalledTimes(1);
  expect(ctx.sources).toHaveLength(1);
});

test('releasing (a game starts) fades out, stops and closes the context so the decoded audio is freed; it reloads afterwards', async () => {
  const fetchData = vi.fn(async () => new ArrayBuffer(8));
  const music = new LoopMusic(() => new FakeContext() as unknown as AudioContext, fetchData, X, same);
  music.set('play', 0.5);
  await settle();
  await settle();
  const first = FakeContext.made[0]!;
  music.set('release', 0.5);
  vi.advanceTimersByTime(FADE_OUT_S * 1000 + 100);
  expect(first.sources[0]!.stop).toHaveBeenCalled();
  expect(first.close).toHaveBeenCalled();
  expect(music.loaded).toBe(false);
  music.set('play', 0.5);
  await settle();
  await settle();
  expect(FakeContext.made).toHaveLength(2);
  expect(fetchData).toHaveBeenCalledTimes(2);
});

test('a release while the file is still loading never starts it; without Web Audio nothing happens', async () => {
  let resolve!: (b: ArrayBuffer) => void;
  const music = new LoopMusic(() => new FakeContext() as unknown as AudioContext, () => new Promise((r) => (resolve = r)), X, same);
  music.set('play', 0.5);
  music.set('release', 0.5);
  resolve(new ArrayBuffer(8));
  await settle();
  await settle();
  expect(FakeContext.made[0]!.sources).toHaveLength(0);
  const none = new LoopMusic(() => null, vi.fn(), X, same);
  none.set('play', 0.5);
  await settle();
  expect(none.loaded).toBe(false);
});

test('switching tracks fades the old one out, stops it when the fade ends, then starts the new file and fades it in', async () => {
  const fetchData = vi.fn(async () => new ArrayBuffer(8));
  const music = new LoopMusic(() => new FakeContext() as unknown as AudioContext, fetchData, X, same);
  music.set('play', 0.5);
  await settle();
  await settle();
  const ctx = FakeContext.made[0]!;
  const first = ctx.sources[0]!;
  expect([first.loop, first.loopStart]).toEqual([true, LOOP_START_S]);
  music.setTrack({ id: 'next', file: '/next.webm', loop: null }, false);
  expect(first.stop).toHaveBeenCalledWith(10 + FADE_OUT_S);
  expect(ctx.gain.gain.ramps.at(-1)).toEqual([0, 10 + FADE_OUT_S]);
  await settle();
  await settle();
  expect(fetchData).toHaveBeenLastCalledWith('/next.webm');
  const second = ctx.sources[1]!;
  expect(second.loop).toBe(false);
  expect(second.start).toHaveBeenCalledWith(10 + FADE_OUT_S);
  expect(ctx.gain.gain.ramps.at(-1)).toEqual([0.5, 10 + FADE_OUT_S + FADE_IN_S]);
  expect(music.trackId).toBe('next');
  expect(FakeContext.made).toHaveLength(1);
});

test('the same track only changes looping; a track that ends on its own asks for the next one, a stopped one does not', async () => {
  const music = new LoopMusic(() => new FakeContext() as unknown as AudioContext, vi.fn(async () => new ArrayBuffer(8)), { id: 'a', file: '/a.webm', loop: null }, same);
  const onEnded = vi.fn();
  music.onEnded = onEnded;
  music.set('play', 0.5);
  await settle();
  await settle();
  const ctx = FakeContext.made[0]!;
  const source = ctx.sources[0]! as FakeSource & { onended?: () => void };
  expect([source.loop, source.loopStart, source.loopEnd]).toEqual([true, 0, 210]);
  music.setTrack({ id: 'a', file: '/a.webm', loop: null }, false);
  expect(source.loop).toBe(false);
  expect(ctx.sources).toHaveLength(1);
  expect(music.position()).toEqual({ at: 0, duration: 210 });
  ctx.currentTime = 75;
  expect(music.position()).toEqual({ at: 65, duration: 210 });
  source.onended!();
  expect(onEnded).toHaveBeenCalledTimes(1);
  expect(music.loaded).toBe(false);
  music.setTrack({ id: 'b', file: '/b.webm', loop: null }, false);
  await settle();
  await settle();
  const b = ctx.sources[1]! as FakeSource & { onended?: () => void };
  music.set('release', 0);
  b.onended!();
  expect(onEnded).toHaveBeenCalledTimes(1);
});
