import { signal } from '@preact/signals';

export type CelebrationKind = 'mastery' | 'honor' | 'challenge';
export type HonorAction = 'levelup' | 'unlock' | 'checkpoint';

export type CelebrationData =
  | { kind: 'mastery'; championId: number; level: number }
  | { kind: 'honor'; level: number; checkpoint: number; action: HonorAction }
  | { kind: 'challenge'; rank: string };

export type Celebration = CelebrationData & { key: string; title: string; detail: string; preview: boolean };

export const MASTERY_NOTIFICATIONS = '/lol-champion-mastery/v1/notifications';
export const HONOR_CHANGE = '/lol-honor-v2/v1/level-change';
export const HONOR_MAIL = '/lol-honor-v2/v1/level-change-notifications';
export const CHALLENGE_SUMMARY = '/lol-challenges/v1/summary-player-data/local-player';
export const CHALLENGE_RANKS = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'DIAMOND', 'MASTER', 'GRANDMASTER', 'CHALLENGER'];
export const HONOR_MAX = 5;
export const MASTERY_PLATE = 10;

export const celebrations = signal<Celebration[]>([]);

const closers = new Map<string, () => void>();
let serial = 0;

interface VignetteData {
  header?: { title?: unknown; titleSubtext?: unknown };
  backgroundImageUrl?: unknown;
  backgroundVideoUrl?: unknown;
}

const dataOf = (entry: unknown): VignetteData | null => {
  const data = (entry as { data?: unknown } | null)?.data;
  return data && typeof data === 'object' ? (data as VignetteData) : null;
};

export function plainText(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export function classify(entry: unknown): CelebrationKind | null {
  const data = dataOf(entry);
  if (!data) return null;
  const art = `${typeof data.backgroundVideoUrl === 'string' ? data.backgroundVideoUrl : ''} ${typeof data.backgroundImageUrl === 'string' ? data.backgroundImageUrl : ''}`.toLowerCase();
  if (art.includes('/champion-mastery/')) return 'mastery';
  if (art.includes('/honor/celebration/background')) return 'honor';
  if (art.includes('/challenges-shared/vgn_crs_bg')) return 'challenge';
  return null;
}

export function headerOf(entry: unknown): { title: string; detail: string } {
  const header = dataOf(entry)?.header;
  return { title: plainText(header?.title), detail: plainText(header?.titleSubtext) };
}

const whole = (value: unknown): number | null => (typeof value === 'number' && Number.isInteger(value) ? value : null);

interface MasteryNotification {
  championId?: unknown;
  championLevel?: unknown;
  championLevelUp?: unknown;
}

export function masteryOf(payload: unknown): Extract<CelebrationData, { kind: 'mastery' }> | null {
  const list = (Array.isArray(payload) ? payload : [payload]) as (MasteryNotification | null)[];
  for (let n = list.length - 1; n >= 0; n--) {
    const item = list[n];
    const championId = whole(item?.championId);
    const level = whole(item?.championLevel);
    if (item?.championLevelUp === true && championId !== null && championId > 0 && level !== null && level > 1) return { kind: 'mastery', championId, level };
  }
  return null;
}

const HONOR_ACTIONS: Record<string, HonorAction> = {
  LEVEL_UP: 'levelup',
  RECLIMB_LEVEL_UP: 'levelup',
  REWARDS_UNLOCKED: 'unlock',
  CHECKPOINT_REACHED: 'checkpoint',
  RECLIMB_CHECKPOINT_REACHED: 'checkpoint',
};

interface HonorChange {
  actionType?: unknown;
  currentState?: { level?: unknown; checkpoint?: unknown } | null;
}

export function honorOf(payload: unknown): Extract<CelebrationData, { kind: 'honor' }> | null {
  const change = payload as HonorChange | null;
  const action = typeof change?.actionType === 'string' ? HONOR_ACTIONS[change.actionType] : undefined;
  const level = whole(change?.currentState?.level);
  if (!action || level === null || level < 0 || level > HONOR_MAX) return null;
  const checkpoint = Math.min(3, Math.max(0, whole(change?.currentState?.checkpoint) ?? 0));
  if (action === 'checkpoint' && checkpoint < 1) return null;
  return { kind: 'honor', level, checkpoint, action };
}

export function honorMailOf(payload: unknown): Extract<CelebrationData, { kind: 'honor' }> | null {
  if (!Array.isArray(payload)) return null;
  for (const mail of payload as ({ message?: unknown } | null)[]) {
    if (typeof mail?.message !== 'string') continue;
    try {
      const found = honorOf(JSON.parse(mail.message));
      if (found) return found;
    } catch {
      continue;
    }
  }
  return null;
}

export function challengeRank(text: unknown): string | null {
  const upper = typeof text === 'string' ? text.toUpperCase() : '';
  if (!upper) return null;
  return [...CHALLENGE_RANKS].sort((a, b) => b.length - a.length).find((rank) => new RegExp(`(^|[^A-Z])${rank}([^A-Z]|$)`).test(upper)) ?? null;
}

export function challengeOf(title: string, summary: unknown): Extract<CelebrationData, { kind: 'challenge' }> | null {
  const rank = challengeRank(title) ?? challengeRank((summary as { overallChallengeLevel?: unknown } | null)?.overallChallengeLevel);
  return rank ? { kind: 'challenge', rank } : null;
}

type Fetcher = typeof fetch;

async function read(url: string, fetcher: Fetcher): Promise<unknown> {
  try {
    const r = await fetcher(url);
    return r.ok ? ((await r.json()) as unknown) : null;
  } catch {
    return null;
  }
}

export async function resolveCelebration(kind: CelebrationKind, entry: unknown, fetcher: Fetcher = (u, i) => fetch(u, i)): Promise<(CelebrationData & { title: string; detail: string }) | null> {
  const header = headerOf(entry);
  let found: CelebrationData | null = null;
  if (kind === 'mastery') found = masteryOf(await read(MASTERY_NOTIFICATIONS, fetcher));
  else if (kind === 'honor') found = honorOf(await read(HONOR_CHANGE, fetcher)) ?? honorMailOf(await read(HONOR_MAIL, fetcher));
  else found = challengeOf(header.title, challengeRank(header.title) ? null : await read(CHALLENGE_SUMMARY, fetcher));
  return found ? { ...found, ...header } : null;
}

export function pushCelebration(c: CelebrationData & { title: string; detail: string }, onClose?: () => void, preview = false): string {
  const key = `e${++serial}`;
  if (onClose) closers.set(key, onClose);
  celebrations.value = [...celebrations.value, { ...c, key, preview }];
  return key;
}

export function closeCelebration(key: string): void {
  if (!celebrations.value.some((c) => c.key === key)) return;
  celebrations.value = celebrations.value.filter((c) => c.key !== key);
  const done = closers.get(key);
  closers.delete(key);
  done?.();
}

export function resetCelebrations(): void {
  celebrations.value = [];
  closers.clear();
}

interface MasteryEntry {
  championId?: unknown;
  championPoints?: unknown;
}

export function topChampion(payload: unknown): number | null {
  if (!Array.isArray(payload)) return null;
  let best: { id: number; points: number } | null = null;
  for (const item of payload as (MasteryEntry | null)[]) {
    const id = whole(item?.championId);
    const points = typeof item?.championPoints === 'number' ? item.championPoints : 0;
    if (id !== null && id > 0 && (!best || points > best.points)) best = { id, points };
  }
  return best?.id ?? null;
}

export const PREVIEW_CHAMPION = 202;
export const PREVIEWS: Record<CelebrationKind, CelebrationData> = {
  mastery: { kind: 'mastery', championId: PREVIEW_CHAMPION, level: 10 },
  honor: { kind: 'honor', level: 5, checkpoint: 0, action: 'levelup' },
  challenge: { kind: 'challenge', rank: 'CHALLENGER' },
};

export async function previewCelebration(kind: CelebrationKind, fetcher: Fetcher = (u, i) => fetch(u, i)): Promise<void> {
  if (celebrations.value.length) return;
  let sample = PREVIEWS[kind];
  if (sample.kind === 'mastery') {
    const mine = topChampion(await read('/lol-champion-mastery/v1/local-player/champion-mastery', fetcher));
    if (mine !== null) sample = { ...sample, championId: mine };
  }
  if (celebrations.value.length) return;
  pushCelebration({ ...sample, title: '', detail: '' }, undefined, true);
}
