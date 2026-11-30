import { toggleEnabled } from './layer';

let registered = false;

export function registerHotkey(target: Window = window): void {
  if (registered) return;
  registered = true;
  target.addEventListener(
    'keydown',
    (e) => {
      if (!(e.ctrlKey && e.shiftKey && !e.altKey && e.code === 'KeyL')) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      toggleEnabled();
    },
    true,
  );
}
