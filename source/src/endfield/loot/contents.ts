import { signal } from '@preact/signals';
import type { Decoy } from './spin';

export type Kind = 'skin' | 'champion' | 'ward' | 'emote' | 'icon' | 'orange' | 'blue';
export type Odds = Record<Kind, number>;
export type Catalog = Record<Kind, Decoy[]>;

export const KINDS: Kind[] = ['skin', 'champion', 'ward', 'emote', 'icon', 'orange', 'blue'];
export const NO_ODDS: Odds = { skin: 0, champion: 0, ward: 0, emote: 0, icon: 0, orange: 0, blue: 0 };
export const HEXTECH_ODDS: Odds = { ...NO_ODDS, skin: 50, champion: 25, ward: 11.5, emote: 10, icon: 3.5 };
export const SKIN_ODDS: Odds = { ...NO_ODDS, skin: 1 };
export const SKIN_RANKS = ['EPIC', 'LEGENDARY', 'MYTHIC', 'ULTIMATE', 'TRANSCENDENT', 'EXALTED'];
export const NOT_IN_CHESTS = [2, 4, 5];
export const SAMPLE = 44;
export const ODDS_WAIT_MS = 1500;

const essence = (file: string): Decoy[] => [{ art: `/lol-game-data/assets/ASSETS/Loot/${file}.png`, rank: -1 }];
const emptyCatalog = (): Catalog => ({ skin: [], champion: [], ward: [], emote: [], icon: [], orange: essence('currency_cosmetic'), blue: essence('currency_champion') });

export const SOURCES: Array<{ kind: Kind; url: string; key: string }> = [
  { kind: 'skin', url: '/lol-game-data/assets/v1/skins.json', key: 'tilePath' },
  { kind: 'champion', url: '/lol-game-data/assets/v1/champion-summary.json', key: 'squarePortraitPath' },
  { kind: 'ward', url: '/lol-game-data/assets/v1/ward-skins.json', key: 'wardImagePath' },
  { kind: 'emote', url: '/lol-game-data/assets/v1/summoner-emotes.json', key: 'inventoryIcon' },
  { kind: 'icon', url: '/lol-game-data/assets/v1/summoner-icons.json', key: 'imagePath' },
];

export const caseCatalog = signal<Catalog>(emptyCatalog());
let asked = false;

export const skinRank = (rarity: unknown): number => SKIN_RANKS.indexOf(String(rarity ?? '').toUpperCase().replace(/^K(?=[A-Z])/, ''));

export function entriesOf(kind: Kind, data: unknown, key: string): Decoy[] {
  const list = Array.isArray(data) ? data : data && typeof data === 'object' ? Object.values(data) : [];
  const out: Decoy[] = [];
  for (const raw of list) {
    const item = raw as Record<string, unknown> | null;
    const art = String(item?.[key] ?? '');
    if (!art.startsWith('/') || art.includes('/-1.')) continue;
    if (kind !== 'skin') {
      out.push({ art, rank: -1 });
      continue;
    }
    const rank = skinRank(item?.rarity);
    if (item?.isBase || NOT_IN_CHESTS.includes(rank)) continue;
    out.push({ art, rank });
  }
  return out;
}

export function loadCaseContents(): void {
  if (asked || typeof fetch !== 'function') return;
  asked = true;
  for (const { kind, url, key } of SOURCES) {
    void fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: unknown) => {
        const entries = entriesOf(kind, data, key);
        if (entries.length) caseCatalog.value = { ...caseCatalog.value, [kind]: entries };
      })
      .catch(() => {});
  }
}

export function resetCaseContents(): void {
  asked = false;
  caseCatalog.value = emptyCatalog();
  oddsAsked.clear();
}

export function sampleContents(odds: Odds, random: () => number = Math.random, count = SAMPLE): Decoy[] {
  const catalog = caseCatalog.value;
  const kinds = KINDS.filter((k) => odds[k] > 0 && catalog[k].length);
  const total = kinds.reduce((sum, k) => sum + odds[k], 0);
  if (!kinds.some((k) => catalog[k].length > 1) || total <= 0) return [];
  const out: Decoy[] = [];
  for (let i = 0; i < count; i++) {
    let roll = random() * total;
    const kind = kinds.find((k) => (roll -= odds[k]) < 0) ?? kinds[kinds.length - 1]!;
    const list = catalog[kind];
    const pick = list[Math.floor(random() * list.length)];
    if (pick) out.push(pick);
  }
  return out;
}

export interface OddsNode {
  lootId?: string;
  label?: string;
  query?: string;
  dropRate?: number;
  children?: OddsNode[];
}

const KIND_WORDS: Array<[RegExp, Kind]> = [
  [/WARD/, 'ward'],
  [/SKIN/, 'skin'],
  [/EMOTE/, 'emote'],
  [/ICON/, 'icon'],
  [/CURRENCY_COSMETIC|ORANGE/, 'orange'],
  [/CURRENCY_CHAMPION|BLUE/, 'blue'],
  [/CHAMPION/, 'champion'],
];

export function kindOf(node: OddsNode): Kind | null {
  for (const text of [`${node.lootId ?? ''} ${node.query ?? ''}`, node.label ?? '']) {
    const upper = text.toUpperCase();
    const hit = KIND_WORDS.find(([words]) => words.test(upper));
    if (hit) return hit[1];
  }
  return null;
}

function addOdds(node: OddsNode, share: number, out: Odds): void {
  const kind = kindOf(node);
  if (kind) {
    out[kind] += share;
    return;
  }
  const kids = (node.children ?? []).filter((k) => (k.dropRate ?? 0) > 0);
  const total = kids.reduce((sum, k) => sum + (k.dropRate ?? 0), 0);
  for (const k of kids) addOdds(k, (share * (k.dropRate ?? 0)) / total, out);
}

export function oddsOf(response: unknown): Odds | null {
  const nodes = (response as { chanceToContain?: OddsNode[] } | null)?.chanceToContain;
  if (!Array.isArray(nodes)) return null;
  const out: Odds = { ...NO_ODDS };
  for (const node of nodes) if ((node?.dropRate ?? 0) > 0) addOdds(node, node.dropRate ?? 0, out);
  return KINDS.some((k) => out[k] > 0) ? out : null;
}

const oddsAsked = new Map<string, Promise<Odds | null>>();

export function caseOdds(recipe: string, wait = ODDS_WAIT_MS): Promise<Odds | null> {
  if (typeof fetch !== 'function') return Promise.resolve(null);
  let asking = oddsAsked.get(recipe);
  if (!asking) {
    asking = fetch(`/lol-loot/v1/loot-odds/${encodeURIComponent(recipe)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(oddsOf)
      .catch(() => null);
    oddsAsked.set(recipe, asking);
  }
  return Promise.race([asking, new Promise<null>((done) => setTimeout(() => done(null), wait))]);
}
