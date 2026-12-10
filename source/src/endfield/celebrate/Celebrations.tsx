import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { tierLabel } from '../../screens/profile/data';
import { celebrations, closeCelebration, HONOR_MAX, MASTERY_PLATE, type Celebration, type CelebrationData } from '../../shell/celebrations';
import { prefs } from '../../shell/prefs';
import { rankCeremonies } from '../../shell/rankNotices';
import { homeMusicVolume, sfxVolume, type ClientAudio } from '../../shell/sound';
import { fadeOut } from '../readyCheckMusic';
import { Ambient, DATA_AFTER_MS, DRIFT, Effects, LEAVE_MS, ORIGINAL_WAIT_MS, play, RANK_SOUNDS, RankNotices, SETUP_MS, STAGE_CENTER } from '../rank/RankNotices';

const STATIC = '/fe/lol-static-assets';
const HONOR_VIDEO = `${STATIC}/videos/honor/celebration`;
const HONOR_IMAGE = `${STATIC}/images/honor/celebration`;
const HONOR_SOUND = `${STATIC}/sounds/honor`;

export const STILL_HIT_MS = 2400;
export const MASTERY_HIT_MS: Record<number, number> = { 1: 3200, 2: 2800, 3: 2400, 4: 3700, 5: 2800, 6: 4600, 7: 6000, 8: 8200, 9: 7400, 10: 4200 };
export const MASTERY_DATA_MS: Record<number, number> = { 1: 5400, 2: 4800, 3: 4000, 4: 6000, 5: 5200, 6: 6400, 7: 6800, 8: 9000, 9: 9800, 10: 4700 };
export const MASTERY_PLATE_MS: Record<number, number> = { 9: 9400, 10: 3200 };
export const HONOR_HIT_MS: Record<number, number> = { 1: 700, 2: 1900, 3: 1200, 4: 1200, 5: 1600 };
export const UNLOCK_HIT_MS = 1700;
export const CHECKPOINT_HIT_MS = 1300;

export interface Tone {
  tint: string;
  hue: number;
  sat: number;
  fire?: number;
}

const GOLD: Tone = { tint: '#d9ae79', hue: 32, sat: 0.7 };
export const MASTERY_TONES: Record<number, Tone> = {
  6: { tint: '#4fd67a', hue: 135, sat: 1 },
  7: { tint: '#45c3f2', hue: 195, sat: 1 },
  8: { tint: '#dc62ec', hue: 295, sat: 1 },
  9: { tint: '#f7c84d', hue: 42, sat: 1, fire: 22 },
  10: { tint: '#f08af7', hue: 300, sat: 1, fire: 40 },
};
export const HONOR_TONES: Record<number, Tone> = {
  0: { tint: '#c4b767', hue: 48, sat: 0.45 },
  1: { tint: '#c4b767', hue: 48, sat: 0.55 },
  2: { tint: '#d2b45c', hue: 44, sat: 0.7 },
  3: { tint: '#52bce2', hue: 195, sat: 1 },
  4: { tint: '#b467ea', hue: 275, sat: 1 },
  5: { tint: '#f58434', hue: 22, sat: 1, fire: 12 },
};

export interface Showpiece {
  of: 'mastery' | 'honor' | 'checkpoint' | 'crystal';
  video: string | null;
  loop: string | null;
  under: string | null;
  image: string;
  sound: string | null;
  music: string | null;
  hit: number;
  data: number;
  grade: string;
  tone: Tone | null;
  tier: string | null;
  scale: number;
}

const clamp = (n: number, low: number, high: number): number => Math.min(high, Math.max(low, n));

export function showpieceOf(c: CelebrationData): Showpiece {
  if (c.kind === 'mastery') {
    const level = Math.max(2, c.level);
    const from = clamp(level - 1, 1, MASTERY_PLATE);
    const hit = MASTERY_HIT_MS[from] ?? STILL_HIT_MS;
    return {
      of: 'mastery',
      video: `${STATIC}/videos/champion-mastery/cm-celebration-level-${from}.webm`,
      loop: null,
      under: null,
      image: `/fe/lol-shared-components/mastery-${Math.min(level, MASTERY_PLATE)}.png`,
      sound: `${STATIC}/sounds/champion-mastery/sfx-championmastery-levelup-${from}.ogg`,
      music: null,
      hit,
      data: Math.max(hit + DATA_AFTER_MS, MASTERY_DATA_MS[from] ?? 0),
      grade: level >= MASTERY_PLATE ? 'MASTER' : level >= 5 ? 'GOLD' : 'SILVER',
      tone: MASTERY_TONES[Math.min(level, MASTERY_PLATE)] ?? GOLD,
      tier: null,
      scale: 1,
    };
  }
  if (c.kind === 'challenge') {
    const rank = c.rank.toLowerCase();
    return {
      of: 'crystal',
      video: null,
      loop: null,
      under: null,
      image: `${STATIC}/images/challenges-shared/crystal_${rank}.png`,
      sound: RANK_SOUNDS.to(c.rank),
      music: null,
      hit: STILL_HIT_MS,
      data: STILL_HIT_MS + DATA_AFTER_MS,
      grade: c.rank,
      tone: null,
      tier: rank,
      scale: 1,
    };
  }
  const level = clamp(c.level, 0, HONOR_MAX);
  const ambience = level >= 2 ? `${HONOR_SOUND}/music-honor-level-${Math.min(level, 4)}-ambience-loop.ogg` : null;
  const base = { under: null as string | null, music: ambience, grade: level >= HONOR_MAX ? 'MASTER' : level >= 3 ? 'GOLD' : 'SILVER', tone: HONOR_TONES[level] ?? GOLD, tier: null, scale: level <= 1 ? 1.35 : 1 };
  const emblem = `${HONOR_IMAGE}/${level}_Levelup_Low_Spec_Shadowless.png`;
  const idle = level >= 1 ? `${HONOR_VIDEO}/${level}_Levelup_Loop.webm` : null;
  if (c.action === 'checkpoint') {
    if (level >= 2 && level <= 4 && c.checkpoint >= 1) {
      const name = `${level}-${clamp(c.checkpoint, 1, 3)}_Checkpoint`;
      return { ...base, under: idle, of: 'checkpoint', video: `${HONOR_VIDEO}/${name}_Intro.webm`, loop: `${HONOR_VIDEO}/${name}_Loop.webm`, image: `${HONOR_IMAGE}/${name}_Low_Spec.png`, sound: `${HONOR_SOUND}/sfx-honor-level-${level}-checkpoint.ogg`, hit: CHECKPOINT_HIT_MS, data: CHECKPOINT_HIT_MS + DATA_AFTER_MS };
    }
    return { ...base, of: 'honor', video: null, loop: idle, image: emblem, sound: `${HONOR_SOUND}/sfx-honor-level-up-unlock.ogg`, hit: UNLOCK_HIT_MS, data: UNLOCK_HIT_MS + DATA_AFTER_MS };
  }
  if (c.action === 'unlock' || level < 1) {
    return { ...base, of: 'honor', video: `${HONOR_VIDEO}/${Math.min(level, 1)}_Unlock.webm`, loop: level >= 1 ? idle : null, image: emblem, sound: `${HONOR_SOUND}/sfx-honor-level-up-unlock.ogg`, hit: UNLOCK_HIT_MS, data: UNLOCK_HIT_MS + DATA_AFTER_MS };
  }
  const hit = HONOR_HIT_MS[level] ?? UNLOCK_HIT_MS;
  return { ...base, of: 'honor', video: `${HONOR_VIDEO}/${level}_Levelup_Intro.webm`, loop: idle, image: emblem, sound: `${HONOR_SOUND}/sfx-honor-level-up-${level}.ogg`, hit, data: hit + DATA_AFTER_MS };
}

export interface Champion {
  name: string;
  title: string;
  splash: string | null;
}

export function championOf(payload: unknown): Champion | null {
  const c = payload as { name?: unknown; title?: unknown; skins?: { splashPath?: unknown; uncenteredSplashPath?: unknown }[] } | null;
  if (typeof c?.name !== 'string' || !c.name.trim()) return null;
  const skin = Array.isArray(c.skins) ? c.skins[0] : undefined;
  const splash = [skin?.uncenteredSplashPath, skin?.splashPath].find((p): p is string => typeof p === 'string' && p !== '') ?? null;
  return { name: c.name.trim(), title: typeof c.title === 'string' ? c.title.trim() : '', splash };
}

export interface Wording {
  caption: string;
  title: string;
  detail: string;
  word: string;
  tag: string;
  lock: string;
  filled: number;
  slots: number;
}

export function wordingOf(c: CelebrationData & { title: string; detail: string }, champion: Champion | null): Wording {
  if (c.kind === 'mastery') {
    const who = champion ? (champion.title ? `${champion.name}  ·  ${champion.title}` : champion.name) : c.detail;
    return {
      caption: t('ceMastery'),
      title: t('ceMasteryTitle').replace('{level}', String(c.level)),
      detail: who,
      word: champion?.name ?? t('ceMasteryWord'),
      tag: `MASTERY RECORD  //  ${(champion?.name ?? 'CHAMPION').toUpperCase()}`,
      lock: 'MASTERY CONFIRMED',
      filled: Math.min(c.level, MASTERY_PLATE),
      slots: MASTERY_PLATE,
    };
  }
  if (c.kind === 'challenge') {
    const rank = tierLabel(c.rank, 'NA');
    return { caption: t('ceChallenge'), title: rank, detail: c.title || t('ceChallengeDetail'), word: rank, tag: 'CHALLENGE INDEX  //  CRYSTAL', lock: 'PROGRESS LOGGED', filled: 0, slots: 0 };
  }
  const checkpoint = c.action === 'checkpoint';
  const unlock = c.action === 'unlock';
  const step = checkpoint && c.level < HONOR_MAX ? t('ceCheckpointOf').replace('{n}', String(c.checkpoint)) : '';
  const level = t('ceHonorTitle').replace('{level}', String(c.level));
  const caption = unlock ? level : t(checkpoint ? 'ceHonorCheckpoint' : 'ceHonorUp');
  const title = unlock ? t('ceHonorUnlock') : level;
  const said = [caption, title, t('ceHonorUp')].map((line) => line.toLowerCase());
  return {
    caption,
    title,
    detail: [c.detail, step, c.title].find((line) => line && !said.includes(line.toLowerCase())) ?? '',
    word: t('ceHonorWord'),
    tag: `CONDUCT RECORD  //  HONOR ${c.level}`,
    lock: 'CONDUCT COMMENDED',
    filled: checkpoint && c.level < HONOR_MAX ? c.checkpoint : c.level,
    slots: checkpoint && c.level < HONOR_MAX ? 3 : HONOR_MAX,
  };
}

export function Notices({ audio, name }: { audio?: ClientAudio | null; name?: string }) {
  const celebration = celebrations.value[0];
  if (rankCeremonies.value[0] || !celebration) return <RankNotices audio={audio} name={name} />;
  return <Celebrate key={celebration.key} celebration={celebration} audio={audio} name={name} />;
}

function useChampion(id: number | null): Champion | null {
  const [champion, setChampion] = useState<Champion | null>(null);
  useEffect(() => {
    if (id === null) return;
    let live = true;
    fetch(`/lol-game-data/assets/v1/champions/${id}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: unknown) => live && setChampion(championOf(data)))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [id]);
  return champion;
}

export function Celebrate({ celebration: c, audio, name }: { celebration: Celebration; audio?: ClientAudio | null; name?: string }) {
  const [leaving, setLeaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [rolling, setRolling] = useState(false);
  const still = prefs.value.motion === 'off';
  const [open, setOpen] = useState(still);
  const [lift, setLift] = useState(0);
  const volume = sfxVolume(audio);
  const live = useRef<HTMLAudioElement[]>([]);
  const song = useRef<HTMLAudioElement | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const piece = showpieceOf(c);
  const champion = useChampion(c.kind === 'mastery' ? c.championId : null);
  const media = still || failed ? null : (piece.video ?? piece.loop);
  const started = open && (!media || rolling);
  const hit = media ? piece.hit : STILL_HIT_MS;
  const data = media ? piece.data : STILL_HIT_MS + DATA_AFTER_MS;
  const keep = (a: HTMLAudioElement | null) => a && live.current.push(a);
  useEffect(() => {
    keep(play(RANK_SOUNDS.open, volume));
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
  }, [champion]);
  useEffect(() => {
    if (open) return;
    const timer = setTimeout(() => setOpen(true), SETUP_MS);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!open || !media || rolling) return;
    const timer = setTimeout(() => setFailed(true), ORIGINAL_WAIT_MS);
    return () => clearTimeout(timer);
  }, [open, !!media, rolling]);
  useEffect(() => {
    if (!started) return;
    const early = piece.of === 'crystal' ? null : piece.sound;
    if (early) keep(play(early, volume));
    const timer = setTimeout(
      () => {
        if (!early && piece.sound) keep(play(piece.sound, volume));
        if (!piece.music || song.current) return;
        const music = play(piece.music, homeMusicVolume(audio) * 0.8);
        if (music) music.loop = true;
        song.current = music;
      },
      still ? 300 : hit,
    );
    return () => clearTimeout(timer);
  }, [started]);
  const close = () => {
    if (leaving) return;
    if (body.current && lift) body.current.style.translate = getComputedStyle(body.current).translate;
    setLeaving(true);
    play(RANK_SOUNDS.close, volume);
    if (song.current) fadeOut(song.current, still ? 400 : LEAVE_MS);
    song.current = null;
    setTimeout(() => closeCelebration(c.key), still ? 0 : LEAVE_MS);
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
  const lines = wordingOf(c, champion);
  const tone = piece.tone;
  const style: Record<string, string> = { '--ef-rk-t': `${data}ms`, '--ef-rk-hit': `${hit}ms` };
  if (tone) {
    style['--ef-rk-tint'] = tone.tint;
    style['--ef-rk-hue'] = `${tone.hue}deg`;
    style['--ef-rk-fire'] = `${tone.fire ?? tone.hue}deg`;
    style['--ef-rk-sat'] = String(tone.sat);
  }
  return (
    <div
      class="ef-rankup ef-cele"
      role="dialog"
      aria-modal="true"
      aria-label={`${lines.caption}: ${lines.title}`}
      data-kind={c.kind}
      data-of={piece.of}
      data-tier={piece.tier ?? undefined}
      data-original={media ? (rolling ? 'on' : 'wait') : undefined}
      data-setup={open ? undefined : ''}
      data-leaving={leaving ? '' : undefined}
      style={style}
    >
      <div class="ef-rankup-fx" aria-hidden="true" />
      {champion?.splash ? <i class="ef-cele-splash ef-rk-live" aria-hidden="true" style={{ '--ef-ce-img': `url("${champion.splash}")` }} /> : null}
      {still ? null : <i class="ef-rankup-drift ef-rk-live" aria-hidden="true" style={{ '--ef-rk-dots': DRIFT }} />}
      <i class="ef-rankup-side" data-at="l" aria-hidden="true">
        <b class="ef-rk-live" />
      </i>
      <i class="ef-rankup-side" data-at="r" aria-hidden="true">
        <b class="ef-rk-live" />
      </i>
      <div ref={body} class="ef-rankup-body" style={lift ? { '--ef-rk-lift': `${lift}px` } : undefined}>
        <Stage key={media ?? 'still'} piece={piece} media={media} word={lines.word} level={c.kind === 'mastery' ? c.level : 0} go={open} started={started} onStart={() => setRolling(true)} onFail={() => setFailed(true)} />
        <p class="ef-rankup-cap">{lines.caption}</p>
        <h2>{lines.title}</h2>
        {lines.slots ? (
          <p class="ef-cele-pips" role="img" aria-label={`${lines.filled} / ${lines.slots}`}>
            {Array.from({ length: lines.slots }, (_, n) => (
              <i key={n} data-on={n < lines.filled ? '' : undefined} style={{ '--ef-ce-n': n }} />
            ))}
          </p>
        ) : null}
        {lines.detail ? <p class="ef-rankup-queue ef-cele-detail">{lines.detail}</p> : null}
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
          {lines.tag}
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
          <b>{lines.lock}</b>
          <i />
        </p>
      )}
    </div>
  );
}

interface StageProps {
  piece: Showpiece;
  media: string | null;
  word: string;
  level: number;
  go: boolean;
  started: boolean;
  onStart: () => void;
  onFail: () => void;
}

function Stage({ piece, media, word, level, go, started, onStart, onFail }: StageProps) {
  const first = useRef<HTMLVideoElement>(null);
  const next = useRef<HTMLVideoElement>(null);
  const under = useRef<HTMLVideoElement>(null);
  const fit = piece.of === 'mastery' ? 'crest' : piece.of === 'checkpoint' ? 'checkpoint' : 'emblem';
  const [looping, setLooping] = useState(false);
  const [imageBroken, setImageBroken] = useState(false);
  const chained = !!media && !!piece.video && !!piece.loop;
  useEffect(() => {
    const v = first.current;
    if (!media || !v || !go) return;
    let dead = false;
    const fail = () => {
      if (!dead) onFail();
    };
    const roll = () => {
      if (dead) return;
      v.muted = true;
      try {
        const p = v.play() as Promise<void> | undefined;
        if (p && typeof p.catch === 'function') p.catch(fail);
      } catch {
        fail();
      }
    };
    const playing = () => {
      if (dead) return;
      const base = under.current;
      if (base) {
        try {
          base.muted = true;
          const p = base.play() as Promise<void> | undefined;
          if (p && typeof p.catch === 'function') p.catch(() => {});
        } catch {
          base.removeAttribute('src');
        }
      }
      onStart();
    };
    v.addEventListener('playing', playing, { once: true });
    if (v.readyState >= 3) roll();
    else v.addEventListener('canplay', roll, { once: true });
    return () => {
      dead = true;
      v.removeEventListener('playing', playing);
      v.removeEventListener('canplay', roll);
    };
  }, [go, media]);
  const handOver = () => {
    const v = next.current;
    if (!chained || !v) return;
    try {
      v.muted = true;
      const p = v.play() as Promise<void> | undefined;
      if (p && typeof p.catch === 'function') p.catch(() => {});
      setLooping(true);
    } catch {
      setLooping(false);
    }
  };
  const plate = piece.of === 'mastery' && level >= MASTERY_PLATE;
  return (
    <div class="ef-rankup-stage" aria-hidden="true">
      <Ambient tier={piece.grade} />
      <Effects tier="IRON" hit={media ? piece.hit : STILL_HIT_MS} started={started} />
      <b class="ef-rankup-word">{word}</b>
      <i class="ef-rankup-frame" />
      {media ? (
        <div class="ef-cele-media" data-of={piece.of} data-looping={looping ? '' : undefined} data-reveal={piece.video ? undefined : ''} style={{ '--ef-ce-scale': String(piece.scale) }}>
          {piece.under ? <video ref={under} data-part="under" data-fit="emblem" src={piece.under} muted playsInline preload="auto" loop /> : null}
          <video ref={first} data-part="intro" data-fit={fit} src={media} muted playsInline preload="auto" loop={!chained && !piece.video} onError={onFail} onEnded={handOver} />
          {chained ? <video ref={next} data-part="loop" data-fit={fit} src={piece.loop ?? undefined} muted playsInline preload="auto" loop /> : null}
          {plate ? (
            <>
              {level - 1 >= MASTERY_PLATE ? <b class="ef-cele-plate" data-at="before">{level - 1}</b> : null}
              <b class="ef-cele-plate" data-at="after" style={{ '--ef-ce-plate': `${MASTERY_PLATE_MS[Math.min(level - 1, MASTERY_PLATE)] ?? 6250}ms` }}>
                {level}
              </b>
            </>
          ) : null}
        </div>
      ) : imageBroken ? null : (
        <div class="ef-cele-emblem" data-of={piece.of}>
          <img src={piece.image} alt="" draggable={false} onError={() => setImageBroken(true)} />
        </div>
      )}
      <Effects tier="IRON" hit={media ? piece.hit : STILL_HIT_MS} started={started} front />
    </div>
  );
}
