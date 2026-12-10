import { signal } from '@preact/signals';
import type { Lcu } from '../../lcu';
import { request } from '../../lcu/request';
import type { TeamBuilderDirect_MutedPlayerInfo } from '../../lcu/types';
import type { ChatSender } from '../social/Chat';

export const MUTED_PLAYERS = '/lol-champ-select/v1/muted-players';
export const TOGGLE_MUTED = '/lol-champ-select/v1/toggle-player-muted';

type Ids = Partial<TeamBuilderDirect_MutedPlayerInfo>;

const idsOf = (p: Ids): string[] => [p.puuid, p.obfuscatedPuuid, p.summonerId, p.obfuscatedSummonerId].filter((v) => v !== undefined && v !== null && v !== '' && v !== 0).map(String);
const same = (a: Ids, b: Ids): boolean => {
  const ids = new Set(idsOf(a));
  return idsOf(b).some((id) => ids.has(id));
};

export const mutedPlayers = signal<Ids[]>([]);
const since = new Map<string, number>();

async function load(): Promise<void> {
  try {
    const r = await fetch(MUTED_PLAYERS);
    const list: unknown = r.ok ? await r.json() : null;
    if (Array.isArray(list)) mutedPlayers.value = list as Ids[];
  } catch {
    return;
  }
}

export function watchMuted(lcu: Lcu): () => void {
  void load();
  const off = lcu.events.onPrefix(MUTED_PLAYERS, (_uri, eventType, data) => {
    if (eventType === 'Delete') mutedPlayers.value = [];
    else if (Array.isArray(data)) mutedPlayers.value = data as Ids[];
  });
  return () => {
    off();
    mutedPlayers.value = [];
    since.clear();
  };
}

export const isMuted = (who: Ids, list: Ids[] = mutedPlayers.value): boolean => idsOf(who).length > 0 && list.some((p) => same(p, who));

export async function toggleMuted(who: Ids): Promise<boolean> {
  const was = isMuted(who, mutedPlayers.peek());
  await request('POST', TOGGLE_MUTED, { summonerId: who.summonerId ?? 0, puuid: who.puuid ?? '', obfuscatedSummonerId: who.obfuscatedSummonerId ?? 0, obfuscatedPuuid: who.obfuscatedPuuid ?? '' });
  const rest = mutedPlayers.peek().filter((p) => !same(p, who));
  mutedPlayers.value = was ? rest : [...rest, { puuid: who.puuid, summonerId: who.summonerId, obfuscatedPuuid: who.obfuscatedPuuid, obfuscatedSummonerId: who.obfuscatedSummonerId }];
  for (const id of idsOf(who)) {
    if (was) since.delete(id);
    else since.set(id, Date.now());
  }
  void load();
  return !was;
}

export function mutedMessage(m: ChatSender & { timestamp?: string }): boolean {
  const from: Ids = { puuid: m.fromPuuid, obfuscatedPuuid: m.fromObfuscatedPuuid, summonerId: m.fromSummonerId, obfuscatedSummonerId: m.fromObfuscatedSummonerId };
  if (!isMuted(from)) return false;
  const at = idsOf(from)
    .map((id) => since.get(id))
    .find((v) => v !== undefined);
  const sent = m.timestamp ? new Date(m.timestamp).getTime() : NaN;
  return at === undefined || Number.isNaN(sent) || sent >= at;
}
