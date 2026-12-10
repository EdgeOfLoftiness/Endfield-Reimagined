import { signal } from '@preact/signals';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setLocale } from '../../i18n';
import type { Lcu } from '../../lcu';
import type { Game } from '../../screens/profile/data';
import { DEFAULT_PREFS, prefs, sanitizePrefs } from '../../shell/prefs';
import { fakeLcu, queue, ready } from '../../test/fixtures';
import { forgetDeckNames } from '../home/Deck';
import { forgetOpgg, readSquadGame, squadLoad } from '../opgg';
import { PROFILE_PREFS_KEY, resetProfilePrefs } from '../profile/prefs';
import { LP_SETTLE_MS, useLpWatch } from '../home/lpWatch';
import { LP_LOG_KEY, operations, type LpMark } from '../home/deckData';
import { resetAudioView } from '../lobby/MusicTool';
import { currentTrack, isOn, nextTrackId, onAir, playTrack, radioClock, radioNow, setTrackOn, skip, trackById, TRACKS } from '../radio';
import * as vaults from '../musicVault';
import { resetLibrary } from '../radioLibrary';
import { Ops } from './Ops';
import { clientLine, opggLine } from './Squad';
import { dayName } from './Session';
import { addDays, alliesOf, dayLp, gameLp, mergeSquad, pool, readSquadCache, sessionRows, soloRecord, SQUAD_CACHE_KEY, squadGame, squadOf, week, writeSquadCache, type SquadGame } from './opsData';

const NOW = new Date(2026, 11, 1, 18, 0, 0).getTime();
const HOUR = 3_600_000;
const ME = 'me-puuid';

function game(id: number, champ: number, win: boolean, hoursAgo: number, over: Partial<Game> = {}): Game {
  return {
    gameId: id,
    queueId: 420,
    gameType: 'MATCHED_GAME',
    gameVersion: '16.23.1',
    gameDuration: 1800,
    gameCreation: NOW - hoursAgo * HOUR,
    participantIdentities: [{ participantId: 1, player: { puuid: ME } }],
    participants: [{ participantId: 1, championId: champ, stats: { win, kills: 5, deaths: 3, assists: 7, totalMinionsKilled: 150, neutralMinionsKilled: 0 } }],
    ...over,
  } as Game;
}

function detail(id: number, win: boolean, hoursAgo: number, mates: string[], champ = 202): Game {
  const ids = [ME, ...mates, 'e1', 'e2', 'e3', 'e4', 'e5'].slice(0, 10);
  return {
    gameId: id,
    queueId: 420,
    gameDuration: 1800,
    gameCreation: NOW - hoursAgo * HOUR,
    participantIdentities: ids.map((puuid, k) => ({ participantId: k + 1, player: { puuid } })),
    participants: ids.map((_, k) => ({ participantId: k + 1, teamId: k < 1 + mates.length ? 100 : 200, championId: k === 0 ? champ : 100 + k, stats: { win: k < 1 + mates.length ? win : !win } })),
  } as Game;
}

let host: HTMLElement;
let store: Map<string, unknown>;
beforeEach(() => {
  setLocale('en_US');
  store = new Map();
  window.DataStore = { has: (k) => store.has(k), get: (k) => store.get(k), set: (k, v) => void store.set(k, v), remove: (k) => void store.delete(k) };
  host = document.body.appendChild(document.createElement('div'));
  prefs.value = DEFAULT_PREFS;
  radioNow.value = null;
  radioClock.read = () => null;
  resetLibrary();
  resetAudioView();
  forgetDeckNames();
  forgetOpgg();
  resetProfilePrefs();
});
afterEach(() => {
  render(null, host);
  host.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  delete window.DataStore;
  prefs.value = DEFAULT_PREFS;
});

const solo = (v: number, t: number): LpMark => ({ t, q: 'RANKED_SOLO_5x5', v });

test('LP per game comes from the marks around it; it needs a mark before and after, and the next game must not have started', () => {
  const ops = operations([game(2, 1, true, 1), game(1, 1, false, 3)], ME);
  const log = [solo(1400, NOW - 4 * HOUR), solo(1380, NOW - 2 * HOUR), solo(1402, NOW - 0.2 * HOUR)];
  expect(gameLp(log, ops[1]!, ops[0]!)).toBe(-20);
  expect(gameLp(log, ops[0]!, null)).toBe(22);
  expect(gameLp([solo(1400, NOW - 4 * HOUR), solo(1402, NOW - 0.2 * HOUR)], ops[1]!, ops[0]!)).toBeNull();
  expect(gameLp(log, { ...ops[0]!, queueId: 450 }, null)).toBeNull();
  expect(gameLp(log, { ...ops[0]!, remake: true }, null)).toBeNull();
  expect(sessionRows(ops, log, NOW).map((r) => [r.op.id, r.lp])).toEqual([
    [2, 22],
    [1, -20],
  ]);
});

test('the week: one row per day back from today with games, record, time and LP from the log', () => {
  const ops = operations([game(1, 1, true, 1), game(2, 1, false, 2), game(3, 1, true, 30), game(4, 1, true, 30.5, { gameDuration: 100 })], ME);
  const today = new Date(2026, 11, 1).getTime();
  const log = [solo(1000, today - 30 * HOUR), solo(1020, today - 5 * HOUR), solo(1035, NOW - HOUR)];
  const rows = week(ops, log, 'RANKED_SOLO_5x5', NOW);
  expect(rows).toHaveLength(7);
  expect(rows[0]).toEqual({ start: today, games: 2, wins: 1, losses: 1, seconds: 3600, lp: 15 });
  expect(rows[1]).toMatchObject({ start: addDays(today, -1), games: 1, wins: 1, lp: 20 });
  expect(rows[2]).toMatchObject({ games: 0, lp: 0 });
  expect(rows[3]).toMatchObject({ games: 0, lp: null });
  expect(dayLp([], 'RANKED_SOLO_5x5', today, NOW)).toBeNull();
  expect(week(ops, log, null, NOW)[0]!.lp).toBeNull();
  expect(dayName(today, NOW)).toBe('TODAY');
  expect(dayName(addDays(today, -1), NOW)).toBe('YESTERDAY');
  expect(dayName(addDays(today, -2), NOW)).toBe('SUN 29 NOV');
});

test('squad: teammates per game from the full game, friends only, ranked by games together', () => {
  expect(squadGame(detail(1, true, 1, ['f1', 'x2']), ME)).toEqual({
    id: 1,
    at: NOW - HOUR,
    win: true,
    remake: false,
    queueId: 420,
    champ: 202,
    k: 0,
    d: 0,
    a: 0,
    mates: [
      { puuid: 'f1', champ: 101, name: '', tag: '' },
      { puuid: 'x2', champ: 102, name: '', tag: '' },
    ],
    origin: 'client',
  });
  expect(squadGame(null, ME)).toBeNull();
  expect(squadGame(detail(1, true, 1, []), 'stranger')).toBeNull();
  const games = [detail(1, true, 1, ['f1', 'f2']), detail(2, false, 2, ['f1']), detail(3, true, 3, ['f1']), detail(4, false, 4, ['x9']), detail(5, true, 5, ['f2'])].map((g) => squadGame(g, ME)!);
  const friends = [
    { puuid: 'f1', gameName: 'Perlica', gameTag: 'LAS', icon: 7, availability: 'chat' },
    { puuid: 'f2', gameName: 'Elaina', gameTag: 'LAS' },
    { puuid: 'f3', gameName: 'Never' },
  ];
  const mates = squadOf(games, friends);
  expect(mates.map((m) => [m.name, m.games, m.wins, m.rate, m.availability])).toEqual([
    ['Perlica', 3, 2, 67, 'chat'],
    ['Elaina', 2, 2, 100, 'offline'],
  ]);
  expect(mates[0]!.last).toBe(NOW - HOUR);
  expect(soloRecord(games, friends)).toEqual({ games: 1, wins: 0, rate: 0 });
});

test('the squad cache keeps the newest games once each and ignores junk', () => {
  const g = (id: number, hoursAgo: number): SquadGame => ({ id, at: NOW - hoursAgo * HOUR, win: true, remake: false, queueId: 420, champ: 1, k: 0, d: 0, a: 0, mates: [] });
  const kept = writeSquadCache([g(1, 3), g(2, 1), g(1, 3)]);
  expect(kept.map((x) => x.id)).toEqual([2, 1]);
  store.set(SQUAD_CACHE_KEY, [...kept, 'junk', { id: 'x' }]);
  expect(readSquadCache()).toHaveLength(2);
});

test('pool runs at most N at a time and keeps the order', async () => {
  let running = 0;
  let peak = 0;
  const out = await pool([1, 2, 3, 4, 5], 2, async (n) => {
    running++;
    peak = Math.max(peak, running);
    await new Promise((r) => setTimeout(r, 1));
    running--;
    return n * 10;
  });
  expect(out).toEqual([10, 20, 30, 40, 50]);
  expect(peak).toBe(2);
});

test('radio: nine tracks; playlist wraps, shuffle never repeats the current one, skip uses the list even on repeat', () => {
  expect(TRACKS).toHaveLength(9);
  expect(TRACKS[0]!.id).toBe('planters-trace');
  expect(TRACKS.slice(1).every((t) => t.file === `audio/radio/${t.id}.webm` && t.loop === null)).toBe(true);
  expect(trackById('nope').id).toBe('planters-trace');
  expect(nextTrackId('playlist', 'like-starlight')).toBe('planters-trace');
  expect(nextTrackId('playlist', 'planters-trace', -1)).toBe('like-starlight');
  expect(nextTrackId('repeat', 'heart-crumbles')).toBe('growth-gaze-crawl');
  for (const r of [0, 0.3, 0.99]) expect(nextTrackId('shuffle', 'heart-crumbles', 1, () => r)).not.toBe('heart-crumbles');
  expect(nextTrackId('shuffle', 'heart-crumbles', 1, () => 0)).toBe('planters-trace');
  playTrack('acid-fog');
  expect(currentTrack().id).toBe('acid-fog');
  expect(prefs.value.radioTrack).toBe('acid-fog');
  skip(1);
  expect(currentTrack().id).toBe('joyous-now');
  skip(-1);
  skip(-1);
  expect(currentTrack().id).toBe('verdant-tubes');
});

test('prefs: radio track, mode and the open ops tab are kept and checked', () => {
  expect(sanitizePrefs({ radioTrack: 'acid-fog', radioMode: 'shuffle', opsTab: 'radio' })).toMatchObject({ radioTrack: 'acid-fog', radioMode: 'shuffle', opsTab: 'radio' });
  expect(sanitizePrefs({ radioTrack: '../x', radioMode: 'loud', opsTab: 'admin' })).toMatchObject({ radioTrack: 'planters-trace', radioMode: 'repeat', opsTab: 'session' });
  expect(sanitizePrefs({}).radioOff).toEqual([]);
  expect(sanitizePrefs({ radioOff: ['acid-fog', '../x', 7, 'acid-fog', 'user-1'] }).radioOff).toEqual(['acid-fog', 'user-1']);
  expect(sanitizePrefs({ radioOff: 'acid-fog' }).radioOff).toEqual([]);
});

test('radio marks: unticked tracks are skipped by next, previous, the playlist and shuffle; the last one stays on', () => {
  setTrackOn('heart-crumbles', false);
  setTrackOn('growth-gaze-crawl', false);
  expect(isOn('heart-crumbles')).toBe(false);
  expect(onAir()).toHaveLength(7);
  expect(nextTrackId('playlist', 'planters-trace')).toBe('day-for-ourselves');
  expect(nextTrackId('playlist', 'day-for-ourselves', -1)).toBe('planters-trace');
  expect(nextTrackId('playlist', 'heart-crumbles')).toBe('day-for-ourselves');
  for (const r of [0, 0.2, 0.5, 0.99]) expect(['heart-crumbles', 'growth-gaze-crawl', 'planters-trace']).not.toContain(nextTrackId('shuffle', 'planters-trace', 1, () => r));
  setTrackOn('heart-crumbles', true);
  expect(nextTrackId('playlist', 'planters-trace')).toBe('heart-crumbles');
  expect(prefs.value.radioOff).toEqual(['growth-gaze-crawl']);

  playTrack('acid-fog');
  setTrackOn('acid-fog', false);
  expect(currentTrack().id).toBe('joyous-now');
  playTrack('acid-fog');
  expect(isOn('acid-fog')).toBe(true);
  expect(currentTrack().id).toBe('acid-fog');

  for (const t of TRACKS) setTrackOn(t.id, false);
  expect(onAir().map((t) => t.id)).toEqual(['like-starlight']);
  expect(currentTrack().id).toBe('like-starlight');
  expect(nextTrackId('playlist', 'like-starlight')).toBe('like-starlight');
  expect(nextTrackId('shuffle', 'like-starlight', 1, () => 0.5)).toBe('like-starlight');
});

function stubFetch(routes: Record<string, unknown>) {
  const fetch = vi.fn(async (url: string) => {
    const path = url.split('?')[0]!;
    return path in routes ? Response.json(routes[path]) : new Response(null, { status: 404 });
  });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

const settle = async () => {
  for (let round = 0; round < 4; round++)
    await act(async () => {
      for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 0));
    });
};

const sources = () => [...host.querySelectorAll('.ef-ops-src')].map((r) => `${r.querySelector('b')!.textContent} ${r.querySelector('small')!.textContent}`);
const note = () => host.querySelector('.ef-ops-src-note')?.textContent;

const opsLcu = (over: Partial<Lcu> = {}) =>
  fakeLcu({
    currentSummoner: signal(ready({ puuid: ME, gameName: 'Hins' })),
    queues: signal(ready([queue({ id: 420, name: 'Ranked Solo/Duo', shortName: 'Ranked Solo/Duo', description: 'Ranked Solo/Duo', gameMode: 'CLASSIC' })])),
    ...over,
  });

const HISTORY = [game(3, 202, true, 1), game(2, 222, false, 2), game(1, 202, true, 26)];
const BASE_ROUTES = {
  '/lol-ranked/v1/current-ranked-stats': { queueMap: { RANKED_SOLO_5x5: { tier: 'GOLD', division: 'II', leaguePoints: 40 } } },
  [`/lol-match-history/v1/products/lol/${ME}/matches`]: { games: { games: HISTORY } },
  '/lol-game-data/assets/v1/champion-summary.json': [{ id: 202, name: 'Jhin' }, { id: 222, name: 'Jinx' }],
};

test('ops: four tabs, the open one is remembered; Session lists today with LP per game and the week', async () => {
  store.set(LP_LOG_KEY, [solo(1430, NOW - 3 * HOUR), solo(1410, NOW - 1.4 * HOUR)]);
  stubFetch(BASE_ROUTES);
  vi.useFakeTimers({ toFake: ['Date'], now: NOW });
  act(() => render(<Ops lcu={opsLcu()} />, host));
  await settle();
  const tabs = [...host.querySelectorAll<HTMLButtonElement>('.ef-ops-tabs button')];
  expect(tabs.map((b) => [b.textContent, b.getAttribute('aria-selected')])).toEqual([
    ['01SESSION', 'true'],
    ['02SQUAD', 'false'],
    ['03REPLAYS', 'false'],
    ['04RADIO', 'false'],
  ]);
  expect(host.querySelector('.ef-ops-head h2')!.textContent).toBe('SESSION');
  const rows = [...host.querySelectorAll('.ef-ops-games .ef-ops-rows li')];
  expect(rows.map((r) => [r.querySelector('b')!.textContent, r.querySelector('.ef-ops-res')!.textContent, r.querySelector('.ef-ops-lp')!.textContent])).toEqual([
    ['Jhin', 'VICTORY', '+30 LP'],
    ['Jinx', 'DEFEAT', '−20 LP'],
  ]);
  expect(host.querySelector('.ef-ops-summary dd[data-sign]')!.textContent).toBe('+10');
  expect([...host.querySelectorAll('.ef-ops-day')].slice(0, 2).map((d) => d.textContent)).toEqual(['TODAY', 'YESTERDAY']);
  act(() => tabs[3]!.click());
  expect(prefs.value.opsTab).toBe('radio');
  expect(store.get('rlc.prefs')).toMatchObject({ opsTab: 'radio' });
  expect(host.querySelector('.ef-ops-head h2')!.textContent).toBe('RADIO');
});

test('ops squad: reads each game once, caches it, and lists friends with a profile link', async () => {
  prefs.value = { ...DEFAULT_PREFS, opsTab: 'squad' };
  const fetch = stubFetch({
    ...BASE_ROUTES,
    '/lol-match-history/v1/games/3': detail(3, true, 1, ['f1']),
    '/lol-match-history/v1/games/2': detail(2, false, 2, ['f1', 'f2']),
    '/lol-match-history/v1/games/1': detail(1, true, 26, ['x1']),
  });
  const friends = signal(ready([{ puuid: 'f1', gameName: 'Perlica', gameTag: 'LAS', icon: 5, availability: 'chat' }, { puuid: 'f2', gameName: 'Elaina', gameTag: 'LAS', availability: 'dnd' }])) as unknown as Lcu['friends'];
  const onProfile = vi.fn();
  act(() => render(<Ops lcu={opsLcu({ friends })} onProfile={onProfile} />, host));
  await settle();
  const mates = [...host.querySelectorAll('.ef-ops-mates > li')];
  expect(mates.map((m) => [m.querySelector('.ef-ops-name b')!.textContent, m.querySelector('.ef-ops-mate-stats b')!.textContent, m.querySelector('.ef-ops-rate b')!.textContent])).toEqual([
    ['Perlica', '2 GAMES', '50%'],
    ['Elaina', '1 GAME', '0%'],
  ]);
  expect([...host.querySelectorAll('.ef-ops-summary dd')].map((d) => d.textContent)).toEqual(['3', '2 · 50%', '1 · 100%', '—']);
  expect(sources()).toEqual(['CLIENT LAST 3 GAMES', 'OP.GG NO DATA · PROFILE NOT FOUND OR OP.GG UNREACHABLE']);
  expect(note()).toBe('ALL SOURCES LOADED');
  act(() => mates[0]!.querySelector<HTMLButtonElement>('.ef-deck-link')!.click());
  expect(onProfile).toHaveBeenCalledWith('f1');
  expect(readSquadCache().map((g) => g.id).sort()).toEqual([1, 2, 3]);
  const detailCalls = () => fetch.mock.calls.filter(([u]) => String(u).startsWith('/lol-match-history/v1/games/')).length;
  expect(detailCalls()).toBe(3);
  render(null, host);
  act(() => render(<Ops lcu={opsLcu({ friends })} />, host));
  await settle();
  expect(detailCalls()).toBe(3);
});

test('ops replays: your last 20 games with their replay state and the folder', async () => {
  prefs.value = { ...DEFAULT_PREFS, opsTab: 'replays' };
  const fetch = stubFetch({
    ...BASE_ROUTES,
    '/lol-replays/v1/rofls/path': 'C:/Replays',
    '/lol-replays/v1/configuration': { isReplaysEnabled: true, gameVersion: '16.23.1' },
    '/lol-replays/v1/metadata/3': { state: 'watch' },
    '/lol-replays/v1/metadata/2': { state: 'download' },
    '/lol-replays/v1/metadata/1': { state: 'missingOrExpired' },
    [`/lol-match-history/v1/products/lol/${ME}/matches`]: { games: { games: Array.from({ length: 20 }, (_, i) => game(100 - i, 202, i % 2 === 0, i + 1)) } },
  });
  act(() => render(<Ops lcu={opsLcu()} />, host));
  await settle();
  expect(host.querySelector('.ef-ops-folder span')!.textContent).toBe('C:/Replays');
  expect(host.querySelectorAll('.ef-ops-replay-rows li')).toHaveLength(20);
  expect(host.querySelectorAll('.ef-ops-replay-rows .rlc-replay').length).toBe(20);
  expect(host.querySelector('.ef-ops-more')).toBeNull();
  expect(fetch.mock.calls.map(([u]) => String(u))).toContain(`/lol-match-history/v1/products/lol/${ME}/matches?begIndex=0&endIndex=19`);
});

test('ops radio: picking a track or a mode changes what plays; the clock shows the position', async () => {
  prefs.value = { ...DEFAULT_PREFS, opsTab: 'radio' };
  radioClock.read = () => ({ at: 65, duration: 205 });
  stubFetch(BASE_ROUTES);
  const audioSettings = signal(ready({ schemaVersion: 5, data: { musicVolume: 50, masterVolume: 80 } })) as unknown as Lcu['audioSettings'];
  act(() => render(<Ops lcu={opsLcu({ audioSettings })} />, host));
  await settle();
  expect(host.querySelector('.ef-radio-title b')!.textContent).toBe("The Planter's Trace");
  expect(host.querySelector('.ef-radio-progress small')!.textContent).toBe('1:05 / 3:25');
  expect(host.querySelector('.ef-radio-now .ef-deck-head span')!.textContent).toBe('NOW PLAYING  //  ON AIR');
  const list = [...host.querySelectorAll<HTMLButtonElement>('.ef-radio-list li button')];
  expect(list).toHaveLength(9);
  act(() => list[3]!.click());
  expect(prefs.value.radioTrack).toBe('day-for-ourselves');
  expect(host.querySelector('.ef-radio-title b')!.textContent).toBe('A Day for Ourselves');
  expect(list[3]!.getAttribute('aria-current')).toBe('true');
  const modes = [...host.querySelectorAll<HTMLButtonElement>('.ef-radio-modes button')];
  expect(modes.map((b) => [b.textContent, b.getAttribute('aria-pressed')])).toEqual([
    ['REPEAT ONE', 'true'],
    ['PLAYLIST', 'false'],
    ['SHUFFLE', 'false'],
  ]);
  act(() => modes[1]!.click());
  expect(prefs.value.radioMode).toBe('playlist');
  expect(host.querySelectorAll('.ef-radio-levels .rlc-st-line')).toHaveLength(2);
  act(() => [...host.querySelectorAll<HTMLButtonElement>('.ef-radio-controls .ef-deck-link')].find((b) => b.textContent === 'NEXT ›')!.click());
  expect(currentTrack().id).toBe('verdant-tubes');
});

test('ops radio: ADD MUSIC puts the picked audio files in the list and says what it refused; the cross takes a track out', async () => {
  prefs.value = { ...DEFAULT_PREFS, opsTab: 'radio' };
  stubFetch(BASE_ROUTES);
  const vault = vaults.memoryVault();
  vi.spyOn(vaults, 'openVault').mockResolvedValue(vault);
  class FakeAudio {
    preload = '';
    duration = 187;
    onloadedmetadata: (() => void) | null = null;
    onerror: (() => void) | null = null;
    removeAttribute(): void {}
    set src(_: string) {
      queueMicrotask(() => this.onloadedmetadata?.());
    }
  }
  vi.stubGlobal('Audio', FakeAudio);
  const urls = URL as unknown as Record<string, unknown>;
  const kept = { make: urls.createObjectURL, drop: urls.revokeObjectURL };
  urls.createObjectURL = () => 'blob:x';
  urls.revokeObjectURL = () => {};
  const audioSettings = signal(ready({ schemaVersion: 5, data: { musicVolume: 50, masterVolume: 80 } })) as unknown as Lcu['audioSettings'];
  act(() => render(<Ops lcu={opsLcu({ audioSettings })} />, host));
  await settle();
  const rows = () => [...host.querySelectorAll<HTMLButtonElement>('.ef-radio-list .ef-radio-row')];
  const head = () => host.querySelector('.ef-radio-list .ef-deck-head span')!.textContent;
  const report = () => host.querySelector('.ef-radio-report')!.textContent!;
  expect(head()).toBe('TRACKLIST  //  9 TRACKS');
  expect(host.querySelector('.ef-radio-add')!.textContent).toBe('+ ADD MUSIC');
  expect(host.querySelector('.ef-radio-drop')).toBeNull();
  expect(report()).toBe('Only ticked tracks play. + ADD MUSIC puts your own audio files in the list. They are kept on this PC and stay after a restart.');
  const input = host.querySelector<HTMLInputElement>('.ef-radio-list input[type="file"]')!;
  expect(input.multiple).toBe(true);
  expect(input.hidden).toBe(true);
  Object.defineProperty(input, 'files', { value: [new File(['a'], 'Lupa - Running.mp3', { type: 'audio/mpeg' }), new File(['b'], 'notes.txt', { type: 'text/plain' })], configurable: true });
  act(() => void input.dispatchEvent(new Event('change', { bubbles: true })));
  await settle();
  await settle();
  urls.createObjectURL = kept.make;
  urls.revokeObjectURL = kept.drop;
  expect(head()).toBe('TRACKLIST  //  10 TRACKS');
  expect(report()).toBe("Added 1 track.\nnotes.txt: not an audio file.\nThis client can't keep added tracks: they last until it closes.");
  const mine = rows()[9]!;
  expect(mine.querySelector('b')!.textContent).toBe('Running');
  expect(mine.querySelector('em')!.textContent).toBe('My music · Lupa');
  expect(mine.querySelector('time')!.textContent).toBe('3:07');
  expect((await vault.list()).map((t) => t.title)).toEqual(['Running']);
  act(() => mine.click());
  expect(prefs.value.radioTrack).toMatch(/^user-/);
  expect(host.querySelector('.ef-radio-title b')!.textContent).toBe('Running');
  expect(host.querySelector('.ef-radio-title small')!.textContent).toBe('My music · Lupa');
  const marks = () => [...host.querySelectorAll<HTMLInputElement>('.ef-radio-list .ef-radio-mark')];
  act(() => marks()[9]!.click());
  expect(prefs.value.radioOff).toHaveLength(1);
  expect(currentTrack().id).toBe('planters-trace');
  expect(head()).toBe('TRACKLIST  //  9 OF 10 ON');
  const drop = host.querySelector<HTMLButtonElement>('.ef-radio-drop')!;
  expect(drop.getAttribute('aria-label')).toBe('Remove Running');
  act(() => drop.click());
  await settle();
  expect(rows()).toHaveLength(9);
  expect(prefs.value.radioOff).toEqual([]);
  expect(currentTrack().id).toBe('planters-trace');
  expect(await vault.list()).toEqual([]);
});

test('ops radio: every track has a tick box; Endfield tracks can only be unticked, never removed; picking an unticked one ticks it', async () => {
  prefs.value = { ...DEFAULT_PREFS, opsTab: 'radio' };
  stubFetch(BASE_ROUTES);
  const audioSettings = signal(ready({ schemaVersion: 5, data: { musicVolume: 50, masterVolume: 80 } })) as unknown as Lcu['audioSettings'];
  act(() => render(<Ops lcu={opsLcu({ audioSettings })} />, host));
  await settle();
  const marks = () => [...host.querySelectorAll<HTMLInputElement>('.ef-radio-list .ef-radio-mark')];
  const items = () => [...host.querySelectorAll<HTMLLIElement>('.ef-radio-list li')];
  const head = () => host.querySelector('.ef-radio-list .ef-deck-head span')!.textContent;
  expect(marks()).toHaveLength(9);
  expect(marks().every((m) => m.checked && !m.disabled)).toBe(true);
  expect(marks()[1]!.getAttribute('aria-label')).toBe('Play The Heart Crumbles');
  expect(host.querySelector('.ef-radio-drop')).toBeNull();
  act(() => marks()[1]!.click());
  expect(prefs.value.radioOff).toEqual(['heart-crumbles']);
  expect(marks()[1]!.checked).toBe(false);
  expect(items()[1]!.dataset.off).toBe('true');
  expect(items()[0]!.dataset.off).toBeUndefined();
  expect(head()).toBe('TRACKLIST  //  8 OF 9 ON');
  act(() => [...host.querySelectorAll<HTMLButtonElement>('.ef-radio-controls .ef-deck-link')].find((b) => b.textContent === 'NEXT ›')!.click());
  expect(currentTrack().id).toBe('growth-gaze-crawl');
  act(() => host.querySelectorAll<HTMLButtonElement>('.ef-radio-list .ef-radio-row')[1]!.click());
  expect(currentTrack().id).toBe('heart-crumbles');
  expect(prefs.value.radioOff).toEqual([]);
  expect(head()).toBe('TRACKLIST  //  9 TRACKS');
  for (let i = 0; i < 8; i++) act(() => marks()[i]!.click());
  expect(head()).toBe('TRACKLIST  //  1 OF 9 ON');
  expect(marks()[8]!.checked).toBe(true);
  expect(marks()[8]!.disabled).toBe(true);
  expect(currentTrack().id).toBe('like-starlight');
});

test('after a game the LP is read again once things settle, so each game gets its own mark', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], now: NOW });
  const fetch = stubFetch({ '/lol-ranked/v1/current-ranked-stats': { queueMap: { RANKED_SOLO_5x5: { tier: 'GOLD', division: 'II', leaguePoints: 55 } } } });
  const phase = signal('InProgress');
  function Probe() {
    useLpWatch(phase.value);
    return null;
  }
  act(() => render(<Probe />, host));
  vi.advanceTimersByTime(LP_SETTLE_MS * 2);
  expect(fetch).not.toHaveBeenCalled();
  act(() => void (phase.value = 'EndOfGame'));
  vi.advanceTimersByTime(LP_SETTLE_MS - 10);
  expect(fetch).not.toHaveBeenCalled();
  vi.advanceTimersByTime(20);
  vi.useRealTimers();
  await settle();
  expect(store.get(LP_LOG_KEY)).toEqual([{ t: expect.any(Number), q: 'RANKED_SOLO_5x5', v: 1455 }]);
});

const og = (id: string, hoursAgo: number, win: boolean, mates: Array<[string, number, string]>, queue = 420, me: [number, number, number] = [6, 2, 4]) => ({
  id,
  created_at: new Date(NOW - hoursAgo * HOUR).toISOString(),
  game_length_second: 1800,
  is_remake: false,
  queue_id: queue,
  participants: [
    { champion_id: 202, team_key: 'BLUE', summoner: { puuid: ME, summoner_id: 'S1' }, stats: { kill: me[0], death: me[1], assist: me[2], result: win ? 'WIN' : 'LOSE' } },
    ...mates.map(([puuid, champ, name]) => ({ champion_id: champ, team_key: 'BLUE', summoner: { puuid, game_name: name, tagline: 'LAS' }, stats: { result: win ? 'WIN' : 'LOSE' } })),
    { champion_id: 1, team_key: 'RED', summoner: { puuid: 'enemy', game_name: 'Foe', tagline: 'LAS' }, stats: { result: win ? 'LOSE' : 'WIN' } },
  ],
});

test('op.gg games: your side of every game with teammates named, in any queue', () => {
  expect(readSquadGame(og('a', 1, true, [['f1', 103, 'Perlica']], 440) as never, ME, 'S1')).toEqual({
    id: 'a',
    at: NOW - HOUR,
    win: true,
    remake: false,
    queueId: 440,
    champ: 202,
    k: 6,
    d: 2,
    a: 4,
    mates: [{ puuid: 'f1', champ: 103, name: 'Perlica', tag: 'LAS' }],
    origin: 'opgg',
  });
  expect(readSquadGame({ ...og('b', 1, true, []), participants: [] } as never, ME, 'S1')).toBeNull();
});

test('merging keeps every op.gg game and adds only the client games op.gg does not have yet', () => {
  const sg = (id: number | string, hoursAgo: number): SquadGame => ({ id, at: NOW - hoursAgo * HOUR, win: true, remake: false, queueId: 420, champ: 1, k: 0, d: 0, a: 0, mates: [] });
  expect(mergeSquad([sg('o1', 2), sg('o2', 5)], [sg(1, 0.5), sg(2, 2), sg(3, 5)]).map((g) => g.id)).toEqual([1, 'o1', 'o2']);
  expect(mergeSquad(null, [sg(1, 1)]).map((g) => g.id)).toEqual([1]);
  expect(mergeSquad([], [sg(1, 1)]).map((g) => g.id)).toEqual([1]);
});

test('per friend: your KDA with them, the queue you play most together and their most played champions; others with 3+ games are allies', () => {
  const games = [
    og('1', 1, true, [['f1', 103, 'Perlica'], ['x1', 51, 'Rin']], 440, [10, 2, 6]),
    og('2', 2, false, [['f1', 103, 'Perlica'], ['x1', 51, 'Rin']], 440, [2, 6, 4]),
    og('3', 3, true, [['f1', 157, 'Perlica'], ['x1', 51, 'Rin']], 420, [4, 0, 4]),
    og('4', 4, true, [['x2', 99, 'Once']], 420),
  ].map((g) => readSquadGame(g as never, ME, 'S1')!);
  const friends = [{ puuid: 'f1', gameName: 'Perlica', gameTag: 'LAS' }];
  const [perlica] = squadOf(games, friends);
  expect(perlica).toMatchObject({ name: 'Perlica', games: 3, wins: 2, rate: 67, queue: 440, champs: [103, 157] });
  expect(perlica!.kda).toBeCloseTo(30 / 8);
  const allies = alliesOf(games, friends, ME);
  expect(allies.map((a) => [a.name, a.tag, a.games, a.rate, a.icon])).toEqual([['Rin', 'LAS', 3, 67, null]]);
  expect(alliesOf(games, friends, ME, 1).map((a) => a.name)).toEqual(['Rin', 'Once']);
});

test('ops squad with op.gg: months of games in every queue, friends found by Riot ID (op.gg puuids are encrypted), other allies open their profile by Riot ID', async () => {
  prefs.value = { ...DEFAULT_PREFS, opsTab: 'squad' };
  const OP = 'https://lol-api-summoner.op.gg/api';
  stubFetch({
    ...BASE_ROUTES,
    '/riotclient/region-locale': { region: 'LA2' },
    [`/lol-summoner/v2/summoners/puuid/${ME}`]: { gameName: 'Hins', tagLine: 'LAS' },
    [`${OP}/v3/las/summoners`]: { data: [{ game_name: 'Hins', tagline: 'LAS', summoner_id: 'S1' }] },
    [`${OP}/las/summoners/S1/summary`]: { data: { summoner: { updated_at: new Date(NOW - 2 * HOUR).toISOString() } } },
    [`${OP}/meta/seasons`]: { data: [] },
    [`${OP}/las/summoners/S1/games`]: {
      data: [og('o1', 2, true, [['enc-f1', 103, 'perlica'], ['enc-x1', 51, 'Rin']]), og('o2', 30, false, [['enc-f1', 103, 'Perlica'], ['enc-x1', 51, 'Rin']], 440), og('o3', 300, true, [['enc-x1', 51, 'Rin']], 400)],
      meta: { last_game_created_at: null },
    },
    '/lol-match-history/v1/games/3': detail(3, true, 1, ['f1']),
    '/lol-match-history/v1/games/2': detail(2, false, 2, ['f1', 'f2']),
    '/lol-match-history/v1/games/1': detail(1, true, 26, ['x1']),
    '/lol-summoner/v1/alias/lookup': { alias: { gameName: 'Rin', tagLine: 'LAS' }, puuid: 'lcu-x1' },
  });
  const friends = signal(ready([{ puuid: 'f1', gameName: 'Perlica', gameTag: 'LAS', icon: 5, availability: 'chat' }])) as unknown as Lcu['friends'];
  const onProfile = vi.fn();
  vi.useFakeTimers({ toFake: ['Date'], now: NOW });
  act(() => render(<Ops lcu={opsLcu({ friends })} onProfile={onProfile} />, host));
  await settle();
  expect(sources()).toEqual(['CLIENT LAST 3 GAMES', 'OP.GG 3 GAMES SINCE 19 NOV · UPDATED 2H AGO · ALL OF THEM']);
  expect(host.querySelector('.ef-ops-range span')!.textContent).toBe('4 GAMES SINCE 19 NOV');
  const lists = [...host.querySelectorAll('.ef-ops-mates')];
  expect([...lists[0]!.querySelectorAll('li')].map((li) => [li.querySelector('.ef-ops-name b')!.textContent, li.querySelector('.ef-ops-mate-stats b')!.textContent, li.querySelector('.ef-ops-rate b')!.textContent])).toEqual([['Perlica', '3 GAMES', '67%']]);
  expect([...lists[1]!.querySelectorAll('li')].map((li) => [li.querySelector('.ef-ops-name b')!.textContent, li.querySelector('.ef-ops-name small')!.textContent, li.querySelector('.ef-ops-avatar b')!.textContent])).toEqual([['Rin', '#LAS', 'R']]);
  expect([...host.querySelectorAll('.ef-ops-summary dd')].map((d) => d.textContent)).toEqual(['4', '3 · 67%', '1 · 100%', '—']);
  act(() => lists[0]!.querySelector<HTMLButtonElement>('.ef-deck-link')!.click());
  expect(onProfile).toHaveBeenLastCalledWith('f1');
  await act(async () => lists[1]!.querySelector<HTMLButtonElement>('.ef-deck-link')!.click());
  await settle();
  expect(onProfile).toHaveBeenLastCalledWith('lcu-x1');
});

test('friends match by client puuid or by Riot ID in any case; the same ally from client and op.gg games is one row', () => {
  const sg = (id: number | string, origin: 'client' | 'opgg', mates: SquadGame['mates'], win = true): SquadGame => ({ id, at: NOW - HOUR, win, remake: false, queueId: 420, champ: 1, k: 2, d: 1, a: 2, mates, origin });
  const friends = [{ puuid: 'f1', gameName: 'Madame Glasc', gameTag: 'toxic' }];
  const games = [
    sg(1, 'client', [{ puuid: 'f1', champ: 1, name: 'Madame Glasc', tag: 'toxic' }, { puuid: 'lcu-g', champ: 2, name: 'Gligo', tag: 'LAS' }]),
    sg('a', 'opgg', [{ puuid: 'enc-f1', champ: 1, name: 'madame glasc', tag: 'TOXIC' }, { puuid: 'enc-g', champ: 2, name: 'Gligo', tag: 'LAS' }], false),
    sg('b', 'opgg', [{ puuid: 'enc-g', champ: 2, name: 'Gligo', tag: 'LAS' }]),
  ];
  expect(squadOf(games, friends).map((m) => [m.key, m.lcuPuuid, m.games, m.friend])).toEqual([['f1', 'f1', 2, true]]);
  expect(alliesOf(games, friends, ME).map((m) => [m.key, m.lcuPuuid, m.games, m.friend])).toEqual([['gligo#las', 'lcu-g', 3, false]]);
  expect(soloRecord(games, friends)).toEqual({ games: 1, wins: 1, rate: 100 });
});

test('ops squad stays on client games when op.gg is turned off in the profile', async () => {
  store.set(PROFILE_PREFS_KEY, { opgg: false });
  prefs.value = { ...DEFAULT_PREFS, opsTab: 'squad' };
  const fetch = stubFetch({ ...BASE_ROUTES, '/lol-match-history/v1/games/3': detail(3, true, 1, ['f1']) });
  act(() => render(<Ops lcu={opsLcu()} />, host));
  await settle();
  expect(sources()).toEqual(['CLIENT LAST 1 GAMES · 2 COULD NOT BE READ', 'OP.GG OFF · TURN IT ON IN PROFILE']);
  expect(fetch.mock.calls.some(([u]) => String(u).includes('op.gg'))).toBe(false);
});

test('ops squad: while it loads, each source says how far it got and that more is coming; client numbers show first, then op.gg page by page', async () => {
  prefs.value = { ...DEFAULT_PREFS, opsTab: 'squad' };
  const OP = 'https://lol-api-summoner.op.gg/api';
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  const pages: Array<() => void> = [];
  const routes: Record<string, unknown> = {
    ...BASE_ROUTES,
    '/riotclient/region-locale': { region: 'LA2' },
    [`/lol-summoner/v2/summoners/puuid/${ME}`]: { gameName: 'Hins', tagLine: 'LAS' },
    [`${OP}/v3/las/summoners`]: { data: [{ game_name: 'Hins', tagline: 'LAS', summoner_id: 'S1' }] },
    [`${OP}/las/summoners/S1/summary`]: { data: { summoner: { updated_at: new Date(NOW - 2 * HOUR).toISOString() } } },
    [`${OP}/meta/seasons`]: { data: [] },
    '/lol-match-history/v1/games/3': detail(3, true, 1, ['f1']),
    '/lol-match-history/v1/games/2': detail(2, false, 2, ['f1']),
    '/lol-match-history/v1/games/1': detail(1, true, 26, ['x1']),
  };
  const batch = (from: number, n: number) => Array.from({ length: n }, (_, k) => og(`p${from + k}`, 30 + from + k, true, []));
  vi.stubGlobal('fetch', vi.fn(async (url: string) => {
    const path = url.split('?')[0]!;
    if (path.startsWith('/lol-match-history/v1/games/')) await gate;
    if (path === `${OP}/las/summoners/S1/games`) {
      const second = url.includes('ended_at=');
      await new Promise<void>((r) => pages.push(r));
      return Response.json(second ? { data: batch(20, 5), meta: { last_game_created_at: null } } : { data: batch(0, 20), meta: { last_game_created_at: 'cursor' } });
    }
    return path in routes ? Response.json(routes[path]) : new Response(null, { status: 404 });
  }));
  vi.useFakeTimers({ toFake: ['Date'], now: NOW });
  act(() => render(<Ops lcu={opsLcu()} />, host));
  await settle();
  expect(sources()).toEqual(['CLIENT READING 0/3 GAMES', 'OP.GG PAGE 0/10 · 0 GAMES']);
  expect(note()).toBe('MORE DATA LOADING · THE NUMBERS BELOW WILL UPDATE');
  expect(host.querySelector('.ef-dos-scan')!.textContent).toContain('BUILDING YOUR SQUAD');
  release();
  await settle();
  expect(sources()[0]).toBe('CLIENT LAST 3 GAMES');
  expect([...host.querySelectorAll('.ef-ops-summary dd')][0]!.textContent).toBe('3');
  expect(host.querySelector('.ef-ops-squad')!.getAttribute('data-loading')).toBe('true');
  pages.shift()!();
  await settle();
  expect(sources()[1]).toBe('OP.GG PAGE 1/10 · 20 GAMES');
  expect(host.querySelector<HTMLElement>('.ef-ops-src[data-state=loading] .ef-deck-bar > i')!.style.width).toBe('10%');
  pages.shift()!();
  await settle();
  expect(sources()[1]).toMatch(/^OP\.GG 25 GAMES SINCE \d\d NOV · UPDATED 2H AGO · ALL OF THEM$/);
  expect(note()).toBe('ALL SOURCES LOADED');
  expect(host.querySelector('.ef-ops-squad')!.hasAttribute('data-loading')).toBe(false);
  expect(squadLoad.value).toMatchObject({ page: 2, games: 25 });
});

test('ops squad: no match history and op.gg off says so instead of a page of zeros; a game that cannot be read is counted as missing', async () => {
  store.set(PROFILE_PREFS_KEY, { opgg: false });
  prefs.value = { ...DEFAULT_PREFS, opsTab: 'squad' };
  stubFetch({ '/lol-game-data/assets/v1/champion-summary.json': [] });
  act(() => render(<Ops lcu={opsLcu()} />, host));
  await settle();
  expect(sources()).toEqual(['CLIENT MATCH HISTORY UNAVAILABLE', 'OP.GG OFF · TURN IT ON IN PROFILE']);
  expect(host.querySelector('.ef-deck-empty')!.textContent).toBe('NO GAMES FOUND IN THE CLIENT OR ON OP.GG');
  expect(host.querySelector('.ef-ops-summary')).toBeNull();
  render(null, host);
  stubFetch({ ...BASE_ROUTES, '/lol-match-history/v1/games/3': detail(3, true, 1, ['f1']), '/lol-match-history/v1/games/2': detail(2, false, 2, ['f1']) });
  act(() => render(<Ops lcu={opsLcu()} />, host));
  await settle();
  expect(sources()[0]).toBe('CLIENT LAST 2 GAMES · 1 COULD NOT BE READ');
  expect(host.querySelector('.ef-ops-src')!.getAttribute('data-state')).toBe('warn');
});

test('source lines: client and op.gg states, op.gg limit and a page that failed', () => {
  expect(clientLine({ state: 'waiting', done: 0, total: 0, missed: 0 }, 0).text).toBe('WAITING FOR YOUR ACCOUNT');
  expect(clientLine({ state: 'scanning', done: 0, total: 0, missed: 0 }, 0).text).toBe('READING MATCH HISTORY');
  expect(clientLine({ state: 'scanning', done: 10, total: 40, missed: 0 }, 0)).toMatchObject({ state: 'loading', fill: 0.25, text: 'READING 10/40 GAMES' });
  expect(clientLine({ state: 'done', done: 0, total: 0, missed: 0 }, 0)).toMatchObject({ state: 'warn', text: 'NO GAMES IN THE CLIENT' });
  expect(opggLine(true, undefined, null, NOW)).toMatchObject({ state: 'loading', text: 'FINDING YOUR OP.GG PROFILE' });
  const g = (h: number) => ({ id: `g${h}`, at: NOW - h * HOUR, win: true, remake: false, queueId: 420, champ: 1, k: 1, d: 1, a: 1, mates: [], origin: 'opgg' as const });
  expect(opggLine(true, { updated: null, games: [g(1), g(500)], end: 'limit', pages: 10 }, null, NOW)).toMatchObject({ state: 'done', text: '2 GAMES SINCE 10 NOV · LIMIT OF 10 PAGES · OLDER GAMES NOT LOADED' });
  expect(opggLine(true, { updated: null, games: [g(1)], end: 'cut', pages: 3 }, null, NOW)).toMatchObject({ state: 'warn', text: '1 GAMES SINCE 01 DEC · PAGE 4 FAILED, OLDER GAMES MISSING' });
});
