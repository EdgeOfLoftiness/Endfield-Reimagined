import { useEffect, useMemo, useState } from 'preact/hooks';
import { getJson } from '../screens/profile/data';
import { wallsBase } from './assets';

export interface Wall {
  file: string;
  artist: string;
  luma?: number;
}

export const THEME_LOBBY_WALL = 'endfield-16.jpg';

let list: Promise<Wall[]> | null = null;
let lastPick = '';

export const wallList = (): Promise<Wall[]> =>
  (list ??= getJson<unknown>(`${wallsBase()}lista.json`).then((l) => (Array.isArray(l) ? (l as Wall[]) : [])));

export const wallUrl = (file: string): string => `${wallsBase()}${file}`;
export const wallThumb = (file: string): string => `${wallsBase()}thumbs/${file}`;

export function resetWalls(): void {
  list = null;
  lastPick = '';
}

export function useWalls(): Wall[] {
  const [walls, setWalls] = useState<Wall[]>([]);
  useEffect(() => {
    let live = true;
    void wallList().then((l) => live && setWalls(l));
    return () => void (live = false);
  }, []);
  return walls;
}

export function pickWall(walls: Wall[], random: () => number = Math.random): Wall | null {
  const pool = walls.length > 1 ? walls.filter((w) => w.file !== lastPick) : walls;
  const wall = pool[Math.floor(random() * pool.length)] ?? null;
  if (wall) lastPick = wall.file;
  return wall;
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const round = (x: number) => Math.round(x * 100) / 100;

export const BACKDROP = { target: 0.15, minDim: 0.16, maxDim: 0.55, blur: 10, extraBlur: 8 };

export function backdropTone(luma = 0.6): { dim: number; blur: number } {
  const bright = clamp((luma - 0.35) / 0.45, 0, 1);
  return {
    dim: round(clamp(BACKDROP.target / Math.max(luma, 0.01), BACKDROP.minDim, BACKDROP.maxDim)),
    blur: round(BACKDROP.blur + BACKDROP.extraBlur * bright),
  };
}

export function useRandomWall(): Wall | null {
  const walls = useWalls();
  return useMemo(() => pickWall(walls), [walls]);
}
