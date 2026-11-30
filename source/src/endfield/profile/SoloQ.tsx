import { useEffect, useState } from 'preact/hooks';
import type { Champion } from '../../data/gamedata';
import { t } from '../../i18n';
import type { Lcu } from '../../lcu';
import { tierLabel } from '../../screens/profile/data';
import { crestUrl } from '../../ui/Rank';
import { champIcon, clock, dec, int, pct, signed } from '../format';
import { opggSolo, type OpggSolo } from '../opgg';
import { ago, Empty, Scan } from './Dossier';
import { profilePrefs } from './prefs';
import { averages, byChampion, byRole, conditions, damageProfile, ladderLabel, loadSoloGames, lpSeries, lpTrend, performance, seasonSeries, streakOf, utility, winsVsLosses, type LadderPoint, type Mix, type SoloGame } from './soloqData';

export interface SoloEntry {
  tier?: string;
  division?: string;
  leaguePoints?: number;
  wins?: number;
  losses?: number;
  previousSeasonEndTier?: string;
  previousSeasonEndDivision?: string;
  highestTier?: string;
  highestDivision?: string;
  provisionalGamesRemaining?: number;
}

const APEX = new Set(['MASTER', 'GRANDMASTER', 'CHALLENGER']);
const ROMAN = ['', 'I', 'II', 'III', 'IV'];
const opggTier = (t: { tier: string | null; division: number | null } | null) => (t?.tier ? tierLabel(t.tier, t.division ? ROMAN[t.division] : undefined) : '');
const words = (code: string) => code.replace(/_/g, ' ');
const rate = (wins: number, games: number) => (games ? Math.round((wins / games) * 100) : 0);

function Rows({ rows }: { rows: Array<{ key: string; label: string; games: number; wins: number; extra?: string }> }) {
  return (
    <ul class="ef-sq-rows">
      {rows.map((r) => {
        const wr = rate(r.wins, r.games);
        return (
          <li key={r.key} data-good={wr >= 50 ? 'true' : 'false'}>
            <span>{r.label}</span>
            <small>{`${r.wins}W ${r.games - r.wins}L${r.extra ? ` · ${r.extra}` : ''}`}</small>
            <i style={{ '--w': `${wr}%` }} />
            <b>{`${wr}%`}</b>
          </li>
        );
      })}
    </ul>
  );
}

function RankPanel({ entry, games }: { entry: SoloEntry | null; games: SoloGame[] | null }) {
  const tier = entry?.tier && entry.tier !== 'NONE' ? entry.tier : '';
  const label = tier ? tierLabel(tier, entry?.division) : '';
  const lp = entry?.leaguePoints ?? 0;
  const wins = entry?.wins ?? 0;
  const losses = entry?.losses ?? 0;
  const peak = tierLabel(entry?.highestTier, entry?.highestDivision);
  const prev = tierLabel(entry?.previousSeasonEndTier, entry?.previousSeasonEndDivision);
  const streak = games ? streakOf(games) : null;
  const recent = games?.slice(0, 20) ?? [];
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="rank">
      <h4>
        SOLO / DUO <small>{`SEASON · ${wins}W ${losses}L`}</small>
      </h4>
      <div class="ef-sq-rank" data-tier={tier || 'UNRANKED'}>
        {tier ? <span class="ef-sq-crest" style={{ backgroundImage: `url("${crestUrl(tier)}")` }} /> : <span class="ef-sq-crest" />}
        <div>
          <b>{label || 'UNRANKED'}</b>
          <small>{tier ? `${lp} LP` : entry?.provisionalGamesRemaining ? `${entry.provisionalGamesRemaining} PLACEMENTS LEFT` : 'NO RANK THIS SEASON'}</small>
          {tier && !APEX.has(tier) ? (
            <span class="ef-sq-lp">
              <i style={{ width: `${Math.min(100, lp)}%` }} />
            </span>
          ) : null}
        </div>
      </div>
      <dl class="ef-dos-stats">
        <div>
          <dt>WIN RATE</dt>
          <dd>{wins + losses ? `${rate(wins, wins + losses)}%` : '—'}</dd>
        </div>
        <div>
          <dt>PEAK</dt>
          <dd>{peak || '—'}</dd>
        </div>
        <div>
          <dt>LAST SEASON</dt>
          <dd>{prev || '—'}</dd>
        </div>
      </dl>
      {recent.length ? (
        <div class="ef-sq-recent">
          <p>
            <small>{`LAST ${recent.length}`}</small>
            <b>{`${rate(recent.filter((g) => g.win).length, recent.length)}%`}</b>
            {streak && streak.n > 1 ? <em data-win={String(streak.win)}>{`${streak.n}${streak.win ? 'W' : 'L'} STREAK`}</em> : null}
            <small>{ago(recent[0]!.created + recent[0]!.minutes * 60000)}</small>
          </p>
          <div class="ef-dos-form" aria-label="Last games, oldest to newest">
            {[...recent].reverse().map((g) => (
              <i key={g.id} data-win={String(g.win)} />
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function CombatPanel({ games }: { games: SoloGame[] }) {
  const avg = averages(games);
  const cells: Array<[string, string]> = avg
    ? [
        ['K / D / A', `${dec(avg.k)} / ${dec(avg.d)} / ${dec(avg.a)}`],
        ['KDA', dec(avg.kda, 2)],
        ['CS / MIN', dec(avg.csMin)],
        ['GOLD / MIN', int.format(Math.round(avg.goldMin))],
        ['DMG / MIN', int.format(Math.round(avg.dmgMin))],
        ['TAKEN / MIN', int.format(Math.round(avg.takenMin))],
        ['VISION / MIN', dec(avg.visionMin, 2)],
        ['DMG / GOLD', dec(avg.dmgPerGold, 2)],
      ]
    : [];
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="combat">
      <h4>
        COMBAT <small>{avg ? `PER GAME · AVG ${clock(avg.minutes * 60)}` : 'PER GAME'}</small>
      </h4>
      {avg ? (
        <dl class="ef-sq-grid">
          {cells.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <Empty label="NO SOLO/DUO GAMES" />
      )}
    </section>
  );
}

function ContrastPanel({ games }: { games: SoloGame[] }) {
  const rows = winsVsLosses(games);
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="contrast">
      <h4>
        WINS VS LOSSES <small>WHAT CHANGES</small>
      </h4>
      {rows.length ? (
        <>
          <p class="ef-sq-legend">
            <span data-side="win">IN WINS</span>
            <span data-side="loss">IN LOSSES</span>
          </p>
          <ul class="ef-sq-vs">
            {rows.map((r) => {
              const total = r.win + r.loss;
              const share = total > 0 ? r.win / total : 0.5;
              const fmt = (v: number) => (r.digits ? dec(v, r.digits) : int.format(Math.round(v)));
              return (
                <li key={r.label} data-better={(r.lowerIsBetter ? r.win < r.loss : r.win > r.loss) ? 'win' : 'loss'}>
                  <b>{fmt(r.win)}</b>
                  <span class="ef-sq-tug" style={{ '--a': `${(share * 100).toFixed(2)}%` }}>
                    <i />
                  </span>
                  <b>{fmt(r.loss)}</b>
                  <small>{r.label}</small>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <Empty label={games.length ? 'NEEDS WINS AND LOSSES' : 'NO SOLO/DUO GAMES'} />
      )}
    </section>
  );
}

function ChampionsPanel({ games, champions, season }: { games: SoloGame[]; champions: Map<number, Champion>; season: OpggSolo | null }) {
  const fromSeason = !!season?.champs.length;
  const rows = fromSeason
    ? season!.champs.slice(0, 5).map((c) => ({ id: c.id, games: c.games, wins: c.wins, line: `${c.games}G · ${dec(c.kda)} KDA · ${dec(c.csMin)} CS${c.opScore !== null ? ` · OP ${dec(c.opScore)}` : ''}` }))
    : byChampion(games).map((c) => ({ id: c.id, games: c.games, wins: c.wins, line: `${c.games}G · ${dec(c.kda)} KDA · ${dec(c.csMin)} CS` }));
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="champions">
      <h4>
        OPERATORS <small>{fromSeason ? `${season!.season ? `${season!.season} · ` : ''}${season!.championGames} GAMES · OP.GG` : `SOLO/DUO · LAST ${games.length}`}</small>
      </h4>
      <ul class="ef-dos-list">
        {rows.length ? (
          rows.map((c) => {
            const champ = champions.get(c.id);
            const wr = rate(c.wins, c.games);
            return (
              <li key={c.id}>
                <img src={champ?.icon || champIcon(c.id)} alt="" />
                <span class="ef-dos-name">
                  <b>{champ?.name ?? `#${c.id}`}</b>
                  <small>{c.line}</small>
                </span>
                <span class="ef-dos-rate">
                  <b>{`${wr}%`}</b>
                  <i style={{ '--w': `${wr}%` }} />
                </span>
              </li>
            );
          })
        ) : (
          <Empty label="NO SOLO/DUO GAMES" />
        )}
      </ul>
    </section>
  );
}

function LadderChart({ points, kind }: { points: LadderPoint[]; kind: 'games' | 'seasons' }) {
  const values = points.map((p) => p.v);
  let lo = Math.floor(Math.min(...values) / 100) * 100;
  let hi = Math.ceil(Math.max(...values) / 100) * 100;
  if (hi - lo < 200) {
    lo = Math.max(0, Math.floor(((lo + hi) / 2 - 100) / 100) * 100);
    hi = lo + 200;
  }
  const step = hi - lo > 1200 ? 400 : hi - lo > 600 ? 200 : 100;
  const lines: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) lines.push(v);
  const x = (i: number) => (points.length === 1 ? 50 : (i / (points.length - 1)) * 100);
  const y = (v: number) => 100 - ((v - lo) / (hi - lo)) * 100;
  return (
    <div class="ef-sq-chart" data-kind={kind}>
      {lines.map((v) => (
        <span key={v} class="ef-sq-chart-line" style={{ top: `${y(v).toFixed(2)}%` }}>
          <small>{ladderLabel(v)}</small>
        </span>
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points={points.map((p, i) => `${x(i).toFixed(2)},${y(p.v).toFixed(2)}`).join(' ')} vector-effect="non-scaling-stroke" />
      </svg>
      {points.map((p, i) => (
        <i key={i} data-win={p.win === undefined ? undefined : String(p.win)} style={{ left: `${x(i).toFixed(2)}%`, top: `${y(p.v).toFixed(2)}%` }} title={p.label} />
      ))}
      {kind === 'seasons' && points.length > 1 ? (
        <p class="ef-sq-chart-x">
          <span>{points[0]!.name}</span>
          <span>{points[points.length - 1]!.name}</span>
        </p>
      ) : null}
    </div>
  );
}

function LpPanel({ solo }: { solo: OpggSolo }) {
  const lp = lpTrend(solo.games);
  const top = lp ? Math.max(1, ...lp.changes.map((v) => Math.abs(v))) : 1;
  const series = lpSeries(solo.games);
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="lp">
      <h4>
        {`LP${solo.season ? ` · ${solo.season}` : ''}`} <small>{lp ? `LAST ${lp.games} GAMES · OP.GG` : 'OP.GG'}</small>
      </h4>
      {lp ? (
        <>
          <div class="ef-dos-big" data-sign={lp.net > 0 ? 'up' : lp.net < 0 ? 'down' : 'even'}>
            <b>
              {signed(lp.net)}
              <i>LP</i>
            </b>
            <span>NET</span>
          </div>
          <dl class="ef-dos-stats">
            <div>
              <dt>AVG GAIN</dt>
              <dd>{lp.gain !== null ? signed(Math.round(lp.gain)) : '—'}</dd>
            </div>
            <div>
              <dt>AVG LOSS</dt>
              <dd>{lp.loss !== null ? signed(Math.round(lp.loss)) : '—'}</dd>
            </div>
            <div>
              <dt>GAIN : LOSS</dt>
              <dd>{lp.gain !== null && lp.loss ? dec(lp.gain / Math.abs(lp.loss), 2) : '—'}</dd>
            </div>
          </dl>
          {series.length > 1 ? (
            <LadderChart points={series} kind="games" />
          ) : (
            <div class="ef-sq-lpbars" aria-label="LP per game, oldest to newest">
              {lp.changes.map((v, i) => (
                <i key={i} data-up={v >= 0 ? 'true' : 'false'} style={{ '--h': `${Math.round((Math.abs(v) / top) * 100)}%` }} title={`${signed(v)} LP`} />
              ))}
            </div>
          )}
        </>
      ) : (
        <Empty label="NO LP DATA" />
      )}
    </section>
  );
}

function PerformancePanel({ solo }: { solo: OpggSolo }) {
  const p = performance(solo.games);
  const cells: Array<[string, string]> = p
    ? [
        ['KILL PART.', pct(p.kp)],
        ['DMG SHARE', pct(p.dmgShare)],
        ['GOLD SHARE', pct(p.goldShare)],
        ['VISION SHARE', pct(p.visionShare)],
        ['TAKEN SHARE', pct(p.takenShare)],
        ['DEATH SHARE', pct(p.deathShare)],
        ['LANE SCORE', p.laneScore !== null ? String(Math.round(p.laneScore)) : '—'],
        ['LOBBY RANK', p.opRank !== null ? `#${dec(p.opRank)}` : '—'],
      ]
    : [];
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="performance">
      <h4>
        PERFORMANCE <small>{`OP.GG${solo.updated ? ` · ${ago(solo.updated)}` : ''}`}</small>
      </h4>
      {p ? (
        <>
          <div class="ef-dos-big">
            <b>{dec(p.opScore)}</b>
            <span>OP SCORE</span>
          </div>
          <dl class="ef-sq-grid" data-cols="3">
            {cells.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p class="ef-sq-tags">
            {p.strongEarly !== null ? <span data-tone={p.strongEarly >= 0.5 ? 'up' : 'down'}>{`STRONG EARLY ${pct(p.strongEarly)}`}</span> : null}
            {p.strongLate !== null ? <span data-tone={p.strongLate >= 0.5 ? 'up' : 'down'}>{`STRONG LATE ${pct(p.strongLate)}`}</span> : null}
            {p.mvp ? <span data-tone="up">{`MVP ×${p.mvp}`}</span> : null}
            {p.ace ? <span>{`ACE ×${p.ace}`}</span> : null}
            {p.keywords.map(([k, n]) => (
              <span key={k}>{`${words(k)} ×${n}`}</span>
            ))}
            {p.lobby ? <span>{`LOBBY ${opggTier(p.lobby)}`}</span> : null}
          </p>
        </>
      ) : (
        <Empty label="NO OP.GG GAMES" />
      )}
    </section>
  );
}

function SeasonsPanel({ solo, entry }: { solo: OpggSolo; entry: SoloEntry | null }) {
  const current = solo.league?.tier ? { label: solo.season ?? 'NOW', tier: solo.league.tier, division: solo.league.division, lp: solo.league.lp } : null;
  const rows = [...(current ? [current] : []), ...solo.past];
  const series = seasonSeries(rows.slice(0, 12));
  const peak = tierLabel(entry?.highestTier, entry?.highestDivision);
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="seasons">
      <h4>
        SEASONS <small>{peak ? `PEAK THIS SEASON · ${peak}` : 'OP.GG'}</small>
      </h4>
      {series.length > 1 ? <LadderChart points={series} kind="seasons" /> : null}
      {rows.length ? (
        <ul class="ef-sq-seasons">
          {rows.slice(0, 7).map((r, i) => (
            <li key={`${r.label}-${i}`} data-now={i === 0 && current ? 'true' : undefined}>
              <img src={crestUrl(r.tier!)} alt="" />
              <span>{r.label}</span>
              <b>{opggTier(r)}</b>
            </li>
          ))}
        </ul>
      ) : (
        <Empty label="NO PAST SEASONS" />
      )}
    </section>
  );
}

const TYPES = ['phys', 'magic', 'true'] as const;

function DamagePanel({ games, solo }: { games: SoloGame[]; solo: OpggSolo | null }) {
  const d = damageProfile(games);
  const lobby = solo ? performance(solo.games) : null;
  if (!d) {
    return (
      <section class="ef-dos-panel ef-sq-panel" data-kind="damage">
        <h4>
          DAMAGE <small>PER MIN</small>
        </h4>
        <Empty label="NO DAMAGE DATA" />
      </section>
    );
  }
  const scale = Math.max(1, d.dealtMin, d.takenMin + d.mitigatedMin);
  const width = (v: number) => `${((v / scale) * 100).toFixed(2)}%`;
  const segs = (mix: Mix | null, total: number) =>
    mix ? TYPES.map((t) => (mix[t] > 0 ? <i key={t} data-t={t} style={{ width: width(total * mix[t]) }} title={`${t.toUpperCase()} ${pct(mix[t])}`} /> : null)) : <i data-t="all" style={{ width: width(total) }} />;
  const mixLine = (mix: Mix | null) =>
    mix ? (
      <small class="ef-pgr-mix">
        {TYPES.filter((t) => mix[t] > 0).map((t) => (
          <span key={t} data-t={t}>
            {pct(mix[t])}
          </span>
        ))}
      </small>
    ) : null;
  const cells: Array<[string, string]> = [
    ['DMG / LIFE', int.format(Math.round(d.perLife))],
    ['MITIGATED / MIN', int.format(Math.round(d.mitigatedMin))],
    ['HEALED / MIN', int.format(Math.round(d.healMin))],
  ];
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="damage">
      <h4>
        DAMAGE <small>{`LAST ${games.length} · PER MIN`}</small>
      </h4>
      <div class="ef-dos-big">
        <b>
          {dec(d.conv, 2)}
          <i>×</i>
        </b>
        <span>DEALT ÷ TAKEN</span>
      </div>
      <p class="ef-pgr-say">
        {d.conv >= 1 ? (
          <>
            You deal <b>{dec(d.conv, 2)}</b> damage to champions for every 1 you take.
          </>
        ) : (
          <>
            You take <b>{dec(1 / d.conv, 2)}</b> damage for every 1 you deal to champions.
          </>
        )}
      </p>
      <div class="ef-pgr-bars">
        <div class="ef-pgr-bar">
          <span>DEALT</span>
          <div class="ef-pgr-track">{segs(d.dealt, d.dealtMin)}</div>
          <b>{int.format(Math.round(d.dealtMin))}</b>
          {mixLine(d.dealt)}
        </div>
        <div class="ef-pgr-bar">
          <span>TAKEN</span>
          <div class="ef-pgr-track">
            {segs(d.taken, d.takenMin)}
            {d.mitigatedMin > 0 ? <i data-t="mitig" style={{ width: width(d.mitigatedMin) }} title={`SELF-MITIGATED ${int.format(Math.round(d.mitigatedMin))}`} /> : null}
          </div>
          <b>{int.format(Math.round(d.takenMin))}</b>
          {mixLine(d.taken)}
        </div>
      </div>
      <ul class="ef-pgr-legend">
        <li data-t="phys">PHYSICAL</li>
        <li data-t="magic">MAGIC</li>
        <li data-t="true">TRUE</li>
        {d.mitigatedMin > 0 ? <li data-t="mitig">MITIGATED</li> : null}
      </ul>
      <dl class="ef-sq-grid" data-cols="3">
        {cells.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {lobby && (lobby.lobbyConv !== null || lobby.convRank !== null) ? (
        <p class="ef-sq-tags">
          {lobby.lobbyConv !== null ? <span>{`LOBBY AVG ${dec(lobby.lobbyConv, 2)}×`}</span> : null}
          {lobby.convRank !== null ? <span data-tone={lobby.convRank <= 5 ? 'up' : 'down'}>{`AVG #${dec(lobby.convRank)} OF 10`}</span> : null}
        </p>
      ) : null}
    </section>
  );
}

function UtilityPanel({ games }: { games: SoloGame[] }) {
  const u = utility(games);
  const cells: Array<[string, string]> = u
    ? [
        ['CC SCORE / GAME', int.format(Math.round(u.ccPerGame))],
        ['OBJ. DMG / MIN', int.format(Math.round(u.objMin))],
        ['TOWER DMG / MIN', int.format(Math.round(u.turretMin))],
        ['TOWERS / GAME', dec(u.turretsPerGame)],
        ['WARDS / MIN', dec(u.wardsMin, 2)],
        ['WARD KILLS / MIN', dec(u.wardKillsMin, 2)],
        ['CONTROL / GAME', dec(u.controlPerGame)],
      ]
    : [];
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="utility">
      <h4>
        MAP & UTILITY <small>{`LAST ${games.length}`}</small>
      </h4>
      {u ? (
        <dl class="ef-sq-grid">
          {cells.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <Empty label="NO SOLO/DUO GAMES" />
      )}
    </section>
  );
}

function RolesPanel({ games }: { games: SoloGame[] }) {
  const rows = byRole(games);
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="roles">
      <h4>
        ROLES <small>WIN RATE · KDA</small>
      </h4>
      {rows.length ? <Rows rows={rows.map((r) => ({ key: r.lane, label: t(r.lane).toUpperCase(), games: r.games, wins: r.wins, extra: `${dec(r.kda)} KDA` }))} /> : <Empty label="NO ROLE DATA" />}
    </section>
  );
}

function ConditionsPanel({ games }: { games: SoloGame[] }) {
  const rows = conditions(games);
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="conditions">
      <h4>
        CONDITIONS <small>WHEN YOU WIN</small>
      </h4>
      {rows.length ? <Rows rows={rows} /> : <Empty label="NO SOLO/DUO GAMES" />}
    </section>
  );
}

function useChampions(lcu: Lcu): Map<number, Champion> {
  const [map, setMap] = useState<Map<number, Champion>>(new Map());
  useEffect(() => {
    let live = true;
    void lcu.game.champions().then((m) => live && setMap(m));
    return () => void (live = false);
  }, [lcu]);
  return map;
}

export function SoloQ({ lcu, puuid, entry }: { lcu: Lcu; puuid: string; entry: SoloEntry | null }) {
  const champions = useChampions(lcu);
  const useOpgg = profilePrefs().opgg;
  const [games, setGames] = useState<SoloGame[] | null>(null);
  const [solo, setSolo] = useState<OpggSolo | null | 'loading'>(useOpgg ? 'loading' : null);
  useEffect(() => {
    let live = true;
    setGames(null);
    loadSoloGames(puuid, (partial) => live && setGames(partial))
      .then((list) => live && setGames(list))
      .catch(() => live && setGames([]));
    return () => void (live = false);
  }, [puuid]);
  useEffect(() => {
    if (!useOpgg) {
      setSolo(null);
      return;
    }
    let live = true;
    setSolo('loading');
    void opggSolo(puuid).then((data) => live && setSolo(data));
    return () => void (live = false);
  }, [puuid, useOpgg]);
  const season = solo === 'loading' ? null : solo;
  const waiting = (kind: string) => (
    <section class="ef-dos-panel ef-sq-panel" data-kind={kind}>
      <Scan label="CONTACTING OP.GG" />
    </section>
  );
  return (
    <div class="ef-sq" data-state={games ? 'ready' : 'loading'} data-opgg={!useOpgg ? 'off' : solo === 'loading' ? 'loading' : solo ? 'ready' : 'none'}>
      <RankPanel entry={entry} games={games} />
      {solo === 'loading' ? waiting('lp') : season ? <LpPanel solo={season} /> : null}
      {games ? (
        <>
          <CombatPanel games={games} />
          <DamagePanel games={games} solo={season} />
          {solo === 'loading' ? waiting('performance') : season ? <PerformancePanel solo={season} /> : null}
          <ContrastPanel games={games} />
          <ChampionsPanel games={games} champions={champions} season={season} />
          <UtilityPanel games={games} />
          <RolesPanel games={games} />
          <ConditionsPanel games={games} />
          {season ? <SeasonsPanel solo={season} entry={entry} /> : null}
        </>
      ) : (
        <section class="ef-dos-panel ef-sq-panel" data-kind="wait">
          <Scan label="SCANNING SOLO/DUO DATA" />
        </section>
      )}
    </div>
  );
}
