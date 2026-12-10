import { useEffect, useState } from 'preact/hooks';
import { asset } from '../endfield/assets';
import { t } from '../i18n';
import { getJson, tierLabel } from '../screens/profile/data';
import { withLosses } from '../lcu/opgg';

const RANKED_QUEUES: Record<number, string> = {
  420: 'RANKED_SOLO_5x5',
  440: 'RANKED_FLEX_SR',
  4310: 'JADE_RANKED_SOLO_5x5',
};
export const crestUrl = (tier: string): string => asset(`img/oldranks/assets/full%20crests/${tier.toLowerCase()}.webp`);

export const rankedQueueOf = (queueId: number | undefined): string | null => (queueId ? (RANKED_QUEUES[queueId] ?? null) : null);

export interface Entry {
  tier?: string;
  division?: string;
  leaguePoints?: number;
  wins?: number;
  losses?: number;
}

export const RANK_FRESH_MS = 60 * 1000;
const cache = new Map<string, { at: number; promise: Promise<Record<string, Entry> | null> }>();
export const statsOf = (puuid: string) => {
  const hit = cache.get(puuid);
  if (hit && Date.now() - hit.at < RANK_FRESH_MS) return hit.promise;
  const promise = getJson<{ queueMap?: Record<string, Entry> }>(`/lol-ranked/v1/ranked-stats/${puuid}`).then((r) => withLosses(puuid, r?.queueMap));
  cache.set(puuid, { at: Date.now(), promise });
  return promise;
};
export const forgetRanks = (): void => cache.clear();

export function Rank({ puuid, queue }: { puuid: string | undefined; queue: string | null }) {
  const [e, setE] = useState<Entry | null>(null);
  useEffect(() => {
    setE(null);
    if (!puuid || !queue) return;
    let live = true;
    void statsOf(puuid).then((m) => live && setE(m?.[queue] ?? null));
    return () => {
      live = false;
    };
  }, [puuid, queue]);
  const label = tierLabel(e?.tier, e?.division);
  if (!e || !label) return null;
  return (
    <span class="rlc-rank" title={label}>
      <img src={crestUrl(e.tier!)} alt="" />
      <span>{`• ${label} ${e.leaguePoints ?? 0} ${t('lp')}`}</span>
    </span>
  );
}
