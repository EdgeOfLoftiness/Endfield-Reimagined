import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Game } from '../../screens/profile/data';
import { fakeLcu } from '../../test/fixtures';
import { PERKS, player, roflBytes, streamed } from '../../test/rofl';
import { forgetOpgg } from '../opgg';
import { forgetMissing, roflUrl, type RoflGame } from '../rofl';
import { PROFILE_PREFS_KEY, resetProfilePrefs } from './prefs';
import { comms, itemDamage, joinRofl, laning, mechanics, objectives, replayContrast, sustain, uptime, warding } from './replayData';
import { SoloQ } from './SoloQ';
import { soloGames } from './soloqData';

const VERSION = '16.23.841.8428';
function game(id: number, win: boolean, version = VERSION): Game {
  return {
    gameId: id,
    platformId: 'LA2',
    queueId: 420,
    gameVersion: version,
    mapId: 11,
    gameDuration: 1800,
    gameCreation: Date.now() - id * 3.6e6,
    participantIdentities: [{ participantId: 1, player: { puuid: 'me' } }],
    participants: [
      {
        participantId: 1,
        teamId: 100,
        championId: 202,
        stats: { win, kills: 5, deaths: 4, assists: 7, totalMinionsKilled: 220, neutralMinionsKilled: 8, goldEarned: 11000, totalDamageDealtToChampions: 20000, totalDamageTaken: 15000, totalHeal: 3000, visionWardsBoughtInGame: 2, perk0: 8008, perk0Var1: 1200, perk0Var2: 1200 },
        timeline: { lane: 'BOTTOM', role: 'CARRY' },
      },
    ],
  };
}

const line = (over: Partial<RoflGame['me']> = {}): RoflGame['me'] => ({
  ENEMY_MISSING_PINGS: 6,
  ON_MY_WAY_PINGS: 4,
  SPELL1_CAST: 90,
  SPELL2_CAST: 30,
  SPELL3_CAST: 24,
  SPELL4_CAST: 6,
  SUMMONER_SPELL_1: 4,
  SUMMON_SPELL1_CAST: 3,
  SUMMONER_SPELL_2: 7,
  SUMMON_SPELL2_CAST: 2,
  Missions_TurretPlatesDestroyed: 3,
  Missions_TakedownsBefore15Min: 2,
  TOTAL_DAMAGE_TAKEN_FROM_BUILDINGS: 400,
  TOTAL_HEAL: 3000,
  TOTAL_HEAL_ON_TEAMMATES: 1000,
  TOTAL_DAMAGE_SHIELDED_ON_TEAMMATES: 500,
  TOTAL_TIME_SPENT_DEAD: 90,
  PING: 30,
  PLAYERS_THAT_MUTED_ME: 1,
  WARD_PLACED_DETECTOR: 2,
  ...over,
});

test('replay lines join the Solo/Duo games and feed comms, mechanics, lane pressure, healing and uptime', () => {
  const games = soloGames([game(1, true), game(2, false), game(3, true)], 'me');
  const rofl = new Map<number, RoflGame>([
    [1, { id: 1, seconds: 1800, pos: 'BOTTOM', me: line(), opp: line({ Missions_TurretPlatesDestroyed: 1, ENEMY_MISSING_PINGS: 0, ON_MY_WAY_PINGS: 0 }) }],
    [2, { id: 2, seconds: 1800, pos: 'BOTTOM', me: line({ ENEMY_MISSING_PINGS: 20, Missions_TurretPlatesDestroyed: 0, TOTAL_TIME_SPENT_DEAD: 450 }), opp: null }],
  ]);
  const list = joinRofl(games, rofl);
  expect(list.map((j) => j.g.id)).toEqual([1, 2]);
  const c = comms(list)!;
  expect(c.perGame).toBe(17);
  expect(c.winPerGame).toBe(10);
  expect(c.lossPerGame).toBe(24);
  expect(c.types[0]).toEqual({ label: 'MISSING', perGame: 13 });
  expect(c.oppPerGame).toBe(0);
  const m = mechanics(list)!;
  expect(m.castsMin).toBeCloseTo(5);
  expect(m.spells).toEqual([
    { name: 'FLASH', perGame: 3, games: 2 },
    { name: 'HEAL', perGame: 2, games: 2 },
  ]);
  const l = laning(list)!;
  expect(l.rows[0]).toMatchObject({ label: 'PLATES', me: 1.5, opp: 1 });
  expect(l.splits.find((s) => s.key === 'plates2')).toMatchObject({ games: 1, wins: 1 });
  expect(l.splits.find((s) => s.key === 'outplate')).toMatchObject({ games: 1, wins: 1 });
  const s = sustain(list)!;
  expect(s.selfMin).toBeCloseTo(2000 / 30);
  expect(s.allyMin).toBeCloseTo(1000 / 30);
  expect(s.allyShare).toBeCloseTo(1 / 3);
  const u = uptime(list)!;
  expect(u.deadShare).toBeCloseTo(540 / 3600);
  expect(u.splits.map((x) => [x.key, x.games])).toEqual([
    ['dead10', 1],
    ['dead20', 1],
  ]);
  const vs = replayContrast(list);
  expect(vs.find((r) => r.label === 'PLATES')).toMatchObject({ win: 3, loss: 0 });
  expect(vs.find((r) => r.label === 'TIME DEAD')).toMatchObject({ win: 90, loss: 450, lowerIsBetter: true });
});

test('replays also give CC on champions, champion damage taken and XP against the lane opponent, secured objectives, useful wards and item damage', () => {
  const games = soloGames([game(1, true), game(2, false)], 'me');
  const rofl = new Map<number, RoflGame>([
    [
      1,
      {
        id: 1,
        seconds: 1800,
        pos: 'BOTTOM',
        me: line({ TOTAL_TIME_CROWD_CONTROL_DEALT_TO_CHAMPIONS: 60, TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS: 12000, EXP: 15000, DRAGON_KILLS: 1, HORDE_KILLS: 2, WARD_PLACED: 10, Missions_PlaceUsefulWards: 8, Missions_PlaceUsefulControlWards: 1, Missions_DamageToChampsWithItems: 2000, TOTAL_DAMAGE_DEALT_TO_CHAMPIONS: 20000 }),
        opp: line({ TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS: 16000, EXP: 14000, WARD_PLACED: 10, Missions_PlaceUsefulWards: 5, Missions_DamageToChampsWithItems: 1000 }),
      },
    ],
    [
      2,
      {
        id: 2,
        seconds: 1800,
        pos: 'BOTTOM',
        me: line({ TOTAL_TIME_CROWD_CONTROL_DEALT_TO_CHAMPIONS: 40, TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS: 8000, EXP: 13000, BARON_KILLS: 1, WARD_PLACED: 10, Missions_PlaceUsefulWards: 10, Missions_PlaceUsefulControlWards: 2, Missions_DamageToChampsWithItems: 0, TOTAL_DAMAGE_DEALT_TO_CHAMPIONS: 20000 }),
        opp: null,
      },
    ],
  ]);
  const list = joinRofl(games, rofl);
  expect(mechanics(list)!.ccChamps).toBe(50);
  const rows = laning(list)!.rows;
  expect(rows.find((r) => r.label === 'CHAMP DMG TAKEN')).toMatchObject({ me: 10000, opp: 16000, lowerIsBetter: true });
  expect(rows.find((r) => r.label === 'XP')).toMatchObject({ me: 14000, opp: 14000 });
  const o = objectives(list)!;
  const secured = o.cells.find((c) => c[0] === 'EPIC SECURED')!;
  expect(secured.slice(2, 4)).toEqual([2, 1]);
  expect(secured[4]).toContain('GRUBS 1.0');
  expect(o.cells.find((c) => c[0] === 'DRAGONS SECURED')![2]).toBe(0.5);
  expect(warding(list)).toEqual({ games: 2, placed: 10, useful: 9, usefulShare: 0.9, control: 2, usefulControlShare: 0.75, bought: 2, oppUsefulShare: 0.5 });
  expect(itemDamage(list)).toEqual({ games: 2, perGame: 1000, share: 0.05, oppPerGame: 1000, winPerGame: 2000, lossPerGame: 0 });
});

let store: Map<string, unknown>;
beforeEach(() => {
  setLocale('en_US');
  store = new Map<string, unknown>([[PROFILE_PREFS_KEY, { opgg: false }]]);
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  resetProfilePrefs();
  forgetOpgg();
  forgetMissing();
});
afterEach(() => {
  vi.unstubAllGlobals();
  delete window.DataStore;
});

test('on your own SoloQ tab the replays add their panels, runes show what they added and missing replays can be downloaded', async () => {
  const onDisk = new Set(['LA2-1.rofl']);
  let state2 = 'download';
  const posts: string[] = [];
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      posts.push(url);
      if (url === '/lol-replays/v1/rofls/2/download') {
        state2 = 'watch';
        onDisk.add('LA2-2.rofl');
      }
      return new Response(null, { status: 204 });
    }
    if (url.includes('/matches?begIndex=0')) return Response.json({ games: { games: [game(1, true), game(2, false), game(3, true, '16.22.834.8910')] } });
    if (url.includes('/matches?')) return Response.json({ games: { games: [] } });
    if (url === '/lol-game-data/assets/v1/perks.json') return Response.json(PERKS);
    if (url === '/lol-replays/v1/configuration') return Response.json({ isReplaysEnabled: true, gameVersion: VERSION });
    if (url === '/lol-replays/v1/rofls/path') return Response.json('C:/Users/x/Documents/League of Legends/Replays');
    if (url === '/lol-replays/v1/metadata/2') return Response.json({ gameId: 2, state: state2 });
    for (const name of onDisk) if (url === roflUrl(name)) return streamed(roflBytes([player({ SPELL1_CAST: '80', TOTAL_HEAL: '2000', TOTAL_HEAL_ON_TEAMMATES: '500', Missions_TurretPlatesDestroyed: '2' }), player({ PUUID: 'foe', TEAM: '200' })]));
    return new Response(null, { status: 404 });
  });
  vi.stubGlobal('fetch', fetchMock);
  const root = document.body.appendChild(document.createElement('div'));
  act(() => render(<SoloQ lcu={fakeLcu()} puuid="me" entry={{ tier: 'GOLD', division: 'II', leaguePoints: 40, wins: 30, losses: 20 }} own />, root));
  const panel = (kind: string) => root.querySelector<HTMLElement>(`.ef-sq-panel[data-kind="${kind}"]`);
  await vi.waitFor(() => expect(panel('laning')).not.toBeNull());
  await vi.waitFor(() => expect(panel('archive')!.querySelector('.ef-sq-action')).not.toBeNull());
  const kinds = [...root.querySelectorAll<HTMLElement>('.ef-sq-panel')].map((p) => p.dataset.kind);
  expect(kinds.slice(-11)).toEqual(['runes', 'archive', 'rcontrast', 'laning', 'mechanics', 'comms', 'robjectives', 'healing', 'uptime', 'rvision', 'ritems']);
  expect(panel('archive')!.querySelector('.ef-dos-big b')!.textContent).toBe('1/3');
  expect([...panel('archive')!.querySelectorAll('dd')].map((d) => d.textContent)).toEqual(['1', '1', '1']);
  expect(panel('archive')!.querySelector('.ef-sq-action')!.textContent).toBe('DOWNLOAD 1 REPLAY~15 MB · CURRENT PATCH ONLY');
  expect(posts).toContain('/lol-replays/v2/metadata/2/create');
  expect(posts).not.toContain('/lol-replays/v2/metadata/3/create');
  expect(panel('runes')!.querySelector('.ef-ry-yield li[data-kind="damage"] small')!.textContent).toBe('6.0% OF YOUR CHAMPION DAMAGE');
  expect(panel('runes')!.querySelector('.ef-sq-keys b')!.textContent).toBe('LETHAL TEMPO');
  expect([...panel('damage')!.querySelectorAll('dt')].map((d) => d.textContent)).toEqual(['DMG / LIFE', 'MITIGATED / MIN', 'SELF HEAL / MIN', 'ALLY HEAL / MIN']);
  act(() => panel('archive')!.querySelector<HTMLButtonElement>('.ef-sq-action')!.click());
  await vi.waitFor(() => expect(panel('archive')!.querySelector('.ef-dos-big b')!.textContent).toBe('2/3'), { timeout: 5000 });
  expect(posts).toContain('/lol-replays/v1/rofls/2/download');
  expect(panel('laning')!.querySelector('h4 small')!.textContent).toBe('PER GAME · 2 REPLAYS');
  render(null, root);
  root.remove();
});

test('another player profile shows the runes but no replay panels', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url.includes('/matches?begIndex=0')) return Response.json({ games: { games: [game(1, true)] } });
      if (url.includes('/matches?')) return Response.json({ games: { games: [] } });
      if (url === '/lol-game-data/assets/v1/perks.json') return Response.json(PERKS);
      return new Response(null, { status: 404 });
    }),
  );
  const root = document.body.appendChild(document.createElement('div'));
  act(() => render(<SoloQ lcu={fakeLcu()} puuid="me" entry={null} />, root));
  await vi.waitFor(() => expect(root.querySelector('.ef-sq-panel[data-kind="runes"]')).not.toBeNull());
  expect(root.querySelector('[data-src="rofl"]')).toBeNull();
  render(null, root);
  root.remove();
});
