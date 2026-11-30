import { useLayoutEffect, useRef } from 'preact/hooks';
import { clientLocale } from '../../i18n';
import { freeArea, Pin, type RiftSceneProps } from './RiftScene';
import { abyssSpots } from './scene/abyss';
import { mountAbyss, type AbyssHandle, type AbyssState } from './scene/abyssScene';
import { sideName } from './scene/rift';

const REPLAY_MS = 90_000;
let seenAt = -Infinity;
export const forgetAbyssIntro = (): void => void (seenAt = -Infinity);

export interface AbyssSceneProps extends RiftSceneProps {
  dim?: boolean;
}

export function AbyssScene({ side, cells, localCellId, champions, name, diving = false, dim = false, onFail }: AbyssSceneProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<AbyssHandle | null>(null);
  const els = useRef(new Map<number, HTMLElement>());
  const meIndex = cells.findIndex((c) => c.cellId === localCellId);
  const order = cells.map((_, i) => i).sort((a, b) => Number(a === meIndex) - Number(b === meIndex));
  const spots = abyssSpots(cells.length, meIndex);
  const state = (): AbyssState => ({
    side,
    diving,
    pins: order.flatMap((i) => {
      const el = els.current.get(cells[i]!.cellId);
      return el ? [{ el, spot: spots[i]!, me: i === meIndex }] : [];
    }),
  });

  useLayoutEffect(() => {
    const host = root.current!;
    const made = mountAbyss(canvas.current!, host, state(), { intro: !diving && !dim && performance.now() - seenAt > REPLAY_MS, area: freeArea(host), onFail });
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
    <div ref={root} class="rlc-cs-map rlc-rift rlc-abyss" data-side={side} data-diving={diving ? 'true' : undefined} data-dim={dim && !diving ? 'true' : undefined}>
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
