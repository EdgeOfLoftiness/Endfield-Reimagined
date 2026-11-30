import { render } from 'preact';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { dossier, forgetDossiers } from './data';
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
