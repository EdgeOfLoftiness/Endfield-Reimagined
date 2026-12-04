import { readFileSync, existsSync } from 'node:fs';
import { afterEach, expect, test } from 'vitest';
import { backdropTone, pickWall, resetWalls, type Wall } from './walls';

const DIR = 'public/themes/endfield-nocturno/walls/';
const walls = JSON.parse(readFileSync(`${DIR}lista.json`, 'utf8')) as Wall[];

afterEach(() => resetWalls());

test('the rune backdrop never repeats the wallpaper it just showed, unless there is only one', () => {
  const list: Wall[] = [{ file: 'a.jpg', artist: 'A' }, { file: 'b.jpg', artist: 'B' }, { file: 'c.jpg', artist: 'C' }];
  const seen = Array.from({ length: 30 }, (_, i) => pickWall(list, () => (i * 0.37) % 1)!.file);
  expect(seen.every((f, i) => i === 0 || f !== seen[i - 1])).toBe(true);
  expect(pickWall([list[0]!])!.file).toBe('a.jpg');
  expect(pickWall([list[0]!])!.file).toBe('a.jpg');
  expect(pickWall([])).toBeNull();
});

test('brighter wallpapers are dimmed and blurred more, so none stands out behind the runes', () => {
  const dark = backdropTone(0.25);
  const bright = backdropTone(0.8);
  expect(bright.dim).toBeLessThan(dark.dim);
  expect(bright.blur).toBeGreaterThan(dark.blur);
  expect(backdropTone()).toEqual(backdropTone(0.6));
});

test('every wallpaper has its file, its artist and a measured brightness, and ends up equally dim', () => {
  expect(walls.length).toBeGreaterThan(10);
  for (const w of walls) {
    expect(existsSync(`${DIR}${w.file}`), w.file).toBe(true);
    expect(w.artist.trim(), w.file).not.toBe('');
    expect(w.luma, w.file).toBeGreaterThan(0);
    expect(w.luma, w.file).toBeLessThanOrEqual(1);
    expect(w.luma! * backdropTone(w.luma).dim, w.file).toBeLessThanOrEqual(0.16);
  }
});
