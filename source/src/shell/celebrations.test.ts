import { afterEach, expect, test, vi } from 'vitest';
import { CHALLENGE_SUMMARY, HONOR_CHANGE, HONOR_MAIL, MASTERY_NOTIFICATIONS, PREVIEW_CHAMPION, celebrations, challengeOf, challengeRank, classify, closeCelebration, headerOf, honorMailOf, honorOf, masteryOf, plainText, previewCelebration, pushCelebration, resetCelebrations, resolveCelebration, topChampion } from './celebrations';

afterEach(resetCelebrations);

const S = '/fe/lol-static-assets';
const mastery = { data: { backgroundImageUrl: `${S}/images/champion-mastery/level-up-celebration-bg.png`, backgroundVideoUrl: `${S}/videos/champion-mastery/cm-celebration-background.webm`, header: { title: 'Mastery <b>level up</b>', titleSubtext: '' } } };
const honor = { data: { backgroundImageUrl: `${S}/images/honor/celebration/Background.png`, header: { title: 'Honor level up' } } };
const challenge = { data: { backgroundImageUrl: `${S}/images/challenges-shared/VGN_CRS_BG.png`, header: { title: 'Promoted to <b>Diamond</b>', titleSubtext: 'Challenges&nbsp;rank' } } };
const lcu = (data: Record<string, unknown>) => vi.fn(async (url: RequestInfo | URL) => (url.toString() in data ? new Response(JSON.stringify(data[url.toString()]), { status: 200 }) : new Response('', { status: 404 })));

test('Riot celebrations are told apart by their own backdrop', () => {
  expect(classify(mastery)).toBe('mastery');
  expect(classify(honor)).toBe('honor');
  expect(classify(challenge)).toBe('challenge');
  expect(classify({ data: { backgroundImageUrl: '/fe/lol-loot/assets/bg.png' } })).toBeNull();
  expect(classify({ id: 'leagues-notification-3' })).toBeNull();
  expect(classify(null)).toBeNull();
});

test('header text loses its markup', () => {
  expect(plainText('Promoted to <b>Diamond</b><br/>now &amp; then&nbsp;!')).toBe('Promoted to Diamond now & then !');
  expect(plainText(4)).toBe('');
  expect(headerOf(challenge)).toEqual({ title: 'Promoted to Diamond', detail: 'Challenges rank' });
  expect(headerOf({})).toEqual({ title: '', detail: '' });
});

test('mastery comes from the newest level-up notification', () => {
  expect(masteryOf([{ championId: 1, championLevel: 5, championLevelUp: true }, { championId: 202, championLevel: 7, championLevelUp: true }, { championId: 9, championLevel: 3, championLevelUp: false }])).toEqual({ kind: 'mastery', championId: 202, level: 7 });
  expect(masteryOf({ championId: 4, championLevel: 2, championLevelUp: true })).toEqual({ kind: 'mastery', championId: 4, level: 2 });
  expect(masteryOf([{ championId: 4, championLevel: 1, championLevelUp: true }])).toBeNull();
  expect(masteryOf([{ championId: 0, championLevel: 4, championLevelUp: true }])).toBeNull();
  expect(masteryOf(null)).toBeNull();
});

test('honor reads the level change or the mailbox copy of it', () => {
  expect(honorOf({ actionType: 'LEVEL_UP', currentState: { level: 3, checkpoint: 0 } })).toEqual({ kind: 'honor', level: 3, checkpoint: 0, action: 'levelup' });
  expect(honorOf({ actionType: 'RECLIMB_CHECKPOINT_REACHED', currentState: { level: 2, checkpoint: 9 } })).toEqual({ kind: 'honor', level: 2, checkpoint: 3, action: 'checkpoint' });
  expect(honorOf({ actionType: 'CHECKPOINT_REACHED', currentState: { level: 2, checkpoint: 0 } })).toBeNull();
  expect(honorOf({ actionType: 'REWARDS_UNLOCKED', currentState: { level: 0 } })).toEqual({ kind: 'honor', level: 0, checkpoint: 0, action: 'unlock' });
  expect(honorOf({ actionType: 'LEVEL_DOWN', currentState: { level: 1 } })).toBeNull();
  expect(honorOf({ actionType: 'LEVEL_UP', currentState: { level: 9 } })).toBeNull();
  expect(honorMailOf([{ mailId: 'a', message: 'not json' }, { mailId: 'b', message: JSON.stringify({ actionType: 'LEVEL_UP', currentState: { level: 4, checkpoint: 0 } }) }])).toEqual({ kind: 'honor', level: 4, checkpoint: 0, action: 'levelup' });
  expect(honorMailOf({})).toBeNull();
});

test('a challenge rank is read from the title, longest name first', () => {
  expect(challengeRank('Promoted to Grandmaster')).toBe('GRANDMASTER');
  expect(challengeRank('Promoted to Master')).toBe('MASTER');
  expect(challengeRank('You reached GOLD!')).toBe('GOLD');
  expect(challengeRank('Golden hour')).toBeNull();
  expect(challengeOf('Level up', { overallChallengeLevel: 'PLATINUM' })).toEqual({ kind: 'challenge', rank: 'PLATINUM' });
  expect(challengeOf('Level up', null)).toBeNull();
});

test('resolving asks the client only for what the vignette does not say', async () => {
  const fetcher = lcu({ [MASTERY_NOTIFICATIONS]: [{ championId: 202, championLevel: 7, championLevelUp: true }], [HONOR_MAIL]: [{ message: JSON.stringify({ actionType: 'LEVEL_UP', currentState: { level: 2, checkpoint: 0 } }) }], [CHALLENGE_SUMMARY]: { overallChallengeLevel: 'SILVER' } });
  expect(await resolveCelebration('mastery', mastery, fetcher)).toEqual({ kind: 'mastery', championId: 202, level: 7, title: 'Mastery level up', detail: '' });
  expect(await resolveCelebration('honor', honor, fetcher)).toEqual({ kind: 'honor', level: 2, checkpoint: 0, action: 'levelup', title: 'Honor level up', detail: '' });
  expect(fetcher.mock.calls.map((c) => c[0])).toEqual([MASTERY_NOTIFICATIONS, HONOR_CHANGE, HONOR_MAIL]);
  fetcher.mockClear();
  expect(await resolveCelebration('challenge', challenge, fetcher)).toMatchObject({ kind: 'challenge', rank: 'DIAMOND' });
  expect(fetcher).not.toHaveBeenCalled();
  expect(await resolveCelebration('challenge', { data: { header: { title: 'Level up' } } }, fetcher)).toMatchObject({ rank: 'SILVER' });
  expect(await resolveCelebration('mastery', mastery, lcu({}))).toBeNull();
  expect(await resolveCelebration('honor', honor, vi.fn(async () => Promise.reject(new Error('down'))))).toBeNull();
});

test('the queue hands each ceremony a key and runs its closer once', () => {
  const done = vi.fn();
  const a = pushCelebration({ kind: 'challenge', rank: 'GOLD', title: 't', detail: '' }, done);
  const b = pushCelebration({ kind: 'honor', level: 1, checkpoint: 0, action: 'levelup', title: '', detail: '' });
  expect(a).not.toBe(b);
  expect(celebrations.value.map((c) => [c.key, c.kind, c.preview])).toEqual([[a, 'challenge', false], [b, 'honor', false]]);
  closeCelebration(a);
  closeCelebration(a);
  expect(done).toHaveBeenCalledTimes(1);
  expect(celebrations.value.map((c) => c.key)).toEqual([b]);
});

test('the preview uses the champion with the most points and never stacks', async () => {
  expect(topChampion([{ championId: 1, championPoints: 10 }, { championId: 84, championPoints: 900 }, { championId: 0, championPoints: 5000 }])).toBe(84);
  expect(topChampion([])).toBeNull();
  await previewCelebration('mastery', lcu({ '/lol-champion-mastery/v1/local-player/champion-mastery': [{ championId: 84, championPoints: 900 }] }));
  expect(celebrations.value).toMatchObject([{ kind: 'mastery', championId: 84, level: 10, preview: true }]);
  await previewCelebration('honor', lcu({}));
  expect(celebrations.value).toHaveLength(1);
  resetCelebrations();
  await previewCelebration('mastery', lcu({}));
  expect(celebrations.value).toMatchObject([{ championId: PREVIEW_CHAMPION }]);
  resetCelebrations();
  await previewCelebration('challenge', lcu({}));
  expect(celebrations.value).toMatchObject([{ kind: 'challenge', rank: 'CHALLENGER', preview: true }]);
});
