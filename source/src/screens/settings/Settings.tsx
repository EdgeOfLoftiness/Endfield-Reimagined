import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { t, type TextKey } from '../../i18n';
import type { Lcu } from '../../lcu';
import { prefs, setPrefs, type Prefs, type ReadyStyle } from '../../shell/prefs';
import { READY_STYLES, readyCheckPreview } from '../../shell/overlays/ReadyCheck';
import { CaseOpening, previewPlay } from '../../endfield/loot/CaseOpening';
import { HEXTECH_ODDS, SKIN_ODDS, loadCaseContents, sampleContents } from '../../endfield/loot/contents';
import { previewCelebration } from '../../shell/celebrations';
import { previewRankNotice } from '../../shell/rankNotices';
import { queueText } from '../../endfield/rank/RankNotices';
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
import { getJson, tierLabel } from '../profile/data';
import { musicMuted, muteMusic, saveClientAudio, sfxVolume, type AudioDoc, type ClientAudio as ClientAudioSettings } from '../../shell/sound';
import { Card, fold, pct, Range, Row, SearchContext, Seg, Switch, VolumeRow } from './controls';
import { ChatRows, GameFields, KeysArea, useGameData, type GameArea, type GameData } from './game';
import { AboutRows, BlockListArea, ChampionVoiceRows, ClientGeneralRows, MoreUnreadsRow, NotificationRows, PrivacyArea, ReplaysArea, VoiceArea } from './client';

type ClientArea = 'sound' | 'look' | 'anim' | 'notif' | 'voice' | 'privacy' | 'blocked' | 'plug' | 'general' | 'replays';
type Area = ClientArea | GameArea;

const ICONS: Record<Area, string> = {
  sound: 'M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6',
  look: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M12 4a8 8 0 0 0 0 16z',
  anim: 'M4 12c4-8 12 8 16 0',
  notif: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20h4',
  voice: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  privacy: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4',
  blocked: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M6.5 6.5l11 11',
  replays: 'M4 5h16v14H4zM10 9v6l5-3z',
  plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',
  general: 'M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 3v3M12 18v3M3 12h3M18 12h3',
  gaudio: 'M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z',
  controls: 'M12 3a5 5 0 0 1 5 5v8a5 5 0 0 1-10 0V8a5 5 0 0 1 5-5zM12 7v3',
  hud: 'M4 5h16v14H4zM4 15h16M14 5v10',
  gchat: 'M4 5h16v11H9l-5 4z',
  graphics: 'M3 5h18v11H3zM8 20h8M12 16v4',
  keys: 'M5 8h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM7 12h.01M11 12h.01M15 12h2',
};
const Icon = ({ area }: { area: Area }) => (
  <svg class="rlc-st-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={ICONS[area]} />
  </svg>
);

type Group = 'client' | 'game';
export const AREAS: Array<[Area, TextKey, TextKey, Group]> = [
  ['sound', 'stAreaSound', 'stPurSound', 'client'],
  ['look', 'stAppearance', 'stPurLook', 'client'],
  ['anim', 'stAreaAnim', 'stPurAnim', 'client'],
  ['notif', 'stAreaNotif', 'stPurNotif', 'client'],
  ['voice', 'stAreaVoice', 'stPurVoice', 'client'],
  ['privacy', 'stAreaPrivacy', 'stPurPrivacy', 'client'],
  ['blocked', 'stAreaBlocked', 'stPurBlocked', 'client'],
  ['plug', 'stAreaPlug', 'stPurPlug', 'client'],
  ['general', 'stGeneral', 'stPurGeneral', 'client'],
  ['gaudio', 'stAreaGameAudio', 'stPurGameAudio', 'game'],
  ['controls', 'stAreaControls', 'stPurControls', 'game'],
  ['hud', 'stAreaHud', 'stPurHud', 'game'],
  ['gchat', 'stAreaGameChat', 'stPurGameChat', 'game'],
  ['graphics', 'stAreaGraphics', 'stPurGraphics', 'game'],
  ['keys', 'stAreaKeys', 'stPurKeys', 'game'],
  ['replays', 'stAreaReplays', 'stPurReplays', 'game'],
];
const GROUPS: Array<[Group, TextKey]> = [
  ['client', 'stGroupClient'],
  ['game', 'stGroupGame'],
];
const LEGACY: Record<string, Area> = { game: 'controls', chat: 'notif' };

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

function AreaBody({ area, lcu, themes, data, setData }: { area: Area; lcu: Lcu; themes: ThemeEngine; data: GameData; setData: (fn: (d: GameData) => GameData) => void }) {
  switch (area) {
    case 'sound':
      return (
        <>
          <ClientAudio lcu={lcu} />
          <Sound />
          <ChampionVoiceRows />
        </>
      );
    case 'look':
      return <Appearance lcu={lcu} />;
    case 'anim':
      return <Animations lcu={lcu} />;
    case 'notif':
      return (
        <>
          <ChatRows data={data} setData={setData} area="notif" title={t('stCardNotif')}>
            <NotificationRows />
          </ChatRows>
          <ChatRows data={data} setData={setData} area="chat" title={t('stCardChat')}>
            <MoreUnreadsRow />
            <Row name={t('socialPinned')} desc={t('socialPinnedDesc')}>
              <Switch label={t('socialPinned')} checked={prefs.value.socialPinned} onChange={(socialPinned) => setPrefs({ socialPinned })} />
            </Row>
          </ChatRows>
        </>
      );
    case 'voice':
      return <VoiceArea />;
    case 'privacy':
      return <PrivacyArea />;
    case 'blocked':
      return <BlockListArea />;
    case 'replays':
      return <ReplaysArea />;
    case 'plug':
      return <Plugins />;
    case 'general':
      return <General lcu={lcu} themes={themes} />;
    case 'keys':
      return <KeysArea data={data} setData={setData} />;
    default:
      return <GameFields data={data} setData={setData} area={area} />;
  }
}

const JUMP_MS = 1500;
const areaTop = (box: HTMLElement, el: HTMLElement) => el.offsetTop - (box.querySelector<HTMLElement>('.rlc-st-area')?.offsetTop ?? 0);

export function Settings({ lcu, themes, initialArea = null }: { lcu: Lcu; themes: ThemeEngine; initialArea?: string | null }) {
  const [query, setQuery] = useState('');
  const [data, setData] = useGameData();
  const extra = extensions().settingsTabs;
  const start = initialArea ? (LEGACY[initialArea] ?? initialArea) : null;
  const [active, setActive] = useState<string>(start ?? AREAS[0]![0]);
  const [found, setFound] = useState(0);
  const main = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const q = fold(query.trim());

  const pending = useRef<{ id: string; at: number } | null>(null);
  const jumping = useRef(0);
  const jump = (id: string, smooth = true) => {
    setActive(id);
    pending.current = { id, at: Date.now() };
    jumping.current = Date.now();
    const box = main.current;
    const el = box?.querySelector<HTMLElement>(`.rlc-st-area[data-area="${id}"]`);
    if (el && box) box.scrollTo?.({ top: areaTop(box, el), behavior: smooth ? 'smooth' : 'auto' });
  };
  useLayoutEffect(() => {
    if (start) jump(start, false);
  }, []);
  useLayoutEffect(() => {
    const p = pending.current;
    if (p && Date.now() - p.at < 4000) jump(p.id, false);
  }, [data.schema, data.input, data.chat]);
  useEffect(() => {
    const box = main.current;
    if (!box) return;
    const count = () => {
      setFound(box.querySelectorAll('.rlc-st-line').length);
      for (const el of box.querySelectorAll<HTMLElement>('.rlc-st-area, .rlc-st-card')) el.toggleAttribute('data-empty', !el.querySelector('.rlc-st-line'));
    };
    const watch = new MutationObserver(count);
    watch.observe(box, { childList: true, subtree: true });
    count();
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        search.current?.focus();
        search.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const onScroll = () => {
    const box = main.current;
    if (!box || q || Date.now() - jumping.current < JUMP_MS) return;
    let current = active;
    for (const el of box.querySelectorAll<HTMLElement>('.rlc-st-area')) if (areaTop(box, el) - box.scrollTop <= 60) current = el.dataset.area ?? current;
    if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) current = box.querySelector<HTMLElement>('.rlc-st-area:last-of-type')?.dataset.area ?? current;
    if (current !== active) setActive(current);
  };
  const sections: Array<{ id: string; name: string; purpose: string; group: string; icon: Area | null; body: () => preact.ComponentChildren }> = [
    ...AREAS.map(([a, name, purpose, group]) => ({ id: a, name: t(name), purpose: t(purpose), group, icon: a, body: () => <AreaBody area={a} lcu={lcu} themes={themes} data={data} setData={setData} /> })),
    ...extra.map((x) => ({ id: x.id, name: x.label(), purpose: '', group: 'ext', icon: null, body: () => <x.render lcu={lcu} /> })),
  ];
  const groups: Array<[string, string]> = [...GROUPS.map(([g, k]): [string, string] => [g, t(k)]), ...(extra.length ? [['ext', t('stExtensions')] as [string, string]] : [])];

  return (
    <section class="rlc-settings rlc-st-panels rlc-st-layout" data-searching={q ? 'true' : undefined}>
      <aside class="rlc-st-side">
        <h2 class="rlc-st-title">{t('stTitle')}</h2>
        <label class="rlc-st-find">
          <svg class="rlc-st-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16l5 5" />
          </svg>
          <input
            ref={search}
            class="rlc-st-search"
            type="search"
            placeholder={t('stSearch')}
            aria-label={t('stSearch')}
            value={query}
            onInput={(e) => setQuery(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && query) {
                e.stopPropagation();
                setQuery('');
              }
            }}
          />
          {query ? (
            <button type="button" class="rlc-st-clear" aria-label={t('stClearSearch')} onClick={() => (setQuery(''), search.current?.focus())}>
              ×
            </button>
          ) : (
            <kbd>{t('stSearchKey')}</kbd>
          )}
        </label>
        <nav class="rlc-st-nav" aria-label={t('stTitle')}>
          {groups.map(([g, label]) => (
            <div key={g} class="rlc-st-navgroup" data-group={g}>
              <p>{label}</p>
              {sections
                .filter((s) => s.group === g)
                .map((s) => (
                  <button type="button" key={s.id} class="rlc-st-navitem" data-area={s.id} aria-current={!q && active === s.id ? 'true' : undefined} onClick={() => (setQuery(''), jump(s.id))}>
                    {s.icon ? <Icon area={s.icon} /> : <span class="rlc-st-icon" />}
                    <span>{s.name}</span>
                  </button>
                ))}
            </div>
          ))}
        </nav>
      </aside>
      <div class="rlc-st-main" ref={main} onScroll={onScroll}>
        {q ? <p class="rlc-st-results" role="status">{found ? t('stResults').replace('{n}', String(found)) : t('stNothing')}</p> : null}
        {sections.map((s, i) => (
          <SearchContext.Provider key={s.id} value={{ q, scope: `${s.name} ${s.purpose}` }}>
            <section class="rlc-st-area" data-area={s.id} data-group={s.group} aria-label={s.name}>
              <header class="rlc-st-areahead">
                {s.icon ? <Icon area={s.icon} /> : null}
                <h2>{s.name}</h2>
                {s.purpose ? <p>{s.purpose}</p> : null}
                <small>{`${groups.find(([g]) => g === s.group)?.[1] ?? ''} · ${String(i + 1).padStart(2, '0')}`}</small>
              </header>
              {s.body()}
            </section>
          </SearchContext.Provider>
        ))}
      </div>
    </section>
  );
}

const previewRank = (kind: 'ceremony' | 'toast') => previewRankNotice(kind, (tier, division) => t('rkPromotedTo').replace('{rank}', tierLabel(tier, division)), queueText);

function Animations({ lcu }: { lcu: Lcu }) {
  const p = prefs.value;
  const [roll, setRoll] = useState<{ reroll: boolean; seed: number } | null>(null);
  useEffect(loadCaseContents, []);
  const play = useMemo(() => (roll ? previewPlay(roll.seed, roll.reroll, sampleContents(roll.reroll ? SKIN_ODDS : HEXTECH_ODDS)) : null), [roll]);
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
      <Row name={t('stRankNotice')} desc={t('stRankNoticeDesc')}>
        <button type="button" class="rlc-button" data-variant="pill" onClick={() => void previewRank('ceremony')}>
          {t('stRankCeremony')}
        </button>
        <button type="button" class="rlc-button" data-variant="pill" onClick={() => void previewRank('toast')}>
          {t('stRankToast')}
        </button>
      </Row>
      <Row name={t('stCeremonies')} desc={t('stCeremoniesDesc')}>
        <button type="button" class="rlc-button" data-variant="pill" onClick={() => void previewCelebration('mastery')}>
          {t('stCeMastery')}
        </button>
        <button type="button" class="rlc-button" data-variant="pill" onClick={() => void previewCelebration('honor')}>
          {t('stCeHonor')}
        </button>
        <button type="button" class="rlc-button" data-variant="pill" onClick={() => void previewCelebration('challenge')}>
          {t('stCeChallenge')}
        </button>
      </Row>
      <Row name={t('stCase')} desc={t('stCaseDesc')}>
        <button type="button" class="rlc-button" data-variant="pill" onClick={() => setRoll({ reroll: false, seed: Date.now() })}>
          {t('stCaseChest')}
        </button>
        <button type="button" class="rlc-button" data-variant="pill" onClick={() => setRoll({ reroll: true, seed: Date.now() })}>
          {t('stCaseReroll')}
        </button>
      </Row>
      {roll && play ? <CaseOpening key={roll.seed} title={t('lootReceived')} name={t(roll.reroll ? 'csReroll' : 'stCaseChest')} note={t('csPreview')} {...play} volume={sfxVolume(lcu.audioSettings.value.data?.data)} seed={roll.seed} onClose={() => setRoll(null)} /> : null}
      <Row name={t('stLobbyAnim')} desc={t('stLobbyAnimDesc')}>
        <Switch label={t('stLobbyAnim')} checked={p.lobbyAnim} onChange={(lobbyAnim) => setPrefs({ lobbyAnim })} />
      </Row>
    </section>
  );
}

function ClientAudio({ lcu }: { lcu: Lcu }) {
  const stored = lcu.audioSettings.value.data as AudioDoc | null | undefined;
  const a = stored?.data ?? {};
  const [draft, setDraft] = useState<Partial<Record<VolumeKey, number>>>({});
  const save = (data: ClientAudioSettings) => void saveClientAudio(stored, data);
  const channel = (key: VolumeKey, name: TextKey, desc: TextKey, muted: boolean, mute: (m: boolean) => ClientAudioSettings) => (
    <VolumeRow
      name={t(name)}
      desc={t(desc)}
      dataKey={key}
      muted={muted}
      value={(draft[key] ?? a[key] ?? 100) / 100}
      onMute={(m) => save(mute(m))}
      onInput={(v) => setDraft((d) => ({ ...d, [key]: Math.round(v * 100) }))}
      onChange={(v) => {
        setDraft((d) => ({ ...d, [key]: undefined }));
        save({ [key]: Math.round(v * 100) });
      }}
    />
  );
  const musicOff = musicMuted(a);
  return (
    <Card title={t('stClientAudio')} data-card="client-audio">
      {channel('masterVolume', 'stMasterVolume', 'stMasterSoundDesc', a.masterSoundEnabled === false, (m) => ({ masterSoundEnabled: !m }))}
      {channel('musicVolume', 'stMusic', 'stMusicDesc', musicOff, muteMusic)}
      {channel('sfxVolume', 'stSfx', 'stSfxDesc', a.sfxEnabled === false, (m) => ({ sfxEnabled: !m }))}
    </Card>
  );
}

type VolumeKey = 'masterVolume' | 'musicVolume' | 'sfxVolume';

function Sound() {
  const p = prefs.value;
  return (
    <Card title={t('stInClient')}>
      <VolumeRow name={t('stClicks')} desc={t('stClicksDesc')} dataKey="clickVolume" muted={!p.clicks} value={p.clickVolume} step={0.05} onMute={(m) => setPrefs({ clicks: !m })} onInput={(clickVolume) => setPrefs({ clickVolume })} onChange={(clickVolume) => setPrefs({ clickVolume })} />
      <Row name={t('socChatSound')} desc={t('socChatSoundDesc')}>
        <Switch label={t('socChatSound')} checked={p.chatSound} onChange={(chatSound) => setPrefs({ chatSound })} />
      </Row>
    </Card>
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
      <StoreToggle />
    </>
  );
}

function StoreToggle() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Card>
        <Row name={t('mkTitle')} desc={t('stStoreDesc')}>
          <button type="button" class="rlc-button" data-store={open ? 'open' : 'closed'} aria-expanded={open} onClick={() => setOpen(!open)}>
            {t(open ? 'stStoreHide' : 'stStoreShow')}
          </button>
        </Row>
      </Card>
      {open ? <Marketplace /> : null}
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
      <Card title={t('stCardHome')}>
        <Row name={t('homeBareSetting')} desc={t('homeBareDesc')}>
          <Switch label={t('homeBareSetting')} checked={prefs.value.homeBare} onChange={(homeBare) => setPrefs({ homeBare })} />
        </Row>
        <Row name={t('riftMapSetting')} desc={t('riftMapDesc')}>
          <Switch label={t('riftMapSetting')} checked={prefs.value.riftMap} onChange={(riftMap) => setPrefs({ riftMap })} />
        </Row>
      </Card>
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
    <Card class="rlc-st-bg" title={t('stBackground')} data-name={t('stBackground')}>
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
    </Card>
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
      <ClientGeneralRows />
      <Row name={t('stOpenOnStart')} desc={t('stOpenOnStartDesc')}>
        <Seg label={t('stOpenOnStart')} value={openKey(p.openOnStart)} options={OPEN.map(([o, k]) => [o, t(k)])} onPick={(v) => setPrefs({ openOnStart: v === 'last' ? null : v === 'true' })} />
      </Row>
      <Row name={t('stAllModes')} desc={t('stAllModesDesc')}>
        <Switch label={t('stAllModes')} checked={p.showAllModes} onChange={(showAllModes) => setPrefs({ showAllModes })} />
      </Row>
      <Row name={t('stFullscreen')} desc={t('stFullscreenDesc')}>
        <Switch label={t('stFullscreen')} checked={p.fullscreen} onChange={(fullscreen) => setPrefs({ fullscreen })} />
      </Row>
      <Row name={t('perfLite')} desc={t(p.lite === 'auto' ? (isLite('auto', liteAuto.value) ? 'perfLiteDescAutoOn' : 'perfLiteDescAutoOff') : 'perfLiteDesc')}>
        <Seg label={t('perfLite')} value={p.lite} options={LITE.map(([v, k]) => [v, t(k)])} onPick={(lite) => setPrefs({ lite })} />
      </Row>
      <PotatoRow />
      <Row name={t('stShortcut')} desc={t('stShortcutDesc')}>
        <span class="rlc-st-key">Ctrl + Shift + L</span>
      </Row>
      <Row name={t('versionLabel')} desc={t('versionDesc')}>
        <span class="rlc-muted">{`Endfield Reimagined · ReimaginedLC ${__RLC_VERSION__}`}</span>
      </Row>
      <AboutRows />
      <Row name={t('stReport')} desc={t(lastError() ? 'stReportDescErr' : 'stReportDesc')}>
        <button type="button" class="rlc-button" data-report="copy" onClick={() => void copyText(report(), t('stAiCopied'))}>
          {t('stReportCopy')}
        </button>
      </Row>
    </section>
  );
}
