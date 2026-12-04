import { useEffect } from 'preact/hooks';
import { getJson } from '../../screens/profile/data';
import type { RankedStats } from '../profile/Ranked';
import { recordLp } from './deckData';

export const LP_SETTLE_MS = 8000;
const AFTER_GAME = new Set(['EndOfGame', 'None', 'Lobby']);

export function useLpWatch(phase: string): void {
  useEffect(() => {
    if (!AFTER_GAME.has(phase)) return;
    const timer = setTimeout(() => {
      void getJson<RankedStats>('/lol-ranked/v1/current-ranked-stats').then((s) => s && recordLp(s));
    }, LP_SETTLE_MS);
    return () => clearTimeout(timer);
  }, [phase]);
}
