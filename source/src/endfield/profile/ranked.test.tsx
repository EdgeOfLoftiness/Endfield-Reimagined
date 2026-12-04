import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import { forgetOpgg } from '../opgg';
import { PROFILE_PREFS_KEY, resetProfilePrefs } from './prefs';
import { DecayAlert, decayAlerts, decayLine, RankedFile, type RankedStats } from './Ranked';
import { bandMark, daysUntil, decayStatus, forgetLadders, lpToCutoff, seasonName, serviceRecord, summarizeLadder, type RawLadder } from './rankedData';

const DAY = 86400000;
let store: Map<string, unknown>;
let root: HTMLElement;

beforeEach(() => {
  setLocale('en_US');
  store = new Map<string, unknown>([[PROFILE_PREFS_KEY, { opgg: false }]]);
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  resetProfilePrefs();
  forgetOpgg();
  forgetLadders();
  root = document.body.appendChild(document.createElement('div'));
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
  delete window.DataStore;
});

const standing = (position: number, leaguePoints: number, puuid = `p${position}`, extra: Record<string, unknown> = {}) => ({ position, leaguePoints, puuid, wins: 30, losses: 20, ...extra });

function apexLadder(): RawLadder {
  return {
    queueType: 'RANKED_SOLO_5x5',
    nextApexUpdateMillis: Date.now() + 5 * 3600000,
    divisions: [
      { tier: 'CHALLENGER', division: 'NA', standings: [standing(1, 1500), standing(2, 1400)] },
      { tier: 'GRANDMASTER', division: 'NA', standings: [standing(3, 1000), standing(4, 900), standing(5, 880)] },
      { tier: 'MASTER', division: 'NA', standings: [standing(6, 700), standing(7, 300), standing(8, 120, 'me', { positionDelta: -2 }), standing(9, 110), standing(10, 40), standing(11, 0)] },
    ],
  };
}

test('apex ladder: server position, tiers with their cutoffs, LP bins and the players around you', () => {
  const v = summarizeLadder(apexLadder(), 'me')!;
  expect(v).toMatchObject({ apex: true, tier: 'MASTER', position: 8, total: 11, delta: -2, lp: 120, binLp: 50 });
  expect(v.bands).toEqual([
    { tier: 'MASTER', players: 6, cutoff: null, first: 6 },
    { tier: 'GRANDMASTER', players: 3, cutoff: 880, first: 3 },
    { tier: 'CHALLENGER', players: 2, cutoff: 1400, first: 1 },
  ]);
  expect(v.bins).toHaveLength(31);
  expect(v.bins.reduce((a, b) => a + b, 0)).toBe(11);
  expect(v.bins[2]).toBe(2);
  expect(v.neighbors.map((n) => [n.position, n.me])).toEqual([[5, false], [6, false], [7, false], [8, true], [9, false], [10, false], [11, false]]);
  expect(lpToCutoff(v, 'GRANDMASTER')).toBe(760);
  expect(lpToCutoff(v, 'CHALLENGER')).toBe(1280);
  expect(bandMark(v)).toBeCloseTo(60);
});

test('below Master the ladder is the league of the player; nearby rows are seven at most and start at the top edge', () => {
  const raw: RawLadder = { queueType: 'RANKED_FLEX_SR', divisions: [{ tier: 'GOLD', division: 'II', standings: [standing(1, 90, 'me'), standing(2, 80), standing(3, 70), standing(4, 50), standing(5, 10), standing(6, 0)] }] };
  const v = summarizeLadder(raw, 'me')!;
  expect(v).toMatchObject({ apex: false, tier: 'GOLD', division: 'II', position: 1, total: 6, nextUpdate: null, binLp: 10 });
  expect(v.bins).toHaveLength(10);
  expect(v.neighbors.map((n) => n.position)).toEqual([1, 2, 3, 4, 5, 6]);
  expect(summarizeLadder(raw, 'someone-else')).toBeNull();
  expect(summarizeLadder({ queueType: 'RANKED_SOLO_5x5', divisions: [] }, 'me')).toBeNull();
});

test('season record: ranked seasons, best finish and apex finishes; short season names get an S', () => {
  const r = serviceRecord([
    { label: '2025', tier: 'DIAMOND', division: 2, lp: 40 },
    { label: '2024 S3', tier: 'MASTER', division: 1, lp: 85 },
    { label: '9', tier: 'GRANDMASTER', division: 1, lp: 400 },
    { label: '8', tier: null, division: null, lp: null },
  ]);
  expect(r).toEqual({ seasons: 3, best: { label: '9', tier: 'GRANDMASTER', division: 1, lp: 400 }, apex: 2 });
  expect(seasonName('9')).toBe('S9');
  expect(seasonName('2024 S3')).toBe('2024 S3');
  expect(daysUntil(Date.now() + 36.2 * DAY)).toBe(37);
  expect(daysUntil(Date.now() - DAY)).toBeNull();
});

const stats: RankedStats = {
  queueMap: {
    RANKED_SOLO_5x5: { tier: 'MASTER', division: 'NA', leaguePoints: 120, wins: 409, losses: 401, highestTier: 'MASTER', previousSeasonEndTier: 'DIAMOND', previousSeasonEndDivision: 'II', previousSeasonHighestTier: 'DIAMOND', previousSeasonHighestDivision: 'I', warnings: { daysUntilDecay: 14 } },
    RANKED_FLEX_SR: { tier: 'GOLD', division: 'II', leaguePoints: 90, wins: 10, losses: 12 },
    RANKED_TFT_DOUBLE_UP: { tier: 'IRON', division: 'II', leaguePoints: 0, wins: 0, losses: 1 },
  },
  seasons: { RANKED_SOLO_5x5: { currentSeasonEnd: Date.now() + 36.5 * DAY } },
  highestPreviousSeasonEndTier: 'DIAMOND',
  highestPreviousSeasonEndDivision: 'II',
};

function routes(url: string): Response {
  if (url === '/riotclient/region-locale') return Response.json({ region: 'LA2', webRegion: 'las' });
  if (url === '/lol-ranked/v1/league-ladders/me')
    return Response.json([apexLadder(), { queueType: 'RANKED_FLEX_SR', divisions: [{ tier: 'GOLD', division: 'II', standings: [standing(1, 95), standing(2, 90, 'me'), standing(3, 20)] }] }]);
  return new Response(null, { status: 404 });
}

test('the Ranked tab: a plate per main queue, the server ladder with a queue switch and the client record', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => routes(url)));
  act(() => render(<RankedFile puuid="me" stats={stats} queues={[]} />, root));
  await vi.waitFor(() => expect(root.querySelector('.ef-rk')!.getAttribute('data-state')).toBe('ready'));
  await vi.waitFor(() => expect(root.querySelector('.ef-rk-ladder small')!.textContent).toContain('LAS'));
  const plates = [...root.querySelectorAll<HTMLElement>('.ef-rk-plate')];
  expect(plates.map((p) => p.dataset.tier)).toEqual(['MASTER', 'GOLD']);
  expect(plates[0]!.querySelector('h4')!.textContent).toBe('SOLO/DUO SEASON ENDS IN 37D');
  expect([...plates[0]!.querySelectorAll('dd')].map((d) => d.textContent)).toEqual(['Master', 'Diamond II', 'Diamond I']);
  expect([...plates[0]!.querySelectorAll('.ef-sq-tags span')].map((s) => s.textContent)).toEqual(['LADDER #8', '810 GAMES']);
  expect(root.querySelector('.ef-rk-decay')).toBeNull();
  expect(plates[0]!.querySelector('.ef-rk-lpbar')).toBeNull();
  expect(plates[1]!.querySelector<HTMLElement>('.ef-rk-lpbar i')!.style.width).toBe('90%');
  expect([...plates[1]!.querySelectorAll('.ef-sq-tags span')].map((s) => s.textContent)).toEqual(['LEAGUE #2', '22 GAMES']);
  const ladder = root.querySelector<HTMLElement>('.ef-rk-ladder')!;
  expect(ladder.querySelector('h4')!.textContent).toBe('SERVER LADDER LAS · RIOT CLIENT');
  expect(ladder.querySelector('.ef-rk-pos b')!.textContent).toBe('#8');
  expect(ladder.querySelector('.ef-rk-pos em')!.textContent).toBe('↓2');
  expect(ladder.querySelector('.ef-rk-pos span')!.textContent).toBe('OF 11 MASTER+ PLAYERS ON LAS');
  expect(ladder.querySelector('.ef-rk-pos small')!.textContent).toBe('TOP 72.7% OF THE APEX LADDER · SOLO/DUO');
  expect([...ladder.querySelectorAll('.ef-rk-goals dd')].map((d) => d.textContent)).toEqual(['+760 LP', '+1,280 LP', '7 · 3']);
  expect([...ladder.querySelectorAll('.ef-rk-near li b')].map((b) => b.textContent)).toEqual(['+760 LP', '+580 LP', '+180 LP', 'YOU', '−10 LP', '−80 LP', '−120 LP']);
  expect(ladder.querySelector('.ef-rk-bands li[data-me="true"]')!.textContent).toContain('MASTER6');
  expect(ladder.querySelector('.ef-rk-foot')!.textContent).toContain('NEXT LADDER UPDATE IN 5H');
  act(() => [...ladder.querySelectorAll<HTMLButtonElement>('.ef-rk-switch button')].find((b) => b.textContent === 'FLEX')!.click());
  expect(ladder.querySelector('h4')!.textContent).toBe('LEAGUE STANDING LAS · RIOT CLIENT');
  expect(ladder.querySelector('.ef-rk-pos span')!.textContent).toBe('OF 3 IN YOUR GOLD II LEAGUE');
  expect([...ladder.querySelectorAll('.ef-rk-goals dt')].map((d) => d.textContent)).toEqual(['TO MASTER', 'ABOVE · BELOW']);
  expect(ladder.querySelector('.ef-rk-goals dd')!.textContent).toBe('+1,310 LP');
  expect(ladder.querySelector('.ef-rk-bands')).toBeNull();
  const history = root.querySelector('.ef-rk-history')!;
  expect(history.querySelector('h4')!.textContent).toBe('SEASON HISTORY SOLO/DUO · RIOT CLIENT · OP.GG OFF');
  expect([...history.querySelectorAll('.ef-rk-strip li')].map((li) => li.textContent)).toEqual(['LASTD2 ', 'NOWM120 LP']);
  expect([...history.querySelectorAll<HTMLElement>('.ef-sq-chart > i')].map((i) => i.title)).toEqual(['LAST · DIAMOND II', 'NOW · MASTER · 120 LP']);
  expect([...history.querySelectorAll('.ef-rk-record dd')].map((d) => d.textContent)).toEqual(['—', 'Diamond II', '—', 'Master']);
  expect(root.querySelector('.ef-rk-others')).toBeNull();
});

test('with OP.GG DATA the history lists every past season with its chart and the season record', async () => {
  store.set(PROFILE_PREFS_KEY, { opgg: true });
  resetProfilePrefs();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (url === '/lol-summoner/v2/summoners/puuid/me') return Response.json({ gameName: 'Fred', tagLine: 'LAS' });
      if (url.includes('/summoners?riot_id=')) return Response.json({ data: [{ summoner_id: 'sid', game_name: 'Fred', tagline: 'LAS' }] });
      if (url.endsWith('/meta/seasons')) return Response.json({ data: [{ id: 33, display_value: 2026 }, { id: 31, display_value: 2025 }, { id: 29, display_value: 2024, split: 3 }, { id: 13, display_value: 9 }] });
      if (url.includes('/las/summoners/sid/summary'))
        return Response.json({
          data: {
            summoner: {
              updated_at: new Date().toISOString(),
              most_champions: { season_id: 33 },
              previous_seasons: [
                { season_id: 31, tier_info: { tier: 'DIAMOND', division: 2, lp: 40 } },
                { season_id: 29, tier_info: { tier: 'MASTER', division: 1, lp: 85 } },
                { season_id: 13, tier_info: { tier: 'PLATINUM', division: 3, lp: 12 } },
              ],
            },
          },
        });
      return routes(url);
    }),
  );
  act(() => render(<RankedFile puuid="me" stats={stats} queues={[]} />, root));
  await vi.waitFor(() => expect(root.querySelectorAll('.ef-rk-history .ef-sq-chart > i')).toHaveLength(4));
  const history = root.querySelector('.ef-rk-history')!;
  expect(history.querySelector('h4 small')!.textContent).toBe('SOLO/DUO · 3 PAST SEASONS · OP.GG · 0M AGO');
  expect([...history.querySelectorAll('.ef-rk-strip li small')].map((s) => s.textContent)).toEqual(['S9', '2024 S3', '2025', 'NOW']);
  expect([...history.querySelectorAll('.ef-rk-strip li b')].map((s) => s.textContent)).toEqual(['P3', 'M', 'D2', 'M']);
  expect([...history.querySelectorAll('.ef-sq-chart-x span')].map((s) => s.textContent)).toEqual(['S9', 'NOW']);
  expect([...history.querySelectorAll('.ef-rk-record dd')].map((d) => d.textContent)).toEqual(['4', 'M 852024 S3', '1', 'Master']);
});

test('unranked queues still get a plate; other ranked queues get their own row; no ladder entry says so', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 404 })));
  const unranked: RankedStats = { queueMap: { RANKED_SOLO_5x5: { tier: '', division: 'NA', provisionalGamesRemaining: 5 }, RANKED_PREMADE_5x5: { tier: 'BRONZE', division: 'III', leaguePoints: 20, wins: 2, losses: 2 } } };
  const queues = [{ id: 710, type: 'RANKED_PREMADE_5x5', name: 'Ranked 5x5', shortName: '', description: '', gameMode: 'CLASSIC' }] as never;
  act(() => render(<RankedFile puuid="me" stats={unranked} queues={queues} />, root));
  await vi.waitFor(() => expect(root.querySelector('.ef-rk')!.getAttribute('data-state')).toBe('ready'));
  const plates = [...root.querySelectorAll<HTMLElement>('.ef-rk-plate')];
  expect(plates.map((p) => p.dataset.tier)).toEqual(['UNRANKED', 'UNRANKED']);
  expect(plates[0]!.querySelector('.ef-rk-head')!.textContent).toBe('Unranked5 PLACEMENTS LEFT');
  expect(plates[1]!.querySelector('.ef-rk-head')!.textContent).toBe('UnrankedNO RANK THIS SEASON');
  expect(root.querySelector('.ef-rk-ladder .ef-dos-empty')!.textContent).toBe('NO LADDER POSITION');
  expect([...root.querySelectorAll('.ef-rk-other')].map((li) => li.textContent)).toEqual(['Ranked 5x5Bronze III20 LP · 2W 2L']);
});

test('decay follows Riot rules: Diamond banks 7 days a game up to 28 and loses 50 LP a day; Master+ banks 1 up to 14 and loses 75', () => {
  const now = Date.UTC(2026, 11, 1, 12);
  const season = now + 37 * DAY;
  const master = decayStatus({ tier: 'MASTER', division: 'NA', leaguePoints: 120, warnings: { daysUntilDecay: 14 } }, season, now)!;
  expect(master).toMatchObject({ days: 14, max: 14, perGame: 1, lpPerDay: 75, level: 'safe', refill: 0, seasonLeft: 37, safeToEnd: false, gamesForEnd: 0, dropTo: 'DIAMOND II', dropAfter: 2 });
  expect(decayLine(master)).toEqual({ head: 'SAFE 14D', note: 'UNTIL DEC 15 · +1D PER GAME' });
  const diamond = decayStatus({ tier: 'DIAMOND', division: 'IV', leaguePoints: 40, warnings: { daysUntilDecay: 10 } }, season, now)!;
  expect(diamond).toMatchObject({ days: 10, max: 28, perGame: 7, lpPerDay: 50, level: 'safe', refill: 3, dropTo: 'EMERALD I', dropAfter: 1 });
  expect(decayStatus({ tier: 'DIAMOND', division: 'II', warnings: { daysUntilDecay: 6 } }, null, now)).toMatchObject({ level: 'watch', dropTo: 'DIAMOND III', safeToEnd: null });
  expect(decayStatus({ tier: 'GRANDMASTER', warnings: { daysUntilDecay: 9, displayDecayWarning: true } }, null, now)!.level).toBe('danger');
  const decaying = decayStatus({ tier: 'MASTER', leaguePoints: 75, warnings: { daysUntilDecay: 0 } }, null, now)!;
  expect(decaying).toMatchObject({ level: 'decaying', dropAfter: 1 });
  expect(decayLine(decaying)).toEqual({ head: 'DECAYING', note: '−75 LP / DAY · DIAMOND II IN 1 DAY' });
  const endSoon = decayStatus({ tier: 'MASTER', leaguePoints: 10, warnings: { daysUntilDecay: 4 } }, now + 5 * DAY, now)!;
  expect(endSoon).toMatchObject({ seasonLeft: 5, safeToEnd: false, gamesForEnd: 2 });
  expect(decayLine(endSoon).note).toBe('PLAY 2 GAMES BEFORE THE SEASON ENDS');
  expect(decayLine(decayStatus({ tier: 'DIAMOND', warnings: { daysUntilDecay: 20 } }, now + 9 * DAY, now)!).note).toBe('SAFE UNTIL THE SEASON ENDS');
  expect(decayStatus({ tier: 'EMERALD', warnings: { daysUntilDecay: 14 } }, null, now)).toBeNull();
  expect(decayStatus({ tier: 'MASTER', warnings: { daysUntilDecay: -1 } }, null, now)).toBeNull();
  expect(decayStatus({ tier: 'MASTER' }, null, now)).toBeNull();
});

test('your own profile shows the decay bank per queue and the header warns only when it runs low', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url: string) => routes(url)));
  const mine: RankedStats = {
    ...stats,
    queueMap: { ...stats.queueMap, RANKED_FLEX_SR: { tier: 'DIAMOND', division: 'I', leaguePoints: 30, wins: 5, losses: 5, warnings: { daysUntilDecay: 2 } } },
  };
  act(() => render(<RankedFile puuid="me" stats={mine} queues={[]} own />, root));
  const meters = [...root.querySelectorAll<HTMLElement>('.ef-rk-decay')];
  expect(meters.map((m) => m.dataset.level)).toEqual(['safe', 'danger']);
  expect(meters[0]!.querySelector('b')!.textContent).toBe('SAFE 14D');
  expect(meters[0]!.querySelectorAll('.ef-rk-bank i')).toHaveLength(14);
  expect(meters[0]!.querySelectorAll('.ef-rk-bank i[data-on="true"]')).toHaveLength(14);
  expect(meters[1]!.querySelectorAll('.ef-rk-bank i')).toHaveLength(28);
  expect(meters[1]!.querySelector('span')!.textContent).toMatch(/^DECAY ON [A-Z]{3} \d{1,2} · 1 GAME = \+7D$/);
  expect(meters[1]!.title).toContain('lose 50 LP per day; at 0 LP you drop to Diamond II');
  expect(root.querySelector('.ef-rk-plate .ef-sq-tags')).toBeNull();
  render(null, root);
  const open = vi.fn();
  act(() => render(<DecayAlert stats={mine} onOpen={open} />, root));
  const chips = [...root.querySelectorAll<HTMLButtonElement>('.ef-pf-decay')];
  expect(chips.map((c) => [c.dataset.level, c.textContent])).toEqual([['danger', '!FLEX · DECAY IN 2D']]);
  act(() => chips[0]!.click());
  expect(open).toHaveBeenCalledOnce();

  expect(decayAlerts(mine).map((x) => x.q)).toEqual(['RANKED_FLEX_SR']);
  expect(decayAlerts(stats)).toEqual([]);
  expect(decayAlerts(null)).toEqual([]);
});

test('the 2019 crest is used for the queue plate', () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 404 })));
  act(() => render(<RankedFile puuid="me" stats={{ queueMap: { RANKED_SOLO_5x5: { tier: 'PLATINUM', division: 'I' } } }} queues={[]} />, root));
  expect(root.querySelector<HTMLElement>('.ef-rk-crest')!.style.backgroundImage).toContain('endfield/img/oldranks/assets/full%20crests/platinum.webp');
});
