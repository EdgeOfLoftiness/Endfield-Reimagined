import { createPortal } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../../i18n';
import { useEscape } from '../../ui/useEscape';
import { localRect, viewHeight, viewWidth } from '../../ui/geometry';

export interface MenuItem {
  label: string;
  run: () => void;
  heading?: boolean;
}

interface Place {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

const ITEM_H = 34;
const MENU_W = 200;

export function MemberMenu({ items, floating = false }: { items: MenuItem[]; floating?: boolean }) {
  const [open, setOpen] = useState<Place | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const toggle = () => {
    if (open) return setOpen(null);
    if (!floating) return setOpen({ right: 0 });
    const r = localRect(button.current!);
    const right = viewWidth() - r.right;
    const below = viewHeight() - r.bottom;
    setOpen(below >= items.length * ITEM_H + 24 ? { top: r.bottom + 6, right } : { bottom: viewHeight() - r.top + 6, right });
  };
  const list = open ? <MenuList items={items} close={() => setOpen(null)} place={floating ? open : null} /> : null;
  const root = floating ? document.getElementById('rlc-root') : null;
  return (
    <>
      <button type="button" ref={button} class="rlc-col-menu" aria-label={t('memberActions')} aria-expanded={!!open} onClick={toggle}>
        ⋯
      </button>
      {list && root ? createPortal(list, root) : list}
    </>
  );
}

export function placeAt(x: number, y: number, count: number): Place {
  const below = viewHeight() - y;
  const right = viewWidth() - x;
  return {
    ...(below >= count * ITEM_H + 24 ? { top: y } : { bottom: viewHeight() - y }),
    ...(right >= MENU_W ? { left: x } : { right: viewWidth() - x }),
  };
}

export function ContextMenu({ items, at, onClose }: { items: MenuItem[]; at: { x: number; y: number }; onClose: () => void }) {
  const list = <MenuList items={items} close={onClose} place={placeAt(at.x, at.y, items.length)} />;
  const root = document.getElementById('rlc-root');
  return root ? createPortal(list, root) : list;
}

const px = (v: number | undefined) => (v !== undefined ? `${v}px` : 'auto');

let closeShown: (() => void) | null = null;

function MenuList({ items, close, place }: { items: MenuItem[]; close: () => void; place: Place | null }) {
  useEscape(close);
  useEffect(() => {
    const previous = closeShown;
    closeShown = close;
    previous?.();
    return () => void (closeShown === close && (closeShown = null));
  }, []);
  const style = place ? { top: px(place.top), bottom: px(place.bottom), left: px(place.left), right: px(place.right) } : undefined;
  return (
    <>
      <div
        class="rlc-menu-backdrop"
        data-floating={place ? 'true' : undefined}
        onClick={close}
        onContextMenu={(e) => {
          e.preventDefault();
          close();
        }}
      />
      <div class="rlc-menu" role="menu" data-floating={place ? 'true' : undefined} style={style}>
        {items.map((item) =>
          item.heading ? (
            <p key={item.label} class="rlc-menu-head">
              {item.label}
            </p>
          ) : (
            <button
              type="button"
              role="menuitem"
              key={item.label}
              onClick={() => {
                close();
                item.run();
              }}
            >
              {item.label}
            </button>
          ),
        )}
      </div>
    </>
  );
}
