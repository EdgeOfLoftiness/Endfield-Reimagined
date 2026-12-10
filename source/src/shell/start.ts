import { effect, signal } from '@preact/signals';
import { h, render } from 'preact';
import { setLocale, t } from '../i18n';
import { createLcu } from '../lcu';
import { createThemeEngine } from '../theme/engine';
import css from '../ui/styles.css?inline';
import { App, RIOT_ROOT_ID } from './App';
import { Boundary } from './Boundary';
import { loadEndpoints } from '../lcu/capabilities';
import { registerCommands } from './commands';
import { enabled, syncLayer } from './layer';
import { probeLite } from './perf';
import { effectiveLocale, prefs } from './prefs';
import { watchPhase } from './reload';
import { watchSpectateEntry } from '../screens/social/spectate';
import { startFullscreen } from './fullscreen';
import { startServices } from '../extensions';
import { startAppearOffline } from '../plugins/appearOffline';
import { startAutoAccept } from '../plugins/autoAccept';
import { startSpotify } from '../plugins/spotify';
import { watchScrollEdges } from '../ui/scrollEdges';
import { watchLayout } from './uiScale';
import { watchRiotNotices } from './riotNotices';
import { startReadyCheckSound } from './readyCheckSound';
import { setAssetBase } from '../endfield/assets';
import { mountSkin } from '../endfield/skin';
import { loadLibrary } from '../endfield/radioLibrary';
import { appBase } from './base';

const base = appBase;

export async function start(): Promise<void> {
  if (document.getElementById('rlc-root')) return;
  syncLayer();

  const style = document.createElement('style');
  style.dataset.rlc = '';
  style.textContent = css;
  document.head.append(style);
  setAssetBase(base);
  const skin = mountSkin();
  void loadLibrary();

  const root = document.createElement('div');
  root.id = 'rlc-root';
  root.dataset.visible = 'false';
  document.body.append(root);
  watchScrollEdges(root);
  watchLayout(root);
  watchRiotNotices();

  let observer: MutationObserver | undefined;
  try {
    const focused = signal(document.hasFocus());
    window.addEventListener('focus', () => void (focused.value = true));
    window.addEventListener('blur', () => void (focused.value = false));
    probeLite(focused);

    const dom = signal(0);
    let riotRoot = document.getElementById(RIOT_ROOT_ID);
    const guard = () => {
      let changed = false;
      for (const el of document.querySelectorAll('#rlc-root')) {
        if (el !== root) el.remove();
      }
      if (!root.isConnected) {
        document.body.append(root);
        changed = true;
      }
      const current = document.getElementById(RIOT_ROOT_ID);
      if (current !== riotRoot) {
        riotRoot = current;
        changed = true;
      }
      if (changed) dom.value++;
    };
    observer = new MutationObserver(guard);
    observer.observe(document.body, { childList: true });
    guard();

    const lcu = createLcu();
    void loadEndpoints();
    startServices(lcu);
    startAutoAccept(lcu);
    startReadyCheckSound(lcu);
    startAppearOffline(lcu);
    startSpotify(lcu);
    effect(() => {
      const client = lcu.regionLocale.value.data?.locale;
      const locale = effectiveLocale(prefs.value.locale, typeof client === 'string' ? client : undefined);
      if (locale) setLocale(locale);
    });

    const themes = await createThemeEngine(base);
    registerCommands(themes);
    watchPhase(lcu);
    watchSpectateEntry(lcu);
    const onError = () => {
      enabled.value = false;
      window.Toast?.error(t('screenFailed'));
    };
    render(h(Boundary, { onError, children: h(App, { root, lcu, themes, base, focused, dom }) }), root);
    startFullscreen();
  } catch (e) {
    observer?.disconnect();
    root.remove();
    style.remove();
    skin.remove();
    throw e;
  }
}
