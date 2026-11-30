import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, test, vi } from 'vitest';
import type { Lcu } from '../lcu';
import { fakeLcu } from '../test/fixtures';
import { background, DEFAULT_BG, sanitizeBg } from '../theme/background';
import { useBackground, type CustomBg } from './useBackground';

afterEach(() => {
  background.value = DEFAULT_BG;
});

function Probe({ lcu, out }: { lcu: Lcu; out: (r: CustomBg | null) => void }) {
  out(useBackground(lcu, 'home'));
  return null;
}

function withSplash(): Lcu {
  const lcu = fakeLcu();
  return { ...lcu, game: { ...lcu.game, splash: async (id?: number) => `https://splash/${id}.jpg` } };
}

test('a skin splash background loads that splash', async () => {
  background.value = { ...DEFAULT_BG, global: { kind: 'splash', skinId: 103001 } };
  let last: CustomBg | null = null;
  const root = document.createElement('div');
  await act(async () => render(<Probe lcu={withSplash()} out={(r) => (last = r)} />, root));
  await vi.waitFor(() => expect(last).toEqual({ src: 'https://splash/103001.jpg', video: false }));
  render(null, root);
});

test('a background saved from the old wallpaper helper is dropped and the theme background shows', async () => {
  background.value = sanitizeBg({ global: { kind: 'local', id: 'e0123456789abcdef', mime: 'video/mp4' } });
  expect(background.value.global).toEqual({ kind: 'none' });
  const seen: Array<CustomBg | null> = [];
  const root = document.createElement('div');
  await act(async () => render(<Probe lcu={withSplash()} out={(r) => seen.push(r)} />, root));
  await act(async () => void (await new Promise((r) => setTimeout(r, 20))));
  expect(seen.every((r) => r === null)).toBe(true);
  render(null, root);
});
