import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { t, type TextKey } from '../../i18n';
import type { LolGameQueuesQueue } from '../../lcu/types';
import { queueLabel } from '../../screens/modes/queues';
import { tierLabel } from '../../screens/profile/data';
import { crestUrl } from '../../ui/Rank';
import { dec, int, signed } from '../format';
import { opggSeasons, type OpggSeasons } from '../opgg';
import { ago, Empty, Scan } from './Dossier';
import { profilePrefs } from './prefs';
import {
  bandMark, daysUntil, decayStatus, divisionNumber, hoursUntil, LADDER_QUEUES, loadLadders, lpToCutoff, seasonName, serverName, serviceRecord,
  type DecayStatus, type LadderView, type SeasonRow,
} from './rankedData';
import { LadderChart } from './SoloQ';
import { APEX_BASE, ladder, seasonSeries } from './soloqData';

export interface RankedEntry {
  tier?: string;
  division?: string;
  leaguePoints?: number;
  wins?: number;
  losses?: number;
  highestTier?: string;
  highestDivision?: string;
  previousSeasonEndTier?: string;
  previousSeasonEndDivision?: string;
  previousSeasonHighestTier?: string;
  previousSeasonHighestDivision?: string;
  provisionalGamesRemaining?: number;
  warnings?: { daysUntilDecay?: number; displayDecayWarning?: boolean } | null;
}

export interface RankedStats {
  queueMap?: Record<string, RankedEntry>;
  seasons?: Record<string, { currentSeasonEnd?: number } | undefined>;
  highestPreviousSeasonEndTier?: string;
  highestPreviousSeasonEndDivision?: string;
}

const MAIN: Array<[string, TextKey]> = [
  ['RANKED_SOLO_5x5', 'rankedSolo'],
  ['RANKED_FLEX_SR', 'rankedFlex'],
];
const SHORT: Record<string, string> = { RANKED_SOLO_5x5: 'SOLO/DUO', RANKED_FLEX_SR: 'FLEX' };
const TIER_SHORT: Record<string, string> = { IRON: 'I', BRONZE: 'B', SILVER: 'S', GOLD: 'G', PLATINUM: 'P', EMERALD: 'E', DIAMOND: 'D', MASTER: 'M', GRANDMASTER: 'GM', CHALLENGER: 'C' };
const BAND_NAME: Record<string, string> = { MASTER: 'MASTER', GRANDMASTER: 'GRANDMASTER', CHALLENGER: 'CHALLENGER' };
const APEX = new Set(['MASTER', 'GRANDMASTER', 'CHALLENGER']);

const rankedTier = (e: RankedEntry | undefined) => (e?.tier && e.tier !== 'NONE' ? e.tier : '');
const rate = (wins: number, losses: number) => (wins + losses ? Math.round((wins / (wins + losses)) * 100) : null);
const short = (tier: string | null, division: number | null) => (tier ? `${TIER_SHORT[tier] ?? tier}${APEX.has(tier) || !division ? '' : division}` : '—');
const order = (i: number) => ({ '--i': String(i) });

function otherQueues(stats: RankedStats | null, queues: LolGameQueuesQueue[]) {
  return Object.entries(stats?.queueMap ?? {})
    .filter(([q, e]) => !MAIN.some(([k]) => k === q) && !q.includes('TFT') && tierLabel(e.tier, e.division))
    .map(([q, e]) => {
      const queue = queues.find((x) => x.type === q);
      return { q, e, label: queue ? queueLabel(queue) : '' };
    })
    .filter((r) => r.label);
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 'S'}`;
const shortDate = (ms: number) => new Date(ms).toLocaleDateString('en', { month: 'short', day: 'numeric' }).toUpperCase();

export function decayLine(d: DecayStatus): { head: string; note: string } {
  if (d.level === 'decaying') return { head: 'DECAYING', note: `−${d.lpPerDay} LP / DAY · ${d.dropTo} IN ${plural(d.dropAfter, 'DAY')}` };
  const head = `SAFE ${d.days}D`;
  if (d.gamesForEnd > 0) return { head, note: `PLAY ${plural(d.gamesForEnd, 'GAME')} BEFORE THE SEASON ENDS` };
  if (d.safeToEnd) return { head, note: 'SAFE UNTIL THE SEASON ENDS' };
  if (d.level !== 'safe') return { head, note: `DECAY ON ${shortDate(d.until)} · 1 GAME = +${d.perGame}D` };
  return { head, note: `UNTIL ${shortDate(d.until)} · +${d.perGame}D PER GAME` };
}

const titled = (s: string) => s.split(' ').map((w) => (/^[IV]+$/.test(w) ? w : `${w.charAt(0)}${w.slice(1).toLowerCase()}`)).join(' ');

const decayHelp = (d: DecayStatus) =>
  `Inactivity bank: ${d.days} of ${d.max} days. Each ranked game in this queue adds ${plural(d.perGame, 'day').toLowerCase()} (max ${d.max}). ` +
  `When it runs out you lose ${d.lpPerDay} LP per day; at 0 LP you drop to ${titled(d.dropTo)}. ` +
  `Riot checks decay once more on the last day of the season.`;

function DecayMeter({ decay }: { decay: DecayStatus }) {
  const { head, note } = decayLine(decay);
  return (
    <div class="ef-rk-decay" data-level={decay.level} title={decayHelp(decay)}>
      <p>
        <small>DECAY</small>
        <b>{head}</b>
        <span>{note}</span>
      </p>
      <span class="ef-rk-bank" data-max={String(decay.max)} aria-label={`${decay.days} of ${decay.max} banked days`}>
        {Array.from({ length: decay.max }, (_, i) => (
          <i key={i} data-on={i < decay.days ? 'true' : undefined} />
        ))}
      </span>
    </div>
  );
}

export function decayAlerts(stats: RankedStats | null) {
  return MAIN.flatMap(([q]) => {
    const d = decayStatus(stats?.queueMap?.[q], stats?.seasons?.[q]?.currentSeasonEnd);
    return d && (d.level !== 'safe' || d.gamesForEnd > 0) ? [{ q, d }] : [];
  });
}

export function DecayAlert({ stats, onOpen }: { stats: RankedStats | null; onOpen?: () => void }) {
  const alerts = decayAlerts(stats);
  return (
    <>
      {alerts.map(({ q, d }) => (
        <button type="button" key={q} class="ef-pf-decay" data-level={d.level} title={decayHelp(d)} onClick={onOpen}>
          <i aria-hidden="true">!</i>
          {`${SHORT[q]} · ${d.level === 'decaying' ? 'DECAYING' : d.gamesForEnd > 0 && d.level === 'safe' ? `PLAY ${d.gamesForEnd} BEFORE SEASON END` : `DECAY IN ${d.days}D`}`}
        </button>
      ))}
    </>
  );
}

function QueuePlate({ q, index, label, entry, end, view, own }: { q: string; index: number; label: string; entry: RankedEntry | undefined; end: number | undefined; view: LadderView | null; own: boolean }) {
  const tier = rankedTier(entry);
  const wins = entry?.wins ?? 0;
  const losses = entry?.losses ?? 0;
  const wr = rate(wins, losses);
  const lp = entry?.leaguePoints ?? 0;
  const peak = tierLabel(entry?.highestTier, entry?.highestDivision);
  const prev = tierLabel(entry?.previousSeasonEndTier, entry?.previousSeasonEndDivision);
  const prevPeak = tierLabel(entry?.previousSeasonHighestTier, entry?.previousSeasonHighestDivision);
  const days = daysUntil(end);
  const decay = own ? decayStatus(entry, end) : null;
  const placements = entry?.provisionalGamesRemaining ?? 0;
  return (
    <section class="ef-dos-panel ef-rk-plate" data-tier={tier || 'UNRANKED'} data-queue={q} data-code={`RK-0${index} // ${SHORT[q] ?? q}`} style={order(index)} aria-label={label}>
      {tier ? <span class="ef-rk-mark" style={{ backgroundImage: `url("${crestUrl(tier)}")` }} /> : null}
      <h4>
        {label.toUpperCase()} <small>{days ? `SEASON ENDS IN ${days}D` : 'THIS SEASON'}</small>
      </h4>
      <div class="ef-rk-head">
        {tier ? <span class="ef-rk-crest" style={{ backgroundImage: `url("${crestUrl(tier)}")` }} /> : <span class="ef-rk-crest" />}
        <div>
          <b>{tier ? tierLabel(tier, entry?.division) : t('unranked')}</b>
          <small>{tier ? `${int.format(lp)} LP` : placements ? `${placements} PLACEMENTS LEFT` : 'NO RANK THIS SEASON'}</small>
          {tier && !APEX.has(tier) ? (
            <span class="ef-rk-lpbar" aria-hidden="true">
              <i style={{ width: `${Math.min(100, lp)}%` }} />
            </span>
          ) : null}
        </div>
      </div>
      <p class="ef-rk-wl">
        <span>
          <b>{int.format(wins)}</b>W
        </span>
        <span>
          <b>{int.format(losses)}</b>L
        </span>
        <span data-good={wr !== null && wr >= 50 ? 'true' : 'false'}>
          <b>{wr ?? '—'}</b>
          {wr !== null ? '%' : ''}
        </span>
      </p>
      <dl class="ef-dos-stats">
        <div data-tier={entry?.highestTier || undefined}>
          <dt>PEAK</dt>
          <dd>{peak || '—'}</dd>
        </div>
        <div data-tier={entry?.previousSeasonEndTier || undefined}>
          <dt>LAST SEASON</dt>
          <dd>{prev || '—'}</dd>
        </div>
        <div data-tier={entry?.previousSeasonHighestTier || undefined}>
          <dt>LAST PEAK</dt>
          <dd>{prevPeak || '—'}</dd>
        </div>
      </dl>
      {decay ? (
        <DecayMeter decay={decay} />
      ) : (
        <p class="ef-sq-tags">
          {view ? <span data-tone="up">{view.apex ? `LADDER #${int.format(view.position)}` : `LEAGUE #${int.format(view.position)}`}</span> : null}
          {wins + losses ? <span>{`${int.format(wins + losses)} GAMES`}</span> : null}
        </p>
      )}
    </section>
  );
}

function Goals({ view, entry }: { view: LadderView; entry: RankedEntry | undefined }) {
  const cells: Array<[string, string, string | undefined]> = [];
  if (view.apex) {
    for (const tier of ['GRANDMASTER', 'CHALLENGER']) {
      const band = view.bands.find((b) => b.tier === tier);
      if (!band || band.cutoff === null) continue;
      if (view.tier === tier) cells.push([`OVER ${tier === 'CHALLENGER' ? 'CHALL.' : 'GM'} CUTOFF`, `${signed(view.lp - band.cutoff)} LP`, tier]);
      else if (view.tier === 'MASTER' || (view.tier === 'GRANDMASTER' && tier === 'CHALLENGER')) {
        const gap = lpToCutoff(view, tier);
        cells.push([`TO ${tier}`, gap ? `+${int.format(gap)} LP` : 'IN RANGE', tier]);
      }
    }
  } else {
    const v = entry ? ladder({ tier: entry.tier ?? null, division: divisionNumber(entry.division), lp: entry.leaguePoints ?? 0 }) : null;
    cells.push(['TO MASTER', v !== null ? `+${int.format(Math.max(0, APEX_BASE - v))} LP` : '—', 'MASTER']);
  }
  cells.push(['ABOVE · BELOW', `${int.format(view.position - 1)} · ${int.format(view.total - view.position)}`, undefined]);
  return (
    <dl class="ef-rk-goals" data-cols={String(cells.length)}>
      {cells.map(([k, v, tier]) => (
        <div key={k} data-tier={tier}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function Distribution({ view }: { view: LadderView }) {
  const max = Math.max(1, ...view.bins);
  const span = view.bins.length * view.binLp;
  const at = (lp: number) => `${Math.min(100, Math.max(0, (lp / span) * 100)).toFixed(2)}%`;
  const cut = (tier: string) => view.bands.find((b) => b.tier === tier)?.cutoff ?? null;
  const gm = cut('GRANDMASTER');
  const ch = cut('CHALLENGER');
  const zone = (start: number) => (!view.apex ? view.tier : ch !== null && start >= ch ? 'CHALLENGER' : gm !== null && start >= gm ? 'GRANDMASTER' : 'MASTER');
  const mine = Math.min(view.bins.length - 1, Math.floor(view.lp / view.binLp));
  return (
    <figure class="ef-rk-dist" aria-label={`LP distribution of ${int.format(view.total)} players`}>
      <div class="ef-rk-bars">
        {view.bins.map((n, i) => (
          <i key={i} data-tier={zone(i * view.binLp)} data-me={i === mine ? 'true' : undefined} style={{ '--h': `${n ? Math.max(4, Math.round(Math.sqrt(n / max) * 100)) : 0}%`, '--n': String(i) }} title={`${int.format(i * view.binLp)}–${int.format((i + 1) * view.binLp - 1)} LP · ${int.format(n)}`} />
        ))}
        {view.apex && gm !== null ? (
          <span class="ef-rk-cut" data-tier="GRANDMASTER" style={{ left: at(gm) }}>
            <small>GM</small>
          </span>
        ) : null}
        {view.apex && ch !== null ? (
          <span class="ef-rk-cut" data-tier="CHALLENGER" style={{ left: at(ch) }}>
            <small>CHALL</small>
          </span>
        ) : null}
        <span class="ef-rk-you" data-flip={(view.lp + view.binLp / 2) / span > 0.8 ? 'true' : undefined} style={{ left: at(view.lp + view.binLp / 2) }}>
          <small>YOU</small>
        </span>
      </div>
      <figcaption class="ef-rk-axis">
        <span>0 LP</span>
        <span>{`${view.apex ? 'LP DISTRIBUTION · MASTER+' : 'LP DISTRIBUTION · LEAGUE'}`}</span>
        <span>{`${int.format(span)} LP`}</span>
      </figcaption>
    </figure>
  );
}

function LadderPanel({ views, entries, server }: { views: Map<string, LadderView> | null; entries: Record<string, RankedEntry>; server: string }) {
  const available = LADDER_QUEUES.filter((q) => views?.has(q));
  const [queue, setQueue] = useState<string>(LADDER_QUEUES[0]);
  const active = views?.has(queue) ? queue : (available[0] ?? queue);
  const view = views?.get(active) ?? null;
  const where = server ? `${server} · ` : '';
  const head = (title: string, extra = 'RIOT CLIENT') => (
    <h4>
      {title} <small>{`${where}${extra}`}</small>
    </h4>
  );
  if (!views || !view) {
    return (
      <section class="ef-dos-panel ef-rk-ladder" data-state={views ? 'none' : 'loading'} data-code="RK-03 // LADDER" style={order(3)}>
        {head('SERVER LADDER')}
        {views ? <Empty label="NO LADDER POSITION" /> : <Scan label="QUERYING LADDER" />}
        {views ? <p class="ef-rk-note">Ranked games in Solo/Duo or Flex place this profile in a league.</p> : null}
      </section>
    );
  }
  const top = view.apex ? (view.position / view.total) * 100 : null;
  const mark = bandMark(view);
  const hours = hoursUntil(view.nextUpdate);
  const entry = entries[active];
  return (
    <section class="ef-dos-panel ef-rk-ladder" data-apex={String(view.apex)} data-tier={view.tier} data-code="RK-03 // LADDER" style={order(3)}>
      {head(view.apex ? 'SERVER LADDER' : 'LEAGUE STANDING')}
      {available.length > 1 ? (
        <div class="ef-rk-switch" role="group" aria-label="Queue">
          {available.map((q) => (
            <button type="button" key={q} aria-pressed={q === active} onClick={() => setQueue(q)}>
              {SHORT[q]}
            </button>
          ))}
        </div>
      ) : null}
      <div class="ef-rk-pos">
        <b>
          <i>#</i>
          {int.format(view.position)}
        </b>
        {view.delta ? (
          <em data-dir={view.delta > 0 ? 'up' : 'down'} title="Since the last ladder update">
            {`${view.delta > 0 ? '↑' : '↓'}${int.format(Math.abs(view.delta))}`}
          </em>
        ) : null}
        <span>{view.apex ? `OF ${int.format(view.total)} MASTER+ PLAYERS${server ? ` ON ${server}` : ''}` : `OF ${int.format(view.total)} IN YOUR ${tierLabel(view.tier, view.division).toUpperCase()} LEAGUE`}</span>
        <small>{top !== null ? `TOP ${dec(top)}% OF THE APEX LADDER · ${SHORT[active]}` : `${SHORT[active]} · SERVER LADDER POSITION STARTS AT MASTER`}</small>
      </div>
      {view.apex ? (
        <ol class="ef-rk-bands">
          {view.bands.map((b) => (
            <li key={b.tier} data-tier={b.tier} data-me={b.tier === view.tier ? 'true' : undefined}>
              <img src={crestUrl(b.tier)} alt="" />
              <span>
                <b>{BAND_NAME[b.tier]}</b>
                <small>{`${int.format(b.players)}${b.cutoff !== null ? ` · ${int.format(b.cutoff)} LP+` : ''}`}</small>
              </span>
              {b.tier === view.tier && mark !== null ? <i style={{ left: `${mark.toFixed(1)}%` }} /> : null}
            </li>
          ))}
        </ol>
      ) : null}
      <Distribution view={view} />
      <Goals view={view} entry={entry} />
      <ol class="ef-rk-near" aria-label="Nearby on the ladder">
        {view.neighbors.map((n) => {
          const wr = rate(n.wins, n.losses);
          return (
            <li key={n.position} data-me={n.me ? 'true' : undefined}>
              <span>{`#${int.format(n.position)}`}</span>
              <b>{n.me ? 'YOU' : `${signed(n.lp - view.lp)} LP`}</b>
              <small>{`${n.wins}W ${n.losses}L${wr !== null ? ` · ${wr}%` : ''}`}</small>
              <em>{`${int.format(n.lp)} LP`}</em>
            </li>
          );
        })}
      </ol>
      <p class="ef-rk-foot">
        <span>{hours ? `NEXT LADDER UPDATE IN ${hours}H` : view.apex ? 'LADDER UPDATES DAILY' : 'LEAGUE LP UPDATES AFTER EACH GAME'}</span>
        <span>NAMES WITHHELD</span>
      </p>
    </section>
  );
}

type SeasonsState = OpggSeasons | null | 'loading' | 'off';

function HistoryPanel({ seasons, stats, solo }: { seasons: SeasonsState; stats: RankedStats | null; solo: RankedEntry | undefined }) {
  const op = seasons && typeof seasons === 'object' ? seasons : null;
  const soloTier = rankedTier(solo);
  const current: SeasonRow | null = soloTier ? { label: 'NOW', tier: soloTier, division: divisionNumber(solo?.division), lp: solo?.leaguePoints ?? 0 } : null;
  const lastFromClient: SeasonRow[] = !op && solo?.previousSeasonEndTier ? [{ label: 'LAST', tier: solo.previousSeasonEndTier, division: divisionNumber(solo.previousSeasonEndDivision), lp: null }] : [];
  const past = op ? op.past : lastFromClient;
  const rows = [...(current ? [current] : []), ...past];
  const series = seasonSeries(rows.map((r) => ({ ...r, label: seasonName(r.label) })));
  const record = serviceRecord(op?.past ?? []);
  const highestEnd = tierLabel(stats?.highestPreviousSeasonEndTier, stats?.highestPreviousSeasonEndDivision);
  const peakNow = tierLabel(solo?.highestTier, solo?.highestDivision);
  const strip = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    if (strip.current) strip.current.scrollLeft = strip.current.scrollWidth;
  }, [rows.length]);
  return (
    <section class="ef-dos-panel ef-rk-history" data-code="RK-04 // ARCHIVE" style={order(4)}>
      <h4>
        SEASON HISTORY <small>{op ? `SOLO/DUO · ${op.past.length} PAST SEASONS · OP.GG${op.updated ? ` · ${ago(op.updated)}` : ''}` : `SOLO/DUO · RIOT CLIENT${seasons === 'off' ? ' · OP.GG OFF' : ''}`}</small>
      </h4>
      <div class="ef-rk-hist">
        <div class="ef-rk-hist-main">
          {seasons === 'loading' ? (
            <Scan label="CONTACTING OP.GG" />
          ) : series.length > 1 ? (
            <LadderChart points={series} kind="seasons" />
          ) : (
            <Empty label={seasons === 'off' ? 'OP.GG DATA OFF · CLIENT RECORD ONLY' : 'NO PAST SEASONS ON RECORD'} />
          )}
          {rows.length ? (
            <ol class="ef-rk-strip" ref={strip}>
              {[...rows].reverse().map((r, i) => (
                <li key={`${r.label}-${i}`} data-tier={r.tier ?? ''} data-now={r === current ? 'true' : undefined} title={r === current && op?.season ? op.season : undefined}>
                  <img src={crestUrl(r.tier!)} alt="" />
                  <small>{seasonName(r.label)}</small>
                  <b>{short(r.tier, r.division)}</b>
                  <em>{r.lp !== null && (APEX.has(r.tier!) || r === current) ? `${int.format(r.lp)} LP` : ' '}</em>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
        <dl class="ef-rk-record">
          <div>
            <dt>SEASONS RANKED</dt>
            <dd>{op ? record.seasons + (current ? 1 : 0) : '—'}</dd>
          </div>
          <div data-tier={record.best?.tier ?? stats?.highestPreviousSeasonEndTier ?? undefined}>
            <dt>BEST FINISH</dt>
            <dd>
              {record.best ? `${short(record.best.tier, record.best.division)}${record.best.lp !== null && APEX.has(record.best.tier!) ? ` ${int.format(record.best.lp)}` : ''}` : highestEnd || '—'}
              {record.best ? <small>{seasonName(record.best.label)}</small> : null}
            </dd>
          </div>
          <div>
            <dt>APEX FINISHES</dt>
            <dd>{op ? record.apex : '—'}</dd>
          </div>
          <div data-tier={solo?.highestTier || undefined}>
            <dt>PEAK THIS SEASON</dt>
            <dd>{peakNow || '—'}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function OthersPanel({ rows }: { rows: ReturnType<typeof otherQueues> }) {
  return (
    <section class="ef-dos-panel ef-rk-others" data-code="RK-05 // OTHER" style={order(5)}>
      <h4>
        OTHER QUEUES <small>THIS SEASON</small>
      </h4>
      <ul>
        {rows.map(({ q, e, label }) => (
          <li key={q} class="ef-rk-other" data-tier={e.tier}>
            <img src={crestUrl(e.tier!)} alt="" />
            <span>{label}</span>
            <b>{tierLabel(e.tier, e.division)}</b>
            <small>
              {`${e.leaguePoints ?? 0} LP · ${e.wins ?? 0}W ${e.losses ?? 0}L`}
              {e.provisionalGamesRemaining ? ` · ${t('rkPlacements').replace('{n}', String(e.provisionalGamesRemaining))}` : ''}
            </small>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RankedFile({ puuid, stats, queues, own = false }: { puuid: string; stats: RankedStats | null; queues: LolGameQueuesQueue[]; own?: boolean }) {
  const useOpgg = profilePrefs().opgg;
  const [views, setViews] = useState<Map<string, LadderView> | null>(null);
  const [server, setServer] = useState('');
  const [seasons, setSeasons] = useState<SeasonsState>(useOpgg ? 'loading' : 'off');
  useEffect(() => {
    let live = true;
    setViews(null);
    loadLadders(puuid)
      .then((v) => live && setViews(v))
      .catch(() => live && setViews(new Map()));
    return () => void (live = false);
  }, [puuid]);
  useEffect(() => {
    let live = true;
    void serverName().then((s) => live && setServer(s));
    return () => void (live = false);
  }, []);
  useEffect(() => {
    if (!useOpgg) {
      setSeasons('off');
      return;
    }
    let live = true;
    setSeasons('loading');
    void opggSeasons(puuid).then((s) => live && setSeasons(s));
    return () => void (live = false);
  }, [puuid, useOpgg]);
  const map = stats?.queueMap ?? {};
  const others = otherQueues(stats, queues);
  return (
    <div class="ef-rk" data-state={views ? 'ready' : 'loading'}>
      {MAIN.map(([q, key], i) => (
        <QueuePlate key={q} q={q} index={i + 1} label={t(key)} entry={map[q]} end={stats?.seasons?.[q]?.currentSeasonEnd} view={views?.get(q) ?? null} own={own} />
      ))}
      <LadderPanel views={views} entries={map} server={server} />
      <HistoryPanel seasons={seasons} stats={stats} solo={map.RANKED_SOLO_5x5} />
      {others.length ? <OthersPanel rows={others} /> : null}
    </div>
  );
}
