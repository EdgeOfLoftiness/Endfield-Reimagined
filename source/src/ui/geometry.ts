import { signal } from '@preact/signals';

export const layoutScale = signal(1);

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export function localRect(el: Element): Box {
  const r = el.getBoundingClientRect();
  const k = layoutScale.peek();
  return { left: r.left * k, top: r.top * k, right: r.right * k, bottom: r.bottom * k, width: r.width * k, height: r.height * k };
}

export const local = (v: number): number => v * layoutScale.peek();
export const viewWidth = (): number => innerWidth * layoutScale.peek();
export const viewHeight = (): number => innerHeight * layoutScale.peek();
