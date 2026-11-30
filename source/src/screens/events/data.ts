import type { TextKey } from '../../i18n';
import type { Lcu } from '../../lcu';
import { request } from '../../lcu/request';
import { choiceOf, selectChoice, type Choice, type RewardGrant as Grant } from '../../shell/overlays/Rewards';

export type { Choice, Grant };

export const getJson = async <T,>(url: string): Promise<T | null> => {
  try {
    const r = await fetch(url);
    return r.ok ? ((await r.json()) as T) : null;
  } catch {
    return null;
  }
};

export interface Reward {
  name: string;
  description: string;
  icon: string;
  kind?: TextKey;
  premium: boolean;
  claimed: boolean;
  locked: boolean;
  ready: boolean;
  choice?: Choice;
}

export type RewardState = 'claimed' | 'ready' | 'pass' | 'level';
export const rewardState = (r: Reward): RewardState => (r.claimed ? 'claimed' : r.ready ? 'ready' : r.locked ? 'pass' : 'level');
export interface Level { level: number; free?: Reward; premium?: Reward }
export interface Pass {
  id: string;
  name: string;
  endsAt: number | null;
  background: string | null;
  level: number;
  xp: number;
  xpTotal: number;
  levels: Level[];
  xpIcon?: string;
  purchased: boolean;
  buyable: boolean;
  unclaimed: number;
}

export interface HubEvent {
  eventId: string;
  eventInfo: {
    eventName: string; localizedShortName?: string; eventType: string; seasonPassSubType?: string; startDate: string; endDate: string; progressEndDate?: string;
    isPassPurchased: boolean; unclaimedRewardCount: number; eventPassBundles?: unknown[];
  };
}
interface RewardOption {
  rewardGroupId?: string; headerType: string; rewardName: string; rewardDescription: string; thumbIconPath: string; splashImagePath?: string;
  rewardInventoryTypes?: string[]; state: string;
}
export interface TrackItem { threshold: string; rewardOptions: RewardOption[] }
export interface TrackProgress { level: number; currentLevelXP: number; totalLevelXP: number; totalLevels: number }

const KINDS: Record<string, TextKey> = {
  SUMMONER_ICON: 'evKindIcon', EMOTE: 'evKindEmote', CURRENCY: 'evKindCurrency', HEXTECH_CRAFTING: 'evKindLoot', CHAMPION_PERMANENT: 'evKindChampion',
  CHAMPION_SKIN: 'evKindSkin', REGALIA_BANNER: 'evKindBanner', ACHIEVEMENT_TITLE: 'evKindTitle', TFT_COMPANION: 'evKindTactician',
};

export const activeEvents = (events: HubEvent[], now = Date.now()) =>
  events.filter((e) => !['kActivityCenterMilestones', 'kDemaciaPass'].includes(e.eventInfo.eventType) && Date.parse(e.eventInfo.startDate) <= now && now < Date.parse(e.eventInfo.endDate));

export const menuEvents = (events: HubEvent[], nav: Array<{ activeEventId?: string }> | null) =>
  Array.isArray(nav) ? nav.map((b) => events.find((e) => e.eventId === b.activeEventId)).filter((e): e is HubEvent => !!e) : activeEvents(events);

export const isKiwiHub = (e: HubEvent) => e.eventInfo.eventType === 'kSeasonPass' && e.eventInfo.seasonPassSubType === 'MayhemCustomHub';

export const loadMenuEvents = async () => {
  const [events, nav] = await Promise.all([getJson<HubEvent[]>('/lol-event-hub/v1/events'), getJson<Array<{ activeEventId?: string }>>('/lol-event-hub/v1/navigation-button-data')]);
  return menuEvents(events ?? [], nav);
};

export function pendingChoices(grants: Grant[]): Map<string, Choice> {
  const map = new Map<string, Choice>();
  for (const g of grants) {
    const c = choiceOf(g);
    if (c) map.set(c.rewardGroupId, c);
  }
  return map;
}

export function eventPass(e: HubEvent, items: TrackItem[], progress: TrackProgress | null, background: string | null, choices = new Map<string, Choice>(), extra: { unclaimed?: number | null; xpIcon?: string } = {}): Pass {
  const purchased = e.eventInfo.isPassPurchased;
  const levels = items.map((it): Level => {
    const level: Level = { level: Number(it.threshold) };
    for (const o of it.rewardOptions) {
      if (!o.rewardName || /DO NOT TRANSLATE/i.test(o.rewardName)) continue;
      const premium = o.headerType === 'PREMIUM';
      const row = premium ? 'premium' : 'free';
      if (level[row]) continue;
      const kind = o.rewardInventoryTypes?.map((k) => KINDS[k]).find(Boolean);
      level[row] = {
        name: o.rewardName, description: o.rewardDescription.trim(), icon: o.thumbIconPath, kind, premium,
        claimed: o.state === 'Selected', locked: premium && !purchased, ready: o.state === 'Unselected',
        choice: o.state === 'Unselected' && o.rewardGroupId ? choices.get(o.rewardGroupId) : undefined,
      };
    }
    return level;
  });
  return {
    id: e.eventId, name: e.eventInfo.localizedShortName || e.eventInfo.eventName,
    endsAt: Date.parse(e.eventInfo.progressEndDate || e.eventInfo.endDate) || null, background,
    level: progress?.level ?? 0, xp: progress?.currentLevelXP ?? 0, xpTotal: progress?.totalLevelXP ?? 0,
    levels, purchased, buyable: !purchased && !!e.eventInfo.eventPassBundles?.length, unclaimed: extra.unclaimed ?? e.eventInfo.unclaimedRewardCount, xpIcon: extra.xpIcon || undefined,
  };
}

export const claimAll = (p: Pass) => request('POST', `/lol-event-hub/v1/events/${encodeURIComponent(p.id)}/reward-track/claim-all`);

export { selectChoice };

export function openPassPurchase(eventId: string): boolean {
  void eventId;
  return false;
}

export async function pendingClaims(lcu: Lcu): Promise<number> {
  void lcu;
  const events = await loadMenuEvents();
  return events.reduce((n, e) => n + (e.eventInfo.unclaimedRewardCount || 0), 0);
}

interface Mission {
  title: string; description?: string; status: string; startTime: number; endTime: number;
  objectives: Array<{ description: string; progress: { currentProgress: number; totalCount: number } }>;
  rewards: Array<{ description: string; iconUrl?: string }>;
}
export interface ObjectiveCategory { id: string; objectives: Array<{ localizedTitle?: string[]; missions: Mission[] }> }
export interface MissionCard { group: string; title: string; lines: Array<{ text: string; current: number; total: number }>; reward: string; done: boolean }

const clean = (s: string) => s.replace(/<[^>]*>/g, '').replace(/\(DNT\)\s*/g, '').trim();

export function missionCards(categories: ObjectiveCategory[], eventId: string, now = Date.now(), eventName = ''): MissionCard[] {
  const cat = categories.find((c) => c.id === eventId);
  const named = (m: Mission) => !!eventName && `${m.title} ${m.description ?? ''}`.includes(eventName);
  const borrowed = categories.filter((c) => c !== cat).flatMap((c) => c.objectives.map((g) => ({ localizedTitle: [eventName], missions: g.missions.filter(named) }))).filter((g) => g.missions.length);
  const cards = [...(cat?.objectives ?? []), ...borrowed].flatMap((g) =>
    g.missions
      .filter((m) => m.startTime <= now && (m.endTime <= 0 || now < m.endTime))
      .map((m): MissionCard => {
        const lines = m.objectives.map((o) => ({ text: clean(o.description), current: o.progress.currentProgress, total: o.progress.totalCount }));
        return {
          group: g.localizedTitle?.[0] ?? '', title: clean(m.title), lines,
          reward: m.rewards.map((r) => r.description).filter(Boolean).join(' · '), done: m.status === 'COMPLETED',
        };
      }),
  );
  return cards.sort((a, b) => Number(a.done) - Number(b.done));
}

export interface ClashPlayer { tier: number; tickets?: Record<string, number>; isClashBanned?: boolean }
export interface ClashTournament { id: number; startTimeMs?: number; phases?: Array<{ id: number; cancelled?: boolean; lockinStartTime?: number }> }

export const clashDates = (list: ClashTournament[], now = Date.now()) =>
  list
    .flatMap((t) => (t.phases ?? []).filter((p) => !p.cancelled && (p.lockinStartTime ?? 0) > now).map((p) => p.lockinStartTime!))
    .sort((a, b) => a - b);

export const daysLeft = (end: number, now = Date.now()) => Math.max(0, Math.ceil((end - now) / 86_400_000));
