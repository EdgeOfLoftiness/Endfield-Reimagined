import { t as __esmMin } from "./rolldown-runtime.js";
import { a as supports, l as init_request, r as init_capabilities, u as request } from "./lcu.js";

var DODGE_PATH, dodge, dodgeAvailable;
function init_dodge() {
	return (init_dodge = __esmMin((() => {
		init_capabilities();
		init_request();
		DODGE_PATH = `/lol-login/v1/session/invoke?destination=lcdsServiceProxy&method=call&args=${encodeURIComponent(JSON.stringify([
			"",
			"teambuilder-draft",
			"quitV2",
			""
		]))}`;
		dodge = () => request("POST", DODGE_PATH);
		dodgeAvailable = () => supports("POST", "/lol-login/v1/session/invoke");
	})))();
}

export { dodgeAvailable as n, init_dodge as r, dodge as t };