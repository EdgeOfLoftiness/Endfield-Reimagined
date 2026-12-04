import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { buildReport, FieldReport, loadReport, type ReportState } from './FieldReport';
import { assignPositions, fromEog, fromGame, merge, type Eog, type Game, type Model } from './model';

const ROLES = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'] as const;

function eog(over: Partial<Eog> = {}): Eog {
  const player = (team: number, i: number) => ({
    teamId: team,
    championId: team + i,
    championName: `Champ${team + i}`,
    riotIdGameName: team === 100 && i === 0 ? 'Fred' : `P${team + i}`,
    puuid: team === 100 && i === 0 ? 'me' : `p${team + i}`,
    spell1Id: ROLES[i] === 'JUNGLE' ? 11 : 4,
    spell2Id: 14,
    detectedTeamPosition: ROLES[i],
    stats: {
      CHAMPIONS_KILLED: 2 + i,
      NUM_DEATHS: 3,
      ASSISTS: 5,
      MINIONS_KILLED: 100 + i * 10,
      NEUTRAL_MINIONS_KILLED: 0,
      GOLD_EARNED: 9000 + i * 500,
      TOTAL_DAMAGE_DEALT_TO_CHAMPIONS: 12000 + i * 1000 + (team === 100 ? 3000 : 0),
      TOTAL_DAMAGE_TAKEN: 15000,
      VISION_SCORE: 20,
      LARGEST_MULTI_KILL: team === 100 && i === 0 ? 2 : 1,
    },
  });
  return {
    gameId: 42,
    gameLength: 1800,
    gameMode: 'CLASSIC',
    localPlayer: { puuid: 'me' },
    teams: [
      { teamId: 100, isWinningTeam: true, players: [0, 1, 2, 3, 4].map((i) => player(100, i)) },
      { teamId: 200, isWinningTeam: false, players: [0, 1, 2, 3, 4].map((i) => player(200, i)) },
    ],
    ...over,
  };
}

function game(): Game {
  const ids = [...Array(10).keys()];
  return {
    gameId: 42,
    gameDuration: 1800,
    gameMode: 'CLASSIC',
    mapId: 11,
    participantIdentities: ids.map((i) => ({ participantId: i + 1, player: { puuid: i === 0 ? 'me' : `p${(i < 5 ? 100 : 195) + i}`, gameName: i === 0 ? 'Fred' : `P${i}` } })),
    participants: ids.map((i) => ({
      participantId: i + 1,
      teamId: i < 5 ? 100 : 200,
      championId: (i < 5 ? 100 : 195) + i,
      spell1Id: i % 5 === 1 ? 11 : 4,
      stats: { win: i < 5, kills: 3, deaths: 2, assists: 6, totalDamageDealtToChampions: 20000, totalDamageTaken: 10000, goldEarned: 10000, firstBloodKill: i === 0 },
    })),
  };
}

let root: HTMLElement;
beforeEach(() => {
  root = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
});

test('no local player or a remake gives a notice instead of a report', () => {
  expect(buildReport(fromEog(eog())!, null, 'stranger')).toEqual({ kind: 'empty', message: 'NO FIELD REPORT FOR THIS GAME' });
  expect(buildReport(fromEog(eog({ gameLength: 200 }))!, null, 'me')).toEqual({ kind: 'empty', message: 'REMAKE · NO FIELD REPORT' });
});

test('on the Rift the lane opponent is the enemy in the same position; elsewhere there is no duel', () => {
  const rift = buildReport(fromEog(eog())!, null, 'me');
  expect(rift.kind).toBe('ready');
  const r = (rift as Extract<ReportState, { kind: 'ready' }>).report;
  expect(r.me.pos).toBe('TOP');
  expect(r.opp?.puuid).toBe('p200');
  expect(r.twoTeams).toBe(true);
  expect(r.me.m.conv).toBeCloseTo(15000 / 15000);
  const aram = (buildReport(fromEog(eog({ gameMode: 'ARAM' }))!, null, 'me') as Extract<ReportState, { kind: 'ready' }>).report;
  expect(aram.opp).toBeNull();
  expect(aram.why).toBe('TEAM CONTRIBUTION');
});

test('match data merges the end-of-game positions and names; without them, positions come from spells and lanes', () => {
  const merged = merge(fromGame(game()), fromEog(eog()))!;
  expect(merged.source).toBe('game');
  expect(merged.players[0]).toMatchObject({ puuid: 'me', pos: 'TOP', champName: 'Champ100' });
  const bare: Model = fromGame(game())!;
  bare.players.forEach((p, i) => void (p.lane = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'BOTTOM'][i % 5]!));
  bare.players[3]!.st.totalMinionsKilled = 200;
  bare.players[4]!.st.totalMinionsKilled = 20;
  assignPositions(bare, null);
  expect(bare.players.slice(0, 5).map((p) => p.pos)).toEqual(['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY']);
});

test('the report loads the end-of-game block first and then the full match data', async () => {
  const states: ReportState[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url === '/lol-end-of-game/v1/eog-stats-block') return Response.json(eog());
      if (url === '/lol-match-history/v1/games/42') return Response.json(game());
      return new Response(null, { status: 404 });
    }),
  );
  await loadReport((s) => states.push(s), () => true, 0);
  expect(states.map((s) => (s.kind === 'ready' ? s.report.model.source : s.kind))).toEqual(['eog', 'game']);
});

test('without a game id and without end-of-game data there is no signal', async () => {
  const states: ReportState[] = [];
  vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 404 })));
  await loadReport((s) => states.push(s), () => true, 0);
  expect(states).toEqual([{ kind: 'empty', message: 'NO SIGNAL' }]);
});

test('the field report shows tags, the panels and a squad toggle', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => (url === '/lol-end-of-game/v1/eog-stats-block' ? Response.json(eog({ gameId: 0 })) : new Response(null, { status: 404 }))),
  );
  act(() => render(<FieldReport />, root));
  const box = root.querySelector<HTMLElement>('.ef-pg-report')!;
  expect(box.dataset.state).toBe('loading');
  await vi.waitFor(() => expect(box.dataset.state).toBe('ready'));
  expect(box.dataset.source).toBe('eog');
  expect(box.querySelector('.ef-pgr-src')!.textContent).toBe('END-OF-GAME DATA · PARTIAL · 10 PLAYERS · 30:00');
  expect([...box.querySelectorAll('.ef-pgr-tags li')].map((li) => li.textContent)).toContain('DOUBLE KILL');
  expect([...box.querySelectorAll('.ef-pgr-panel')].map((p) => (p as HTMLElement).dataset.kind)).toEqual(['conv', 'gold', 'duel', 'spread', 'share']);
  expect(box.querySelector('.ef-pgr-vs')!.textContent).toBe('Champ100FredVSChamp200P200');
  const share = box.querySelector<HTMLElement>('.ef-pgr-panel[data-kind="share"]')!;
  const enemies = share.querySelector<HTMLButtonElement>('button[data-v="enemy"]')!;
  act(() => enemies.click());
  expect(share.dataset.view).toBe('enemy');
  expect(share.querySelector<HTMLElement>('[data-team="ally"]')!.hidden).toBe(true);
  expect(share.querySelector<HTMLElement>('[data-team="enemy"]')!.hidden).toBe(false);
  expect(enemies.getAttribute('aria-pressed')).toBe('true');
});

const bottomEog = (meTaken: number): Eog => {
  const e = eog();
  const mine = e.teams![0]!.players!;
  mine[0]!.detectedTeamPosition = 'BOTTOM';
  mine[3]!.detectedTeamPosition = 'TOP';
  mine[0]!.stats = { ...mine[0]!.stats, TOTAL_DAMAGE_TAKEN: meTaken, TOTAL_HEAL: 3000, TOTAL_HEAL_ON_TEAMMATES: 1000 };
  return e;
};

async function showReport(e: Eog) {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => (url === '/lol-end-of-game/v1/eog-stats-block' ? Response.json({ ...e, gameId: 0 }) : new Response(null, { status: 404 }))));
  act(() => render(<FieldReport />, root));
  const box = root.querySelector<HTMLElement>('.ef-pg-report')!;
  await vi.waitFor(() => expect(box.dataset.state).toBe('ready'));
  return box;
}

test('for a bot laner or a mid laner TAKEN / MIN ranks the least damage taken first and the scale runs the other way', async () => {
  const box = await showReport(bottomEog(9000));
  const row = [...box.querySelectorAll<HTMLElement>('.ef-pgr-spread li')].find((li) => li.querySelector('span')!.textContent!.startsWith('TAKEN / MIN'))!;
  expect(row.hasAttribute('data-low')).toBe(true);
  expect(row.querySelector('span small')!.textContent).toBe('LESS = BETTER');
  expect(row.querySelector('.ef-pgr-rank')!.textContent).toBe('#1/10');
  expect(row.querySelector<HTMLElement>('.ef-pgr-strip i[data-me]')!.style.left).toBe('40%');
  expect(box.querySelector('[data-kind="spread"] h4 small')!.textContent).toBe('EVERY PLAYER ON ONE SCALE · RIGHT = BETTER');
});

test('a top laner keeps the most damage taken first', async () => {
  const e = eog();
  e.teams![0]!.players![0]!.stats = { ...e.teams![0]!.players![0]!.stats, TOTAL_DAMAGE_TAKEN: 9000 };
  const box = await showReport(e);
  const row = [...box.querySelectorAll<HTMLElement>('.ef-pgr-spread li')].find((li) => li.querySelector('span')!.textContent!.startsWith('TAKEN / MIN'))!;
  expect(row.hasAttribute('data-low')).toBe(false);
  expect(row.querySelector('.ef-pgr-rank')!.textContent).toBe('#10/10');
});

test('healing is split into self and allies when the game reports healing on teammates', async () => {
  const box = await showReport(bottomEog(15000));
  expect([...box.querySelectorAll('[data-kind="conv"] .ef-pgr-mini div')].map((d) => d.textContent)).toEqual(['DMG / LIFE3,750', 'SELF HEAL2,000', 'ALLY HEAL1,000']);
});

test('a replay on disk adds its stats and positions to a history report', async () => {
  const { historyReport } = await import('./FieldReport');
  const { parseRofl } = await import('../rofl');
  const { player, roflBytes } = await import('../../test/rofl');
  const ids = [...Array(10).keys()];
  const bytes = roflBytes(
    ids.map((i) =>
      player({
        PUUID: i === 0 ? 'me' : `p${(i < 5 ? 100 : 195) + i}`,
        TEAM: i < 5 ? '100' : '200',
        TEAM_POSITION: ROLES[i % 5]!,
        TOTAL_HEAL: '4000',
        TOTAL_HEAL_ON_TEAMMATES: i === 0 ? '2500' : '0',
        TOTAL_TIME_SPENT_DEAD: '120',
      }),
    ),
  );
  const rofl = parseRofl(bytes.slice(0, 64), bytes)!;
  const state = historyReport(game(), null, 'me', rofl);
  expect(state.kind).toBe('ready');
  if (state.kind !== 'ready') return;
  expect(state.report.model.replay).toBe(true);
  expect(state.report.me.st.totalHealsOnTeammates).toBe(2500);
  expect(state.report.me.st.totalTimeSpentDead).toBe(120);
  expect(state.report.me.pos).toBe('TOP');
  expect(state.report.opp?.puuid).toBe('p200');
  expect(state.report.me.st.totalDamageDealtToChampions).toBe(20000);
});

test('when every player has damage taken from champions, TAKEN / MIN uses it and says so', async () => {
  const e = bottomEog(9000);
  for (const t of e.teams!) t.players!.forEach((p, i) => (p.stats = { ...p.stats, TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS: 6000 + i * 1000 }));
  e.teams![0]!.players![0]!.stats = { ...e.teams![0]!.players![0]!.stats, TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS: 12000 };
  const box = await showReport(e);
  const row = [...box.querySelectorAll<HTMLElement>('.ef-pgr-spread li')].find((li) => li.querySelector('span')!.textContent!.startsWith('TAKEN / MIN'))!;
  expect(row.hasAttribute('data-champs')).toBe(true);
  expect([...row.querySelectorAll('span small')].map((s) => s.textContent)).toEqual(['FROM CHAMPS', 'LESS = BETTER']);
  expect(row.querySelector(':scope > b')!.textContent).toBe('400');
  expect(row.querySelector('.ef-pgr-rank')!.textContent).toBe('#10/10');
});

test('TAKEN / MIN keeps all damage taken when a player has no champion split', async () => {
  const e = bottomEog(9000);
  e.teams![0]!.players![0]!.stats = { ...e.teams![0]!.players![0]!.stats, TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS: 5000 };
  const box = await showReport(e);
  const row = [...box.querySelectorAll<HTMLElement>('.ef-pgr-spread li')].find((li) => li.querySelector('span')!.textContent!.startsWith('TAKEN / MIN'))!;
  expect(row.hasAttribute('data-champs')).toBe(false);
  expect(row.querySelector(':scope > b')!.textContent).toBe('300');
});
