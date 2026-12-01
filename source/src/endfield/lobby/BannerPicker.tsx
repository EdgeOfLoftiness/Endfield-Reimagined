import { createPortal } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { two } from '../format';
import { BANNER_ART, bannerPool, bannerUrl, ownBanner, setOwnBanner } from './banners';

type Place = { top?: number; bottom?: number; right: number };

const PANEL_H = 380;
const DIALOG = { role: 'dialog' } as Record<string, string>;

export function BannerPicker() {
  const [names, setNames] = useState<string[]>([]);
  const [place, setPlace] = useState<Place | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const open = place !== null;

  useEffect(() => {
    let live = true;
    void bannerPool().then((l) => live && setNames(l));
    return () => void (live = false);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!panel.current?.contains(target) && !button.current?.contains(target)) setPlace(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setPlace(null);
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  const toggle = () => {
    if (open) return setPlace(null);
    const r = button.current!.getBoundingClientRect();
    const right = Math.max(8, window.innerWidth - r.right);
    setPlace(window.innerHeight - r.bottom >= PANEL_H + 12 ? { top: r.bottom + 6, right } : { bottom: Math.max(8, window.innerHeight - r.top + 6), right });
  };

  const current = ownBanner.value;
  const list = open ? (
    <div
      class="ef-bn-panel"
      ref={panel}
      {...DIALOG}
      aria-label="Your banner"
      style={{ top: place.top !== undefined ? `${place.top}px` : 'auto', bottom: place.bottom !== undefined ? `${place.bottom}px` : 'auto', right: `${place.right}px` }}
    >
      <p class="ef-wp-head">YOUR BANNER  //  ENDFIELD</p>
      <div class="ef-bn-grid">
        {names.map((name, i) => (
          <button
            key={name}
            type="button"
            class="ef-bn-tile"
            data-banner={name}
            title={BANNER_ART[name] ? `ART ${BANNER_ART[name]}` : undefined}
            style={{ backgroundImage: `url("${bannerUrl(name)}")` }}
            aria-pressed={name === current}
            onClick={() => {
              setOwnBanner(name);
              setPlace(null);
            }}
          >
            <span>{two(i + 1)}</span>
          </button>
        ))}
      </div>
    </div>
  ) : null;
  const root = typeof document !== 'undefined' ? document.getElementById('rlc-root') : null;

  return (
    <>
      <button ref={button} type="button" class="ef-bn-button" aria-label="Change your banner" title="Change your banner" aria-haspopup="dialog" aria-expanded={open} onClick={toggle}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <rect x="2.5" y="1.5" width="8" height="11" />
          <path d="M13.5 4.5v10h-8" />
        </svg>
      </button>
      {list && root ? createPortal(list, root) : list}
    </>
  );
}
