import { readdirSync, readFileSync } from 'node:fs';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { closeToast, pushCeremony, pushToast, rankCeremonies, rankToasts, resetRankNotices, TOAST_MS } from '../../shell/rankNotices';
import { bakeLottie, EMERALD_PARTS, EMERALD_SHAPED, emeraldImages, imagePaths, type LottieData } from './original';
import { ashCount, beamMs, BLAST_LEAD_MS, burstCount, CEREMONY_MUSIC, ceremonyLines, dotRing, dotSheet, fleckCount, flecksOf, impactMs, LEAVE_MS, smokeCount, trailCount, operatorName, ORIGINAL_SOUND_MS, ORIGINAL_WAIT_MS, ORIGINAL_TIERS, originalOf, RankNotices, SETUP_MS, soundMs, VFX, WING_TIERS, WINGS_AFTER_MS } from './RankNotices';

let root: HTMLElement;
let played: string[];
let songs: { src: string; volume: number; loop: boolean; paused: boolean }[];

const lottie = vi.hoisted(() => ({ loaded: [] as { container: Element; animationData: unknown; renderer: string; loop: boolean; autoplay: boolean }[], played: 0, destroyed: 0 }));
vi.mock('lottie-web/build/player/lottie_light', () => ({
  default: {
    loadAnimation(options: (typeof lottie.loaded)[number]) {
      lottie.loaded.push(options);
      return { isLoaded: true, goToAndPlay: () => void lottie.played++, destroy: () => void lottie.destroyed++, addEventListener: () => {} };
    },
  },
}));

const original = (): LottieData => JSON.parse(readFileSync('public/endfield/rankup/grandmaster_to_challenger.json', 'utf8')) as LottieData;
const imageMap = (data: LottieData): Record<string, string> => Object.fromEntries((data.assets ?? []).filter((a) => a.p).map((a) => [a.p!.split('?')[0]!, `/lol-game-data/assets/crests/${a.p!.split('?')[0]}`]));

beforeEach(() => {
  vi.useFakeTimers();
  played = [];
  songs = [];
  vi.stubGlobal(
    'Audio',
    class {
      volume = 1;
      loop = false;
      paused = false;
      ended = false;
      constructor(public src: string) {}
      play() {
        if (this.src.includes('rank-ceremony')) songs.push(this);
        else played.push(this.src);
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
      }
    },
  );
  root = document.createElement('div');
  document.body.append(root);
});

afterEach(() => {
  render(null, root);
  root.remove();
  resetRankNotices();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const audio = { masterVolume: 100, sfxVolume: 50 };
const show = () => act(() => render(<RankNotices audio={audio} name="Hins" />, root));

test('the ceremony texts read like Riot’s: tier and division, queue, and LP after placements', () => {
  expect(ceremonyLines({ kind: 'promoted', tier: 'PLATINUM', division: 'IV', queueType: 'RANKED_SOLO_5x5', leaguePoints: 0 })).toEqual({ caption: 'Promotion', title: 'Platinum IV', detail: 'Ranked Solo/Duo' });
  expect(ceremonyLines({ kind: 'placed', tier: 'GOLD', division: 'II', queueType: 'RANKED_FLEX_SR', leaguePoints: 45 })).toEqual({ caption: 'Placements complete', title: 'Gold II', detail: 'Ranked Flex  ·  45 LP' });
  expect(ceremonyLines({ kind: 'promoted', tier: 'MASTER', division: 'NA', queueType: 'RANKED_SOLO_5x5', leaguePoints: null }).title).toBe('Master');
  expect(operatorName({ gameName: ' Hins ' })).toBe('Hins');
  expect(operatorName(null)).toBeUndefined();
});

test('a promotion rebuilds the core plate by plate on both sides and forges the new casco, with Riot’s own ceremony sounds', () => {
  const closed = vi.fn();
  pushCeremony({ kind: 'promoted', tier: 'EMERALD', division: 'IV', queueType: 'RANKED_SOLO_5x5', from: 'GOLD', leaguePoints: 0 }, closed);
  show();
  const box = root.querySelector('.ef-rankup')!;
  expect(box.getAttribute('data-tier')).toBe('emerald');
  expect(box.hasAttribute('data-original')).toBe(false);
  expect(box.querySelector('.ef-rankup-old .ef-rankup-deco')!.getAttribute('src')).toContain('gold.webp');
  expect(box.querySelector('.ef-rankup-core[data-of=old]')!.getAttribute('src')).toContain('gold.webp');
  expect(box.querySelector('.ef-rankup-core[data-of=new]')!.getAttribute('src')).toContain('emerald.webp');
  expect(box.querySelector('.ef-rankup-new .ef-rankup-deco')!.getAttribute('src')).toContain('emerald.webp');
  expect([...box.querySelectorAll('.ef-rankup-plates i')].map((i) => i.getAttribute('data-plate')! + i.getAttribute('data-side')!)).toEqual(['templel', 'templer', 'jawl', 'jawr', 'cheekl', 'cheekr', 'ridgel', 'ridger', 'visorl', 'visorr', 'geml', 'gemr']);
  expect(box.getAttribute('style')).toContain('--ef-rk-step: 360ms');
  expect([...box.querySelectorAll('.ef-rankup-ghost')].map((g) => g.textContent)).toEqual(['Gold', 'Emerald']);
  expect(box.querySelector('h2')!.textContent).toBe('Emerald IV');
  expect(box.querySelector('.ef-rankup-track')).toBeNull();
  expect(box.querySelector('.ef-rankup-name')!.textContent).toBe('OPERATORHins');
  expect(box.querySelector('.ef-rankup-bar[data-at=bottom] .ef-rankup-tag[data-at=bl]')!.textContent).toContain('OPERATOR RECORD  //  UPDATED');
  expect(box.querySelector('.ef-rankup-bar[data-at=top] .ef-rankup-tag[data-at=tl]')!.textContent).toContain('RANKED SOLO/DUO');
  expect(box.querySelector('.ef-rankup-lock')!.textContent).toBe('VERIFYING OPERATOR RECORDCLEARANCE GRANTED');
  expect(box.querySelectorAll('.ef-rankup-seam, .ef-rankup-scan').length).toBe(2);
  expect(box.querySelectorAll('.ef-rankup-side b.ef-rk-live').length).toBe(2);
  expect(box.querySelectorAll('.ef-rankup-stage .ef-rankup-mote').length).toBe(8);
  expect(box.hasAttribute('data-setup')).toBe(true);
  expect(played).toEqual(['/fe/lol-uikit/sfx-vignette-celebration-intro.ogg']);
  act(() => void vi.advanceTimersByTime(SETUP_MS));
  expect(box.hasAttribute('data-setup')).toBe(false);
  expect(played).toEqual(['/fe/lol-uikit/sfx-vignette-celebration-intro.ogg', '/fe/lol-static-assets/sounds/ranked/sfx-tier-wings-promotion-from-gold.ogg']);
  act(() => void vi.advanceTimersByTime(soundMs('EMERALD')));
  expect(played[2]).toBe('/fe/lol-static-assets/sounds/ranked/sfx-tier-wings-promotion-to-emerald.ogg');
  act(() => box.querySelector<HTMLButtonElement>('button')!.click());
  expect(played[3]).toBe('/fe/lol-uikit/sfx-vignette-celebration-outro.ogg');
  expect(closed).not.toHaveBeenCalled();
  act(() => void vi.advanceTimersByTime(LEAVE_MS));
  expect(closed).toHaveBeenCalledTimes(1);
  expect(root.querySelector('.ef-rankup')).toBeNull();
});

test('higher tiers rebuild more slowly, and Riot’s forge sound is timed so its hit lands on the impact', () => {
  expect(beamMs('IRON')).toBe(4050);
  expect(beamMs('CHALLENGER')).toBe(5800);
  expect(impactMs('GOLD')).toBe(4480);
  expect(soundMs('GOLD')).toBe(1830);
  expect(soundMs('CHALLENGER')).toBe(2630);
  expect(beamMs('UNKNOWN')).toBe(beamMs('GOLD'));
});

test('the original animation is prepared without expressions: image paths from the client, control values written into the layers', () => {
  const data = original();
  const images = imageMap(data);
  expect(JSON.stringify(data)).toContain('$bm_rt');
  const baked = bakeLottie(data, images, { 'Display Split Reward 2': false })!;
  expect(JSON.stringify(baked)).not.toContain('$bm_rt');
  expect(imagePaths(baked)).toContain('/lol-game-data/assets/crests/Challenger_crown.png');
  expect(imagePaths(baked).length).toBe(26);
  const layer = (name: string) => baked.layers!.find((l) => l.nm === name)!;
  expect(layer('Challenger_Division_1').ks!.o).toEqual({ a: 0, k: 100 });
  expect(layer('Challenger_SR1').ks!.o).toEqual({ a: 0, k: 100 });
  expect(layer('Challenger_SR2').ks!.o).toEqual({ a: 0, k: 0 });
  const parent = layer('Emblem Parent').ks!.p as { a: number; k: { t: number; s?: number[]; to?: number[] }[] };
  expect(parent.a).toBe(1);
  expect(parent.k[0]!.s).toEqual([490.122, 259.34, 0]);
  expect(parent.k[0]!.to!.length).toBe(3);
  expect(bakeLottie(original(), {})).toBeNull();
  const odd = original();
  odd.layers![2]!.ks!.o!.x = 'var $bm_rt;\n$bm_rt = time * 10;';
  expect(bakeLottie(odd, images)).toBeNull();
});

test('every 2019 tier has its original: promotions, placements and division steps, each with Riot’s switches; Emerald has its own, recoloured from Platinum’s', () => {
  const of = (kind: 'promoted' | 'placed', tier: string, division: string, from: string | null) => originalOf({ kind, tier, division, from });
  expect(of('promoted', 'CHALLENGER', 'NA', 'GRANDMASTER')).toMatchObject({ file: 'grandmaster_to_challenger', media: 'grandmaster_to_challenger', hit: 7000, over: false });
  expect(of('promoted', 'CHALLENGER', 'NA', 'GRANDMASTER')!.flags).toMatchObject({ 'Display Previous Division 1': true, 'Display Next Division 1': true, 'Display Next Division 4': false });
  expect(of('promoted', 'GOLD', 'IV', 'SILVER')).toMatchObject({ file: 'silver_to_gold', hit: 4300 });
  expect(of('promoted', 'GOLD', 'IV', 'SILVER')!.flags).toMatchObject({ 'Display Previous Division 1': true, 'Display Previous Division 4': false, 'Display Next Division 1': false, 'Display Next Division 4': true, 'Display Split Reward 2': true });
  expect(of('promoted', 'MASTER', 'NA', 'DIAMOND')!.flags).toMatchObject({ 'Display Previous Division 1': true, 'Display Previous Division 2': false, 'Display Next Division 1': true });
  expect(of('placed', 'SILVER', 'II', null)).toMatchObject({ file: 'unranked_to_silver', media: 'unranked_to_silver' });
  expect(of('placed', 'SILVER', 'II', null)!.flags).toMatchObject({ 'Display Division 1': false, 'Display Division 2': true, 'Display Division 4': false });
  expect(of('promoted', 'GOLD', 'II', null)).toMatchObject({ file: 'division_up_gold', media: 'division_up', hit: 2800, over: true });
  expect(of('promoted', 'GOLD', 'II', null)!.flags).toMatchObject({ 'Display Division 2 to 1': false, 'Display Division 3 to 2': true, 'Display Division 4 to 3': false });
  expect(of('promoted', 'EMERALD', 'IV', 'PLATINUM')).toMatchObject({ file: 'platinum_to_emerald', media: 'platinum_to_emerald', hit: 4300, over: false });
  expect(of('promoted', 'DIAMOND', 'IV', 'EMERALD')).toMatchObject({ file: 'emerald_to_diamond', media: 'emerald_to_diamond', hit: 4650 });
  expect(of('placed', 'EMERALD', 'II', null)).toMatchObject({ file: 'unranked_to_emerald', media: 'unranked_to_emerald', hit: 4300 });
  expect(of('promoted', 'EMERALD', 'II', null)).toMatchObject({ file: 'division_up_emerald', media: 'division_up', over: true });
  expect(of('promoted', 'EMERALD', 'IV', 'GOLD')).toBeNull();
  expect(of('promoted', 'DIAMOND', 'IV', 'PLATINUM')).toBeNull();
  expect(of('placed', 'MASTER', 'NA', null)).toBeNull();
  expect(of('promoted', 'CHALLENGER', 'NA', null)).toBeNull();
  expect(of('promoted', 'IRON', 'IV', null)).toBeNull();
  const files = readdirSync('public/endfield/rankup');
  const cases: [('promoted' | 'placed'), string, string, string | null][] = [];
  ORIGINAL_TIERS.forEach((tier, at) => {
    if (at > 0) cases.push(['promoted', tier, at > 6 ? 'NA' : 'IV', ORIGINAL_TIERS[at - 1]!]);
    if (at <= 6) cases.push(['placed', tier, 'III', null], ['promoted', tier, 'I', null]);
  });
  expect(cases.length).toBe(23);
  for (const [kind, tier, division, from] of cases) {
    const o = of(kind, tier, division, from)!;
    expect(files).toEqual(expect.arrayContaining([`${o.file}.json`, `${o.media}.webm`, `${o.media}.ogg`]));
    const data = JSON.parse(readFileSync(`public/endfield/rankup/${o.file}.json`, 'utf8')) as LottieData;
    const controls = data.layers!.find((l) => l.nm === 'Animation Control Layer')!.ef!.map((e) => e.nm);
    for (const name of controls) if (name !== 'Emblem Position') expect(Object.keys(o.flags), `${o.file}: ${name}`).toContain(name);
    const own = imagePaths(data).filter((path) => path.includes('Emerald_'));
    expect(own.length > 0, o.file).toBe(o.file.includes('emerald'));
    const baked = bakeLottie(data, imageMap(data), o.flags);
    expect(baked, o.file).not.toBeNull();
    const dimming = (baked!.assets ?? []).flatMap((a) => a.layers ?? []).filter((l) => l.nm === 'Black Dimming');
    expect(dimming.length, o.file).toBe(o.over ? 1 : 0);
    for (const l of dimming) expect(l.ks!.o).toEqual({ a: 0, k: 0 });
  }
});

test('Emerald’s own crest pieces ship with the plugin and every Emerald animation finds them', () => {
  const images = emeraldImages();
  expect(Object.keys(images).length).toBe(EMERALD_PARTS.length * 2 + EMERALD_SHAPED.length);
  expect(images['Emerald_S1_hotG.png']).toContain('rankup/emerald/S1_hotG.webp');
  expect(images['Emerald_Base_hotG.png']).toBeUndefined();
  expect(images['Emerald_Crown_d1_sheenG.png']).toContain('rankup/emerald/Crown_d1_sheenG.webp');
  const shipped = readdirSync('public/endfield/rankup/emerald');
  for (const [name, url] of Object.entries(images)) expect(shipped, name).toContain(url.split('/').pop());
  expect(shipped.length).toBe(Object.keys(images).length);
  for (const file of ['platinum_to_emerald', 'emerald_to_diamond', 'unranked_to_emerald', 'division_up_emerald']) {
    const data = JSON.parse(readFileSync(`public/endfield/rankup/${file}.json`, 'utf8')) as LottieData;
    const names = (data.assets ?? []).filter((a) => a.p).map((a) => a.p!);
    const own = names.filter((name) => name.startsWith('Emerald_'));
    expect(own.length, file).toBeGreaterThan(0);
    for (const name of own) expect(Object.keys(images), `${file}: ${name}`).toContain(name);
    const riot = Object.fromEntries(names.filter((name) => !name.startsWith('Emerald_')).map((name) => [name, `/lol-game-data/assets/crests/${name}`]));
    expect(bakeLottie(JSON.parse(JSON.stringify(data)) as LottieData, riot), file).toBeNull();
    expect(bakeLottie(data, { ...riot, ...images }), file).not.toBeNull();
  }
});

test('Grandmaster to Challenger plays Riot’s original video and Lottie with its own sound, and falls back to the forge if it cannot load', async () => {
  const playVideo = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(() => Promise.resolve());
  vi.spyOn(HTMLMediaElement.prototype, 'readyState', 'get').mockReturnValue(4);
  const data = original();
  let assets: unknown = { 'regalia-ranked-promotion-images': imageMap(data) };
  vi.stubGlobal('fetch', vi.fn(async (url: string) => (url.endsWith('grandmaster_to_challenger.json') ? Response.json(data) : url.endsWith('generic-assets.json') ? Response.json(assets) : new Response(null, { status: 404 }))));
  vi.stubGlobal(
    'Image',
    class {
      onload: (() => void) | null = null;
      set src(_: string) {
        queueMicrotask(() => this.onload?.());
      }
    },
  );
  const key = pushCeremony({ kind: 'promoted', tier: 'CHALLENGER', division: 'NA', queueType: 'RANKED_SOLO_5x5', from: 'GRANDMASTER', leaguePoints: 0 });
  show();
  const box = root.querySelector('.ef-rankup')!;
  const video = box.querySelector<HTMLVideoElement>('.ef-rankup-orig video')!;
  expect(video.getAttribute('src')).toContain('rankup/grandmaster_to_challenger.webm');
  expect(box.getAttribute('data-original')).toBe('wait');
  expect(box.getAttribute('style')).toContain('--ef-rk-t: 7300ms');
  expect(box.getAttribute('style')).toContain('--ef-rk-hit: 7000ms');
  expect(box.querySelector('.ef-rankup-plates')).toBeNull();
  await act(async () => void (await vi.advanceTimersByTimeAsync(50)));
  expect(lottie.loaded.length).toBe(1);
  expect(playVideo).not.toHaveBeenCalled();
  act(() => void vi.advanceTimersByTime(SETUP_MS));
  expect(box.hasAttribute('data-setup')).toBe(false);
  expect(lottie.loaded.length).toBe(1);
  expect(lottie.loaded[0]).toMatchObject({ renderer: 'svg', loop: false, autoplay: false });
  expect(lottie.loaded[0]!.container).toBe(box.querySelector('.ef-rankup-lottie'));
  expect(JSON.stringify(lottie.loaded[0]!.animationData)).not.toContain('$bm_rt');
  expect(playVideo).toHaveBeenCalledTimes(1);
  expect(lottie.played).toBe(0);
  expect(played).toEqual(['/fe/lol-uikit/sfx-vignette-celebration-intro.ogg']);
  act(() => void video.dispatchEvent(new Event('playing')));
  expect(lottie.played).toBe(1);
  expect(box.getAttribute('data-original')).toBe('on');
  act(() => void vi.advanceTimersByTime(ORIGINAL_SOUND_MS));
  expect(played[1]).toContain('rankup/grandmaster_to_challenger.ogg');
  expect(played.length).toBe(2);
  act(() => {
    rankCeremonies.value = rankCeremonies.value.filter((c) => c.key !== key);
  });
  expect(lottie.destroyed).toBe(1);
  played = [];
  assets = {};
  pushCeremony({ kind: 'promoted', tier: 'CHALLENGER', division: 'NA', queueType: 'RANKED_SOLO_5x5', from: 'GRANDMASTER', leaguePoints: 0 });
  show();
  expect(root.querySelector('.ef-rankup')!.getAttribute('data-original')).toBe('wait');
  await act(async () => void (await vi.advanceTimersByTimeAsync(50)));
  expect(root.querySelector('.ef-rankup')!.getAttribute('data-original')).toBeNull();
  expect(root.querySelector('.ef-rankup-orig video')).toBeNull();
  expect(root.querySelectorAll('.ef-rankup-plates i').length).toBe(12);
  expect(played.length).toBe(1);
  act(() => void vi.advanceTimersByTime(SETUP_MS));
  expect(played[1]).toContain('from-grandmaster.ogg');
  expect(ORIGINAL_WAIT_MS).toBeGreaterThan(1000);
  vi.restoreAllMocks();
});

test('placements start from an unranked plate and a division step reforges the same casco, both signed with the player name', () => {
  pushCeremony({ kind: 'placed', tier: 'MASTER', division: 'NA', queueType: 'RANKED_SOLO_5x5', from: null, leaguePoints: 30 });
  show();
  expect(root.querySelector('.ef-rankup-old')).toBeNull();
  expect(root.querySelector('.ef-rankup-blank')!.textContent).toBe('Unranked');
  expect(root.querySelector('.ef-rankup-name b')!.textContent).toBe('Hins');
  act(() => void vi.advanceTimersByTime(SETUP_MS));
  expect(played[1]).toContain('from-unranked.ogg');
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  act(() => void vi.advanceTimersByTime(LEAVE_MS));
  expect(rankCeremonies.value).toEqual([]);
  pushCeremony({ kind: 'promoted', tier: 'EMERALD', division: 'IV', queueType: 'RANKED_FLEX_SR', from: null, leaguePoints: 0 });
  show();
  expect(root.querySelector('.ef-rankup-old .ef-rankup-deco')!.getAttribute('src')).toContain('emerald.webp');
  expect(root.querySelector('.ef-rankup-name b')!.textContent).toBe('Hins');
  act(() => render(<RankNotices audio={audio} />, root));
  expect(root.querySelector('.ef-rankup-name')).toBeNull();
});

test('a toast waits for the ceremony, plays Riot’s toast sound unless it is a demotion and leaves by itself', () => {
  pushToast({ tier: 'GOLD', title: 'Promoted to Gold II', details: 'Ranked Solo/Duo', muted: false });
  pushToast({ tier: 'SILVER', title: 'Demoted to Silver I', details: '', muted: true });
  const key = pushCeremony({ kind: 'promoted', tier: 'GOLD', division: 'IV', queueType: 'RANKED_SOLO_5x5', from: 'SILVER', leaguePoints: 0 }, undefined, true);
  show();
  expect(root.querySelector('.ef-ranktoast')).toBeNull();
  expect(root.querySelector('.ef-rankup-tag b')!.textContent).toBe('Preview');
  played = [];
  act(() => {
    rankCeremonies.value = rankCeremonies.value.filter((c) => c.key !== key);
  });
  const toast = root.querySelector('.ef-ranktoast')!;
  expect(toast.getAttribute('data-tone')).toBe('up');
  expect(toast.querySelector('strong')!.textContent).toBe('Promoted to Gold II');
  expect(toast.querySelector('img')!.getAttribute('src')).toContain('gold.webp');
  expect(played).toEqual(['/fe/lol-uikit/sfx-uikit-reward-toast.ogg']);
  played = [];
  act(() => void vi.advanceTimersByTime(TOAST_MS + 300));
  const next = root.querySelector('.ef-ranktoast')!;
  expect(next.getAttribute('data-tone')).toBe('down');
  expect(next.querySelector('.ef-ranktoast-sub')).toBeNull();
  expect(played).toEqual([]);
  act(() => closeToast(rankToasts.value[0]!.key));
  expect(root.querySelector('.ef-ranktoast')).toBeNull();
});

test('the ceremony plays its own looping track at the music volume and fades it out on the way out', () => {
  pushCeremony({ kind: 'promoted', tier: 'GOLD', division: 'IV', queueType: 'RANKED_SOLO_5x5', from: 'SILVER', leaguePoints: 0 });
  act(() => render(<RankNotices audio={{ masterVolume: 80, musicVolume: 50, sfxVolume: 50 }} name="Hins" />, root));
  expect(songs.length).toBe(1);
  expect(songs[0]!.src).toContain(CEREMONY_MUSIC);
  expect(songs[0]!.loop).toBe(true);
  expect(songs[0]!.volume).toBeCloseTo(0.4);
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })));
  act(() => void vi.advanceTimersByTime(LEAVE_MS));
  expect(songs[0]!.paused).toBe(true);
  expect(rankCeremonies.value).toEqual([]);
  pushCeremony({ kind: 'promoted', tier: 'GOLD', division: 'IV', queueType: 'RANKED_SOLO_5x5', from: 'SILVER', leaguePoints: 0 });
  act(() => render(<RankNotices audio={{ masterVolume: 80, musicEnabled: false, sfxVolume: 50 }} name="Hins" />, root));
  expect(songs.length).toBe(1);
});

test('every rank gets the charge-up, the hit and the afterglow effects, and higher ranks get more of them', () => {
  expect(['IRON', 'SILVER', 'GOLD', 'EMERALD', 'DIAMOND', 'MASTER', 'CHALLENGER'].map(fleckCount)).toEqual([10, 10, 15, 15, 15, 20, 20]);
  expect(new Set(flecksOf('CHALLENGER').map((f) => f.a)).size).toBe(20);
  pushCeremony({ kind: 'promoted', tier: 'EMERALD', division: 'IV', queueType: 'RANKED_SOLO_5x5', from: 'GOLD', leaguePoints: 0 });
  show();
  let stage = root.querySelector('.ef-rankup-stage')!;
  expect(stage.querySelectorAll('.ef-rankup-ring').length).toBe(2);
  expect(stage.querySelectorAll('.ef-rankup-pull').length).toBe(10);
  expect(stage.querySelectorAll('.ef-rankup-pull[data-odd]').length).toBe(5);
  expect(stage.querySelectorAll('.ef-rankup-pillar, .ef-rankup-echo').length).toBe(2);
  expect(stage.querySelectorAll('.ef-rankup-flare').length).toBe(1);
  expect(stage.querySelectorAll('.ef-rankup-fleck').length).toBe(15);
  expect(stage.querySelector('.ef-rankup-word')).toBeNull();
  expect(root.querySelector('.ef-rankup-bar[data-at=top] .ef-rankup-sync i.ef-rk-live')).not.toBeNull();
  act(() => void document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  act(() => void vi.advanceTimersByTime(LEAVE_MS));
  pushCeremony({ kind: 'promoted', tier: 'CHALLENGER', division: 'NA', queueType: 'RANKED_SOLO_5x5', from: 'GRANDMASTER', leaguePoints: 0 });
  show();
  stage = root.querySelector('.ef-rankup-stage')!;
  expect(stage.querySelectorAll('.ef-rankup-flare').length).toBe(3);
  expect(stage.querySelectorAll('.ef-rankup-flare[data-x]').length).toBe(2);
  expect(stage.querySelectorAll('.ef-rankup-fleck').length).toBe(20);
  expect(stage.querySelector('.ef-rankup-word')!.textContent).toBe('Challenger');
});

test('particle fields are drawn as one element each, repeat for seamless loops and grow with the rank', () => {
  const ring = dotRing(7, 20, 30, 110).split(', ');
  expect(ring.length).toBe(20);
  expect(dotRing(7, 20, 30, 110)).toBe(ring.join(', '));
  for (const dot of ring) {
    const [x, y] = dot.split(' ').map(parseFloat) as [number, number];
    expect(Math.hypot(x, y)).toBeGreaterThan(29);
    expect(Math.hypot(x, y)).toBeLessThan(111);
    expect(dot).toMatch(/^-?[\d.]+em -?[\d.]+em [13]px [01]px$/);
  }
  const sheet = dotSheet(9, 5, [-50, 50], [0, 100], ['cqw', 'cqh'], 100).split(', ');
  expect(sheet.length).toBe(10);
  expect(parseFloat(sheet[1]!.split(' ')[1]!) - parseFloat(sheet[0]!.split(' ')[1]!)).toBeCloseTo(100);
  expect(sheet[0]!.split(' ')[0]).toBe(sheet[1]!.split(' ')[0]);
  expect(['IRON', 'GOLD', 'EMERALD', 'MASTER'].map(burstCount)).toEqual([2, 3, 3, 4]);
  expect(['IRON', 'GOLD', 'CHALLENGER'].map(ashCount)).toEqual([30, 42, 56]);
  pushCeremony({ kind: 'promoted', tier: 'CHALLENGER', division: 'NA', queueType: 'RANKED_SOLO_5x5', from: 'GRANDMASTER', leaguePoints: 0 });
  show();
  const stage = root.querySelector('.ef-rankup-stage')!;
  expect(stage.querySelectorAll('.ef-rankup-swarm, .ef-rankup-dust, .ef-rankup-glint').length).toBe(6);
  expect(stage.querySelectorAll('.ef-rankup-burst').length).toBe(4);
  expect((stage.querySelector('.ef-rankup-ash') as HTMLElement).style.getPropertyValue('--ef-rk-dots').split(', ').length).toBe(56);
  expect(root.querySelector('.ef-rankup > .ef-rankup-drift.ef-rk-live')).not.toBeNull();
  expect(['IRON', 'GOLD', 'CHALLENGER'].map(smokeCount)).toEqual([6, 8, 10]);
  expect(['IRON', 'GOLD', 'CHALLENGER'].map(trailCount)).toEqual([12, 18, 24]);
  expect(stage.querySelectorAll('.ef-rankup-smoke').length).toBe(10);
  expect(stage.querySelectorAll('.ef-rankup-trail').length).toBe(24);
  expect(stage.querySelectorAll('.ef-rankup-mist, .ef-rankup-wisp').length).toBe(5);
});

test('the ceremony layers Riot client effect videos around the crest: a nebula ring on the charge, a blast and a flame on the hit, the tier wings after', () => {
  const plays: string[] = [];
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
    plays.push(this.getAttribute('data-of') ?? '');
    return Promise.resolve();
  });
  pushCeremony({ kind: 'promoted', tier: 'EMERALD', division: 'IV', queueType: 'RANKED_SOLO_5x5', from: 'GOLD', leaguePoints: 0 });
  show();
  const of = () => [...root.querySelectorAll<HTMLVideoElement>('.ef-rankup-vfx')].map((v) => v.getAttribute('data-of'));
  expect(of()).toEqual(['ring', 'flame', 'wings', 'blast']);
  expect(root.querySelector('.ef-rankup-vfx[data-of=wings]')!.getAttribute('src')).toBe(VFX.wings('EMERALD'));
  expect(VFX.wings('EMERALD')).toBe('/fe/lol-static-assets/videos/ranked/emblem-wings-magic-emerald.webm');
  expect(plays).toEqual([]);
  act(() => void vi.advanceTimersByTime(SETUP_MS));
  act(() => void vi.advanceTimersByTime(1));
  expect(plays).toEqual(['ring']);
  act(() => void vi.advanceTimersByTime(impactMs('EMERALD') - BLAST_LEAD_MS - 1));
  expect(plays).toEqual(['ring', 'blast']);
  act(() => void vi.advanceTimersByTime(BLAST_LEAD_MS));
  expect(plays).toEqual(['ring', 'blast', 'flame']);
  expect(root.querySelector('.ef-rankup-vfx[data-of=flame]')!.hasAttribute('data-on')).toBe(true);
  act(() => void vi.advanceTimersByTime(WINGS_AFTER_MS));
  expect(plays).toEqual(['ring', 'blast', 'flame', 'wings']);
  expect(of()).toEqual(['flame', 'wings', 'blast']);
  act(() => void root.querySelector('.ef-rankup-vfx[data-of=flame]')!.dispatchEvent(new Event('ended')));
  act(() => void root.querySelector('.ef-rankup-vfx[data-of=blast]')!.dispatchEvent(new Event('error')));
  expect(of()).toEqual(['wings']);
  expect(WING_TIERS).not.toContain('IRON');
});

test('Iron has no wings among its effect videos', () => {
  pushCeremony({ kind: 'placed', tier: 'IRON', division: 'II', queueType: 'RANKED_SOLO_5x5', from: null, leaguePoints: 10 });
  show();
  expect([...root.querySelectorAll('.ef-rankup-vfx')].map((v) => v.getAttribute('data-of'))).toEqual(['ring', 'flame', 'blast']);
});
