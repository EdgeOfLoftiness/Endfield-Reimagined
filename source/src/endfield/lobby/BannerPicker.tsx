import { createPortal } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { two } from '../format';
import { BANNER_ART, bannerPool, bannerUrl, ownBanner, setOwnBanner } from './banners';
import { localRect, viewHeight, viewWidth } from '../../ui/geometry';

type Place = { top?: number; bottom?: number; right: number; max: number };

const PANEL_H = 430;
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
    const box = panel.current;
    const chosen = box?.querySelector<HTMLElement>('.ef-bn-tile[aria-pressed="true"]');
    if (box && chosen) box.scrollTop = Math.max(0, chosen.offsetTop - (box.clientHeight - chosen.offsetHeight) / 2);
    return () => {
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  const toggle = () => {
    if (open) return setPlace(null);
    const r = localRect(button.current!);
    const right = Math.max(8, viewWidth() - r.right);
    const below = viewHeight() - r.bottom - 14;
    const above = r.top - 14;
    const fit = (space: number) => Math.max(160, Math.min(PANEL_H, space));
    setPlace(below >= PANEL_H || below >= above ? { top: r.bottom + 6, right, max: fit(below) } : { bottom: Math.max(8, viewHeight() - r.top + 6), right, max: fit(above) });
  };

  const current = ownBanner.value;
  const list = open ? (
    <div
      class="ef-bn-panel"
      ref={panel}
      {...DIALOG}
      aria-label="Your banner"
      style={{ top: place.top !== undefined ? `${place.top}px` : 'auto', bottom: place.bottom !== undefined ? `${place.bottom}px` : 'auto', right: `${place.right}px`, maxHeight: `${place.max}px` }}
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
