import { t } from './i18n';
import { RIOT_ROOT_ID } from './shell/App';
import { registerHotkey } from './shell/hotkey';
import { start } from './shell/start';
import { enabled, syncLayer } from './shell/layer';
import { hideBoot, showBoot } from './shell/boot';
import { setPawApi, setSharedComponentsApi } from './screens/store/purchase';
import { setVoiceAgreementApi } from './screens/lobby/voiceAgreement';
import { loadInstalled } from './plugins/market';
import { setNavigationApi } from './screens/home/riotFrame';
import { setKiwiHubApi } from './screens/events/kiwiHub';
import { setRiotAudio } from './shell/readyCheckSound';
import { silenceRiotMusic } from './shell/riotMusic';
import { routeRiotSfx } from './shell/riotSfx';
import { setUikitApi } from './shell/riotWindow';
import { routeRankNotices } from './shell/rankNotices';

interface PenguContext {
  rcp?: { postInit?: (name: string, callback: (api: unknown) => void) => void };
}

export function init(context?: PenguContext): void {
  registerHotkey();
  try {
    syncLayer();
    if (enabled.value) showBoot();
  } catch (e) {
    console.error('[rlc]', e);
  }
  try {
    context?.rcp?.postInit?.('rcp-fe-lol-paw', (api) => setPawApi(api as Parameters<typeof setPawApi>[0]));
    context?.rcp?.postInit?.('rcp-fe-lol-shared-components', (api) => {
      setSharedComponentsApi(api);
      setVoiceAgreementApi(api);
    });
    context?.rcp?.postInit?.('rcp-fe-lol-navigation', setNavigationApi);
    context?.rcp?.postInit?.('rcp-fe-lol-kiwi-hub', setKiwiHubApi);
    context?.rcp?.postInit?.('rcp-fe-lol-uikit', (api) => {
      setUikitApi(api);
      routeRankNotices(api);
    });
    context?.rcp?.postInit?.('rcp-fe-audio', (api) => {
      setRiotAudio(api);
      silenceRiotMusic(api);
    routeRiotSfx(api);
    });
  } catch (e) {
    console.error('[rlc]', e);
  }
  void loadInstalled(context);
}

export async function load(): Promise<void> {
  try {
    await start();
  } catch (e) {
    console.error('[rlc]', e);
    hideBoot();
    document.getElementById('rlc-root')?.remove();
    const riot = document.getElementById(RIOT_ROOT_ID);
    if (riot) riot.style.visibility = '';
    window.Toast?.error(t('startFailed'));
  }
}
