import { t as __esmMin } from "./rolldown-runtime.js";

function startServices(lcu) {
	for (const service of registry.services) try {
		service(lcu);
	} catch (e) {
		console.error("[rlc] extension service failed", e);
	}
}
var registry, extensions;
function init_extensions() {
	return (init_extensions = __esmMin((() => {
		registry = {
			settingsTabs: [],
			services: []
		};
		extensions = () => registry;
	})))();
}

export { init_extensions as n, startServices as r, extensions as t };