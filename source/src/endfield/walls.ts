import { useEffect, useState } from 'preact/hooks';
import { getJson } from '../screens/profile/data';
import { wallsBase } from './assets';

export interface Wall {
  file: string;
  artist: string;
}

export const THEME_LOBBY_WALL = 'endfield-16.jpg';

let list: Promise<Wall[]> | null = null;

export const wallList = (): Promise<Wall[]> =>
  (list ??= getJson<unknown>(`${wallsBase()}lista.json`).then((l) => (Array.isArray(l) ? (l as Wall[]) : [])));

export const wallUrl = (file: string): string => `${wallsBase()}${file}`;
export const wallThumb = (file: string): string => `${wallsBase()}thumbs/${file}`;

export function resetWalls(): void {
  list = null;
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
