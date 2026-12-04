import { useEffect, useState } from 'preact/hooks';
import type { Lcu } from '../../lcu';
import { queueLabel } from '../../screens/modes/queues';
import { getJson, type Game } from '../../screens/profile/data';
import { ReplayButton } from '../../screens/profile/ReplayButton';
import { champIcon, clock, two } from '../format';
import { Scan } from '../profile/Dossier';
import { championNames, type DeckSummoner } from '../home/Deck';
import { operations } from '../home/deckData';

export const REPLAY_GAMES = 20;
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const when = (ms: number) => {
  const d = new Date(ms);
  return `${two(d.getDate())} ${MONTHS[d.getMonth()]}  ${two(d.getHours())}:${two(d.getMinutes())}`;
};

export function Replays({ lcu }: { lcu: Lcu }) {
  const me = lcu.currentSummoner.value.data as DeckSummoner | null | undefined;
  const puuid = me?.puuid;
  const [games, setGames] = useState<Game[] | null>(null);
  const [folder, setFolder] = useState<string | null>(null);
  const [names, setNames] = useState<Map<number, string>>(new Map());

  useEffect(() => {
    let live = true;
    void getJson<string>('/lol-replays/v1/rofls/path').then((p) => live && setFolder(typeof p === 'string' ? p : null));
    void championNames().then((n) => live && setNames(n));
    return () => void (live = false);
  }, []);
  useEffect(() => {
    if (!puuid) return;
    let live = true;
    void getJson<{ games?: { games?: Game[] } }>(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=0&endIndex=${REPLAY_GAMES - 1}`).then(
      (r) => live && setGames(r?.games?.games ?? []),
    );
    return () => void (live = false);
  }, [puuid]);

  if (!puuid || !games) return <Scan label="SCANNING" />;
  const byId = new Map(games.map((g) => [g.gameId, g]));
  const ops = operations(games, puuid);
  const queueOf = (id: number) => lcu.queues.value.data?.find((q) => q.id === id);

  return (
    <div class="ef-ops-replays">
      <p class="ef-ops-folder">
        <small>REPLAY FOLDER</small>
        <span>{folder ?? '—'}</span>
      </p>
      {!ops.length ? (
        <p class="ef-deck-empty">NO OPERATIONS ON RECORD</p>
      ) : (
        <ol class="ef-ops-rows ef-ops-replay-rows">
          {ops.map((op) => {
            const g = byId.get(op.id)!;
            const queue = queueOf(op.queueId);
            const result = op.remake ? 'remake' : op.win ? 'victory' : 'defeat';
            return (
              <li key={op.id} data-result={result}>
                <time>{when(op.at)}</time>
                <img src={champIcon(op.champ)} alt="" />
                <span class="ef-ops-name">
                  <b>{names.get(op.champ) ?? ''}</b>
                  <small>{queue ? queueLabel(queue) : ''}</small>
                </span>
                <span class="ef-ops-res">{result.toUpperCase()}</span>
                <span class="ef-ops-num">{`${op.k}/${op.d}/${op.a}`}</span>
                <span class="ef-ops-num">{clock(op.seconds)}</span>
                <ReplayButton game={{ gameId: g.gameId, queueId: g.queueId, gameType: g.gameType ?? '', gameVersion: g.gameVersion, gameCreation: g.gameCreation, gameDuration: g.gameDuration }} where="match-history" />
              </li>
            );
          })}
        </ol>
      )}
      <p class="ef-ops-note">Riot keeps replays for the current patch only; older games show as expired or incompatible.</p>
    </div>
  );
}
