
const MANAGER = 'lol-uikit-layer-manager';
export const NOTICES = [
  '#lol-uikit-layer-manager-wrapper > .modal',
  '.lol-uikit-vignette-celebration-layer > *',
  '.lol-uikit-toast-celebration-layer > *',
].join(', ');

export function syncRiotNotices(doc: Document = document): boolean {
  const manager = doc.getElementById(MANAGER);
  if (!manager) return false;
  const open = !!manager.querySelector(NOTICES);
  if (open) manager.setAttribute('data-rlc-notice', '');
  else manager.removeAttribute('data-rlc-notice');
  return open;
}

export function watchRiotNotices(doc: Document = document): () => void {
  let watched: HTMLElement | null = null;
  const inner = new MutationObserver(() => void syncRiotNotices(doc));
  const attach = () => {
    const manager = doc.getElementById(MANAGER);
    if (manager !== watched) {
      inner.disconnect();
      watched = manager;
      if (manager) inner.observe(manager, { childList: true, subtree: true });
    }
    syncRiotNotices(doc);
  };
  const outer = new MutationObserver(attach);
  outer.observe(doc.body, { childList: true });
  attach();
  return () => {
    outer.disconnect();
    inner.disconnect();
    watched?.removeAttribute('data-rlc-notice');
  };
}
