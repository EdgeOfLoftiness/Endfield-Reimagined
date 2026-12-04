import { useEffect, useState } from 'preact/hooks';
import type { Lcu } from '../../lcu';
import type { LolGameQueuesQueue } from '../../lcu/types';
import { queueLabel } from '../../screens/modes/queues';
import { getJson, tierLabel, type Game } from '../../screens/profile/data';
import { crestUrl } from '../../ui/Rank';
import { championJson } from '../../ui/SkinPreview';
import { champIcon, clock, dec, int, signed, two } from '../format';
import { ago, Scan } from '../profile/Dossier';
import { decayAlerts, decayLine, type RankedEntry, type RankedStats } from '../profile/Ranked';
import {
  counted, DECK_QUEUES, endsIn, HISTORY_SIZE, kdaOf, lpToday, operations, ordersOf, playTime, readLpLog, recentChamps, recordLp, streakOf, todayOf,
  type LpMark, type Operation, type Order, type RawMission,
} from './deckData';

const QUEUE_NAME: Record<string, string> = { RANKED_SOLO_5x5: 'SOLO/DUO', RANKED_FLEX_SR: 'FLEX' };
const APEX = new Set(['MASTER', 'GRANDMASTER', 'CHALLENGER']);
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export const deckDate = (now: number) => {
  const d = new Date(now);
  return `${DAYS[d.getDay()]} ${two(d.getDate())} ${MONTHS[d.getMonth()]}`;
};

let namesPromise: Promise<Map<number, string>> | null = null;
export const forgetDeckNames = () => void (namesPromise = null);
export const championNames = () =>
  (namesPromise ??= getJson<Array<{ id: number; name: string }>>('/lol-game-data/assets/v1/champion-summary.json').then(
    (list) => new Map((Array.isArray(list) ? list : []).map((c) => [c.id, c.name])),
  ));

const ranked = (e: RankedEntry | undefined) => !!e?.tier && e.tier !== 'NONE';

export interface DeckSummoner {
  puuid?: string;
  gameName?: string;
  displayName?: string;
  tagLine?: string;
  summonerLevel?: number;
  xpSinceLastLevel?: number;
  xpUntilNextLevel?: number;
}

interface DeckProps {
  lcu: Lcu;
  onProfile?: () => void;
  onEvents?: () => void;
  now?: () => number;
}

export function Deck({ lcu, onProfile, onEvents, now = Date.now }: DeckProps) {
  const me = lcu.currentSummoner.value.data as DeckSummoner | null | undefined;
  const puuid = me?.puuid;
  const [stats, setStats] = useState<RankedStats | null | undefined>(undefined);
  const [games, setGames] = useState<Game[] | null | undefined>(undefined);
  const [missions, setMissions] = useState<RawMission[] | null | undefined>(undefined);
  const [names, setNames] = useState<Map<number, string>>(new Map());
  const [log, setLog] = useState<LpMark[]>(readLpLog);

  useEffect(() => {
    let live = true;
    void getJson<RankedStats>('/lol-ranked/v1/current-ranked-stats').then((s) => {
      if (!live) return;
      setStats(s);
      setLog(recordLp(s, now()));
    });
    void getJson<RawMission[]>('/lol-missions/v1/missions').then((m) => live && setMissions(m));
    void championNames().then((n) => live && setNames(n));
    return () => void (live = false);
  }, []);
  useEffect(() => {
    if (!puuid) return;
    let live = true;
    void getJson<{ games?: { games?: Game[] } }>(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=0&endIndex=${HISTORY_SIZE}`).then(
      (r) => live && setGames(r?.games?.games ?? null),
    );
    return () => void (live = false);
  }, [puuid]);

  const at = now();
  const ops = puuid && games ? operations(games, puuid) : null;
  const nameOf = (id: number) => names.get(id) ?? '';
  const queueOf = (id: number) => lcu.queues.value.data?.find((q) => q.id === id);

  return (
    <div class="ef-deck">
      <div class="ef-deck-left">
        <header class="ef-deck-id">
          <p class="ef-deck-kicker">{`COMMAND DECK  //  ${deckDate(at)}`}</p>
          <h1>
            {me?.gameName || me?.displayName || ''}
            {me?.tagLine ? <small>#{me.tagLine}</small> : null}
          </h1>
          {me ? <Level level={me.summonerLevel} since={me.xpSinceLastLevel} until={me.xpUntilNextLevel} /> : null}
        </header>
        <RankCard stats={stats} log={log} now={at} onProfile={onProfile} />
        <TodayCard ops={ops} log={log} stats={stats} now={at} />
      </div>
      <div class="ef-deck-right">
        <LastCard ops={ops} nameOf={nameOf} queueOf={queueOf} now={at} onProfile={onProfile} />
        <RecentCard ops={ops} nameOf={nameOf} />
        <OrdersCard orders={missions === undefined ? undefined : ordersOf(missions, at)} now={at} onEvents={onEvents} />
      </div>
    </div>
  );
}

function Level({ level, since, until }: { level?: number; since?: number; until?: number }) {
  const total = (since ?? 0) + (until ?? 0);
  const share = total > 0 ? Math.min(1, (since ?? 0) / total) : 0;
  return (
    <div class="ef-deck-level">
      <b>LV {level ?? '—'}</b>
      <span class="ef-deck-bar" aria-hidden="true">
        <i style={{ width: `${Math.round(share * 100)}%` }} />
      </span>
      {total > 0 ? <small>{`${int.format(since ?? 0)} / ${int.format(total)} XP`}</small> : null}
    </div>
  );
}

function Head({ children, action }: { children: string; action?: { label: string; run?: () => void } }) {
  return (
    <p class="ef-deck-head">
      <span>{children}</span>
      {action?.run ? (
        <button type="button" class="ef-deck-link" onClick={action.run}>
          {action.label}
        </button>
      ) : null}
    </p>
  );
}

function RankCard({ stats, log, now, onProfile }: { stats: RankedStats | null | undefined; log: LpMark[]; now: number; onProfile?: () => void }) {
  const queues = DECK_QUEUES.filter((q) => ranked(stats?.queueMap?.[q]));
  const main = queues[0] ?? null;
  const entry = main ? stats?.queueMap?.[main] : undefined;
  const other = queues[1] ?? null;
  const alerts = decayAlerts(stats ?? null);
  const tier = entry?.tier ?? '';
  const lp = entry?.leaguePoints ?? 0;
  const wins = entry?.wins ?? 0;
  const losses = entry?.losses ?? 0;
  const delta = main ? lpToday(log, main, now) : null;
  return (
    <section class="ef-deck-card ef-deck-rank" data-tier={tier.toLowerCase() || undefined}>
      <Head action={{ label: 'PROFILE ›', run: onProfile }}>{main ? `RANKED  //  ${QUEUE_NAME[main]}` : 'RANKED'}</Head>
      {stats === undefined ? (
        <Scan label="SCANNING" />
      ) : !entry ? (
        <p class="ef-deck-empty">UNRANKED · PLAY RANKED TO BE PLACED</p>
      ) : (
        <>
          <div class="ef-deck-rank-main">
            <span class="ef-deck-crest" style={{ backgroundImage: `url("${crestUrl(tier)}")` }} />
            <div class="ef-deck-rank-text">
              <b>{tierLabel(entry.tier, entry.division)}</b>
              <span>
                <strong>{int.format(lp)} LP</strong>
                {delta !== null && delta !== 0 ? <em data-sign={delta > 0 ? 'up' : 'down'}>{`${signed(delta)} TODAY`}</em> : null}
              </span>
              {APEX.has(tier) ? null : (
                <span class="ef-deck-bar ef-deck-lp" aria-label={`${lp} of 100 LP`}>
                  <i style={{ width: `${Math.min(100, Math.max(0, lp))}%` }} />
                </span>
              )}
              <small>{`${wins}W ${losses}L${wins + losses ? ` · ${Math.round((wins / (wins + losses)) * 100)}%` : ''}`}</small>
            </div>
          </div>
          {other ? (
            <p class="ef-deck-other">
              <span>{QUEUE_NAME[other]}</span>
              {`${tierLabel(stats?.queueMap?.[other]?.tier, stats?.queueMap?.[other]?.division)} · ${int.format(stats?.queueMap?.[other]?.leaguePoints ?? 0)} LP`}
            </p>
          ) : null}
          {alerts.map(({ q, d }) => (
            <p key={q} class="ef-deck-decay" data-level={d.level}>
              <i aria-hidden="true">!</i>
              {`${QUEUE_NAME[q]} · ${decayLine(d).head} · ${decayLine(d).note}`}
            </p>
          ))}
        </>
      )}
    </section>
  );
}

function Pips({ form, label }: { form: boolean[]; label: string }) {
  return (
    <span class="ef-deck-pips" role="img" aria-label={label}>
      {form.map((w, i) => (
        <i key={i} data-win={w ? 'true' : 'false'} />
      ))}
    </span>
  );
}

function TodayCard({ ops, log, stats, now }: { ops: Operation[] | null; log: LpMark[]; stats: RankedStats | null | undefined; now: number }) {
  const today = ops ? todayOf(ops, now) : null;
  const streak = ops ? streakOf(ops) : null;
  const main = DECK_QUEUES.find((q) => ranked(stats?.queueMap?.[q])) ?? null;
  const lp = main ? lpToday(log, main, now) : null;
  const tilt = streak && !streak.win && streak.count >= 3;
  return (
    <section class="ef-deck-card ef-deck-today">
      <Head>TODAY  //  SESSION</Head>
      {!today ? (
        <Scan label="SCANNING" />
      ) : (
        <>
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
              <dt>{main ? `LP · ${QUEUE_NAME[main]}` : 'LP'}</dt>
              <dd data-sign={lp ? (lp > 0 ? 'up' : 'down') : undefined}>{lp === null ? '—' : signed(lp)}</dd>
            </div>
            <div>
              <dt>TIME</dt>
              <dd>{today.games ? playTime(today.seconds) : '—'}</dd>
            </div>
          </dl>
          {today.games ? <Pips form={today.form} label={`Today: ${today.wins} wins, ${today.losses} losses`} /> : <p class="ef-deck-empty">NO OPERATIONS YET TODAY</p>}
          {streak && streak.count >= 2 ? (
            <p class="ef-deck-streak" data-win={streak.win ? 'true' : 'false'}>
              {`${streak.count} ${streak.win ? 'WINS' : 'LOSSES'} IN A ROW${tilt ? '  //  TAKE A BREAK' : ''}`}
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}

function LastCard({ ops, nameOf, queueOf, now, onProfile }: { ops: Operation[] | null; nameOf: (id: number) => string; queueOf: (id: number) => LolGameQueuesQueue | undefined; now: number; onProfile?: () => void }) {
  const last = ops?.[0];
  const [splash, setSplash] = useState<string | null>(null);
  useEffect(() => {
    setSplash(null);
    if (!last) return;
    let live = true;
    void championJson(last.champ).then((c) => {
      const skin = c?.skins?.find((s) => s.isBase) ?? c?.skins?.[0];
      if (live) setSplash(skin?.uncenteredSplashPath || skin?.splashPath || null);
    });
    return () => void (live = false);
  }, [last?.champ]);
  if (!last)
    return (
      <section class="ef-deck-card ef-deck-last">
        <Head>LAST OPERATION</Head>
        {ops ? <p class="ef-deck-empty">NO OPERATIONS ON RECORD</p> : <Scan label="SCANNING" />}
      </section>
    );
  const queue = queueOf(last.queueId);
  const result = last.remake ? 'REMAKE' : last.win ? 'VICTORY' : 'DEFEAT';
  return (
    <button type="button" class="ef-deck-card ef-deck-last" data-result={result.toLowerCase()} onClick={onProfile} aria-label={`Last game: ${result}, ${nameOf(last.champ)}. Open profile`}>
      <span class="ef-deck-splash" style={splash ? { backgroundImage: `url("${splash}")` } : undefined} />
      <Head>{`LAST OPERATION  //  ${ago(last.at + last.seconds * 1000, now)}`}</Head>
      <b class="ef-deck-result">{result}</b>
      <span class="ef-deck-champ">
        {nameOf(last.champ)}
        {queue ? <small>{queueLabel(queue)}</small> : null}
      </span>
      <span class="ef-deck-line">
        <span>
          <small>K/D/A</small>
          {`${last.k}/${last.d}/${last.a}`}
        </span>
        <span>
          <small>KDA</small>
          {dec(kdaOf(last), 2)}
        </span>
        <span>
          <small>CS</small>
          {`${last.cs} · ${dec(last.cs / Math.max(1, last.seconds / 60))}/M`}
        </span>
        <span>
          <small>TIME</small>
          {clock(last.seconds)}
        </span>
      </span>
    </button>
  );
}

function RecentCard({ ops, nameOf }: { ops: Operation[] | null; nameOf: (id: number) => string }) {
  const list = ops ? counted(ops) : null;
  const wins = list?.filter((o) => o.win).length ?? 0;
  const champs = ops ? recentChamps(ops) : [];
  const kda = list?.length ? kdaOf(list.reduce((t, o) => ({ k: t.k + o.k, d: t.d + o.d, a: t.a + o.a }), { k: 0, d: 0, a: 0 })) : null;
  return (
    <section class="ef-deck-card ef-deck-recent">
      <Head>{list ? `RECENT  //  LAST ${list.length}` : 'RECENT'}</Head>
      {!list ? (
        <Scan label="SCANNING" />
      ) : !list.length ? (
        <p class="ef-deck-empty">NO OPERATIONS ON RECORD</p>
      ) : (
        <>
          <div class="ef-deck-form">
            <Pips form={list.map((o) => o.win).reverse()} label={`Last ${list.length}: ${wins} wins, ${list.length - wins} losses`} />
            <span>{`${wins}W ${list.length - wins}L · ${Math.round((wins / list.length) * 100)}% · KDA ${dec(kda, 2)}`}</span>
          </div>
          <ul class="ef-deck-champs">
            {champs.map((c) => (
              <li key={c.id}>
                <img src={champIcon(c.id)} alt="" />
                <b>{nameOf(c.id)}</b>
                <span>{`${c.games} ${c.games === 1 ? 'GAME' : 'GAMES'} · ${c.rate}% · KDA ${dec(c.kda, 1)}`}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function OrdersCard({ orders, now, onEvents }: { orders: Order[] | undefined; now: number; onEvents?: () => void }) {
  return (
    <section class="ef-deck-card ef-deck-orders">
      <Head action={{ label: 'EVENTS ›', run: onEvents }}>ORDERS  //  DAILY · WEEKLY</Head>
      {orders === undefined ? (
        <Scan label="SCANNING" />
      ) : !orders.length ? (
        <p class="ef-deck-empty">NO OPEN ORDERS</p>
      ) : (
        <ul class="ef-deck-order-list">
          {orders.map((o) => (
            <li key={o.id} data-kind={o.kind.toLowerCase()}>
              <span class="ef-deck-tag">{o.mode ? `${o.kind} · ${o.mode}` : o.kind}</span>
              <b>{o.text}</b>
              <span class="ef-deck-bar" aria-label={`${o.current} of ${o.total}`}>
                <i style={{ width: `${Math.round((o.current / o.total) * 100)}%` }} />
              </span>
              <small>{`${int.format(o.current)}/${int.format(o.total)} · ENDS IN ${endsIn(o.ends, now)}`}</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
