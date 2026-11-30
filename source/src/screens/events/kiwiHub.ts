
interface KiwiHubApi {
  show(opts: { targetDivId: string }): unknown;
  hide(): unknown;
}

let kiwi: KiwiHubApi | null = null;
let seq = 0;

export function setKiwiHubApi(api: unknown): void {
  kiwi = (api as KiwiHubApi | null) ?? null;
}

export function mountKiwiHub(el: HTMLElement, onError: () => void): (() => void) | null {
  if (typeof kiwi?.show !== 'function') return null;
  const api = kiwi;
  el.id ||= `rlc-kiwi-${++seq}`;
  const fail = (e: unknown) => {
    console.error('[rlc]', e);
    onError();
  };
  try {
    void Promise.resolve(api.show({ targetDivId: el.id })).catch(fail);
  } catch (e) {
    console.error('[rlc]', e);
    return null;
  }
  return () => {
    try {
      void Promise.resolve(api.hide()).catch((e) => console.error('[rlc]', e));
    } catch (e) {
      console.error('[rlc]', e);
    }
  };
}
