import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { n as u, t as init_jsxRuntime } from "./vendor.js";

function Unknown({ phase }) {
	return u("section", {
		class: "rlc-unknown",
		children: [
			u("p", {
				class: "rlc-muted",
				children: t("unknownPhase")
			}),
			u("h2", { children: humanizePhase(phase) }),
			u("p", {
				class: "rlc-muted",
				children: t("unknownPhaseHint")
			})
		]
	});
}
var humanizePhase;
function init_Unknown() {
	return (init_Unknown = __esmMin((() => {
		init_i18n();
		init_jsxRuntime();
		humanizePhase = (phase) => {
			const words = phase.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
			return words.charAt(0).toUpperCase() + words.slice(1);
		};
	})))();
}

export { init_Unknown as n, Unknown as t };