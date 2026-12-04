import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Spell } from '../../data/gamedata';
import { locale, t, type TextKey } from '../../i18n';
import type { Lcu } from '../../lcu';
import { request } from '../../lcu/request';
import type { LolPerksPerkPageResource, LolPerksPlayerInventory } from '../../lcu/types';
import { Confirm } from '../../shell/overlays/Confirm';
import { prefs, setPrefs } from '../../shell/prefs';
import { Crossfade } from '../../ui/Crossfade';
import { useAction } from '../../ui/useAction';
import { useEscape } from '../../ui/useEscape';
import { changePrimary, changeSub, fromIds, fromPage, isComplete, pickSecondary, plain, selectedIds, slotsOf, type Draft, type Perk, type Style } from '../collection/runeLogic';
import { getJson } from '../profile/data';
import { roleOf, RoleIcon } from '../../ui/RoleIcon';
import { opggPosition, OPGG_REGION, recommendVs, type OpggPosition, type Rec } from './opgg';
import { RecommendIcon } from './RecommendIcon';
import { backdropTone, useRandomWall, wallUrl } from '../../endfield/walls';
import { localRect } from '../../ui/geometry';

type Page = LolPerksPerkPageResource;
type Me = { spell1Id: number; spell2Id: number };

const PAGES = '/lol-perks/v1/pages';
const CURRENT = '/lol-perks/v1/currentpage';
const INVENTORY = '/lol-perks/v1/inventory';
const MY_SELECTION = '/lol-champ-select/v1/session/my-selection';
const FLASH = 4;

const POS_TEXT: Record<OpggPosition, TextKey> = { TOP: 'posTOP', JUNGLE: 'posJUNGLE', MID: 'posMIDDLE', ADC: 'posBOTTOM', SUPPORT: 'posUTILITY' };

export interface RecoContext {
  championId: number;
  position: string;
  enemies: number[];
  laneEnemy: number;
  champions: Map<number, { name: string; icon?: string }>;
  spells: Map<number, Spell>;
  me: Me;
  mapId?: number;
}

export function spellOrder([a, b]: [number, number], me: Me) {
  const swap = (me.spell2Id === FLASH && a === FLASH) || (me.spell1Id === FLASH && b === FLASH);
  return swap ? { spell1Id: b, spell2Id: a } : { spell1Id: a, spell2Id: b };
}

const regionOf = (_lcu: Lcu) => OPGG_REGION;

const recName = (reco: RecoContext, pos: OpggPosition) => `${reco.champions.get(reco.championId)?.name ?? ''} ${t(POS_TEXT[pos])}`.trim();
const pct = (x: number) => new Intl.NumberFormat(locale(), { style: 'percent', maximumFractionDigits: 1 }).format(x);

function target(pages: Page[], prefer: number | null): Page | null {
  const editable = pages.filter((p) => p.isEditable);
  return editable.find((p) => p.id === prefer) ?? editable.find((p) => p.current) ?? editable[0] ?? null;
}

export async function applyRec(rec: Rec, opts: { name: string; pages: Page[]; prefer: number | null; me?: Me | null }): Promise<number | null> {
  const body = { name: opts.name, primaryStyleId: rec.primary, subStyleId: rec.sub, selectedPerkIds: rec.perks, current: true };
  const inventory = await getJson<LolPerksPlayerInventory>(INVENTORY);
  let id: number | null = null;
  if (inventory?.canAddCustomPage) {
    id = (await request<Page>('POST', PAGES, body))?.id ?? null;
  } else {
    const page = target(opts.pages, opts.prefer);
    if (page) {
      await request('PUT', `${PAGES}/${page.id}`, { ...page, ...body });
      if (!page.current) await request('PUT', CURRENT, page.id);
      id = page.id;
    }
  }
  if (opts.me && rec.spells) await request('PATCH', MY_SELECTION, spellOrder(rec.spells, opts.me));
  return id;
}

export function useApplyOnLock(lcu: Lcu, reco: RecoContext | null, locked: boolean, sessionId: string) {
  const done = useRef<string | null>(null);
  const championId = reco?.championId ?? 0;
  const enemy = prefs.value.runesMatchup ? (reco?.laneEnemy ?? 0) : 0;
  useEffect(() => {
    if (!reco || !locked || championId <= 0 || !prefs.value.runesApplyOnLock) return;
    const key = `${sessionId}/${championId}/${enemy}`;
    if (done.current === key) return;
    done.current = key;
    const pos = opggPosition(reco.position) ?? 'MID';
    void recommendVs(regionOf(lcu), championId, pos, enemy)
      .then(({ recs }) => (recs?.[0] ? applyRec(recs[0], { name: recName(reco, pos), pages: lcu.perkPages.value.data ?? [], prefer: lcu.currentPerkPage.value.data?.id ?? null, me: reco.me }) : null))
      .catch(() => {});
  }, [locked, championId, sessionId, enemy]);
}

export interface GamePage {
  keystone?: { id: number; name?: string; iconPath?: string; recommendationDescriptor?: string };
  perks?: Array<{ id: number; name?: string; iconPath?: string }>;
  primaryPerkStyleId: number;
  secondaryPerkStyleId: number;
  primaryRecommendationAttribute?: string;
  recommendationId?: string;
  position?: string;
}

const ATTRIBUTES: Record<string, string> = {
  kMana: 'Mana',
  kGold: 'Gold',
  kHealing: 'Health Recovery',
  kMoveSpeed: 'Movement',
  kBurstDamage: 'Burst Damage',
  kDamagePerSecond: 'Sustained Damage',
  kDurability: 'Durability',
  kCooldown: 'Cooldowns',
};

export function recTitle(page: GamePage): string {
  const descriptor = page.keystone?.recommendationDescriptor ?? '';
  const base = descriptor.length <= 48 ? descriptor.split(',').map((s) => s.trim()) : [];
  const raw = page.primaryRecommendationAttribute ?? '';
  const extra = ATTRIBUTES[raw] ?? raw.replace(/^k(?=[A-Z])/, '').replace(/([a-z])([A-Z])/g, '$1 $2');
  const parts = [...base, extra].filter((x, i, all) => !!x && all.indexOf(x) === i);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} & ${parts[parts.length - 1]}` : (parts[0] ?? page.keystone?.name ?? '');
}

function useOpggRecs(reco: RecoContext | null, lane: OpggPosition, vs: number | null, on: boolean) {
  const matchup = prefs.value.runesMatchup;
  const wanted = vs ?? reco?.laneEnemy ?? 0;
  const enemy = reco && matchup && wanted > 0 && reco.enemies.includes(wanted) ? wanted : 0;
  const champion = reco?.championId ?? 0;
  const [state, setState] = useState<{ recs: Rec[] | null | undefined; general: boolean }>({ recs: undefined, general: false });
  useEffect(() => {
    if (!on || champion <= 0) return;
    let live = true;
    setState({ recs: undefined, general: false });
    void recommendVs(OPGG_REGION, champion, lane, enemy).then((r) => live && setState(r));
    return () => void (live = false);
  }, [on, champion, lane, enemy]);
  const askVs = matchup && vs === null && enemy === 0 && !!reco?.enemies.some((id) => id > 0);
  return { ...state, enemy, askVs, matchup };
}

function useGamePages(reco: RecoContext | null, lane: OpggPosition | null): GamePage[] | null | undefined {
  const champion = reco?.championId ?? 0;
  const position = lane ? roleOf(lane) : 'NONE';
  const map = reco?.mapId ?? 11;
  const [pages, setPages] = useState<GamePage[] | null | undefined>(undefined);
  useEffect(() => {
    if (champion <= 0) return void setPages(null);
    let live = true;
    setPages(undefined);
    void getJson<GamePage[]>(`/lol-perks/v1/recommended-pages/champion/${champion}/position/${encodeURIComponent(position)}/map/${map}`).then((r) => live && setPages(Array.isArray(r) ? r.filter((p) => p.perks?.length === 9 && p.keystone) : null));
    return () => void (live = false);
  }, [champion, position, map]);
  return pages;
}

type Tip = { id: number; x: number; y: number; up: boolean };
const TIP_HALF = 140;

export function RuneEditor({ lcu, mode, initialPageId = null, initialTab = 'editor', reco = null, onClose }: { lcu: Lcu; mode: 'overlay' | 'full'; initialPageId?: number | null; initialTab?: 'editor' | 'recommender'; reco?: RecoContext | null; onClose: () => void }) {
  const [styles, setStyles] = useState<Style[]>([]);
  const [perks, setPerks] = useState<Map<number, Perk>>(new Map());
  const [inventory, setInventory] = useState<LolPerksPlayerInventory | null>(null);
  const loadInventory = () => void getJson<LolPerksPlayerInventory>(INVENTORY).then(setInventory);
  useEffect(() => {
    let live = true;
    void getJson<Style[]>('/lol-perks/v1/styles').then((s) => live && setStyles(s ?? []));
    void getJson<Perk[]>('/lol-perks/v1/perks').then((p) => live && setPerks(new Map((p ?? []).map((x) => [x.id, x]))));
    loadInventory();
    return () => void (live = false);
  }, []);

  const pages = lcu.perkPages.value.data ?? [];
  const [pageId, setPageId] = useState<number | null>(initialPageId);
  const page = pages.find((p) => p.id === pageId) ?? pages.find((p) => p.current) ?? pages[0] ?? null;
  const [draft, setDraft] = useState<Draft | null>(null);
  const [name, setName] = useState('');
  useEffect(() => {
    if (!styles.length) return;
    if (page) {
      setDraft(fromPage(page, styles));
      setName(page.name);
    } else {
      const s = styles[0]!;
      setDraft(fromIds(s.id, s.defaultSubStyle, s.defaultPerks));
      setName('');
    }
  }, [page?.id, page?.lastModified, styles.length]);

  const view = prefs.value.runeView;
  const detail = view === 'detail';
  const [tab, setTab] = useState<'editor' | 'recommender'>(reco ? initialTab : 'editor');
  const [source, setSource] = useState<'game' | 'opgg'>('game');
  const [vs, setVs] = useState<number | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [tip, setTip] = useState<Tip | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useEscape(() => {
    if (deleting) return;
    if (open) setOpen(null);
    else onClose();
  });
  useEffect(() => {
    setOpen(null);
    setTip(null);
  }, [view, tab, page?.id]);

  const assigned = opggPosition(reco?.position);
  const gamePages = useGamePages(reco, assigned);
  const lane: OpggPosition = assigned ?? opggPosition(gamePages?.[0]?.position) ?? 'MID';
  const canRecommend = !!reco;
  const opgg = !!reco && prefs.value.runesAuto;
  const showOpgg = tab === 'recommender' && source === 'opgg' && opgg;
  const op = useOpggRecs(reco, lane, vs, showOpgg);

  const save = useAction(() => request('PUT', `${PAGES}/${page!.id}`, { ...page, name: name.trim() || page!.name, primaryStyleId: draft!.primary, subStyleId: draft!.sub, selectedPerkIds: selectedIds(draft!) }));
  const create = useAction(async () => {
    const created = await request<Page>('POST', PAGES, { name: t('newPage'), primaryStyleId: draft?.primary, subStyleId: draft?.sub, selectedPerkIds: draft ? selectedIds(draft) : [], current: true });
    if (created?.id) setPageId(created.id);
    loadInventory();
  });
  const choose = useAction((id: number) => request('PUT', CURRENT, id));
  const takeRec = useAction(async (rec: Rec, withSpells: boolean) => {
    const label = reco ? recName(reco, lane) : '';
    const id = await applyRec(rec, { name: label || t('newPage'), pages, prefer: page?.id ?? null, me: withSpells ? reco?.me : null });
    if (id) setPageId(id);
    setTab('editor');
  });
  const takeGame = { pending: takeRec.pending, run: (g: GamePage) => takeRec.run({ primary: g.primaryPerkStyleId, sub: g.secondaryPerkStyleId, perks: (g.perks ?? []).map((p) => p.id), win: 0, pick: 0, spells: null }, false) };
  const canCreate = inventory?.canAddCustomPage !== false;

  const primary = styles.find((s) => s.id === draft?.primary);
  const sub = styles.find((s) => s.id === draft?.sub);
  const wall = useRandomWall();
  const tone = backdropTone(wall?.luma);

  const showTip = (id: number, el: HTMLElement) => {
    const box = root.current ? localRect(root.current) : null;
    if (!box) return;
    const r = localRect(el);
    const up = r.top - box.top > 150;
    const x = Math.min(Math.max(r.left + r.width / 2 - box.left, TIP_HALF + 8), box.width - TIP_HALF - 8);
    setTip({ id, x, y: up ? r.top - box.top - 10 : r.bottom - box.top + 10, up });
  };
  const hideTip = () => setTip(null);
  const rune = (id: number, on: boolean, onPick: () => void, kind?: 'key' | 'shard', key: string | number = id) => {
    const p = perks.get(id);
    return (
      <button type="button" key={key} class="rlc-re-rune" data-kind={kind} data-id={id} aria-pressed={on} aria-label={p?.name ?? ''} onMouseEnter={(e) => showTip(id, e.currentTarget)} onMouseLeave={hideTip} onFocus={(e) => showTip(id, e.currentTarget)} onBlur={hideTip} onClick={onPick}>
        {p?.iconPath ? <img src={p.iconPath} alt="" draggable={false} /> : null}
      </button>
    );
  };
  const treeIcon = (s: Style | undefined) => (s?.iconPath ? <img src={s.iconPath} alt="" draggable={false} /> : null);
  const trees = (list: Style[], current: number, onPick: (id: number) => void) =>
    list.map((s) => (
      <button type="button" key={s.id} class="rlc-re-tree-pick" data-tree={s.id} aria-pressed={s.id === current} aria-label={s.name} title={s.name} onClick={() => s.id !== current && onPick(s.id)}>
        {treeIcon(s)}
      </button>
    ));

  const pickPrimary = (id: number) => draft && setDraft(changePrimary(draft, id, styles));
  const pickSub = (id: number) => draft && setDraft(changeSub(draft, id));
  const subChoices = sub && primary ? styles.filter((s) => s.id !== primary.id && primary.allowedSubStyles.includes(s.id)) : [];

  let board: ComponentChildren = null;
  if (draft && primary) {
    const main = slotsOf(primary);
    const subRows = sub ? slotsOf(sub).rows : [];
    const rowOf = (id: number) => subRows.findIndex((r) => r.includes(id));
    const setShard = (i: number, id: number) => {
      const next = [...draft.shards];
      next[i] = id;
      setDraft({ ...draft, shards: next });
    };
    const setMinor = (i: number, id: number) => {
      const next = [...draft.primaryPerks];
      next[i] = id;
      setDraft({ ...draft, primaryPerks: next });
    };
    if (!detail) {
      board = (
        <div class="rlc-re-board" data-view="quick">
          <section class="rlc-re-col" data-tree={primary.id} data-side="primary">
            <div class="rlc-re-ghead">
              <span class="rlc-re-tree-big">{treeIcon(primary)}</span>
              <div class="rlc-re-trees" role="group" aria-label={t('runePrimary')}>
                {trees(styles, primary.id, pickPrimary)}
              </div>
            </div>
            <div class="rlc-re-rows">
              <div class="rlc-re-label">{t('runeKeystones')}</div>
              <div class="rlc-re-slot" data-kind="key" data-done={main.keystone.includes(draft.keystone)}>
                {main.keystone.map((id) => rune(id, draft.keystone === id, () => setDraft({ ...draft, keystone: id }), 'key'))}
              </div>
              {main.rows.map((row, i) => (
                <div class="rlc-re-slot" key={`p${i}`} data-done={row.includes(draft.primaryPerks[i] ?? 0)}>
                  {row.map((id) => rune(id, draft.primaryPerks[i] === id, () => setMinor(i, id)))}
                </div>
              ))}
            </div>
          </section>
          <section class="rlc-re-col" data-tree={sub?.id ?? 0} data-side="sub">
            <div class="rlc-re-ghead">
              <span class="rlc-re-tree-big">{treeIcon(sub)}</span>
              <div class="rlc-re-trees" role="group" aria-label={t('runeSecondary')}>
                {trees(subChoices, draft.sub, pickSub)}
              </div>
            </div>
            <div class="rlc-re-rows">
              {subRows.map((row, i) => (
                <div class="rlc-re-slot" key={`s${i}`} data-done={row.some((id) => draft.secondary.includes(id))}>
                  {row.map((id) => rune(id, draft.secondary.includes(id), () => setDraft(pickSecondary(draft, id, styles))))}
                </div>
              ))}
              <div class="rlc-re-shards">
                {main.shards.map((row, i) => (
                  <div class="rlc-re-slot" key={`f${i}`} data-kind="shard" data-done={row.includes(draft.shards[i] ?? 0)}>
                    {row.map((id) => rune(id, draft.shards[i] === id, () => setShard(i, id), 'shard', `${i}-${id}`))}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      );
    } else {
      const line = (key: string, kind: 'key' | 'minor' | 'shard', selected: number | undefined, options: number[], onPick: (id: number) => void) => {
        const p = selected ? perks.get(selected) : undefined;
        const expanded = open === key;
        const toggle = () => setOpen(expanded ? null : key);
        return (
          <div class="rlc-re-line" key={key} data-kind={kind} data-open={expanded ? '' : undefined} data-many={options.length > 4 ? '' : undefined}>
            <button type="button" class="rlc-re-line-icon" aria-expanded={expanded} aria-label={p?.name ?? t('runePickOne')} onClick={toggle}>
              {p?.iconPath ? <img src={p.iconPath} alt="" draggable={false} /> : <i />}
            </button>
            {expanded ? (
              <div class="rlc-re-line-opts" role="group" aria-label={p?.name ?? t('runePickOne')}>
                {options.map((id) =>
                  rune(
                    id,
                    id === selected,
                    () => {
                      onPick(id);
                      setOpen(null);
                      hideTip();
                    },
                    kind === 'key' ? 'key' : kind === 'shard' ? 'shard' : undefined,
                    `${key}-${id}`,
                  ),
                )}
              </div>
            ) : (
              <button type="button" class="rlc-re-line-text" onClick={toggle}>
                {kind === 'shard' ? null : <b>{p?.name ?? t('runePickOne')}</b>}
                <span>{p ? plain(p.shortDesc ?? p.longDesc) : t('runePickHint')}</span>
              </button>
            )}
          </div>
        );
      };
      const head = (key: string, s: Style | undefined, list: Style[], current: number, onPick: (id: number) => void) => {
        const expanded = open === key;
        const toggle = () => setOpen(expanded ? null : key);
        return (
          <div class="rlc-re-line" data-kind="tree" data-open={expanded ? '' : undefined}>
            <button type="button" class="rlc-re-tree-big" aria-expanded={expanded} aria-label={s?.name ?? ''} onClick={toggle}>
              {treeIcon(s)}
            </button>
            {expanded ? (
              <div class="rlc-re-trees" role="group" aria-label={s?.name ?? ''}>
                {trees(list, current, (id) => {
                  onPick(id);
                  setOpen(null);
                })}
              </div>
            ) : (
              <button type="button" class="rlc-re-line-text" onClick={toggle}>
                <b>{s?.name ?? ''}</b>
                <span>{plain(s?.tooltip)}</span>
              </button>
            )}
          </div>
        );
      };
      const chosen = [...draft.secondary].sort((a, b) => rowOf(a) - rowOf(b));
      const subLine = (i: number) => {
        const selected = chosen[i];
        const other = chosen[1 - i];
        const options = subRows.filter((_, r) => other === undefined || r !== rowOf(other)).flat();
        return line(`s${i}`, 'minor', selected, options, (id) => setDraft({ ...draft, secondary: other === undefined ? [...draft.secondary.filter((x) => x !== selected), id].slice(-2) : [other, id] }));
      };
      board = (
        <div class="rlc-re-board" data-view="detail">
          <section class="rlc-re-col" data-tree={primary.id} data-side="primary">
            {head('tp', primary, styles, primary.id, pickPrimary)}
            <div class="rlc-re-label">{t('runeKeystones')}</div>
            {line('k', 'key', draft.keystone, main.keystone, (id) => setDraft({ ...draft, keystone: id }))}
            {main.rows.map((row, i) => line(`p${i}`, 'minor', draft.primaryPerks[i], row, (id) => setMinor(i, id)))}
          </section>
          <section class="rlc-re-col" data-tree={sub?.id ?? 0} data-side="sub">
            {head('ts', sub, subChoices, draft.sub, pickSub)}
            {subLine(0)}
            {subLine(1)}
            <div class="rlc-re-shards">{main.shards.map((row, i) => line(`f${i}`, 'shard', draft.shards[i], row, (id) => setShard(i, id)))}</div>
          </section>
        </div>
      );
    }
  }

  let recs: ComponentChildren = null;
  let recHint: string = t('runeRecoHint');
  if (tab === 'recommender' && reco) {
    const icon = (id: number, fallback?: string) => perks.get(id)?.iconPath ?? fallback;
    const row = (ids: number[], fallbacks: Array<string | undefined>, tree: number) => (
      <span class="rlc-re-gcard-row" data-tree={tree}>
        {ids.map((id, j) => (icon(id, fallbacks[j]) ? <img key={j} src={icon(id, fallbacks[j])} alt={perks.get(id)?.name ?? ''} /> : <i key={j} />))}
      </span>
    );
    const opggOn = source === 'opgg' && opgg;
    let cards: ComponentChildren;
    if (reco.championId <= 0) cards = <p class="rlc-re-reco-note">{t('runeRecoNoChamp')}</p>;
    else if (opggOn) {
      const enemyName = reco.champions.get(op.enemy)?.name ?? '';
      recHint = op.askVs ? t('runeRecoPickVs') : op.enemy > 0 && op.general && op.recs?.length ? t('runeRecoFew') : op.enemy > 0 && !op.general ? `${t('runeRecoAgainst')} ${enemyName}` : t('runeRecoGeneral');
      cards =
        op.recs === undefined ? (
          <p class="rlc-re-reco-note">{t('runeRecoLoading')}</p>
        ) : !op.recs?.length ? (
          <p class="rlc-re-reco-note">{t('runeRecoNone')}</p>
        ) : (
          <div class="rlc-re-gcards" data-source="opgg">
            {op.recs.map((r, i) => (
              <button type="button" key={i} class="rlc-re-gcard" data-tree={r.primary} disabled={takeRec.pending} onClick={() => takeRec.run(r, true)}>
                <img class="rlc-re-gcard-key" src={icon(r.perks[0]!)} alt="" />
                {row(r.perks.slice(1, 4), [], r.primary)}
                <b>{perks.get(r.perks[0]!)?.name ?? ''}</b>
                {row(r.perks.slice(4, 6), [], r.sub)}
                <span class="rlc-re-gcard-stats">
                  <em class="rlc-re-rec-wr" title={t('runeWinRate')}>
                    {pct(r.win)}
                  </em>
                  {t('runeWinRate')} · {pct(r.pick)} {t('runeUsage')}
                </span>
                {r.spells ? (
                  <span class="rlc-re-gcard-spells" title={t('runeSpells')}>
                    {r.spells.map((id) => {
                      const sp = reco.spells.get(id);
                      return sp?.icon ? <img key={id} src={sp.icon} alt={sp.name} /> : null;
                    })}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        );
    } else
      cards =
        gamePages === undefined ? (
          <p class="rlc-re-reco-note">{t('runeRecoLoading')}</p>
        ) : !gamePages?.length ? (
          <p class="rlc-re-reco-note">{t('runeRecoNone')}</p>
        ) : (
          <div class="rlc-re-gcards" data-source="game">
            {gamePages.map((g, i) => {
              const ids = (g.perks ?? []).map((p) => p.id);
              const paths = (g.perks ?? []).map((p) => p.iconPath);
              return (
                <button type="button" key={g.recommendationId ?? i} class="rlc-re-gcard" data-tree={g.primaryPerkStyleId} disabled={takeGame.pending} onClick={() => takeGame.run(g)}>
                  <img class="rlc-re-gcard-key" src={icon(g.keystone!.id, g.keystone!.iconPath)} alt="" />
                  {row(ids.slice(1, 4), paths.slice(1, 4), g.primaryPerkStyleId)}
                  <b>{recTitle(g)}</b>
                  {row(ids.slice(4, 6), paths.slice(4, 6), g.secondaryPerkStyleId)}
                </button>
              );
            })}
          </div>
        );
    recs = (
      <div class="rlc-re-recview">
        <div class="rlc-re-filters">
          <div class="rlc-re-filter">
            <span class="rlc-re-flabel">{t('runeLane')}</span>
            <span class="rlc-re-lane" title={t(assigned ? 'runeLaneAssigned' : 'runeLaneChampion')}>
              <RoleIcon role={roleOf(lane)} />
              {t(POS_TEXT[lane])}
              <small>{t(assigned ? 'runeLaneAssigned' : 'runeLaneChampion')}</small>
            </span>
          </div>
          {opggOn && op.matchup ? (
            <div class="rlc-re-filter">
              <span class="rlc-re-flabel">{t('runeVs')}</span>
              <div class="rlc-re-vs">
                <button type="button" class="rlc-re-vs-all" aria-pressed={op.enemy === 0} onClick={() => setVs(0)}>
                  {t('runeVsAll')}
                </button>
                {reco.enemies.map((id, i) => {
                  if (id <= 0) return <span key={`e${i}`} class="rlc-re-vs-empty" title={t('runeVsPicking')} />;
                  const c = reco.champions.get(id);
                  return (
                    <button type="button" key={id} class="rlc-re-vs-champ" aria-pressed={op.enemy === id} aria-label={c?.name ?? ''} title={c?.name} onClick={() => setVs(id)}>
                      {c?.icon ? <img src={c.icon} alt="" /> : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
        {cards}
      </div>
    );
  }

  const tipPerk = tip ? perks.get(tip.id) : undefined;

  return (
    <div class="rlc-re" data-mode={mode} data-view={view} data-tab={tab} ref={root} role="dialog" aria-label={t('runePages')}>
      <div class="rlc-re-art" data-primary={draft?.primary} data-sub={draft?.sub} aria-hidden="true" style={{ '--re-dim': String(tone.dim), '--re-blur': `${tone.blur}px` }}>
        <Crossfade src={wall ? wallUrl(wall.file) : null} class="rlc-re-art-splash" />
      </div>
      <header class="rlc-re-top">
        {canRecommend ? (
          <div class="rlc-re-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'recommender'} onClick={() => setTab('recommender')}>
              <RecommendIcon />
              {t('runeRecommender')}
            </button>
            <button type="button" role="tab" aria-selected={tab === 'editor'} onClick={() => setTab('editor')}>
              {t('runeEditor')}
            </button>
          </div>
        ) : null}
        {tab === 'editor' ? (
          <div class="rlc-re-name">
            <span aria-hidden="true">✎</span>
            <input class="rlc-re-name-input" aria-label={t('pageName')} value={name} maxLength={50} disabled={!page?.isEditable} onInput={(e) => setName(e.currentTarget.value)} />
            <button type="button" class="rlc-re-list-toggle" aria-label={t('runePages')} aria-expanded={listOpen} onClick={() => setListOpen(!listOpen)}>
              ▾
            </button>
            {listOpen ? (
              <div class="rlc-re-list" role="menu">
                {pages.map((p) => (
                  <button
                    type="button"
                    role="menuitemradio"
                    key={p.id}
                    class="rlc-re-list-item"
                    aria-checked={p === page}
                    disabled={choose.pending}
                    onClick={() => {
                      setListOpen(false);
                      setPageId(p.id);
                      if (!p.current) choose.run(p.id);
                    }}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : opgg ? (
          <div class="rlc-re-views" role="group" aria-label={t('runeRecoTitle')}>
            <button type="button" aria-pressed={source === 'game'} onClick={() => setSource('game')}>
              {t('runeSourceGame')}
            </button>
            <button type="button" aria-pressed={source === 'opgg'} onClick={() => setSource('opgg')}>
              OP.GG
            </button>
          </div>
        ) : null}
        <span class="rlc-re-gap" />
        {tab === 'editor' ? (
          <>
            <button type="button" class="rlc-button" data-variant="primary" disabled={!page?.isEditable || !draft || !isComplete(draft) || save.pending} onClick={() => save.run()}>
              {t('save')}
            </button>
            <button type="button" class="rlc-re-icon" aria-label={t('runeNew')} title={canCreate ? t('runeNew') : t('runeFull')} disabled={!canCreate || !draft || create.pending} onClick={() => create.run()}>
              ＋
            </button>
            <button type="button" class="rlc-re-icon" aria-label={t('runeDelete')} title={t('runeDelete')} disabled={!page?.isDeletable} onClick={() => setDeleting(true)}>
              <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
                <path fill="currentColor" d="M6 1h4l1 1h3v2H2V2h3l1-1Zm-2.5 4h9l-.7 9.1A1 1 0 0 1 10.8 15H5.2a1 1 0 0 1-1-.9L3.5 5Zm3 2v6h1V7h-1Zm2 0v6h1V7h-1Z" />
              </svg>
            </button>
          </>
        ) : null}
        <button type="button" class="rlc-re-close" aria-label={t('close')} title={t('close')} onClick={onClose}>
          ✕
        </button>
      </header>

      <div class="rlc-re-body">{tab === 'recommender' ? recs : board}</div>

      <footer class="rlc-re-foot">
        {tab === 'editor' && gamePages?.length ? (
          <div class="rlc-re-quick" role="group" aria-label={t('runeGameRecs')}>
            {gamePages.map((g, i) => (
              <button type="button" key={g.recommendationId ?? i} class="rlc-re-quick-pick" data-tree={g.primaryPerkStyleId} aria-label={`${g.keystone?.name ?? ''} · ${recTitle(g)}`} title={`${g.keystone?.name ?? ''} · ${recTitle(g)}`} disabled={takeGame.pending} onClick={() => takeGame.run(g)}>
                {g.keystone?.iconPath ? <img src={perks.get(g.keystone.id)?.iconPath ?? g.keystone.iconPath} alt="" /> : null}
              </button>
            ))}
          </div>
        ) : null}
        {tab === 'editor' ? (
          <div class="rlc-re-views" role="group" aria-label={t('runeView')}>
            <button type="button" aria-pressed={!detail} title={t('runeQuickHint')} onClick={() => setPrefs({ runeView: 'quick' })}>
              {t('runeQuick')}
            </button>
            <button type="button" aria-pressed={detail} title={t('runeDetailHint')} onClick={() => setPrefs({ runeView: 'detail' })}>
              {t('runeDetail')}
            </button>
          </div>
        ) : null}
        <span class="rlc-re-hint">{tab === 'recommender' ? recHint : t(detail ? 'runeHintDetail' : 'runeHintQuick')}</span>
        {wall ? <span class="rlc-re-credit">ART {wall.artist}</span> : null}
      </footer>

      {tipPerk && tip ? (
        <div class="rlc-re-tip" role="tooltip" data-up={tip.up ? '' : undefined} style={{ left: `${tip.x}px`, top: `${tip.y}px` }}>
          <b>{tipPerk.name}</b>
          <span>{plain(tipPerk.longDesc ?? tipPerk.shortDesc)}</span>
        </div>
      ) : null}

      {deleting && page ? (
        <Confirm
          message={`${t('deletePageConfirm')} ${page.name}`}
          confirmLabel={t('runeDelete')}
          onConfirm={() => {
            void request('DELETE', `${PAGES}/${page.id}`)
              .then(loadInventory)
              .catch(() => {});
            setDeleting(false);
            setPageId(null);
          }}
          onCancel={() => setDeleting(false)}
        />
      ) : null}
    </div>
  );
}
