import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { _ as init_boot, a as routeRiotSfx, at as init_rankNotices, c as init_start, d as setRiotAudio, dt as init_layer, f as init_hotkey, g as hideBoot, h as init_App, i as init_riotSfx, l as start, lt as routeRankNotices, m as RIOT_ROOT_ID, n as setUikitApi, o as init_riotMusic, p as registerHotkey, pt as syncLayer, s as silenceRiotMusic, t as init_riotWindow, u as init_readyCheckSound, ut as enabled, v as showBoot } from "./shell.js";
import { i as init_market, l as loadInstalled } from "./plugins.js";
import { a as setPawApi, o as setSharedComponentsApi, t as init_purchase } from "./screens-store.js";
import { i as setNavigationApi, r as init_riotFrame } from "./screens-home.js";
import { f as init_voiceAgreement, p as setVoiceAgreementApi } from "./screens-lobby.js";
import { r as setKiwiHubApi, t as init_kiwiHub } from "./screens-events.js";

function init(context) {
	registerHotkey();
	try {
		syncLayer();
		if (enabled.value) showBoot();
	} catch (e) {
		console.error("[rlc]", e);
	}
	try {
		context?.rcp?.postInit?.("rcp-fe-lol-paw", (api) => setPawApi(api));
		context?.rcp?.postInit?.("rcp-fe-lol-shared-components", (api) => {
			setSharedComponentsApi(api);
			setVoiceAgreementApi(api);
		});
		context?.rcp?.postInit?.("rcp-fe-lol-navigation", setNavigationApi);
		context?.rcp?.postInit?.("rcp-fe-lol-kiwi-hub", setKiwiHubApi);
		context?.rcp?.postInit?.("rcp-fe-lol-uikit", (api) => {
			setUikitApi(api);
			routeRankNotices(api);
		});
		context?.rcp?.postInit?.("rcp-fe-audio", (api) => {
			setRiotAudio(api);
			silenceRiotMusic(api);
			routeRiotSfx(api);
		});
	} catch (e) {
		console.error("[rlc]", e);
	}
	loadInstalled(context);
}
async function load() {
	try {
		await start();
	} catch (e) {
		console.error("[rlc]", e);
		hideBoot();
		document.getElementById("rlc-root")?.remove();
		const riot = document.getElementById(RIOT_ROOT_ID);
		if (riot) riot.style.visibility = "";
		window.Toast?.error(t("startFailed"));
	}
}
function init_src() {
	return (init_src = __esmMin((() => {
		init_i18n();
		init_App();
		init_hotkey();
		init_start();
		init_layer();
		init_boot();
		init_purchase();
		init_voiceAgreement();
		init_market();
		init_riotFrame();
		init_kiwiHub();
		init_readyCheckSound();
		init_riotMusic();
		init_riotSfx();
		init_riotWindow();
		init_rankNotices();
	})))();
}

init_src();
export { init, load };