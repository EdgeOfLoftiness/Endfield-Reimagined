import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { dossier, type DossierData } from '../profile/data';
import { Empty, RecordPlate, Scan } from '../profile/Dossier';
import { profilePrefs } from '../profile/prefs';
import { localRect } from '../../ui/geometry';

const HOVER_MS = 220;
const PLATE_MS = 3 * 60 * 1000;
const SETTLE_MS = 600;
const COL = ".rlc-stage > .rlc-col:not([data-empty='true'])";

const plates = new Map<string, { at: number; data: DossierData }>();

export function forgetPlates(): void {
  plates.clear();
}

type Shown = { puuid: string; state: 'loading' } | { puuid: string; state: 'ready'; data: DossierData } | { puuid: string; state: 'empty' };

const peekOf = (col: HTMLElement | null) => col?.dataset.efPeek || null;

function place(pop: HTMLElement, col: HTMLElement, lobby: HTMLElement): void {
  const host = localRect((pop.offsetParent as HTMLElement | null) ?? lobby);
  const card = localRect(col);
  const w = pop.offsetWidth;
  const h = pop.offsetHeight;
  const gap = 12;
  const edge = 8;
  let side = 'top';
  let x = card.left + card.width / 2 - w / 2;
  let y = card.top - gap - h;
  if (y < host.top + edge) {
    const stage = localRect(col.parentElement!);
    const fitsRight = card.right + gap + w <= host.right - edge;
    const fitsLeft = card.left - gap - w >= host.left + edge;
    const outer = card.left + card.width / 2 >= stage.left + stage.width / 2 ? 'right' : 'left';
    side = (outer === 'right' ? fitsRight : fitsLeft) ? outer : outer === 'right' ? 'left' : 'right';
    x = side === 'right' ? card.right + gap : card.left - gap - w;
    y = card.top + Math.min(card.height, 260) / 2 - h / 2;
  }
  x = Math.min(Math.max(x, host.left + edge), host.right - edge - w);
  y = Math.min(Math.max(y, host.top + edge), host.bottom - edge - h);
  pop.dataset.side = side;
  pop.style.left = `${Math.round(x - host.left)}px`;
  pop.style.top = `${Math.round(y - host.top)}px`;
  const notch = side === 'top' ? card.left + card.width / 2 - x : card.top + Math.min(card.height, 260) / 2 - y;
  pop.style.setProperty('--ef-notch', `${Math.round(Math.min(Math.max(notch, 18), (side === 'top' ? w : h) - 18))}px`);
}

export function PlatePeek({ lobby }: { lobby: { current: HTMLElement | null } }) {
  const pop = useRef<HTMLDivElement>(null);
  const current = useRef<HTMLElement | null>(null);
  const token = useRef(0);
  const [shown, setShown] = useState<Shown | null>(null);
  const shownRef = useRef(shown);
  shownRef.current = shown;

  const reposition = () => {
    const el = pop.current;
    const col = current.current;
    if (el && col && lobby.current && shownRef.current) place(el, col, lobby.current);
  };

  const hide = () => {
    token.current++;
    current.current = null;
    setShown(null);
  };

  const show = (col: HTMLElement) => {
    const puuid = peekOf(col);
    if (!puuid) return hide();
    const wasOpen = shownRef.current !== null;
    current.current = col;
    if (wasOpen && shownRef.current!.puuid === puuid) return reposition();
    const my = ++token.current;
    const hit = plates.get(puuid);
    if (hit && Date.now() - hit.at < PLATE_MS) return setShown({ puuid, state: 'ready', data: hit.data });
    setShown({ puuid, state: 'loading' });
    dossier(puuid, profilePrefs(), true)
      .then((data) => {
        plates.set(puuid, { at: Date.now(), data });
        if (my === token.current) setShown({ puuid, state: 'ready', data });
      })
      .catch((err: unknown) => {
        console.warn('[endfield] lobby preview', err);
        if (my === token.current) setShown({ puuid, state: 'empty' });
      });
  };

  useEffect(() => {
    const host = lobby.current;
    if (!host) return;
    let hovered: HTMLElement | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onOver = (ev: PointerEvent) => {
      const col = (ev.target as Element | null)?.closest?.<HTMLElement>(COL) ?? null;
      if (col === hovered) return;
      hovered = col;
      clearTimeout(timer);
      if (!col) return hide();
      if (shownRef.current) return show(col);
      timer = setTimeout(() => hovered === col && show(col), HOVER_MS);
    };
    const onLeave = () => {
      hovered = null;
      clearTimeout(timer);
      hide();
    };
    const onDown = () => {
      clearTimeout(timer);
      hide();
    };
    host.addEventListener('pointerover', onOver);
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointerdown', onDown, true);
    return () => {
      clearTimeout(timer);
      host.removeEventListener('pointerover', onOver);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointerdown', onDown, true);
    };
  }, []);

  useEffect(() => {
    const el = pop.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => reposition());
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const col = current.current;
    if (!shown || !col) return;
    if (!col.isConnected || col.dataset.empty === 'true' || !col.offsetParent) return hide();
    if (peekOf(col) !== shown.puuid) return show(col);
    reposition();
    let live = true;
    const moving = col.getAnimations?.().filter((a) => a.playState === 'running') ?? [];
    if (moving.length) void Promise.all(moving.map((a) => a.finished)).then(() => live && reposition(), () => {});
    void document.fonts?.ready.then(() => live && reposition());
    const id = setTimeout(reposition, SETTLE_MS);
    return () => {
      live = false;
      clearTimeout(id);
    };
  });

  return (
    <div class="ef-plate-pop" role="tooltip" hidden={!shown} data-state={shown?.state} ref={pop}>
      <section class="ef-dos-panel" data-kind="record">
        {shown?.state === 'ready' ? <RecordPlate data={shown.data} queue={profilePrefs().queue} /> : shown?.state === 'empty' ? <Empty label="NO SIGNAL" /> : shown ? <Scan label="SCANNING FIELD DATA" /> : null}
      </section>
    </div>
  );
}
