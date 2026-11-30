
export interface PurchaseItem {
  itemId: number;
  inventoryType: string;
  yourShop?: boolean;
}

interface PawApi {
  createPAWModal(item: { itemId: number; inventoryType: string }, source: string, unused?: null, owner?: null, onPurchased?: (() => void) | null, onClosed?: (() => void) | null): boolean;
}

let paw: PawApi | null = null;

export function setPawApi(api: unknown): void {
  paw = api && typeof (api as PawApi).createPAWModal === 'function' ? (api as PawApi) : null;
}

interface PaymentsApi {
  openPayments(opts: { action: 'RP_PURCHASE'; openedFrom: string; onClose?: () => void }): Promise<unknown>;
}

let payments: PaymentsApi | null = null;

export function setSharedComponentsApi(api: unknown): void {
  const get = (api as { getApi_Payments?: () => unknown } | null)?.getApi_Payments;
  const p = typeof get === 'function' ? (get.call(api) as PaymentsApi | null) : null;
  payments = p && typeof p.openPayments === 'function' ? p : null;
}

const PAW_Z = '2147483001';

export function openRiotPurchase(item: PurchaseItem, done?: () => void, doc: Document = document): 'dialog' | 'store' {
  if (!paw || item.yourShop) return 'store';
  let restore = () => {};
  let opened = false;
  try {
    opened = paw.createPAWModal({ itemId: item.itemId, inventoryType: item.inventoryType }, 'store', null, null, done ?? null, () => {
      restore();
      done?.();
    });
  } catch (e) {
    console.error('[rlc] purchase window', e);
  }
  if (!opened) return 'store';
  restore = liftModal(doc, '.rcp-fe-lol-paw');
  return 'dialog';
}

export async function openRiotRpPurchase(doc: Document = document): Promise<'dialog' | 'store'> {
  if (!payments) return 'store';
  let restore = () => {};
  try {
    await payments.openPayments({ action: 'RP_PURCHASE', openedFrom: 'store_wallet', onClose: () => restore() });
  } catch (e) {
    console.error('[rlc] RP purchase', e);
    return 'store';
  }
  restore = liftModal(doc, '.payments-wrapper');
  return 'dialog';
}

export function liftModal(doc: Document, sel: string): () => void {
  let lifted: { el: HTMLElement; style: string } | null = null;
  let layer: { el: HTMLElement; style: string } | null = null;
  const started = Date.now();
  const id = setInterval(() => {
    if (!lifted) {
      const el = doc.querySelector<HTMLElement>(sel);
      const box = el?.closest<HTMLElement>('.modal') ?? el;
      if (box) {
        lifted = { el: box, style: box.getAttribute('style') ?? '' };
        Object.assign(box.style, { visibility: 'visible', zIndex: PAW_Z });
        if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
        let top: HTMLElement = box;
        while (top.parentElement && top.parentElement !== doc.body) top = top.parentElement;
        if (top !== box && top.parentElement === doc.body && top.id !== 'lol-uikit-layer-manager') {
          layer = { el: top, style: top.getAttribute('style') ?? '' };
          if (getComputedStyle(top).position === 'static') top.style.position = 'relative';
          Object.assign(top.style, { zIndex: PAW_Z, visibility: 'visible' });
        }
      } else if (Date.now() - started > 5000) clearInterval(id);
    } else if (!lifted.el.isConnected || !(lifted.el.matches(sel) || lifted.el.querySelector(sel))) restore();
  }, 100);
  const restore = () => {
    clearInterval(id);
    for (const l of [lifted, layer]) if (l?.el.isConnected) l.el.setAttribute('style', l.style);
    lifted = null;
    layer = null;
  };
  return restore;
}
