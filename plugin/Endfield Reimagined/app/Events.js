import { t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { S as init_preact, f as T, h as init_hooks, l as A, m as d, n as u, t as init_jsxRuntime, w as x } from "./vendor.js";
import { F as init_useAction, I as useAction } from "./ui.js";
import { A as init_Rewards, O as ChoicePicker, j as selectChoice } from "./shell.js";
import { c as getJson, d as loadMenuEvents, f as missionCards, g as rewardState, h as pendingClaims, i as claimAll, l as init_data, m as pendingChoices, n as mountKiwiHub, o as daysLeft, p as openPassPurchase, s as eventPass, t as init_kiwiHub, u as isKiwiHub } from "./screens-events.js";

async function loadLolEvent(e, categories, choices) {
	const [items, bonus, progress, details, chapters, unclaimed, info] = await Promise.all([
		getJson(`${base(e.eventId)}/reward-track/items`),
		getJson(`${base(e.eventId)}/reward-track/bonus-items`),
		getJson(`${base(e.eventId)}/reward-track/progress`),
		getJson(`${base(e.eventId)}/event-details-data`),
		getJson(`${base(e.eventId)}/chapters`),
		getJson(`${base(e.eventId)}/reward-track/unclaimed-rewards`),
		getJson(`${base(e.eventId)}/info`)
	]);
	const level = progress?.level ?? 0;
	const background = (chapters?.chapters?.find((c) => c.chapterStart <= Math.max(1, level) && Math.max(1, level) <= c.chapterEnd))?.backgroundImage || details?.actBackgroundImage || null;
	return {
		pass: eventPass(e, [...items ?? [], ...bonus ?? []], progress, background, choices, {
			unclaimed: unclaimed?.rewardsCount,
			xpIcon: info?.battleExpIcon
		}),
		missions: missionCards(categories, e.eventId, Date.now(), e.eventInfo.eventName),
		kiwi: isKiwiHub(e)
	};
}
async function loadAll() {
	const [events, objectives, grants] = await Promise.all([
		loadMenuEvents(),
		getJson("/lol-objectives/v1/objectives/lol"),
		getJson("/lol-rewards/v1/grants")
	]);
	const categories = objectives?.[0]?.objectivesCategories ?? [];
	const choices = pendingChoices(grants ?? []);
	return { lol: (await Promise.all(events.map((e) => loadLolEvent(e, categories, choices)))).filter((x) => x.kiwi || x.pass.levels.length) };
}
function Events({ lcu }) {
	const [data, setData] = d(null);
	const [tab, setTab] = d(null);
	const reload = () => loadAll().then(setData);
	A(() => void reload(), []);
	if (!data) return u("section", {
		class: "rlc-events",
		children: u("p", {
			class: "rlc-ev-empty",
			children: t("evLoading")
		})
	});
	const tabs = [...data.lol.map(({ pass, missions, kiwi }) => {
		const track = () => u(PassView, {
			pass,
			missions,
			onChanged: reload
		}, pass.id);
		return {
			key: pass.id,
			label: pass.name,
			body: kiwi ? () => u(KiwiHub, { fallback: track }, pass.id) : track
		};
	})];
	if (!tabs.length) return u("section", {
		class: "rlc-events",
		children: u("p", {
			class: "rlc-ev-empty",
			children: t("evNone")
		})
	});
	const current = tabs.find((x) => x.key === tab) ?? tabs[0];
	return u("section", {
		class: "rlc-events",
		children: [u("nav", {
			class: "rlc-tabs-text rlc-ev-tabs",
			children: tabs.map((x) => u("button", {
				type: "button",
				"aria-current": x.key === current.key ? "page" : void 0,
				onClick: () => setTab(x.key),
				children: x.label
			}, x.key))
		}), current.body()]
	});
}
function KiwiHub({ fallback }) {
	const ref = T(null);
	const [failed, setFailed] = d(false);
	A(() => {
		const stop = mountKiwiHub(ref.current, () => setFailed(true));
		if (!stop) setFailed(true);
		return stop ?? void 0;
	}, []);
	return failed ? u(x, { children: fallback() }) : u("div", {
		class: "rlc-ev-kiwi",
		ref
	});
}
function status(r, level) {
	const s = rewardState(r);
	if (s === "claimed") return t("evClaimed");
	if (s === "ready") return t("evReady");
	if (s === "pass") return t("evNeedsPass");
	return `${t("evReachLevel")} ${level}`;
}
function PassView({ pass, missions, onChanged }) {
	const readyIndex = pass.levels.findIndex((l) => l.free?.ready || l.premium?.ready);
	const found = pass.levels.findIndex((l) => l.level >= pass.level);
	const focus = readyIndex >= 0 ? readyIndex : found < 0 ? pass.levels.length - 1 : found;
	const [sel, setSel] = d(() => {
		const l = pass.levels[focus];
		const row = readyIndex >= 0 ? l?.free?.ready ? "free" : "premium" : l?.premium ? "premium" : "free";
		return {
			level: l?.level ?? 0,
			row
		};
	});
	const [start, setStart] = d(() => Math.max(0, Math.min(focus - 2, pass.levels.length - PAGE)));
	const [picking, setPicking] = d(null);
	const [buyNote, setBuyNote] = d(false);
	const claim = useAction(async () => {
		await claimAll(pass);
		onChanged();
	});
	const choose = useAction(async (c, ids) => {
		await selectChoice(c, ids);
		setPicking(null);
		onChanged();
	});
	const claimReward = (r) => r.choice ? setPicking(r.choice) : claim.run();
	const chosenLevel = pass.levels.find((l) => l.level === sel.level);
	const chosen = chosenLevel?.[sel.row] ?? chosenLevel?.free ?? chosenLevel?.premium;
	const visible = pass.levels.slice(start, start + PAGE);
	const n = new Intl.NumberFormat(locale());
	const pct = pass.xpTotal ? Math.min(100, pass.xp / pass.xpTotal * 100) : 0;
	const readyCount = pass.levels.reduce((a, l) => a + Number(!!l.free?.ready) + Number(!!l.premium?.ready), 0);
	const toClaim = Math.max(pass.unclaimed, readyCount);
	return u("div", {
		class: "rlc-ev-pass",
		children: [
			u("div", {
				class: "rlc-ev-bg",
				style: pass.background ? { backgroundImage: `url("${pass.background}")` } : void 0
			}),
			u("header", {
				class: "rlc-ev-head",
				children: [u("div", { children: [u("span", {
					class: "rlc-ev-muted",
					children: endsIn(pass.endsAt)
				}), u("h2", { children: pass.name })] }), toClaim > 0 ? u("div", {
					class: "rlc-ev-claimbar",
					children: [u("span", { children: [
						u("b", { children: n.format(toClaim) }),
						" ",
						t("evToClaim")
					] }), u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: claim.pending,
						onClick: () => claim.run(),
						children: t("evClaimAll")
					})]
				}) : null]
			}),
			chosen ? u("div", {
				class: "rlc-ev-sel",
				children: [
					u("span", {
						class: "rlc-ev-muted",
						children: [
							t("evReward"),
							" · ",
							t("evLevel"),
							" ",
							sel.level,
							chosen.kind ? ` · ${t(chosen.kind)}` : ""
						]
					}),
					u("div", {
						class: "rlc-ev-sel-main",
						children: [chosen.icon ? u("img", {
							src: chosen.icon,
							alt: ""
						}) : null, u("div", { children: [
							u("h3", { children: chosen.name }),
							chosen.description ? u("p", { children: chosen.description }) : null,
							u("span", {
								class: "rlc-ev-state",
								"data-state": rewardState(chosen),
								"data-premium": chosen.premium,
								children: status(chosen, sel.level)
							})
						] })]
					}),
					chosen.ready || pass.buyable ? u("div", {
						class: "rlc-ev-buy",
						children: [
							chosen.ready ? u("button", {
								type: "button",
								class: "rlc-button",
								"data-variant": "primary",
								disabled: claim.pending,
								onClick: () => claimReward(chosen),
								children: t(chosen.choice ? "evChoose" : "evClaim")
							}) : null,
							pass.buyable ? u("button", {
								type: "button",
								class: "rlc-button",
								"data-variant": chosen.ready ? void 0 : "primary",
								onClick: () => setBuyNote(!openPassPurchase(pass.id)),
								children: t("evBuy")
							}) : null,
							buyNote ? u("small", {
								class: "rlc-ev-muted",
								children: t("evBuyNote")
							}) : null
						]
					}) : null
				]
			}) : null,
			missions.length ? u(Missions, { missions }) : null,
			u("div", {
				class: "rlc-ev-track",
				children: [
					u("button", {
						type: "button",
						class: "rlc-ev-page",
						"aria-label": t("evPrev"),
						disabled: start === 0,
						onClick: () => setStart(Math.max(0, start - PAGE)),
						children: "‹"
					}),
					u("div", {
						class: "rlc-ev-rows",
						"aria-hidden": "true",
						children: [
							u("span", {}),
							u("span", { children: t("evFree") }),
							u("span", { children: t("evPremium") })
						]
					}),
					visible.map((l) => u("div", {
						class: "rlc-ev-lvl",
						"data-current": l.level === pass.level,
						children: [
							u("i", { children: l.level }),
							u(Cell, {
								level: l,
								row: "free",
								sel,
								busy: claim.pending,
								onSelect: setSel,
								onClaim: claimReward
							}),
							u(Cell, {
								level: l,
								row: "premium",
								sel,
								busy: claim.pending,
								onSelect: setSel,
								onClaim: claimReward
							})
						]
					}, l.level)),
					u("button", {
						type: "button",
						class: "rlc-ev-page",
						"aria-label": t("evNext"),
						disabled: start + PAGE >= pass.levels.length,
						onClick: () => setStart(Math.min(pass.levels.length - PAGE, start + PAGE)),
						children: "›"
					})
				]
			}),
			u("footer", {
				class: "rlc-ev-foot",
				children: [
					u("b", { children: [
						t("evLevel"),
						" ",
						pass.level
					] }),
					u("div", {
						class: "rlc-ev-xp",
						role: "progressbar",
						"aria-valuemin": 0,
						"aria-valuemax": pass.xpTotal,
						"aria-valuenow": pass.xp,
						children: u("i", { style: { width: `${pct}%` } })
					}),
					u("span", {
						class: "rlc-ev-muted rlc-ev-xpnum",
						children: [
							n.format(pass.xp),
							"/",
							n.format(pass.xpTotal),
							pass.xpIcon ? u("img", {
								src: pass.xpIcon,
								alt: ""
							}) : " XP"
						]
					})
				]
			}),
			picking ? u(ChoicePicker, {
				choice: picking,
				pending: choose.pending,
				onPick: (ids) => choose.run(picking, ids),
				onCancel: () => setPicking(null)
			}) : null
		]
	});
}
function Cell({ level, row, sel, busy, onSelect, onClaim }) {
	const r = level[row];
	if (!r) return u("div", {
		class: "rlc-ev-rw",
		"data-row": row,
		"data-empty": "true"
	});
	const state = rewardState(r);
	return u("button", {
		type: "button",
		class: "rlc-ev-rw",
		"data-row": row,
		"data-state": state,
		"aria-pressed": sel.level === level.level && sel.row === row,
		"aria-label": `${t("evLevel")} ${level.level}: ${r.name}. ${status(r, level.level)}`,
		title: `${r.name}\n${status(r, level.level)}`,
		onClick: () => {
			onSelect({
				level: level.level,
				row
			});
			if (state === "ready" && !busy) onClaim(r);
		},
		children: [
			r.icon ? u("img", {
				src: r.icon,
				alt: "",
				onLoad: fitImage
			}) : u("span", { children: r.name }),
			state === "claimed" ? u("b", {
				class: "rlc-ev-check",
				"aria-hidden": "true",
				children: "✓"
			}) : null,
			state === "pass" || state === "level" ? u(LockIcon, {}) : null,
			state === "ready" ? u("span", {
				class: "rlc-ev-tag",
				children: t(r.choice ? "evChoose" : "evClaim")
			}) : null
		]
	});
}
function Missions({ missions }) {
	return u("aside", {
		class: "rlc-ev-missions",
		children: [u("h3", { children: t("evMissions") }), u("div", {
			class: "rlc-ev-mlist",
			children: missions.map((m, i) => u("div", {
				class: "rlc-ev-mission",
				"data-done": m.done,
				children: [
					m.group ? u("span", {
						class: "rlc-ev-muted",
						children: [m.group, m.done ? ` · ${t("evDone")}` : ""]
					}) : null,
					m.title ? u("b", { children: m.title }) : null,
					m.lines.map((l, j) => u("div", {
						class: "rlc-ev-mline",
						children: [u("span", { children: l.text }), u("small", { children: [
							l.current,
							"/",
							l.total
						] })]
					}, j)),
					m.reward ? u("small", {
						class: "rlc-ev-mreward",
						children: m.reward
					}) : null
				]
			}, i))
		})]
	});
}
var base, PAGE, endsIn, fitImage, LockIcon;
function init_Events() {
	return (init_Events = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_useAction();
		init_Rewards();
		init_kiwiHub();
		init_data();
		init_jsxRuntime();
		base = (id) => `/lol-event-hub/v1/events/${encodeURIComponent(id)}`;
		PAGE = 10;
		endsIn = (end) => {
			if (!end) return "";
			const d = daysLeft(end);
			return `${t("evEndsIn")} ${d} ${t(d === 1 ? "evDay" : "evDays")}`;
		};
		fitImage = (e) => {
			const img = e.currentTarget;
			if (img.naturalHeight && img.naturalWidth / img.naturalHeight > 1.3) img.dataset.fit = "cover";
		};
		LockIcon = () => u("svg", {
			class: "rlc-ev-lock",
			viewBox: "0 0 24 24",
			"aria-hidden": "true",
			children: [u("rect", {
				x: "5",
				y: "11",
				width: "14",
				height: "10",
				rx: "2"
			}), u("path", { d: "M8 11V8a4 4 0 0 1 8 0v3" })]
		});
	})))();
}

init_Events();
export { Events };