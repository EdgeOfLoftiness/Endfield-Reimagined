import { useEffect, useState } from 'preact/hooks';
import { request } from '../../lcu/request';
import { getJson } from '../../screens/profile/data';
import { big, clock, dec, int, pct } from '../format';
import { forgetMissing, loadRoflGames, REPLAY_LINK, roflName, type RoflGame } from '../rofl';
import type { RuneInfo } from '../runes';
import { YieldList, yieldValue } from '../RuneYield';
import { Empty, Scan } from './Dossier';
import { comms, itemDamage, joinRofl, laning, mechanics, objectives, replayContrast, runeReport, sustain, uptime, warding, type Joined } from './replayData';
import type { SoloGame } from './soloqData';
import { Bars, Cells, rate, Rows, VsList } from './soloqUi';

export interface RoflState {
  map: Map<number, RoflGame>;
  reading: [number, number] | null;
}

export function useRofl(games: SoloGame[] | null, puuid: string, enabled: boolean) {
  const [state, setState] = useState<RoflState>({
    map: new Map(),
    reading: null,
  });
  const [nonce, setNonce] = useState(0);
  const key = games ? games.map((g) => g.id).join(',') : '';
  useEffect(() => {
    if (!enabled || !games?.length) {
      setState({ map: new Map(), reading: null });
      return;
    }
    let live = true;
    setState((s) => ({ ...s, reading: [0, games.length] }));
    void loadRoflGames(
      games.map((g) => ({ id: g.id, platform: g.platform })),
      puuid,
      (done, total) => live && setState((s) => ({ ...s, reading: [done, total] })),
      () => live,
    ).then((map) => live && setState({ map, reading: null }));
    return () => void (live = false);
  }, [key, puuid, enabled, nonce]);
  return { ...state, refresh: () => setNonce((n) => n + 1) };
}

const patchOf = (v: string) => v.split('.').slice(0, 2).join('.');
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const BUSY = new Set(['checking', 'found', 'downloading']);
export const DOWNLOAD_POLL_MS = 1000;
const DOWNLOAD_LIMIT_MS = 180000;

interface ReplayConfig {
  gameVersion?: string;
  isReplaysEnabled?: boolean;
}
interface ReplayMeta {
  state?: string;
  downloadProgress?: number;
}

async function replayState(g: SoloGame, current: string): Promise<string> {
  const body: Record<string, unknown> = {
    gameVersion: g.version || current,
    gameType: 'MATCHED_GAME',
    queueId: 420,
  };
  await request('POST', `/lol-replays/v2/metadata/${g.id}/create`, body).catch(() => null);
  return (await getJson<ReplayMeta>(`/lol-replays/v1/metadata/${g.id}`))?.state ?? 'error';
}

async function downloadReplay(id: number, onProgress: (p: number | null) => void, alive: () => boolean): Promise<string> {
  await request('POST', `/lol-replays/v1/rofls/${id}/download`, {
    componentType: 'replay-button_match-history',
  }).catch(() => null);
  const start = Date.now();
  for (;;) {
    await wait(DOWNLOAD_POLL_MS);
    if (!alive()) return 'cancelled';
    const m = await getJson<ReplayMeta>(`/lol-replays/v1/metadata/${id}`);
    const state = m?.state ?? 'error';
    const early = state === 'download' && Date.now() - start < 5 * DOWNLOAD_POLL_MS;
    if (BUSY.has(state) || early) {
      const p = m?.downloadProgress;
      onProgress(state === 'downloading' && typeof p === 'number' && p >= 0 && p <= 100 ? p : null);
      if (Date.now() - start > DOWNLOAD_LIMIT_MS) return 'timeout';
      continue;
    }
    return state;
  }
}

interface Scanned {
  enabled: boolean;
  path: string;
  states: Map<number, string>;
}

export function ArchivePanel({ games, puuid, rofl, reading, onFound }: { games: SoloGame[]; puuid: string; rofl: Map<number, RoflGame>; reading: [number, number] | null; onFound: () => void }) {
  const [scan, setScan] = useState<Scanned | null>(null);
  const [job, setJob] = useState<{
    at: number;
    of: number;
    progress: number | null;
    failed: number;
  } | null>(null);
  const [broken, setBroken] = useState(false);
  const missingIds = games
    .filter((g) => !rofl.has(g.id))
    .map((g) => g.id)
    .join(',');
  useEffect(() => {
    if (reading) return;
    let live = true;
    void (async () => {
      const [config, path] = await Promise.all([getJson<ReplayConfig>('/lol-replays/v1/configuration'), getJson<string>('/lol-replays/v1/rofls/path')]);
      const states = new Map<number, string>();
      const current = config?.gameVersion ?? '';
      if (config?.isReplaysEnabled) {
        for (const g of games) {
          if (!live) return;
          if (rofl.has(g.id)) continue;
          if (!current || !g.version || patchOf(g.version) !== patchOf(current)) states.set(g.id, 'expired');
          else states.set(g.id, await replayState(g, current));
        }
      }
      if (live)
        setScan({
          enabled: !!config?.isReplaysEnabled,
          path: typeof path === 'string' ? path : '',
          states,
        });
    })();
    return () => void (live = false);
  }, [missingIds, !!reading]);
  useEffect(() => {
    if (scan && [...scan.states.values()].includes('watch')) setBroken(true);
  }, [scan]);
  const downloadable = scan ? games.filter((g) => ['download', 'retryDownload'].includes(scan.states.get(g.id) ?? '')) : [];
  const expired = scan ? [...scan.states.values()].filter((s) => s === 'expired' || s === 'missingOrExpired' || s === 'lost').length : 0;
  const start = () => {
    if (job || !downloadable.length) return;
    let failed = 0;
    void (async () => {
      for (let i = 0; i < downloadable.length; i++) {
        const g = downloadable[i]!;
        setJob({ at: i, of: downloadable.length, progress: null, failed });
        const state = await downloadReplay(
          g.id,
          (p) => setJob({ at: i, of: downloadable.length, progress: p, failed }),
          () => true,
        );
        if (state !== 'watch') {
          failed++;
          continue;
        }
        forgetMissing(roflName(g.platform, g.id));
        const got = await loadRoflGames([{ id: g.id, platform: g.platform }], puuid);
        if (!got.has(g.id)) setBroken(true);
      }
      setJob(null);
      onFound();
    })();
  };
  const read = rofl.size;
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="archive" data-src="rofl">
      <h4>
        REPLAY ARCHIVE <small>.ROFL · YOUR GAMES</small>
      </h4>
      <div class="ef-dos-big">
        <b>
          {read}
          <i>{`/${games.length}`}</i>
        </b>
        <span>GAMES WITH REPLAY DATA</span>
      </div>
      {reading ? <Scan label={`READING REPLAYS ${reading[0]}/${reading[1]}`} /> : null}
      <Cells
        cols={3}
        cells={[
          ['READ', String(read)],
          ['DOWNLOADABLE', scan ? String(downloadable.length) : '…'],
          ['OLDER PATCH', scan ? String(expired) : '…'],
        ]}
      />
      {job ? (
        <div class="ef-sq-job">
          <span>{`DOWNLOADING ${job.at + 1}/${job.of}${job.progress !== null ? ` · ${Math.round(job.progress)}%` : ''}`}</span>
          <i
            style={{
              '--w': `${(((job.at + (job.progress ?? 0) / 100) / job.of) * 100).toFixed(1)}%`,
            }}
          />
        </div>
      ) : downloadable.length ? (
        <button type="button" class="ef-sq-action" onClick={start}>
          {`DOWNLOAD ${downloadable.length} REPLAY${downloadable.length === 1 ? '' : 'S'}`}
          <small>{`~${downloadable.length * 15} MB · CURRENT PATCH ONLY`}</small>
        </button>
      ) : null}
      {broken ? (
        <p class="ef-sq-note" data-tone="warn">
          {`The client has replays this page cannot read. Link your replays folder as plugins\\${REPLAY_LINK}:`}
          <code>{`mklink /J "<Pengu Loader>\\plugins\\${REPLAY_LINK}" "${(scan?.path || '<replays folder>').replace(/\//g, '\\')}"`}</code>
          {window.openPluginsFolder ? (
            <button type="button" onClick={() => window.openPluginsFolder?.()}>
              OPEN PLUGINS FOLDER
            </button>
          ) : null}
        </p>
      ) : (
        <p class="ef-sq-note">Replays carry the full end-of-game record: pings, ability casts, plates, healing on allies, time dead. Riot only serves replays of the current patch.</p>
      )}
      {scan && !scan.enabled ? (
        <p class="ef-sq-note" data-tone="warn">
          Replays are turned off in the client.
        </p>
      ) : null}
    </section>
  );
}

const head = (title: string, list: Joined[], extra?: string) => (
  <h4>
    {title} <small>{`${extra ? `${extra} · ` : ''}${list.length} REPLAY${list.length === 1 ? '' : 'S'}`}</small>
  </h4>
);

export function CommsPanel({ list }: { list: Joined[] }) {
  const c = comms(list);
  if (!c) return null;
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="comms" data-src="rofl">
      {head('COMMS', list, 'PINGS')}
      <div class="ef-dos-big">
        <b>{dec(c.perGame, 1)}</b>
        <span>{`PINGS / GAME · ${dec(c.perMin, 2)} / MIN`}</span>
      </div>
      <Bars rows={c.types.slice(0, 6).map((t) => ({ label: t.label, value: t.perGame }))} />
      <p class="ef-sq-tags">
        {c.winPerGame !== null ? <span>{`WINS ${dec(c.winPerGame)} / GAME`}</span> : null}
        {c.lossPerGame !== null ? <span>{`LOSSES ${dec(c.lossPerGame)} / GAME`}</span> : null}
        {c.oppPerGame !== null ? <span>{`LANE OPP. ${dec(c.oppPerGame)} / GAME`}</span> : null}
        <span data-tone={c.mutedBy > 0.5 ? 'down' : undefined}>{`MUTED BY ${dec(c.mutedBy)} / GAME`}</span>
        {c.muted > 0 ? <span>{`YOU MUTED ${dec(c.muted)} / GAME`}</span> : null}
      </p>
    </section>
  );
}

export function MechanicsPanel({ list }: { list: Joined[] }) {
  const m = mechanics(list);
  if (!m) return null;
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="mechanics" data-src="rofl">
      {head('MECHANICS', list, 'CASTS')}
      <div class="ef-dos-big">
        <b>{dec(m.castsMin, 1)}</b>
        <span>{`ABILITY CASTS / MIN${m.oppCastsMin !== null ? ` · LANE OPP. ${dec(m.oppCastsMin, 1)}` : ''}`}</span>
      </div>
      <Bars
        digits={0}
        rows={m.keys.map((k) => ({
          label: k.key,
          value: k.perGame,
          note: `${dec(k.perMin, 2)}/MIN`,
        }))}
      />
      <Cells
        cols={3}
        cells={[...m.spells.slice(0, 2).map((s): [string, string] => [`${s.name} / GAME`, dec(s.perGame)]), ['EARLY HITS', dec(m.hitsEarly)], ['IMMOBILIZE', dec(m.immobilize)], ['CC DEALT', `${int.format(Math.round(m.ccChamps))} S`, 'SECONDS OF CROWD CONTROL ON CHAMPIONS / GAME']]}
      />
    </section>
  );
}

export function LaningPanel({ list }: { list: Joined[] }) {
  const l = laning(list);
  if (!l) return null;
  const hasOpp = l.rows.some((r) => r.opp !== null);
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="laning" data-src="rofl">
      {head('LANE PRESSURE', list, 'PER GAME')}
      <ul class="ef-sq-duel">
        <li data-head="">
          <small />
          <b>YOU</b>
          {hasOpp ? <b>LANE OPP.</b> : null}
        </li>
        {l.rows.map((r) => {
          const fmt = (v: number) => (r.digits ? dec(v, r.digits) : int.format(Math.round(v)));
          const better = r.opp === null || Math.abs(r.me - r.opp) < 1e-9 ? 'even' : (r.lowerIsBetter ? r.me < r.opp : r.me > r.opp) ? 'me' : 'opp';
          return (
            <li key={r.label} data-better={better}>
              <small>{r.lowerIsBetter ? `${r.label} ↓` : r.label}</small>
              <b>{fmt(r.me)}</b>
              {hasOpp ? <b>{r.opp === null ? '—' : fmt(r.opp)}</b> : null}
            </li>
          );
        })}
      </ul>
      {l.splits.length ? <Rows rows={l.splits} /> : null}
    </section>
  );
}

export function ReplayObjectivesPanel({ list }: { list: Joined[] }) {
  const o = objectives(list);
  if (!o) return null;
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="robjectives" data-src="rofl">
      {head('OBJECTIVES', list, o.steals ? `${o.steals} STEAL${o.steals === 1 ? '' : 'S'}` : undefined)}
      <Cells cells={o.cells.map(([k, unit, v, d, title]): [string, string, string?] => [`${k}${unit === 'PER MIN' ? ' / MIN' : ''}`, d ? dec(v, d) : int.format(Math.round(v)), title])} />
      {o.splits.length ? <Rows rows={o.splits} /> : null}
    </section>
  );
}

export function HealingPanel({ list }: { list: Joined[] }) {
  const s = sustain(list);
  if (!s) return null;
  const scale = Math.max(1, s.selfMin + s.allyMin + s.shieldMin);
  const w = (v: number) => `${((v / scale) * 100).toFixed(2)}%`;
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="healing" data-src="rofl">
      {head('HEALING', list, 'PER MIN')}
      <div class="ef-dos-big">
        <b>{pct(s.allyShare)}</b>
        <span>OF YOUR HEALING WENT TO ALLIES</span>
      </div>
      <div class="ef-pgr-bars">
        <div class="ef-pgr-bar">
          <span>TOTAL</span>
          <div class="ef-pgr-track">
            {s.selfMin > 0 ? <i data-t="self" style={{ width: w(s.selfMin) }} title={`SELF ${int.format(Math.round(s.selfMin))}/MIN`} /> : null}
            {s.allyMin > 0 ? <i data-t="ally" style={{ width: w(s.allyMin) }} title={`ALLIES ${int.format(Math.round(s.allyMin))}/MIN`} /> : null}
            {s.shieldMin > 0 ? <i data-t="shield" style={{ width: w(s.shieldMin) }} title={`SHIELDS ${int.format(Math.round(s.shieldMin))}/MIN`} /> : null}
          </div>
          <b>{int.format(Math.round(s.selfMin + s.allyMin + s.shieldMin))}</b>
        </div>
      </div>
      <ul class="ef-pgr-legend">
        <li data-t="self">SELF</li>
        <li data-t="ally">ALLIES</li>
        <li data-t="shield">SHIELDS</li>
      </ul>
      <Cells
        cells={[
          ['SELF HEAL / MIN', int.format(Math.round(s.selfMin))],
          ['ALLY HEAL / MIN', int.format(Math.round(s.allyMin))],
          ['ALLY SHIELD / MIN', int.format(Math.round(s.shieldMin))],
          ['LANE OPP. ALLY H+S', s.oppAllyMin !== null ? int.format(Math.round(s.oppAllyMin)) : '—'],
          ['UNITS HEALED', dec(s.units)],
          ['PICKUP HEAL / GAME', int.format(Math.round(s.pickups))],
        ]}
      />
    </section>
  );
}

export function UptimePanel({ list }: { list: Joined[] }) {
  const u = uptime(list);
  if (!u) return null;
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="uptime" data-src="rofl">
      {head('UPTIME', list)}
      <div class="ef-dos-big">
        <b>{pct(u.deadShare, 1)}</b>
        <span>{`OF THE GAME DEAD · ${clock(u.deadPerGame)} / GAME`}</span>
      </div>
      <Cells
        cells={[
          ['LONGEST LIFE', clock(u.longestLife)],
          ['LATENCY', u.latency !== null ? `${Math.round(u.latency)} MS` : '—'],
          ['DISCONNECTED', u.disconnected ? clock(u.disconnected) : '0:00'],
          ['AFK GAMES', String(u.afk)],
        ]}
      />
      {u.splits.length ? <Rows rows={u.splits} /> : null}
    </section>
  );
}

export function WardingPanel({ list }: { list: Joined[] }) {
  const w = warding(list);
  if (!w) return null;
  const share = (v: number | null) => (v === null ? '—' : pct(v));
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="rvision" data-src="rofl">
      {head('WARDING', list, "RIOT'S COUNT")}
      <div class="ef-dos-big">
        <b>{share(w.usefulShare)}</b>
        <span>OF YOUR WARDS COUNTED AS USEFUL</span>
      </div>
      <Cells
        cells={[
          ['WARDS / GAME', dec(w.placed)],
          ['USEFUL / GAME', dec(w.useful)],
          ['CONTROL / GAME', dec(w.control)],
          ['USEFUL CONTROL', share(w.usefulControlShare)],
          ['BOUGHT / GAME', dec(w.bought)],
          ['LANE OPP. USEFUL', share(w.oppUsefulShare)],
        ]}
      />
    </section>
  );
}

export function ItemsPanel({ list }: { list: Joined[] }) {
  const d = itemDamage(list);
  if (!d) return null;
  const n = (v: number | null) => (v === null ? '—' : int.format(Math.round(v)));
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="ritems" data-src="rofl">
      {head('ITEM DAMAGE', list)}
      <div class="ef-dos-big">
        <b>{d.share === null ? '—' : pct(d.share)}</b>
        <span>OF YOUR CHAMPION DAMAGE CAME FROM ITEMS</span>
      </div>
      <Cells
        cells={[
          ['YOU / GAME', n(d.perGame)],
          ['LANE OPP. / GAME', n(d.oppPerGame)],
          ['IN WINS / GAME', n(d.winPerGame)],
          ['IN LOSSES / GAME', n(d.lossPerGame)],
        ]}
      />
      <p class="ef-sq-note">Damage to champions dealt with items, as Riot counts it for its missions.</p>
    </section>
  );
}

export function ReplayContrastPanel({ list }: { list: Joined[] }) {
  const rows = replayContrast(list);
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="rcontrast" data-src="rofl">
      {head('WINS VS LOSSES', list, 'REPLAYS')}
      {rows.length ? <VsList rows={rows} /> : <Empty label="NEEDS WINS AND LOSSES" />}
    </section>
  );
}

export function RunesPanel({ games, rofl, info }: { games: SoloGame[]; rofl: Map<number, RoflGame>; info: Map<number, RuneInfo> | null | undefined }) {
  if (info === null) return null;
  if (!info) {
    return (
      <section class="ef-dos-panel ef-sq-panel" data-kind="runes">
        <h4>
          RUNES <small>WHAT THEY ADDED</small>
        </h4>
        <Scan label="READING RUNE DATA" />
      </section>
    );
  }
  const r = runeReport(games, info, rofl);
  if (!r) return null;
  return (
    <section class="ef-dos-panel ef-sq-panel" data-kind="runes">
      <h4>
        RUNES <small>{`WHAT THEY ADDED · ${r.games} GAMES`}</small>
      </h4>
      <>
        <YieldList totals={r.totals} per={r.games} unit="/ GAME" />
        <ul class="ef-sq-keys">
          {r.keystones.slice(0, 4).map((k) => (
            <li key={k.id} data-good={rate(k.wins, k.games) >= 50 ? 'true' : 'false'}>
              {k.icon ? <img src={k.icon} alt="" /> : <i />}
              <span>
                <b>{k.name.toUpperCase()}</b>
                <small>{k.main ? `${yieldValue(k.main.kind, k.main.perGame)} ${k.main.label} / GAME${k.main.share !== null ? ` · ${pct(k.main.share)}` : ''}` : 'NO TRACKED VALUE'}</small>
              </span>
              <em>{`${k.games}G · ${rate(k.wins, k.games)}%`}</em>
            </li>
          ))}
        </ul>
      </>
    </section>
  );
}

export function ReplayPanels({ games, rofl }: { games: SoloGame[]; rofl: Map<number, RoflGame> }) {
  const list = joinRofl(games, rofl);
  if (!list.length) return null;
  return (
    <>
      <ReplayContrastPanel list={list} />
      <LaningPanel list={list} />
      <MechanicsPanel list={list} />
      <CommsPanel list={list} />
      <ReplayObjectivesPanel list={list} />
      <HealingPanel list={list} />
      <UptimePanel list={list} />
      <WardingPanel list={list} />
      <ItemsPanel list={list} />
    </>
  );
}
