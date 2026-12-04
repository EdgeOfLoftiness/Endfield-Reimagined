
import { t } from '../../i18n';
import { liftModal } from '../store/purchase';

interface ManagedIframe {
  appendTo(el: Element): void;
  destroy(): void;
}

interface NavigationApi {
  activityCenter?: {
    route?: (type: string, payload: object, telemetry: object) => unknown;
    _activityCenterApi?: { _appInstance?: { __container__?: { lookupFactory?: (name: string) => { create(props: object): ManagedIframe } | undefined } } };
  };
}

let nav: NavigationApi | null = null;

export function setNavigationApi(api: unknown): void {
  nav = (api as NavigationApi | null) ?? null;
}

export function mountRiotFrame(el: Element, { id, url }: { id: string; url: string }): (() => void) | null {
  try {
    const factory = nav?.activityCenter?._activityCenterApi?._appInstance?.__container__?.lookupFactory?.('component:managed-iframe');
    if (!factory) return null;
    const frame = factory.create({ id, isHidden: false, url, isQuickLoadEnabled: true });
    frame.appendTo(el);
    return () => frame.destroy();
  } catch (e) {
    console.error('[rlc]', e);
    return null;
  }
}

const MODALS = '#lol-uikit-layer-manager .modal';
const HOME_SCREEN = '.screen-root[data-screen-name="rcp-fe-lol-activity-center"]';

export function openClientAction(type: string, payload: object, doc: Document = document): boolean {
  const ac = nav?.activityCenter;
  if (typeof ac?.route !== 'function') return false;
  const before = new Set(doc.querySelectorAll(MODALS));
  try {
    void Promise.resolve(ac.route(type, payload, {})).catch((e) => console.error('[rlc]', e));
  } catch (e) {
    console.error('[rlc]', e);
    return false;
  }
  const started = Date.now();
  const id = setInterval(() => {
    const fresh = [...doc.querySelectorAll<HTMLElement>(MODALS)].find((m) => !before.has(m));
    const home = doc.querySelector<HTMLElement>(HOME_SCREEN);
    if (fresh) {
      clearInterval(id);
      fresh.dataset.rlcLift = '';
      liftModal(doc, '[data-rlc-lift]');
    } else if (home && getComputedStyle(home).display === 'none') {
      clearInterval(id);
      window.Toast?.success(t('riotScreenHint'));
    } else if (Date.now() - started > 3000) clearInterval(id);
  }, 100);
  return true;
}
