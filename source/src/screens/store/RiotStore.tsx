import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../i18n';

const RIOT_NAV = '.menu_item_navbar_store';
const RIOT_STORE = '.__rcp-fe-lol-store';
const STORE_Z = '2147483001';

export const riotStore = (doc: Document = document): HTMLElement | null => doc.querySelector<HTMLElement>(RIOT_STORE)?.parentElement ?? null;

function openRiotStore(): void {
  document.querySelector<HTMLElement>(RIOT_NAV)?.click();
}

export function RiotStorePage({ open = openRiotStore }: { open?: () => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    if (!riotStore()) open();
    let moved: { el: HTMLElement; style: string } | null = null;
    const restore = () => {
      if (moved?.el.isConnected) moved.el.setAttribute('style', moved.style);
      moved = null;
    };
    const place = () => {
      const el = riotStore();
      const box = frame.current?.getBoundingClientRect();
      if (!el || !box) return false;
      if (moved?.el !== el) {
        restore();
        moved = { el, style: el.getAttribute('style') ?? '' };
      }
      Object.assign(el.style, { position: 'fixed', left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`, zIndex: STORE_Z, visibility: 'visible', background: 'url("/fe/lol-store/background.png") center / cover #010a13' });
      return true;
    };
    const started = Date.now();
    const id = setInterval(() => {
      if (place()) setState('ready');
      else if (Date.now() - started > 15000) setState((s) => (s === 'ready' ? s : 'failed'));
    }, 400);
    if (place()) setState('ready');
    window.addEventListener('resize', place);
    return () => {
      clearInterval(id);
      window.removeEventListener('resize', place);
      restore();
    };
  }, []);

  return (
    <div class="rlc-sto-riot" ref={frame}>
      {state === 'loading' ? <p class="rlc-muted">{t('storeLoading')}</p> : null}
      {state === 'failed' ? <p class="rlc-muted">{t('storeFailed')}</p> : null}
    </div>
  );
}
