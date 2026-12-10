import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { f as T, h as init_hooks, l as A, m as d, n as u, t as init_jsxRuntime, u as F } from "./vendor.js";
import { d as request, u as init_request } from "./lcu.js";
import { C as Button, F as init_useAction, I as useAction, L as Loader, O as init_useEscape, R as init_Loader, k as useEscape, w as init_Button } from "./ui.js";
import { Ct as writeSetting, vt as init_prefs, xt as init_storage, yt as prefs } from "./shell.js";

function groupQueues(queues) {
	const buckets = new Map();
	for (const q of queues) {
		if (!usable(q) || !queueLabel(q).trim() || q.gameSelectCategory === "CreateCustom") continue;
		const id = queueGroup(q);
		buckets.set(id, [...buckets.get(id) ?? [], q]);
	}
	return ORDER.filter((id) => buckets.has(id)).map((id) => ({
		id,
		queues: buckets.get(id).map((q, i) => ({
			q,
			i
		})).sort((a, b) => (b.q.gameSelectPriority ?? 0) - (a.q.gameSelectPriority ?? 0) || a.i - b.i).map(({ q }) => q)
	}));
}
function customLobbyBody(mode, form) {
	return {
		queueId: mode.id,
		isCustom: true,
		customGameLobby: {
			lobbyName: form.name.trim(),
			lobbyPassword: form.password,
			configuration: {
				gameMode: mode.gameMode,
				mapId: mode.mapId,
				mutators: { id: mode.gameTypeConfig.id },
				spectatorPolicy: form.spectators,
				teamSize: Math.min(5, Math.max(1, Math.round(form.teamSize)))
			}
		}
	};
}
var GROUP, ORDER, usable, queueLabel, queueGroup, customModes;
function init_queues() {
	return (init_queues = __esmMin((() => {
		GROUP = {
			kSummonersRift: "sr",
			kJade: "classic",
			kARAM: "aram"
		};
		ORDER = [
			"sr",
			"classic",
			"aram",
			"other"
		];
		usable = (q) => q.queueAvailability === "Available" && q.isVisible !== false && q.gameMode !== "TFT";
		queueLabel = (q) => (q.gameMode === "JADE" ? q.description || q.shortName || q.name : q.name?.trim() || q.shortName || q.description) ?? "";
		queueGroup = (q) => q.gameSelectCategory === "kTraining" ? "sr" : GROUP[q.gameSelectModeGroup] ?? "other";
		customModes = (queues) => queues.filter((q) => usable(q) && q.gameSelectCategory === "CreateCustom").sort((a, b) => queueLabel(a).localeCompare(queueLabel(b)));
	})))();
}

function ModeEmblem({ id }) {
	return u("svg", {
		class: "rlc-emblem",
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			id === "sr" || id === "classic" ? u("g", { children: [
				u("rect", {
					x: "9",
					y: "9",
					width: "46",
					height: "46",
					rx: "11"
				}),
				u("rect", {
					"data-part": "core",
					x: "16",
					y: "16",
					width: "32",
					height: "32",
					rx: "6"
				}),
				u("path", {
					d: "M20 44 44 20",
					"data-part": "river"
				})
			] }) : null,
			id === "aram" ? u("g", { children: [u("path", { d: "M10 42 36 10h18v12L28 54H10z" }), u("path", {
				"data-part": "core",
				d: "M17 42 38 17h9v4L26 47h-9z"
			})] }) : null,
			id === "other" ? u("g", { children: [u("path", { d: "M25 8h14M28 8v14L13 49a4 4 0 0 0 3.5 6h31a4 4 0 0 0 3.5-6L36 22V8" }), u("path", {
				"data-part": "core",
				d: "M20 40h24l5 9a2 2 0 0 1-2 3H17a2 2 0 0 1-2-3z"
			})] }) : null,
			id === "custom" ? u("g", { children: [u("rect", {
				x: "9",
				y: "9",
				width: "46",
				height: "46",
				rx: "11",
				"stroke-dasharray": "4 4"
			}), u("path", {
				"data-part": "core",
				d: "M32 21v22M21 32h22"
			})] }) : null
		]
	});
}
var TEAM_SIZE;
function init_Emblems() {
	return (init_Emblems = __esmMin((() => {
		init_jsxRuntime();
		TEAM_SIZE = {
			sr: "5v5",
			classic: "5v5",
			aram: "5v5"
		};
	})))();
}

function useDrawerClose(sheet, onClose) {
	const closing = T(false);
	return () => {
		if (closing.current) return;
		const el = sheet.current;
		const still = prefs.value.motion === "off" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
		if (!el || typeof el.animate !== "function" || still) return onClose();
		closing.current = true;
		const anim = el.animate([{
			transform: "translateY(0)",
			opacity: 1
		}, {
			transform: "translateY(100%)",
			opacity: .4
		}], {
			duration: 280,
			easing: "cubic-bezier(0.4, 0, 1, 1)",
			fill: "forwards"
		});
		anim.onfinish = onClose;
	};
}
function Modes({ queues, current, onClose, onCustom, onDone = onClose }) {
	const showAllModes = prefs.value.showAllModes;
	const hidden = showAllModes ? NONE_HIDDEN : HIDDEN_GROUPS;
	const all = groupQueues(queues);
	const groups = all.filter((g) => !hidden.has(g.id));
	const found = all.find((g) => g.queues.some((q) => q.id === current))?.id ?? all[0]?.id ?? null;
	const movedFrom = found !== null && hidden.has(found);
	const initialGroup = movedFrom ? (groups.find((g) => g.id === "sr") ?? groups[0])?.id ?? null : found;
	const firstOf = (id) => {
		const list = groups.find((g) => g.id === id)?.queues ?? [];
		return (list.find((q) => categoryOf(q) === "pvp") ?? list[0])?.id ?? null;
	};
	const [group, setGroup] = d(initialGroup);
	const [selected, setSelected] = d(movedFrom ? firstOf(initialGroup) : current);
	const sheet = T(null);
	const cards = T(null);
	const [hl, setHl] = d(null);
	const [picks, setPicks] = d(0);
	F(() => {
		const el = cards.current?.querySelector(".rlc-mode-card[aria-pressed=\"true\"]");
		setHl(el ? {
			left: el.offsetLeft,
			width: el.offsetWidth
		} : null);
	}, [group, queues.length]);
	A(() => {
		const root = sheet.current?.closest("#rlc-root");
		root?.setAttribute("data-ef-modes", "");
		return () => root?.removeAttribute("data-ef-modes");
	}, []);
	const close = useDrawerClose(sheet, onClose);
	useEscape(close);
	const [sent, setSent] = d(false);
	const confirm = useAction(async (queueId) => {
		const q = queues.find((x) => x.id === queueId);
		const body = q?.isCustom ? customLobbyBody(q, {
			name: q.name,
			password: "",
			teamSize: 5,
			spectators: "NotAllowed"
		}) : { queueId };
		await request("POST", "/lol-lobby/v2/lobby", body);
		writeSetting(LAST_QUEUE_KEY, queueId);
		setSent(true);
		onDone();
	});
	const visibleQueues = groups.find((g) => g.id === group)?.queues ?? [];
	const chosen = queues.find((q) => q.id === selected) ?? null;
	const pickGroup = (id) => {
		setGroup(id);
		setPicks((n) => n + 1);
		const list = groups.find((g) => g.id === id)?.queues ?? [];
		const first = list.find((q) => categoryOf(q) === "pvp") ?? list[0];
		if (!list.some((q) => q.id === selected)) setSelected(first?.id ?? null);
	};
	const chosenGroup = chosen ? groups.find((g) => g.queues.includes(chosen)) : void 0;
	const summary = chosen ? chosenGroup ? `${t(LABEL[chosenGroup.id])} · ${queueLabel(chosen)}` : queueLabel(chosen) : t("pickQueue");
	const allCategories = [
		"pvp",
		"ai",
		"training"
	].map((c) => [c, visibleQueues.filter((q) => categoryOf(q) === c)]).filter(([, list]) => list.length);
	const labelled = allCategories.length > 1;
	const categories = labelled && !showAllModes ? allCategories.filter(([c]) => c !== HIDDEN_CATEGORY) : allCategories;
	return u("div", {
		class: "rlc-veil rlc-modes",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t("chooseMode"),
		"aria-busy": sent || void 0,
		inert: sent || void 0,
		ref: sheet,
		children: [
			u("h2", { children: t("chooseMode") }),
			u("div", {
				class: "rlc-mode-cards",
				ref: cards,
				children: [
					hl ? u("span", {
						class: "rlc-mode-hl",
						"aria-hidden": "true",
						style: {
							left: `${hl.left}px`,
							width: `${hl.width}px`
						}
					}) : null,
					groups.map((g) => u("button", {
						type: "button",
						class: "rlc-mode-card",
						"data-group": g.id,
						"aria-pressed": g.id === group,
						onClick: () => pickGroup(g.id),
						children: [
							u(ModeEmblem, { id: g.id }, g.id === group ? `on-${picks}` : g.id),
							TEAM_SIZE[g.id] ? u("small", {
								class: "rlc-mode-size",
								children: TEAM_SIZE[g.id]
							}) : null,
							u("span", {
								class: "rlc-mode-name",
								children: t(LABEL[g.id])
							})
						]
					}, g.id)),
					u("button", {
						type: "button",
						class: "rlc-mode-card",
						"data-group": "custom",
						"aria-pressed": false,
						onClick: onCustom,
						children: [u(ModeEmblem, { id: "custom" }), u("span", {
							class: "rlc-mode-name",
							children: t("modeCustom")
						})]
					})
				]
			}),
			groups.length === 0 ? u(Loader, {
				small: true,
				label: t("loadingQueues")
			}) : null,
			u("div", {
				class: "rlc-queue-groups",
				children: categories.map(([c, list]) => u("div", {
					class: "rlc-queue-group",
					children: [labelled ? u("span", {
						class: "rlc-queue-cat",
						children: t(CATEGORY_LABEL[c])
					}) : null, u("div", {
						class: "rlc-queue-chips",
						children: list.map((q) => u("button", {
							type: "button",
							class: "rlc-queue-chip",
							"aria-pressed": q.id === selected,
							onClick: () => setSelected(q.id),
							onDblClick: () => confirm.run(q.id),
							children: queueLabel(q)
						}, q.id))
					})]
				}, c))
			}),
			u("div", {
				class: "rlc-modes-actions",
				children: [
					u("p", {
						class: "rlc-modes-summary",
						children: summary
					}),
					u(Button, {
						onClick: close,
						children: t("back")
					}),
					u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: !chosen || confirm.pending,
						onClick: () => confirm.run(selected),
						children: t("confirm")
					})
				]
			})
		]
	});
}
var LAST_QUEUE_KEY, LABEL, CATEGORY, CATEGORY_LABEL, categoryOf, HIDDEN_GROUPS, NONE_HIDDEN, HIDDEN_CATEGORY;
function init_Modes() {
	return (init_Modes = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_prefs();
		init_Button();
		init_useAction();
		init_useEscape();
		init_Emblems();
		init_Loader();
		init_queues();
		init_jsxRuntime();
		LAST_QUEUE_KEY = "rlc.lastQueue";
		LABEL = {
			sr: "modeSr",
			classic: "mapClassicRift",
			aram: "modeAram",
			other: "modeOther"
		};
		CATEGORY = {
			kPvP: "pvp",
			kVersusAI: "ai",
			kTraining: "training"
		};
		CATEGORY_LABEL = {
			pvp: "catPvp",
			ai: "catAi",
			training: "catTraining"
		};
		categoryOf = (q) => CATEGORY[q.gameSelectCategory] ?? "pvp";
		HIDDEN_GROUPS = new Set(["classic", "other"]);
		NONE_HIDDEN = new Set();
		HIDDEN_CATEGORY = "ai";
	})))();
}

function CustomBrowser({ lcu, onClose, onDone = onClose }) {
	const sheet = T(null);
	const close = useDrawerClose(sheet, onClose);
	useEscape(close);
	A(() => void lcu.customGames.refresh(), [lcu]);
	const games = lcu.customGames.state.value.data ?? [];
	const modes = customModes(lcu.queues.value.data ?? []);
	const [sent, setSent] = d(false);
	const done = () => {
		setSent(true);
		onDone();
	};
	return u("div", {
		class: "rlc-veil rlc-modes rlc-custom",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t("modeCustom"),
		"aria-busy": sent || void 0,
		inert: sent || void 0,
		ref: sheet,
		children: [
			u("h2", { children: t("modeCustom") }),
			u("div", {
				class: "rlc-custom-panels",
				children: [u(RoomList, {
					games,
					refresh: lcu.customGames.refresh,
					onJoined: done
				}), u(CreateRoom, {
					modes,
					onCreated: done
				})]
			}),
			u("div", {
				class: "rlc-modes-actions",
				children: u(Button, {
					onClick: close,
					children: t("back")
				})
			})
		]
	});
}
function RoomList({ games, refresh, onJoined }) {
	const [selected, setSelected] = d(null);
	const [password, setPassword] = d("");
	const room = games.find((g) => g.id === selected) ?? null;
	const join = useAction(async () => {
		const party = room.partyId;
		if (party) await request("POST", `/lol-lobby/v2/party/${encodeURIComponent(party)}/join`, {
			asSpectator: false,
			...room.hasPassword ? { lobbyPassword: password } : {}
		});
		else await request("POST", `/lol-lobby/v1/custom-games/${room.id}/join`, {
			asSpectator: false,
			...room.hasPassword ? { password } : {}
		});
		onJoined();
	});
	const reload = useAction(refresh);
	return u("section", {
		class: "rlc-panel rlc-rooms",
		children: [
			u("header", { children: [u("strong", { children: t("rooms") }), u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "pill",
				disabled: reload.pending,
				onClick: () => reload.run(),
				children: ["↻ ", t("refresh")]
			})] }),
			u("div", {
				class: "rlc-room-list",
				children: [games.length === 0 ? u("p", {
					class: "rlc-muted",
					children: t("noRooms")
				}) : null, games.map((g) => u("button", {
					type: "button",
					class: "rlc-room",
					"aria-pressed": g.id === selected,
					onClick: () => {
						setSelected(g.id);
						setPassword("");
					},
					children: [
						u("span", {
							class: "rlc-room-name",
							children: g.lobbyName
						}),
						u("span", { children: t(MAP[g.mapId] ?? "mapOther") }),
						u("span", { children: [
							g.filledPlayerSlots,
							"/",
							g.maxPlayerSlots
						] }),
						u("span", {
							"aria-hidden": "true",
							children: g.hasPassword ? "🔒" : ""
						})
					]
				}, g.id))]
			}),
			u("footer", { children: [room?.hasPassword ? u("input", {
				type: "password",
				class: "rlc-input",
				"aria-label": t("roomPassword"),
				placeholder: t("roomPassword"),
				value: password,
				onInput: (e) => setPassword(e.currentTarget.value)
			}) : null, u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "primary",
				disabled: !room || join.pending,
				onClick: () => join.run(),
				children: t("join")
			})] })
		]
	});
}
function CreateRoom({ modes, onCreated }) {
	const [form, setForm] = d({
		name: "",
		password: "",
		teamSize: 5,
		spectators: "NotAllowed"
	});
	const [modeId, setModeId] = d(null);
	const mode = modes.find((m) => m.id === modeId) ?? modes[0] ?? null;
	const create = useAction(async () => {
		await request("POST", "/lol-lobby/v2/lobby", customLobbyBody(mode, form));
		onCreated();
	});
	const set = (patch) => setForm({
		...form,
		...patch
	});
	return u("section", {
		class: "rlc-panel rlc-create",
		children: [
			u("header", { children: u("strong", { children: t("createRoom") }) }),
			u("input", {
				class: "rlc-input",
				"aria-label": t("roomName"),
				placeholder: t("roomName"),
				maxLength: 60,
				value: form.name,
				onInput: (e) => set({ name: e.currentTarget.value })
			}),
			u("input", {
				type: "password",
				class: "rlc-input",
				"aria-label": t("password"),
				placeholder: t("password"),
				value: form.password,
				onInput: (e) => set({ password: e.currentTarget.value })
			}),
			u("select", {
				class: "rlc-input",
				"aria-label": t("mode"),
				value: mode?.id ?? "",
				onChange: (e) => setModeId(Number(e.currentTarget.value)),
				children: modes.map((m) => u("option", {
					value: m.id,
					children: queueLabel(m)
				}, m.id))
			}),
			u("select", {
				class: "rlc-input",
				"aria-label": t("teamSize"),
				value: form.teamSize,
				onChange: (e) => set({ teamSize: Number(e.currentTarget.value) }),
				children: [
					1,
					2,
					3,
					4,
					5
				].map((n) => u("option", {
					value: n,
					children: [
						n,
						"x",
						n
					]
				}, n))
			}),
			u("select", {
				class: "rlc-input",
				"aria-label": t("spectators"),
				value: form.spectators,
				onChange: (e) => set({ spectators: e.currentTarget.value }),
				children: SPECTATORS.map(([value, key]) => u("option", {
					value,
					children: [
						t("spectators"),
						": ",
						t(key)
					]
				}, value))
			}),
			u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "primary",
				disabled: !form.name.trim() || !mode || create.pending,
				onClick: () => create.run(),
				children: t("create")
			})
		]
	});
}
var MAP, SPECTATORS;
function init_CustomBrowser() {
	return (init_CustomBrowser = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_Button();
		init_useAction();
		init_useEscape();
		init_Modes();
		init_queues();
		init_jsxRuntime();
		MAP = {
			11: "modeSr",
			12: "modeAram",
			30: "mapArena",
			453: "mapClassicRift"
		};
		SPECTATORS = [
			["NotAllowed", "specNone"],
			["LobbyAllowed", "specLobby"],
			["AllAllowed", "specAll"]
		];
	})))();
}

export { init_Modes as a, init_Emblems as c, queueLabel as d, Modes as i, init_queues as l, init_CustomBrowser as n, useDrawerClose as o, LAST_QUEUE_KEY as r, ModeEmblem as s, CustomBrowser as t, queueGroup as u };