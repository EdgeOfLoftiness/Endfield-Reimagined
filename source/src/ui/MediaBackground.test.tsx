import { render } from 'preact';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { isVideo, MediaBackground } from './MediaBackground';

let host: HTMLElement;
let play: ReturnType<typeof vi.fn>;
let pause: ReturnType<typeof vi.fn>;

beforeEach(() => {
  host = document.body.appendChild(document.createElement('div'));
  play = vi.fn().mockResolvedValue(undefined);
  pause = vi.fn();
  HTMLMediaElement.prototype.play = play as unknown as HTMLMediaElement['play'];
  HTMLMediaElement.prototype.pause = pause as unknown as HTMLMediaElement['pause'];
});

afterEach(() => {
  render(null, host);
  host.remove();
});

const flush = () => new Promise((r) => setTimeout(r, 0));

test('isVideo recognizes webm and mp4, with or without a query', () => {
  expect(isVideo('/fe/x/a.WEBM')).toBe(true);
  expect(isVideo('https://x/a.mp4?v=1')).toBe(true);
  expect(isVideo('/fe/x/a.jpg')).toBe(false);
  expect(isVideo('/fe/x/webm.png')).toBe(false);
});

test('without media it shows only the background color', () => {
  render(<MediaBackground src={null} playing />, host);
  expect(host.querySelector('img, video')).toBeNull();
  expect(host.querySelector('.rlc-bg')).not.toBeNull();
});

test('an image becomes an img with no alt text', () => {
  render(<MediaBackground src="/fe/x/a.jpg" playing />, host);
  const img = host.querySelector('img')!;
  expect(img.getAttribute('src')).toBe('/fe/x/a.jpg');
  expect(img.getAttribute('alt')).toBe('');
});

test('video is muted and looped, plays when playing and pauses when not', async () => {
  render(<MediaBackground src="/fe/x/a.webm" playing />, host);
  await flush();
  const video = host.querySelector('video')!;
  expect(video.muted).toBe(true);
  expect(video.loop).toBe(true);
  await vi.waitFor(() => expect(play).toHaveBeenCalled());
  render(<MediaBackground src="/fe/x/a.webm" playing={false} />, host);
  await flush();
  await vi.waitFor(() => expect(pause).toHaveBeenCalled());
});

test('a load failure falls back to the background color, and new media tries again', async () => {
  render(<MediaBackground src="/fe/x/broken.jpg" playing />, host);
  host.querySelector('img')!.dispatchEvent(new Event('error'));
  await flush();
  expect(host.querySelector('img')).toBeNull();
  render(<MediaBackground src="/fe/x/another.jpg" playing />, host);
  await flush();
  expect(host.querySelector('img')!.getAttribute('src')).toBe('/fe/x/another.jpg');
});

test('framing: a screen-like ratio covers; a square or dual-monitor one fits whole', async () => {
  const { fitFor } = await import('./MediaBackground');
  expect(fitFor(1920, 1080, 1280, 720)).toBe('cover');
  expect(fitFor(2560, 1440, 1600, 900)).toBe('cover');
  expect(fitFor(900, 900, 1280, 720)).toBe('contain');
  expect(fitFor(3840, 1080, 1280, 720)).toBe('contain');
  expect(fitFor(0, 0, 1280, 720)).toBe('cover');
});

test('a video that does not decode falls back to the background color, with no retry', async () => {
  render(<MediaBackground src="http://h/bg.mp4" video playing />, host);
  const video = host.querySelector('video')!;
  Object.defineProperty(video, 'error', { configurable: true, value: { code: 4, message: 'DECODER_ERROR_NOT_SUPPORTED: video decoder initialization failed' } });
  video.dispatchEvent(new Event('error'));
  await flush();
  expect(host.querySelector('img, video')).toBeNull();
  expect(host.querySelector('div.rlc-bg')).not.toBeNull();
});
