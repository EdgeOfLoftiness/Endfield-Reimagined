import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { gameSettingInfo } from '../../endfield/gameSettings';
import { t, type TextKey } from '../../i18n';
import { request } from '../../lcu/request';
import { getJson } from '../profile/data';
import { Card, pct, Range, Row, Seg, Switch, VolumeRow } from './controls';

type Schema = Record<string, Record<string, { default: unknown }>>;
type Values = Record<string, Record<string, unknown>>;
type Input = Record<string, Record<string, unknown>>;
export interface GameData {
  schema: Schema | null;
  values: Values;
  chat: Record<string, unknown> | null;
  input: Input | null;
}
export type GameArea = 'gaudio' | 'controls' | 'hud' | 'gchat' | 'graphics' | 'keys';

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function useGameData(): [GameData, (fn: (d: GameData) => GameData) => void] {
  const [data, setData] = useState<GameData>({ schema: null, values: {}, chat: null, input: null });
  useEffect(() => {
    void getJson<Schema>('/lol-game-settings/v1/game-settings-schema').then((schema) => isRecord(schema) && setData((d) => ({ ...d, schema })));
    void getJson<Values>('/lol-game-settings/v1/game-settings').then((values) => isRecord(values) && setData((d) => ({ ...d, values })));
    void getJson<Record<string, unknown>>('/lol-chat/v1/settings').then((chat) => isRecord(chat) && setData((d) => ({ ...d, chat })));
    void getJson<Input>('/lol-game-settings/v1/input-settings').then((input) => isRecord(input) && setData((d) => ({ ...d, input })));
  }, []);
  return [data, setData];
}

export function humanize(key: string): string {
  const s = key
    .replace(/^evt/, '')
    .replace(/_?Enabled$/, '')
    .replace(/^(Enable|Show|Is|Use)(?=[A-Z])/, '')
    .replace(/_/g, ' ')
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const named = (prefix: string, key: string) => t(`${prefix}${key}` as TextKey) || humanize(key);

const settingInfo = gameSettingInfo;

export const fieldLabel = (key: string) => settingInfo(key)?.name || named('stGk_', key);
const GROUPS: Array<[GameArea, TextKey, string[]]> = [
  ['gaudio', 'stGg_audio', ['EnableAudio', 'ThemeMusic']],
  ['gaudio', 'stGg_volume', ['MasterVolume', 'MasterMute', 'MusicVolume', 'MusicMute', 'SfxVolume', 'SfxMute', 'AnnouncerVolume', 'AnnouncerMute', 'VoiceVolume', 'VoiceMute', 'PlayerVoiceVolume', 'PlayerVoiceMute', 'PingsVolume', 'PingsMute', 'NotificationsVolume', 'NotificationsMute', 'AmbienceVolume', 'AmbienceMute']],
  ['controls', 'stGg_mouse', ['GameMouseSpeed', 'CursorScale', 'CursorOverride', 'ShowCursorLocator', 'OSXMouseAcceleration', 'BindSysKeys']],
  ['controls', 'stGg_camera', ['CameraLockMode', 'MapScrollSpeed', 'KeyboardScrollSpeed', 'MiddleClickDragScrollEnabled', 'ScrollSmoothingEnabled', 'SnapCameraOnRespawn']],
  ['controls', 'stGg_attack', ['Movement Mode', 'AutoAcquireTarget', 'EnableTargetedAttackMove', 'TargetChampionsOnlyAsToggle', 'PredictMovement']],
  ['controls', 'stGg_cast', ['SmartCastOnKeyRelease', 'SmartCastWithIndicator_CastWhenNewSpellSelected', 'ClampCastTargetLocationWithinMaxRange', 'DisableHudSpellClick']],
  ['hud', 'stGg_layout', ['GlobalScale', 'ShowTeamFramesOnLeft', 'MirroredScoreboard', 'AutoDisplayTarget', 'ObjectiveVoteScale', 'EternalsMilestoneDisplayMode']],
  ['hud', 'stGg_minimap', ['MinimapScale', 'FlipMiniMap', 'MinimapMoveSelf', 'MinimapEnableAllTimers', 'ShowNeutralCamps', 'ShowOffScreenPointsOfInterest', 'RecommendJunglePaths']],
  ['hud', 'stGg_names', ['DrawHealthBars', 'ShowSummonerNames', 'ShowSummonerNamesInScoreboard', 'HidePlayerNames', 'RelativeTeamColors']],
  ['hud', 'stGg_spells', ['NumericCooldownFormat', 'ShowSpellCosts', 'ShowSpellRecommendations', 'ShowAttackRadius', 'ShowTurretRangeIndicators', 'EnableLineMissileVis']],
  ['hud', 'stGg_combat', []],
  ['hud', 'stGg_alerts', ['FlashScreenWhenDamaged', 'FlashScreenWhenStunned', 'LossOfControlEnabled', 'ShowSlows']],
  ['gchat', 'stGg_chat', ['ChatChannelVisibility', 'ChatScale', 'ShowAlliedChat', 'ShowAllChannelChat', 'ShowTimestamps']],
  ['gchat', 'stGg_emotes', ['EmotePopupUIDisplayMode', 'EmoteSize', 'HideEnemySummonerEmotes', 'HideReciprocityFist']],
  ['gchat', 'stGg_voice', ['ShowVoiceChatHalos', 'ShowVoicePanelWithScoreboard']],
  ['graphics', 'stGg_window', ['WindowMode', 'WaitForVerticalSync']],
  ['graphics', 'stGg_effects', ['HideEyeCandy', 'ShowGodray', 'EnableHUDAnimations']],
  ['hud', 'stGg_other', []],
  ['controls', 'stGg_other', []],
];
const BY_CATEGORY: Record<string, [GameArea, TextKey]> = {
  Volume: ['gaudio', 'stGg_volume'],
  FloatingText: ['hud', 'stGg_combat'],
  LossOfControl: ['hud', 'stGg_alerts'],
  Voice: ['gchat', 'stGg_voice'],
  Performance: ['graphics', 'stGg_effects'],
  HUD: ['hud', 'stGg_other'],
};

export function placeOf(cat: string, key: string): [GameArea, TextKey] {
  const group = GROUPS.find(([, , keys]) => keys.includes(key));
  return group ? [group[0], group[1]] : (BY_CATEGORY[cat] ?? ['controls', 'stGg_other']);
}

const ENUMS: Record<string, TextKey[]> = { WindowMode: ['stWin0', 'stWin1', 'stWin2'] };

const CHAT_ROWS: Record<'notif' | 'chat', Array<{ key: string; name: TextKey; desc?: TextKey; invert?: boolean }>> = {
  notif: [
    { key: 'friendRequestToastsDisabled', name: 'stChatFriendToasts', desc: 'stChatFriendToastsDesc', invert: true },
    { key: 'messageNotificationsEnabled', name: 'stChatMsgToasts', desc: 'stChatMsgToastsDesc' },
  ],
  chat: [
    { key: 'chatGroupOffline', name: 'stChatOffline', desc: 'stChatOfflineDesc' },
    { key: 'showWhenTypingEnabled', name: 'stChatTyping' },
    { key: 'linkClickWarningEnabled', name: 'stChatLinks' },
    { key: 'chatFilterDisabled', name: 'stChatFilter', desc: 'stChatFilterDesc', invert: true },
  ],
};

const BINDS = ['evtCastSpell1', 'evtCastSpell2', 'evtCastSpell3', 'evtCastSpell4', 'evtCastAvatarSpell1', 'evtCastAvatarSpell2', 'evtCastRoleBound', 'evtUseItem1', 'evtUseItem2', 'evtUseItem3', 'evtUseItem4', 'evtUseItem5', 'evtUseItem6', 'evtUseVisionItem', 'evtUseItem7', 'evtOpenShop', 'evtHoldShowScoreBoard', 'evtCameraLockToggle', 'evtPlayerAttackMove', 'evtPlayerStopPosition', 'evtPlayerHoldPosition', 'evtPlayerPingCursor', 'evtSelectSelf', 'evtShowCharacterMenu', 'evtChatHistory', 'evtSysMenu'];
const bindLabel = (evt: string) => named('stKb_', evt);

export function formatBind(raw: unknown): string {
  if (typeof raw !== 'string') return t('stUnbound');
  const alts = raw
    .split(',')
    .map((alt) => [...alt.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]!).filter((k) => k !== '<Unbound>'))
    .filter((keys) => keys.length)
    .map((keys) => keys.map((k) => (k.length === 1 ? k.toUpperCase() : k.replace(/^Button (\d)$/, 'Mouse $1'))).join(' + '));
  return alts.length ? alts.join(' / ') : t('stUnbound');
}

type Field = [cat: string, key: string, def: unknown];

export function sectionsOf(data: GameData, area: GameArea): Array<[TextKey, Field[]]> {
  if (!data.schema) return [];
  const out = new Map<TextKey, Field[]>();
  for (const [g, section] of GROUPS) if (g === area && !out.has(section)) out.set(section, []);
  for (const [cat, fields] of Object.entries(data.schema))
    for (const [key, def] of Object.entries(fields ?? {})) {
      const [a, section] = placeOf(cat, key);
      if (a === area) out.get(section)?.push([cat, key, def?.default]);
    }
  const rank = (key: string) => {
    const group = GROUPS.find(([, , keys]) => keys.includes(key));
    return group ? group[2].indexOf(key) : 999;
  };
  return [...out.entries()].filter(([, list]) => list.length).map(([section, list]) => [section, list.map((f, i) => [f, i] as const).sort((x, y) => rank(x[0][1]) - rank(y[0][1]) || x[1] - y[1]).map(([f]) => f)]);
}

function revert(el: HTMLInputElement, previous: unknown) {
  if (el.type === 'checkbox') el.checked = previous === true;
  else el.value = String(previous);
}

export function GameFields({ data, setData, area }: { data: GameData; setData: (fn: (d: GameData) => GameData) => void; area: GameArea }) {
  const { schema, values } = data;
  if (!schema) return <p class="rlc-muted">{t('stPeekLoading')}</p>;
  const save = async (cat: string, key: string, value: unknown, el?: HTMLInputElement) => {
    const previous = values[cat]?.[key] ?? schema[cat]?.[key]?.default;
    try {
      await request('PATCH', '/lol-game-settings/v1/game-settings', { [cat]: { [key]: value } });
      await request('POST', '/lol-game-settings/v1/save');
      setData((d) => ({ ...d, values: { ...d.values, [cat]: { ...(d.values[cat] ?? {}), [key]: value } } }));
    } catch {
      if (el) revert(el, previous);
    }
  };
  return (
    <>
      {sectionsOf(data, area).map(([section, list]) => (
        <Card key={section} title={t(section)} data-card={section}>
          {list.map(([cat, key, def]) => {
            const name = fieldLabel(key);
            const info = settingInfo(key);
            const current = values[cat]?.[key] ?? def;
            const dataKey = `${cat}.${key}`;
            const muteKey = key.endsWith('Volume') ? `${key.slice(0, -6)}Mute` : null;
            if (key.endsWith('Mute') && typeof schema[cat]?.[`${key.slice(0, -4)}Volume`]?.default === 'number') return null;
            if (muteKey && typeof def === 'number' && typeof schema[cat]?.[muteKey]?.default === 'boolean') {
              const muted = (values[cat]?.[muteKey] ?? schema[cat]![muteKey]!.default) === true;
              return <VolumeRow key={key} name={name} desc={info?.desc} dataKey={dataKey} muted={muted} value={Number(current)} max={def > 1 || Number(current) > 1 ? 100 : 1} onMute={(m) => void save(cat, muteKey, m)} onChange={(v, el) => void save(cat, key, v, el)} />;
            }
            if (typeof def === 'boolean')
              return (
                <Row key={key} name={name} desc={info?.desc}>
                  <Switch label={name} dataKey={dataKey} checked={current === true} onChange={(on, el) => void save(cat, key, on, el)} />
                </Row>
              );
            if (typeof def !== 'number') return null;
            const options: Array<[number, string]> | undefined = info?.options ?? ENUMS[key]?.map((k, i): [number, string] => [i, t(k)]);
            if (options)
              return (
                <Row key={key} name={name} desc={info?.desc}>
                  <Seg label={name} dataKey={dataKey} value={Number(current)} options={options} onPick={(v) => void save(cat, key, v)} />
                </Row>
              );
            if (info?.slider || !Number.isInteger(def) || /(Volume|Scale)$/.test(key)) {
              const n = Number(current);
              const s = info?.slider;
              const max = s ? s.max(n) : def > 1 || n > 1 ? 100 : 1;
              return (
                <Row key={key} name={name} desc={info?.desc}>
                  <Range
                    label={name}
                    dataKey={dataKey}
                    value={n}
                    min={s ? s.min : 0}
                    max={max}
                    step={s ? s.step : max === 1 ? 0.01 : 1}
                    text={s ? s.text(n) : max === 1 ? pct(n) : String(Math.round(n))}
                    onChange={(v, el) => void save(cat, key, v, el)}
                  />
                </Row>
              );
            }
            return (
              <Row key={key} name={name} desc={info?.desc}>
                <input
                  type="number"
                  class="rlc-st-number"
                  aria-label={name}
                  data-key={dataKey}
                  value={Number(current)}
                  step={1}
                  onChange={(e) => {
                    const raw = e.currentTarget.value.trim();
                    const n = Number(raw);
                    if (raw === '' || !Number.isFinite(n)) return void (e.currentTarget.value = String(current));
                    void save(cat, key, Math.round(n), e.currentTarget);
                  }}
                />
              </Row>
            );
          })}
        </Card>
      ))}
    </>
  );
}

export function ChatRows({ data, setData, area, title, children }: { data: GameData; setData: (fn: (d: GameData) => GameData) => void; area: 'notif' | 'chat'; title: string; children?: ComponentChildren }) {
  const chat = data.chat;
  const rows = CHAT_ROWS[area].filter((r) => chat && typeof chat[r.key] === 'boolean');
  if (!chat || !rows.length) return children ? <Card title={title}>{children}</Card> : null;
  const save = async (key: string, value: boolean, el: HTMLInputElement, invert: boolean) => {
    const previous = chat[key];
    try {
      await request('PUT', '/lol-chat/v1/settings', { ...chat, [key]: value });
      setData((d) => ({ ...d, chat: { ...(d.chat ?? {}), [key]: value } }));
    } catch {
      el.checked = (previous === true) !== invert;
    }
  };
  return (
    <Card title={title}>
      {rows.map((r) => (
        <Row key={r.key} name={t(r.name)} desc={r.desc ? t(r.desc) : undefined}>
          <input
            type="checkbox"
            role="switch"
            class="rlc-st-switch"
            aria-label={t(r.name)}
            data-key={`chat.${r.key}`}
            checked={(chat[r.key] === true) !== !!r.invert}
            onChange={(e) => void save(r.key, e.currentTarget.checked !== !!r.invert, e.currentTarget, !!r.invert)}
          />
        </Row>
      ))}
      {children}
    </Card>
  );
}

export function KeysArea({ data, setData }: { data: GameData; setData: (fn: (d: GameData) => GameData) => void }) {
  const input = data.input;
  if (!input) return <p class="rlc-muted">{t('stPeekLoading')}</p>;
  const quick = Object.entries(input.Quickbinds ?? {}).filter(([, v]) => typeof v === 'boolean');
  const save = async (key: string, value: boolean, el: HTMLInputElement) => {
    try {
      await request('PATCH', '/lol-game-settings/v1/input-settings', { Quickbinds: { [key]: value } });
      await request('POST', '/lol-game-settings/v1/save');
      setData((d) => ({ ...d, input: { ...(d.input ?? {}), Quickbinds: { ...(d.input?.Quickbinds ?? {}), [key]: value } } }));
    } catch {
      el.checked = !value;
    }
  };
  const bind = (evt: string) => input.GameEvents?.[evt] ?? input.HUDEvents?.[evt];
  return (
    <>
      {quick.length ? (
        <Card title={t('stQuickcast')}>
          <p class="rlc-muted">{t('stQuickcastDesc')}</p>
          {quick.map(([key, on]) => {
            const evt = key.replace(/smart$/, '');
            const name = bindLabel(evt);
            return (
              <Row key={key} name={name}>
                <span class="rlc-st-key">{formatBind(bind(evt))}</span>
                <Switch label={`${t('stQuickcast')}: ${name}`} dataKey={`Quickbinds.${key}`} checked={on === true} onChange={(v, el) => void save(key, v, el)} />
              </Row>
            );
          })}
        </Card>
      ) : null}
      <Card title={t('stBinds')}>
        <p class="rlc-muted">{t('stBindsNote')}</p>
        {BINDS.filter((evt) => bind(evt) !== undefined).map((evt) => (
          <Row key={evt} name={bindLabel(evt)}>
            <span class="rlc-st-key">{formatBind(bind(evt))}</span>
          </Row>
        ))}
      </Card>
    </>
  );
}
