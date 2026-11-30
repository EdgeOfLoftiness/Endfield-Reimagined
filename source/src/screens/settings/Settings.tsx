import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { t, type TextKey } from '../../i18n';
import type { Lcu } from '../../lcu';
import { prefs, setPrefs, type Prefs, type ReadyStyle } from '../../shell/prefs';
import { READY_STYLES, readyCheckPreview } from '../../shell/overlays/ReadyCheck';
import { isLite, liteAuto, readPotato, writePotato } from '../../shell/perf';
import type { ThemeEngine } from '../../theme/engine';
import { background, BG_SCREENS, deleteMedia, MAX_MEDIA_BYTES, MEDIA, putMedia, setBackground, type BgScreen, type BgSource } from '../../theme/background';
import { copyText } from '../../shell/clipboard';
import { errorReport, lastError } from '../../shell/report';
import { extensions } from '../../extensions';
import { BuiltIns, Marketplace } from '../../plugins/Marketplace';
import { roseStatus, startRose, useRose } from '../../plugins/rose';
import { dodgeAvailable } from '../../plugins/dodge';
import { SpotifySettings } from '../../plugins/SpotifyWidget';
import { request } from '../../lcu/request';
import { getJson } from '../profile/data';
import { pct, Range, Row, Seg, Switch } from './controls';
import { ChatRows, GameFields, gamePeeks, KeysArea, searchNames, useGameData, type GameData } from './game';

type Area = 'look' | 'anim' | 'sound' | 'plug' | 'general' | 'notif' | 'chat' | 'game' | 'keys';

const ICONS: Record<Area, string> = {
  look: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M12 4a8 8 0 0 0 0 16z',
  anim: 'M4 12c4-8 12 8 16 0',
  sound: 'M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6',
  plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',
  general: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 3v3M12 18v3M3 12h3M18 12h3',
  notif: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20h4',
  chat: 'M4 5h16v11H9l-5 4z',
  game: 'M6 9h12a3 3 0 0 1 3 3v2a3 3 0 0 1-5 2l-1-1H9l-1 1a3 3 0 0 1-5-2v-2a3 3 0 0 1 3-3z',
  keys: 'M5 8h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM7 12h.01M11 12h.01M15 12h2',
};
const Icon = ({ area }: { area: Area }) => (
  <svg class="rlc-st-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={ICONS[area]} />
  </svg>
);

const AREAS: Array<[Area, TextKey, TextKey]> = [
  ['look', 'stAppearance', 'stPurLook'],
  ['anim', 'stAreaAnim', 'stPurAnim'],
  ['sound', 'stAreaSound', 'stPurSound'],
  ['plug', 'stAreaPlug', 'stPurPlug'],
  ['general', 'stGeneral', 'stPurGeneral'],
  ['notif', 'stAreaNotif', 'stPurNotif'],
  ['chat', 'stAreaChat', 'stPurChat'],
  ['game', 'stGame', 'stPurGame'],
  ['keys', 'stAreaKeys', 'stPurKeys'],
];

const OWN_ROWS: Partial<Record<Area, TextKey[]>> = {
  look: ['stBackground', 'stBgScreen', 'stBgSource', 'stBgRandom', 'stBgDim', 'stBgBlur'],
  anim: ['stMotion', 'stVideo', 'stReadyAnim', 'stReadyStyle', 'stLobbyAnim'],
  sound: ['stClicks', 'stClickVol'],
  plug: ['stRunesAuto', 'stRunesMatchup', 'stRunesLock', 'stAllSplashes', 'mkAutoAccept', 'mkAcceptDelay', 'mkOffline', 'roseName', 'spName', 'spStatus', 'mkTitle'],
  general: ['stOpenOnStart', 'perfLite', 'perfPotato', 'stShortcut', 'versionLabel', 'stReport'],
  chat: ['socialPinned'],
};

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const OPEN: Array<['last' | 'true' | 'false', TextKey]> = [
  ['last', 'stOpenLast'],
  ['true', 'stOpenOn'],
  ['false', 'stOpenOff'],
];
const READY_STYLE_NAME: Record<ReadyStyle, TextKey> = { iris: 'rcIris', curtain: 'rcCurtain', wave: 'rcWave', band: 'rcBand', card: 'rcCard', cinema: 'rcCinema' };
const MOTIONS: Array<[Prefs['motion'], TextKey]> = [
  ['full', 'stMotionFull'],
  ['reduced', 'stMotionReduced'],
  ['off', 'stMotionOff'],
];
const openKey = (v: Prefs['openOnStart']) => (v === null ? 'last' : v ? 'true' : 'false');

function peeks(area: Area, themes: ThemeEngine, data: GameData): string[] {
  const p = prefs.value;
  const b = background.value;
  switch (area) {
    case 'look': {
      const src = b.global.kind === 'splash' ? t('stBgSplash') : b.global.kind === 'file' ? t('stPeekCustomBg') : null;
      return [themes.forGame.lol.value.label, ...(src ? [src] : []), ...(b.dim > 0 ? [`${t('stBgDim')} ${pct(b.dim)}`] : [])];
    }
    case 'anim':
      return [t(MOTIONS.find(([m]) => m === p.motion)?.[1] ?? 'stMotionFull'), t(p.video ? 'stPeekVideoOn' : 'stPeekVideoOff')];
    case 'sound':
      return [p.clicks ? `${t('stPeekClicks')} ${pct(p.clickVolume)}` : t('stPeekNoClicks'), ...gamePeeks(data, 'sound')];
    case 'plug': {
      const on = [p.runesAuto && t('stPeekRunes'), p.runesAuto && p.runesMatchup && t('stPeekMatchup'), p.allSplashes && t('stPeekSplashes'), p.autoAccept && t('stPeekAccept'), p.appearOffline && t('stPeekOffline')].filter((x): x is string => !!x);
      return on.length ? on : [t('stPeekPlugOff')];
    }
    case 'general':
      return [t(OPEN.find(([o]) => o === openKey(p.openOnStart))![1]), ...(p.allModes ? [t('stPeekAllModes')] : [])];
    default:
      return gamePeeks(data, area);
  }
}

const markScrolled = (e: Event) => {
  const el = e.currentTarget as HTMLElement;
  if (el.scrollTop > 4) el.dataset.scrolled = '';
  else delete el.dataset.scrolled;
};

export function Settings({ lcu, themes, initialArea = null }: { lcu: Lcu; themes: ThemeEngine; initialArea?: string | null }) {
  const [area, setArea] = useState<string | null>(initialArea);
  const [focus, setFocus] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [data, setData] = useGameData();
  const detail = useRef<HTMLDivElement>(null);
  const extra = extensions().settingsTabs;
  useEffect(() => {
    if (!focus || !detail.current) return;
    for (const row of detail.current.querySelectorAll<HTMLElement>('[data-name]')) {
      const hit = row.dataset.name === focus;
      if (hit && row.dataset.hit !== 'true') row.scrollIntoView?.({ block: 'center' });
      row.dataset.hit = hit ? 'true' : 'false';
    }
  });
  const open = (a: string | null, f: string | null = null) => {
    setArea(a);
    setFocus(f);
  };

  if (area) {
    const own = AREAS.find(([a]) => a === area);
    const ext = extra.find((x) => x.id === area);
    return (
      <section class="rlc-settings rlc-st-panels" data-area={area} onScroll={markScrolled}>
        <header class="rlc-st-head">
          <button type="button" class="rlc-st-back" aria-label={t('back')} onClick={() => open(null)}>
            {`‹ ${t('stTitle')}`}
          </button>
          <h2>
            {own ? <Icon area={own[0]} /> : null}
            {own ? t(own[1]) : ext?.label()}
          </h2>
        </header>
        <div class="rlc-st-detail" ref={detail}>
          {area === 'look' ? <Appearance lcu={lcu} /> : null}
          {area === 'anim' ? <Animations /> : null}
          {area === 'sound' ? (
            <>
              <Sound />
              <GameFields data={data} setData={setData} area="sound" />
            </>
          ) : null}
          {area === 'plug' ? <Plugins /> : null}
          {area === 'general' ? <General lcu={lcu} themes={themes} /> : null}
          {area === 'chat' ? (
            <section class="rlc-st-card">
              <Row name={t('socialPinned')} desc={t('socialPinnedDesc')}>
                <Switch label={t('socialPinned')} checked={prefs.value.socialPinned} onChange={(socialPinned) => setPrefs({ socialPinned })} />
              </Row>
            </section>
          ) : null}
          {area === 'notif' || area === 'chat' ? (
            <>
              <ChatRows data={data} setData={setData} area={area} />
              <GameFields data={data} setData={setData} area={area} />
            </>
          ) : null}
          {area === 'game' ? <GameFields data={data} setData={setData} area="game" /> : null}
          {area === 'keys' ? <KeysArea data={data} setData={setData} /> : null}
          {ext ? <ext.render lcu={lcu} /> : null}
        </div>
      </section>
    );
  }

  const q = fold(query.trim());
  const names: Array<[Area, string]> = [...Object.entries(OWN_ROWS).flatMap(([a, keys]) => keys.map((k): [Area, string] => [a as Area, t(k)])), ...searchNames(data)];
  const hits = q ? names.filter(([, n]) => fold(n).includes(q)) : [];
  const shown = q ? AREAS.filter(([a, name, purpose]) => fold(t(name)).includes(q) || fold(t(purpose)).includes(q) || hits.some(([h]) => h === a)) : AREAS;
  return (
    <section class="rlc-settings rlc-st-panels" onScroll={markScrolled}>
      <header class="rlc-st-head">
        <h2>{t('stTitle')}</h2>
        <input class="rlc-input rlc-st-search" type="search" placeholder={t('stSearch')} aria-label={t('stSearch')} value={query} onInput={(e) => setQuery(e.currentTarget.value)} />
      </header>
      {hits.length ? (
        <div class="rlc-st-hits" role="group" aria-label={t('stFound')}>
          {hits.slice(0, 12).map(([a, n]) => (
            <button type="button" key={`${a}:${n}`} class="rlc-st-hit" onClick={() => open(a, n)}>
              <b>{n}</b>
              <span>{t(AREAS.find(([x]) => x === a)![1])}</span>
            </button>
          ))}
        </div>
      ) : null}
      {shown.length ? (
        <div class="rlc-st-grid">
          {shown.map(([a, name, purpose]) => (
            <button type="button" key={a} class="rlc-st-tile" data-area={a} onClick={() => open(a)}>
              <b class="rlc-st-tile-name">
                <Icon area={a} />
                {t(name)}
              </b>
              <span class="rlc-st-purpose">{t(purpose)}</span>
              <span class="rlc-st-peek">
                {peeks(a, themes, data).map((p) => (
                  <span key={p} class="rlc-st-tag">
                    {p}
                  </span>
                ))}
              </span>
            </button>
          ))}
        </div>
      ) : (
        <p class="rlc-muted">{t('stNothing')}</p>
      )}
      {extra.length ? (
        <nav class="rlc-tabs-text rlc-st-ext" aria-label={t('stExtensions')}>
          {extra.map((x) => (
            <button type="button" key={x.id} onClick={() => open(x.id)}>
              {x.label()}
            </button>
          ))}
        </nav>
      ) : null}
    </section>
  );
}

function Animations() {
  const p = prefs.value;
  return (
    <section class="rlc-st-card">
      <Row name={t('stMotion')} desc={t('stMotionDesc')}>
        <Seg label={t('stMotion')} value={p.motion} options={MOTIONS.map(([m, k]) => [m, t(k)])} onPick={(motion) => setPrefs({ motion })} />
      </Row>
      <Row name={t('stVideo')} desc={t('stVideoDesc')}>
        <Switch label={t('stVideo')} checked={p.video} onChange={(video) => setPrefs({ video })} />
      </Row>
      <Row name={t('stReadyAnim')} desc={t('stReadyAnimDesc')}>
        <Switch label={t('stReadyAnim')} checked={p.readyCheckAnim} onChange={(readyCheckAnim) => setPrefs({ readyCheckAnim })} />
      </Row>
      <Row name={t('stReadyStyle')} desc={t('stReadyStyleDesc')}>
        <select class="rlc-input" aria-label={t('stReadyStyle')} value={p.readyCheckStyle} onChange={(e) => setPrefs({ readyCheckStyle: e.currentTarget.value as ReadyStyle })}>
          {READY_STYLES.map((s) => (
            <option key={s} value={s}>
              {t(READY_STYLE_NAME[s])}
            </option>
          ))}
        </select>
        <button type="button" class="rlc-button" data-variant="pill" onClick={() => (readyCheckPreview.value = true)}>
          {t('stReadyPreview')}
        </button>
      </Row>
      <Row name={t('stLobbyAnim')} desc={t('stLobbyAnimDesc')}>
        <Switch label={t('stLobbyAnim')} checked={p.lobbyAnim} onChange={(lobbyAnim) => setPrefs({ lobbyAnim })} />
      </Row>
    </section>
  );
}

function Sound() {
  const p = prefs.value;
  return (
    <section class="rlc-st-card">
      <h3>{t('stInClient')}</h3>
      <Row name={t('stClicks')} desc={t('stClicksDesc')}>
        <Switch label={t('stClicks')} checked={p.clicks} onChange={(clicks) => setPrefs({ clicks })} />
      </Row>
      <Row name={t('stClickVol')}>
        <Range label={t('stClickVol')} value={p.clickVolume} min={0} max={1} step={0.05} text={pct(p.clickVolume)} onInput={(clickVolume) => setPrefs({ clickVolume })} />
      </Row>
      <Row name={t('socChatSound')} desc={t('socChatSoundDesc')}>
        <Switch label={t('socChatSound')} checked={p.chatSound} onChange={(chatSound) => setPrefs({ chatSound })} />
      </Row>
    </section>
  );
}

type BoolPref = 'runesAuto' | 'runesMatchup' | 'runesApplyOnLock' | 'allSplashes' | 'dodge';
const PLUGINS: Array<[BoolPref, TextKey, TextKey]> = [
  ['runesAuto', 'stRunesAuto', 'stRunesAutoDesc'],
  ['runesMatchup', 'stRunesMatchup', 'stRunesMatchupDesc'],
  ['runesApplyOnLock', 'stRunesLock', 'stRunesLockDesc'],
  ['allSplashes', 'stAllSplashes', 'stAllSplashesDesc'],
  ['dodge', 'stDodge', 'stDodgeDesc'],
];

function Plugins() {
  const p = prefs.value;
  return (
    <>
      <section class="rlc-st-card">
        {PLUGINS.map(([key, name, desc]) => (
          <Row key={key} name={t(name)} desc={key === 'dodge' && !dodgeAvailable() ? `${t(desc)} ${t('stDodgeMissing')}` : t(desc)}>
            <Switch label={t(name)} checked={p[key]} onChange={(on) => setPrefs({ [key]: on })} />
          </Row>
        ))}
        <BuiltIns />
        <RoseRow />
        <SpotifySettings />
      </section>
      <Marketplace />
    </>
  );
}

const ROSE_URL = 'https://github.com/Alban1911/Rose';

function RoseRow() {
  useRose(true);
  const on = prefs.value.rose;
  const status = roseStatus.value;
  const state = status === 'connected' ? t('roseConnected') : status === 'searching' || status === 'off' ? t('roseSearching') : t('roseAbsent');
  return (
    <Row name={t('roseName')} desc={t('roseDesc')}>
      <span class="rlc-st-rose" data-status={status}>
        <span role="status">{state}</span>
        <button type="button" class="rlc-mk-link" onClick={() => void request('POST', '/riotclient/open-url-in-browser', ROSE_URL).catch(() => {})}>
          {t('roseLink')}
        </button>
      </span>
      <input
        type="checkbox"
        role="switch"
        class="rlc-st-switch"
        aria-label={t('roseName')}
        checked={on}
        disabled={!on && status !== 'connected'}
        onChange={(e) => {
          const rose = e.currentTarget.checked;
          setPrefs({ rose });
          if (rose) startRose();
        }}
      />
    </Row>
  );
}

function Appearance({ lcu }: { lcu: Lcu }) {
  return (
    <div class="rlc-st-appearance">
      <section class="rlc-st-card">
        <Row name={t('homeBareSetting')} desc={t('homeBareDesc')}>
          <Switch label={t('homeBareSetting')} checked={prefs.value.homeBare} onChange={(homeBare) => setPrefs({ homeBare })} />
        </Row>
        <Row name={t('riftMapSetting')} desc={t('riftMapDesc')}>
          <Switch label={t('riftMapSetting')} checked={prefs.value.riftMap} onChange={(riftMap) => setPrefs({ riftMap })} />
        </Row>
      </section>
      <BackgroundSection lcu={lcu} />
    </div>
  );
}

const SCREEN_LABEL: Record<BgScreen, TextKey> = { home: 'home', lobby: 'lobby', profile: 'navProfile', collection: 'navCollection', postgame: 'railPostGame' };

export const DIM_MAX = 0.85;

function BackgroundSection({ lcu }: { lcu: Lcu }) {
  const b = background.value;
  const [screen, setScreen] = useState<BgScreen | 'global'>('global');
  const [picking, setPicking] = useState(false);
  const current = screen === 'global' ? b.global : (b.screens[screen] ?? { kind: 'none' });
  const setSource = (src: BgSource) => setBackground(screen === 'global' ? { ...b, global: src } : { ...b, scope: 'screens', screens: { ...b.screens, [screen]: src } });
  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!MEDIA.test(file.type)) return void window.Toast?.error(t('stFileType'));
    if (file.size > MAX_MEDIA_BYTES) return void window.Toast?.error(t('stFileTooBig'));
    const key = `bg-${Date.now()}`;
    const saved = await putMedia(key, file);
    if (!saved) return void window.Toast?.error(t('stFileFailed'));
    if (saved === 'session') window.Toast?.error(t('stFileSession'));
    const previous = current.kind === 'file' ? current.key : null;
    setSource({ kind: 'file', key, mime: file.type });
    const latest = background.value;
    const inUse = [latest.global, ...Object.values(latest.screens)].some((s) => s?.kind === 'file' && s.key === previous);
    if (previous && !inUse) void deleteMedia(previous);
  };
  const slider = (label: TextKey, desc: TextKey, key: 'dim' | 'blur', max: number, step: number, text: (v: number) => string) => {
    const value = Math.min(max, b[key]);
    return (
      <Row name={t(label)} desc={t(desc)}>
        <Range label={t(label)} dataKey={key} value={value} min={0} max={max} step={step} text={text(value)} onInput={(v) => setBackground({ ...b, [key]: Math.min(max, Math.max(0, v)) })} />
      </Row>
    );
  };
  return (
    <section class="rlc-st-bg rlc-st-card" data-name={t('stBackground')}>
      <h3>{t('stBackground')}</h3>
      <Row name={t('stBgScreen')} desc={t('stBgScreenDesc')}>
        <div class="rlc-chip-row">
          {(['global', ...BG_SCREENS] as const).map((s) => (
            <button type="button" key={s} class="rlc-queue-chip" aria-pressed={screen === s} onClick={() => setScreen(s)}>
              {s === 'global' ? t('stBgAll') : t(SCREEN_LABEL[s])}
            </button>
          ))}
        </div>
      </Row>
      <Row name={t('stBgSource')} desc={t('stBgSourceDesc')}>
        <div class="rlc-chip-row">
          <button type="button" class="rlc-queue-chip" aria-pressed={current.kind === 'none'} onClick={() => setSource({ kind: 'none' })}>
            {t('stBgNone')}
          </button>
          <button type="button" class="rlc-queue-chip" aria-pressed={current.kind === 'splash'} onClick={() => setPicking(!picking)}>
            {t('stBgSplash')}
          </button>
          <label class="rlc-queue-chip" aria-pressed={current.kind === 'file'}>
            {t('stBgFile')}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,video/webm,video/mp4" hidden onChange={(e) => void onFile(e.currentTarget.files?.[0])} />
          </label>
        </div>
      </Row>
      {picking ? <SplashPicker lcu={lcu} onPick={(skinId) => (setSource({ kind: 'splash', skinId }), setPicking(false))} /> : null}
      {screen === 'global' ? (
        <Row name={t('stBgRandom')} desc={t('stBgRandomDesc')}>
          <Switch label={t('stBgRandom')} checked={b.random} onChange={(random) => setBackground({ ...b, random })} />
        </Row>
      ) : null}
      {slider('stBgDim', 'stBgDimDesc', 'dim', DIM_MAX, 0.05, pct)}
      {slider('stBgBlur', 'stBgBlurDesc', 'blur', 20, 1, (v) => `${v}px`)}
    </section>
  );
}

function SplashPicker({ lcu, onPick }: { lcu: Lcu; onPick: (skinId: number) => void }) {
  const [champions, setChampions] = useState<Array<{ id: number; name: string }>>([]);
  const [query, setQuery] = useState('');
  const [champion, setChampion] = useState<number | null>(null);
  const [skins, setSkins] = useState<Array<{ id: number; name: string; tilePath?: string }>>([]);
  useEffect(() => {
    void lcu.game.champions().then((m) => setChampions([...m.values()].sort((a, b) => a.name.localeCompare(b.name))));
  }, [lcu]);
  useEffect(() => {
    setSkins([]);
    if (!champion) return;
    let live = true;
    void getJson<{ skins?: Array<{ id: number; name: string; tilePath?: string }> }>(`/lol-game-data/assets/v1/champions/${champion}.json`).then((c) => live && setSkins(c?.skins ?? []));
    return () => void (live = false);
  }, [champion]);
  const q = query.trim().toLowerCase();
  return (
    <div class="rlc-st-picker">
      <input class="rlc-input" placeholder={t('searchChampion')} aria-label={t('searchChampion')} value={query} onInput={(e) => setQuery(e.currentTarget.value)} />
      <div class="rlc-chip-row">
        {champions
          .filter((c) => q && c.name.toLowerCase().includes(q))
          .slice(0, 12)
          .map((c) => (
            <button type="button" key={c.id} class="rlc-queue-chip" aria-pressed={champion === c.id} onClick={() => setChampion(c.id)}>
              {c.name}
            </button>
          ))}
      </div>
      <div class="rlc-cn-strip">
        {skins.map((s) => (
          <button type="button" key={s.id} class="rlc-cn-card" aria-label={s.name} title={s.name} data-owned="true" style={s.tilePath ? { backgroundImage: `url("${s.tilePath}")` } : undefined} onClick={() => onPick(s.id)}>
            <span>{s.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const LITE: Array<[Prefs['lite'], TextKey]> = [
  ['auto', 'perfLiteAuto'],
  ['on', 'perfLiteOn'],
  ['off', 'perfLiteOff'],
];

function PotatoRow() {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    void readPotato().then((v) => live && setOn(v));
    return () => void (live = false);
  }, []);
  if (on === null) return null;
  return (
    <Row name={t('perfPotato')} desc={t('perfPotatoDesc')}>
      <Switch label={t('perfPotato')} checked={on} onChange={(v, el) => void writePotato(v).then(() => setOn(v), () => (el.checked = on))} />
    </Row>
  );
}

function General({ lcu, themes }: { lcu: Lcu; themes: ThemeEngine }) {
  const p = prefs.value;
  const report = () => errorReport({ phase: lcu.gameflowPhase.value.data ?? null, theme: themes.forGame.lol.value.name });
  return (
    <section class="rlc-st-card rlc-st-general">
      <Row name={t('stOpenOnStart')} desc={t('stOpenOnStartDesc')}>
        <Seg label={t('stOpenOnStart')} value={openKey(p.openOnStart)} options={OPEN.map(([o, k]) => [o, t(k)])} onPick={(v) => setPrefs({ openOnStart: v === 'last' ? null : v === 'true' })} />
      </Row>
      <Row name={t('stAllModes')} desc={t('stAllModesDesc')}>
        <Switch label={t('stAllModes')} checked={p.allModes} onChange={(allModes) => setPrefs({ allModes })} />
      </Row>
      <Row name={t('stFullscreen')} desc={t('stFullscreenDesc')}>
        <Switch label={t('stFullscreen')} checked={p.fullscreen} onChange={(fullscreen) => setPrefs({ fullscreen })} />
      </Row>
      <Row name={t('perfLite')} desc={t(p.lite === 'auto' ? (isLite('auto', liteAuto.value) ? 'perfLiteDescAutoOn' : 'perfLiteDescAutoOff') : 'perfLiteDesc')}>
        <Seg label={t('perfLite')} value={p.lite} options={LITE.map(([v, k]) => [v, t(k)])} onPick={(lite) => setPrefs({ lite })} />
      </Row>
      <PotatoRow />
      <Row name={t('stShortcut')} desc={t('stShortcutDesc')}>
        <span class="rlc-st-key">Ctrl + Shift + F12</span>
      </Row>
      <Row name={t('versionLabel')} desc={t('versionDesc')}>
        <span class="rlc-muted">{`Endfield Reimagined · ReimaginedLC ${__RLC_VERSION__}`}</span>
      </Row>
      <Row name={t('stReport')} desc={t(lastError() ? 'stReportDescErr' : 'stReportDesc')}>
        <button type="button" class="rlc-button" data-report="copy" onClick={() => void copyText(report(), t('stAiCopied'))}>
          {t('stReportCopy')}
        </button>
      </Row>
    </section>
  );
}
