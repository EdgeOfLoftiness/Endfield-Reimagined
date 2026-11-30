import { t as __esmMin } from "./rolldown-runtime.js";
import { c as A, m as init_hooks, n as u, p as d, t as init_jsxRuntime } from "./vendor.js";

function PillMenu({ box, options, value, onPick, onClose }) {
	const [hover, setHover] = d(null);
	A(() => {
		const away = (e) => box.current?.contains(e.target) || onClose();
		document.addEventListener("pointerdown", away, true);
		return () => document.removeEventListener("pointerdown", away, true);
	}, []);
	const index = Math.max(0, options.findIndex(([v]) => v === value));
	return u("div", {
		class: "rlc-pf-menu",
		role: "listbox",
		style: { "--i": String(hover ?? index) },
		onPointerLeave: () => setHover(null),
		children: [u("i", {
			class: "rlc-pf-menu-pill",
			"aria-hidden": "true"
		}), options.map(([v, label], i) => u("button", {
			type: "button",
			role: "option",
			"aria-selected": v === value,
			"data-pill": i === (hover ?? index) ? "true" : void 0,
			onPointerEnter: () => setHover(i),
			onClick: () => (onPick(v), onClose()),
			children: label
		}, v))]
	});
}
function init_PillMenu() {
	return (init_PillMenu = __esmMin((() => {
		init_hooks();
		init_jsxRuntime();
	})))();
}

export { init_PillMenu as n, PillMenu as t };