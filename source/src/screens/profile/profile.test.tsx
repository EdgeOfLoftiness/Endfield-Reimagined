import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Lcu } from '../../lcu';
import { fakeLcu, queue, ready } from '../../test/fixtures';
import { relativeDay } from './data';
import { goldLead } from './matchStats';
import { Profile } from './Profile';
import { profileRequest } from '../../shell/nav';
import { HOVER_DELAY_MS } from './PlayerHover';

let root: HTMLElement;
let fetchMock: ReturnType<typeof vi.fn>;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 0))));
const tab = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('.rlc-tabs-text button')].find((b) => b.textContent === text)!;
const btn = (text: string) => [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === text)!;

const part = (participantId: number, teamId: number, championId: number, stats: Record<string, unknown>, lane = 'MIDDLE', role = 'SOLO') => ({ participantId, teamId, championId, spell1Id: 4, spell2Id: 14, stats, timeline: { lane, role } });
const ident = (participantId: number, gameName: string, puuid: string) => ({ participantId, player: { gameName, puuid, summonerName: '' } });
const NOW = Date.UTC(2026, 9, 5, 18);
const DAYS: Record<number, number> = { 1: Date.UTC(2026, 9, 5, 14), 2: Date.UTC(2026, 9, 5, 12), 3: Date.UTC(2026, 9, 4, 14) };
const listGame = (gameId: number, win: boolean, queueId = 400, lane = 'MIDDLE', role = 'SOLO') => ({
  gameId, queueId, mapId: queueId === 450 || queueId === 2400 ? 12 : 11, gameDuration: 1721, gameCreation: DAYS[gameId] ?? Date.UTC(2026, 9, 2, 14),
  participants: [part(1, 100, 103, { kills: 8, deaths: 2, assists: 11, win, champLevel: 14, totalMinionsKilled: 150, neutralMinionsKilled: 10, item0: 3089, item6: 3340, ...(queueId === 2400 ? {} : { perk0: 8112, perkSubStyle: 8200 }) }, lane, role)],
  participantIdentities: [ident(1, 'Fred', 'me')],
});
const fullGame = {
  ...listGame(1, true),
  gameDuration: 1800,
  participants: [part(1, 100, 103, { kills: 8, deaths: 2, assists: 11, win: true, totalDamageDealtToChampions: 31000, goldEarned: 12500, visionScore: 30, totalMinionsKilled: 190, neutralMinionsKilled: 24, damageDealtToObjectives: 5000, item0: 3089, item1: 0, item6: 3340, champLevel: 16, perk0: 8112, perkSubStyle: 8200 }),
    part(6, 200, 238, { kills: 6, deaths: 5, assists: 2, win: false, totalDamageDealtToChampions: 24000, goldEarned: 11000, visionScore: 12, totalMinionsKilled: 170, neutralMinionsKilled: 0, damageDealtToObjectives: 2000 })],
  participantIdentities: [ident(1, 'Fred', 'me'), { participantId: 6, player: { ...ident(6, '<i>Zack</i>', 'z').player, summonerId: 66 } }],
};
const timeline = { frames: [{ timestamp: 0, participantFrames: { '1': { participantId: 1, totalGold: 500 }, '6': { participantId: 6, totalGold: 500 } } }, { timestamp: 60000, participantFrames: { '1': { participantId: 1, totalGold: 900 }, '6': { participantId: 6, totalGold: 700 } } }] };
const ranked = { queueMap: { RANKED_SOLO_5x5: { tier: 'GOLD', division: 'II', leaguePoints: 48, wins: 54, losses: 46, previousSeasonEndTier: 'GOLD', previousSeasonEndDivision: 'IV', highestTier: 'PLATINUM', highestDivision: 'IV' }, RANKED_FLEX_SR: { tier: 'SILVER', division: 'I', leaguePoints: 12, wins: 20, losses: 18 }, RANKED_TFT: { tier: '', division: 'NA', leaguePoints: 0, wins: 0, losses: 0, provisionalGamesRemaining: 3 }, RANKED_TFT_DOUBLE_UP: { tier: 'GOLD', division: 'I', leaguePoints: 10, wins: 3, losses: 1, provisionalGamesRemaining: 2 }, RANKED_PREMADE_5x5: { tier: 'BRONZE', division: 'III', leaguePoints: 20, wins: 2, losses: 2 }, JADE_RANKED_SOLO_5x5: { tier: 'SILVER', division: 'II', leaguePoints: 5, wins: 1, losses: 0, provisionalGamesRemaining: 2 } } };
const mastery = [{ championId: 103, championLevel: 23, championPoints: 219000, championPointsSinceLastLevel: 2750, championPointsUntilNextLevel: 8250, lastPlayTime: 1000 }, { championId: 238, championLevel: 5, championPoints: 31000, championPointsSinceLastLevel: 0, championPointsUntilNextLevel: 0, lastPlayTime: 2000 }];

function routes(url: string): unknown {
  if (url === '/lol-summoner/v2/summoners/puuid/me') return { gameName: 'Fred', tagLine: 'TAG', summonerLevel: 312, profileIconId: 29 };
  if (url === '/lol-match-history/v1/products/lol/me/matches') return { games: { games: [listGame(1, true), listGame(2, false, 420, 'BOTTOM', 'DUO_SUPPORT'), listGame(3, true, 440), listGame(4, false, 450), listGame(5, true, 2400)] } };
  if (url === '/lol-match-history/v1/games/1') return fullGame;
  if (url === '/lol-match-history/v1/game-timelines/1') return timeline;
  if (url === '/lol-ranked/v1/ranked-stats/me' || url === '/lol-ranked/v1/ranked-stats/z') return ranked;
  if (url === '/lol-champion-mastery/v1/me/champion-mastery') return mastery;
  if (url === '/lol-game-data/assets/v1/perks.json') return [{ id: 8112, name: 'Electrocute', iconPath: '/r/8112.png' }];
  if (url === '/lol-game-data/assets/v1/perkstyles.json') return { styles: [{ id: 8200, name: 'Sorcery', iconPath: '/r/8200.png' }] };
  return null;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  setLocale('en_US');
  root = document.body.appendChild(document.createElement('div'));
  fetchMock = vi.fn(async (url: string) => {
    const body = routes(url);
    return body === null ? new Response(null, { status: 404 }) : new Response(JSON.stringify(body), { status: 200 });
  });
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  render(null, root);
  root.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function mount() {
  const lcu = fakeLcu();
  lcu.game = {
    ...lcu.game,
    champions: async () => new Map([[103, { id: 103, name: 'Ahri', icon: '/i/103.png', roles: [] }], [238, { id: 238, name: 'Zed', icon: '/i/238.png', roles: [] }]]),
    items: async () => new Map([[3089, '/it/3089.png'], [3340, '/it/3340.png']]),
    splash: async (id) => (id === 103000 ? '/s/103000.jpg' : null),
    spells: async () => new Map([[4, { id: 4, name: 'Flash', icon: '/sp/4.png', gameModes: [] }], [14, { id: 14, name: 'Ignite', icon: '/sp/14.png', gameModes: [] }]]),
  };
  lcu.queues.value = ready([queue({ id: 400, name: 'Normal (Draft Pick)' }), queue({ id: 420, name: 'Ranked Solo/Duo' }), queue({ id: 450, name: 'ARAM' }), queue({ id: 710, type: 'RANKED_PREMADE_5x5', name: 'Ranked 5x5' }), queue({ id: 4310, type: 'JADE_RANKED_SOLO_5x5', name: '', gameMode: 'JADE', description: 'Classic 5x5' })]) as Lcu['queues']['value'];
  act(() => render(<Profile lcu={lcu} puuid="me" />, root));
  return lcu;
}

test('showcase: big name and one line with rank, level and win rate', async () => {
  mount();
  await settle();
  await settle();
  expect(root.querySelector('.rlc-pf-name')!.textContent).toBe('Fred');
  const rank = root.querySelector('.rlc-pf-line .rlc-rank')!;
  expect(rank.querySelector('img')!.getAttribute('src')).toContain('oldranks/assets/full%20crests/gold.webp');
  expect(rank.textContent).toBe('• Gold II 48 LP');
  expect(root.querySelector('.rlc-pf-line > span:last-child')!.textContent).toBe('level 312 · 54% win rate');
  expect(root.querySelector('.rlc-pf-banner')).toBeNull();
  expect(root.querySelector('.rlc-pf-crest .rlc-pf-icon')).not.toBeNull();
  expect(root.querySelector('.rlc-pf-sheet')).toBeNull();
  expect(root.querySelector('.ef-dossier')).not.toBeNull();
});

const openHistory = async () => {
  act(() => tab('Match history').click());
  await settle();
  await settle();
};
const esc = () => act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));

test('history: the sheet slides up with the per-day feed and the rank, roles and KDA column; the top strip stays', async () => {
  mount();
  await settle();
  await openHistory();
  const sheet = root.querySelector('.rlc-pf-sheet')!;
  expect(sheet).not.toBeNull();
  expect(root.querySelector('.rlc-profile')!.getAttribute('data-sheet')).toBe('true');
  expect(root.querySelector('.rlc-pf-name')!.textContent).toBe('Fred');
  const days = [...sheet.querySelectorAll('.rlc-pf-day')];
  expect(days.map((d) => d.querySelector('h3')!.textContent)).toEqual(['today', 'yesterday', 'Oct 02']);
  expect(days.map((d) => d.querySelectorAll('.rlc-mh-row').length)).toEqual([2, 1, 2]);
  const first = days[0]!.querySelector('.rlc-mh-row')!;
  expect(first.querySelector('.rlc-mh-champ img')!.getAttribute('alt')).toBe('Ahri');
  expect(first.querySelector('img.rlc-mh-art')!.getAttribute('src')).toBe('/s/103000.jpg');
  expect(first.querySelector('.rlc-mh-result b')!.textContent).toBe('Victory');
  expect(first.querySelector('.rlc-mh-meta')!.textContent).toBe('Normal (Draft Pick) · Middle');
  expect(first.querySelector('.rlc-mh-kda')!.textContent).toBe('8/2/11');
  expect(first.textContent).toContain('28:41');
  expect(first.querySelector('.rlc-md-lvl')!.textContent).toBe('14');
  expect([...first.querySelectorAll('img.rlc-md-spell')].map((i) => i.getAttribute('alt'))).toEqual(['Flash', 'Ignite']);
  expect([...first.querySelectorAll('img.rlc-md-rune')].map((i) => i.getAttribute('src'))).toEqual(['/r/8112.png', '/r/8200.png']);
  expect(first.querySelector('.rlc-mh-ratio')!.textContent).toBe('9.5 KDA');
  expect(first.querySelector('.rlc-mh-cs')!.textContent).toBe('160 CS5.6/min');
  expect([...first.querySelectorAll('.rlc-md-item')].map((i) => i.getAttribute('src'))).toEqual(['/it/3089.png', null, null, null, null, null, '/it/3340.png']);
  expect(days.map((d) => d.querySelector('.rlc-pf-tally')!.textContent)).toEqual(['1W 1L', '1W 0L', '1W 1L']);
  expect(days[0]!.querySelectorAll('.rlc-mh-meta')[1]!.textContent).toBe('Ranked Solo/Duo · Support');
  expect(days[2]!.querySelector('.rlc-mh-meta')!.textContent).toBe('ARAM');
  const ranks = [...sheet.querySelectorAll('.rlc-pf-elo')];
  expect(ranks).toHaveLength(2);
  expect(ranks[0]!.textContent).toContain('Gold II');
  expect(ranks[0]!.textContent).toContain('Solo/Duo · 48 LP');
  expect(ranks[0]!.querySelector<HTMLElement>('.rlc-pf-bar i')!.style.width).toBe('48%');
  const roles = sheet.querySelector('.rlc-pf-roles')!;
  expect([...roles.children].slice(3).map((c) => c.textContent)).toEqual(['Middle', '', '100%', 'Support', '', '0%']);
  expect(sheet.querySelector('.rlc-pf-kda polyline')!.getAttribute('points')!.split(' ')).toHaveLength(5);
  expect(sheet.textContent).toContain('average 9.5');
});

test('history: Esc, clicking the tab again or switching tabs lowers the sheet', async () => {
  mount();
  await settle();
  await openHistory();
  esc();
  expect(root.querySelector('.rlc-pf-sheet')).toBeNull();
  expect(root.querySelector('.rlc-profile')!.getAttribute('data-tab')).toBe('summary');
  await openHistory();
  act(() => tab('Match history').click());
  expect(root.querySelector('.rlc-pf-sheet')).toBeNull();
  await openHistory();
  act(() => tab('Ranked').click());
  const sheet = root.querySelector('.rlc-pf-sheet')!;
  expect(sheet.getAttribute('aria-label')).toBe('Ranked');
  expect(sheet.querySelectorAll('.ef-rk-plate')).toHaveLength(2);
  expect(root.querySelector('.rlc-pf-showcase .rlc-pf-name')).not.toBeNull();
  esc();
  expect(root.querySelector('.rlc-pf-sheet')).toBeNull();
});

test('history: queue filter; a single fetch, no load more', async () => {
  mount();
  await settle();
  await openHistory();
  const rows = () => [...root.querySelectorAll('.rlc-mh-row')];
  expect(rows().map((r) => r.getAttribute('data-win'))).toEqual(['true', 'false', 'true', 'false', 'true']);
  expect(root.querySelector('.rlc-queue-chip')).toBeNull();
  const game = () => root.querySelector<HTMLButtonElement>('.rlc-pf-game button[aria-pressed="true"]')!;
  const menu = () => root.querySelector<HTMLElement>('.rlc-pf-menu');
  const opts = () => [...root.querySelectorAll<HTMLButtonElement>('.rlc-pf-menu [role="option"]')];
  expect(menu()).toBeNull();
  expect(game().getAttribute('aria-haspopup')).toBe('listbox');
  act(() => game().click());
  expect(game().getAttribute('aria-expanded')).toBe('true');
  expect(opts().map((o) => o.textContent)).toEqual(['All', 'Ranked', 'Normal', 'ARAM']);
  expect(opts()[0]!.getAttribute('aria-selected')).toBe('true');
  act(() => opts()[1]!.click());
  expect(menu()).toBeNull();
  expect(rows()).toHaveLength(2);
  expect(game().querySelector('small')!.textContent).toBe('Ranked');
  act(() => game().click());
  expect(menu()!.style.getPropertyValue('--i')).toBe('1');
  act(() => void document.body.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })));
  expect(menu()).toBeNull();
  expect(rows()).toHaveLength(2);
  act(() => game().click());
  act(() => opts()[0]!.click());
  expect(rows()).toHaveLength(5);
  expect(game().querySelector('small')).toBeNull();
  expect([...root.querySelectorAll('button')].some((b) => b.textContent === 'Load more')).toBe(false);
  const mayhem = rows()[4]!.querySelector('.rlc-md-loadout')!;
  expect(mayhem.getAttribute('data-runes')).toBe('false');
  expect(mayhem.querySelectorAll('.rlc-md-spell')).toHaveLength(2);
  expect(mayhem.querySelectorAll('.rlc-md-rune')).toHaveLength(0);
  expect(fetchMock.mock.calls.filter((c) => String(c[0]).includes('/matches'))).toHaveLength(1);
});

test('match detail: scoreboard with both teams, stats and gold chart; back', async () => {
  mount();
  await settle();
  act(() => tab('Match history').click());
  await settle();
  await settle();
  act(() => (root.querySelector('.rlc-mh-row') as HTMLButtonElement).click());
  await settle();
  await settle();
  const detail = root.querySelector('.rlc-pf-sheet > .rlc-md')!;
  expect(detail.querySelector('.rlc-md-result')!.textContent).toBe('Victory');
  expect(detail.querySelectorAll('.rlc-md-team')).toHaveLength(2);
  expect(detail.textContent).toContain('<i>Zack</i>');
  expect(detail.querySelector('i')).toBeNull();
  act(() => btn('Stats').click());
  expect(detail.textContent).toContain('12,500');
  act(() => btn('Charts').click());
  await settle();
  const lead = root.querySelector('.rlc-mc-lead')!.closest('figure')!;
  expect(lead.querySelectorAll('polyline')).toHaveLength(1);
  expect([...lead.querySelectorAll('.rlc-md-grid text')].map((e) => e.textContent)).toEqual(['200', '100', '0', '100', '200']);
  expect([...lead.querySelectorAll('.rlc-md-axis')].map((e) => e.textContent)).toEqual(['0 min', '1 min']);
  expect(lead.querySelector('.rlc-mc-note')!.textContent).toBe('At the end: Blue team +200');
  expect([...root.querySelectorAll('.rlc-md-chart figcaption b')].map((b) => b.textContent)).toEqual(['Gold advantage', 'Per player', 'Objectives', 'Kills per minute', 'Kill map', 'Comparison']);
  expect([...root.querySelectorAll<HTMLElement>('.rlc-md-track .rlc-md-fill')].map((i) => i.style.width)).toEqual(['100%', `${(24000 / 31000) * 100}%`]);
  act(() => btn('‹ Match history').click());
  expect(root.querySelector('.rlc-md')).toBeNull();
  expect(root.querySelectorAll('.rlc-pf-sheet .rlc-mh-row')).toHaveLength(5);
});

test('scoreboard: champion icons, spells, runes and the 7 item slots (the 7th is the trinket), farm per minute and damage', async () => {
  mount();
  await settle();
  act(() => tab('Match history').click());
  await settle();
  await settle();
  act(() => (root.querySelector('.rlc-mh-row') as HTMLButtonElement).click());
  await settle();
  await settle();
  const [blue, red] = [...root.querySelectorAll('.rlc-md-board')];
  const row = blue!.querySelector('tbody tr')!;
  expect(blue!.querySelector('thead')!.textContent).toContain('Blue team');
  expect(blue!.querySelector('thead')!.textContent).toContain('8/2/11');
  expect(red!.querySelector('thead')!.textContent).toContain('Red team');
  expect(row.querySelector('.rlc-md-champ')!.getAttribute('src')).toBe('/i/103.png');
  expect(row.querySelector('.rlc-md-lvl')!.textContent).toBe('16');
  expect([...row.querySelectorAll('img.rlc-md-spell')].map((i) => i.getAttribute('alt'))).toEqual(['Flash', 'Ignite']);
  expect([...row.querySelectorAll('img.rlc-md-rune')].map((i) => i.getAttribute('src'))).toEqual(['/r/8112.png', '/r/8200.png']);
  const slots = [...row.querySelectorAll('.rlc-md-item')];
  expect(slots).toHaveLength(7);
  expect(slots.map((s) => s.getAttribute('src'))).toEqual(['/it/3089.png', null, null, null, null, null, '/it/3340.png']);
  expect(row.textContent).toContain('214');
  expect(row.textContent).toContain('7.1/min');
  expect(row.textContent).toContain('31,000');
});

test('ranked: Solo/Duo and Flex plates, then the other ranked queues; TFT (own client) is left out; Classic Rift by description', async () => {
  mount();
  await settle();
  act(() => tab('Ranked').click());
  await settle();
  const plates = [...root.querySelectorAll('.ef-rk-plate')];
  expect(plates.map((c) => c.getAttribute('data-queue'))).toEqual(['RANKED_SOLO_5x5', 'RANKED_FLEX_SR']);
  expect(plates[0]!.querySelector('.ef-rk-head')!.textContent).toBe('Gold II48 LP');
  expect([...plates[0]!.querySelectorAll('dd')].map((d) => d.textContent)).toEqual(['Platinum IV', 'Gold IV', '—']);
  expect(plates[0]!.querySelector('.ef-rk-wl')!.textContent).toBe('54W46L54%');
  expect(plates[0]!.querySelector<HTMLElement>('.ef-rk-lpbar i')!.style.width).toBe('48%');
  expect(plates[1]!.querySelector('.ef-rk-head')!.textContent).toBe('Silver I12 LP');
  const others = [...root.querySelectorAll('.ef-rk-other')].map((li) => li.textContent);
  expect(others).toEqual(['Ranked 5x5Bronze III20 LP · 2W 2L', 'Classic 5x5Silver II5 LP · 1W 0L · 2 placement games left']);
});

test('SoloQ is the fifth tab and opens the Solo/Duo stats with the ranked entry of the profile', async () => {
  mount();
  await settle();
  expect([...root.querySelectorAll('.rlc-tabs-text button')].map((b) => b.textContent)).toEqual(['Overview', 'Match history', 'Ranked', 'Mastery', 'SoloQ']);
  act(() => tab('SoloQ').click());
  await settle();
  await settle();
  expect(root.querySelector('.rlc-profile')!.getAttribute('data-tab')).toBe('soloq');
  expect(root.querySelector('.ef-sq-rank b')!.textContent).toBe('Gold II');
  expect(root.querySelector('.rlc-pf-showcase')).toBeNull();
  expect(fetchMock.mock.calls.some((c) => String(c[0]).endsWith('/matches?begIndex=0&endIndex=20'))).toBe(true);
});

test('mastery: grid sorted by points, sorting by name and search', async () => {
  mount();
  await settle();
  act(() => tab('Mastery').click());
  await settle();
  await settle();
  const names = () => [...root.querySelectorAll('.rlc-ms-champ')].map((c) => c.getAttribute('aria-label'));
  expect(names()).toEqual(['Ahri', 'Zed']);
  act(() => btn('A–Z').click());
  expect(names()).toEqual(['Ahri', 'Zed']);
  const search = root.querySelector<HTMLInputElement>('.rlc-ms input')!;
  act(() => {
    search.value = 'ze';
    search.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(names()).toEqual(['Zed']);
});

test('mastery: summary, order by least recently played, level band and progress to the next', async () => {
  mount();
  await settle();
  act(() => tab('Mastery').click());
  await settle();
  await settle();
  expect(root.querySelector('.rlc-ms-sum')!.textContent!.replace(/\s/g, ' ')).toBe('2 champions · 250K points');
  const rings = [...root.querySelectorAll('.rlc-ms-ring')].map((r) => r.getAttribute('data-tier'));
  expect(rings).toEqual(['high', 'mid']);
  const bars = [...root.querySelectorAll<HTMLElement>('.rlc-ms-bar i')].map((b) => b.style.width);
  expect(bars).toEqual(['25%']);
  act(() => btn('Recent').click());
  expect([...root.querySelectorAll('.rlc-ms-champ')].map((c) => c.getAttribute('aria-label'))).toEqual(['Zed', 'Ahri']);
});

test('relative day and gold lead', () => {
  const now = Date.UTC(2026, 9, 5, 18);
  expect(relativeDay(Date.UTC(2026, 9, 5, 9), now)).toBe('today');
  expect(relativeDay(Date.UTC(2026, 9, 4, 9), now)).toBe('yesterday');
  expect(goldLead(timeline as never, { 1: 100, 6: 200 })).toEqual([0, 200]);
});

test('history: loading spinner while the matches have not arrived', async () => {
  let release: () => void = () => {};
  const slow = new Promise<void>((r) => (release = r));
  const base = fetchMock.getMockImplementation() as (url: string) => Promise<Response>;
  fetchMock.mockImplementation(async (url: string) => {
    if (url.includes('/lol-match-history/v1/products/lol/')) await slow;
    return base(url);
  });
  mount();
  await settle();
  act(() => tab('Match history').click());
  await settle();
  expect(root.querySelector('.rlc-mh .rlc-loader')).not.toBeNull();
  release();
  await settle();
  await settle();
  expect(root.querySelector('.rlc-mh .rlc-loader')).toBeNull();
  expect(root.querySelectorAll('.rlc-mh-row').length).toBeGreaterThan(0);
});

async function openDetail(over: { lobby?: boolean } = {}) {
  root.id = 'rlc-root';
  const lcu = mount();
  lcu.chatMe.value = ready({ puuid: 'me' }) as never;
  if (over.lobby) lcu.lobby.value = ready({ partyId: 'p' }) as never;
  await settle();
  act(() => tab('Match history').click());
  await settle();
  await settle();
  act(() => (root.querySelector('.rlc-mh-row') as HTMLButtonElement).click());
  await settle();
  await settle();
  return lcu;
}
test('match detail: a Field report tab shows the post-game report from the side of the profile player', async () => {
  await openDetail();
  expect([...root.querySelectorAll('.rlc-md .rlc-tabs-text button')].map((b) => b.textContent)).toEqual(['Scoreboard', 'Stats', 'Charts', 'Field report']);
  act(() => btn('Field report').click());
  await settle();
  await settle();
  const report = root.querySelector<HTMLElement>('.rlc-md .ef-md-report')!;
  expect(report.dataset.state).toBe('ready');
  expect(report.dataset.source).toBe('game');
  expect(report.querySelector('.ef-pgr-head h3')!.textContent).toBe('FIELD REPORT COMBAT ANALYSIS');
  expect([...report.querySelectorAll<HTMLElement>('.ef-pgr-panel')].map((p) => p.dataset.kind)).toEqual(['gold', 'duel', 'runes', 'spread', 'share']);
  expect(fetchMock.mock.calls.filter((c) => c[0] === '/lol-match-history/v1/game-timelines/1').length).toBeGreaterThan(0);
});

const nameCell = (name: string) => [...root.querySelectorAll('.rlc-md-name')].find((td) => td.textContent?.includes(name))!;
const floatingMenu = () => root.querySelector(':scope > .rlc-menu[data-floating]');

test('history: per-player actions (except me) in a floating menu; report through the history path', async () => {
  await openDetail({ lobby: true });
  expect(nameCell('Fred').querySelector('.rlc-col-menu')).toBeNull();
  act(() => nameCell('Zack').querySelector<HTMLButtonElement>('.rlc-col-menu')!.click());
  expect(floatingMenu()).not.toBeNull();
  expect([...floatingMenu()!.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['View profile', 'Invite to lobby', 'Add', 'Report']);
  act(() => [...floatingMenu()!.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === 'Report')!.click());
  const dialog = root.querySelector(':scope > .rlc-veil[role="dialog"]')!;
  act(() => dialog.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click());
  act(() => [...dialog.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === 'Send report')!.click());
  await settle();
  const sent = fetchMock.mock.calls.find((c) => c[0] === '/lol-player-report-sender/v1/match-history-reports')!;
  expect(JSON.parse(sent[1].body)).toMatchObject({ gameId: 1, offenderPuuid: 'z', categories: ['LEAVING_AFK'] });
});

test('history: after 5 days reporting is no longer possible; no lobby, no invite; View profile opens their profile', async () => {
  vi.setSystemTime(NOW + 6 * 864e5);
  await openDetail();
  act(() => nameCell('Zack').querySelector<HTMLButtonElement>('.rlc-col-menu')!.click());
  expect([...floatingMenu()!.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['View profile', 'Add']);
  act(() => [...floatingMenu()!.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === 'View profile')!.click());
  expect(profileRequest.value).toBe('z');
  profileRequest.value = null;
});

test('history: hovering a name shows the profile background, Riot ID and rank without opening the profile; leaving hides it', async () => {
  await openDetail();
  const hover = nameCell('Zack').querySelector('.rlc-phover')!;
  act(() => void hover.dispatchEvent(new MouseEvent('mouseenter')));
  expect(root.querySelector('.rlc-pcard')).toBeNull();
  await act(async () => void (await new Promise((r) => setTimeout(r, HOVER_DELAY_MS + 50))));
  await settle();
  const card = root.querySelector(':scope > .rlc-pcard')!;
  expect(card.textContent).toContain('<i>Zack</i>');
  expect(card.textContent).toContain('Solo/Duo');
  expect(card.textContent).toContain('48 LP');
  act(() => void hover.dispatchEvent(new MouseEvent('mouseleave')));
  expect(root.querySelector('.rlc-pcard')).toBeNull();
});

test('the back button and the detail tabs share a bar stuck at the top: back on the left, tabs on the right', async () => {
  await openDetail();
  const bar = root.querySelector('.rlc-md > .rlc-md-top')!;
  expect(bar.querySelector(':scope > .rlc-md-back')!.textContent).toBe('‹ Match history');
  expect([...bar.querySelectorAll(':scope > .rlc-md-tabs button')].map((b) => b.textContent)).toEqual(['Scoreboard', 'Stats', 'Charts', 'Field report']);
  expect(bar.nextElementSibling!.classList.contains('rlc-md-result')).toBe(true);
  const css = (await import('node:fs')).readFileSync('src/ui/css/profile.css', 'utf8');
  expect(css).toMatch(/\.rlc-md > \.rlc-md-top \{[^}]*position: sticky; top: 0;[^}]*justify-content: space-between;/);
});
