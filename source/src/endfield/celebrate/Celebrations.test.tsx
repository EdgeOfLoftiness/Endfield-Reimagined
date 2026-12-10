import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { celebrations, pushCelebration, resetCelebrations } from '../../shell/celebrations';
import { resetRankNotices } from '../../shell/rankNotices';
import { LEAVE_MS, ORIGINAL_WAIT_MS, SETUP_MS } from '../rank/RankNotices';
import { CHECKPOINT_HIT_MS, HONOR_HIT_MS, MASTERY_DATA_MS, MASTERY_HIT_MS, Notices, STILL_HIT_MS, UNLOCK_HIT_MS, championOf, showpieceOf, wordingOf } from './Celebrations';

let root: HTMLElement;
let played: string[];

beforeEach(() => {
  vi.useFakeTimers();
  played = [];
  vi.stubGlobal(
    'Audio',
    class {
      volume = 1;
      loop = false;
      paused = false;
      ended = false;
      constructor(public src: string) {}
      play() {
        played.push(this.src);
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
      }
    },
  );
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ name: 'Jhin', title: 'the Virtuoso', skins: [{ uncenteredSplashPath: '/splash/jhin.jpg' }] }), { status: 200 })));
  root = document.createElement('div');
  document.body.append(root);
});

afterEach(() => {
  act(() => render(null, root));
  root.remove();
  resetCelebrations();
  resetRankNotices();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const S = '/fe/lol-static-assets';

test('mastery plays the video of the level left behind and waits for its reveal', () => {
  const seven = showpieceOf({ kind: 'mastery', championId: 202, level: 7 });
  expect(seven).toMatchObject({ of: 'mastery', video: `${S}/videos/champion-mastery/cm-celebration-level-6.webm`, loop: null, image: '/fe/lol-shared-components/mastery-7.png', sound: `${S}/sounds/champion-mastery/sfx-championmastery-levelup-6.ogg`, hit: MASTERY_HIT_MS[6], music: null, scale: 1 });
  expect(seven.data).toBeGreaterThanOrEqual(MASTERY_DATA_MS[6]!);
  expect(seven.data).toBeGreaterThan(seven.hit);
  expect(seven.tone?.tint).toBe('#45c3f2');
  const high = showpieceOf({ kind: 'mastery', championId: 1, level: 15 });
  expect(high.video).toContain('cm-celebration-level-10.webm');
  expect(high.image).toBe('/fe/lol-shared-components/mastery-10.png');
  expect(showpieceOf({ kind: 'mastery', championId: 1, level: 1 }).video).toContain('level-1.webm');
  for (let from = 1; from <= 10; from++) expect(MASTERY_HIT_MS[from]).toBeLessThan(MASTERY_DATA_MS[from]!);
});

test('honor chains the intro into its loop; unlocks and checkpoints have their own pieces', () => {
  const three = showpieceOf({ kind: 'honor', level: 3, checkpoint: 0, action: 'levelup' });
  expect(three).toMatchObject({ of: 'honor', video: `${S}/videos/honor/celebration/3_Levelup_Intro.webm`, loop: `${S}/videos/honor/celebration/3_Levelup_Loop.webm`, under: null, sound: `${S}/sounds/honor/sfx-honor-level-up-3.ogg`, music: `${S}/sounds/honor/music-honor-level-3-ambience-loop.ogg`, hit: HONOR_HIT_MS[3], scale: 1 });
  expect(showpieceOf({ kind: 'honor', level: 5, checkpoint: 0, action: 'levelup' }).music).toContain('level-4-ambience');
  expect(showpieceOf({ kind: 'honor', level: 1, checkpoint: 0, action: 'levelup' })).toMatchObject({ music: null, scale: 1.35 });
  expect(showpieceOf({ kind: 'honor', level: 0, checkpoint: 0, action: 'unlock' })).toMatchObject({ video: `${S}/videos/honor/celebration/0_Unlock.webm`, loop: null, hit: UNLOCK_HIT_MS, scale: 1.35 });
  expect(showpieceOf({ kind: 'honor', level: 1, checkpoint: 0, action: 'unlock' })).toMatchObject({ video: `${S}/videos/honor/celebration/1_Unlock.webm`, loop: `${S}/videos/honor/celebration/1_Levelup_Loop.webm` });
  const point = showpieceOf({ kind: 'honor', level: 3, checkpoint: 2, action: 'checkpoint' });
  expect(point).toMatchObject({ of: 'checkpoint', under: `${S}/videos/honor/celebration/3_Levelup_Loop.webm`, video: `${S}/videos/honor/celebration/3-2_Checkpoint_Intro.webm`, loop: `${S}/videos/honor/celebration/3-2_Checkpoint_Loop.webm`, sound: `${S}/sounds/honor/sfx-honor-level-3-checkpoint.ogg`, hit: CHECKPOINT_HIT_MS });
  expect(showpieceOf({ kind: 'honor', level: 5, checkpoint: 1, action: 'checkpoint' })).toMatchObject({ of: 'honor', video: null, loop: `${S}/videos/honor/celebration/5_Levelup_Loop.webm` });
});

test('a challenge rank shows its crystal with the tint of that rank', () => {
  expect(showpieceOf({ kind: 'challenge', rank: 'GOLD' })).toMatchObject({ of: 'crystal', video: null, loop: null, image: `${S}/images/challenges-shared/crystal_gold.png`, tier: 'gold', hit: STILL_HIT_MS, tone: null });
});

test('wording names the champion, never repeats the caption and spells out unlocks and checkpoints', () => {
  const jhin = championOf({ name: ' Jhin ', title: 'the Virtuoso', skins: [{ splashPath: '/s.jpg' }] });
  expect(jhin).toEqual({ name: 'Jhin', title: 'the Virtuoso', splash: '/s.jpg' });
  expect(championOf({ title: 'x' })).toBeNull();
  expect(wordingOf({ kind: 'mastery', championId: 202, level: 7, title: 'Mastery level up', detail: '' }, jhin)).toMatchObject({ caption: 'Mastery level up', title: 'Mastery 7', detail: 'Jhin  \u00b7  the Virtuoso', word: 'Jhin', filled: 7, slots: 10 });
  expect(wordingOf({ kind: 'mastery', championId: 202, level: 14, title: '', detail: '' }, null)).toMatchObject({ title: 'Mastery 14', word: 'Mastery', filled: 10 });
  expect(wordingOf({ kind: 'honor', level: 3, checkpoint: 0, action: 'levelup', title: 'Honor Level Up', detail: '' }, null)).toMatchObject({ caption: 'Honor level up', title: 'Honor 3', detail: '', filled: 3, slots: 5 });
  expect(wordingOf({ kind: 'honor', level: 3, checkpoint: 2, action: 'checkpoint', title: '', detail: '' }, null)).toMatchObject({ caption: 'Honor checkpoint', title: 'Honor 3', detail: 'Checkpoint 2 of 3', filled: 2, slots: 3 });
  expect(wordingOf({ kind: 'honor', level: 0, checkpoint: 0, action: 'unlock', title: 'Keep it up', detail: '' }, null)).toMatchObject({ caption: 'Honor 0', title: 'Rewards unlocked', detail: 'Keep it up' });
  expect(wordingOf({ kind: 'challenge', rank: 'GRANDMASTER', title: 'Promoted to Grandmaster', detail: '' }, null)).toMatchObject({ caption: 'Challenges rank up', title: 'Grandmaster', detail: 'Promoted to Grandmaster', slots: 0 });
});

test('a queued celebration opens as a ceremony, falls back to the still crest without video and closes through its button', () => {
  const done = vi.fn();
  pushCelebration({ kind: 'mastery', championId: 202, level: 7, title: 'Mastery level up', detail: '' }, done);
  act(() => render(<Notices name="Hins" audio={{ sfxVolume: 80, masterVolume: 100 }} />, root));
  const box = root.querySelector<HTMLElement>('.ef-rankup.ef-cele')!;
  expect(box.getAttribute('role')).toBe('dialog');
  expect(box.dataset.kind).toBe('mastery');
  expect(box.dataset.of).toBe('mastery');
  expect(box.hasAttribute('data-setup')).toBe(true);
  expect(box.querySelector('h2')!.textContent).toBe('Mastery 7');
  expect(box.querySelectorAll('.ef-cele-pips i[data-on]')).toHaveLength(7);
  expect(box.querySelector('.ef-cele-media video[data-part=intro]')!.getAttribute('src')).toContain('cm-celebration-level-6.webm');
  expect(box.textContent).toContain('Hins');
  act(() => void vi.advanceTimersByTime(SETUP_MS));
  expect(box.hasAttribute('data-setup')).toBe(false);
  expect(box.dataset.original).toBe('wait');
  act(() => void vi.advanceTimersByTime(ORIGINAL_WAIT_MS));
  expect(box.dataset.original).toBeUndefined();
  expect(box.querySelector('.ef-cele-media')).toBeNull();
  expect(box.querySelector('.ef-cele-emblem img')!.getAttribute('src')).toBe('/fe/lol-shared-components/mastery-7.png');
  expect(played.some((src) => src.includes('sfx-championmastery-levelup-6.ogg'))).toBe(true);
  act(() => box.querySelector<HTMLButtonElement>('button')!.click());
  expect(box.hasAttribute('data-leaving')).toBe(true);
  expect(done).not.toHaveBeenCalled();
  act(() => void vi.advanceTimersByTime(LEAVE_MS));
  expect(done).toHaveBeenCalledTimes(1);
  expect(celebrations.value).toEqual([]);
  expect(root.querySelector('.ef-cele')).toBeNull();
});

test('honor and challenge ceremonies carry their own marks', () => {
  pushCelebration({ kind: 'honor', level: 3, checkpoint: 2, action: 'checkpoint', title: '', detail: '' });
  act(() => render(<Notices />, root));
  let box = root.querySelector<HTMLElement>('.ef-cele')!;
  expect(box.dataset.of).toBe('checkpoint');
  expect([...box.querySelectorAll('.ef-cele-media video')].map((v) => v.getAttribute('data-part'))).toEqual(['under', 'intro', 'loop']);
  expect(box.querySelectorAll('.ef-cele-pips i')).toHaveLength(3);
  act(() => render(null, root));
  resetCelebrations();
  pushCelebration({ kind: 'challenge', rank: 'GOLD', title: 'Promoted to Gold', detail: '' });
  act(() => render(<Notices />, root));
  box = root.querySelector<HTMLElement>('.ef-cele')!;
  expect(box.dataset.tier).toBe('gold');
  expect(box.querySelector('.ef-cele-media')).toBeNull();
  expect(box.querySelector('.ef-cele-emblem img')!.getAttribute('src')).toContain('crystal_gold.png');
  expect(box.querySelector('.ef-cele-pips')).toBeNull();
});
