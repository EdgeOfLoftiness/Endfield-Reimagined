import { t as __esmMin } from "./rolldown-runtime.js";
import { n as init_en_US, t as en_US_default } from "./i18n-en-US.js";

function setLocale(locale) {
	client = locale;
}
var client, clientLocale, t, locale;
function init_i18n() {
	return (init_i18n = __esmMin((() => {
		init_en_US();
		client = "en_US";
		clientLocale = () => client;
		t = (key) => en_US_default[key];
		locale = () => "en-US";
	})))();
}

export { t as a, setLocale as i, init_i18n as n, locale as r, clientLocale as t };