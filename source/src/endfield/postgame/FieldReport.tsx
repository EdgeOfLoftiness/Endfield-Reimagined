import { useEffect, useState } from 'preact/hooks';
import { getJson } from '../../screens/profile/data';
import { clock } from '../format';
import { Scan } from '../profile/Dossier';
import { assignPositions, derive, fromEog, fromGame, merge, type Eog, type Game, type Model, type Player, type Timeline } from './model';
import { ConvPanel, DuelPanel, GoldPanel, ImpactPanel, SharePanel, SpreadPanel, tagsOf } from './panels';

export const RETRIES = 8;
export const RETRY_MS = 4000;
const REMAKE_SECONDS = 300;

export interface Report {
  model: Model;
  timeline: Timeline | null;
  me: Player;
  opp: Player | null;
  twoTeams: boolean;
  why: string;
}

export type ReportState = { kind: 'loading' } | { kind: 'empty'; message: string } | { kind: 'ready'; report: Report };

export function buildReport(model: Model, timeline: Timeline | null, localPuuid: string | undefined): ReportState {
  const all = model.players;
  const me = all.find((p) => p.puuid && p.puuid === localPuuid);
  if (!me || all.length < 2) return { kind: 'empty', message: 'NO FIELD REPORT FOR THIS GAME' };
  if (model.duration < REMAKE_SECONDS) return { kind: 'empty', message: 'REMAKE · NO FIELD REPORT' };
  derive(model);
  const twoTeams = all.every((p) => !(p.sub > 0)) && new Set(all.map((p) => p.team)).size === 2 && all.every((p) => p.team === 100 || p.team === 200);
  const rift = model.map === 11 || (model.map == null && /^(CLASSIC|SWIFTPLAY)$/.test(model.mode));
  const laned = twoTeams && rift && /^(CLASSIC|SWIFTPLAY)$/.test(model.mode || 'CLASSIC');
  let opp: Player | null = null;
  if (laned) {
    assignPositions(model, timeline);
    const foes = me.pos ? all.filter((p) => p.team !== me.team && p.pos === me.pos) : [];
    opp = foes.length === 1 ? foes[0]! : null;
  }
  return { kind: 'ready', report: { model, timeline, me, opp, twoTeams, why: laned ? 'NO LANE OPPONENT FOUND' : 'TEAM CONTRIBUTION' } };
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function loadReport(onState: (s: ReportState) => void, alive: () => boolean, retryMs = RETRY_MS): Promise<void> {
  const eog = await getJson<Eog>('/lol-end-of-game/v1/eog-stats-block');
  const gameId = eog?.gameId || (await getJson<{ gameData?: { gameId?: number } }>('/lol-gameflow/v1/session'))?.gameData?.gameId;
  const localPuuid = eog?.localPlayer?.puuid || (await getJson<{ puuid?: string }>('/lol-summoner/v1/current-summoner'))?.puuid;
  const base = fromEog(eog);
  let shown = false;
  if (base && alive()) {
    onState(buildReport(base, null, localPuuid));
    shown = true;
  }
  if (!gameId) {
    if (!shown && alive()) onState({ kind: 'empty', message: 'NO SIGNAL' });
    return;
  }
  for (let i = 0; i <= RETRIES && alive(); i++) {
    const [game, timeline] = await Promise.all([getJson<Game>(`/lol-match-history/v1/games/${gameId}`), getJson<Timeline>(`/lol-match-history/v1/game-timelines/${gameId}`)]);
    const model = merge(fromGame(game), fromEog(eog));
    if (model?.source === 'game') {
      if (alive()) onState(buildReport(model, timeline?.frames?.length ? timeline : null, localPuuid));
      return;
    }
    if (i < RETRIES) await wait(retryMs);
  }
  if (!shown && alive()) onState({ kind: 'empty', message: 'NO SIGNAL' });
}

function ReportBody({ report }: { report: Report }) {
  const { model, timeline, me, opp, twoTeams, why } = report;
  const all = model.players;
  return (
    <>
      <header class="ef-pgr-head">
        <h3>
          FIELD REPORT <small>COMBAT ANALYSIS</small>
        </h3>
        <ul class="ef-pgr-tags">
          {tagsOf(me).map(([tone, text]) => (
            <li key={text} data-tone={tone}>
              {text}
            </li>
          ))}
        </ul>
        <p class="ef-pgr-src">{`${model.source === 'game' ? 'MATCH DATA' : 'END-OF-GAME DATA · PARTIAL'} · ${all.length} PLAYERS · ${clock(model.duration)}`}</p>
      </header>
      <div class="ef-pgr-grid">
        <ConvPanel me={me} all={all} />
        <GoldPanel me={me} all={all} timeline={timeline} />
        {opp ? <DuelPanel me={me} opp={opp} timeline={timeline} /> : <ImpactPanel me={me} all={all} why={why} />}
        <SpreadPanel me={me} opp={opp} all={all} />
        {twoTeams ? <SharePanel me={me} all={all} /> : null}
      </div>
    </>
  );
}

export function FieldReport() {
  const [state, setState] = useState<ReportState>({ kind: 'loading' });
  const [source, setSource] = useState<string | undefined>(undefined);
  useEffect(() => {
    let live = true;
    const show = (s: ReportState) => {
      setState(s);
      if (s.kind === 'ready') setSource(s.report.model.source);
    };
    loadReport(show, () => live).catch((err: unknown) => {
      console.warn('[endfield] post-game report', err);
      if (live) setState({ kind: 'empty', message: 'NO SIGNAL' });
    });
    return () => void (live = false);
  }, []);
  return (
    <section class="ef-pg-report" data-state={state.kind} data-source={source} aria-label="Field report">
      {state.kind === 'loading' ? <Scan label="COMPILING FIELD REPORT" /> : state.kind === 'empty' ? <p class="ef-pgr-empty">{state.message}</p> : <ReportBody report={state.report} />}
    </section>
  );
}
