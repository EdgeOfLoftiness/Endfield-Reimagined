import { t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { S as init_preact, g as w, h as init_hooks, n as u, t as init_jsxRuntime, w as x, y as R } from "./vendor.js";

function Marked({ text, q }) {
	const at = q ? fold(text).indexOf(q) : -1;
	if (at < 0 || fold(text).length !== text.length) return u(x, { children: text });
	return u(x, { children: [
		text.slice(0, at),
		u("mark", { children: text.slice(at, at + q.length) }),
		text.slice(at + q.length)
	] });
}
function Card({ title, children, ...rest }) {
	const parent = w(SearchContext);
	const cls = rest.class ? `rlc-st-card ${rest.class}` : "rlc-st-card";
	return u(SearchContext.Provider, {
		value: {
			q: parent.q,
			scope: `${parent.scope} ${title ?? ""}`
		},
		children: u("section", {
			class: cls,
			"data-card": rest["data-card"],
			"data-name": rest["data-name"],
			children: [title ? u("h3", { children: title }) : null, children]
		})
	});
}
function Row({ name, desc, children }) {
	const { q, scope } = w(SearchContext);
	if (!matches(q, name, desc, scope)) return null;
	return u("div", {
		class: "rlc-st-line",
		"data-name": name,
		children: [u("div", {
			class: "rlc-st-line-text",
			children: [u("b", { children: u(Marked, {
				text: name,
				q
			}) }), desc ? u("span", { children: u(Marked, {
				text: desc,
				q
			}) }) : null]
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
function VolumeRow(props) {
	const max = props.max ?? 1;
	const label = `${t(props.muted ? "stUnmute" : "stMute")}: ${props.name}`;
	return u(Row, {
		name: props.name,
		desc: props.desc,
		children: [u("button", {
			type: "button",
			class: "rlc-st-mute",
			"aria-pressed": props.muted,
			"aria-label": label,
			title: label,
			"data-key": props.dataKey ? `${props.dataKey}:mute` : void 0,
			onClick: () => props.onMute(!props.muted),
			children: u("svg", {
				viewBox: "0 0 24 24",
				"aria-hidden": "true",
				children: [u("path", { d: "M4 9h4l5-4v14l-5-4H4z" }), props.muted ? u("path", { d: "M16 9.5l5 5M21 9.5l-5 5" }) : u("path", { d: "M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" })]
			})
		}), u("span", {
			class: "rlc-st-range",
			"data-muted": props.muted ? "true" : void 0,
			children: [u("input", {
				type: "range",
				"aria-label": props.name,
				"data-key": props.dataKey,
				min: 0,
				max,
				step: props.step ?? (max === 1 ? .01 : 1),
				value: props.value,
				onInput: props.onInput ? (e) => props.onInput(Number(e.currentTarget.value)) : void 0,
				onChange: (e) => {
					props.onChange(Number(e.currentTarget.value), e.currentTarget);
					if (props.muted) props.onMute(false);
				}
			}), u("output", { children: props.muted ? t("stMuted") : pct(props.value / max) })]
		})]
	});
}
var fold, SearchContext, matches, pct;
function init_controls() {
	return (init_controls = __esmMin((() => {
		init_preact();
		init_hooks();
		init_i18n();
		init_jsxRuntime();
		fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
		SearchContext = R({
			q: "",
			scope: ""
		});
		matches = (q, ...texts) => !q || fold(texts.filter(Boolean).join(" ")).includes(q);
		pct = (v) => `${Math.round(v * 100)}%`;
	})))();
}

export { Seg as a, fold as c, SearchContext as i, init_controls as l, Range as n, Switch as o, Row as r, VolumeRow as s, Card as t, pct as u };