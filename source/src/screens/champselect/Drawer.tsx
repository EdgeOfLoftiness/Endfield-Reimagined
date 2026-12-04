import { createPortal, type ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { t, type TextKey } from '../../i18n';
import type { Champion } from '../../data/gamedata';
import { RoleIcon } from '../../ui/RoleIcon';
import { readSetting, writeSetting } from '../../shell/storage';
import { getJson } from '../profile/data';
import { positionKey } from '../lobby/format';
import { NO_BAN_ICON } from './logic';
import { BRAVERY_ICON } from './Teams';
import { local, localRect, viewHeight, viewWidth } from '../../ui/geometry';

export function Drawer({ onClose, tools, children }: { onClose: () => void; tools?: ComponentChildren; children: ComponentChildren }) {
  return (
    <div class="rlc-cs-drawer">
      <div class="rlc-cs-drawer-head">
        <h2>{t('tabChampions')}</h2>
        {tools ? <div class="rlc-cs-drawer-tools">{tools}</div> : null}
        <button type="button" class="rlc-cs-drawer-close" aria-label={t('csDrawerClose')} title={t('csDrawerClose')} onClick={onClose}>
          ✕
        </button>
      </div>
      {children}
    </div>
  );
}

export type GridOrder = 'mastery-desc' | 'mastery-asc' | 'name-asc' | 'name-desc';
export const GRID_ORDER_KEY = 'rlc.cs.gridOrder';
const ORDERS: readonly GridOrder[] = ['mastery-desc', 'mastery-asc', 'name-asc', 'name-desc'];

export function useGridControls(open: boolean) {
  const [query, setQuery] = useState('');
  const [order, setOrderState] = useState<GridOrder>(() => {
    const saved = readSetting<unknown>(GRID_ORDER_KEY, 'name-asc');
    return ORDERS.includes(saved as GridOrder) ? (saved as GridOrder) : 'name-asc';
  });
  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);
  const setOrder = (next: GridOrder) => {
    setOrderState(next);
    writeSetting(GRID_ORDER_KEY, next);
  };
  return { query, setQuery, order, setOrder };
}

const SORTS: Array<{ by: 'mastery' | 'name'; label: TextKey; first: GridOrder; second: GridOrder; hint: Record<string, TextKey> }> = [
  { by: 'mastery', label: 'csSortMastery', first: 'mastery-desc', second: 'mastery-asc', hint: { 'mastery-desc': 'csSortMasteryDesc', 'mastery-asc': 'csSortMasteryAsc' } },
  { by: 'name', label: 'csSortName', first: 'name-asc', second: 'name-desc', hint: { 'name-asc': 'csSortNameAsc', 'name-desc': 'csSortNameDesc' } },
];

export function GridControls({ query, setQuery, order, setOrder }: ReturnType<typeof useGridControls>) {
  return (
    <>
      <input type="search" class="rlc-input rlc-cs-search" placeholder={t('searchChampion')} aria-label={t('searchChampion')} value={query} onInput={(e) => setQuery(e.currentTarget.value)} />
      <div class="rlc-cs-sort" role="group" aria-label={t('csSortLabel')}>
        {SORTS.map((s) => {
          const on = order === s.first || order === s.second;
          const shown = on ? order : s.first;
          const down = shown === s.first;
          return (
            <button type="button" key={s.by} class="rlc-queue-chip" data-sort={s.by} data-dir={down ? 'down' : 'up'} aria-pressed={on} title={t(s.hint[shown]!)} aria-label={`${t(s.label)}: ${t(s.hint[shown]!)}`} onClick={() => setOrder(on ? (order === s.first ? s.second : s.first) : s.first)}>
              {t(s.label)}
              <span class="rlc-cs-sort-dir" aria-hidden="true">
                {down ? '↓' : '↑'}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

export function useMasteryPoints(puuid: string | null | undefined): Map<number, number> {
  const [points, setPoints] = useState<Map<number, number>>(new Map());
  useEffect(() => {
    if (!puuid) return;
    let live = true;
    void getJson<Array<{ championId: number; championPoints: number }>>(`/lol-champion-mastery/v1/${encodeURIComponent(puuid)}/champion-mastery`).then((m) => {
      if (live && Array.isArray(m)) setPoints(new Map(m.map((x) => [x.championId, x.championPoints])));
    });
    return () => void (live = false);
  }, [puuid]);
  return points;
}

export function orderChampions(order: GridOrder, mastery: Map<number, number>) {
  const byName = (a: Champion, b: Champion) => a.name.localeCompare(b.name);
  const pts = (c: Champion) => mastery.get(c.id) ?? 0;
  switch (order) {
    case 'mastery-desc':
      return (a: Champion, b: Champion) => pts(b) - pts(a) || byName(a, b);
    case 'mastery-asc':
      return (a: Champion, b: Champion) => pts(a) - pts(b) || byName(a, b);
    case 'name-desc':
      return (a: Champion, b: Champion) => byName(b, a);
    default:
      return byName;
  }
}

export const LANES = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'] as const;
export type Lane = (typeof LANES)[number];

interface GridProps {
  ids: number[];
  champions: Map<number, Champion>;
  selected: number;
  onPick: (id: number) => void;
  lanes: Record<string, { recommendedPositions?: string[] }>;
  favorites: Map<number, string[]>;
  initialLane: Lane | null;
  onFavorite: (id: number, lane: Lane) => void;
  onHover?: (id: number | null) => void;
  blocked?: Map<number, 'banned' | 'picked'>;
  wanted?: Set<number>;
  crowd?: Set<number>;
  bravery?: { selected: boolean; onPick: () => void };
  none?: { selected: boolean; onPick: () => void };
  query?: string;
  order?: GridOrder;
  mastery?: Map<number, number>;
}

const NO_MASTERY = new Map<number, number>();

export const CROWD_ICON ='/fe/lol-champ-select/images/config/champ-crowd-favorite.png';

export function ChampionGrid({ ids, champions, selected, onPick, lanes, favorites, initialLane, onFavorite, onHover, blocked, wanted, crowd, bravery, none, query = '', order = 'name-asc', mastery = NO_MASTERY }: GridProps) {
  const [lane, setLane] = useState<Lane | 'ALL' | null>(initialLane);
  const [menu, setMenu] = useState<{ id: number; x: number; y: number; from: HTMLElement } | null>(null);
  const openMenu = (e: MouseEvent | KeyboardEvent, id: number) => {
    e.preventDefault();
    const from = e.currentTarget as HTMLElement;
    const r = localRect(from);
    const mouse = e instanceof MouseEvent && (e.clientX || e.clientY);
    setMenu({ id, x: mouse ? local(e.clientX) : r.left, y: mouse ? local(e.clientY) : r.bottom, from });
  };
  const closeMenu = () => {
    menu?.from.focus();
    setMenu(null);
  };
  const q = query.trim().toLowerCase();
  const byLane = lane !== null && lane !== 'ALL' ? lane : null;
  const isFav = (id: number) => byLane !== null && (favorites.get(id) ?? []).includes(byLane.toLowerCase());
  const isFan = (id: number) => lane !== 'ALL' && !!crowd?.has(id) && !blocked?.has(id);
  const sorted = orderChampions(order, mastery);
  const list = ids
    .filter((id) => id > 0)
    .map((id) => champions.get(id) ?? { id, name: String(id), icon: '', roles: [] })
    .filter((c) => (!q || c.name.toLowerCase().includes(q)) && (!byLane || !lanes[String(c.id)]?.recommendedPositions?.length || lanes[String(c.id)]!.recommendedPositions!.includes(byLane)))
    .sort((a, b) => Number(isFan(b.id)) - Number(isFan(a.id)) || Number(isFav(b.id)) - Number(isFav(a.id)) || sorted(a, b));
  return (
    <div class="rlc-cs-grid-wrap">
      <div class="rlc-cs-filters">
        <button type="button" class="rlc-queue-chip" aria-pressed={lane === 'ALL'} onClick={() => setLane(lane === 'ALL' ? null : 'ALL')}>
          {t('csAll')}
        </button>
        {LANES.map((l) => (
          <button type="button" key={l} class="rlc-queue-chip rlc-cs-lane" aria-pressed={lane === l} onClick={() => setLane(lane === l ? null : l)}>
            <RoleIcon role={l} />
            {t(positionKey(l)!)}
          </button>
        ))}
      </div>
      <div class="rlc-cs-grid" onMouseLeave={() => onHover?.(null)}>
        {none && !q ? (
          <div key="none" class="rlc-cs-tile" data-none="true">
            <button type="button" class="rlc-cs-champ" aria-label={t('csBanNone')} title={t('csBanNone')} aria-pressed={none.selected} onMouseEnter={() => onHover?.(null)} onClick={none.onPick}>
              <img src={NO_BAN_ICON} alt="" />
            </button>
            <span class="rlc-cs-tile-name" aria-hidden="true">
              {t('csBanNone')}
            </span>
          </div>
        ) : null}
        {bravery && !q ? (
          <div key="bravery" class="rlc-cs-tile" data-bravery="true">
            <button type="button" class="rlc-cs-champ" aria-label={t('csBravery')} title={t('csBraveryHint')} aria-pressed={bravery.selected} onMouseEnter={() => onHover?.(null)} onClick={bravery.onPick}>
              <img src={BRAVERY_ICON} alt="" />
            </button>
            <span class="rlc-cs-tile-name" aria-hidden="true">
              {t('csBravery')}
            </span>
          </div>
        ) : null}
        {list.map((c) => {
          const state = blocked?.get(c.id);
          const want = !state && wanted?.has(c.id);
          const fan = !state && crowd?.has(c.id);
          const note = state ? t(state === 'banned' ? 'csBanned' : 'csPicked') : want ? t('csAllyWants') : fan ? t('csCrowdFavorite') : '';
          const label = note ? `${c.name} · ${note}` : c.name;
          return (
          <div key={c.id} class="rlc-cs-tile" data-state={state} data-wanted={want ? 'true' : undefined}>
            <button type="button" class="rlc-cs-champ" aria-label={label} title={label} aria-pressed={c.id === selected} disabled={!!state} onMouseEnter={() => onHover?.(c.id)} onClick={() => onPick(c.id)}
              onContextMenu={(e) => openMenu(e, c.id)}
              onKeyDown={(e) => (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) && openMenu(e, c.id)}
            >
              {c.icon ? <img src={c.icon} alt="" loading="lazy" decoding="async" /> : null}
              {fan ? <img class="rlc-cs-crowd" src={CROWD_ICON} alt="" /> : null}
            </button>
            <span class="rlc-cs-tile-name" aria-hidden="true">
              {c.name}
            </span>
            {byLane ? (
              <button type="button" class="rlc-cs-fav" aria-label={t('favorite')} title={t('favorite')} aria-pressed={isFav(c.id)} onClick={() => onFavorite(c.id, byLane)}>
                ★
              </button>
            ) : (favorites.get(c.id)?.length ?? 0) > 0 ? (
              <span class="rlc-cs-fav-mark" aria-hidden="true">
                ★
              </span>
            ) : null}
            {want ? <span class="rlc-cs-want" aria-hidden="true" /> : null}
          </div>
          );
        })}
      </div>
      {menu ? (
        <FavMenu
          name={champions.get(menu.id)?.name ?? ''}
          at={menu}
          favorited={favorites.get(menu.id) ?? []}
          onToggle={(l) => {
            onFavorite(menu.id, l);
            closeMenu();
          }}
          onClose={closeMenu}
        />
      ) : null}
    </div>
  );
}

const MARGIN = 8;
const fit = (at: number, size: number, room: number) => Math.max(MARGIN, Math.min(at, room - size - MARGIN));

function FavMenu({ name, at, favorited, onToggle, onClose }: { name: string; at: { x: number; y: number }; favorited: string[]; onToggle: (lane: Lane) => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: at.x, y: at.y });
  useLayoutEffect(() => {
    const el = ref.current!;
    setPos({ x: fit(at.x, el.offsetWidth, viewWidth()), y: fit(at.y, el.offsetHeight, viewHeight()) });
    el.querySelector<HTMLElement>('[role="menuitemcheckbox"]')?.focus();
  }, [at.x, at.y]);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === 'Tab') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const items = [...ref.current!.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')];
      const i = items.indexOf(document.activeElement as HTMLElement);
      items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
    }
  };
  return createPortal(
    <>
      <div
        class="rlc-cs-ctx-backdrop"
        onClick={onClose}
        onContextMenu={(e) => {
          e.preventDefault();
          onClose();
        }}
      />
      <div ref={ref} class="rlc-cs-ctx" role="menu" aria-label={name} style={{ left: pos.x, top: pos.y }} onKeyDown={onKey}>
        <p class="rlc-cs-ctx-title" aria-hidden="true">
          {name}
        </p>
        {LANES.map((l) => (
          <button type="button" key={l} role="menuitemcheckbox" aria-checked={favorited.includes(l.toLowerCase())} onClick={() => onToggle(l)}>
            <RoleIcon role={l} />
            <span>
              {t('csFavFor')} {t(positionKey(l)!)}
            </span>
            <span class="rlc-cs-ctx-check" aria-hidden="true">
              ★
            </span>
          </button>
        ))}
      </div>
    </>,
    document.getElementById('rlc-root') ?? document.body,
  );
}
