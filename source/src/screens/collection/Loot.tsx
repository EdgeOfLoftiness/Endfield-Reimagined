import { HEXTECH_ODDS, SKIN_ODDS, caseOdds, loadCaseContents, sampleContents, type Odds } from '../../endfield/loot/contents';
import { Fragment } from 'preact';
import { signal } from '@preact/signals';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { locale, t, type TextKey } from '../../i18n';
import type { Lcu } from '../../lcu';
import { request } from '../../lcu/request';
import type { LolLootContextMenu, LolLootPlayerLoot, LolLootPlayerLootUpdate } from '../../lcu/types';
import { Confirm } from '../../shell/overlays/Confirm';
import { useAction } from '../../ui/useAction';
import { useEscape } from '../../ui/useEscape';
import { openStoreChampion } from '../../shell/nav';
import { sfxVolume } from '../../shell/sound';
import { Reveal, type RevealGame, type RevealItem } from '../../ui/Reveal';
import { MythicShop } from './MythicShop';
import { fill, Sanctum } from './Sanctum';

export type LootTab = 'craft' | 'sanctum' | 'mythic';
type Tab = LootTab;
const TABS: Array<[Tab, TextKey]> = [
  ['craft', 'lootTabCraft'],
  ['sanctum', 'lootTabSanctum'],
  ['mythic', 'lootTabMythic'],
];

export type Group = 'chests' | 'materials' | 'champions' | 'skins' | 'eternals' | 'emotes' | 'wards' | 'icons';
const GROUPS: Array<[Group, TextKey]> = [
  ['chests', 'lootChestsTray'],
  ['materials', 'lootMaterials'],
  ['champions', 'colChampions'],
  ['skins', 'colSkins'],
  ['eternals', 'lootEternals'],
  ['emotes', 'colEmotes'],
  ['wards', 'colWards'],
  ['icons', 'colIcons'],
];

type Sort = 'name' | 'value' | 'rarity';
const SORTS: Array<[Sort, TextKey]> = [
  ['name', 'lootSortName'],
  ['value', 'lootSortValue'],
  ['rarity', 'lootSortRarity'],
];

const ACTION: Record<string, TextKey> = { OPEN: 'lootOpen', DISENCHANT: 'lootDisenchant', UPGRADE: 'lootUpgrade', REROLL: 'lootReroll', FORGE: 'lootForge' };
const ESSENCE: Record<string, TextKey> = { CURRENCY_cosmetic: 'lootOrangeShort', CURRENCY_champion: 'lootBlueShort' };
const RARITY: Array<[string, TextKey]> = [
  ['EPIC', 'lootRarityEpic'],
  ['LEGENDARY', 'lootRarityLegendary'],
  ['MYTHIC', 'lootRarityMythic'],
  ['ULTIMATE', 'lootRarityUltimate'],
  ['TRANSCENDENT', 'lootRarityTranscendent'],
  ['EXALTED', 'lootRarityExalted'],
];
const MATERIAL: Record<string, TextKey> = { MATERIAL_key: 'lootKey', MATERIAL_key_fragment: 'lootKeyFragment' };

const rarityKey = (r: string | undefined) => String(r ?? '').toUpperCase().replace(/^K(?=[A-Z])/, '');
const rarityRank = (r: string | undefined) => RARITY.findIndex(([k]) => k === rarityKey(r));

export function rarityLabel(r: string | undefined): string | null {
  const hit = RARITY.find(([k]) => k === rarityKey(r));
  return hit ? t(hit[1]) : null;
}

export const lootStrings = signal<Record<string, string>>({});
let stringsAsked = false;
export function loadLootStrings(): void {
  if (stringsAsked) return;
  stringsAsked = true;
  void fetch('/fe/lol-loot/trans.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((v: unknown) => {
      if (v && typeof v === 'object') lootStrings.value = Object.fromEntries(Object.entries(v).filter((e): e is [string, string] => typeof e[1] === 'string').map(([k, x]) => [k.toLowerCase(), x]));
    })
    .catch(() => (stringsAsked = false));
}
const clientText = (kind: 'name' | 'description', lootId: string) => lootStrings.value[`loot_${kind}_${lootId.toLowerCase()}`] || '';

export function lootName(l: Pick<LolLootPlayerLoot, 'lootId' | 'localizedName' | 'itemDesc'>): string {
  if (l.localizedName) return l.localizedName;
  if (l.itemDesc) return l.itemDesc;
  const fromClient = clientText('name', l.lootId);
  if (fromClient) return fromClient;
  const material = MATERIAL[l.lootId];
  return material ? t(material) : t('lootItem');
}

export function actionLabel(m: LolLootContextMenu): string {
  if (!ACTION[m.actionType]) return m.recipeContextMenuAction || m.actionType;
  const base = t(ACTION[m.actionType]!);
  const q = m.essenceQuantity ?? 0;
  if (!q) return base;
  const unit = ESSENCE[m.essenceType] ? ` ${t(ESSENCE[m.essenceType]!)}` : '';
  return `${base} (${q > 0 ? '+' : '−'}${Math.abs(q)}${unit})`;
}

export function lootGroup(l: Pick<LolLootPlayerLoot, 'displayCategories'> & Partial<Pick<LolLootPlayerLoot, 'type'>>): Group {
  const c = String(l.displayCategories ?? '').toUpperCase();
  if (l.type === 'CHEST') return 'chests';
  if (c.includes('ETERNAL')) return 'eternals';
  if (c.includes('WARD')) return 'wards';
  if (c.includes('ICON')) return 'icons';
  if (c.includes('EMOTE')) return 'emotes';
  if (c.includes('CHAMPION')) return 'champions';
  if (c.includes('SKIN')) return 'skins';
  return 'materials';
}

function sortLoot(list: LolLootPlayerLoot[], sort: Sort): LolLootPlayerLoot[] {
  const byName = (a: LolLootPlayerLoot, b: LolLootPlayerLoot) => lootName(a).localeCompare(lootName(b), locale());
  return [...list].sort((a, b) => (sort === 'value' ? (b.value ?? 0) - (a.value ?? 0) : sort === 'rarity' ? rarityRank(b.rarity) - rarityRank(a.rarity) : 0) || byName(a, b));
}

export function Loot({ lcu, tab: start = 'craft', bannerId = null }: { lcu: Lcu; tab?: Tab; bannerId?: string | null }) {
  const [tab, setTab] = useState<Tab>(start);
  return (
    <div class="rlc-loot">
      <nav class="rlc-lt-tabs">
        {TABS.map(([id, label]) => (
          <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
            {t(label)}
          </button>
        ))}
      </nav>
      {tab === 'craft' ? <Craft lcu={lcu} /> : tab === 'sanctum' ? <Sanctum initialBanner={bannerId} /> : <MythicShop />}
    </div>
  );
}

function Craft({ lcu }: { lcu: Lcu }) {
  const [group, setGroup] = useState<Group | 'all'>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('name');
  const [focusId, setFocusId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ menu: LolLootContextMenu; loot: LolLootPlayerLoot; repeat: number; ids: string[] } | null>(null);
  const [reroll, setReroll] = useState<{ menu: LolLootContextMenu; loot: LolLootPlayerLoot; pool: string[] } | null>(null);
  const [reveal, setReveal] = useState<{ items: RevealItem[]; chest?: string; play?: RevealGame } | null>(null);
  const [bulk, setBulk] = useState(false);
  useEffect(loadLootStrings, []);
  useEffect(loadCaseContents, []);
  const menus = useMemo<MenuCache>(() => new Map(), [lcu.loot.value]);
  const raw = lcu.loot.value.data ?? [];
  const all = raw.filter((l) => l.lootId && l.type !== 'CURRENCY' && l.count > 0);
  const q = query.trim().toLocaleLowerCase(locale());
  const shown = sortLoot(all.filter((l) => (group === 'all' || lootGroup(l) === group) && (!q || lootName(l).toLocaleLowerCase(locale()).includes(q))), sort);
  const sections = GROUPS.map(([g, label]) => ({ g, label, items: shown.filter((l) => lootGroup(l) === g) })).filter((s) => s.items.length);
  const focus = shown.find((l) => l.lootId === focusId) ?? sections[0]?.items[0];
  const n = new Intl.NumberFormat(locale());
  const count = (g: Group | 'all') => all.filter((l) => g === 'all' || lootGroup(l) === g).length;

  const craft = useAction(async (menu: LolLootContextMenu, ids: string[], repeat = 1, from?: LolLootPlayerLoot) => {
    const [result, odds] = await Promise.all([request<LolLootPlayerLootUpdate>('POST', `/lol-loot/v1/recipes/${encodeURIComponent(menu.name)}/craft?repeat=${repeat}`, ids), menu.actionType === 'OPEN' ? caseOdds(menu.name) : null]);
    if (menu.actionType === 'OPEN' || result?.added?.length || result?.redeemed?.length) setReveal({ items: revealItems(result), chest: menu.actionType === 'OPEN' ? from?.tilePath : undefined, play: revealGame(menu.actionType, ids, raw, sfxVolume(lcu.audioSettings.value.data?.data), from ? lootName(from) : undefined, odds) });
    await Promise.all([lcu.loot.refresh(), lcu.orangeEssence.refresh(), lcu.wallet.refresh()]).catch(() => {});
  });

  const orange = raw.find((l) => l.lootId === 'CURRENCY_cosmetic')?.count ?? lcu.orangeEssence.value.data?.count ?? 0;
  const balance = (id: string): number | null => {
    if (id === 'CURRENCY_champion') return lcu.wallet.value.data?.lol_blue_essence ?? raw.find((l) => l.lootId === id)?.count ?? null;
    if (id === 'CURRENCY_cosmetic') return orange;
    return raw.find((l) => l.lootId === id)?.count ?? 0;
  };
  const keys = raw.find((l) => l.lootId === 'MATERIAL_key');
  const fragments = raw.find((l) => l.lootId === 'MATERIAL_key_fragment');
  const mythic = raw.find((l) => l.lootId === 'CURRENCY_mythic');
  const chests = all.filter((l) => l.type === 'CHEST');
  const chestCount = chests.reduce((s, l) => s + l.count, 0);

  return (
    <div class="rlc-lt-craft">
      <aside class="rlc-lt-rail">
        {([['all', 'lootAll'], ...GROUPS] as Array<[Group | 'all', TextKey]>).map(([g, label]) => (
          <button type="button" key={g} aria-pressed={group === g} onClick={() => setGroup(g)}>
            <span>{t(label)}</span>
            <small>{count(g)}</small>
          </button>
        ))}
      </aside>
      <section class="rlc-lt-main">
        <div class="rlc-lt-tools">
          <input type="search" class="rlc-lt-search" placeholder={t('lootSearch')} aria-label={t('lootSearch')} value={query} onInput={(e) => setQuery(e.currentTarget.value)} />
          <label class="rlc-lt-sort">
            <span>{t('lootSort')}</span>
            <select value={sort} onChange={(e) => setSort(e.currentTarget.value as Sort)}>
              {SORTS.map(([s, label]) => (
                <option key={s} value={s}>
                  {t(label)}
                </option>
              ))}
            </select>
          </label>
          <button type="button" class="rlc-button" data-variant="pill" disabled={!all.some(canDisenchant) || craft.pending} onClick={() => setBulk(true)}>
            {t('lootBulk')}
          </button>
        </div>
        <div class="rlc-lt-sections">
          {sections.map((s) => (
            <div key={s.g} class="rlc-lt-section">
              <h3>
                {t(s.label)} <small>{s.items.length}</small>
              </h3>
              <div class="rlc-lt-grid">
                {s.items.map((l) => (
                  <button type="button" key={l.lootId} class="rlc-lt-tile" aria-label={lootName(l)} title={lootName(l)} aria-pressed={l === focus} data-rarity={rarityKey(l.rarity).toLowerCase() || undefined} onClick={() => setFocusId(l.lootId)}>
                    {l.tilePath ? <img src={l.tilePath} alt="" loading="lazy" decoding="async" /> : null}
                    {l.count > 1 ? <b class="rlc-lt-count">×{n.format(l.count)}</b> : null}
                    <span>{lootName(l)}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          {sections.length ? null : <p class="rlc-muted rlc-lt-empty">{all.length ? t('lootNoMatch') : t('lootEmpty')}</p>}
        </div>
      </section>
      <aside class="rlc-lt-stage">
        {focus ? (
          <>
            <div class="rlc-lt-art" style={focus.splashPath || focus.tilePath ? { backgroundImage: `url("${focus.splashPath || focus.tilePath}")` } : undefined} />
            {rarityLabel(focus.rarity) ? <small class="rlc-lt-rarity" data-rarity={rarityKey(focus.rarity).toLowerCase()}>{rarityLabel(focus.rarity)}</small> : null}
            <h2>{lootName(focus)}</h2>
            {clientText('description', focus.lootId) ? <p class="rlc-lt-desc">{clientText('description', focus.lootId)}</p> : null}
            <p class="rlc-muted">
              {focus.isRental && (lootGroup(focus) === 'champions' || lootGroup(focus) === 'skins') ? `${t('lootShard')} · ` : ''}×{n.format(focus.count)}
            </p>
            <Actions
              key={focus.lootId}
              lootId={focus.lootId}
              count={focus.count}
              cache={menus}
              units={(pool) => rerollUnits(pool, raw).length}
              onAction={(menu, pool, repeat, ids) => (menu.actionType === 'REROLL' ? setReroll({ menu, loot: focus, pool }) : setConfirm({ menu, loot: focus, repeat, ids }))}
              busy={craft.pending}
              balance={balance}
              onBuyChampion={championToBuy(focus) ? () => openStoreChampion(championToBuy(focus)!) : null}
            />
          </>
        ) : (
          <p class="rlc-muted">{t('lootPick')}</p>
        )}
      </aside>
      <footer class="rlc-lt-tray">
        <Balance icon="/fe/lol-loot/assets/tray_icons/currency_cosmetic.png" label={t('lootOrange')} value={n.format(orange)} />
        <Balance icon={keys?.tilePath || '/fe/lol-loot/assets/loot_item_icons/material_key.png'} label={t('lootKeys')} value={n.format(keys?.count ?? 0)} />
        {fragments?.count ? <Balance icon={fragments.tilePath} label={t('lootKeyFragment')} value={n.format(fragments.count)} /> : null}
        {mythic?.count ? <Balance icon={mythic.tilePath} label={t('lootMythicEssence')} value={n.format(mythic.count)} /> : null}
        <Balance icon={chests[0]?.tilePath} label={t('lootChestsTray')} value={n.format(chestCount)} />
      </footer>
      {confirm ? (
        <Confirm
          message={`${actionLabel(confirm.menu)}: ${lootName(confirm.loot)}${confirm.repeat > 1 ? ` ×${confirm.repeat}` : ''}?`}
          confirmLabel={actionLabel(confirm.menu)}
          onConfirm={() => {
            craft.run(confirm.menu, confirm.ids, confirm.repeat, confirm.loot);
            setConfirm(null);
          }}
          onCancel={() => setConfirm(null)}
        />
      ) : null}
      {reroll ? (
        <Reroll
          {...reroll}
          all={raw}
          onCraft={(ids) => {
            craft.run(reroll.menu, ids);
            setReroll(null);
          }}
          onCancel={() => setReroll(null)}
        />
      ) : null}
      {bulk ? (
        <Disenchant
          loot={all}
          onDone={() => {
            setBulk(false);
            void Promise.all([lcu.loot.refresh(), lcu.orangeEssence.refresh(), lcu.wallet.refresh()]).catch(() => {});
          }}
          onCancel={() => setBulk(false)}
        />
      ) : null}
      {reveal ? <Reveal title={t('lootReceived')} chest={reveal.chest} items={reveal.items} play={reveal.play} onClose={() => setReveal(null)} /> : null}
    </div>
  );
}

function Balance({ icon, label, value }: { icon?: string; label: string; value: string }) {
  return (
    <div class="rlc-lt-balance" title={label}>
      {icon ? <img src={icon} alt="" /> : null}
      <span>
        <b>{value}</b>
        <small>{label}</small>
      </span>
    </div>
  );
}

type MenuState = { menu: LolLootContextMenu[]; pool: string[]; recipes: Recipe[] };
type MenuCache = Map<string, Promise<MenuState>>;

interface Recipe {
  recipeName: string;
  type: string;
  slots: Array<{ lootIds: string[]; quantity: number }>;
}

const getList = <T,>(url: string): Promise<T[]> =>
  fetch(url)
    .then((r) => (r.ok ? (r.json() as Promise<T[]>) : []))
    .then((v) => (Array.isArray(v) ? v : []))
    .catch(() => []);

function craftIds(lootId: string, menu: LolLootContextMenu, recipes: Recipe[]): string[] {
  const recipe = recipes.find((r) => r.recipeName === menu.name);
  if (!recipe?.slots.length) return [lootId, ...(menu.requiredOthers ? [menu.requiredOthers] : [])];
  return recipe.slots.map((s) => (s.lootIds.includes(lootId) ? lootId : s.lootIds[0]!));
}

export const PURCHASE_CHAMPION = 'purchase_champion';
const isPurchaseChampion = (m: LolLootContextMenu) => String(m.actionType ?? '').toLowerCase() === PURCHASE_CHAMPION;

export function championToBuy(l: Pick<LolLootPlayerLoot, 'parentStoreItemId' | 'storeItemId'>): number | null {
  if (l.parentStoreItemId > 0) return l.parentStoreItemId;
  return l.storeItemId > 1000 ? Math.floor(l.storeItemId / 1000) : null;
}

export function shortfall(m: LolLootContextMenu, repeat: number, balance: (lootId: string) => number | null): string | null {
  const cost = -(m.essenceQuantity ?? 0) * repeat;
  if (cost <= 0 || !m.essenceType) return null;
  const have = balance(m.essenceType);
  if (have === null || have >= cost) return null;
  const n = new Intl.NumberFormat(locale());
  const essence = m.essenceType === 'CURRENCY_cosmetic' ? t('lootOrange') : m.essenceType === 'CURRENCY_champion' ? t('blueEssence') : m.essenceType === 'CURRENCY_mythic' ? t('lootMythicEssence') : m.essenceType;
  return t('lootNeedEssence').replace('{essence}', essence).replace('{have}', n.format(have)).replace('{need}', n.format(cost));
}

function Actions({ lootId, count, cache, units, onAction, busy, balance, onBuyChampion }: { lootId: string; count: number; cache: MenuCache; units: (pool: string[]) => number; onAction: (m: LolLootContextMenu, pool: string[], repeat: number, ids: string[]) => void; busy: boolean; balance: (lootId: string) => number | null; onBuyChampion: (() => void) | null }) {
  const [state, setState] = useState<MenuState>({ menu: [], pool: [], recipes: [] });
  useEffect(() => {
    let live = true;
    const key = `${lootId}:${count}`;
    let entry = cache.get(key);
    if (!entry) {
      const id = encodeURIComponent(lootId);
      entry = Promise.all([getList<LolLootContextMenu>(`/lol-loot/v1/player-loot/${id}/context-menu`), getList<Recipe>(`/lol-loot/v1/recipes/initial-item/${id}`)]).then(([menu, recipes]) => {
        const rr = menu.find((m) => m.actionType === 'REROLL');
        const recipe = rr && (recipes.find((r) => r.recipeName === rr.name) ?? recipes.find((r) => r.type === 'REROLL'));
        return { menu, recipes, pool: [...new Set(recipe?.slots.flatMap((s) => s.lootIds) ?? [])] };
      });
      cache.set(key, entry);
    }
    void entry.then((v) => live && setState(v));
    return () => void (live = false);
  }, [lootId, count, cache]);
  if (!state.menu.length) return null;
  const short = units(state.pool) < REROLL_SLOTS;
  const poor = state.menu.map((m) => (m.enabled && !isPurchaseChampion(m) ? shortfall(m, 1, balance) : null)).find(Boolean) ?? null;
  return (
    <div class="rlc-lt-actions">
      {state.menu.map((m) => {
        if (isPurchaseChampion(m))
          return onBuyChampion ? (
            <button key={m.name} type="button" class="rlc-button" data-variant="pill" data-action="purchase-champion" onClick={onBuyChampion}>
              {t('lootBuyChampion')}
            </button>
          ) : null;
        const blocked = m.actionType === 'REROLL' && short;
        const lacking = shortfall(m, 1, balance);
        const all = count > 1 && m.enabled && (m.actionType === 'OPEN' || m.actionType === 'DISENCHANT');
        const lackingAll = all ? shortfall(m, count, balance) : null;
        return (
          <Fragment key={m.name}>
            <button type="button" class="rlc-button" data-variant="pill" disabled={!m.enabled || blocked || !!lacking || busy} title={lacking ?? (blocked ? t('lootRerollNeed') : undefined)} onClick={() => onAction(m, state.pool, 1, craftIds(lootId, m, state.recipes))}>
              {actionLabel(m)}
            </button>
            {all ? (
              <button type="button" class="rlc-button" data-variant="pill" disabled={busy || !!lackingAll} title={lackingAll ?? undefined} onClick={() => onAction(m, state.pool, count, craftIds(lootId, m, state.recipes))}>
                {`${t('lootAll')} ×${count}`}
              </button>
            ) : null}
          </Fragment>
        );
      })}
      {state.menu.some((m) => m.actionType === 'REROLL') && short ? <small class="rlc-muted">{t('lootRerollNeed')}</small> : null}
      {poor ? <small class="rlc-muted rlc-lt-short">{poor}</small> : null}
    </div>
  );
}

const REROLL_SLOTS = 3;

export function rerollUnits(pool: string[], loot: LolLootPlayerLoot[]): string[] {
  const accepted = new Set(pool);
  return loot
    .filter((l) => accepted.has(l.lootId) && l.count > 0)
    .sort((a, b) => (a.value ?? 0) - (b.value ?? 0) || a.lootId.localeCompare(b.lootId))
    .flatMap((l) => Array<string>(l.count).fill(l.lootId));
}

export function autoFill(chosen: string[], units: string[]): string[] {
  const left = [...units];
  for (const id of chosen) left.splice(left.indexOf(id), 1);
  return [...chosen, ...left].slice(0, REROLL_SLOTS);
}

function Reroll({ menu, loot, pool, all, onCraft, onCancel }: { menu: LolLootContextMenu; loot: LolLootPlayerLoot; pool: string[]; all: LolLootPlayerLoot[]; onCraft: (ids: string[]) => void; onCancel: () => void }) {
  const units = rerollUnits(pool, all);
  const [chosen, setChosen] = useState<string[]>(units.includes(loot.lootId) ? [loot.lootId] : []);
  const [confirm, setConfirm] = useState(false);
  useEscape(() => !confirm && onCancel());
  const byId = (id: string) => all.find((l) => l.lootId === id);
  const used = (id: string) => chosen.filter((c) => c === id).length;
  const items = all.filter((l) => pool.includes(l.lootId) && l.count > 0);
  const full = chosen.length === REROLL_SLOTS;
  const n = new Intl.NumberFormat(locale());
  return (
    <div class="rlc-veil" role="dialog" aria-modal="true" aria-label={t('lootRerollTitle')}>
      <div class="rlc-dialog rlc-lt-reroll">
        <h2>{t('lootRerollTitle')}</h2>
        <p class="rlc-muted">{t('lootRerollHint')}</p>
        <div class="rlc-lt-slots">
          {Array.from({ length: REROLL_SLOTS }, (_, i) => {
            const l = chosen[i] ? byId(chosen[i]!) : undefined;
            return l ? (
              <button type="button" key={i} class="rlc-lt-tile" aria-label={`${lootName(l)}: ${t('lootRerollRemove')}`} title={t('lootRerollRemove')} onClick={() => setChosen(chosen.filter((_, j) => j !== i))}>
                {l.tilePath ? <img src={l.tilePath} alt="" /> : null}
                <span>{lootName(l)}</span>
              </button>
            ) : (
              <div key={i} class="rlc-lt-slot" aria-hidden="true" />
            );
          })}
        </div>
        <div class="rlc-lt-grid rlc-lt-reroll-pool">
          {items.map((l) => {
            const left = l.count - used(l.lootId);
            return (
              <button type="button" key={l.lootId} class="rlc-lt-tile" aria-label={lootName(l)} title={lootName(l)} data-rarity={rarityKey(l.rarity).toLowerCase() || undefined} disabled={full || left <= 0} onClick={() => setChosen([...chosen, l.lootId])}>
                {l.tilePath ? <img src={l.tilePath} alt="" loading="lazy" decoding="async" /> : null}
                {left > 1 ? <b class="rlc-lt-count">×{n.format(left)}</b> : null}
                <span>{lootName(l)}</span>
              </button>
            );
          })}
        </div>
        <div class="rlc-dialog-actions">
          <span class="rlc-muted rlc-lt-slot-count">{fill(t('lootRerollSlots'), { n: chosen.length })}</span>
          <button type="button" class="rlc-button" disabled={full || units.length < REROLL_SLOTS} onClick={() => setChosen(autoFill(chosen, units))}>
            {t('lootRerollAuto')}
          </button>
          <button type="button" class="rlc-button" data-variant="primary" disabled={!full} onClick={() => setConfirm(true)}>
            {actionLabel(menu)}
          </button>
          <button type="button" class="rlc-button" onClick={onCancel}>
            {t('cancel')}
          </button>
        </div>
      </div>
      {confirm ? (
        <Confirm
          message={fill(t('lootRerollConfirm'), { items: chosen.map((id) => lootName(byId(id) ?? loot)).join(', ') })}
          confirmLabel={actionLabel(menu)}
          onConfirm={() => onCraft(chosen)}
          onCancel={() => setConfirm(false)}
        />
      ) : null}
    </div>
  );
}

const DECOYS = 36;

export function revealGame(action: string, ids: string[], loot: LolLootPlayerLoot[], volume: number, name?: string, odds?: Odds | null): RevealGame | undefined {
  if (action !== 'OPEN' && action !== 'REROLL') return undefined;
  const tiles = (list: LolLootPlayerLoot[]) => [...new Set(list.map((l) => l.tilePath).filter(Boolean))].slice(0, DECOYS);
  if (action === 'OPEN') {
    const inside = loot.filter((l) => l.tilePath && l.type !== 'CHEST' && l.type !== 'MATERIAL');
    const ranks = new Map(inside.map((l) => [l.tilePath, rarityRank(l.rarity)]));
    const real = sampleContents(odds ?? HEXTECH_ODDS);
    return { name, decoys: real.length ? real : tiles(inside).map((art) => ({ art, rank: ranks.get(art) })), volume };
  }
  const skins = loot.filter((l) => lootGroup(l) === 'skins' && l.tilePath);
  const ranks = new Map(skins.map((l) => [l.tilePath, rarityRank(l.rarity)]));
  const real = sampleContents(SKIN_ODDS);
  return { name: t('csReroll'), stake: ids.map((id) => loot.find((l) => l.lootId === id)?.tilePath ?? ''), decoys: real.length ? real : tiles(skins).map((art) => ({ art, rank: ranks.get(art) })), volume };
}

export function revealItems(r: LolLootPlayerLootUpdate | null): RevealItem[] {
  const byId = new Map<string, RevealItem>();
  for (const d of [...(r?.added ?? []), ...(r?.redeemed ?? [])]) {
    const l = d.playerLoot;
    if (!l?.lootId) continue;
    const prev = byId.get(l.lootId);
    const count = Math.max(1, d.deltaCount || 1);
    if (prev) prev.count = (prev.count ?? 1) + count;
    else byId.set(l.lootId, { name: lootName(l), art: l.tilePath || undefined, count, chase: rarityRank(l.rarity) >= 2, rank: rarityRank(l.rarity) });
  }
  return [...byId.values()];
}

const canDisenchant = (l: LolLootPlayerLoot) => !!l.disenchantRecipeName && l.count > 0;
export const bulkDefault = (l: LolLootPlayerLoot) => lootGroup(l) === 'champions' && l.itemStatus === 'OWNED';
const unowned = (l: LolLootPlayerLoot) => (lootGroup(l) === 'champions' || lootGroup(l) === 'skins') && l.itemStatus !== 'OWNED';

export function disenchantGain(list: LolLootPlayerLoot[]): Record<string, number> {
  const sum: Record<string, number> = {};
  for (const l of list) sum[l.disenchantLootName] = (sum[l.disenchantLootName] ?? 0) + (l.disenchantValue ?? 0) * l.count;
  return sum;
}

function Disenchant({ loot, onDone, onCancel }: { loot: LolLootPlayerLoot[]; onDone: () => void; onCancel: () => void }) {
  const items = sortLoot(loot.filter(canDisenchant), 'name');
  const [chosen, setChosen] = useState(() => new Set(items.filter(bulkDefault).map((l) => l.lootId)));
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  useEscape(() => !confirm && done === null && onCancel());
  const picked = items.filter((l) => chosen.has(l.lootId));
  const n = new Intl.NumberFormat(locale());
  const gain = Object.entries(disenchantGain(picked))
    .filter(([, v]) => v)
    .map(([k, v]) => `+${n.format(v)}${ESSENCE[k] ? ` ${t(ESSENCE[k]!)}` : ''}`)
    .join(' · ');
  const copies = picked.reduce((s, l) => s + l.count, 0);
  const toggle = (ids: string[], on: boolean) => setChosen((c) => new Set(on ? [...c, ...ids] : [...c].filter((id) => !ids.includes(id))));
  const run = async () => {
    setConfirm(false);
    setDone(0);
    for (const l of picked) {
      await request('POST', `/lol-loot/v1/recipes/${encodeURIComponent(l.disenchantRecipeName)}/craft?repeat=${l.count}`, [l.lootId]).catch(() => {});
      setDone((d) => (d ?? 0) + 1);
    }
    onDone();
  };
  return (
    <div class="rlc-veil" role="dialog" aria-modal="true" aria-label={t('lootBulk')}>
      <div class="rlc-dialog rlc-lt-reroll rlc-lt-bulk">
        <h2>{t('lootBulk')}</h2>
        <p class="rlc-muted">{t('lootBulkHint')}</p>
        <div class="rlc-lt-sections">
          {GROUPS.map(([g, label]) => {
            const list = items.filter((l) => lootGroup(l) === g);
            if (!list.length) return null;
            const ids = list.map((l) => l.lootId);
            const full = ids.every((id) => chosen.has(id));
            return (
              <div key={g} class="rlc-lt-section">
                <h3>
                  {t(label)} <small>{list.length}</small>
                  <button type="button" class="rlc-lt-bulk-all" disabled={done !== null} onClick={() => toggle(ids, !full)}>
                    {full ? t('lootBulkNone') : t('lootAll')}
                  </button>
                </h3>
                <div class="rlc-lt-grid rlc-lt-reroll-pool">
                  {list.map((l) => (
                    <button type="button" key={l.lootId} class="rlc-lt-tile" aria-label={lootName(l)} title={lootName(l)} aria-pressed={chosen.has(l.lootId)} data-rarity={rarityKey(l.rarity).toLowerCase() || undefined} disabled={done !== null} onClick={() => toggle([l.lootId], !chosen.has(l.lootId))}>
                      {l.tilePath ? <img src={l.tilePath} alt="" loading="lazy" decoding="async" /> : null}
                      {l.count > 1 ? <b class="rlc-lt-count">×{n.format(l.count)}</b> : null}
                      {unowned(l) ? <i class="rlc-lt-unowned">{t('lootNotOwned')}</i> : null}
                      <span>{lootName(l)}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div class="rlc-dialog-actions">
          <span class="rlc-muted rlc-lt-slot-count">{done !== null ? `${done}/${picked.length}` : gain || t('lootBulkEmpty')}</span>
          <button type="button" class="rlc-button" data-variant="primary" disabled={!picked.length || done !== null} onClick={() => setConfirm(true)}>
            {copies ? `${t('lootDisenchant')} ×${n.format(copies)}` : t('lootDisenchant')}
          </button>
          <button type="button" class="rlc-button" disabled={done !== null} onClick={onCancel}>
            {t('cancel')}
          </button>
        </div>
      </div>
      {confirm ? <Confirm message={fill(t('lootBulkConfirm'), { n: n.format(copies), gain })} confirmLabel={t('lootDisenchant')} onConfirm={() => void run()} onCancel={() => setConfirm(false)} /> : null}
    </div>
  );
}
