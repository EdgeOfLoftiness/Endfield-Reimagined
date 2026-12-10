import type { AnimationItem } from 'lottie-web';
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { tierLabel } from '../../screens/profile/data';
import { prefs } from '../../shell/prefs';
import { APEX_TIERS, closeCeremony, closeToast, RANK_TIERS, rankCeremonies, rankToasts, TOAST_HOLD_MS, TOAST_MS, type RankCeremony, type RankToast } from '../../shell/rankNotices';
import { homeMusicVolume, sfxVolume, type ClientAudio } from '../../shell/sound';
import { crestUrl } from '../../ui/Rank';
import { asset } from '../assets';
import { fadeOut } from '../readyCheckMusic';
import { loadOriginal, originalUrl } from './original';

export const RANK_SOUNDS = {
  open: '/fe/lol-uikit/sfx-vignette-celebration-intro.ogg',
  close: '/fe/lol-uikit/sfx-vignette-celebration-outro.ogg',
  toast: '/fe/lol-uikit/sfx-uikit-reward-toast.ogg',
  from: (tier: string | null) => `/fe/lol-static-assets/sounds/ranked/sfx-tier-wings-promotion-from-${tier ? tier.toLowerCase() : 'unranked'}.ogg`,
  to: (tier: string) => `/fe/lol-static-assets/sounds/ranked/sfx-tier-wings-promotion-to-${tier.toLowerCase()}.ogg`,
} as const;

export const STEP_MS: Record<string, number> = { IRON: 300, BRONZE: 340, SILVER: 340, GOLD: 340, PLATINUM: 360, EMERALD: 360, DIAMOND: 380, MASTER: 500, GRANDMASTER: 580, CHALLENGER: 650 };
export const HIT_MS: Record<string, number> = { IRON: 1500, BRONZE: 1700, SILVER: 2300, GOLD: 2650, PLATINUM: 2550, EMERALD: 1600, DIAMOND: 1450, MASTER: 3400, GRANDMASTER: 3250, CHALLENGER: 3400 };
export const stepMs = (tier: string): number => STEP_MS[tier] ?? 340;
export const beamMs = (tier: string): number => 2550 + stepMs(tier) * 5;
export const impactMs = (tier: string): number => beamMs(tier) + 230;
export const soundMs = (tier: string): number => Math.max(0, impactMs(tier) - (HIT_MS[tier] ?? 0));
export const ORIGINAL_TIERS = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'];
export const ORIGINAL_HIT_MS: Record<string, number> = { IRON: 3900, BRONZE: 5100, SILVER: 4300, GOLD: 4300, PLATINUM: 4300, EMERALD: 4300, DIAMOND: 4650, MASTER: 5900, GRANDMASTER: 6100, CHALLENGER: 7000 };
export const DIVISION_HIT_MS = 2800;
export const DATA_AFTER_MS = 300;
export const STAGE_CENTER = 0.53;
export const ORIGINAL_DIVISIONS = ['I', 'II', 'III', 'IV'];
const LAST_DIVIDED = 6;
const SPLIT_REWARDS = { 'Display Split Reward 1': true, 'Display Split Reward 2': true, 'Display Split Reward 3': true };

export interface RankOriginal {
  file: string;
  media: string;
  hit: number;
  over: boolean;
  flags: Record<string, boolean>;
}

const oneOf = (prefix: string, shown: number): Record<string, boolean> => Object.fromEntries([1, 2, 3, 4].map((n) => [`${prefix}${n}`, n === shown]));
export const ORIGINAL_WAIT_MS = 4000;
export const ORIGINAL_SOUND_MS = 165;
export const BEAM_STILL_MS = 300;
export const SETUP_MS = 1900;
export const LEAVE_MS = 900;
export const CEREMONY_MUSIC = 'audio/rank-ceremony.ogg';
export const VFX = {
  ring: '/fe/lol-parties/lottie/llupgradeceremony_02bgparticles/videos/llupgradeceremony_particlesbg_loop.webm',
  blast: '/fe/lol-navigation/levelupexplosion_xlarge.webm',
  flame: '/fe/lol-shared-components/video/rekindled-unique-bolt.webm',
  wings: (tier: string) => `/fe/lol-static-assets/videos/ranked/emblem-wings-magic-${tier.toLowerCase()}.webm`,
} as const;
export const WING_TIERS = ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'];
export const BLAST_LEAD_MS = 450;
export const WINGS_AFTER_MS = 700;
export function originalOf(c: Pick<RankCeremony, 'kind' | 'tier' | 'division' | 'from'>): RankOriginal | null {
  const at = ORIGINAL_TIERS.indexOf(c.tier);
  const hit = ORIGINAL_HIT_MS[c.tier];
  if (at < 0 || !hit) return null;
  const name = c.tier.toLowerCase();
  const division = ORIGINAL_DIVISIONS.indexOf(c.division) + 1;
  if (c.kind === 'placed') {
    if (at > LAST_DIVIDED || !division) return null;
    const file = `unranked_to_${name}`;
    return { file, media: file, hit, over: false, flags: { ...SPLIT_REWARDS, ...oneOf('Display Division ', division) } };
  }
  if (c.from) {
    if (ORIGINAL_TIERS[at - 1] !== c.from) return null;
    const file = `${c.from.toLowerCase()}_to_${name}`;
    return { file, media: file, hit, over: false, flags: { ...SPLIT_REWARDS, ...oneOf('Display Previous Division ', 1), ...oneOf('Display Next Division ', at > LAST_DIVIDED ? 1 : 4) } };
  }
  if (at > LAST_DIVIDED || division < 1 || division > 3) return null;
  return {
    file: `division_up_${name}`,
    media: 'division_up',
    hit: DIVISION_HIT_MS,
    over: true,
    flags: { ...SPLIT_REWARDS, 'Display Division 2 to 1': division === 1, 'Display Division 3 to 2': division === 2, 'Display Division 4 to 3': division === 3 },
  };
}

const PLATES = ['temple', 'jaw', 'cheek', 'ridge', 'visor', 'gem'];
const SIDES = ['l', 'r'];
const EMBERS = ['1', '2', '3', '4', '5'];
const MOTES = ['1', '2', '3', '4', '5', '6', '7', '8'];
const CHIPS = [8, 41, 77, 118, 149, 187, 222, 263, 301, 338];
const PULLS = [22, 58, 97, 131, 166, 204, 241, 279, 318, 351];
const FLARES = [28, -28];

export function fleckCount(tier: string): number {
  const grade = RANK_TIERS.indexOf(tier);
  return grade >= 7 ? 20 : grade >= 3 ? 15 : 10;
}

export const flecksOf = (tier: string): { a: number; d: number; w: number }[] =>
  Array.from({ length: fleckCount(tier) }, (_, n) => ({ a: Math.round((n * 137.5 + 20) % 360), d: 0.7 + ((n * 53) % 60) / 100, w: (n % 5) * 0.03 }));

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const tenth = (n: number): number => Math.round(n * 10) / 10;

export function dotRing(seed: number, count: number, inner: number, outer: number): string {
  const next = seeded(seed);
  return Array.from({ length: count }, () => {
    const at = next() * Math.PI * 2;
    const reach = Math.sqrt(inner * inner + next() * (outer * outer - inner * inner));
    const big = next() < 0.3;
    return `${tenth(Math.cos(at) * reach)}em ${tenth(Math.sin(at) * reach)}em ${big ? 3 : 1}px ${big ? 1 : 0}px`;
  }).join(', ');
}

export function dotSheet(seed: number, count: number, x: [number, number], y: [number, number], unit: [string, string], repeat = 0): string {
  const next = seeded(seed);
  return Array.from({ length: count }, () => {
    const left = tenth(x[0] + next() * (x[1] - x[0]));
    const top = y[0] + next() * (y[1] - y[0]);
    const big = next() < 0.3;
    const dot = (shift: number) => `${left}${unit[0]} ${tenth(top + shift)}${unit[1]} ${big ? 3 : 1}px ${big ? 1 : 0}px`;
    return repeat ? `${dot(0)}, ${dot(repeat)}` : dot(0);
  }).join(', ');
}

const gradeOf = (tier: string): number => RANK_TIERS.indexOf(tier);
export const burstCount = (tier: string): number => (gradeOf(tier) >= 7 ? 4 : gradeOf(tier) >= 3 ? 3 : 2);
export const ashCount = (tier: string): number => (gradeOf(tier) >= 7 ? 56 : gradeOf(tier) >= 3 ? 42 : 30);
export const smokeCount = (tier: string): number => (gradeOf(tier) >= 7 ? 10 : gradeOf(tier) >= 3 ? 8 : 6);
export const trailCount = (tier: string): number => (gradeOf(tier) >= 7 ? 24 : gradeOf(tier) >= 3 ? 18 : 12);
export const trailsOf = (tier: string): { a: number; d: number; w: number }[] =>
  Array.from({ length: trailCount(tier) }, (_, n) => ({ a: Math.round((n * 137.5 + 75) % 360), d: 0.6 + ((n * 37) % 70) / 100, w: (n % 7) * 0.03 }));
const SMOKES = [205, 335, 160, 20, 250, 290, 120, 60, 185, 355];
const WISPS = [-0.5, 0.35, -0.15, 0.6];

const SWARMS = [dotRing(11, 26, 60, 190), dotRing(12, 26, 70, 210)];
const BURSTS = [dotRing(21, 34, 30, 110), dotRing(22, 34, 26, 100), dotRing(23, 38, 34, 120), dotRing(24, 38, 30, 115)];
const GLINTS = [dotRing(31, 14, 50, 135), dotRing(32, 14, 55, 150)];
const DUSTS = [dotSheet(41, 34, [-200, 200], [0, 220], ['em', 'em'], 220), dotSheet(42, 40, [-205, 205], [0, 220], ['em', 'em'], 220)];
export const DRIFT = dotSheet(51, 46, [-50, 50], [0, 100], ['cqw', 'cqh'], 100);
const ashOf = (tier: string): string => dotSheet(61, ashCount(tier), [-170, 170], [-110, 40], ['em', 'em']);

export const queueText = (queueType: string): string => t('rkRanked').replace('{queue}', t(queueType === 'RANKED_FLEX_SR' ? 'rankedFlex' : 'rankedSolo'));

export function ceremonyLines(c: Pick<RankCeremony, 'kind' | 'tier' | 'division' | 'queueType' | 'leaguePoints'>): { caption: string; title: string; detail: string } {
  const placed = c.kind === 'placed';
  const lp = placed && c.leaguePoints !== null ? `  ·  ${c.leaguePoints} ${t('lp')}` : '';
  return { caption: t(placed ? 'rkPlaced' : 'rkPromoted'), title: tierLabel(c.tier, c.division), detail: `${queueText(c.queueType)}${lp}` };
}

export function operatorName(me: unknown): string | undefined {
  const name = (me as { gameName?: unknown } | null)?.gameName;
  return typeof name === 'string' && name.trim() ? name.trim() : undefined;
}

export function play(url: string, volume: number): HTMLAudioElement | null {
  if (volume <= 0) return null;
  try {
    const a = new Audio(url);
    a.volume = Math.min(1, volume);
    const p = a.play() as Promise<void> | undefined;
    if (p && typeof p.catch === 'function') p.catch(() => {});
    return a;
  } catch {
    return null;
  }
}

export function RankNotices({ audio, name }: { audio?: ClientAudio | null; name?: string }) {
  const ceremony = rankCeremonies.value[0];
  const toast = rankToasts.value[0];
  if (ceremony) return <Ceremony key={ceremony.key} ceremony={ceremony} audio={audio} name={name} />;
  return toast ? <Toast key={toast.key} toast={toast} audio={audio} /> : null;
}

function Ceremony({ ceremony: c, audio, name }: { ceremony: RankCeremony; audio?: ClientAudio | null; name?: string }) {
  const [leaving, setLeaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [rolling, setRolling] = useState(false);
  const still = prefs.value.motion === 'off';
  const [open, setOpen] = useState(still);
  const volume = sfxVolume(audio);
  const live = useRef<HTMLAudioElement[]>([]);
  const song = useRef<HTMLAudioElement | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [lift, setLift] = useState(0);
  const old = c.kind === 'placed' ? null : (c.from ?? c.tier);
  const original = still || failed ? null : originalOf(c);
  const started = open && (!original || rolling);
  const keep = (a: HTMLAudioElement | null) => a && live.current.push(a);
  useEffect(() => {
    keep(play(RANK_SOUNDS.open, volume));
    const music = play(asset(CEREMONY_MUSIC), homeMusicVolume(audio));
    if (music) music.loop = true;
    song.current = music;
    button.current?.focus();
    return () => {
      for (const a of live.current) if (!a.paused && !a.ended) fadeOut(a, 400);
      live.current = [];
      if (song.current && !song.current.paused) fadeOut(song.current, 400);
      song.current = null;
    };
  }, []);
  useEffect(() => {
    if (still) return;
    const measure = () => {
      const b = body.current;
      const stage = b?.querySelector<HTMLElement>('.ef-rankup-stage');
      if (b && stage) setLift(Math.max(0, Math.round(b.offsetHeight / 2 - stage.offsetTop - stage.offsetHeight * STAGE_CENTER)));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  useEffect(() => {
    if (open) return;
    const timer = setTimeout(() => setOpen(true), SETUP_MS);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!open || !original || rolling) return;
    const timer = setTimeout(() => setFailed(true), ORIGINAL_WAIT_MS);
    return () => clearTimeout(timer);
  }, [open, !!original, rolling]);
  useEffect(() => {
    if (!started) return;
    if (original) {
      const timer = setTimeout(() => keep(play(originalUrl(original.media, 'ogg'), volume)), ORIGINAL_SOUND_MS);
      return () => clearTimeout(timer);
    }
    if (!still) keep(play(RANK_SOUNDS.from(old), volume));
    const timer = setTimeout(() => keep(play(RANK_SOUNDS.to(c.tier), volume)), still ? BEAM_STILL_MS : soundMs(c.tier));
    return () => clearTimeout(timer);
  }, [started]);
  const close = () => {
    if (leaving) return;
    if (body.current && lift) body.current.style.translate = getComputedStyle(body.current).translate;
    setLeaving(true);
    play(RANK_SOUNDS.close, volume);
    if (song.current) fadeOut(song.current, still ? 400 : LEAVE_MS);
    song.current = null;
    setTimeout(() => closeCeremony(c.key), still ? 0 : LEAVE_MS);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      e.stopPropagation();
      close();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [leaving]);
  const lines = ceremonyLines(c);
  return (
    <div
      class="ef-rankup"
      role="dialog"
      aria-modal="true"
      aria-label={`${lines.caption}: ${lines.title}`}
      data-kind={c.kind}
      data-tier={c.tier.toLowerCase()}
      data-original={original ? (rolling ? 'on' : 'wait') : undefined}
      data-setup={open ? undefined : ''}
      data-leaving={leaving ? '' : undefined}
      style={original ? { '--ef-rk-t': `${original.hit + DATA_AFTER_MS}ms`, '--ef-rk-hit': `${original.hit}ms` } : { '--ef-rk-step': `${stepMs(c.tier)}ms` }}
    >
      <div class="ef-rankup-fx" aria-hidden="true" />
      {still ? null : <i class="ef-rankup-drift ef-rk-live" aria-hidden="true" style={{ '--ef-rk-dots': DRIFT }} />}
      <i class="ef-rankup-side" data-at="l" aria-hidden="true">
        <b class="ef-rk-live" />
      </i>
      <i class="ef-rankup-side" data-at="r" aria-hidden="true">
        <b class="ef-rk-live" />
      </i>
      <div ref={body} class="ef-rankup-body" style={lift ? { '--ef-rk-lift': `${lift}px` } : undefined}>
        {original ? (
          <Original key={original.file} original={original} tier={c.tier} go={open} started={started} onStart={() => setRolling(true)} onFail={() => setFailed(true)} />
        ) : (
          <Forge tier={c.tier} old={old} started={started} />
        )}
        <p class="ef-rankup-cap">{lines.caption}</p>
        <h2>{lines.title}</h2>
        <p class="ef-rankup-queue">{lines.detail}</p>
        {name ? (
          <p class="ef-rankup-name">
            <span>OPERATOR</span>
            <b>{name}</b>
          </p>
        ) : null}
        <button ref={button} type="button" class="rlc-button" data-variant="primary" onClick={close}>
          {t('confirm')}
        </button>
      </div>
      {still ? null : <i class="ef-rankup-hush ef-rk-live" aria-hidden="true" />}
      {still ? null : <i class="ef-rankup-impact ef-rk-live" data-of="flash" aria-hidden="true" />}
      {still ? null : <i class="ef-rankup-impact ef-rk-live" data-of="invert" aria-hidden="true" />}
      <div class="ef-rankup-bar" data-at="top">
        <span class="ef-rankup-tag" data-at="tl" aria-hidden="true">
          RANK CLEARANCE  //  {lines.detail.toUpperCase()}
        </span>
        <span class="ef-rankup-tag ef-rankup-sync" aria-hidden="true">
          SYNC RATE  //  <i class="ef-rk-live" />%
        </span>
        {c.preview ? (
          <span class="ef-rankup-tag" data-at="tr">
            <b>{t('stReadyPreview')}</b>
          </span>
        ) : null}
        <i class="ef-rk-live" aria-hidden="true" />
      </div>
      <div class="ef-rankup-bar" data-at="bottom" aria-hidden="true">
        <span class="ef-rankup-tag" data-at="bl">
          OPERATOR RECORD  //  UPDATED
        </span>
        <span class="ef-rankup-tag" data-at="br">
          TALOS-II  //  0118  //  ENDFIELD INDUSTRIES
        </span>
        <i class="ef-rk-live" />
      </div>
      {still ? null : <i class="ef-rankup-scan" aria-hidden="true" />}
      {still ? null : <i class="ef-rankup-seam" aria-hidden="true" />}
      {still ? null : (
        <p class="ef-rankup-lock" aria-hidden="true">
          <span>VERIFYING OPERATOR RECORD</span>
          <b>CLEARANCE GRANTED</b>
          <i />
        </p>
      )}
    </div>
  );
}

export function Ambient({ tier }: { tier: string }) {
  return (
    <>
      <i class="ef-rankup-rays" />
      <i class="ef-rankup-aura" />
      <i class="ef-rankup-ring" />
      <i class="ef-rankup-ring" data-of="arc" />
      <i class="ef-rankup-echo" />
      {PULLS.map((a, n) => (
        <i key={`pull${a}`} class="ef-rankup-pull" data-odd={n % 2 ? '' : undefined} style={{ '--ef-rk-a': `${a}deg` }} />
      ))}
      <i class="ef-rankup-mist" />
      {SMOKES.slice(0, smokeCount(tier)).map((a, n) => (
        <i key={`smoke${a}`} class="ef-rankup-smoke" style={{ '--ef-rk-a': `${a}deg`, '--ef-rk-d': 0.8 + (n % 3) * 0.2, '--ef-rk-w': `${n * 0.04}s` }} />
      ))}
      {WISPS.map((x, n) => (
        <i key={`wisp${n}`} class="ef-rankup-wisp" style={{ '--ef-rk-x': x, '--ef-rk-w': `${n * 1.6}s` }} />
      ))}
      {SWARMS.map((dots, n) => (
        <i key={`swarm${n}`} class="ef-rankup-swarm" data-odd={n % 2 ? '' : undefined} style={{ '--ef-rk-dots': dots }} />
      ))}
      {DUSTS.map((dots, n) => (
        <i key={`dust${n}`} class="ef-rankup-dust" data-odd={n % 2 ? '' : undefined} style={{ '--ef-rk-dots': dots }} />
      ))}
      {GLINTS.map((dots, n) => (
        <i key={`glint${n}`} class="ef-rankup-glint" data-odd={n % 2 ? '' : undefined} style={{ '--ef-rk-dots': dots }} />
      ))}
      {BURSTS.slice(0, burstCount(tier)).map((dots, n) => (
        <i key={`burst${n}`} class="ef-rankup-burst" data-n={n + 1} style={{ '--ef-rk-dots': dots }} />
      ))}
      <i class="ef-rankup-ash" style={{ '--ef-rk-dots': ashOf(tier) }} />
      <i class="ef-rankup-pillar" />
      <i class="ef-rankup-flare" />
      {APEX_TIERS.includes(tier) ? FLARES.map((a) => <i key={`flare${a}`} class="ef-rankup-flare" data-x="" style={{ '--ef-rk-a': `${a}deg` }} />) : null}
      <i class="ef-rankup-lines" />
      <i class="ef-rankup-wave" />
      <i class="ef-rankup-wave" />
      {CHIPS.map((a) => (
        <i key={a} class="ef-rankup-chip" style={{ '--ef-rk-a': `${a}deg` }} />
      ))}
      {trailsOf(tier).map((f, n) => (
        <i key={`trail${n}`} class="ef-rankup-trail" style={{ '--ef-rk-a': `${f.a}deg`, '--ef-rk-d': f.d, '--ef-rk-w': `${f.w}s` }} />
      ))}
      {flecksOf(tier).map((f, n) => (
        <i key={`fleck${n}`} class="ef-rankup-fleck" style={{ '--ef-rk-a': `${f.a}deg`, '--ef-rk-d': f.d, '--ef-rk-w': `${f.w}s` }} />
      ))}
      {MOTES.map((n) => (
        <i key={n} class="ef-rankup-mote" data-n={n} />
      ))}
    </>
  );
}

function Vfx({ of, src, at, until, started, loop }: { of: string; src: string; at: number; until?: number; started: boolean; loop?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<'idle' | 'on' | 'gone'>('idle');
  useEffect(() => {
    if (!started) return;
    const roll = setTimeout(() => {
      try {
        const p = video.current?.play() as Promise<void> | undefined;
        if (p && typeof p.catch === 'function') p.catch(() => setState('gone'));
        setState('on');
      } catch {
        setState('gone');
      }
    }, at);
    const stop = until ? setTimeout(() => setState('gone'), until) : undefined;
    return () => {
      clearTimeout(roll);
      clearTimeout(stop);
    };
  }, [started]);
  if (state === 'gone') return null;
  return <video ref={video} class="ef-rankup-vfx" data-of={of} data-on={state === 'on' ? '' : undefined} src={src} muted playsInline loop={loop} preload="auto" onError={() => setState('gone')} onEnded={() => setState('gone')} />;
}

export function Effects({ tier, hit, started, front }: { tier: string; hit: number; started: boolean; front?: boolean }) {
  if (prefs.value.motion !== 'full') return null;
  if (front) return <Vfx of="blast" src={VFX.blast} at={Math.max(0, hit - BLAST_LEAD_MS)} started={started} />;
  return (
    <>
      <Vfx of="ring" src={VFX.ring} at={0} until={hit + 600} started={started} loop />
      <Vfx of="flame" src={VFX.flame} at={hit} started={started} />
      {WING_TIERS.includes(tier) ? <Vfx of="wings" src={VFX.wings(tier)} at={hit + WINGS_AFTER_MS} started={started} loop /> : null}
    </>
  );
}

function Original({ original, tier, go, started, onStart, onFail }: { original: RankOriginal; tier: string; go: boolean; started: boolean; onStart: () => void; onFail: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const cue = useRef(go);
  const armed = useRef<(() => void) | null>(null);
  cue.current = go;
  useEffect(() => {
    if (!go) return;
    armed.current?.();
    armed.current = null;
  }, [go]);
  useEffect(() => {
    let dead = false;
    let animation: AnimationItem | null = null;
    const fail = () => {
      if (!dead) onFail();
    };
    void loadOriginal(original.file, original.flags).then((ready) => {
      const v = video.current;
      const box = layer.current;
      if (dead) return;
      if (!ready || !v || !box) return fail();
      try {
        const item = ready.lottie.loadAnimation({ container: box, renderer: 'svg', loop: false, autoplay: false, animationData: ready.data });
        animation = item;
        v.addEventListener(
          'playing',
          () => {
            if (dead) return;
            item.goToAndPlay(0, true);
            onStart();
          },
          { once: true },
        );
        const roll = () => {
          if (dead) return;
          v.muted = true;
          const p = v.play() as Promise<void> | undefined;
          if (p && typeof p.catch === 'function') p.catch(fail);
        };
        const arm = () => {
          if (cue.current) roll();
          else armed.current = roll;
        };
        const whenShown = () => (v.readyState >= 3 ? arm() : v.addEventListener('canplay', arm, { once: true }));
        if (item.isLoaded) whenShown();
        else item.addEventListener('DOMLoaded', whenShown);
      } catch {
        fail();
      }
    }, fail);
    return () => {
      dead = true;
      animation?.destroy();
    };
  }, []);
  return (
    <div class="ef-rankup-stage" aria-hidden="true">
      <Ambient tier={tier} />
      <Effects tier={tier} hit={original.hit} started={started} />
      <b class="ef-rankup-word">{tierLabel(tier, 'NA')}</b>
      <i class="ef-rankup-frame" />
      <div class="ef-rankup-orig" data-over={original.over ? '' : undefined}>
        <video ref={video} src={originalUrl(original.media, 'webm')} muted playsInline preload="auto" onError={onFail} />
        <div ref={layer} class="ef-rankup-lottie" />
      </div>
      <Effects tier={tier} hit={original.hit} started={started} front />
    </div>
  );
}

function Forge({ tier, old, started }: { tier: string; old: string | null; started: boolean }) {
  return (
    <div class="ef-rankup-stage" aria-hidden="true">
      <Ambient tier={tier} />
      <Effects tier={tier} hit={impactMs(tier)} started={started} />
      <span class="ef-rankup-ghost" data-of="old">
        {old ? tierLabel(old, 'NA') : t('unranked')}
      </span>
      <span class="ef-rankup-ghost" data-of="new">
        {tierLabel(tier, 'NA')}
      </span>
      <i class="ef-rankup-rail" />
      <i class="ef-rankup-frame" />
      <i class="ef-rankup-shock" />
      <i class="ef-rankup-shock" data-at="gem" />
      <i class="ef-rankup-streaks" />
      <i class="ef-rankup-pulse" />
      <i class="ef-rankup-pulse" />
      <i class="ef-rankup-bloom" />
      <i class="ef-rankup-sparks" />
      {old ? (
        <div class="ef-rankup-old" style={{ '--ef-rk-img': `url("${crestUrl(old)}")` }}>
          <img class="ef-rankup-deco" src={crestUrl(old)} alt="" draggable={false} />
          <div class="ef-rankup-lit" data-of="heat">
            <i />
          </div>
        </div>
      ) : null}
      <div class="ef-rankup-new" style={{ '--ef-rk-img': `url("${crestUrl(tier)}")` }}>
        <img class="ef-rankup-deco" src={crestUrl(tier)} alt="" draggable={false} />
        <div class="ef-rankup-lit" data-of="forge">
          <i />
        </div>
      </div>
      <div class="ef-rankup-heart" style={{ '--ef-rk-img': `url("${crestUrl(tier)}")` }}>
        {old ? <img class="ef-rankup-core" data-of="old" src={crestUrl(old)} alt="" draggable={false} /> : <span class="ef-rankup-core ef-rankup-blank" data-of="old">{t('unranked')}</span>}
        <div class="ef-rankup-plates">
          {PLATES.map((plate) => SIDES.map((side) => <i key={plate + side} data-plate={plate} data-side={side} />))}
        </div>
        <img class="ef-rankup-core" data-of="new" src={crestUrl(tier)} alt="" draggable={false} />
        <img class="ef-rankup-core" data-of="flash" src={crestUrl(tier)} alt="" draggable={false} />
        <i class="ef-rankup-halo" />
        <i class="ef-rankup-flame" />
      </div>
      <i class="ef-rankup-beam" />
      <svg class="ef-rankup-arcs" data-at="frame" viewBox="0 0 320 320">
        <path d="M40 150 L66 128 L52 110 L84 84" />
        <path d="M280 150 L254 128 L268 110 L236 84" />
      </svg>
      <svg class="ef-rankup-arcs" viewBox="0 0 320 320">
        <path d="M34 196 L60 158 L44 138 L76 98" />
        <path d="M288 204 L264 170 L280 142 L250 106" />
        <path d="M92 292 L118 264 L102 250 L124 232" />
      </svg>
      {EMBERS.map((n) => SIDES.map((side) => <i key={n + side} class="ef-rankup-ember" data-n={n} data-side={side} />))}
      <Effects tier={tier} hit={impactMs(tier)} started={started} front />
    </div>
  );
}

function Toast({ toast, audio }: { toast: RankToast; audio?: ClientAudio | null }) {
  const [leaving, setLeaving] = useState(false);
  const still = prefs.value.motion === 'off';
  const [broken, setBroken] = useState(false);
  const ms = toast.hold ? TOAST_HOLD_MS : TOAST_MS;
  const close = (clicked = false) => {
    if (leaving) return;
    setLeaving(true);
    setTimeout(() => closeToast(toast.key, clicked), still ? 0 : 260);
  };
  useEffect(() => {
    if (!toast.muted) play(RANK_SOUNDS.toast, sfxVolume(audio));
    const id = setTimeout(close, ms);
    return () => clearTimeout(id);
  }, []);
  const plain = !toast.tier;
  return (
    <button
      type="button"
      class="ef-ranktoast"
      aria-live="polite"
      data-tone={toast.muted && !plain ? 'down' : 'up'}
      data-of={plain ? 'notice' : undefined}
      data-leaving={leaving ? '' : undefined}
      style={{ '--ef-rk-toast': `${ms}ms` }}
      onClick={() => close(true)}
    >
      {plain ? (
        toast.icon && !broken ? (
          <img src={toast.icon} alt="" draggable={false} onError={() => setBroken(true)} />
        ) : (
          <i class="ef-ranktoast-glyph" aria-hidden="true" />
        )
      ) : (
        <img src={crestUrl(toast.tier)} alt="" draggable={false} />
      )}
      <span class="ef-ranktoast-text">
        <span class="ef-ranktoast-cap">{t(plain ? 'ceNotice' : 'rkUpdate')}</span>
        <strong>{toast.title}</strong>
        {toast.details ? <span class="ef-ranktoast-sub">{toast.details}</span> : null}
      </span>
      <i class="ef-ranktoast-timer" aria-hidden="true" />
    </button>
  );
}
