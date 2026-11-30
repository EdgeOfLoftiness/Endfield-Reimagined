import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';

const FLIP_MS = 560;
const EASING = 'cubic-bezier(.16, 1, .3, 1)';

const motionOff = (el: Element) => (el.closest('#rlc-root') as HTMLElement | null)?.dataset.motion === 'off';

export function useFlip(host: { current: HTMLElement | null }): void {
  const positions = useRef(new WeakMap<Element, { x: number; y: number }>());
  const roster = useRef<HTMLElement[] | null>(null);

  const flip = () => {
    const lobby = host.current;
    if (!lobby) return;
    const visible = [...lobby.querySelectorAll<HTMLElement>(':scope > .rlc-stage > .rlc-col')].filter((col) => col.offsetParent);
    const prev = roster.current;
    const changed = !prev || prev.length !== visible.length || visible.some((col, i) => prev[i] !== col);
    roster.current = visible;
    const animate = changed && !!prev && !motionOff(lobby);
    for (const col of visible) {
      const now = { x: col.offsetLeft, y: col.offsetTop };
      const before = positions.current.get(col);
      positions.current.set(col, now);
      if (!animate || !before) continue;
      const dx = before.x - now.x;
      const dy = before.y - now.y;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
      col.animate?.([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }], { duration: FLIP_MS, easing: EASING });
    }
  };

  useLayoutEffect(flip);
  useEffect(() => {
    window.addEventListener('resize', flip);
    return () => window.removeEventListener('resize', flip);
  }, []);
}
