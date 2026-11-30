export interface Look {
  icon: number;
  crest: 'none' | 'prestige' | 'ranked';
  prestige: number;
  tier: string;
  banner: string;
  title: string;
  titleName: string;
  skin: number;
  level: number;
}

export interface BannerEntry {
  isOwned: boolean;
  items: Array<{ id: string; idSecondary: string; assetPath: string; localizedName: string }>;
}
export type BannerCatalog = Record<string, BannerEntry>;

export interface ChallengeSummary {
  bannerId?: string;
  crestId?: string;
  prestigeCrestBorderLevel?: number;
  title?: { itemId?: number; name?: string } | null;
  topChallenges?: Array<{ id?: number }>;
}

export const iconUrl = (id: number) => `/lol-game-data/assets/v1/profile-icons/${id}.jpg`;
export const borderUrl = (theme: number) => `/fe/lol-static-assets/images/uikit/themed-borders/theme-${theme}-border.png`;

export const prestigeTheme = (level: number) => (level >= 500 ? 21 : level >= 75 ? Math.floor(level / 25) + 1 : level >= 50 ? 3 : level >= 30 ? 2 : 1);

const CRESTS: Look['crest'][] = ['none', 'prestige', 'ranked'];
export const crestFromId = (id: string | undefined): Look['crest'] => CRESTS[Number(id)] ?? 'prestige';

export function bannerImage(catalog: BannerCatalog | null, id: string, tier: string): string | null {
  const items = catalog?.[id]?.items ?? [];
  return (items.find((i) => i.idSecondary === (tier || 'UNRANKED')) ?? items[0])?.assetPath ?? null;
}
