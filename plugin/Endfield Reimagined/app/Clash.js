import { t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { S as init_preact, h as init_hooks, l as A, m as d, n as u, t as init_jsxRuntime, w as x } from "./vendor.js";
import { a as clashDates, c as getJson, l as init_data } from "./screens-events.js";

async function load(now = Date.now()) {
	const [player, rewards, tournaments] = await Promise.all([
		getJson("/lol-clash/v1/player"),
		getJson("/lol-clash/v1/rewards"),
		getJson("/lol-clash/v1/all-tournaments")
	]);
	const vp = rewards?.seasonVp ?? -1;
	return {
		player,
		points: vp >= 0 ? vp : null,
		dates: clashDates(tournaments ?? [], now)
	};
}
function Clash({ lcu }) {
	const [data, setData] = d(null);
	A(() => void load().then(setData), []);
	const n = new Intl.NumberFormat(locale());
	const date = new Intl.DateTimeFormat(locale(), {
		weekday: "long",
		day: "numeric",
		month: "long",
		hour: "2-digit",
		minute: "2-digit"
	});
	const player = data?.player;
	const tickets = player?.tickets ?? {};
	const tier = player && player.tier >= 1 ? ROMAN[player.tier] ?? String(player.tier) : "—";
	return u("section", {
		class: "rlc-clash",
		children: [
			u("header", {
				class: "rlc-clash-hero",
				children: [u(Trophy, {}), u("div", { children: [u("h1", { children: t("evClash") }), u("p", {
					class: "rlc-muted",
					children: data ? data.dates.length ? `${t("evClashNext")} ${date.format(data.dates[0])}` : t("evClashNone") : t("evLoading")
				})] })]
			}),
			player?.isClashBanned ? u("p", {
				class: "rlc-ev-note",
				children: t("evClashBanned")
			}) : null,
			data ? u(x, { children: [
				u("div", {
					class: "rlc-ev-stats",
					children: [
						u("div", { children: [u("span", {
							class: "rlc-ev-muted",
							children: t("evClashTier")
						}), u("b", { children: tier })] }),
						u("div", { children: [u("span", {
							class: "rlc-ev-muted",
							children: t("evClashPoints")
						}), u("b", { children: data.points !== null ? n.format(data.points) : "—" })] }),
						u("div", { children: [u("span", {
							class: "rlc-ev-muted",
							children: t("evClashTickets")
						}), u("b", { children: [
							n.format(tickets.BASIC ?? 0),
							" ",
							u("small", { children: t("evClashBasic") }),
							" · ",
							n.format(tickets.PREMIUM ?? 0),
							" ",
							u("small", { children: t("evClashPremium") })
						] })] })
					]
				}),
				u("h3", { children: t("evClashSchedule") }),
				data.dates.length ? u("ul", {
					class: "rlc-ev-dates",
					children: data.dates.map((d) => u("li", { children: date.format(d) }, d))
				}) : u("p", {
					class: "rlc-muted",
					children: t("evClashNone")
				})
			] }) : null
		]
	});
}
function Trophy() {
	return u("svg", {
		class: "rlc-clash-trophy",
		viewBox: "0 0 120 120",
		"aria-hidden": "true",
		children: [
			u("defs", { children: u("linearGradient", {
				id: "rlc-clash-gold",
				x1: "0",
				y1: "0",
				x2: "0",
				y2: "1",
				children: [u("stop", {
					offset: "0",
					style: { stopColor: "var(--rlc-color-highlight, #e7c25a)" }
				}), u("stop", {
					offset: "1",
					style: { stopColor: "var(--rlc-color-accent, #b8862f)" }
				})]
			}) }),
			u("g", {
				fill: "none",
				stroke: "url(#rlc-clash-gold)",
				"stroke-width": "4",
				"stroke-linejoin": "round",
				"stroke-linecap": "round",
				children: [
					u("path", { d: "M34 16h52v26c0 16-11.6 28-26 28S34 58 34 42z" }),
					u("path", { d: "M34 24H18v6c0 12 8 20 18 21M86 24h16v6c0 12-8 20-18 21" }),
					u("path", { d: "M60 70v14M48 84h24l4 10H44z" }),
					u("path", { d: "M36 94h48v10H36z" })
				]
			}),
			u("path", {
				d: "M60 28l3.5 7.2 7.9 1.1-5.7 5.6 1.4 7.9L60 46.1l-7.1 3.7 1.4-7.9-5.7-5.6 7.9-1.1z",
				fill: "url(#rlc-clash-gold)"
			})
		]
	});
}
var ROMAN;
function init_Clash() {
	return (init_Clash = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_data();
		init_jsxRuntime();
		ROMAN = [
			"",
			"I",
			"II",
			"III",
			"IV"
		];
	})))();
}

init_Clash();
export { Clash };