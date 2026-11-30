import type { LootTab } from '../collection/Loot';

export type FeaturedTab = { id: string; title: string; kind: 'page' } | { id: string; title: string; kind: 'embed'; url: string; frameId: string };
export interface Slide {
  id: string;
  title: string;
  image: string;
  store: boolean;
}
export type FeaturedLink = { title: string; kind: 'web'; url: string } | { title: string; kind: 'iframe'; url: string; frameId: string } | { title: string; kind: 'store' } | { title: string; kind: 'events' }
  | { title: string; kind: 'loot'; tab: LootTab; bannerId: string | null } | { title: string; kind: 'play' } | { title: string; kind: 'client'; type: string; payload: object };
export interface Masthead {
  supertitle: string;
  title: string;
  subtitle: string;
  description: string;
  image: string | null;
  video: string | null;
  logo: string | null;
  links: FeaturedLink[];
}
export interface FeaturedPage {
  masthead: Masthead | null;
  slides: Slide[];
}

type Media = { url?: string; type?: string };
type Action = { type?: string; payload?: { url?: string; tabId?: string; iframeId?: string; inventoryType?: string; itemId?: string; page?: string; selectedLootId?: string } };
export type SkinInfo = { name?: string; uncenteredSplashPath?: string };
type Link = { title?: string; media?: Media; action?: Action };
type Item = { mediaGalleryItemID?: string; header?: { title?: string; links?: Link[] } };
type Backdrop = { background?: { type?: string; url?: string; sources?: Array<{ src?: string; type?: string }>; thumbnail?: Media } };
type Blade = {
  type?: string;
  items?: Item[];
  backdrop?: Backdrop;
  header?: { supertitle?: string; title?: string; subtitle?: string; description?: { body?: string }; media?: Media; links?: Link[] };
  footerLinks?: Link[];
};

export const NAV_URL = '/lol-activity-center/v1/content/client-nav';
export const SKINS_URL = '/lol-game-data/assets/v1/skins.json';
export const pageUrl = (tabId: string) => `/lol-activity-center/v1/content/${encodeURIComponent(tabId)}`;

const clean = (s: string | undefined) => (s ?? '').replace(/^\*/, '').trim();
export const plainText = (html: string | undefined) =>
  (html ?? '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

export function embedUrl(url: string, clientLocale: string | null): string {
  const [lang = 'en', region = 'US'] = (clientLocale ?? 'en_US').split('_');
  return url.replace(/\{locale\}/g, `${lang}-${region}`.toLowerCase()).replace(/\{LOCALE\}/g, `${lang.toLowerCase()}-${region.toUpperCase()}`);
}

export function parseNav(nav: unknown, clientLocale: string | null = null): FeaturedTab[] {
  const data = (nav as { data?: Array<{ title?: string; navigationItemID?: string; action?: Action }> } | null)?.data ?? [];
  const tabs: FeaturedTab[] = [];
  for (const d of data) {
    const title = clean(d.title);
    if (!title) continue;
    if (d.action?.type === 'lc_home_tab' && d.action.payload?.tabId) tabs.push({ id: d.action.payload.tabId, title, kind: 'page' });
    else if (d.action?.type === 'iframed' && /^https:\/\//.test(d.action.payload?.url ?? '')) tabs.push({ id: d.action.payload!.url!, title, kind: 'embed', url: embedUrl(d.action.payload!.url!, clientLocale), frameId: d.navigationItemID ?? d.action.payload!.url! });
  }
  return tabs;
}

function parseLink(l: Link): FeaturedLink | null {
  const title = plainText(clean(l.title));
  if (!title) return null;
  const type = l.action?.type;
  const url = /^https:\/\//.test(l.action?.payload?.url ?? '') ? l.action!.payload!.url! : null;
  if (type === 'weblink' && url) return { title, kind: 'web', url };
  if (type === 'open_iframe' && url) return { title, kind: 'iframe', url, frameId: l.action!.payload!.iframeId ?? url };
  if (type === 'lc_store_paw' || type === 'lc_store' || type === 'store_deeplink') return { title, kind: 'store' };
  if (type === 'lc_event_shop' || type === 'lc_event_hub') return { title, kind: 'events' };
  if (type === 'lc_loot') {
    const loot = l.action!.payload;
    if (loot?.page !== 'moon-skin') return { title, kind: 'loot', tab: 'craft', bannerId: null };
    return { title, kind: 'loot', tab: 'sanctum', bannerId: typeof loot.selectedLootId === 'string' ? loot.selectedLootId : null };
  }
  if (type === 'lc_open_lobby') return { title, kind: 'play' };
  if (type && type !== 'weblink' && type !== 'open_iframe') return { title, kind: 'client', type, payload: l.action!.payload ?? {} };
  return null;
}

const skinId = (item: Item) => item.header?.links?.find((l) => l.action?.type === 'lc_store_paw' && l.action.payload?.inventoryType === 'CHAMPION_SKIN')?.action?.payload?.itemId;
const itemImage = (item: Item) => item.header?.links?.find((l) => l.media?.type === 'image' && l.media.url)?.media?.url;

export function needsSkins(page: unknown): boolean {
  const blades = (page as { blades?: Blade[] } | null)?.blades ?? [];
  return blades.some((b) => b.type === 'mediaGallery' && (b.items ?? []).some((i) => !itemImage(i) && skinId(i)));
}

export function parseGallery(page: unknown): Slide[] {
  return parsePage(page).slides;
}

export function parsePage(page: unknown, skins: Record<string, SkinInfo> | null = null): FeaturedPage {
  const blades = (page as { blades?: Blade[] } | null)?.blades ?? [];
  const slides: Slide[] = [];
  let masthead: Masthead | null = null;
  const footer: FeaturedLink[] = [];
  for (const blade of blades) {
    if (blade.type === 'leagueClientMastheadContentBlock' && !masthead) {
      const bg = blade.backdrop?.background;
      const video = bg?.type === 'video' ? (bg.sources?.find((s) => /^https:\/\//.test(s.src ?? ''))?.src ?? null) : null;
      const image = bg?.type === 'image' ? (bg.url ?? null) : (bg?.thumbnail?.url ?? null);
      const h = blade.header ?? {};
      masthead = {
        supertitle: clean(h.supertitle),
        title: clean(h.title),
        subtitle: clean(h.subtitle),
        description: plainText(h.description?.body),
        image,
        video,
        logo: h.media?.type === 'image' ? (h.media.url ?? null) : null,
        links: (h.links ?? []).map(parseLink).filter((l): l is FeaturedLink => l !== null),
      };
    } else if (blade.type === 'mediaGallery') {
      for (const [i, item] of (blade.items ?? []).entries()) {
        const links = item.header?.links ?? [];
        const id = skinId(item);
        const skin = id ? skins?.[id] : undefined;
        const image = itemImage(item) ?? skin?.uncenteredSplashPath;
        if (!image) continue;
        slides.push({ id: item.mediaGalleryItemID ?? String(i), title: skin?.name ?? clean(item.header?.title), image, store: links.some((l) => l.action?.type === 'lc_store_paw') });
      }
    } else if (blade.type === 'leagueClientTabContent') {
      footer.push(...(blade.footerLinks ?? []).map(parseLink).filter((l): l is FeaturedLink => l !== null));
    }
  }
  if (masthead) masthead.links.push(...footer);
  return { masthead, slides };
}
