import { useEffect, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { request } from '../../lcu/request';
import { prefs, setPrefs, type Prefs } from '../../shell/prefs';
import { windowSizes, type WindowSize } from '../../shell/riotWindow';
import { getJson } from '../profile/data';
import { Card, Range, Row, Seg, Switch } from './controls';

type Data = Record<string, unknown>;
interface Doc {
  data?: Data | null;
  schemaVersion?: number;
}

export const localPath = (ns: string) => `/lol-settings/v1/local/${ns}`;
export const accountPath = (ns: string) => `/lol-settings/v2/account/LCUPreferences/${ns}`;

export function useClientDoc(path: string, schemaVersion: number) {
  const [doc, setDoc] = useState<Data | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    void getJson<Doc>(path).then((d) => live && setDoc(d?.data ?? {}));
    return () => void (live = false);
  }, [path]);
  const save = (patch: Data) => {
    setDoc((d) => ({ ...(d ?? {}), ...patch }));
    void request('PATCH', path, { schemaVersion, data: patch }).catch(() => {});
  };
  return [doc, save] as const;
}

const flag = (doc: Data | null | undefined, key: string, def: boolean) => (typeof doc?.[key] === 'boolean' ? (doc[key] as boolean) : def);
const num = (doc: Data | null | undefined, key: string, def: number) => (typeof doc?.[key] === 'number' ? (doc[key] as number) : def);
const text = (doc: Data | null | undefined, key: string, def = '') => (typeof doc?.[key] === 'string' ? (doc[key] as string) : def);

export function WindowSizeRow() {
  const [video, saveVideo] = useClientDoc(localPath('video'), 1);
  const [sizes, setSizes] = useState<WindowSize[]>([]);
  const [fallback, setFallback] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    void windowSizes().then((s) => live && setSizes(s));
    void getJson<number>('/riotclient/zoom-scale').then((z) => live && typeof z === 'number' && setFallback(z));
    return () => void (live = false);
  }, []);
  if (!sizes.length) return null;
  const current = num(video, 'ZoomScale', fallback ?? 1);
  return (
    <Row name={t('stWindowSize')} desc={t('stWindowSizeDesc')}>
      <Seg label={t('stWindowSize')} dataKey="video.ZoomScale" value={current} options={sizes.map((s): [number, string] => [s.scale, `${s.width} × ${s.height}`])} onPick={(ZoomScale) => saveVideo({ ZoomScale })} />
    </Row>
  );
}

const UI_SCALES: Array<[Prefs['uiScale'], 'stUiRoom' | 'stUiBalanced' | 'stUiClient']> = [
  ['room', 'stUiRoom'],
  ['balanced', 'stUiBalanced'],
  ['client', 'stUiClient'],
];

export function UiScaleRow() {
  return (
    <Row name={t('stUiScale')} desc={t('stUiScaleDesc')}>
      <Seg label={t('stUiScale')} dataKey="uiScale" value={prefs.value.uiScale} options={UI_SCALES.map(([v, k]) => [v, t(k)])} onPick={(uiScale) => setPrefs({ uiScale })} />
    </Row>
  );
}

export function ClientGeneralRows() {
  const [ux, saveUx] = useClientDoc(localPath('lol-user-experience'), 3);
  const [general, saveGeneral] = useClientDoc(accountPath('lol-general'), 1);
  return (
    <>
      <WindowSizeRow />
      <UiScaleRow />
      <Row name={t('stCloseInGame')} desc={t('stCloseInGameDesc')}>
        <Switch label={t('stCloseInGame')} dataKey="ux.closeLeagueClientDuringGame" checked={flag(ux, 'closeLeagueClientDuringGame', false)} onChange={(v) => saveUx({ closeLeagueClientDuringGame: v })} />
      </Row>
      <Row name={t('stAbilityPreviews')} desc={t('stAbilityPreviewsDesc')}>
        <Switch label={t('stAbilityPreviews')} dataKey="ux.abilityPreviewsDisabled" checked={!flag(ux, 'abilityPreviewsDisabled', false)} onChange={(v) => saveUx({ abilityPreviewsDisabled: !v })} />
      </Row>
      <Row name={t('stCrashReports')} desc={t('stCrashReportsDesc')}>
        <Switch label={t('stCrashReports')} dataKey="general.uploadCrashReports" checked={flag(general, 'uploadCrashReports', true)} onChange={(v) => saveGeneral({ uploadCrashReports: v })} />
      </Row>
    </>
  );
}

export function NotificationRows() {
  const [notif, save] = useClientDoc(accountPath('lol-notifications'), 1);
  return (
    <>
      <Row name={t('stBlockInvites')} desc={t('stBlockInvitesDesc')}>
        <Switch label={t('stBlockInvites')} dataKey="notif.blockNonFriendGameInvites" checked={flag(notif, 'blockNonFriendGameInvites', false)} onChange={(v) => save({ blockNonFriendGameInvites: v })} />
      </Row>
      <Row name={t('stCollectionNotifs')} desc={t('stCollectionNotifsDesc')}>
        <Switch label={t('stCollectionNotifs')} dataKey="notif.disableCollectionsNotifications" checked={!flag(notif, 'disableCollectionsNotifications', false)} onChange={(v) => save({ disableCollectionsNotifications: !v })} />
      </Row>
      <Row name={t('stEsportsNotifs')} desc={t('stEsportsNotifsDesc')}>
        <Switch label={t('stEsportsNotifs')} dataKey="notif.disableEsportsNotifications" checked={!flag(notif, 'disableEsportsNotifications', false)} onChange={(v) => save({ disableEsportsNotifications: !v })} />
      </Row>
    </>
  );
}

export function MoreUnreadsRow() {
  const [chat, save] = useClientDoc(accountPath('lol-chat'), 1);
  return (
    <Row name={t('stMoreUnreads')} desc={t('stMoreUnreadsDesc')}>
      <Switch label={t('stMoreUnreads')} dataKey="chat.moreUnreadsEnabled" checked={flag(chat, 'moreUnreadsEnabled', true)} onChange={(v) => save({ moreUnreadsEnabled: v })} />
    </Row>
  );
}

export function ChampionVoiceRows() {
  const [audio, save] = useClientDoc(localPath('lol-audio'), 5);
  return (
    <Card title={t('stCardChampSounds')}>
      <Row name={t('stPickQuote')} desc={t('stPickQuoteDesc')}>
        <Switch label={t('stPickQuote')} dataKey="audio.pickChampVoEnabled" checked={flag(audio, 'pickChampVoEnabled', true)} onChange={(v) => save({ pickChampVoEnabled: v })} />
      </Row>
      <Row name={t('stBanQuote')} desc={t('stBanQuoteDesc')}>
        <Switch label={t('stBanQuote')} dataKey="audio.banChampVoEnabled" checked={flag(audio, 'banChampVoEnabled', true)} onChange={(v) => save({ banChampVoEnabled: v })} />
      </Row>
      <Row name={t('stAmbientSfx')} desc={t('stAmbientSfxDesc')}>
        <Switch label={t('stAmbientSfx')} dataKey="audio.ambientSfxEnabled" checked={flag(audio, 'ambientSfxEnabled', true)} onChange={(v) => save({ ambientSfxEnabled: v })} />
      </Row>
    </Card>
  );
}

interface PrivacyView {
  anonymityEnabled?: boolean;
  nameOnlyAnonymityEnabled?: boolean;
}

export function anonymityFromGame(g: PrivacyView | null | undefined) {
  const anon = !!g?.anonymityEnabled;
  const nameOnly = !!g?.nameOnlyAnonymityEnabled;
  return { everything: !nameOnly && anon, mine: nameOnly || anon };
}

export function anonymityToGame(current: { everything: boolean; mine: boolean }, key: 'everything' | 'mine', value: boolean) {
  const client = { anonymityEnabled: current.everything, nameOnlyAnonymityEnabled: !(key === 'everything' && !value) && current.mine };
  if (key === 'everything') client.anonymityEnabled = value;
  else client.nameOnlyAnonymityEnabled = value;
  return { anonymityEnabled: client.nameOnlyAnonymityEnabled || client.anonymityEnabled, nameOnlyAnonymityEnabled: client.nameOnlyAnonymityEnabled && !client.anonymityEnabled };
}

export function PrivacyArea() {
  const [view, setView] = useState<PrivacyView | null | undefined>(undefined);
  const [privacy, setPrivacy] = useState<{ enabledState?: string; setting?: string } | null | undefined>(undefined);
  const [hud, setHud] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    void getJson<PrivacyView>('/lol-summoner-profiles/v1/get-privacy-view').then((v) => live && setView(v));
    void getJson<{ enabledState?: string; setting?: string }>('/lol-summoner/v1/current-summoner/profile-privacy').then((p) => live && setPrivacy(p));
    void getJson<{ HUD?: { HidePlayerNames?: boolean } }>('/lol-game-settings/v1/game-settings').then((g) => live && setHud(g?.HUD?.HidePlayerNames === true));
    return () => void (live = false);
  }, []);
  const state = anonymityFromGame(view);
  const setAnon = (key: 'everything' | 'mine', value: boolean) => {
    const next = anonymityToGame(state, key, value);
    setView(next);
    void request('POST', '/lol-summoner-profiles/v1/pco/privacy', next).catch(() => {});
  };
  const setHidden = (value: boolean) => {
    setHud(value);
    void request('PATCH', '/lol-game-settings/v1/game-settings', { HUD: { HidePlayerNames: value } })
      .then(() => request('POST', '/lol-game-settings/v1/save'))
      .catch(() => {});
  };
  const canPrivate = privacy?.enabledState === 'ENABLED';
  const setProfile = (value: boolean) => {
    const setting = value ? 'PRIVATE' : 'PUBLIC';
    setPrivacy((p) => ({ ...(p ?? {}), setting }));
    void request('PUT', '/lol-summoner/v1/current-summoner/profile-privacy', setting).catch(() => {});
  };
  return (
    <>
      <Card title={t('stCardAnonymous')}>
        <Row name={t('stHideMyName')} desc={t('stHideMyNameDesc')}>
          <Switch label={t('stHideMyName')} dataKey="privacy.mine" checked={state.mine} onChange={(v) => setAnon('mine', v)} />
        </Row>
        <Row name={t('stHideOthers')} desc={t('stHideOthersDesc')}>
          <Switch label={t('stHideOthers')} dataKey="privacy.others" checked={!!hud} onChange={setHidden} />
        </Row>
        <Row name={t('stHideEverything')} desc={t('stHideEverythingDesc')}>
          <Switch label={t('stHideEverything')} dataKey="privacy.everything" checked={state.everything} onChange={(v) => setAnon('everything', v)} />
        </Row>
      </Card>
      <Card title={t('stCardProfile')}>
        <Row name={t('stPrivateProfile')} desc={t(canPrivate ? 'stPrivateProfileDesc' : 'stPrivateProfileOff')}>
          {canPrivate ? <Switch label={t('stPrivateProfile')} dataKey="privacy.profile" checked={privacy?.setting === 'PRIVATE'} onChange={setProfile} /> : <span class="rlc-st-value">{t('stUnavailable')}</span>}
        </Row>
      </Card>
    </>
  );
}

export const PTT_KEYS: Record<string, string> = {
  Escape: '[Esc]', Digit1: '[1]', Digit2: '[2]', Digit3: '[3]', Digit4: '[4]', Digit5: '[5]', Digit6: '[6]', Digit7: '[7]', Digit8: '[8]', Digit9: '[9]', Digit0: '[0]', Minus: '[-]', Equal: '[=]', Backspace: '[Back]', Tab: '[Tab]',
  KeyQ: '[q]', KeyW: '[w]', KeyE: '[e]', KeyR: '[r]', KeyT: '[t]', KeyY: '[y]', KeyU: '[u]', KeyI: '[i]', KeyO: '[o]', KeyP: '[p]', BracketLeft: '[[]', BracketRight: '[]]', Enter: '[Return]',
  KeyA: '[a]', KeyS: '[s]', KeyD: '[d]', KeyF: '[f]', KeyG: '[g]', KeyH: '[h]', KeyJ: '[j]', KeyK: '[k]', KeyL: '[l]', Semicolon: '[Semicolon]', Quote: "[']", Backquote: '[`]', Backslash: '[Backslash]',
  KeyZ: '[z]', KeyX: '[x]', KeyC: '[c]', KeyV: '[v]', KeyB: '[b]', KeyN: '[n]', KeyM: '[m]', Comma: '[,]', Period: '[.]', Slash: '[/]', NumpadMultiply: '[*]', Space: '[Space]', CapsLock: '[CapsLock]',
  F1: '[F1]', F2: '[F2]', F3: '[F3]', F4: '[F4]', F5: '[F5]', F6: '[F6]', F7: '[F7]', F8: '[F8]', F9: '[F9]', F10: '[F10]', F11: '[F11]', F12: '[F12]', NumLock: '[NumLock]',
  Numpad7: '[Num7]', Numpad8: '[Num8]', Numpad9: '[Num9]', NumpadSubtract: '[Num-]', Numpad4: '[Num4]', Numpad5: '[Num5]', Numpad6: '[Num6]', NumpadAdd: '[Num+]', Numpad1: '[Num1]', Numpad2: '[Num2]', Numpad3: '[Num3]', Numpad0: '[Num0]', NumpadDecimal: '[Num.]',
  IntlYen: '[jYen]', NumpadEqual: '[Num=]', NumpadEnter: '[NumEnter]', AudioVolumeMute: '[Mute]', AudioVolumeDown: '[Vol-]', AudioVolumeUp: '[Vol+]', NumpadComma: '[Num,]', NumpadDivide: '[Num/]',
  Home: '[Home]', ArrowUp: '[Up Arrow]', PageUp: '[PgUp]', ArrowLeft: '[Left Arrow]', ArrowRight: '[Right Arrow]', End: '[End]', ArrowDown: '[Down Arrow]', PageDown: '[PgDn]', Delete: '[Del]',
};
export const UNBOUND = '[<Unbound>]';
export const keyLabel = (v: string) => (!v || v === UNBOUND ? t('stUnbound') : v.replace(/^\[|\]$/g, '').toUpperCase());

function KeyCapture({ label, value, dataKey, onSet }: { label: string; value: string; dataKey: string; onSet: (v: string) => void }) {
  const [listening, setListening] = useState(false);
  useEffect(() => {
    if (!listening) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setListening(false);
      if (e.code === 'Escape') return;
      const mapped = PTT_KEYS[e.code];
      if (mapped) onSet(mapped);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [listening]);
  return (
    <span class="rlc-st-keycap">
      <button type="button" class="rlc-button" data-variant="pill" data-key={dataKey} aria-label={label} aria-pressed={listening} onClick={() => setListening((l) => !l)}>
        {listening ? t('stPressKey') : keyLabel(value)}
      </button>
      {value && value !== UNBOUND ? (
        <button type="button" class="rlc-button" data-variant="pill" aria-label={`${t('stClearKey')}: ${label}`} onClick={() => onSet(UNBOUND)}>
          ×
        </button>
      ) : null}
    </span>
  );
}

export function VoiceArea() {
  const [account, saveAccount] = useClientDoc(accountPath('lol-premade-voice'), 1);
  const [local, saveLocal] = useClientDoc(localPath('lol-premade-voice'), 1);
  const [devices, setDevices] = useState<Array<{ handle?: string; name?: string }> | null>(null);
  useEffect(() => {
    let live = true;
    void getJson<unknown>('/lol-premade-voice/v1/capturedevices').then((d) => live && setDevices(Array.isArray(d) ? (d as Array<{ handle?: string; name?: string }>) : null));
    return () => void (live = false);
  }, []);
  const mode = text(account, 'inputMode', 'voiceActivity');
  const ptt = mode === 'pushToTalk';
  const device = text(local, 'currentCaptureDeviceHandle', 'Default System Device');
  return (
    <>
      <Card title={t('stCardVoiceJoin')}>
        <Row name={t('stVoiceAutoJoin')} desc={t('stVoiceAutoJoinDesc')}>
          <Switch label={t('stVoiceAutoJoin')} dataKey="voice.autoJoin" checked={flag(account, 'autoJoin', true)} onChange={(v) => saveAccount({ autoJoin: v })} />
        </Row>
        <Row name={t('stVoiceAutoJoinTeam')} desc={t('stVoiceAutoJoinTeamDesc')}>
          <Switch label={t('stVoiceAutoJoinTeam')} dataKey="voice.autoJoinTeamVoice" checked={flag(account, 'autoJoinTeamVoice', true)} onChange={(v) => saveAccount({ autoJoinTeamVoice: v })} />
        </Row>
        <Row name={t('stVoiceMuteOnJoin')} desc={t('stVoiceMuteOnJoinDesc')}>
          <Switch label={t('stVoiceMuteOnJoin')} dataKey="voice.muteOnConnect" checked={flag(account, 'muteOnConnect', true)} onChange={(v) => saveAccount({ muteOnConnect: v })} />
        </Row>
      </Card>
      <Card title={t('stCardVoiceMic')}>
        <Row name={t('stVoiceMode')} desc={t('stVoiceModeDesc')}>
          <Seg
            label={t('stVoiceMode')}
            dataKey="voice.inputMode"
            value={mode}
            options={[
              ['voiceActivity', t('stVoiceActivity')],
              ['pushToTalk', t('stPushToTalk')],
            ]}
            onPick={(inputMode) => saveAccount({ inputMode })}
          />
        </Row>
        {ptt ? (
          <Row name={t('stPttKey')} desc={t('stPttKeyDesc')}>
            <KeyCapture label={t('stPttKey')} dataKey="voice.pushToTalkKey" value={text(account, 'pushToTalkKey', UNBOUND)} onSet={(pushToTalkKey) => saveAccount({ pushToTalkKey })} />
          </Row>
        ) : null}
        <Row name={t('stPttTeamKey')} desc={t('stPttTeamKeyDesc')}>
          <KeyCapture label={t('stPttTeamKey')} dataKey="voice.pushToTalkTeamKey" value={text(account, 'pushToTalkTeamKey', UNBOUND)} onSet={(pushToTalkTeamKey) => saveAccount({ pushToTalkTeamKey })} />
        </Row>
        {devices?.length ? (
          <Row name={t('stVoiceDevice')} desc={t('stVoiceDeviceDesc')}>
            <select class="rlc-input" aria-label={t('stVoiceDevice')} data-key="voice.currentCaptureDeviceHandle" value={device} onChange={(e) => saveLocal({ currentCaptureDeviceHandle: e.currentTarget.value })}>
              {devices.map((d) => (
                <option key={d.handle} value={d.handle}>
                  {d.name || d.handle}
                </option>
              ))}
            </select>
          </Row>
        ) : null}
        <Row name={t('stVoiceInput')} desc={t('stVoiceInputDesc')}>
          <Range label={t('stVoiceInput')} dataKey="voice.inputVolume" value={num(local, 'inputVolume', 50)} min={0} max={100} step={1} text={`${num(local, 'inputVolume', 50)}%`} onChange={(inputVolume) => saveLocal({ inputVolume })} />
        </Row>
        {ptt ? null : (
          <>
            <Row name={t('stVoiceAutoSensitivity')} desc={t('stVoiceAutoSensitivityDesc')}>
              <Switch label={t('stVoiceAutoSensitivity')} dataKey="voice.vadAuto" checked={flag(local, 'vadAuto', false)} onChange={(v) => saveLocal({ vadAuto: v })} />
            </Row>
            {flag(local, 'vadAuto', false) ? null : (
              <Row name={t('stVoiceSensitivity')} desc={t('stVoiceSensitivityDesc')}>
                <Range label={t('stVoiceSensitivity')} dataKey="voice.vadSensitivity" value={num(local, 'vadSensitivity', 65)} min={0} max={100} step={1} text={String(num(local, 'vadSensitivity', 65))} onChange={(vadSensitivity) => saveLocal({ vadSensitivity })} />
              </Row>
            )}
          </>
        )}
        <Row name={t('stNoiseSuppression')} desc={t('stNoiseSuppressionDesc')}>
          <Switch label={t('stNoiseSuppression')} dataKey="voice.noiseSuppressionEnabled" checked={flag(local, 'noiseSuppressionEnabled', true)} onChange={(v) => saveLocal({ noiseSuppressionEnabled: v })} />
        </Row>
      </Card>
    </>
  );
}

interface Blocked {
  id: string;
  gameName?: string;
  gameTag?: string;
  name?: string;
}

export function BlockListArea() {
  const [list, setList] = useState<Blocked[] | null>(null);
  const load = () => void getJson<Blocked[]>('/lol-chat/v1/blocked-players').then((l) => setList(Array.isArray(l) ? l : []));
  useEffect(load, []);
  const unblock = (p: Blocked) => {
    setList((l) => (l ?? []).filter((x) => x.id !== p.id));
    void request('DELETE', `/lol-chat/v1/blocked-players/${p.id}`).catch(load);
  };
  return (
    <Card title={t('stCardBlocked')}>
      {list === null ? null : !list.length ? (
        <Row name={t('stBlockedNone')} desc={t('stBlockedNoneDesc')}>
          <span />
        </Row>
      ) : (
        list.map((p) => {
          const name = p.gameName ? `${p.gameName}${p.gameTag ? ` #${p.gameTag}` : ''}` : p.name || p.id;
          return (
            <Row key={p.id} name={name} desc={t('stBlockedDesc')}>
              <button type="button" class="rlc-button" data-variant="pill" onClick={() => unblock(p)}>
                {t('stUnblock')}
              </button>
            </Row>
          );
        })
      )}
    </Card>
  );
}

function FolderRow({ name, desc, dataKey, value, fallback, onSave }: { name: string; desc: string; dataKey: string; value: string; fallback: string; onSave: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <Row name={name} desc={desc}>
      <input
        class="rlc-input rlc-st-path"
        aria-label={name}
        data-key={dataKey}
        value={draft}
        placeholder={fallback}
        onInput={(e) => setDraft(e.currentTarget.value)}
        onChange={(e) => onSave(e.currentTarget.value.trim())}
      />
    </Row>
  );
}

export function ReplaysArea() {
  const [replays, save] = useClientDoc(localPath('lol-replays'), 1);
  const [defaults, setDefaults] = useState<{ replays: string; highlights: string }>({ replays: '', highlights: '' });
  useEffect(() => {
    let live = true;
    void Promise.all([getJson<string>('/lol-replays/v1/rofls/path/default'), getJson<string>('/lol-highlights/v1/highlights-folder-path/default')]).then(
      ([r, h]) => live && setDefaults({ replays: typeof r === 'string' ? r : '', highlights: typeof h === 'string' ? h : '' }),
    );
    return () => void (live = false);
  }, []);
  return (
    <Card title={t('stCardFolders')}>
      <FolderRow name={t('stReplaysFolder')} desc={t('stReplaysFolderDesc')} dataKey="replays.replays-folder-path" value={text(replays, 'replays-folder-path')} fallback={defaults.replays} onSave={(v) => save({ 'replays-folder-path': v })} />
      <FolderRow name={t('stHighlightsFolder')} desc={t('stHighlightsFolderDesc')} dataKey="replays.highlights-folder-path" value={text(replays, 'highlights-folder-path')} fallback={defaults.highlights} onSave={(v) => save({ 'highlights-folder-path': v })} />
    </Card>
  );
}

export function AboutRows() {
  const [client, setClient] = useState<string | null>(null);
  const [game, setGame] = useState<string | null>(null);
  const [asked, setAsked] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    let live = true;
    void getJson<{ version?: string }>('/system/v1/builds').then((b) => live && setClient(b?.version ?? null));
    void getJson<string>('/lol-patch/v1/game-version').then((v) => live && setGame(typeof v === 'string' ? v.split('+')[0]! : null));
    return () => void (live = false);
  }, []);
  const repair = () => {
    setAsked(false);
    setSent(true);
    void request('POST', '/lol-patch/v1/products/league_of_legends/partial-repair-request').catch(() => setSent(false));
  };
  return (
    <>
      <Row name={t('stClientVersion')} desc={t('stClientVersionDesc')}>
        <span class="rlc-st-value">{client ? `${t('stLeagueClient')} ${client}${game ? ` · ${t('stGameVersion')} ${game}` : ''}` : '—'}</span>
      </Row>
      <Row name={t('stRepair')} desc={t('stRepairDesc')}>
        {sent ? (
          <span class="rlc-st-value">{t('stRepairStarted')}</span>
        ) : asked ? (
          <span class="rlc-st-confirm">
            <button type="button" class="rlc-button" data-variant="danger" onClick={repair}>
              {t('stRepairConfirm')}
            </button>
            <button type="button" class="rlc-button" data-variant="pill" onClick={() => setAsked(false)}>
              {t('cancel')}
            </button>
          </span>
        ) : (
          <button type="button" class="rlc-button" data-variant="pill" onClick={() => setAsked(true)}>
            {t('stRepairStart')}
          </button>
        )}
      </Row>
    </>
  );
}
