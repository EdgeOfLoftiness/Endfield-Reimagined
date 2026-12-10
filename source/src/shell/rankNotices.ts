import { signal } from '@preact/signals';
import { classify, closeCelebration, plainText, pushCelebration, resolveCelebration, type CelebrationData, type CelebrationKind } from './celebrations';
import { enabled } from './layer';

export const RANK_TIERS = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'];
export const APEX_TIERS = ['MASTER', 'GRANDMASTER', 'CHALLENGER'];
export const RANK_QUEUES = ['RANKED_SOLO_5x5', 'RANKED_FLEX_SR'];
export const NOTIFICATIONS = '/lol-ranked/v1/notifications';
export const TOAST_MS = 7000;
export const TOAST_HOLD_MS = 12000;

export interface RankNotification {
  id?: number | string;
  notifyReason?: string;
  displayType?: string;
  queueType?: string;
  tier?: string;
  division?: string;
  leaguePoints?: number;
}

export interface RankCeremony {
  key: string;
  kind: 'promoted' | 'placed';
  tier: string;
  division: string;
  queueType: string;
  from: string | null;
  leaguePoints: number | null;
  preview: boolean;
}

export interface RankToast {
  key: string;
  tier: string;
  title: string;
  details: string;
  muted: boolean;
  icon?: string;
  hold?: boolean;
}

export interface ToastHooks {
  click?: () => void;
  close?: (clicked: boolean) => void;
}

export const rankCeremonies = signal<RankCeremony[]>([]);
export const rankToasts = signal<RankToast[]>([]);

const closers = new Map<string, () => void>();
const toastHooks = new Map<string, ToastHooks>();
let serial = 0;

export function previousTier(tier: string, division: string | undefined): string | null {
  const at = RANK_TIERS.indexOf(tier);
  if (at <= 0) return null;
  return APEX_TIERS.includes(tier) || division === 'IV' ? (RANK_TIERS[at - 1] ?? null) : null;
}

export function ceremonyOf(n: RankNotification | null | undefined): Omit<RankCeremony, 'key' | 'preview'> | null {
  const tier = String(n?.tier ?? '').toUpperCase();
  const queueType = String(n?.queueType ?? '');
  if (!n || !RANK_TIERS.includes(tier) || !RANK_QUEUES.includes(queueType)) return null;
  const division = String(n.division ?? 'NA').toUpperCase();
  const leaguePoints = typeof n.leaguePoints === 'number' && Number.isFinite(n.leaguePoints) ? n.leaguePoints : null;
  if (n.notifyReason === 'LEAGUE_PROMOTED') return { kind: 'promoted', tier, division, queueType, from: previousTier(tier, division), leaguePoints };
  if (n.notifyReason === 'COMPLETED_PROVISIONALS') return { kind: 'placed', tier, division, queueType, from: null, leaguePoints };
  return null;
}

export function noticeId(id: unknown): string | null {
  const m = typeof id === 'string' ? /^leagues-notification-(.+)$/.exec(id) : null;
  return m ? (m[1] ?? null) : null;
}

interface ToastEntry {
  data?: { title?: unknown; details?: unknown; iconElement?: unknown; isMuted?: unknown };
}

export function toastOf(entry: unknown): Omit<RankToast, 'key'> | null {
  const data = (entry as ToastEntry | null)?.data;
  const icon = data?.iconElement as Element | null | undefined;
  if (!data || !icon || typeof icon.querySelector !== 'function') return null;
  const emblem = icon.matches?.('lol-regalia-emblem-element') ? icon : icon.querySelector('lol-regalia-emblem-element');
  const tier = String(emblem?.getAttribute('ranked-tier') ?? '').toUpperCase();
  const title = typeof data.title === 'string' ? data.title.trim() : '';
  if (!RANK_TIERS.includes(tier) || !title) return null;
  return { tier, title, details: typeof data.details === 'string' ? data.details.trim() : '', muted: data.isMuted === true };
}

export async function findNotification(id: string, fetcher: typeof fetch = (u, i) => fetch(u, i)): Promise<RankNotification | null> {
  try {
    const r = await fetcher(NOTIFICATIONS);
    const list: unknown = r.ok ? await r.json() : null;
    return Array.isArray(list) ? ((list as RankNotification[]).find((n) => String(n?.id) === id) ?? null) : null;
  } catch {
    return null;
  }
}

export function acknowledge(id: string, fetcher: typeof fetch = (u, i) => fetch(u, i)): Promise<void> {
  return fetcher(`${NOTIFICATIONS}/${encodeURIComponent(id)}/acknowledge`, { method: 'POST' }).then(
    () => undefined,
    () => undefined,
  );
}

export function pushCeremony(c: Omit<RankCeremony, 'key' | 'preview'>, onClose?: () => void, preview = false): string {
  const key = `c${++serial}`;
  if (onClose) closers.set(key, onClose);
  rankCeremonies.value = [...rankCeremonies.value, { ...c, key, preview }];
  return key;
}

export function closeCeremony(key: string): void {
  if (!rankCeremonies.value.some((c) => c.key === key)) return;
  rankCeremonies.value = rankCeremonies.value.filter((c) => c.key !== key);
  const done = closers.get(key);
  closers.delete(key);
  done?.();
}

export function pushToast(toast: Omit<RankToast, 'key'>, hooks?: ToastHooks): string {
  const key = `t${++serial}`;
  if (hooks) toastHooks.set(key, hooks);
  rankToasts.value = [...rankToasts.value, { ...toast, key }];
  return key;
}

export function closeToast(key: string, clicked = false): void {
  if (!rankToasts.value.some((x) => x.key === key)) return;
  rankToasts.value = rankToasts.value.filter((x) => x.key !== key);
  const hooks = toastHooks.get(key);
  toastHooks.delete(key);
  try {
    if (clicked) hooks?.click?.();
    hooks?.close?.(clicked);
  } catch (e) {
    console.error('[rlc]', e);
  }
}

const PLAIN_TOASTS = ['DialogToastCelebration', 'ToastCelebration'];

interface PlainToastEntry {
  type?: unknown;
  timing?: unknown;
  data?: { title?: unknown; details?: unknown; iconUrl?: unknown; backgroundImageUrl?: unknown; isMuted?: unknown };
}

export function plainToastOf(entry: unknown): Omit<RankToast, 'key'> | null {
  const e = entry as PlainToastEntry | null;
  const data = e?.data;
  if (!data || typeof data !== 'object') return null;
  if (e.type !== undefined && e.type !== null && !(typeof e.type === 'string' && PLAIN_TOASTS.includes(e.type))) return null;
  const title = plainText(data.title);
  if (!title) return null;
  const icon = [data.iconUrl, data.backgroundImageUrl].find((u): u is string => typeof u === 'string' && u.trim() !== '');
  return { tier: '', title, details: plainText(data.details), muted: data.isMuted === true, icon, hold: typeof e.timing === 'string' && e.timing.toUpperCase() === 'INFINITE' };
}

export function resetRankNotices(): void {
  rankCeremonies.value = [];
  rankToasts.value = [];
  closers.clear();
  toastHooks.clear();
}

interface VignetteEntry {
  id?: unknown;
  onClick?: (this: VignetteEntry) => void;
  onRemove?: (this: VignetteEntry, why?: { type: string }) => void;
}

interface ToastEntryHooks {
  onClick?: (this: ToastEntryHooks) => void;
  onRemove?: (this: ToastEntryHooks, why?: { type: string }) => void;
}

interface CelebrationManager {
  add(entry: unknown): unknown;
  remove?(entry: unknown, other?: unknown): unknown;
  __efRank?: boolean;
}

const isManager = (m: unknown): m is CelebrationManager => !!m && typeof (m as CelebrationManager).add === 'function';

function managerOf(api: unknown, getter: 'getVignetteCelebrationManager' | 'getToastCelebrationManager'): CelebrationManager | null {
  const get = (api as Record<string, unknown> | null)?.[getter];
  if (typeof get !== 'function') return null;
  try {
    const m: unknown = get.call(api);
    return isManager(m) && !m.__efRank ? m : null;
  } catch {
    return null;
  }
}

export interface RankRouting {
  active?: () => boolean;
  find?: (id: string) => Promise<RankNotification | null>;
  ack?: (id: string) => Promise<void>;
  resolve?: (kind: CelebrationKind, entry: unknown) => Promise<(CelebrationData & { title: string; detail: string }) | null>;
}

export function routeRankNotices(api: unknown, { active = () => enabled.peek(), find = findNotification, ack = acknowledge, resolve = resolveCelebration }: RankRouting = {}): number {
  let routed = 0;
  const vignettes = managerOf(api, 'getVignetteCelebrationManager');
  if (vignettes) {
    const add = vignettes.add;
    const remove = vignettes.remove;
    const ours = new Map<string, string>();
    const others = new Map<unknown, string>();
    const finish = (entry: VignetteEntry): void => {
      try {
        entry.onClick?.();
      } catch (e) {
        console.error('[rlc]', e);
      }
      others.delete(entry);
      try {
        entry.onRemove?.({ type: 'dismissed' });
      } catch (e) {
        console.error('[rlc]', e);
      }
    };
    const settle = (entry: VignetteEntry, id: string): void => {
      let own = false;
      try {
        if (typeof entry.onClick === 'function') {
          entry.onClick();
          own = true;
        }
      } catch (e) {
        console.error('[rlc]', e);
      }
      if (!own) void ack(id);
      ours.delete(id);
      try {
        entry.onRemove?.();
      } catch (e) {
        console.error('[rlc]', e);
      }
    };
    vignettes.add = function (this: CelebrationManager, entry: unknown) {
      const id = noticeId((entry as VignetteEntry | null)?.id);
      if (!active()) return add.call(this, entry);
      const riot = () => {
        try {
          add.call(vignettes, entry);
        } catch (e) {
          console.error('[rlc]', e);
        }
      };
      if (id === null) {
        const kind = classify(entry);
        if (!kind) return add.call(this, entry);
        void resolve(kind, entry).then((c) => {
          if (!c || !active()) return riot();
          others.set(entry, pushCelebration(c, () => finish(entry as VignetteEntry)));
        }, riot);
        return entry;
      }
      void find(id).then((n) => {
        const c = active() ? ceremonyOf(n) : null;
        if (!c) return riot();
        ours.set(id, pushCeremony(c, () => settle(entry as VignetteEntry, id)));
      }, riot);
      return entry;
    };
    if (typeof remove === 'function') {
      vignettes.remove = function (this: CelebrationManager, entry: unknown, other?: unknown) {
        const id = noticeId((entry as VignetteEntry | null)?.id);
        const key = id === null ? undefined : ours.get(id);
        if (key !== undefined) {
          closeCeremony(key);
          return undefined;
        }
        const mine = others.get(entry);
        if (mine === undefined) return remove.call(this, entry, other);
        closeCelebration(mine);
        if (typeof other === 'function') (other as (why: { type: string }) => void)({ type: 'managed' });
        return undefined;
      };
    }
    vignettes.__efRank = true;
    routed++;
  }
  const toasts = managerOf(api, 'getToastCelebrationManager');
  if (toasts) {
    const add = toasts.add;
    toasts.add = function (this: CelebrationManager, entry: unknown) {
      if (!active()) return add.call(this, entry);
      const toast = toastOf(entry);
      if (toast) {
        pushToast(toast);
        return entry;
      }
      const plain = plainToastOf(entry);
      if (!plain) return add.call(this, entry);
      const hooks = entry as ToastEntryHooks;
      pushToast(plain, {
        click: () => hooks.onClick?.(),
        close: (clicked) => hooks.onRemove?.({ type: clicked ? 'dismissed' : 'timeout' }),
      });
      return entry;
    };
    toasts.__efRank = true;
    routed++;
  }
  return routed;
}

interface RankedStats {
  queueMap?: Record<string, { tier?: string; division?: string; leaguePoints?: number } | undefined>;
}

const SAMPLE = { tier: 'GOLD', division: 'IV', leaguePoints: 0 };
export const PREVIEW_CEREMONY = { kind: 'promoted', tier: 'CHALLENGER', division: 'NA', from: 'GRANDMASTER', leaguePoints: 0 } as const;

export function previewRank(stats: RankedStats | null | undefined): { tier: string; division: string; queueType: string; leaguePoints: number } {
  for (const queueType of RANK_QUEUES) {
    const q = stats?.queueMap?.[queueType];
    const tier = String(q?.tier ?? '').toUpperCase();
    if (RANK_TIERS.includes(tier)) return { tier, division: String(q?.division ?? 'NA').toUpperCase(), queueType, leaguePoints: q?.leaguePoints ?? 0 };
  }
  return { ...SAMPLE, queueType: 'RANKED_SOLO_5x5' };
}

export async function previewRankNotice(kind: 'ceremony' | 'toast', title: (tier: string, division: string) => string, details: (queueType: string) => string): Promise<void> {
  let stats: RankedStats | null = null;
  try {
    const r = await fetch('/lol-ranked/v1/current-ranked-stats');
    stats = r.ok ? ((await r.json()) as RankedStats) : null;
  } catch {
    stats = null;
  }
  const rank = previewRank(stats);
  if (kind === 'toast') {
    if (rankToasts.value.length) return;
    pushToast({ tier: rank.tier, title: title(rank.tier, rank.division), details: details(rank.queueType), muted: false });
    return;
  }
  if (rankCeremonies.value.length) return;
  pushCeremony({ ...PREVIEW_CEREMONY, queueType: rank.queueType }, undefined, true);
}
