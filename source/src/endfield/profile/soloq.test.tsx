import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Game } from '../../screens/profile/data';
import { forgetOpgg, readGame } from '../opgg';
import { fakeLcu } from '../../test/fixtures';
import { PROFILE_PREFS_KEY, resetProfilePrefs } from './prefs';
import { SoloQ } from './SoloQ';
import { APEX_BASE, averages, byChampion, byRole, conditions, damageProfile, ladder, ladderLabel, loadSoloGames, lpSeries, lpTrend, performance, seasonSeries, soloGames, streakOf, utility, winsVsLosses } from './soloqData';

const HOUR = 3.6e6;
let n = 0;
function game(over: { queue?: number; seconds?: number; win?: boolean; champ?: number; lane?: string; role?: string; side?: number; ago?: number; stats?: Record<string, number | boolean> } = {}): Game {
  n++;
  return {
    gameId: n,
    queueId: over.queue ?? 420,
    mapId: 11,
    gameDuration: over.seconds ?? 1800,
    gameCreation: Date.now() - (over.ago ?? n) * HOUR,
    participantIdentities: [{ participantId: 1, player: { puuid: 'me' } }],
    participants: [
      {
        participantId: 1,
        teamId: over.side ?? 100,
        championId: over.champ ?? 103,
        stats: { win: over.win ?? true, kills: 6, deaths: 3, assists: 9, totalMinionsKilled: 200, neutralMinionsKilled: 10, goldEarned: 12000, totalDamageDealtToChampions: 24000, totalDamageTaken: 18000, visionScore: 30, ...over.stats },
        timeline: { lane: over.lane ?? 'MIDDLE', role: over.role ?? 'SOLO' },
      },
    ],
  };
}

let store: Map<string, unknown>;

beforeEach(() => {
  n = 0;
  setLocale('en_US');
  store = new Map<string, unknown>([[PROFILE_PREFS_KEY, { opgg: false }]]);
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  resetProfilePrefs();
  forgetOpgg();
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete window.DataStore;
});

const page = (url: string) => Number(/begIndex=(\d+)/.exec(url)?.[1] ?? -1);

test('only Solo/Duo games that are not remakes count, newest first', () => {
  const games = soloGames([game({ ago: 5 }), game({ queue: 440 }), game({ seconds: 200 }), game({ ago: 1, side: 200, stats: { firstBloodAssist: true } })], 'me');
  expect(games.map((g) => g.id)).toEqual([4, 1]);
  expect(games[0]).toMatchObject({ side: 200, firstBlood: true, firstTower: false, lane: 'posMIDDLE', minutes: 30, cs: 210 });
});

test('streak, averages and the split between wins and losses', () => {
  const games = soloGames([game({ win: true }), game({ win: true }), game({ win: false, stats: { deaths: 9, kills: 1 } })], 'me');
  expect(streakOf(games)).toEqual({ win: true, n: 2 });
  const avg = averages(games)!;
  expect(avg.d).toBe(5);
  expect(avg.kda).toBeCloseTo((6 + 6 + 1 + 27) / 15);
  expect(avg.csMin).toBeCloseTo(7);
  expect(avg.dmgPerGold).toBeCloseTo(2);
  const vs = winsVsLosses(games);
  expect(vs.find((r) => r.label === 'DEATHS')).toMatchObject({ win: 3, loss: 9, lowerIsBetter: true });
  expect(winsVsLosses(games.filter((g) => g.win))).toEqual([]);
  expect(averages([])).toBeNull();
});

test('roles, champions and conditions are counted per group', () => {
  const games = soloGames(
    [
      game({ lane: 'BOTTOM', role: 'SUPPORT', champ: 412, seconds: 1300, side: 200 }),
      game({ lane: 'BOTTOM', role: 'SUPPORT', champ: 412, win: false, seconds: 2300, stats: { firstTowerKill: true } }),
      game({ lane: 'MIDDLE', champ: 103 }),
    ],
    'me',
  );
  expect(byRole(games).map((r) => [r.lane, r.games, r.wins])).toEqual([['posUTILITY', 2, 1], ['posMIDDLE', 1, 1]]);
  expect(byChampion(games).map((c) => [c.id, c.games, c.wins])).toEqual([[412, 2, 1], [103, 1, 1]]);
  expect(conditions(games).map((c) => [c.key, c.games, c.wins])).toEqual([
    ['blue', 2, 1],
    ['red', 1, 1],
    ['short', 1, 1],
    ['mid', 1, 1],
    ['long', 1, 0],
    ['ft', 1, 0],
  ]);
});

test('the SoloQ tab shows the rank, the recent form and every panel', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      url.startsWith('/lol-match-history/v1/products/lol/me/matches?') && page(url) === 0
        ? Response.json({ games: { games: [game({ ago: 2 }), game({ ago: 3 }), game({ ago: 4, win: false }), game({ queue: 450 })] } })
        : url.startsWith('/lol-match-history/v1/products/lol/me/matches?')
          ? Response.json({ games: { games: [] } })
          : new Response(null, { status: 404 }),
    ),
  );
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => new Map([[103, { id: 103, name: 'Ahri', icon: '/ahri.png', roles: [] }]]) };
  const root = document.body.appendChild(document.createElement('div'));
  act(() => render(<SoloQ lcu={lcu} puuid="me" entry={{ tier: 'GOLD', division: 'II', leaguePoints: 48, wins: 54, losses: 46, highestTier: 'PLATINUM', highestDivision: 'IV' }} />, root));
  expect(root.querySelector('.ef-sq')!.getAttribute('data-state')).toBe('loading');
  await vi.waitFor(() => expect(root.querySelector('.ef-sq')!.getAttribute('data-state')).toBe('ready'));
  const panel = (kind: string) => root.querySelector<HTMLElement>(`.ef-sq-panel[data-kind="${kind}"]`)!;
  expect([...root.querySelectorAll<HTMLElement>('.ef-sq-panel')].map((p) => p.dataset.kind)).toEqual(['rank', 'combat', 'damage', 'contrast', 'champions', 'utility', 'roles', 'conditions']);
  expect(panel('rank').querySelector('h4')!.textContent).toBe('SOLO / DUO SEASON · 54W 46L');
  expect(panel('rank').querySelector('.ef-sq-rank b')!.textContent).toBe('Gold II');
  expect(panel('rank').querySelector('.ef-sq-rank small')!.textContent).toBe('48 LP');
  expect(panel('rank').querySelector('.ef-sq-lp i')!.getAttribute('style')).toContain('width: 48%');
  expect([...panel('rank').querySelectorAll('dd')].map((d) => d.textContent)).toEqual(['54%', 'Platinum IV', '—']);
  expect(panel('rank').querySelector('.ef-sq-recent b')!.textContent).toBe('67%');
  expect(panel('rank').querySelector('.ef-sq-recent em')!.textContent).toBe('2W STREAK');
  expect([...panel('rank').querySelectorAll('.ef-dos-form i')].map((i) => i.getAttribute('data-win'))).toEqual(['false', 'true', 'true']);
  expect(panel('champions').querySelector('.ef-dos-name b')!.textContent).toBe('Ahri');
  expect(panel('roles').querySelector('.ef-sq-rows span')!.textContent).toBe('MIDDLE');
  expect(panel('contrast').querySelectorAll('.ef-sq-vs li')).toHaveLength(7);
  expect(panel('damage').querySelector('.ef-dos-big b')!.textContent).toBe('1.33×');
  expect(panel('damage').querySelector('.ef-pgr-say')!.textContent).toBe('You deal 1.33 damage to champions for every 1 you take.');
  render(null, root);
  root.remove();
});

test('without a rank or Solo/Duo games the tab says so', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 404 })));
  const root = document.body.appendChild(document.createElement('div'));
  act(() => render(<SoloQ lcu={fakeLcu()} puuid="me" entry={{ tier: 'NONE', provisionalGamesRemaining: 5 }} />, root));
  await vi.waitFor(() => expect(root.querySelector('.ef-sq')!.getAttribute('data-state')).toBe('ready'));
  expect(root.querySelector('.ef-sq-rank b')!.textContent).toBe('UNRANKED');
  expect(root.querySelector('.ef-sq-rank small')!.textContent).toBe('5 PLACEMENTS LEFT');
  expect(root.querySelector('.ef-sq-recent')).toBeNull();
  expect(root.querySelector('.ef-sq-panel[data-kind="combat"] .ef-dos-empty')!.textContent).toBe('NO SOLO/DUO GAMES');
  render(null, root);
  root.remove();
});

test('the client history is read page by page until 100 Solo/Duo games or 300 games', async () => {
  const requests: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      requests.push(url);
      const begin = page(url);
      const list = begin >= 300 ? [] : Array.from({ length: 20 }, (_, i) => game({ queue: (begin + i) % 2 ? 420 : 450, ago: begin + i + 1 }));
      return Response.json({ games: { games: list } });
    }),
  );
  const seen: number[] = [];
  const games = await loadSoloGames('me', (partial) => seen.push(partial.length));
  expect(games).toHaveLength(100);
  expect(requests.map(page)).toEqual(Array.from({ length: 10 }, (_, i) => i * 20));
  expect(requests[1]).toBe('/lol-match-history/v1/products/lol/me/matches?begIndex=20&endIndex=40');
  expect(seen).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90]);
});

const opggGame = (i: number, win: boolean, lp: number | null, after: { tier: string; division: number | null; lp: number } | null = null) => ({
  id: `g${i}`,
  created_at: new Date(Date.now() - i * 3.6e6).toISOString(),
  game_length_second: 1800,
  queue_id: 420,
  average_tier_info: { tier: 'GOLD', division: 2 },
  participants: [
    {
      champion_id: 103,
      team_key: 'BLUE',
      position: 'MID',
      summoner: { puuid: 'me' },
      tier_diff: lp === null ? null : { lp_change: lp, after },
      stats: {
        kill: 6,
        death: 2,
        assist: 4,
        total_damage_dealt_to_champions: 30000,
        total_damage_taken: 20000,
        gold_earned: 12000,
        vision_score: 20,
        result: win ? 'WIN' : 'LOSE',
        op_score: 7,
        op_score_rank: 2,
        is_opscore_max_in_team: i === 0,
        lane_score: 70,
        keyword: i ? 'LATE_BLOOMER' : null,
        op_score_timeline_analysis: { left: 'DOWN', right: 'UP' },
      },
    },
    { champion_id: 64, team_key: 'BLUE', summoner: { puuid: 'ally' }, stats: { kill: 4, total_damage_dealt_to_champions: 10000, total_damage_taken: 30000, gold_earned: 8000, vision_score: 30 } },
    { champion_id: 238, team_key: 'RED', summoner: { puuid: 'foe' }, stats: { kill: 9, total_damage_dealt_to_champions: 50000, total_damage_taken: 10000, gold_earned: 15000, vision_score: 5 } },
  ],
});

test('op.gg games give team shares, LP per game and OP score; remakes and other players are skipped', () => {
  const g = readGame(opggGame(0, true, 21), 'me', 'sid')!;
  expect(g).toMatchObject({ win: true, kp: 1, dmgShare: 0.75, goldShare: 0.6, visionShare: 0.4, takenShare: 0.4, deathShare: 1, conv: 1.5, convRank: 2, lpChange: 21, opRank: 2, best: true, position: 'MID', avgTier: { tier: 'GOLD', division: 2 } });
  expect(g.lobbyConv).toBeCloseTo((1.5 + 1 / 3 + 5) / 3);
  expect(readGame({ ...opggGame(1, true, 20), is_remake: true }, 'me', 'sid')).toBeNull();
  expect(readGame(opggGame(1, true, 20), 'someone', 'nobody')).toBeNull();
  const games = [0, 1, 2, 3].map((i) => readGame(opggGame(i, i !== 1, [21, -17, 19, null][i]!), 'me', 'sid')!);
  expect(lpTrend(games)).toEqual({ games: 3, net: 23, gain: 20, loss: -17, changes: [19, -17, 21] });
  expect(performance(games)).toMatchObject({ games: 4, opScore: 7, opRank: 2, mvp: 1, ace: 0, kp: 1, dmgShare: 0.75, laneScore: 70, strongEarly: 0, strongLate: 1, keywords: [['LATE_BLOOMER', 3]], lobby: { tier: 'GOLD', division: 2 } });
});

function opggRoutes(url: string): Response {
  if (url.startsWith('/lol-match-history/')) return Response.json({ games: { games: page(url) === 0 ? [game({ ago: 2 }), game({ ago: 3, win: false })] : [] } });
  if (url === '/lol-summoner/v2/summoners/puuid/me') return Response.json({ gameName: 'Fred', tagLine: 'LAS' });
  if (url === '/riotclient/region-locale') return Response.json({ region: 'LA2' });
  if (url.includes('/summoners?riot_id=')) return Response.json({ data: [{ summoner_id: 'sid', game_name: 'Fred', tagline: 'LAS' }] });
  if (url.endsWith('/meta/seasons')) return Response.json({ data: [{ id: 33, display_value: 2026 }, { id: 31, display_value: 2025 }] });
  if (url.includes('/las/summoners/sid/summary'))
    return Response.json({
      data: {
        summoner: {
          updated_at: new Date().toISOString(),
          most_champions: { season_id: 33 },
          league_stats: [{ game_type: 'SOLORANKED', win: 30, lose: 20, tier_info: { tier: 'GOLD', division: 2, lp: 40 } }],
          previous_seasons: [{ season_id: 31, tier_info: { tier: 'SILVER', division: 1, lp: 75 } }],
        },
      },
    });
  if (url.includes('/las/summoners/sid/most-champions/rank?game_type=SOLORANKED&season_id=33'))
    return Response.json({
      data: {
        play: 50,
        champion_stats: [{ id: 103, play: 30, win: 18, kill: 180, death: 90, assist: 120, minion_kill: 6000, neutral_minion_kill: 300, game_length_second: 54000, damage_dealt_to_champions: 900000, op_score: 210 }],
      },
    });
  if (url.includes('/las/summoners/sid/games?limit=20&game_type=soloranked')) return Response.json({ data: [opggGame(0, true, 21, { tier: 'GOLD', division: 2, lp: 40 }), opggGame(1, false, -17, { tier: 'GOLD', division: 2, lp: 19 })], meta: { last_game_created_at: 'x' } });
  return new Response(null, { status: 404 });
}

test('with OP.GG DATA on the tab adds LP, performance, the season operators and past seasons', async () => {
  store.set(PROFILE_PREFS_KEY, { opgg: true });
  resetProfilePrefs();
  vi.stubGlobal('fetch', vi.fn(async (url: string) => opggRoutes(url)));
  const lcu = fakeLcu();
  lcu.game = { ...lcu.game, champions: async () => new Map([[103, { id: 103, name: 'Ahri', icon: '/ahri.png', roles: [] }]]) };
  const root = document.body.appendChild(document.createElement('div'));
  act(() => render(<SoloQ lcu={lcu} puuid="me" entry={{ tier: 'GOLD', division: 'II', leaguePoints: 40, wins: 30, losses: 20 }} />, root));
  await vi.waitFor(() => expect(root.querySelector('.ef-sq')!.getAttribute('data-opgg')).toBe('ready'));
  await vi.waitFor(() => expect(root.querySelector('.ef-sq')!.getAttribute('data-state')).toBe('ready'));
  const kinds = [...root.querySelectorAll<HTMLElement>('.ef-sq-panel')].map((p) => p.dataset.kind);
  expect(kinds).toEqual(['rank', 'lp', 'combat', 'damage', 'performance', 'contrast', 'champions', 'utility', 'roles', 'conditions', 'seasons']);
  const panel = (kind: string) => root.querySelector<HTMLElement>(`.ef-sq-panel[data-kind="${kind}"]`)!;
  expect([...panel('damage').querySelectorAll('.ef-sq-tags span')].map((s) => s.textContent)).toEqual(['LOBBY AVG 2.28×', 'AVG #2.0 OF 10']);
  expect(panel('lp').querySelector('.ef-dos-big b')!.textContent).toBe('+4LP');
  expect([...panel('lp').querySelectorAll('dd')].map((d) => d.textContent)).toEqual(['+21', '−17', '1.24']);
  expect(panel('lp').querySelector('h4')!.textContent).toBe('LP · 2026 LAST 2 GAMES · OP.GG');
  expect([...panel('lp').querySelectorAll<HTMLElement>('.ef-sq-chart > i')].map((i) => [i.dataset.win, i.title])).toEqual([
    ['false', 'GOLD II · 19 LP'],
    ['true', 'GOLD II · 40 LP'],
  ]);
  expect(panel('lp').querySelector('.ef-sq-lpbars')).toBeNull();
  expect([...panel('performance').querySelectorAll('.ef-sq-grid dd')].map((d) => d.textContent)).toEqual(['100%', '75%', '60%', '40%', '40%', '100%', '70', '#2.0']);
  expect([...panel('performance').querySelectorAll('.ef-sq-tags span')].map((s) => s.textContent)).toEqual(['STRONG EARLY 0%', 'STRONG LATE 100%', 'MVP ×1', 'LATE BLOOMER ×1', 'LOBBY Gold II']);
  expect(panel('champions').querySelector('h4 small')!.textContent).toBe('2026 · 50 GAMES · OP.GG');
  expect(panel('champions').querySelector('.ef-dos-name small')!.textContent).toBe('30G · 3.3 KDA · 7.0 CS · OP 7.0');
  expect([...panel('seasons').querySelectorAll('li')].map((li) => li.textContent)).toEqual(['2026Gold II', '2025Silver I']);
  expect([...panel('seasons').querySelectorAll<HTMLElement>('.ef-sq-chart > i')].map((i) => i.title)).toEqual(['2025 · SILVER I · 75 LP', '2026 · GOLD II · 40 LP']);
  expect([...panel('seasons').querySelectorAll('.ef-sq-chart-x span')].map((s) => s.textContent)).toEqual(['2025', '2026']);
  render(null, root);
  root.remove();
});

test('damage profile: dealt ÷ taken, the mix of damage types, mitigation and damage per life', () => {
  const games = soloGames(
    [
      game({ stats: { totalDamageDealtToChampions: 30000, totalDamageTaken: 20000, physicalDamageDealtToChampions: 18000, magicDamageDealtToChampions: 9000, trueDamageDealtToChampions: 3000, physicalDamageTaken: 10000, magicalDamageTaken: 10000, trueDamageTaken: 0, damageSelfMitigated: 6000, totalHeal: 3000, deaths: 2 } }),
      game({ stats: { totalDamageDealtToChampions: 10000, totalDamageTaken: 20000, physicalDamageDealtToChampions: 6000, magicDamageDealtToChampions: 3000, trueDamageDealtToChampions: 1000, physicalDamageTaken: 10000, magicalDamageTaken: 10000, trueDamageTaken: 0, damageSelfMitigated: 0, totalHeal: 0, deaths: 4 } }),
    ],
    'me',
  );
  const d = damageProfile(games)!;
  expect(d.conv).toBe(1);
  expect(d.perLife).toBeCloseTo(40000 / 8);
  expect(d.dealtMin).toBeCloseTo(40000 / 60);
  expect(d.mitigatedMin).toBeCloseTo(100);
  expect(d.healMin).toBeCloseTo(50);
  expect(d.dealt).toEqual({ phys: 0.6, magic: 0.3, true: 0.1 });
  expect(d.taken).toEqual({ phys: 0.5, magic: 0.5, true: 0 });
  expect(damageProfile([])).toBeNull();
});

test('map and utility: CC, objective and tower damage, wards and towers', () => {
  const games = soloGames(
    [
      game({ stats: { timeCCingOthers: 20, damageDealtToObjectives: 9000, damageDealtToTurrets: 3000, wardsPlaced: 12, wardsKilled: 3, visionWardsBoughtInGame: 2, turretKills: 1 } }),
      game({ stats: { timeCCingOthers: 10, damageDealtToObjectives: 3000, damageDealtToTurrets: 3000, wardsPlaced: 6, wardsKilled: 3, visionWardsBoughtInGame: 0, turretKills: 0 } }),
    ],
    'me',
  );
  expect(utility(games)).toEqual({ ccPerGame: 15, objMin: 200, turretMin: 100, wardsMin: 0.3, wardKillsMin: 0.1, controlPerGame: 1, turretsPerGame: 0.5 });
  expect(utility([])).toBeNull();
});

test('LP ladder: one scale from Iron IV to apex, games and seasons oldest first', () => {
  expect(ladder({ tier: 'IRON', division: 4, lp: 0 })).toBe(0);
  expect(ladder({ tier: 'DIAMOND', division: 2, lp: 40 })).toBe(2640);
  expect(ladder({ tier: 'MASTER', division: 1, lp: 120 })).toBe(APEX_BASE + 120);
  expect(ladder({ tier: null, division: null, lp: null })).toBeNull();
  expect(ladder({ tier: 'UNRANKED', division: null, lp: 0 })).toBeNull();
  expect(ladderLabel(2600)).toBe('DIAMOND II');
  expect(ladderLabel(400)).toBe('BRONZE IV');
  expect(ladderLabel(APEX_BASE)).toBe('MASTER');
  expect(ladderLabel(APEX_BASE + 200)).toBe('+200 LP');
  const games = [
    readGame(opggGame(0, true, 21, { tier: 'MASTER', division: 1, lp: 4 }), 'me', 'sid')!,
    readGame(opggGame(1, true, 18, { tier: 'DIAMOND', division: 1, lp: 83 }), 'me', 'sid')!,
    readGame(opggGame(2, false, -15, null), 'me', 'sid')!,
  ];
  expect(lpSeries(games)).toEqual([
    { v: 2783, win: true, label: 'DIAMOND I · 83 LP' },
    { v: APEX_BASE + 4, win: true, label: 'MASTER · 4 LP' },
  ]);
  expect(
    seasonSeries([
      { label: '2026', tier: 'GOLD', division: 2, lp: 40 },
      { label: '2025', tier: null, division: null, lp: null },
      { label: '2024', tier: 'SILVER', division: 1, lp: null },
    ]),
  ).toEqual([
    { v: 1100, name: '2024', label: '2024 · SILVER I · 0 LP' },
    { v: 1440, name: '2026', label: '2026 · GOLD II · 40 LP' },
  ]);
});
