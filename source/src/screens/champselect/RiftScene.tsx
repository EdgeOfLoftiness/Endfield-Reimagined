import { useLayoutEffect, useRef } from 'preact/hooks';
import { clientLocale, t } from '../../i18n';
import type { Lcu } from '../../lcu';
import type { Champion } from '../../data/gamedata';
import { RoleIcon, roleOf } from '../../ui/RoleIcon';
import { positionKey } from '../lobby/format';
import { displayedChampion, type Cell } from './logic';
import type { Area } from './scene/camera';
import { laneOf, sideName, spotsFor, type Side } from './scene/rift';
import { mountRift, type RiftHandle, type RiftState } from './scene/riftScene';
import { useCellName } from './Teams';
import { localRect } from '../../ui/geometry';

const REPLAY_MS = 90_000;
let seenAt = -Infinity;
export const forgetRiftIntro = (): void => void (seenAt = -Infinity);

interface PinProps {
  cell: Cell;
  me: boolean;
  champions: Map<number, Champion>;
  name: Lcu['name'];
  at: (el: HTMLElement | null) => void;
}
export function Pin({ cell, me, champions, name, at }: PinProps) {
  const shown = displayedChampion(cell);
  const champ = shown ? champions.get(shown.championId) : undefined;
  const who = useCellName(cell, name);
  const role = roleOf(cell.assignedPosition);
  const pos = positionKey(role);
  return (
    <div ref={at} class="rlc-rift-pin" data-me={me ? 'true' : undefined} data-state={!champ ? 'empty' : shown!.locked ? 'locked' : 'hover'}>
      <div class="rlc-rift-pin-in">
        <span class="rlc-rift-face">
          {champ?.icon ? <img src={champ.icon} alt="" /> : <b aria-hidden="true">?</b>}
          {pos ? (
            <span class="rlc-rift-role" role="img" aria-label={t(pos)} title={t(pos)}>
              <RoleIcon role={role} />
            </span>
          ) : null}
        </span>
        <span class="rlc-rift-tag">
          {who ? <span class="rlc-rift-who">{who}</span> : null}
          <i>{champ?.name ?? t('cellPicking')}</i>
          {me ? <u>{t('socYou')}</u> : null}
        </span>
        <span class="rlc-rift-stem" />
      </div>
    </div>
  );
}

export const freeArea =
  (host: HTMLElement) =>
  (w: number, h: number): Area => {
    const rect = (el: Element | null | undefined) => (el ? localRect(el) : undefined);
    const o = localRect(host);
    const center = rect(host.parentElement?.querySelector('.rlc-cs-center'));
    const head = rect(host.parentElement?.querySelector('.rlc-cs-head'));
    const label = rect(host.querySelector('.rlc-cs-map-side'));
    if (!center?.width) return [w * 0.2, h * 0.16, w * 0.82, h * 0.8];
    return [center.left - o.left, (head?.bottom ?? center.top) - o.top + 8, center.right - o.left, (label?.height ? label.top : center.bottom) - o.top - 12];
  };

export interface RiftSceneProps {
  side: Side;
  cells: Cell[];
  localCellId: number;
  champions: Map<number, Champion>;
  name: Lcu['name'];
  diving?: boolean;
  onFail: () => void;
}

export function RiftScene({ side, cells, localCellId, champions, name, diving = false, onFail }: RiftSceneProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<RiftHandle | null>(null);
  const els = useRef(new Map<number, HTMLElement>());
  const meIndex = cells.findIndex((c) => c.cellId === localCellId);
  const lane = laneOf(cells[meIndex]?.assignedPosition);
  const order = cells.map((_, i) => i).sort((a, b) => Number(a === meIndex) - Number(b === meIndex));
  const spots = spotsFor(side, cells.map((c) => c.assignedPosition));
  const state = (): RiftState => ({
    side,
    lane,
    diving,
    pins: order.flatMap((i) => {
      const el = els.current.get(cells[i]!.cellId);
      return el ? [{ el, spot: spots[i]!, me: i === meIndex }] : [];
    }),
  });

  useLayoutEffect(() => {
    const host = root.current!;
    const area = freeArea(host);
    const made = mountRift(canvas.current!, host, state(), { intro: !diving && performance.now() - seenAt > REPLAY_MS, area, onFail });
    if (!made) return onFail();
    handle.current = made;
    return () => {
      seenAt = performance.now();
      handle.current = null;
      made.dispose();
    };
  }, []);
  useLayoutEffect(() => handle.current?.update(state()));

  return (
    <div ref={root} class="rlc-cs-map rlc-rift" data-side={side} data-lane={lane ?? undefined} data-diving={diving ? 'true' : undefined}>
      <canvas ref={canvas} class="rlc-rift-canvas" aria-hidden="true" />
      <div class="rlc-rift-pins">
        {order.map((i) => {
          const c = cells[i]!;
          return <Pin key={c.cellId} cell={c} me={i === meIndex} champions={champions} name={name} at={(el) => (el ? els.current.set(c.cellId, el) : els.current.delete(c.cellId))} />;
        })}
      </div>
      <p class="rlc-cs-map-side">{sideName(side, clientLocale())}</p>
    </div>
  );
}
