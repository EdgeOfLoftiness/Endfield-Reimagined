import { useLayoutEffect, useRef } from 'preact/hooks';
import { t } from '../../i18n';
import type { Subteam } from './logic';
import { freeArea, Pin, type RiftSceneProps } from './RiftScene';
import { mountArena, type ArenaHandle, type ArenaState } from './scene/arenaScene';
import { subteamLabel } from './Teams';

const REPLAY_MS = 90_000;
let seenAt = -Infinity;
export const forgetArenaIntro = (): void => void (seenAt = -Infinity);

export interface ArenaSceneProps extends Omit<RiftSceneProps, 'side' | 'cells'> {
  subteams: Subteam[];
}

export function ArenaScene({ subteams, localCellId, champions, name, diving = false, onFail }: ArenaSceneProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<ArenaHandle | null>(null);
  const els = useRef(new Map<number, HTMLElement>());
  const mine = subteams.findIndex((g) => g.mine);
  const order = subteams.map((_, i) => i).sort((a, b) => Number(a === mine) - Number(b === mine));
  const state = (): ArenaState => ({
    teams: subteams.length,
    mine,
    colors: subteams.map((g) => g.index % 8),
    diving,
    pins: order.flatMap((i) =>
      subteams[i]!.cells.flatMap((c, slot, all) => {
        const el = els.current.get(c.cellId);
        return el ? [{ el, team: i, slot, of: all.length, me: c.cellId === localCellId }] : [];
      }),
    ),
  });

  useLayoutEffect(() => {
    const host = root.current!;
    const made = mountArena(canvas.current!, host, state(), { intro: !diving && performance.now() - seenAt > REPLAY_MS, area: freeArea(host), onFail });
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
    <div ref={root} class="rlc-cs-map rlc-rift rlc-arena" data-diving={diving ? 'true' : undefined}>
      <canvas ref={canvas} class="rlc-rift-canvas" aria-hidden="true" />
      <div class="rlc-rift-pins">
        {order.map((i) => {
          const team = subteams[i]!;
          return team.cells.map((c) => (
            <Pin
              key={c.cellId}
              cell={c}
              me={c.cellId === localCellId}
              champions={champions}
              name={name}
              at={(el) => {
                if (!el) return void els.current.delete(c.cellId);
                el.dataset.team = String(team.index % 8);
                el.dataset.mine = team.mine ? 'true' : 'false';
                el.title = subteamLabel(team.index);
                els.current.set(c.cellId, el);
              }}
            />
          ));
        })}
      </div>
      <p class="rlc-cs-map-side">{mine >= 0 ? `${t('csYourTeam')} · ${subteamLabel(subteams[mine]!.index)}` : ''}</p>
    </div>
  );
}
