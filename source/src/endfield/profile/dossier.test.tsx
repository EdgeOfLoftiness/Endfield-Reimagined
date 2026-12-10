import { render } from 'preact';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { forgetOpgg } from '../opgg';
import { dossier, forgetDossiers, liveLeague } from './data';
import { DossierPanels } from './Dossier';
import { DEFAULT_PROFILE_PREFS, type ProfilePrefs } from './prefs';

const match = (champ: number, win: boolean, queueId = 420, gameDuration = 1800) => ({
  gameDuration,
  queueId,
  participantIdentities: [{ participantId: 1, player: { puuid: 'me' } }],
  participants: [{ participantId: 1, championId: champ, stats: { win, kills: 4, deaths: 2, assists: 6, totalMinionsKilled: 180, neutralMinionsKilled: 0 } }],
});

beforeEach(() => {
  forgetDossiers();
  forgetOpgg();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url === '/lol-game-data/assets/v1/champion-summary.json') return Response.json([{ id: 103, name: 'Ahri' }, { id: 238, name: 'Zed' }, { id: 64, name: 'Lee Sin' }]);
      if (url === '/lol-match-history/v1/products/lol/me/matches')
        return Response.json({ games: { games: [match(103, true), match(103, true), match(238, false, 450), match(64, true, 420, 120), match(103, false)] } });
      if (url === '/lol-champion-mastery/v1/me/champion-mastery')
        return Response.json([{ championId: 238, championLevel: 7, championPoints: 90000 }, { championId: 103, championLevel: 10, championPoints: 250000 }]);
      return new Response(null, { status: 404 });
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

const prefs = (over: Partial<ProfilePrefs> = {}): ProfilePrefs => ({ ...DEFAULT_PROFILE_PREFS, opgg: false, ...over });

test('field record skips remakes, keeps the newest games first in the form and adds up KDA and CS', async () => {
  const data = await dossier('me', prefs());
  expect(data.record).toMatchObject({ games: 4, wins: 2, losses: 2, rate: 50, kda: 5, csMin: 6 });
  expect(data.record!.form).toEqual([false, false, true, true]);
  expect(data.top.map((c) => [c.name, c.level])).toEqual([['Ahri', 10], ['Zed', 7]]);
  expect(data.recent.map((c) => [c.name, c.games, c.rate])).toEqual([['Ahri', 3, 67], ['Zed', 1, 0]]);
});

test('queue and range preferences narrow the record; lite mode skips mastery', async () => {
  const ranked = await dossier('me', prefs({ queue: 'ranked' }));
  expect(ranked.record!.games).toBe(3);
  const two = await dossier('me', prefs({ games: 2 }));
  expect(two.record!.games).toBe(2);
  const lite = await dossier('me', prefs(), true);
  expect(lite.top).toEqual([]);
});

test('the panels show the record, the top operators by mastery and the recent ones', async () => {
  const data = await dossier('me', prefs());
  const root = document.createElement('div');
  render(<DossierPanels data={data} queue="all" />, root);
  expect(root.querySelector('[data-kind="record"] h4')!.textContent).toBe('FIELD RECORD LAST 4');
  expect([...root.querySelectorAll('.ef-dos-op figcaption b')].map((b) => b.textContent)).toEqual(['Ahri', 'Zed']);
  expect(root.querySelector('.ef-dos-op small')!.textContent).toBe('M10 · 250K');
  expect(root.querySelector('[data-kind="recent"] h4')!.textContent).toBe('RECENT OPERATORS LAST 4');
  expect(root.querySelector('.ef-dos-list small')!.textContent).toBe('3G · 5.0 KDA');
  render(null, root);
});

const OPGG = 'https://lol-api-summoner.op.gg/api';

function withOpgg(queueMap: Record<string, unknown> | null) {
  const local = fetch as unknown as (url: string) => Promise<Response>;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url === '/riotclient/region-locale') return Response.json({ region: 'LA2' });
      if (url === '/lol-summoner/v2/summoners/puuid/me') return Response.json({ gameName: 'Tester', tagLine: 'LAS' });
      if (url === '/lol-ranked/v1/ranked-stats/me') return queueMap ? Response.json({ queueMap }) : new Response(null, { status: 404 });
      if (url === `${OPGG}/v3/las/summoners?riot_id=Tester%23LAS`) return Response.json({ data: [{ game_name: 'Tester', tagline: 'LAS', summoner_id: 'abc' }] });
      if (url === `${OPGG}/meta/seasons`) return Response.json({ data: [{ id: 33, display_value: '2026' }] });
      if (url === `${OPGG}/las/summoners/abc/summary`)
        return Response.json({
          data: {
            summoner: {
              updated_at: new Date(Date.now() - 3 * 3600000).toISOString(),
              league_stats: [
                { game_type: 'SOLORANKED', win: 420, lose: 418, is_hot_streak: true, tier_info: { tier: 'MASTER', division: 1, lp: 71 } },
                { game_type: 'FLEXRANKED', win: 60, lose: 55, tier_info: { tier: 'DIAMOND', division: 1, lp: 80 } },
              ],
              most_champions: { season_id: 33, champion_stats: [] },
            },
          },
        });
      return local(url);
    }),
  );
}

const record = (root: HTMLElement) => root.querySelector('[data-kind="record"]')!;
const cells = (root: HTMLElement) => [...record(root).querySelectorAll('.ef-dos-stats > div')].map((d) => d.textContent);

test('the season plate takes rank, LP and W/L from the Riot client, not from op.gg', async () => {
  withOpgg({
    RANKED_SOLO_5x5: { tier: 'MASTER', division: 'NA', leaguePoints: 126, wins: 426, losses: 421 },
    RANKED_FLEX_SR: { tier: 'MASTER', division: 'NA', leaguePoints: 0, wins: 63, losses: 57 },
  });
  const data = await dossier('me', prefs({ opgg: true }));
  expect(data.op!.solo).toMatchObject({ tier: 'MASTER', division: null, lp: 126, wins: 426, losses: 421, games: 847, rate: 50, hot: true, rank: 'client', counts: 'client' });
  expect(data.op!.flex).toMatchObject({ tier: 'MASTER', lp: 0, wins: 63, losses: 57, rank: 'client' });
  const root = document.createElement('div');
  render(<DossierPanels data={data} queue="all" />, root);
  expect(record(root).querySelector('h4')!.textContent).toBe('SEASON 2026 RIOT CLIENT');
  expect(cells(root)).toEqual(['W / L426/421', 'GAMES847', 'MASTER126 LP']);
  expect(record(root).querySelector('.ef-dos-sub')!.textContent).toBe('FLEX 63W 57L · 53% · M');
  render(null, root);
});

test('when the client hides the losses the W/L stays from op.gg but rank and LP are still the client ones', async () => {
  withOpgg({ RANKED_SOLO_5x5: { tier: 'DIAMOND', division: 'I', leaguePoints: 12, wins: 425, losses: 0 } });
  const data = await dossier('me', prefs({ opgg: true }));
  expect(data.op!.solo).toMatchObject({ tier: 'DIAMOND', division: 1, lp: 12, wins: 420, losses: 418, rank: 'client', counts: 'opgg' });
  expect(data.op!.flex).toMatchObject({ tier: 'DIAMOND', lp: 80, rank: 'opgg', counts: 'opgg' });
  const root = document.createElement('div');
  render(<DossierPanels data={data} queue="all" />, root);
  expect(record(root).querySelector('h4 small')!.textContent).toBe('W/L OP.GG · 3H AGO');
  expect(cells(root)[2]).toBe('DIAMOND I12 LP');
  render(null, root);
});

test('without a client answer the plate keeps the op.gg league', async () => {
  withOpgg(null);
  const data = await dossier('me', prefs({ opgg: true }));
  expect(data.op!.solo).toMatchObject({ tier: 'MASTER', lp: 71, wins: 420, losses: 418, rank: 'opgg', counts: 'opgg' });
  const root = document.createElement('div');
  render(<DossierPanels data={data} queue="all" />, root);
  expect(record(root).querySelector('h4 small')!.textContent).toBe('OP.GG · 3H AGO');
  render(null, root);
});

test('liveLeague builds the league from the client alone when op.gg has none, and gives up without any W/L', () => {
  expect(liveLeague('RANKED_SOLO_5x5', null, { tier: 'GOLD', division: 'II', leaguePoints: 40, wins: 10, losses: 8 })).toMatchObject({ tier: 'GOLD', division: 2, lp: 40, games: 18, rate: 56, hot: false, counts: 'client' });
  expect(liveLeague('RANKED_SOLO_5x5', null, { tier: 'GOLD', division: 'II', leaguePoints: 40, wins: 10, losses: 0 })).toBeNull();
  expect(liveLeague('RANKED_SOLO_5x5', null, { tier: 'NONE' })).toBeNull();
});
