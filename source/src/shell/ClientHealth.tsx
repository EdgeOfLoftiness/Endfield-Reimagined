import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
import { t, type TextKey } from '../i18n';
import { formatClock } from '../screens/lobby/format';
import { enabled } from './layer';
import { reloadClient } from './reload';

type Fetcher = (url: string, init?: RequestInit) => Promise<Response>;

export const HEALTH = { graceMs: 12_000, missedMs: 20_000, stuckMs: 60_000, sickPollMs: 4_000, wellPollMs: 30_000, reloadMs: 2_500, confirmMs: 4_000 };

export const LOL_CONFIG = '/lol-client-config/v3/client-config/lol.client_settings.riotclient.disable_recovery';

export type LolConfig = 'ready' | 'missing' | null;

export interface HealthSnapshot {
  login: { state?: string; isInLoginQueue?: boolean; error?: { description?: string; errorCode?: string } } | null;
  config: { readiness?: string } | null;
  lolConfig: LolConfig;
  account: { puuid?: string } | null;
  chat: { sessionState?: string } | null;
  play: { isAvailable?: boolean; state?: string } | null;
}

export type PartKey = 'login' | 'config' | 'account' | 'friends' | 'play';

export interface HealthPart {
  key: PartKey;
  ok: boolean;
  text: string;
}

export interface Health {
  parts: HealthPart[];
  ok: boolean;
  blocking: boolean;
  missed: boolean;
  leaving: boolean;
}

const words = (s: string) => s.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ').toLowerCase();

export function healthOf(s: HealthSnapshot): Health {
  const state = s.login?.state;
  const login: HealthPart = {
    key: 'login',
    ok: state === 'SUCCEEDED',
    text: state === 'SUCCEEDED' ? 'ok' : state === 'ERROR' ? s.login?.error?.description || s.login?.error?.errorCode || 'error' : s.login?.isInLoginQueue ? 'in queue' : state === 'IN_PROGRESS' ? 'logging in' : 'no answer',
  };
  const readiness = s.config?.readiness;
  const missed = s.lolConfig === 'missing' && readiness === 'Ready' && state !== 'SUCCEEDED';
  const config: HealthPart = {
    key: 'config',
    ok: s.lolConfig === 'ready' || (s.lolConfig === null && readiness === 'Ready'),
    text: missed ? 'not received' : readiness && readiness !== 'Ready' ? words(readiness) : s.lolConfig === 'missing' ? 'not loaded' : 'no answer',
  };
  const account: HealthPart = { key: 'account', ok: !!s.account?.puuid, text: s.account?.puuid ? 'ok' : 'not loaded' };
  const chatState = s.chat?.sessionState;
  const friends: HealthPart = { key: 'friends', ok: chatState === 'loaded', text: chatState ? words(chatState) : 'no answer' };
  const flow = s.play?.state;
  const play: HealthPart = { key: 'play', ok: s.play?.isAvailable === true || flow === 'InGameFlow', text: flow === 'Patching' ? 'updating' : flow ? words(flow) : 'no answer' };
  const parts = [login, config, account, friends, play];
  return { parts, ok: parts.every((p) => p.ok), blocking: !login.ok || !config.ok || !account.ok, missed, leaving: state === 'LOGGING_OUT' };
}

async function read<T>(fetcher: Fetcher, url: string): Promise<T | null> {
  try {
    const r = await fetcher(url);
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
}

async function readLolConfig(fetcher: Fetcher): Promise<LolConfig> {
  try {
    const r = await fetcher(LOL_CONFIG);
    if (r.ok || r.status === 404) return 'ready';
    const body = (await r.json().catch(() => null)) as { message?: string } | null;
    return body?.message === 'CLIENT_CONFIG_NOT_AVAILABLE' ? 'missing' : null;
  } catch {
    return null;
  }
}

export async function snapshot(fetcher: Fetcher): Promise<HealthSnapshot> {
  const [login, config, lolConfig, account, chat, play] = await Promise.all([
    read<HealthSnapshot['login']>(fetcher, '/lol-login/v1/session'),
    read<HealthSnapshot['config']>(fetcher, '/client-config/v1/status/player'),
    readLolConfig(fetcher),
    read<HealthSnapshot['account']>(fetcher, '/lol-summoner/v1/current-summoner'),
    read<HealthSnapshot['chat']>(fetcher, '/lol-chat/v1/session'),
    read<HealthSnapshot['play']>(fetcher, '/lol-gameflow/v1/availability'),
  ]);
  return { login, config, lolConfig, account, chat, play };
}

export const clientHealth = signal<{ health: Health; sickSince: number | null; recovering: boolean } | null>(null);

const LABEL: Record<PartKey, TextKey> = { login: 'healthLogin', config: 'healthConfig', account: 'healthAccount', friends: 'healthFriends', play: 'healthPlay' };

export function useHealthWatch(fetcher: Fetcher = (u, i) => fetch(u, i), now: () => number = Date.now, reload: () => void = reloadClient): void {
  const sickSince = useRef<number | null>(null);
  const wasBlocked = useRef(false);
  useEffect(() => {
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = async () => {
      const health = healthOf(await snapshot(fetcher));
      if (!live) return;
      const at = now();
      let recovering = false;
      if (health.ok || health.leaving) {
        if (wasBlocked.current && !health.leaving) {
          recovering = true;
          setTimeout(() => live && reload(), HEALTH.reloadMs);
        }
        sickSince.current = null;
        wasBlocked.current = false;
      } else {
        sickSince.current ??= at;
        if (health.blocking && at - sickSince.current >= HEALTH.graceMs) wasBlocked.current = true;
      }
      clientHealth.value = { health, sickSince: sickSince.current, recovering };
      timer = setTimeout(() => void tick(), health.ok ? HEALTH.wellPollMs : HEALTH.sickPollMs);
    };
    void tick();
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, []);
}

function useNow(): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export function ClientHealthNotice({ fetcher = (u: string, i?: RequestInit) => fetch(u, i) }: { fetcher?: Fetcher }) {
  const now = useNow();
  const [armed, setArmed] = useState(false);
  const [dismissed, setDismissed] = useState<number | null>(null);
  useEffect(() => {
    if (!armed) return;
    const id = setTimeout(() => setArmed(false), HEALTH.confirmMs);
    return () => clearTimeout(id);
  }, [armed]);
  const state = clientHealth.value;
  if (!state) return null;
  const { health, sickSince, recovering } = state;
  if (recovering) {
    return (
      <div class="rlc-health" role="status" aria-live="polite" data-level="ok">
        <b>{t('healthBack')}</b>
        <small>{t('healthReloading')}</small>
      </div>
    );
  }
  if (health.ok || health.leaving || sickSince === null) return null;
  const sick = now - sickSince;
  if (sick < HEALTH.graceMs || dismissed === sickSince) return null;
  const missed = health.missed && sick >= HEALTH.missedMs;
  const stuck = missed || (health.blocking && sick >= HEALTH.stuckMs);
  const level = stuck ? 'stuck' : health.blocking ? 'connecting' : 'partial';
  const title: TextKey = missed ? 'healthMissed' : stuck ? 'healthStuck' : health.blocking ? 'healthConnecting' : 'healthPartial';
  const text: TextKey = missed ? 'healthMissedText' : stuck ? 'healthStuckText' : health.blocking ? 'healthConnectingText' : 'healthPartialText';
  const close = () => {
    if (!armed) return setArmed(true);
    void fetcher('/process-control/v1/process/quit', { method: 'POST' }).catch(() => undefined);
  };
  return (
    <div class="rlc-health" role="status" aria-live="polite" data-level={level}>
      <div class="rlc-health-head">
        <b>{t(title)}</b>
        <time>{formatClock(sick / 1000)}</time>
        {!health.blocking ? (
          <button type="button" class="rlc-health-x" aria-label={t('close')} title={t('close')} onClick={() => setDismissed(sickSince)}>
            ✕
          </button>
        ) : null}
      </div>
      <ul class="rlc-health-parts">
        {health.parts.map((p) => (
          <li key={p.key} data-ok={p.ok ? 'true' : 'false'}>
            <small>{t(LABEL[p.key])}</small>
            <span>{p.ok ? t('healthOk') : p.text}</span>
          </li>
        ))}
      </ul>
      <p class="rlc-health-text">{t(text)}</p>
      {stuck ? (
        <div class="rlc-health-actions">
          <button type="button" class="rlc-health-btn" title={t('healthRiotHint')} onClick={() => void (enabled.value = false)}>
            {t('healthShowRiot')}
          </button>
          <button type="button" class="rlc-health-btn" data-danger="true" onClick={close}>
            {armed ? t('healthCloseSure') : t('healthClose')}
          </button>
        </div>
      ) : null}
    </div>
  );
}
