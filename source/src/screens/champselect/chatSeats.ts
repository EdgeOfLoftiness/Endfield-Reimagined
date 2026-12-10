import { useComputed } from '@preact/signals';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { t } from '../../i18n';
import type { Lcu } from '../../lcu';
import type { Champion } from '../../data/gamedata';
import type { ChatSender, Speaker } from '../social/Chat';
import { positionKey } from '../lobby/format';

type SeatCell = {
  puuid?: string;
  obfuscatedPuuid?: string;
  summonerId?: number;
  obfuscatedSummonerId?: number;
  assignedPosition?: string;
  championId?: number;
  championPickIntent?: number;
  gameName?: string;
  tagLine?: string;
};

export type ChatSeat = { ids: string[]; role: string; champion: number; name: string };

const idsOf = (...values: Array<string | number | null | undefined>) => values.filter((v) => v !== undefined && v !== null && v !== '' && v !== 0).map(String);
const laneKey = (role: string) => (role === 'FILL' ? null : positionKey(role));

export function chatSeats(team: readonly SeatCell[] | null | undefined): ChatSeat[] {
  return (team ?? [])
    .map((c) => {
      const role = (c.assignedPosition ?? '').toUpperCase();
      return {
        ids: idsOf(c.puuid, c.obfuscatedPuuid, c.summonerId, c.obfuscatedSummonerId),
        role,
        champion: laneKey(role) ? 0 : c.championId || c.championPickIntent || 0,
        name: c.gameName ? (c.tagLine ? `${c.gameName}#${c.tagLine}` : c.gameName) : '',
      };
    })
    .filter((s) => s.ids.length > 0);
}

export function speakerOf(seats: readonly ChatSeat[], m: ChatSender, champions: ReadonlyMap<number, Champion>): Speaker | null {
  const from = new Set(idsOf(m.fromPuuid, m.fromObfuscatedPuuid, m.fromSummonerId, m.fromObfuscatedSummonerId));
  if (!from.size) return null;
  const seat = seats.find((s) => s.ids.some((id) => from.has(id)));
  if (!seat) return null;
  const lane = laneKey(seat.role);
  const label = lane ? t(lane) : (champions.get(seat.champion)?.name ?? '');
  if (!label) return null;
  return { label, role: lane ? seat.role : undefined, title: seat.name || undefined };
}

const NO_CHAMPIONS = new Map<number, Champion>();

export function useSpeakers(lcu: Lcu, on: boolean): ((m: ChatSender) => Speaker | null) | undefined {
  const key = useComputed(() => JSON.stringify(chatSeats(lcu.champSelect.value.data?.myTeam)));
  const seats = useMemo(() => (on ? (JSON.parse(key.value) as ChatSeat[]) : []), [on, key.value]);
  const [champions, setChampions] = useState<ReadonlyMap<number, Champion>>(NO_CHAMPIONS);
  const needChampions = seats.some((s) => s.champion > 0);
  useEffect(() => {
    if (!needChampions || champions.size) return;
    let live = true;
    void lcu.game
      .champions()
      .then((map) => live && setChampions(map))
      .catch(() => {});
    return () => void (live = false);
  }, [needChampions]);
  return useMemo(() => (seats.length ? (m: ChatSender) => speakerOf(seats, m, champions) : undefined), [seats, champions]);
}
