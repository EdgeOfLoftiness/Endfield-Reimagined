import { useEffect, useState } from 'preact/hooks';
import type { Lcu } from '../../lcu';
import { queueLabel } from '../../screens/modes/queues';
import { getJson, type Game } from '../../screens/profile/data';
import { champIcon, dec, signed, two } from '../format';
import { Scan } from '../profile/Dossier';
import type { RankedStats } from '../profile/Ranked';
import { championNames, type DeckSummoner } from '../home/Deck';
import { counted, DECK_QUEUES, kdaOf, lpToday, operations, playTime, readLpLog, recentChamps, recordLp, streakOf, todayOf, type LpMark } from '../home/deckData';
import { addDays, dayStart, SESSION_HISTORY, sessionRows, week } from './opsData';

const QUEUE_NAME: Record<string, string> = { RANKED_SOLO_5x5: 'SOLO/DUO', RANKED_FLEX_SR: 'FLEX' };
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function dayName(start: number, now: number): string {
  const today = dayStart(now);
  if (start === today) return 'TODAY';
  if (start === addDays(today, -1)) return 'YESTERDAY';
  const d = new Date(start);
  return `${DAYS[d.getDay()]} ${two(d.getDate())} ${MONTHS[d.getMonth()]}`;
}

const hhmm = (ms: number) => {
  const d = new Date(ms);
  return `${two(d.getHours())}:${two(d.getMinutes())}`;
};

export function Session({ lcu, now = Date.now }: { lcu: Lcu; now?: () => number }) {
  const me = lcu.currentSummoner.value.data as DeckSummoner | null | undefined;
  const puuid = me?.puuid;
  const [games, setGames] = useState<Game[] | null | undefined>(undefined);
  const [stats, setStats] = useState<RankedStats | null | undefined>(undefined);
  const [log, setLog] = useState<LpMark[]>(readLpLog);
  const [names, setNames] = useState<Map<number, string>>(new Map());

  useEffect(() => {
    let live = true;
    void getJson<RankedStats>('/lol-ranked/v1/current-ranked-stats').then((s) => {
      if (!live) return;
      setStats(s);
      setLog(recordLp(s, now()));
    });
    void championNames().then((n) => live && setNames(n));
    return () => void (live = false);
  }, []);
  useEffect(() => {
    if (!puuid) return;
    let live = true;
    void getJson<{ games?: { games?: Game[] } }>(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=0&endIndex=${SESSION_HISTORY - 1}`).then(
      (r) => live && setGames(r?.games?.games ?? null),
    );
    return () => void (live = false);
  }, [puuid]);

  if (!puuid || games === undefined) return <Scan label="SCANNING" />;
  const at = now();
  const ops = operations(games, puuid);
  const today = todayOf(ops, at);
  const streak = streakOf(ops);
  const main = DECK_QUEUES.find((q) => stats?.queueMap?.[q]?.tier && stats.queueMap[q]!.tier !== 'NONE') ?? null;
  const lp = main ? lpToday(log, main, at) : null;
  const rows = sessionRows(ops, log, at);
  const counted_ = counted(rows.map((r) => r.op));
  const kda = counted_.length ? kdaOf(counted_.reduce((t, o) => ({ k: t.k + o.k, d: t.d + o.d, a: t.a + o.a }), { k: 0, d: 0, a: 0 })) : null;
  const days = week(ops, log, main, at);
  const maxGames = Math.max(1, ...days.map((d) => d.games));
  const champs = recentChamps(rows.map((r) => r.op), 4);
  const queueOf = (id: number) => lcu.queues.value.data?.find((q) => q.id === id);

  return (
    <div class="ef-ops-session">
      <section class="ef-deck-card ef-ops-summary">
        <dl class="ef-deck-stats">
          <div>
            <dt>GAMES</dt>
            <dd>{today.games}</dd>
          </div>
          <div>
            <dt>RECORD</dt>
            <dd>{`${today.wins}W ${today.losses}L`}</dd>
          </div>
          <div>
            <dt>WIN RATE</dt>
            <dd>{today.games ? `${Math.round((today.wins / today.games) * 100)}%` : '—'}</dd>
          </div>
          <div>
            <dt>{main ? `LP · ${QUEUE_NAME[main]}` : 'LP'}</dt>
            <dd data-sign={lp ? (lp > 0 ? 'up' : 'down') : undefined}>{lp === null ? '—' : signed(lp)}</dd>
          </div>
          <div>
            <dt>KDA</dt>
            <dd>{kda === null ? '—' : dec(kda, 2)}</dd>
          </div>
          <div>
            <dt>TIME</dt>
            <dd>{today.games ? playTime(today.seconds) : '—'}</dd>
          </div>
        </dl>
        {streak && streak.count >= 2 ? (
          <p class="ef-deck-streak" data-win={streak.win ? 'true' : 'false'}>
            {`${streak.count} ${streak.win ? 'WINS' : 'LOSSES'} IN A ROW${!streak.win && streak.count >= 3 ? '  //  TAKE A BREAK' : ''}`}
          </p>
        ) : null}
      </section>
      <div class="ef-ops-cols">
        <section class="ef-deck-card ef-ops-games">
          <p class="ef-deck-head">
            <span>TODAY  //  OPERATIONS</span>
          </p>
          {!rows.length ? (
            <p class="ef-deck-empty">NO OPERATIONS YET TODAY</p>
          ) : (
            <ol class="ef-ops-rows">
              {rows.map(({ op, lp: delta }) => {
                const queue = queueOf(op.queueId);
                const result = op.remake ? 'remake' : op.win ? 'victory' : 'defeat';
                return (
                  <li key={op.id} data-result={result}>
                    <time>{hhmm(op.at)}</time>
                    <img src={champIcon(op.champ)} alt="" />
                    <span class="ef-ops-name">
                      <b>{names.get(op.champ) ?? ''}</b>
                      <small>{queue ? queueLabel(queue) : ''}</small>
                    </span>
                    <span class="ef-ops-res">{result.toUpperCase()}</span>
                    <span class="ef-ops-num">{`${op.k}/${op.d}/${op.a}`}</span>
                    <span class="ef-ops-num">{playTime(op.seconds)}</span>
                    <span class="ef-ops-lp" data-sign={delta ? (delta > 0 ? 'up' : 'down') : undefined}>
                      {delta === null ? '' : `${signed(delta)} LP`}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
          {champs.length ? (
            <ul class="ef-deck-champs">
              {champs.map((c) => (
                <li key={c.id}>
                  <img src={champIcon(c.id)} alt="" />
                  <b>{names.get(c.id) ?? ''}</b>
                  <span>{`${c.games} ${c.games === 1 ? 'GAME' : 'GAMES'} · ${c.rate}% · KDA ${dec(c.kda, 1)}`}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
        <section class="ef-deck-card ef-ops-week">
          <p class="ef-deck-head">
            <span>LAST 7 DAYS</span>
          </p>
          <ol class="ef-ops-days">
            {days.map((d) => (
              <li key={d.start} data-empty={d.games ? undefined : 'true'}>
                <span class="ef-ops-day">{dayName(d.start, at)}</span>
                <span class="ef-ops-bar" aria-hidden="true">
                  <i data-win="true" style={{ width: `${(d.wins / maxGames) * 100}%` }} />
                  <i data-win="false" style={{ width: `${(d.losses / maxGames) * 100}%` }} />
                </span>
                <span class="ef-ops-num">{d.games ? `${d.wins}W ${d.losses}L` : '—'}</span>
                <span class="ef-ops-lp" data-sign={d.lp ? (d.lp > 0 ? 'up' : 'down') : undefined}>
                  {d.lp === null ? '' : `${signed(d.lp)} LP`}
                </span>
                <span class="ef-ops-num">{d.games ? playTime(d.seconds) : ''}</span>
              </li>
            ))}
          </ol>
          <p class="ef-ops-note">LP per day and per game come from what this client has seen since the Deck started keeping score.</p>
        </section>
      </div>
    </div>
  );
}
