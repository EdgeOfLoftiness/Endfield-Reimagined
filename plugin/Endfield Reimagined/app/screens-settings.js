import { t as __esmMin } from "./rolldown-runtime.js";
import { n as u, t as init_jsxRuntime } from "./vendor.js";

function Row({ name, desc, children }) {
	return u("div", {
		class: "rlc-st-line",
		"data-name": name,
		children: [u("div", {
			class: "rlc-st-line-text",
			children: [u("b", { children: name }), desc ? u("span", { children: desc }) : null]
		}), u("div", {
			class: "rlc-st-line-ctl",
			children
		})]
	});
}
function Switch({ label, checked, onChange, dataKey }) {
	return u("input", {
		type: "checkbox",
		role: "switch",
		class: "rlc-st-switch",
		"aria-label": label,
		"data-key": dataKey,
		checked,
		onChange: (e) => onChange(e.currentTarget.checked, e.currentTarget)
	});
}
function Seg({ label, value, options, onPick, dataKey }) {
	return u("div", {
		class: "rlc-st-seg",
		role: "group",
		"aria-label": label,
		"data-key": dataKey,
		children: options.map(([v, text]) => u("button", {
			type: "button",
			"aria-pressed": v === value,
			onClick: () => v !== value && onPick(v),
			children: text
		}, String(v)))
	});
}
function Range(props) {
	return u("span", {
		class: "rlc-st-range",
		children: [u("input", {
			type: "range",
			"aria-label": props.label,
			"data-key": props.dataKey,
			min: props.min,
			max: props.max,
			step: props.step,
			value: props.value,
			onInput: props.onInput ? (e) => props.onInput(Number(e.currentTarget.value)) : void 0,
			onChange: props.onChange ? (e) => props.onChange(Number(e.currentTarget.value), e.currentTarget) : void 0
		}), u("output", { children: props.text })]
	});
}
var pct;
function init_controls() {
	return (init_controls = __esmMin((() => {
		init_jsxRuntime();
		pct = (v) => `${Math.round(v * 100)}%`;
	})))();
}

export { init_controls as a, Switch as i, Row as n, pct as o, Seg as r, Range as t };