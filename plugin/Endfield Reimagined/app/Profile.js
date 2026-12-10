import { n as __esmMin, r as __exportAll } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { S as init_preact, d as P, f as T, h as init_hooks, l as A, m as d, n as u, p as b, t as init_jsxRuntime, w as x, x as W$1 } from "./vendor.js";
import { c as withLosses, d as request, s as init_opgg, u as init_request } from "./lcu.js";
import { A as Rank$1, F as init_useAction, I as useAction, L as Loader, M as init_Rank, O as init_useEscape, P as statsOf, R as init_Loader, b as viewWidth, h as init_geometry, j as crestUrl, k as useEscape, m as useDecoded, p as init_useDecoded, v as localRect, y as viewHeight } from "./ui.js";
import { a as init_Modes, o as useDrawerClose } from "./screens-modes.js";
import { a as inFilter, c as kdaRatio, d as niceStep, f as num, g as tierLabel, h as playerName, i as getJson, l as laneOf$1, m as perks, n as init_ReplayButton, o as init_data, r as byDay, s as kda, t as ReplayButton, u as mine } from "./screens-profile.js";
import { A as init_walls, At as setProfilePrefs, Bt as int, Ct as init_RuneYield, Dt as runeYields, Et as kindTotals, Ft as big, Gt as two, Ht as pct$1, It as champIcon, Lt as clock, M as useWalls, Mt as Empty, N as wallThumb, Nt as Scan, Ot as init_prefs, P as wallUrl, Pt as init_Dossier, Rt as dec, S as init_data$1, St as YieldList, Tt as init_runes, Ut as profileIcon, Vt as isNum, Wt as signed$1, _t as init_model, at as init_SoloQ, bt as rank, ct as POS_LABEL, dt as avg, et as DecayAlert, ft as csAt, gt as fromRofl, ht as fromGame, it as SoloQ, jt as DossierPanels, kt as profilePrefs, lt as S, mt as fromEog, nt as decayAlerts, ot as init_rofl, pt as derive, rt as init_Ranked, st as readRoflGame, tt as RankedFile, ut as assignPositions, vt as lessIsBetterTaken, wt as useRuneInfo, x as dossier, xt as RuneCards, yt as merge, zt as init_format } from "./endfield.js";
import { B as Safe, F as openProfile, P as init_nav, V as init_Boundary } from "./shell.js";
import { _ as init_format$1, a as MemberMenu, g as formatClock, o as init_MemberMenu } from "./screens-lobby.js";
import { M as profileIcon$1, N as useBanner, O as init_FriendCard } from "./screens-social.js";
import { n as init_PillMenu, t as PillMenu } from "./PillMenu.js";

function useReported(gameId) {
	const [done, setDone] = d(new Set());
	A(() => {
		if (!gameId) return;
		let live = true;
		getJson(`/lol-player-report-sender/v1/reported-players/gameId/${gameId}`).then((list) => {
			const ids = (list ?? []).map((x) => typeof x === "string" ? x : x?.puuid ?? x?.offenderPuuid ?? "").filter(Boolean);
			if (live) setDone(new Set(ids));
		});
		return () => void (live = false);
	}, [gameId]);
	return [done, (puuid) => setDone((s) => new Set(s).add(puuid))];
}
function ReportDialog({ gameId, target, from = "endOfGame", onSent, onClose }) {
	const [picked, setPicked] = d([]);
	const [comment, setComment] = d("");
	useEscape(onClose);
	const send = useAction(async () => {
		await request("POST", REPORT_PATHS[from], reportBody(gameId, target, picked, comment));
		window.Toast?.success(t("rpSent"));
		onSent();
	});
	const toggle = (c) => setPicked(picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c]);
	const root = document.getElementById("rlc-root");
	const body = u("div", {
		class: "rlc-veil",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `${t("rpTitle")}: ${target.name}`,
		children: u("div", {
			class: "rlc-dialog rlc-rp",
			children: [
				u("h2", { children: [
					t("rpTitle"),
					" ",
					u("span", { children: target.name })
				] }),
				SECTIONS.map(([head, ids]) => u("fieldset", {
					class: "rlc-rp-section",
					children: [u("legend", { children: t(head) }), ids.map((c) => u("label", {
						class: "rlc-rp-option",
						children: [u("input", {
							type: "checkbox",
							checked: picked.includes(c),
							onChange: () => toggle(c)
						}), u("span", { children: t(CATEGORY[c]) })]
					}, c))]
				}, head)),
				u("textarea", {
					class: "rlc-input rlc-rp-comment",
					placeholder: t("rpComment"),
					"aria-label": t("rpComment"),
					maxLength: COMMENT_MAX,
					value: comment,
					onInput: (e) => setComment(e.currentTarget.value)
				}),
				u("div", {
					class: "rlc-dialog-actions",
					children: [u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "danger",
						disabled: !picked.length || send.pending,
						onClick: () => send.run(),
						children: t("rpSend")
					}), u("button", {
						type: "button",
						class: "rlc-button",
						onClick: onClose,
						children: t("cancel")
					})]
				})
			]
		})
	});
	return root ? W$1(body, root) : body;
}
function PlayerMenu({ lcu, target, invite, onReport }) {
	const friend = (lcu.friends.value.data ?? []).some((f) => f.puuid === target.puuid);
	const inviteEog = useAction(() => request("POST", "/lol-lobby/v2/eog-invitations", [{ toSummonerId: target.summonerId }]).then(() => window.Toast?.success(t("pgInvited"))));
	const inviteLobby = useAction(() => request("POST", "/lol-lobby/v2/lobby/invitations", [{ toSummonerId: target.summonerId }]).then(() => window.Toast?.success(t("pgInvited"))));
	const add = useAction(() => request("POST", "/lol-chat/v2/friend-requests", {
		direction: "out",
		puuid: target.puuid
	}).then(() => window.Toast?.success(t("pgFriendSent"))));
	const canInvite = !!target.summonerId && (invite === "endOfGame" || invite === "lobby" && !!lcu.lobby.value.data);
	return u(MemberMenu, {
		floating: true,
		items: [
			{
				label: t("viewProfile"),
				run: () => openProfile(target.puuid)
			},
			...canInvite ? [{
				label: t(invite === "lobby" ? "inviteToLobby" : "pgInvite"),
				run: () => (invite === "lobby" ? inviteLobby : inviteEog).run()
			}] : [],
			...friend ? [] : [{
				label: t("addFriend"),
				run: () => add.run()
			}],
			...onReport ? [{
				label: t("rpTitle"),
				run: onReport
			}] : []
		]
	});
}
var SECTIONS, CATEGORY, COMMENT_MAX, REPORT_PATHS, HISTORY_REPORT_WINDOW_MS, canReportFromHistory, reportBody;
function init_Report() {
	return (init_Report = __esmMin((() => {
		init_preact();
		init_hooks();
		init_i18n();
		init_request();
		init_MemberMenu();
		init_nav();
		init_useAction();
		init_useEscape();
		init_data();
		init_jsxRuntime();
		SECTIONS = [
			["rpPlayToWin", ["LEAVING_AFK", "ASSISTING_ENEMY_TEAM"]],
			["rpPlayFair", [
				"THIRD_PARTY_TOOLS",
				"RANK_MANIPULATION",
				"BOTTING"
			]],
			["rpRespect", ["VERBAL_ABUSE", "INAPPROPRIATE_NAME"]]
		];
		CATEGORY = {
			LEAVING_AFK: "rpAfk",
			ASSISTING_ENEMY_TEAM: "rpAssisting",
			THIRD_PARTY_TOOLS: "rpTools",
			RANK_MANIPULATION: "rpRank",
			BOTTING: "rpBotting",
			VERBAL_ABUSE: "rpVerbal",
			INAPPROPRIATE_NAME: "rpName"
		};
		COMMENT_MAX = 500;
		REPORT_PATHS = {
			endOfGame: "/lol-player-report-sender/v1/end-of-game-reports",
			history: "/lol-player-report-sender/v1/match-history-reports"
		};
		HISTORY_REPORT_WINDOW_MS = 432e6;
		canReportFromHistory = (gameCreation, now = Date.now()) => gameCreation > 0 && now - gameCreation <= 432e6;
		reportBody = (gameId, target, categories, comment) => ({
			comment: comment.trim(),
			gameId,
			categories,
			offenderSummonerId: target.summonerId,
			offenderPuuid: target.puuid
		});
	})))();
}

function bannerImage(catalog, id, tier) {
	const items = catalog?.[id]?.items ?? [];
	return (items.find((i) => i.idSecondary === (tier || "UNRANKED")) ?? items[0])?.assetPath ?? null;
}
var iconUrl, borderUrl, prestigeTheme, CRESTS, crestFromId;
function init_look() {
	return (init_look = __esmMin((() => {
		iconUrl = (id) => `/lol-game-data/assets/v1/profile-icons/${id}.jpg`;
		borderUrl = (theme) => `/fe/lol-static-assets/images/uikit/themed-borders/theme-${theme}-border.png`;
		prestigeTheme = (level) => level >= 500 ? 21 : level >= 75 ? Math.floor(level / 25) + 1 : level >= 50 ? 3 : level >= 30 ? 2 : 1;
		CRESTS = [
			"none",
			"prestige",
			"ranked"
		];
		crestFromId = (id) => CRESTS[Number(id)] ?? "prestige";
	})))();
}

function Part({ tab, cls, label, onEdit, style, children }) {
	return onEdit ? u("button", {
		type: "button",
		class: cls,
		style,
		"aria-label": t(label),
		title: t(label),
		onClick: () => onEdit(tab),
		children
	}) : u("div", {
		class: cls,
		style,
		children
	});
}
function Badge({ look, banners, onEdit, bare }) {
	const banner = bannerImage(banners, look.banner, look.tier);
	return u("div", {
		class: "rlc-pf-id",
		"data-editable": onEdit ? "true" : void 0,
		"data-bare": bare ? "true" : void 0,
		children: [bare ? null : u(Part, {
			tab: "banners",
			cls: "rlc-pf-banner",
			label: "profEditBanner",
			onEdit,
			style: banner ? { backgroundImage: `url("${banner}")` } : void 0
		}), u("div", {
			class: "rlc-pf-crest",
			"data-crest": look.crest,
			"data-tier": (look.tier || "none").toLowerCase(),
			children: [
				u(Part, {
					tab: "borders",
					cls: "rlc-pf-ring",
					label: "profEditBorder",
					onEdit,
					children: look.crest === "prestige" ? u("img", {
						class: "rlc-pf-border",
						src: borderUrl(look.prestige),
						alt: ""
					}) : u("span", { class: "rlc-pf-rim" })
				}),
				u(Part, {
					tab: "icons",
					cls: "rlc-pf-face",
					label: "profEditIcon",
					onEdit,
					children: look.icon ? u("img", {
						class: "rlc-pf-icon",
						src: iconUrl(look.icon),
						alt: ""
					}) : u("span", { class: "rlc-pf-icon" })
				}),
				look.level ? u("b", {
					class: "rlc-pf-level",
					children: look.level
				}) : null
			]
		})]
	});
}
function init_Identity() {
	return (init_Identity = __esmMin((() => {
		init_i18n();
		init_look();
		init_jsxRuntime();
	})))();
}

function useOwnedIcons(active) {
	const [icons, setIcons] = d(null);
	A(() => {
		if (!active || icons) return;
		let live = true;
		Promise.all([getJson("/lol-inventory/v2/inventory/SUMMONER_ICON"), getJson("/lol-game-data/assets/v1/summoner-icons.json")]).then(([owned, meta]) => {
			if (!live) return;
			const titles = new Map((Array.isArray(meta) ? meta : []).map((m) => [m.id, m.title ?? ""]));
			setIcons((Array.isArray(owned) ? owned : []).map((o) => o.itemId).filter((id) => Number.isInteger(id)).sort((a, b) => b - a).map((id) => ({
				id,
				title: titles.get(id) ?? `Icon ${id}`
			})));
		});
		return () => void (live = false);
	}, [active]);
	return icons;
}
function CustomizeDrawer({ open, tab, onTab, onClose, icon, onIcon }) {
	const prefs = profilePrefs();
	const walls = useWalls();
	const icons = useOwnedIcons(open && tab === "icon");
	const [query, setQuery] = d("");
	A(() => {
		if (!open) return;
		const onKey = (e) => {
			if (e.key !== "Escape") return;
			e.stopPropagation();
			onClose();
		};
		document.addEventListener("keydown", onKey, true);
		return () => document.removeEventListener("keydown", onKey, true);
	}, [open, onClose]);
	const pickIcon = async (id) => {
		try {
			await request("PUT", "/lol-summoner/v1/current-summoner/icon", { profileIconId: id });
		} catch {
			window.Toast?.error("Icon: could not change it");
			return;
		}
		onIcon(id);
	};
	const q = query.trim().toLowerCase();
	const shown = icons ? (q ? icons.filter((i) => i.title.toLowerCase().includes(q) || String(i.id) === q) : icons).slice(0, MAX_ICONS) : null;
	return u("aside", {
		class: "ef-pf-drawer",
		hidden: !open,
		...DIALOG,
		"aria-label": "Customize",
		children: [
			u("header", { children: [u("h3", { children: ["CUSTOMIZE ", u("small", { children: "OPERATOR FILE" })] }), u("button", {
				type: "button",
				class: "ef-pf-x",
				"aria-label": "Close",
				onClick: onClose,
				children: "×"
			})] }),
			u("nav", {
				class: "ef-pf-tabs",
				children: TABS$1.map(([key, label]) => u("button", {
					type: "button",
					"data-tab": key,
					"aria-current": tab === key ? "page" : void 0,
					onClick: () => onTab(key),
					children: label
				}, key))
			}),
			u("div", {
				class: "ef-pf-body",
				children: [
					u("section", {
						"data-pane": "bg",
						hidden: tab !== "bg",
						children: u("div", {
							class: "ef-pf-grid",
							"data-kind": "bg",
							children: [u("button", {
								type: "button",
								class: "ef-wp-tile",
								"data-default": "",
								"aria-pressed": prefs.bg === null,
								onClick: () => setProfilePrefs({ bg: null }),
								children: u("span", { children: "SPLASH" })
							}), walls.map((w, i) => u("button", {
								type: "button",
								class: "ef-wp-tile",
								"data-file": w.file,
								title: `ART ${w.artist}`,
								style: { backgroundImage: `url('${wallThumb(w.file)}')` },
								"aria-pressed": prefs.bg === w.file,
								onClick: () => setProfilePrefs({ bg: w.file }),
								children: u("span", { children: two(i + 1) })
							}, w.file))]
						})
					}),
					u("section", {
						"data-pane": "icon",
						hidden: tab !== "icon",
						children: [u("input", {
							class: "rlc-input ef-pf-search",
							type: "search",
							placeholder: "Search icon",
							"aria-label": "Search icon",
							value: query,
							onInput: (e) => setQuery(e.currentTarget.value)
						}), u("div", {
							class: "ef-pf-grid",
							"data-kind": "icon",
							children: !shown ? u(Scan, { label: "LOADING ICONS" }) : shown.length ? shown.map((i) => u("button", {
								type: "button",
								class: "ef-pf-icon",
								"data-id": i.id,
								title: i.title,
								"aria-pressed": i.id === icon,
								onClick: () => void pickIcon(i.id),
								children: u("img", {
									loading: "lazy",
									src: profileIcon(i.id),
									alt: ""
								})
							}, i.id)) : u("p", {
								class: "ef-dos-empty",
								children: "NO ICONS"
							})
						})]
					}),
					u("section", {
						"data-pane": "file",
						hidden: tab !== "file",
						children: [
							u("label", {
								class: "ef-pf-field",
								children: [u("span", { children: "CALLSIGN" }), u("input", {
									class: "rlc-input",
									"data-pref": "callsign",
									maxLength: 24,
									placeholder: "Shown instead of the title",
									value: prefs.callsign,
									onInput: (e) => setProfilePrefs({ callsign: e.currentTarget.value.slice(0, 24) })
								})]
							}),
							SEGS.map(([key, label, options]) => u("div", {
								class: "ef-pf-field",
								children: [u("span", { children: label }), u("div", {
									class: "ef-pf-seg",
									"data-pref": key,
									children: options.map(([v, text]) => u("button", {
										type: "button",
										"data-v": v,
										"aria-pressed": String(prefs[key]) === v,
										onClick: () => setProfilePrefs({ [key]: parse(v) }),
										children: text
									}, v))
								})]
							}, key)),
							u("p", {
								class: "ef-pf-note",
								children: "Field data syncs automatically with the account signed in to the client. With OP.GG data on, season stats and patch meta come from op.gg, which receives the Riot ID and region of the profile you open."
							})
						]
					})
				]
			})
		]
	});
}
var TABS$1, SEGS, MAX_ICONS, DIALOG, parse;
function init_Customize() {
	return (init_Customize = __esmMin((() => {
		init_hooks();
		init_request();
		init_data();
		init_format();
		init_walls();
		init_Dossier();
		init_prefs();
		init_jsxRuntime();
		TABS$1 = [
			["bg", "Background"],
			["icon", "Icon"],
			["file", "File"]
		];
		SEGS = [
			[
				"data",
				"FIELD DATA",
				[["true", "Show"], ["false", "Hide"]]
			],
			[
				"games",
				"RANGE",
				[["10", "Last 10"], ["20", "Last 20"]]
			],
			[
				"queue",
				"QUEUES",
				[
					["all", "All"],
					["ranked", "Ranked"],
					["normal", "Normal"],
					["aram", "ARAM"]
				]
			],
			[
				"opgg",
				"OP.GG DATA",
				[["true", "On"], ["false", "Off"]]
			],
			[
				"ghost",
				"GHOST TEXT",
				[["true", "On"], ["false", "Off"]]
			]
		];
		MAX_ICONS = 600;
		DIALOG = { role: "dialog" };
		parse = (v) => v === "true" ? true : v === "false" ? false : /^\d+$/.test(v) ? Number(v) : v;
	})))();
}

function DossierBox({ puuid }) {
	const prefs = profilePrefs();
	const [state, setState] = d({ kind: puuid ? "loading" : "empty" });
	A(() => {
		if (!puuid) {
			setState({ kind: "empty" });
			return;
		}
		let live = true;
		setState({ kind: "loading" });
		dossier(puuid, profilePrefs()).then((data) => live && setState({
			kind: "ready",
			data
		})).catch((err) => {
			console.warn("[endfield] profile data", err);
			if (live) setState({ kind: "empty" });
		});
		return () => void (live = false);
	}, [
		puuid,
		prefs.games,
		prefs.queue,
		prefs.opgg
	]);
	return u("div", {
		class: "ef-dossier",
		"data-state": state.kind,
		children: state.kind === "loading" ? u(Scan, { label: "SCANNING FIELD DATA" }) : state.kind === "empty" ? u(Empty, { label: "NO SIGNAL" }) : u(DossierPanels, {
			data: state.data,
			queue: prefs.queue
		})
	});
}
function profileLook(own) {
	const prefs = profilePrefs();
	const bg = own && prefs.bg ? `url("${wallUrl(prefs.bg)}")` : null;
	const callsign = own ? prefs.callsign.trim() : "";
	const style = {};
	if (bg) style["--ef-pf-bg"] = bg;
	if (callsign) style["--ef-callsign"] = JSON.stringify(callsign);
	return {
		"data-ef-own": own ? "" : void 0,
		"data-ef-bg": bg ? "" : void 0,
		"data-ef-callsign": callsign ? "" : void 0,
		"data-ef-noghost": prefs.ghost ? void 0 : "",
		"data-ef-nodata": prefs.data ? void 0 : "",
		style: Object.keys(style).length ? style : void 0
	};
}
function init_ProfileFile() {
	return (init_ProfileFile = __esmMin((() => {
		init_hooks();
		init_walls();
		init_data$1();
		init_Dossier();
		init_prefs();
		init_jsxRuntime();
	})))();
}

function sideOf(p) {
	const s = p.x + p.y - RIVER;
	if (Math.abs(s) < RIVER_HALF) return 0;
	return s < 0 ? 100 : 200;
}
function laneOf(p) {
	if (p.x < LANE_EDGE || p.y > 12800) return "TOP";
	if (p.y < LANE_EDGE || p.x > 12800) return "BOT";
	if (Math.abs(p.x - p.y) < MID_HALF) return "MID";
	return null;
}
function zoneOf(p) {
	if (p.x < BASE && p.y < BASE || p.x > 11200 && p.y > 11200) return "base";
	if (laneOf(p)) return "lane";
	if (sideOf(p) === 0) return "river";
	return "jungle";
}
function eventsOf(timeline) {
	return (timeline?.frames ?? []).flatMap((f) => f.events ?? []).sort((a, b) => a.timestamp - b.timestamp);
}
function objectivesOf(events, teamOf) {
	const out = [];
	for (const e of events) {
		const by = [e.killerId ?? 0, ...e.assistingParticipantIds ?? []].filter((id) => id > 0);
		if (e.type === "BUILDING_KILL") {
			const kind = e.buildingType === "TOWER_BUILDING" ? "TOWER" : e.buildingType === "INHIBITOR_BUILDING" ? "INHIBITOR" : null;
			if (!kind || e.teamId !== 100 && e.teamId !== 200) continue;
			out.push({
				t: e.timestamp,
				kind,
				team: enemyOf(e.teamId),
				by,
				at: real(e.position) ? e.position : null,
				count: 1
			});
		} else if (e.type === "ELITE_MONSTER_KILL") {
			const base = MONSTER$1[e.monsterType ?? ""];
			if (!base) continue;
			const kind = base === "DRAGON" && e.monsterSubType === "ELDER_DRAGON" ? "ELDER" : base;
			const team = e.killerTeamId === 100 || e.killerTeamId === 200 ? e.killerTeamId : teamOf(e.killerId ?? 0);
			if (team !== 100 && team !== 200) continue;
			const merged = kind === "GRUBS" ? [...out].reverse().find((o) => o.kind === "GRUBS" && o.team === team && e.timestamp - o.t <= 9e4) : void 0;
			if (merged) {
				merged.count++;
				merged.by = [...new Set([...merged.by, ...by])];
				continue;
			}
			out.push({
				t: e.timestamp,
				kind,
				team,
				by,
				at: real(e.position) ? e.position : null,
				count: 1
			});
		}
	}
	return out;
}
function killsOf(events) {
	return events.filter((e) => e.type === "CHAMPION_KILL" && (e.victimId ?? 0) > 0).map((e) => ({
		t: e.timestamp,
		at: real(e.position) ? e.position : null,
		killer: e.killerId ?? 0,
		victim: e.victimId,
		assists: e.assistingParticipantIds ?? []
	}));
}
function fightsOf(kills, objectives, teamOf) {
	const groups = [];
	let cur = [];
	for (const k of kills) {
		const prev = cur[cur.length - 1];
		const pts = cur.map((c) => c.at).filter(real);
		const near = !k.at || !pts.length || dist(k.at, centroid(pts)) <= 4200;
		if (prev && k.t - prev.t <= 2e4 && near) cur.push(k);
		else {
			if (cur.length) groups.push(cur);
			cur = [k];
		}
	}
	if (cur.length) groups.push(cur);
	return groups.filter((g) => g.length >= 3).map((g) => {
		const deaths = {
			100: 0,
			200: 0
		};
		const pids = new Set();
		for (const k of g) {
			const team = teamOf(k.victim);
			if (team) deaths[team] = (deaths[team] ?? 0) + 1;
			for (const id of [
				k.killer,
				k.victim,
				...k.assists
			]) if (id > 0) pids.add(id);
		}
		const start = g[0].t;
		const end = g[g.length - 1].t;
		const pts = g.map((k) => k.at).filter(real);
		const winner = deaths[100] === deaths[200] ? 0 : deaths[100] < deaths[200] ? 100 : 200;
		return {
			start,
			end,
			at: pts.length ? centroid(pts) : {
				x: MAP_SIZE$1 / 2,
				y: MAP_SIZE$1 / 2
			},
			kills: g,
			deaths,
			pids,
			winner,
			converted: objectives.filter((o) => o.t >= start && o.t <= end + 9e4)
		};
	});
}
function positionAt(timeline, pid, t) {
	const frames = timeline?.frames ?? [];
	const at = (i) => {
		const p = frames[i]?.participantFrames?.[String(pid)]?.position;
		return real(p) ? p : null;
	};
	const time = (i) => frames[i]?.timestamp ?? i * 6e4;
	let i = 0;
	while (i + 1 < frames.length && time(i + 1) <= t) i++;
	const a = at(i);
	const b = at(i + 1);
	if (!a) return b;
	if (!b || time(i + 1) === time(i)) return a;
	const f = Math.min(1, Math.max(0, (t - time(i)) / (time(i + 1) - time(i))));
	return {
		x: a.x + (b.x - a.x) * f,
		y: a.y + (b.y - a.y) * f
	};
}
function involvement(o, pid, kills, timeline, fights = []) {
	if (o.by.includes(pid)) return "direct";
	if (fights.some((f) => f.pids.has(pid) && f.converted.includes(o))) return "fight";
	if (!o.at) return null;
	if (kills.some((k) => k.t >= o.t - 6e4 && k.t <= o.t + 1e4 && k.at && dist(k.at, o.at) <= 5e3 && [
		k.killer,
		k.victim,
		...k.assists
	].includes(pid))) return "near";
	const p = positionAt(timeline, pid, o.t);
	if (p && dist(p, o.at) <= 5e3) return "near";
	return (timeline?.frames ?? []).some((f, i) => {
		const t = f.timestamp ?? i * 6e4;
		const at = f.participantFrames?.[String(pid)]?.position;
		return Math.abs(t - o.t) <= 45e3 && real(at) && dist(at, o.at) <= 5e3;
	}) ? "near" : null;
}
function presenceOf(timeline, pid, team, from, to) {
	const out = {
		samples: 0,
		enemyJungle: 0,
		enemySide: 0,
		awayFromBot: 0
	};
	const frames = timeline?.frames ?? [];
	const foe = enemyOf(team);
	for (let i = 1; i < frames.length; i++) {
		const t = frames[i]?.timestamp ?? i * 6e4;
		if (t < from || t > to) continue;
		const p = frames[i]?.participantFrames?.[String(pid)]?.position;
		if (!real(p)) continue;
		const zone = zoneOf(p);
		if (zone === "base" && sideOf(p) === team) continue;
		out.samples++;
		if (sideOf(p) === foe) out.enemySide++;
		if (zone === "jungle" && sideOf(p) === foe) out.enemyJungle++;
		if (laneOf(p) !== "BOT") out.awayFromBot++;
	}
	return out;
}
function macroOf(model, timeline, me) {
	if (!me.pid || !timeline?.frames?.length) return null;
	const events = eventsOf(timeline);
	if (!events.length) return null;
	const teamByPid = new Map(model.players.filter((p) => p.pid).map((p) => [p.pid, p.team]));
	const teamOf = (pid) => teamByPid.get(pid);
	const objectives = objectivesOf(events, teamOf);
	const kills = killsOf(events);
	const fights = fightsOf(kills, objectives, teamOf);
	const pid = me.pid;
	const involved = new Map();
	for (const o of objectives.filter((x) => x.team === me.team)) {
		const how = involvement(o, pid, kills, timeline, fights);
		if (how) involved.set(o, how);
	}
	const duration = model.duration * 1e3;
	const players = model.players.filter((p) => p.pid).map((p) => {
		const mine = objectives.filter((o) => o.team === p.team);
		return {
			pid: p.pid,
			team: p.team,
			involved: mine.filter((o) => involvement(o, p.pid, kills, timeline, fights)).length,
			teamObjectives: mine.length,
			pre15: presenceOf(timeline, p.pid, p.team, MIN, PRE15_MS),
			late: presenceOf(timeline, p.pid, p.team, MIN, duration)
		};
	});
	const path = (timeline.frames ?? []).map((f, i) => ({
		t: f.timestamp ?? i * 6e4,
		at: f.participantFrames?.[String(pid)]?.position
	})).filter((x) => real(x.at));
	const early = kills.filter((k) => k.t <= PRE15_MS);
	const inEnemyJungle = (k) => !!k.at && zoneOf(k.at) === "jungle" && sideOf(k.at) === enemyOf(me.team);
	const outsideBot = (k) => !!k.at && laneOf(k.at) !== "BOT";
	return {
		objectives,
		kills,
		fights,
		me,
		team: me.team,
		involved,
		joined: fights.filter((f) => f.pids.has(pid)),
		players,
		path,
		myKills: kills.filter((k) => k.killer === pid),
		myDeaths: kills.filter((k) => k.victim === pid),
		preKills: {
			kills: early.filter((k) => k.killer === pid && inEnemyJungle(k)).length,
			deaths: early.filter((k) => k.victim === pid && inEnemyJungle(k)).length,
			assists: early.filter((k) => k.assists.includes(pid) && inEnemyJungle(k)).length,
			outsideBot: early.filter((k) => (k.killer === pid || k.assists.includes(pid)) && outsideBot(k)).length
		},
		duration
	};
}
function fightResult(f, team) {
	return f.winner === 0 ? "EVEN" : f.winner === team ? "WON" : "LOST";
}
function convertedBy(f, team) {
	return f.converted.filter((o) => o.team === team);
}
var MIN, PRE15_MS, FIGHT_GAP_MS, FIGHT_RADIUS, MIN_FIGHT_DEATHS, CONVERT_MS, AROUND, AROUND_FRAME_MS, GRUB_MERGE_MS, MAP_SIZE$1, RIVER, RIVER_HALF, LANE_EDGE, MID_HALF, BASE, dist, real, enemyOf, MONSTER$1, centroid, share;
function init_macro() {
	return (init_macro = __esmMin((() => {
		MIN = 6e4;
		PRE15_MS = 15 * MIN;
		FIGHT_GAP_MS = 2e4;
		FIGHT_RADIUS = 4200;
		MIN_FIGHT_DEATHS = 3;
		CONVERT_MS = 9e4;
		AROUND = 5e3;
		AROUND_FRAME_MS = 45e3;
		GRUB_MERGE_MS = 9e4;
		MAP_SIZE$1 = 14900;
		RIVER = 14800;
		RIVER_HALF = 1150;
		LANE_EDGE = 2100;
		MID_HALF = 1250;
		BASE = 3700;
		dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
		real = (p) => !!p && Number.isFinite(p.x) && Number.isFinite(p.y) && (p.x > 0 || p.y > 0);
		enemyOf = (team) => team === 100 ? 200 : 100;
		MONSTER$1 = {
			DRAGON: "DRAGON",
			RIFTHERALD: "HERALD",
			BARON_NASHOR: "BARON",
			HORDE: "GRUBS",
			ATAKHAN: "ATAKHAN"
		};
		centroid = (pts) => ({
			x: pts.reduce((t, p) => t + p.x, 0) / pts.length,
			y: pts.reduce((t, p) => t + p.y, 0) / pts.length
		});
		share = (part, total) => total > 0 ? part / total : void 0;
	})))();
}

function Rank({ r, of }) {
	return r ? u("em", {
		class: "ef-pgr-rank",
		"data-rank": r <= 3 ? String(r) : "n",
		children: [`#${r}`, u("small", { children: `/${of}` })]
	}) : null;
}
function ObjectivesPanel({ macro }) {
	const { objectives, involved, team, duration } = macro;
	const ours = objectives.filter((o) => o.team === team);
	const how = [...involved.values()];
	const direct = how.filter((v) => v === "direct").length;
	const viaFight = how.filter((v) => v === "fight").length;
	const near = how.filter((v) => v === "near").length;
	const ways = [
		direct ? `${direct} on the kill` : "",
		viaFight ? `${viaFight} through the fight that won it` : "",
		near ? `${near} around it (flank, vision, cover)` : ""
	].filter(Boolean).join(", ");
	const part = share(involved.size, ours.length);
	const shares = macro.players.map((p) => share(p.involved, p.teamObjectives));
	const mine = macro.players.find((p) => p.pid === macro.me.pid);
	const myShare = mine ? share(mine.involved, mine.teamObjectives) : void 0;
	const r = isNum(myShare) ? 1 + shares.filter((s) => isNum(s) && s > myShare).length : null;
	const kinds = ORDER.filter((k) => objectives.some((o) => o.kind === k));
	const count = (list) => list.reduce((t, o) => t + weight(o), 0);
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "objectives",
		style: sides(team),
		children: [
			u("h4", { children: ["OBJECTIVE CONTROL ", u("small", { children: "YOUR PART" })] }),
			u("div", {
				class: "ef-pgr-big",
				children: [u("b", { children: [involved.size, u("i", { children: `/${ours.length}` })] }), u("span", { children: [u(Rank, {
					r,
					of: macro.players.length
				}), u("small", { children: isNum(part) ? `${pct$1(part)} OF YOUR TEAM'S` : "NO OBJECTIVES" })] })]
			}),
			u("p", {
				class: "ef-pgr-say",
				children: ours.length ? u(x, { children: [
					"You were part of ",
					u("b", { children: involved.size }),
					" of your team's ",
					u("b", { children: ours.length }),
					" objectives",
					ways ? `: ${ways}` : "",
					"."
				] }) : "Your team took no objectives."
			}),
			u("ul", {
				class: "ef-pgr-objs",
				children: kinds.map((k) => {
					const a = objectives.filter((o) => o.kind === k && o.team === team);
					const b = objectives.filter((o) => o.kind === k && o.team !== team);
					const you = a.filter((o) => involved.has(o));
					return u("li", { children: [
						u("span", { children: KIND_LABEL[k] }),
						u("b", {
							"data-lead": count(a) > count(b) ? "me" : count(b) > count(a) ? "opp" : "even",
							children: `${count(a)} – ${count(b)}`
						}),
						u("small", { children: a.length ? `YOU ${you.length}/${a.length}` : "" })
					] }, k);
				})
			}),
			u("div", {
				class: "ef-pgr-when",
				"aria-label": "Objectives over time",
				children: objectives.map((o, i) => u("i", {
					"data-team": String(o.team),
					"data-me": involved.has(o) ? "" : void 0,
					"data-kind": o.kind,
					style: { left: `${Math.min(100, o.t / Math.max(1, duration) * 100).toFixed(2)}%` },
					title: `${sec(o.t)} ${KIND_SHORT[o.kind]}${o.count > 1 ? ` ×${o.count}` : ""} · ${o.team === team ? involved.has(o) ? "your team, with you" : "your team" : "enemy"}`
				}, i))
			}),
			u("ul", {
				class: "ef-pgr-legend",
				"data-kind": "dots",
				children: [
					u("li", {
						"data-dot": "me",
						children: "WITH YOU"
					}),
					u("li", {
						"data-dot": String(team),
						children: "YOUR TEAM"
					}),
					u("li", {
						"data-dot": String(enemyOf(team)),
						children: "ENEMY"
					})
				]
			})
		]
	});
}
function fightPart(f, pid) {
	if (!f.pids.has(pid)) return "ABSENT";
	const k = f.kills.filter((x) => x.killer === pid).length;
	const a = f.kills.filter((x) => x.assists.includes(pid)).length;
	const d = f.kills.filter((x) => x.victim === pid).length;
	return [
		k ? `${k}K` : "",
		a ? `${a}A` : "",
		d ? "DIED" : ""
	].filter(Boolean).join(" ") || "PRESENT";
}
function conversion(list, f) {
	const by = new Map();
	for (const o of list) by.set(o.kind, (by.get(o.kind) ?? 0) + weight(o));
	const first = list[0];
	return `${[...by.entries()].map(([k, n]) => `${KIND_SHORT[k]}${n > 1 ? ` ×${n}` : ""}`).join(" · ")}${first ? ` +${sec(Math.max(0, first.t - f.end))}` : ""}`;
}
function FightsPanel({ macro }) {
	const { fights, joined, team } = macro;
	const pid = macro.me.pid;
	const won = joined.filter((f) => fightResult(f, team) === "WON");
	const converted = joined.filter((f) => convertedBy(f, team).length);
	const thrown = joined.filter((f) => convertedBy(f, enemyOf(team)).length && fightResult(f, team) === "LOST");
	const rows = fights.slice(-8);
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "fights",
		style: sides(team),
		children: [
			u("h4", { children: ["TEAMFIGHTS ", u("small", { children: "3+ DEATHS · 1:30 TO CONVERT" })] }),
			u("div", {
				class: "ef-pgr-big",
				children: [u("b", { children: [converted.length, u("i", { children: `/${joined.length}` })] }), u("span", { children: [u("small", { children: "CONVERTED INTO OBJECTIVES" }), u("small", { children: `${fights.length} FIGHTS · YOU IN ${joined.length} · WON ${won.length}${thrown.length ? ` · ${thrown.length} GAVE OBJECTIVES` : ""}` })] })]
			}),
			u("p", {
				class: "ef-pgr-say",
				children: joined.length ? u(x, { children: [
					"Your team turned ",
					u("b", { children: converted.length }),
					" of the ",
					u("b", { children: joined.length }),
					" fights you joined into an objective within 1:30 of the last death."
				] }) : fights.length ? "You were not in any of the teamfights." : "No teamfights of 3 or more deaths this game."
			}),
			rows.length ? u("ol", {
				class: "ef-pgr-fights",
				children: rows.map((f) => {
					const result = fightResult(f, team);
					const ours = convertedBy(f, team);
					const theirs = convertedBy(f, enemyOf(team));
					return u("li", {
						"data-result": result.toLowerCase(),
						"data-in": f.pids.has(pid) ? "" : void 0,
						children: [
							u("time", { children: sec(f.start) }),
							u("b", { children: `${f.deaths[enemyOf(team)] ?? 0}–${f.deaths[team] ?? 0}` }),
							u("span", {
								class: "ef-pgr-fight-res",
								children: result
							}),
							u("span", {
								class: "ef-pgr-fight-me",
								children: fightPart(f, pid)
							}),
							u("span", {
								class: "ef-pgr-fight-obj",
								"data-side": ours.length ? "ally" : theirs.length ? "enemy" : void 0,
								children: ours.length ? `→ ${conversion(ours, f)}` : theirs.length ? `ENEMY ${conversion(theirs, f)}` : "—"
							})
						]
					}, f.start);
				})
			}) : null,
			u("p", {
				class: "ef-pgr-note",
				children: "Score is kills for your team – kills for theirs. A fight ends at its last death."
			})
		]
	});
}
function MiniMap({ macro }) {
	const size = 150;
	const lane = (d) => u("path", {
		d,
		class: "ef-pgr-lane"
	});
	return u("svg", {
		class: "ef-pgr-map",
		viewBox: `0 0 ${size} ${size}`,
		role: "img",
		"aria-label": "Your position every minute",
		children: [
			u("rect", {
				x: "0",
				y: "0",
				width: size,
				height: size,
				class: "ef-pgr-ground"
			}),
			u("path", {
				d: `M${size * .04} ${size * .04} L${size * .96} ${size * .96}`,
				class: "ef-pgr-river"
			}),
			lane(`M${size * .07} ${size * .93} L${size * .07} ${size * .07} L${size * .93} ${size * .07}`),
			lane(`M${size * .07} ${size * .93} L${size * .93} ${size * .93} L${size * .93} ${size * .07}`),
			lane(`M${size * .1} ${size * .9} L${size * .9} ${size * .1}`),
			u("rect", {
				x: "0",
				y: size * .75,
				width: size * .25,
				height: size * .25,
				class: "ef-pgr-base",
				"data-team": "100"
			}),
			u("rect", {
				x: size * .75,
				y: "0",
				width: size * .25,
				height: size * .25,
				class: "ef-pgr-base",
				"data-team": "200"
			}),
			macro.path.map((s, i) => {
				const p = project(s.at, size);
				return u("circle", {
					cx: p.x.toFixed(1),
					cy: p.y.toFixed(1),
					r: "2.4",
					class: "ef-pgr-step",
					"data-early": s.t <= 9e5 ? "" : void 0
				}, i);
			}),
			macro.myKills.filter((k) => k.at).map((k, i) => {
				const p = project(k.at, size);
				return u("rect", {
					x: (p.x - 2.6).toFixed(1),
					y: (p.y - 2.6).toFixed(1),
					width: "5.2",
					height: "5.2",
					class: "ef-pgr-kill",
					transform: `rotate(45 ${p.x.toFixed(1)} ${p.y.toFixed(1)})`
				}, `k${i}`);
			}),
			macro.myDeaths.filter((k) => k.at).map((k, i) => {
				const p = project(k.at, size);
				return u("path", {
					d: `M${p.x - 3} ${p.y - 3} L${p.x + 3} ${p.y + 3} M${p.x + 3} ${p.y - 3} L${p.x - 3} ${p.y + 3}`,
					class: "ef-pgr-death"
				}, `d${i}`);
			})
		]
	});
}
function MapPanel({ macro, all }) {
	const me = macro.me;
	const mine = macro.players.find((p) => p.pid === me.pid);
	const allies = macro.players.filter((p) => p.team === macro.team);
	const enemies = macro.players.filter((p) => p.team !== macro.team);
	const ej = (p) => share(p.pre15.enemyJungle, p.pre15.samples);
	const fwd = (p) => share(p.late.enemySide, p.late.samples);
	const myEj = ej(mine);
	const ejRank = isNum(myEj) ? 1 + macro.players.filter((p) => isNum(ej(p)) && ej(p) > myEj).length : null;
	const mean = (list, f) => {
		const vs = list.map(f).filter(isNum);
		return vs.length ? vs.reduce((t, v) => t + v, 0) / vs.length : void 0;
	};
	const deathsForward = macro.myDeaths.filter((k) => k.at && k.at.x + k.at.y > 14900 - 100 === (macro.team === 100)).length;
	const support = me.pos === "UTILITY";
	const roam = share(mine.pre15.awayFromBot, mine.pre15.samples);
	const enemyCs = S(me, "neutralMinionsKilledEnemyJungle");
	const rows = [
		[
			"ENEMY JUNGLE · PRE-15",
			isNum(myEj) ? pct$1(myEj) : "—",
			`${mine.pre15.enemyJungle} OF ${mine.pre15.samples} MIN · TEAM ${pct$1(mean(allies, ej))}`
		],
		[
			"FORWARD · ENEMY HALF",
			isNum(fwd(mine)) ? pct$1(fwd(mine)) : "—",
			`TEAM ${pct$1(mean(allies, fwd))} · ENEMY ${pct$1(mean(enemies, fwd))}`
		],
		[
			"DEATHS IN ENEMY HALF",
			`${deathsForward}/${macro.myDeaths.length}`,
			null
		]
	];
	if (support || me.pos === "MIDDLE") rows.push([
		"ROAMS · PRE-15",
		isNum(roam) ? pct$1(roam) : "—",
		`${mine.pre15.awayFromBot} MIN ${support ? "AWAY FROM BOT" : "OFF LANE"} · ${macro.preKills.outsideBot} TAKEDOWNS`
	]);
	if (me.pos === "JUNGLE" || isNum(enemyCs) && enemyCs > 0) rows.push([
		"ENEMY JUNGLE CS",
		isNum(enemyCs) ? int.format(enemyCs) : "—",
		`TAKEDOWNS THERE PRE-15 ${macro.preKills.kills + macro.preKills.assists} · DEATHS ${macro.preKills.deaths}`
	]);
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "map",
		children: [
			u("h4", { children: ["MAP CONTROL ", u("small", { children: "YOUR POSITION EVERY MINUTE" })] }),
			u("div", {
				class: "ef-pgr-mapbox",
				children: [u(MiniMap, { macro }), u("dl", {
					class: "ef-pgr-list",
					children: rows.map(([k, v, note]) => u("div", { children: [
						u("dt", { children: k }),
						u("dd", { children: [v, k === "ENEMY JUNGLE · PRE-15" ? u(Rank, {
							r: ejRank,
							of: macro.players.length
						}) : null] }),
						note ? u("dd", {
							class: "ef-pgr-sub",
							children: note
						}) : null
					] }, k))
				})]
			}),
			u("ul", {
				class: "ef-pgr-legend",
				"data-kind": "map",
				children: [
					u("li", {
						"data-m": "early",
						children: "PRE-15"
					}),
					u("li", {
						"data-m": "late",
						children: "AFTER 15"
					}),
					u("li", {
						"data-m": "kill",
						children: "KILL"
					}),
					u("li", {
						"data-m": "death",
						children: "DEATH"
					})
				]
			})
		]
	});
}
function SupportPanel({ me, all }) {
	const team = all.filter((p) => p.squad === me.squad);
	const vision = S(me, "visionScore");
	const teamKills = team.reduce((t, p) => t + (S(p, "kills") ?? 0), 0);
	const assistShare = share(S(me, "assists") ?? 0, teamKills);
	const even = 1 / Math.max(1, team.length);
	const bar = (label, v) => isNum(v) ? u("div", {
		class: "ef-pgr-bar",
		children: [
			u("span", { children: label }),
			u("div", {
				class: "ef-pgr-track",
				style: { "--even": `${(even * 100).toFixed(2)}%` },
				children: u("i", {
					"data-t": "share",
					style: { width: `${Math.min(100, v * 100).toFixed(2)}%` }
				})
			}),
			u("b", { children: pct$1(v, 0) })
		]
	}, label) : null;
	const allyHeal = S(me, "totalHealsOnTeammates") ?? 0;
	const allyShield = S(me, "totalDamageShieldedOnTeammates") ?? 0;
	const mini = [
		[
			"WARDS PLACED",
			S(me, "wardsPlaced"),
			(v) => int.format(v)
		],
		[
			"WARDS CLEARED",
			S(me, "wardsKilled"),
			(v) => int.format(v)
		],
		[
			"CONTROL WARDS",
			S(me, "visionWardsBoughtInGame"),
			(v) => int.format(v)
		],
		[
			"CC TIME",
			S(me, "timeCCingOthers"),
			(v) => `${int.format(v)}s`
		],
		[
			"ALLY HEAL",
			allyHeal > 0 ? allyHeal : void 0,
			big
		],
		[
			"ALLY SHIELD",
			allyShield > 0 ? allyShield : void 0,
			big
		],
		[
			"MITIGATED",
			S(me, "damageSelfMitigated"),
			big
		]
	].filter(([, v]) => isNum(v));
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "support",
		children: [
			u("h4", { children: ["SUPPORT ", u("small", { children: "VISION · UTILITY · PRESENCE" })] }),
			u("div", {
				class: "ef-pgr-big",
				children: [u("b", { children: isNum(me.m.vspm) ? dec(me.m.vspm, 2) : "—" }), u("span", { children: [u(Rank, {
					r: rank(all, (p) => p.m.vspm, me),
					of: all.length
				}), u("small", { children: `VISION / MIN · LOBBY AVG ${dec(avg(all, (p) => p.m.vspm), 2)}` })] })]
			}),
			u("p", {
				class: "ef-pgr-say",
				children: isNum(vision) && isNum(me.m.visionShare) ? u(x, { children: [
					"Vision score ",
					u("b", { children: int.format(vision) }),
					": ",
					u("b", { children: pct$1(me.m.visionShare) }),
					" of your team's, with a hand in ",
					u("b", { children: pct$1(me.m.kp ?? 0) }),
					" of its kills."
				] }) : null
			}),
			u("div", {
				class: "ef-pgr-bars",
				"data-kind": "share",
				children: [
					bar("VISION SHARE", me.m.visionShare),
					bar("KILL PART.", me.m.kp),
					bar("ASSIST SHARE", assistShare),
					bar("DEATH SHARE", me.m.deathShare)
				]
			}),
			u("p", {
				class: "ef-pgr-note",
				children: `Share of your team's total · tick = even split (${pct$1(even)}).`
			}),
			u("dl", {
				class: "ef-pgr-mini",
				children: mini.slice(0, 6).map(([k, v, f]) => u("div", { children: [u("dt", { children: k }), u("dd", { children: f(v) })] }, k))
			})
		]
	});
}
var KIND_LABEL, KIND_SHORT, ORDER, sides, sec, weight, project;
function init_macroPanels() {
	return (init_macroPanels = __esmMin((() => {
		init_format();
		init_model();
		init_macro();
		init_jsxRuntime();
		KIND_LABEL = {
			DRAGON: "DRAGONS",
			ELDER: "ELDER",
			GRUBS: "VOIDGRUBS",
			HERALD: "HERALD",
			BARON: "BARON",
			ATAKHAN: "ATAKHAN",
			TOWER: "TOWERS",
			INHIBITOR: "INHIBITORS"
		};
		KIND_SHORT = {
			DRAGON: "DRAGON",
			ELDER: "ELDER",
			GRUBS: "GRUBS",
			HERALD: "HERALD",
			BARON: "BARON",
			ATAKHAN: "ATAKHAN",
			TOWER: "TOWER",
			INHIBITOR: "INHIB"
		};
		ORDER = [
			"DRAGON",
			"ELDER",
			"GRUBS",
			"HERALD",
			"BARON",
			"ATAKHAN",
			"TOWER",
			"INHIBITOR"
		];
		sides = (team) => ({
			"--ef-ally": `var(--ef-pg-${team === 100 ? "blue" : "red"})`,
			"--ef-foe": `var(--ef-pg-${team === 100 ? "red" : "blue"})`
		});
		sec = (ms) => clock(Math.max(0, Math.round(ms / 1e3)));
		weight = (o) => o.kind === "GRUBS" ? o.count : 1;
		project = (p, size) => ({
			x: p.x / MAP_SIZE$1 * size,
			y: size - p.y / MAP_SIZE$1 * size
		});
	})))();
}

function Place({ all, me, f, low }) {
	const r = rank(all, f, me, low);
	return r ? u("em", {
		class: "ef-pgr-rank",
		"data-rank": r <= 3 ? String(r) : "n",
		children: [`#${r}`, u("small", { children: `/${all.length}` })]
	}) : null;
}
function Mini({ rows }) {
	return u("dl", {
		class: "ef-pgr-mini",
		children: rows.map(([k, v, f]) => u("div", { children: [u("dt", { children: k }), u("dd", { children: f(v) })] }, k))
	});
}
function ConvPanel({ me, all }) {
	const dealt = S(me, "totalDamageDealtToChampions");
	const taken = S(me, "totalDamageTaken");
	if (!isNum(dealt) || !isNum(taken)) return null;
	const mit = S(me, "damageSelfMitigated");
	const parts = (keys, total) => {
		const vals = keys.map((k) => S(me, k));
		if (vals.some((v) => !isNum(v)) || !total) return [["all", total]];
		return [
			["phys", vals[0]],
			["magic", vals[1]],
			["true", vals[2]]
		];
	};
	const dealtParts = parts([
		"physicalDamageDealtToChampions",
		"magicDamageDealtToChampions",
		"trueDamageDealtToChampions"
	], dealt);
	const takenParts = parts([
		"physicalDamageTaken",
		"magicalDamageTaken",
		"trueDamageTaken"
	], taken);
	const scale = Math.max(1, dealt, taken + (mit ?? 0));
	const seg = ([t, v], total) => v && v > 0 ? u("i", {
		"data-t": t,
		style: { width: `${(v / scale * 100).toFixed(2)}%` },
		title: t === "all" ? "" : `${t.toUpperCase()} ${int.format(v)} · ${pct$1(v / Math.max(1, total))}`
	}, t) : null;
	const conv = me.m.conv;
	const lobby = avg(all, (p) => p.m.conv);
	const mix = (list, total) => list.length > 1 ? u("small", {
		class: "ef-pgr-mix",
		children: list.filter(([, v]) => (v ?? 0) > 0).map(([t, v]) => u("span", {
			"data-t": t,
			children: pct$1(v / Math.max(1, total))
		}, t))
	}) : null;
	const mitigated = isNum(mit) && mit > 0;
	const heal = S(me, "totalHeal");
	const ally = S(me, "totalHealsOnTeammates");
	const healRows = isNum(heal) && isNum(ally) ? [[
		"SELF HEAL",
		Math.max(0, heal - ally),
		big
	], ...ally > 0 ? [[
		"ALLY HEAL",
		ally,
		big
	]] : []] : [[
		"ALL HEAL",
		heal,
		big
	]];
	const extra = withValue([
		[
			"DMG / LIFE",
			me.m.perLife,
			big
		],
		...healRows,
		[
			"TIME DEAD",
			S(me, "totalTimeSpentDead"),
			clock
		],
		[
			"DMG / MIN",
			me.m.dpm,
			(v) => int.format(Math.round(v))
		]
	]).slice(0, 3);
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "conv",
		children: [
			u("h4", { children: ["DAMAGE CONVERSION ", u("small", { children: "DEALT ÷ TAKEN" })] }),
			u("div", {
				class: "ef-pgr-big",
				children: [u("b", { children: [dec(conv, 2), u("i", { children: "×" })] }), u("span", { children: [u(Place, {
					all,
					me,
					f: (p) => p.m.conv
				}), u("small", { children: `LOBBY AVG ${dec(lobby, 2)}×` })] })]
			}),
			u("p", {
				class: "ef-pgr-say",
				children: isNum(conv) ? conv >= 1 ? u(x, { children: [
					"You dealt ",
					u("b", { children: dec(conv, 2) }),
					" damage to champions for every 1 you took."
				] }) : u(x, { children: [
					"You took ",
					u("b", { children: dec(1 / conv, 2) }),
					" damage for every 1 you dealt to champions."
				] }) : null
			}),
			u("div", {
				class: "ef-pgr-bars",
				children: [u("div", {
					class: "ef-pgr-bar",
					children: [
						u("span", { children: "DEALT" }),
						u("div", {
							class: "ef-pgr-track",
							children: dealtParts.map((x) => seg(x, dealt))
						}),
						u("b", { children: big(dealt) }),
						mix(dealtParts, dealt)
					]
				}), u("div", {
					class: "ef-pgr-bar",
					children: [
						u("span", { children: "TAKEN" }),
						u("div", {
							class: "ef-pgr-track",
							children: [takenParts.map((x) => seg(x, taken)), mitigated ? u("i", {
								"data-t": "mitig",
								style: { width: `${(mit / scale * 100).toFixed(2)}%` },
								title: `SELF-MITIGATED ${int.format(mit)}`
							}) : null]
						}),
						u("b", { children: big(taken) }),
						mix(takenParts, taken)
					]
				})]
			}),
			u("ul", {
				class: "ef-pgr-legend",
				children: [dealtParts.length > 1 || takenParts.length > 1 ? u(x, { children: [
					u("li", {
						"data-t": "phys",
						children: "PHYSICAL"
					}),
					u("li", {
						"data-t": "magic",
						children: "MAGIC"
					}),
					u("li", {
						"data-t": "true",
						children: "TRUE"
					})
				] }) : null, mitigated ? u("li", {
					"data-t": "mitig",
					children: ["MITIGATED ", u("b", { children: big(mit) })]
				}) : null]
			}),
			u(Mini, { rows: extra })
		]
	});
}
function GoldPanel({ me, all, timeline }) {
	const dpg = me.m.dpg;
	if (!isNum(dpg)) return null;
	const ds = me.m.dmgShare;
	const gs = me.m.goldShare;
	const ks = me.m.killShare;
	const gap = isNum(ds) && isNum(gs) ? (ds - gs) * 100 : void 0;
	const even = 1 / (all.filter((p) => p.squad === me.squad).length || 5);
	const share = (label, v) => isNum(v) ? u("div", {
		class: "ef-pgr-bar",
		children: [
			u("span", { children: label }),
			u("div", {
				class: "ef-pgr-track",
				style: { "--even": `${(even * 100).toFixed(2)}%` },
				children: u("i", {
					"data-t": "share",
					style: { width: `${Math.min(100, v * 100).toFixed(2)}%` }
				})
			}),
			u("b", { children: pct$1(v, 1) })
		]
	}, label) : null;
	const extra = withValue([
		[
			"GOLD / MIN",
			me.m.gpm,
			(v) => int.format(Math.round(v))
		],
		[
			"CS / MIN",
			me.m.cspm,
			(v) => dec(v, 1)
		],
		[
			"CS @10",
			(timeline?.frames?.length ?? 0) > 10 ? csAt(timeline, me, 10) : void 0,
			(v) => int.format(v)
		]
	]);
	const sign = !isNum(gap) ? "" : Math.abs(gap) < 2 ? "even" : gap > 0 ? "up" : "down";
	const gapText = isNum(gap) ? Math.abs(gap) < .05 ? "±0.0" : `${gap > 0 ? "+" : "−"}${dec(Math.abs(gap), 1)}` : "";
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "gold",
		children: [
			u("h4", { children: ["GOLD CONVERSION ", u("small", { children: "DAMAGE PER GOLD" })] }),
			u("div", {
				class: "ef-pgr-big",
				children: [
					u("b", { children: dec(dpg, 2) }),
					u("span", { children: [u(Place, {
						all,
						me,
						f: (p) => p.m.dpg
					}), u("small", { children: `LOBBY AVG ${dec(avg(all, (p) => p.m.dpg), 2)}` })] }),
					gapText ? u("em", {
						class: "ef-pgr-gap",
						"data-sign": sign,
						title: "Damage share minus gold share",
						children: [gapText, u("small", { children: "PTS" })]
					}) : null
				]
			}),
			u("p", {
				class: "ef-pgr-say",
				children: isNum(gap) ? Math.abs(gap) < 2 ? "Your share of team damage matched your share of team gold." : u(x, { children: [
					"Your share of team damage ran ",
					u("b", { children: `${dec(Math.abs(gap), 1)} pts ${gap > 0 ? "above" : "below"}` }),
					" your share of team gold."
				] }) : null
			}),
			u("div", {
				class: "ef-pgr-bars",
				"data-kind": "share",
				children: [
					share("GOLD SHARE", gs),
					share("DMG SHARE", ds),
					share("KILL SHARE", ks)
				]
			}),
			u("p", {
				class: "ef-pgr-note",
				children: `Share of your team's total · tick = even split (${pct$1(even)}).`
			}),
			u(Mini, { rows: extra })
		]
	});
}
function Face({ p, side }) {
	return u("figure", {
		"data-side": side,
		children: [u("img", {
			src: champIcon(p.champ),
			alt: ""
		}), u("figcaption", { children: [u("b", { children: p.champName || p.name }), u("small", { children: p.name })] })]
	});
}
function DuelPanel({ me, opp, timeline }) {
	const support = me.pos === "UTILITY";
	const rows = (support ? SUPPORT_DUEL_ROWS : DUEL_ROWS).map(([label, f, fmt]) => {
		const a = f(me);
		const b = f(opp);
		if (!isNum(a) || !isNum(b) || a + b <= 0) return null;
		const share = a / (a + b);
		return u("li", {
			"data-lead": a > b ? "me" : b > a ? "opp" : "even",
			children: [
				u("b", { children: fmt(a) }),
				u("span", {
					class: "ef-pgr-tug",
					style: { "--a": `${(share * 100).toFixed(2)}%` },
					children: u("i", {})
				}),
				u("b", { children: fmt(b) }),
				u("small", { children: label })
			]
		}, label);
	});
	const frames = timeline?.frames ?? [];
	const minute = frames.length > 15 ? 15 : frames.length > 10 ? 10 : 0;
	let at = null;
	if (minute && me.pid && opp.pid) {
		const frame = (p) => frames[minute].participantFrames?.[String(p.pid)];
		const a = frame(me);
		const b = frame(opp);
		if (a && b) {
			const chip = (label, v) => u("span", {
				"data-sign": v > 0 ? "up" : v < 0 ? "down" : "even",
				children: [u("small", { children: label }), signed$1(v)]
			});
			at = u("p", {
				class: "ef-pgr-at",
				children: [
					u("b", { children: `@${minute}:00` }),
					chip("GOLD", (a.totalGold ?? 0) - (b.totalGold ?? 0)),
					support ? null : chip("CS", (a.minionsKilled ?? 0) + (a.jungleMinionsKilled ?? 0) - ((b.minionsKilled ?? 0) + (b.jungleMinionsKilled ?? 0))),
					chip("XP", (a.xp ?? 0) - (b.xp ?? 0))
				]
			});
		}
	}
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "duel",
		style: { "--ef-opp": `var(--ef-pg-${opp.team === 100 ? "blue" : "red"})` },
		children: [
			u("h4", { children: ["LANE DUEL ", u("small", { children: `${(me.pos && POS_LABEL[me.pos]) ?? ""} · YOU ◆ VS ${(opp.champName || "OPPONENT").toUpperCase()}` })] }),
			u("div", {
				class: "ef-pgr-vs",
				children: [
					u(Face, {
						p: me,
						side: "me"
					}),
					u("em", { children: "VS" }),
					u(Face, {
						p: opp,
						side: "opp"
					})
				]
			}),
			u("ul", {
				class: "ef-pgr-duel",
				children: rows
			}),
			at
		]
	});
}
function ImpactPanel({ me, all, why }) {
	const rows = withValue([
		[
			"KILL PARTICIPATION",
			me.m.kp,
			(v) => pct$1(v),
			(p) => p.m.kp
		],
		[
			"SHARE OF TEAM DEATHS",
			me.m.deathShare,
			(v) => pct$1(v),
			null
		],
		[
			"OBJECTIVE DAMAGE",
			me.m.obj,
			big,
			(p) => p.m.obj
		],
		[
			"SELF-MITIGATED",
			S(me, "damageSelfMitigated"),
			big,
			(p) => S(p, "damageSelfMitigated")
		],
		[
			"CC SCORE",
			me.m.cc,
			(v) => int.format(v),
			(p) => p.m.cc
		],
		[
			"TIME DEAD",
			S(me, "totalTimeSpentDead"),
			clock,
			null
		]
	]);
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "impact",
		children: [u("h4", { children: ["IMPACT ", u("small", { children: why })] }), u("dl", {
			class: "ef-pgr-list",
			children: rows.map(([k, v, f, by]) => u("div", { children: [u("dt", { children: k }), u("dd", { children: [f(v), by ? u(Place, {
				all,
				me,
				f: by
			}) : null] })] }, k))
		})]
	});
}
function SpreadPanel({ me, opp, all }) {
	const order = [...all].sort((a, b) => Number(a === me) - Number(b === me) || Number(a === opp) - Number(b === opp));
	const champTaken = all.every((p) => isNum(p.m.tpmChamps));
	const rows = (me.pos === "UTILITY" ? SUPPORT_SPREAD_ROWS : SPREAD_ROWS).map(([label, rowMetric, fmt, lowFor]) => {
		const champs = rowMetric === TAKEN && champTaken;
		const f = champs ? CHAMP_TAKEN : rowMetric;
		const vals = all.map(f);
		if (!vals.some((v) => isNum(v) && v > 0)) return null;
		const max = Math.max(...vals.filter(isNum));
		const mine = f(me);
		const low = !!lowFor?.(me.pos);
		return u("li", {
			"data-low": low ? "" : void 0,
			"data-champs": champs ? "" : void 0,
			children: [
				u("span", { children: [
					label,
					champs ? u("small", { children: "FROM CHAMPS" }) : null,
					low ? u("small", { children: "LESS = BETTER" }) : null
				] }),
				u("div", {
					class: "ef-pgr-strip",
					children: order.map((p, i) => {
						const v = f(p);
						if (!isNum(v)) return null;
						const side = p.sub > 0 ? p.squad === me.squad ? 100 : 200 : p.team;
						return u("i", {
							"data-team": String(side),
							"data-me": p === me ? "" : void 0,
							"data-opp": p !== me && p === opp ? "" : void 0,
							style: { left: `${((low ? 1 - v / max : v / max) * 100).toFixed(2)}%` },
							title: `${who$1(p)}: ${fmt(v)}`
						}, i);
					})
				}),
				u("b", { children: isNum(mine) ? fmt(mine) : "—" }),
				u(Place, {
					all,
					me,
					f,
					low
				})
			]
		}, label);
	});
	const arena = me.sub > 0;
	const allyDot = arena ? 100 : me.team;
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "spread",
		children: [
			u("h4", { children: ["LOBBY SPREAD ", u("small", { children: "EVERY PLAYER ON ONE SCALE · RIGHT = BETTER" })] }),
			u("ul", {
				class: "ef-pgr-spread",
				children: rows
			}),
			u("ul", {
				class: "ef-pgr-legend",
				"data-kind": "dots",
				children: [
					u("li", {
						"data-dot": "me",
						children: "YOU"
					}),
					opp ? u("li", {
						"data-dot": "opp",
						children: (opp.champName || "LANE OPPONENT").toUpperCase()
					}) : null,
					u("li", {
						"data-dot": String(allyDot),
						children: arena ? "DUO" : "ALLIES"
					}),
					u("li", {
						"data-dot": String(allyDot === 100 ? 200 : 100),
						children: arena ? "OTHERS" : "ENEMIES"
					})
				]
			})
		]
	});
}
function ShareBlock({ me, squad }) {
	return u(x, { children: SHARE_ROWS.map(([label, f]) => {
		const total = squad.reduce((t, p) => t + (f(p) ?? 0), 0);
		if (!total) return null;
		return u("li", { children: [u("span", { children: label }), u("div", {
			class: "ef-pgr-stack",
			children: squad.map((p, i) => {
				const share = (f(p) ?? 0) / total;
				if (share <= 0) return null;
				return u("i", {
					"data-n": String(i % 2),
					"data-me": p === me ? "" : void 0,
					style: { flexGrow: share.toFixed(4) },
					title: `${who$1(p)}: ${pct$1(share, 1)}`,
					children: [share >= .07 ? u("img", {
						src: champIcon(p.champ),
						alt: ""
					}) : null, share >= .15 ? u("b", { children: pct$1(share) }) : null]
				}, i);
			})
		})] }, label);
	}) });
}
function SharePanel({ me, all }) {
	const [view, setView] = d("ally");
	const teams = [me.team, ...new Set(all.map((p) => p.team).filter((t) => t !== me.team))].slice(0, 2);
	if (teams.length < 2) return null;
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "share",
		"data-view": view,
		children: [
			u("h4", { children: [
				"SQUAD SHARE ",
				u("small", { children: "WHO CARRIED" }),
				u("span", {
					class: "ef-pgr-seg",
					role: "group",
					"aria-label": "Team",
					children: [u("button", {
						type: "button",
						"data-v": "ally",
						"aria-pressed": view === "ally",
						onClick: () => setView("ally"),
						children: "Allies"
					}), u("button", {
						type: "button",
						"data-v": "enemy",
						"aria-pressed": view === "enemy",
						onClick: () => setView("enemy"),
						children: "Enemies"
					})]
				})
			] }),
			u("ul", {
				class: "ef-pgr-shares",
				"data-team": "ally",
				"data-side": String(teams[0]),
				hidden: view !== "ally",
				children: u(ShareBlock, {
					me,
					squad: all.filter((p) => p.team === teams[0])
				})
			}),
			u("ul", {
				class: "ef-pgr-shares",
				"data-team": "enemy",
				"data-side": String(teams[1]),
				hidden: view !== "enemy",
				children: u(ShareBlock, {
					me,
					squad: all.filter((p) => p.team === teams[1])
				})
			}),
			u("p", {
				class: "ef-pgr-note",
				children: `Each bar is 100% of the team, in scoreboard order${me.team === teams[0] ? " · gold = you" : ""}. Hover a segment for the exact share.`
			})
		]
	});
}
function tagsOf(me) {
	const out = [];
	const multi = S(me, "largestMultiKill") ?? 0;
	if (S(me, "firstBloodKill")) out.push(["gold", "FIRST BLOOD"]);
	if (multi >= 2) {
		const count = S(me, MULTI_KEY[Math.min(5, multi)]) ?? 0;
		out.push([multi >= 4 ? "gold" : "accent", `${MULTI[Math.min(5, multi)]}${count > 1 ? ` ×${count}` : ""}`]);
	}
	if ((S(me, "largestKillingSpree") ?? 0) >= 3) out.push(["accent", `SPREE ${S(me, "largestKillingSpree")}`]);
	if (S(me, "deaths") === 0) out.push(["gold", "DEATHLESS"]);
	if ((S(me, "turretKills") ?? 0) > 0) out.push(["plain", `TURRETS ${S(me, "turretKills")}`]);
	if ((S(me, "longestTimeSpentLiving") ?? 0) > 0) out.push(["plain", `LONGEST LIFE ${clock(S(me, "longestTimeSpentLiving"))}`]);
	if ((S(me, "visionWardsBoughtInGame") ?? 0) > 0) out.push(["plain", `CONTROL WARDS ${S(me, "visionWardsBoughtInGame")}`]);
	return out;
}
var who$1, withValue, DUEL_ROWS, SUPPORT_DUEL_ROWS, TAKEN, CHAMP_TAKEN, SPREAD_ROWS, SUPPORT_SPREAD_ROWS, SHARE_ROWS, MULTI, MULTI_KEY;
function init_panels() {
	return (init_panels = __esmMin((() => {
		init_hooks();
		init_format();
		init_model();
		init_jsxRuntime();
		who$1 = (p) => `${p.name || "Player"} · ${p.champName || `#${p.champ}`}`;
		withValue = (rows) => rows.filter((r) => isNum(r[1]));
		DUEL_ROWS = [
			[
				"DAMAGE",
				(p) => S(p, "totalDamageDealtToChampions"),
				big
			],
			[
				"DMG TAKEN",
				(p) => S(p, "totalDamageTaken"),
				big
			],
			[
				"GOLD",
				(p) => S(p, "goldEarned"),
				big
			],
			[
				"CS",
				(p) => p.m.cs,
				(v) => int.format(v)
			],
			[
				"VISION",
				(p) => S(p, "visionScore"),
				(v) => int.format(v)
			],
			[
				"KDA",
				(p) => p.m.kda,
				(v) => dec(v, 2)
			]
		];
		SUPPORT_DUEL_ROWS = [
			[
				"VISION",
				(p) => S(p, "visionScore"),
				(v) => int.format(v)
			],
			[
				"WARDS PLACED",
				(p) => S(p, "wardsPlaced"),
				(v) => int.format(v)
			],
			[
				"WARDS CLEARED",
				(p) => S(p, "wardsKilled"),
				(v) => int.format(v)
			],
			[
				"KILL PART.",
				(p) => p.m.kp,
				(v) => pct$1(v)
			],
			[
				"CC TIME",
				(p) => S(p, "timeCCingOthers"),
				(v) => `${int.format(v)}s`
			],
			[
				"ASSISTS",
				(p) => S(p, "assists"),
				(v) => int.format(v)
			]
		];
		TAKEN = (p) => p.m.tpm;
		CHAMP_TAKEN = (p) => p.m.tpmChamps;
		SPREAD_ROWS = [
			[
				"DMG / MIN",
				(p) => p.m.dpm,
				(v) => int.format(Math.round(v))
			],
			[
				"TAKEN / MIN",
				TAKEN,
				(v) => int.format(Math.round(v)),
				lessIsBetterTaken
			],
			[
				"GOLD / MIN",
				(p) => p.m.gpm,
				(v) => int.format(Math.round(v))
			],
			[
				"CS / MIN",
				(p) => p.m.cspm,
				(v) => dec(v, 1)
			],
			[
				"KILL PART.",
				(p) => p.m.kp,
				(v) => pct$1(v)
			],
			[
				"VISION / MIN",
				(p) => p.m.vspm,
				(v) => dec(v, 2)
			],
			[
				"DMG / GOLD",
				(p) => p.m.dpg,
				(v) => dec(v, 2)
			],
			[
				"CC SCORE",
				(p) => p.m.cc,
				(v) => int.format(v)
			],
			[
				"OBJ. DAMAGE",
				(p) => p.m.obj,
				big
			]
		];
		SUPPORT_SPREAD_ROWS = [
			[
				"VISION / MIN",
				(p) => p.m.vspm,
				(v) => dec(v, 2)
			],
			[
				"KILL PART.",
				(p) => p.m.kp,
				(v) => pct$1(v)
			],
			[
				"WARDS / MIN",
				(p) => p.m.wpm,
				(v) => dec(v, 2)
			],
			[
				"CC SCORE",
				(p) => p.m.cc,
				(v) => int.format(v)
			],
			[
				"TAKEN / MIN",
				TAKEN,
				(v) => int.format(Math.round(v))
			],
			[
				"DMG / MIN",
				(p) => p.m.dpm,
				(v) => int.format(Math.round(v))
			],
			[
				"GOLD / MIN",
				(p) => p.m.gpm,
				(v) => int.format(Math.round(v))
			],
			[
				"OBJ. DAMAGE",
				(p) => p.m.obj,
				big
			]
		];
		SHARE_ROWS = [
			["DAMAGE", (p) => S(p, "totalDamageDealtToChampions")],
			["GOLD", (p) => S(p, "goldEarned")],
			["KILLS", (p) => S(p, "kills")],
			["DMG TAKEN", (p) => S(p, "totalDamageTaken")],
			["DEATHS", (p) => S(p, "deaths")],
			["VISION", (p) => S(p, "visionScore")]
		];
		MULTI = {
			2: "DOUBLE KILL",
			3: "TRIPLE KILL",
			4: "QUADRA KILL",
			5: "PENTAKILL"
		};
		MULTI_KEY = [
			"",
			"",
			"doubleKills",
			"tripleKills",
			"quadraKills",
			"pentaKills"
		];
	})))();
}

function buildReport(model, timeline, localPuuid) {
	const all = model.players;
	const me = all.find((p) => p.puuid && p.puuid === localPuuid);
	if (!me || all.length < 2) return {
		kind: "empty",
		message: "NO FIELD REPORT FOR THIS GAME"
	};
	if (model.duration < REMAKE_SECONDS) return {
		kind: "empty",
		message: "REMAKE · NO FIELD REPORT"
	};
	derive(model);
	const twoTeams = all.every((p) => !(p.sub > 0)) && new Set(all.map((p) => p.team)).size === 2 && all.every((p) => p.team === 100 || p.team === 200);
	const rift = model.map === 11 || model.map == null && /^(CLASSIC|SWIFTPLAY)$/.test(model.mode);
	const laned = twoTeams && rift && /^(CLASSIC|SWIFTPLAY)$/.test(model.mode || "CLASSIC");
	let opp = null;
	if (laned) {
		assignPositions(model, timeline);
		const foes = me.pos ? all.filter((p) => p.team !== me.team && p.pos === me.pos) : [];
		opp = foes.length === 1 ? foes[0] : null;
	}
	const macro = laned ? macroOf(model, timeline, me) : null;
	return {
		kind: "ready",
		report: {
			model,
			timeline,
			me,
			opp,
			twoTeams,
			why: laned ? "NO LANE OPPONENT FOUND" : "TEAM CONTRIBUTION",
			macro
		}
	};
}
async function loadReport(onState, alive, retryMs = RETRY_MS) {
	const eog = await getJson("/lol-end-of-game/v1/eog-stats-block");
	const gameId = eog?.gameId || (await getJson("/lol-gameflow/v1/session"))?.gameData?.gameId;
	const localPuuid = eog?.localPlayer?.puuid || (await getJson("/lol-summoner/v1/current-summoner"))?.puuid;
	const base = fromEog(eog);
	let shown = false;
	if (base && alive()) {
		onState(buildReport(base, null, localPuuid));
		shown = true;
	}
	if (!gameId) {
		if (!shown && alive()) onState({
			kind: "empty",
			message: "NO SIGNAL"
		});
		return;
	}
	for (let i = 0; i <= 8 && alive(); i++) {
		const [game, timeline] = await Promise.all([getJson(`/lol-match-history/v1/games/${gameId}`), getJson(`/lol-match-history/v1/game-timelines/${gameId}`)]);
		const model = merge(fromGame(game), fromEog(eog));
		if (model?.source === "game") {
			if (alive()) onState(buildReport(model, timeline?.frames?.length ? timeline : null, localPuuid));
			return;
		}
		if (i < 8) await wait(retryMs);
	}
	if (!shown && alive()) onState({
		kind: "empty",
		message: "NO SIGNAL"
	});
}
function RunesReport({ me }) {
	const info = useRuneInfo();
	if (!info) return null;
	const yields = runeYields(me.st, info);
	if (!yields.length) return null;
	const totals = kindTotals([{
		yields,
		st: me.st
	}]);
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "runes",
		children: [u("h4", { children: ["RUNES ", u("small", { children: "WHAT THEY ADDED THIS GAME" })] }), u("div", {
			class: "ef-ry-report",
			children: [totals.length ? u(YieldList, { totals }) : u("p", {
				class: "ef-pgr-note",
				children: "These runes do not track damage, healing, shields or gold."
			}), u(RuneCards, { yields })]
		})]
	});
}
function ReportBody({ report }) {
	const { model, timeline, me, opp, twoTeams, why, macro } = report;
	const all = model.players;
	const support = me.pos === "UTILITY";
	const duel = opp ? u(DuelPanel, {
		me,
		opp,
		timeline
	}) : u(ImpactPanel, {
		me,
		all,
		why
	});
	const share = twoTeams ? u(SharePanel, {
		me,
		all
	}) : null;
	return u(x, { children: [u("header", {
		class: "ef-pgr-head",
		children: [
			u("h3", { children: ["FIELD REPORT ", u("small", { children: "COMBAT ANALYSIS" })] }),
			u("ul", {
				class: "ef-pgr-tags",
				children: tagsOf(me).map(([tone, text]) => u("li", {
					"data-tone": tone,
					children: text
				}, text))
			}),
			u("p", {
				class: "ef-pgr-src",
				children: `${model.source === "game" ? "MATCH DATA" : "END-OF-GAME DATA · PARTIAL"}${model.replay ? " + REPLAY" : ""} · ${all.length} PLAYERS · ${clock(model.duration)}`
			})
		]
	}), u("div", {
		class: "ef-pgr-grid",
		"data-role": support ? "support" : void 0,
		"data-macro": macro ? "" : void 0,
		children: [
			support ? u(SupportPanel, {
				me,
				all
			}) : u(ConvPanel, {
				me,
				all
			}),
			support ? null : u(GoldPanel, {
				me,
				all,
				timeline
			}),
			duel,
			macro ? u(ObjectivesPanel, { macro }) : null,
			macro ? u(FightsPanel, { macro }) : null,
			macro ? u(MapPanel, {
				macro,
				all
			}) : null,
			macro && !support ? share : null,
			u(RunesReport, { me }),
			u(SpreadPanel, {
				me,
				opp,
				all
			}),
			macro && !support ? null : share
		]
	})] });
}
function historyReport(game, timeline, puuid, rofl = null) {
	const base = fromGame(game);
	const extra = rofl ? fromRofl(rofl) : null;
	const model = base && extra ? {
		...merge(base, extra),
		replay: true
	} : base;
	return model ? buildReport(model, timeline?.frames?.length ? timeline : null, puuid) : {
		kind: "empty",
		message: "NO FIELD REPORT FOR THIS GAME"
	};
}
function HistoryReport({ game, gameId, puuid }) {
	const [loaded, setLoaded] = d(void 0);
	A(() => {
		let live = true;
		setLoaded(void 0);
		const platform = game?.platformId ?? "";
		Promise.all([getJson(`/lol-match-history/v1/game-timelines/${gameId}`), readRoflGame(platform, gameId)]).then(([timeline, rofl]) => live && setLoaded({
			timeline,
			rofl
		}));
		return () => void (live = false);
	}, [gameId]);
	const state = loaded === void 0 ? { kind: "loading" } : historyReport(game, loaded.timeline, puuid, loaded.rofl);
	return u("section", {
		class: "ef-pg-report ef-md-report",
		"data-state": state.kind,
		"data-source": state.kind === "ready" ? state.report.model.source : void 0,
		"aria-label": "Field report",
		children: state.kind === "loading" ? u(Scan, { label: "COMPILING FIELD REPORT" }) : state.kind === "empty" ? u("p", {
			class: "ef-pgr-empty",
			children: state.message
		}) : u(ReportBody, { report: state.report })
	});
}
function FieldReport() {
	const [state, setState] = d({ kind: "loading" });
	const [source, setSource] = d(void 0);
	A(() => {
		let live = true;
		const show = (s) => {
			setState(s);
			if (s.kind === "ready") setSource(s.report.model.source);
		};
		loadReport(show, () => live).catch((err) => {
			console.warn("[endfield] post-game report", err);
			if (live) setState({
				kind: "empty",
				message: "NO SIGNAL"
			});
		});
		return () => void (live = false);
	}, []);
	return u("section", {
		class: "ef-pg-report",
		"data-state": state.kind,
		"data-source": source,
		"aria-label": "Field report",
		children: state.kind === "loading" ? u(Scan, { label: "COMPILING FIELD REPORT" }) : state.kind === "empty" ? u("p", {
			class: "ef-pgr-empty",
			children: state.message
		}) : u(ReportBody, { report: state.report })
	});
}
var RETRIES, RETRY_MS, REMAKE_SECONDS, wait;
function init_FieldReport() {
	return (init_FieldReport = __esmMin((() => {
		init_hooks();
		init_data();
		init_format();
		init_Dossier();
		init_rofl();
		init_RuneYield();
		init_runes();
		init_macro();
		init_macroPanels();
		init_model();
		init_panels();
		init_jsxRuntime();
		RETRIES = 8;
		RETRY_MS = 4e3;
		REMAKE_SECONDS = 300;
		wait = (ms) => new Promise((r) => setTimeout(r, ms));
	})))();
}

function metricSeries(tl, pid, metric) {
	return tl.frames.map((_, i) => {
		const f = frameOf(tl, i, pid);
		if (!f) return 0;
		if (metric === "gold") return f.totalGold;
		if (metric === "xp") return f.xp ?? 0;
		if (metric === "level") return f.level ?? 0;
		return (f.minionsKilled ?? 0) + (f.jungleMinionsKilled ?? 0);
	});
}
function goldLead(tl, teamOf) {
	return tl.frames.map((f) => Object.values(f.participantFrames).reduce((s, pf) => s + (teamOf[pf.participantId] === 100 ? pf.totalGold : teamOf[pf.participantId] === 200 ? -pf.totalGold : 0), 0));
}
function kills(tl, teamOf) {
	return events(tl).filter((e) => e.type === "CHAMPION_KILL").map((e) => ({
		t: e.timestamp,
		x: e.position?.x ?? 0,
		y: e.position?.y ?? 0,
		killer: e.killerId ?? 0,
		victim: e.victimId ?? 0,
		assists: e.assistingParticipantIds ?? [],
		team: teamOf[e.killerId ?? 0] ?? other(teamOf[e.victimId ?? 0] ?? 100)
	}));
}
function killsPerMinute(list, minutes) {
	const blue = Array(minutes).fill(0);
	const red = Array(minutes).fill(0);
	for (const k of list) {
		const m = Math.min(minutes - 1, Math.floor(k.t / 6e4));
		if (m >= 0) (k.team === 100 ? blue : red)[m]++;
	}
	return {
		blue,
		red
	};
}
function objectives(tl, teamOf) {
	const out = [];
	for (const e of events(tl)) if (e.type === "ELITE_MONSTER_KILL") {
		const kind = e.monsterSubType === "ELDER_DRAGON" ? "elder" : MONSTER[e.monsterType ?? ""];
		const team = teamOf[e.killerId ?? 0] ?? (e.killerTeamId || void 0);
		if (kind && team) out.push({
			t: e.timestamp,
			kind,
			team,
			sub: kind === "dragon" ? e.monsterSubType : void 0
		});
	} else if (e.type === "BUILDING_KILL" && (e.teamId === 100 || e.teamId === 200)) {
		const kind = e.buildingType === "INHIBITOR_BUILDING" ? "inhibitor" : e.buildingType === "TOWER_BUILDING" ? "tower" : null;
		if (kind) out.push({
			t: e.timestamp,
			kind,
			team: other(e.teamId),
			sub: e.laneType
		});
	}
	return out;
}
function roles(g, tl) {
	const out = {};
	const spot = (pid) => {
		const pts = (tl?.frames ?? []).slice(2, 11).map((f) => f.participantFrames[String(pid)]?.position).filter((p) => !!p && (p.x > 0 || p.y > 0));
		if (!pts.length) return null;
		return {
			x: pts.reduce((s, p) => s + p.x, 0) / pts.length,
			y: pts.reduce((s, p) => s + p.y, 0) / pts.length
		};
	};
	for (const team of [100, 200]) {
		const bot = [];
		for (const p of g.participants.filter((x) => x.teamId === team)) {
			if (p.spell1Id === 11 || p.spell2Id === 11) {
				out[p.participantId] = "JUNGLE";
				continue;
			}
			const s = spot(p.participantId);
			const lane = s ? s.y - s.x > 4e3 ? "TOP" : s.x - s.y > 4e3 ? "BOTTOM" : "MIDDLE" : laneFromRiot(p);
			if (lane === "BOTTOM") bot.push(p);
			else if (lane) out[p.participantId] = lane;
		}
		const farm = (p) => num(p, "totalMinionsKilled");
		bot.sort((a, b) => farm(b) - farm(a)).forEach((p, i) => out[p.participantId] = i === 0 ? "BOTTOM" : "UTILITY");
	}
	return out;
}
function laneFromRiot(p) {
	const lane = p.timeline?.lane;
	if (lane === "BOTTOM") return "BOTTOM";
	return lane === "TOP" || lane === "MIDDLE" || lane === "JUNGLE" ? lane : null;
}
function laneOpponent(g, roleOf, p) {
	if (!p || !roleOf[p.participantId]) return void 0;
	const same = g.participants.filter((x) => x.teamId !== p.teamId && roleOf[x.participantId] === roleOf[p.participantId]);
	return same.length === 1 ? same[0] : void 0;
}
function diffAt(tl, a, b, m, metric) {
	const fa = metricSeries(tl, a, metric)[m];
	const fb = metricSeries(tl, b, metric)[m];
	return fa === void 0 || fb === void 0 || m >= tl.frames.length ? null : fa - fb;
}
function teamShare(g, p, rank) {
	if (rank === "kp" || rank === "dmgPerGold") return null;
	const total = g.participants.filter((x) => x.teamId === p.teamId).reduce((s, x) => s + RANK_VALUE[rank](x, g), 0);
	return total ? RANK_VALUE[rank](p, g) / total : 0;
}
function teamSummaries(g, objs) {
	return [100, 200].map((team) => {
		const t = g.teams?.find((x) => x.teamId === team);
		const mine = objs.filter((o) => o.team === team);
		const count = (k) => mine.filter((o) => o.kind === k).length;
		const players = g.participants.filter((p) => p.teamId === team);
		const firsts = [];
		if (t?.firstBlood) firsts.push("blood");
		if (t?.firstTower) firsts.push("tower");
		if (t?.firstDargon || t?.firstDragon) firsts.push("dragon");
		if (t?.firstBaron) firsts.push("baron");
		if (t?.firstInhibitor) firsts.push("inhibitor");
		return {
			team,
			win: t ? t.win === "Win" : !!players[0]?.stats.win,
			kills: players.reduce((s, p) => s + num(p, "kills"), 0),
			gold: players.reduce((s, p) => s + num(p, "goldEarned"), 0),
			towers: t?.towerKills ?? count("tower"),
			inhibitors: t?.inhibitorKills ?? count("inhibitor"),
			dragons: objs.length ? mine.filter((o) => o.kind === "dragon").map((o) => o.sub ?? "") : Array(t?.dragonKills ?? 0).fill(""),
			elders: count("elder"),
			barons: t?.baronKills ?? count("baron"),
			heralds: t?.riftHeraldKills ?? count("herald"),
			grubs: t?.hordeKills ?? count("grubs"),
			atakhans: count("atakhan"),
			firsts
		};
	});
}
var teamMap, other, twoTeams, frameOf, events, MONSTER, RANK_VALUE, damageSplit;
function init_matchStats() {
	return (init_matchStats = __esmMin((() => {
		init_data();
		teamMap = (g) => Object.fromEntries(g.participants.map((p) => [p.participantId, p.teamId]));
		other = (team) => team === 100 ? 200 : 100;
		twoTeams = (g) => g.gameMode !== "CHERRY" && g.participants.length > 1 && g.participants.every((p) => p.teamId === 100 || p.teamId === 200);
		frameOf = (tl, i, pid) => tl.frames[i]?.participantFrames[String(pid)];
		events = (tl) => tl.frames.flatMap((f) => f.events ?? []);
		MONSTER = {
			DRAGON: "dragon",
			BARON_NASHOR: "baron",
			RIFTHERALD: "herald",
			HORDE: "grubs",
			ATAKHAN: "atakhan"
		};
		RANK_VALUE = {
			damage: (p) => num(p, "totalDamageDealtToChampions"),
			taken: (p) => num(p, "totalDamageTaken"),
			mitigated: (p) => num(p, "damageSelfMitigated"),
			gold: (p) => num(p, "goldEarned"),
			cs: (p) => num(p, "totalMinionsKilled") + num(p, "neutralMinionsKilled"),
			vision: (p) => num(p, "visionScore"),
			heal: (p) => num(p, "totalHeal"),
			cc: (p) => num(p, "timeCCingOthers"),
			objectives: (p) => num(p, "damageDealtToObjectives"),
			turrets: (p) => num(p, "damageDealtToTurrets"),
			kp: (p, g) => {
				const teamKills = g.participants.filter((x) => x.teamId === p.teamId).reduce((s, x) => s + num(x, "kills"), 0);
				return teamKills ? (num(p, "kills") + num(p, "assists")) / teamKills : 0;
			},
			dmgPerGold: (p) => num(p, "totalDamageDealtToChampions") / Math.max(1, num(p, "goldEarned"))
		};
		damageSplit = (p) => [
			num(p, "physicalDamageDealtToChampions"),
			num(p, "magicDamageDealtToChampions"),
			num(p, "trueDamageDealtToChampions")
		];
	})))();
}

function MatchCharts({ game, timeline, me, icons }) {
	const tl = timeline?.frames?.length ? timeline : null;
	const duo = twoTeams(game);
	const teamOf = b(() => teamMap(game), [game]);
	const objs = b(() => tl && duo ? objectives(tl, teamOf) : [], [
		tl,
		duo,
		teamOf
	]);
	const roleOf = b(() => roles(game, tl), [game, tl]);
	const opponent = duo ? laneOpponent(game, roleOf, me) : void 0;
	const ctx = {
		game,
		icons,
		teamOf,
		me
	};
	return u("div", {
		class: "rlc-mc",
		children: [
			tl && duo ? u(GoldLead, {
				ctx,
				tl,
				objs
			}) : null,
			tl ? u(PlayerLines, {
				ctx,
				tl,
				initial: [me, opponent].filter((p) => !!p).map((p) => p.participantId)
			}) : null,
			tl && me && opponent ? u(LaneDuel, {
				ctx,
				tl,
				me,
				opponent
			}) : null,
			duo ? u(Objectives, { summaries: teamSummaries(game, objs) }) : null,
			tl && duo ? u(KillsPerMinute, {
				ctx,
				tl
			}) : null,
			tl && duo ? u(KillMap, {
				ctx,
				tl
			}) : null,
			u(Ranking, { ctx })
		]
	});
}
function scale(minutes, values, h, sym = false, w = W) {
	const last = Math.max(1, minutes[minutes.length - 1] ?? 1);
	let lo = Math.min(0, ...values);
	let hi = Math.max(1, ...values);
	if (sym) hi = lo = Math.max(1, Math.abs(lo), Math.abs(hi));
	const step = niceStep(sym ? hi : hi - Math.min(0, lo), sym ? 2 : 4);
	const top = Math.ceil(hi / step) * step;
	const bottom = sym ? -Math.ceil(lo / step) * step : Math.floor(Math.min(0, lo) / step) * step;
	const x = (m) => PAD.l + m / last * (w - PAD.l - PAD.r);
	const y = (v) => h - PAD.b - (v - bottom) / (top - bottom || 1) * (h - PAD.t - PAD.b);
	return {
		w,
		x,
		y,
		ticks: Array.from({ length: Math.round((top - bottom) / step) + 1 }, (_, i) => bottom + i * step),
		minutes,
		h,
		last
	};
}
function Axes({ s, fmt }) {
	const minStep = Math.max(1, niceStep(s.last, 6));
	return u(x, { children: [s.ticks.map((v) => u("g", {
		class: "rlc-md-grid",
		"data-zero": v === 0 ? "true" : void 0,
		children: [u("line", {
			x1: PAD.l,
			x2: s.w - PAD.r,
			y1: s.y(v),
			y2: s.y(v)
		}), u("text", {
			x: PAD.l - 8,
			y: s.y(v),
			"text-anchor": "end",
			"dominant-baseline": "middle",
			children: fmt(v)
		})]
	}, `y${v}`)), Array.from({ length: Math.floor(s.last / minStep) + 1 }, (_, i) => i * minStep).map((m) => u("text", {
		class: "rlc-md-axis",
		x: s.x(m),
		y: s.h - 8,
		"text-anchor": "middle",
		children: `${m} min`
	}, `x${m}`))] });
}
function Plot({ s, label, tip, children, after }) {
	const [at, setAt] = d(null);
	const svgH = s.h + (after ? 44 : 0);
	return u("div", {
		class: "rlc-mc-plot",
		onMouseLeave: () => setAt(null),
		children: [u("svg", {
			viewBox: `0 0 ${s.w} ${svgH}`,
			role: "img",
			"aria-label": label,
			children: [
				children,
				at !== null ? u("line", {
					class: "rlc-mc-cross",
					x1: s.x(s.minutes[at]),
					x2: s.x(s.minutes[at]),
					y1: PAD.t,
					y2: s.h - PAD.b
				}) : null,
				after,
				s.minutes.map((m, i) => {
					const x0 = s.x(Math.max(0, m - .5));
					return u("rect", {
						class: "rlc-md-hit",
						x: x0,
						y: 0,
						width: s.x(Math.min(s.last, m + .5)) - x0,
						height: svgH,
						onMouseEnter: () => setAt(i)
					}, i);
				})
			]
		}), at !== null ? u("div", {
			class: "rlc-mc-tip",
			style: { left: `${s.x(s.minutes[at]) / s.w * 100}%` },
			"data-side": s.x(s.minutes[at]) > s.w * .6 ? "left" : "right",
			children: [u("b", { children: `${Math.round(s.minutes[at])} min` }), tip(at)]
		}) : null]
	});
}
function Pills({ options, value, onChange, label }) {
	return u("div", {
		class: "rlc-mc-pills",
		role: "group",
		"aria-label": label,
		children: options.map(([k, text]) => u("button", {
			type: "button",
			"aria-pressed": value === k,
			onClick: () => onChange(k),
			children: t(text)
		}, k))
	});
}
function Ico({ kind }) {
	if (kind === "kills") return u("span", {
		class: "rlc-mc-ico",
		"data-ico": "kills",
		"aria-hidden": "true"
	});
	if (kind === "gold") return u("span", {
		class: "rlc-mc-ico",
		"data-ico": "gold",
		"aria-hidden": "true"
	});
	const at = SPRITE[kind];
	if (at === void 0) return u("span", {
		class: "rlc-mc-ico",
		"aria-hidden": "true",
		children: OBJ_GLYPH[kind]
	});
	return u("span", {
		class: "rlc-mc-ico",
		"data-ico": "sprite",
		style: { backgroundPosition: `0 ${-at * 18}px` },
		"aria-hidden": "true"
	});
}
function ObjMark({ o, x, y }) {
	const title = u("title", { children: `${formatClock(o.t / 1e3)} · ${objName(o)} · ${teamName(o.team)}` });
	const href = teamIcon(o.kind, o.team, o.sub);
	if (href) return u("image", {
		class: "rlc-mc-obj",
		href,
		x: x - 9,
		y,
		width: 18,
		height: 18,
		children: title
	});
	const at = SPRITE[o.kind];
	if (at !== void 0) return u("svg", {
		class: "rlc-mc-obj",
		x: x - 9,
		y,
		width: 18,
		height: 18,
		viewBox: `0 ${at * 80} 80 80`,
		children: [u("image", {
			href: `${MH}right_icons_grub.png`,
			width: 80,
			height: 560
		}), title]
	});
	return u("text", {
		class: "rlc-mc-obj",
		"data-team": o.team,
		x,
		y: y + 2,
		"text-anchor": "middle",
		children: [OBJ_GLYPH[o.kind], title]
	});
}
function GoldLead({ ctx, tl, objs }) {
	const lead = goldLead(tl, ctx.teamOf);
	const s = scale(minutesOf(tl), lead, 240, true, WIDE);
	const c = compact();
	const id = P();
	const line = lead.map((v, i) => `${s.x(s.minutes[i]).toFixed(1)},${s.y(v).toFixed(1)}`).join(" ");
	const zero = s.y(0);
	const area = `${s.x(s.minutes[0])},${zero} ${line} ${s.x(s.minutes[s.minutes.length - 1])},${zero}`;
	const end = lead[lead.length - 1] ?? 0;
	const peak = (sign) => Math.max(0, ...lead.map((v) => v * sign));
	const minuteObjs = (i) => objs.filter((o) => Math.round(o.t / 6e4) === Math.round(s.minutes[i]));
	const kinds = [...new Set(objs.map((o) => o.kind))];
	return u("figure", {
		class: "rlc-md-chart rlc-mc-wide",
		children: [
			u("figcaption", { children: [
				u("b", { children: t("mcGoldLead") }),
				u("span", {
					class: "rlc-md-legend",
					"data-team": "100",
					children: `${t("mcPeak")} ${c.format(peak(1))}`
				}),
				u("span", {
					class: "rlc-md-legend",
					"data-team": "200",
					children: `${t("mcPeak")} ${c.format(peak(-1))}`
				}),
				u("span", {
					class: "rlc-mc-note",
					children: end ? `${t("mcFinal")}: ${teamName(end > 0 ? 100 : 200)} +${c.format(Math.abs(end))}` : null
				})
			] }),
			u(Plot, {
				s,
				label: t("mcGoldLead"),
				tip: (i) => u(x, { children: [u("span", { children: lead[i] ? `${teamName(lead[i] > 0 ? 100 : 200)} +${c.format(Math.abs(lead[i]))}` : t("mcEven") }), minuteObjs(i).map((o, k) => u("span", {
					"data-team": o.team,
					children: `${OBJ_GLYPH[o.kind]} ${objName(o)} · ${teamName(o.team)}`
				}, k))] }),
				after: objs.map((o, i) => u(ObjMark, {
					o,
					x: s.x(o.t / 6e4),
					y: s.h + (o.team === 100 ? 0 : 22)
				}, i)),
				children: [
					u("defs", { children: [u("clipPath", {
						id: `${id}a`,
						children: u("rect", {
							x: 0,
							y: 0,
							width: s.w,
							height: zero
						})
					}), u("clipPath", {
						id: `${id}b`,
						children: u("rect", {
							x: 0,
							y: zero,
							width: s.w,
							height: s.h
						})
					})] }),
					u(Axes, {
						s,
						fmt: (v) => c.format(Math.abs(v))
					}),
					u("polygon", {
						class: "rlc-mc-area",
						"data-team": "100",
						points: area,
						"clip-path": `url(#${id}a)`
					}),
					u("polygon", {
						class: "rlc-mc-area",
						"data-team": "200",
						points: area,
						"clip-path": `url(#${id}b)`
					}),
					u("polyline", {
						class: "rlc-mc-lead",
						points: line
					})
				]
			}),
			kinds.length ? u("p", {
				class: "rlc-mc-key",
				children: [kinds.map((k) => u("span", { children: [
					u(Ico, { kind: k }),
					" ",
					t(OBJ_NAME[k])
				] }, k)), u("span", {
					class: "rlc-muted",
					children: t("mcObjRows")
				})]
			}) : null
		]
	});
}
function PlayerLines({ ctx, tl, initial }) {
	const [metric, setMetric] = d("gold");
	const [picked, setPicked] = d(initial.length ? initial : [ctx.game.participants[0].participantId]);
	const players = [...ctx.game.participants].sort((a, b) => a.teamId - b.teamId);
	const series = new Map(players.map((p) => [p.participantId, metricSeries(tl, p.participantId, metric)]));
	const s = scale(minutesOf(tl), [...series.values()].flat(), 280, false, WIDE);
	const c = compact();
	const pts = (v) => v.map((y, i) => `${s.x(s.minutes[i]).toFixed(1)},${s.y(y).toFixed(1)}`).join(" ");
	const on = (pid) => picked.includes(pid);
	const shown = players.filter((p) => on(p.participantId));
	return u("figure", {
		class: "rlc-md-chart rlc-mc-wide",
		children: [
			u("figcaption", { children: [u("b", { children: t("mcPerPlayer") }), u(Pills, {
				options: METRICS,
				value: metric,
				onChange: setMetric,
				label: t("mcPerPlayer")
			})] }),
			u("div", {
				class: "rlc-mc-who",
				role: "group",
				"aria-label": t("mcPickPlayers"),
				children: players.map((p) => {
					const ch = ctx.icons.champions.get(p.championId);
					return u("button", {
						type: "button",
						"data-team": p.teamId,
						"aria-pressed": on(p.participantId),
						title: who(ctx, p.participantId),
						onClick: () => setPicked(on(p.participantId) ? picked.filter((x) => x !== p.participantId) : [...picked, p.participantId]),
						children: ch?.icon ? u("img", {
							src: ch.icon,
							alt: ch.name
						}) : u("span", { children: playerName(ctx.game, p.participantId).slice(0, 2) })
					}, p.participantId);
				})
			}),
			u(Plot, {
				s,
				label: t("mcPerPlayer"),
				tip: (i) => [...shown].sort((a, b) => series.get(b.participantId)[i] - series.get(a.participantId)[i]).map((p) => u("span", {
					"data-team": p.teamId,
					children: `${champName(ctx, p.participantId) || playerName(ctx.game, p.participantId)}: ${c.format(series.get(p.participantId)[i])}`
				}, p.participantId)),
				children: [
					u(Axes, {
						s,
						fmt: (v) => c.format(v)
					}),
					players.filter((p) => !on(p.participantId)).map((p) => u("polyline", {
						class: "rlc-mc-dim",
						"data-team": p.teamId,
						points: pts(series.get(p.participantId))
					}, p.participantId)),
					shown.map((p) => u("polyline", {
						class: "rlc-mc-line",
						"data-team": p.teamId,
						"data-me": p === ctx.me ? "true" : void 0,
						points: pts(series.get(p.participantId))
					}, p.participantId)),
					endLabels(shown.map((p) => ({
						id: p.participantId,
						y: s.y(series.get(p.participantId).at(-1) ?? 0) - 12
					}))).map(({ id, y }) => u("text", {
						class: "rlc-mc-end",
						x: s.x(s.last) - 6,
						y,
						"text-anchor": "end",
						"dominant-baseline": "middle",
						children: champName(ctx, id) || playerName(ctx.game, id)
					}, id))
				]
			})
		]
	});
}
function endLabels(list, gap = 15) {
	const out = [...list].sort((a, b) => a.y - b.y).map((l) => ({ ...l }));
	for (let i = 1; i < out.length; i++) if (out[i].y - out[i - 1].y < gap) out[i].y = out[i - 1].y + gap;
	return out;
}
function LaneDuel({ ctx, tl, me, opponent }) {
	const n = new Intl.NumberFormat(locale());
	const rows = [
		["gold", "gold"],
		["cs", "farm"],
		["xp", "mcXp"]
	];
	const at = [10, 15].filter((m) => m < tl.frames.length);
	if (!at.length) return null;
	return u("figure", {
		class: "rlc-md-chart rlc-mc-duel",
		children: [u("figcaption", { children: [u("b", { children: t("mcLane") }), u("span", {
			class: "rlc-mc-note",
			children: `${champName(ctx, me.participantId)} ${t("mcVs")} ${champName(ctx, opponent.participantId)}`
		})] }), u("div", {
			class: "rlc-mc-tiles",
			children: rows.flatMap(([metric, label]) => at.map((m) => {
				const d = diffAt(tl, me.participantId, opponent.participantId, m, metric) ?? 0;
				return u("div", {
					class: "rlc-mc-tile",
					"data-sign": d > 0 ? "up" : d < 0 ? "down" : void 0,
					children: [u("small", { children: `${t(label)} ${t("mcAt")} ${m}` }), u("b", { children: signed(d, n) })]
				}, `${metric}${m}`);
			}))
		})]
	});
}
function KillsPerMinute({ ctx, tl }) {
	const list = kills(tl, ctx.teamOf);
	const { blue, red } = killsPerMinute(list, tl.frames.length);
	const s = scale(tl.frames.map((_, i) => i), [...blue, ...red.map((v) => -v)], 300, true);
	const n = new Intl.NumberFormat(locale());
	const band = (s.w - PAD.l - PAD.r) / Math.max(1, s.last) - 2;
	return u("figure", {
		class: "rlc-md-chart",
		children: [u("figcaption", { children: [
			u("b", { children: t("mcKillsPerMin") }),
			u("span", {
				class: "rlc-md-legend",
				"data-team": "100",
				children: `${teamName(100)} ${blue.reduce((a, b) => a + b, 0)}`
			}),
			u("span", {
				class: "rlc-md-legend",
				"data-team": "200",
				children: `${teamName(200)} ${red.reduce((a, b) => a + b, 0)}`
			})
		] }), u(Plot, {
			s,
			label: t("mcKillsPerMin"),
			tip: (i) => [u("span", {
				"data-team": "100",
				children: `${teamName(100)}: ${n.format(blue[i])}`
			}, "b"), u("span", {
				"data-team": "200",
				children: `${teamName(200)}: ${n.format(red[i])}`
			}, "r")],
			children: [
				u(Axes, {
					s,
					fmt: (v) => n.format(Math.abs(v))
				}),
				blue.map((v, i) => v ? u("rect", {
					class: "rlc-mc-bar",
					"data-team": "100",
					x: s.x(i) - band / 2,
					y: s.y(v),
					width: Math.max(2, band),
					height: s.y(0) - s.y(v) - 1,
					rx: 2
				}, `b${i}`) : null),
				red.map((v, i) => v ? u("rect", {
					class: "rlc-mc-bar",
					"data-team": "200",
					x: s.x(i) - band / 2,
					y: s.y(0) + 1,
					width: Math.max(2, band),
					height: s.y(-v) - s.y(0) - 1,
					rx: 2
				}, `r${i}`) : null)
			]
		})]
	});
}
function KillMap({ ctx, tl }) {
	const [mode, setMode] = d("all");
	const all = kills(tl, ctx.teamOf).filter((k) => k.x || k.y);
	const me = ctx.me?.participantId;
	const list = mode === "me" && me ? all.filter((k) => k.killer === me || k.victim === me || k.assists.includes(me)) : all;
	const size = MAP_SIZE[ctx.game.mapId ?? 0] ?? Math.max(1, ...all.flatMap((k) => [k.x, k.y]));
	const art = MAP_SIZE[ctx.game.mapId ?? 0] ? `/fe/lol-match-history/map${ctx.game.mapId}.png` : null;
	const at = (k) => ({
		cx: k.x / size * 1e3,
		cy: 1e3 - k.y / size * 1e3
	});
	const text = (k) => `${formatClock(k.t / 1e3)} · ${k.killer ? who(ctx, k.killer) : t("mcExecuted")} → ${who(ctx, k.victim)}`;
	return u("figure", {
		class: "rlc-md-chart rlc-mc-map",
		children: [
			u("figcaption", { children: [u("b", { children: t("mcKillMap") }), me ? u(Pills, {
				options: [["all", "mcAll"], ["me", "mcWithYou"]],
				value: mode,
				onChange: setMode,
				label: t("mcKillMap")
			}) : null] }),
			u("svg", {
				viewBox: "0 0 1000 1000",
				role: "img",
				"aria-label": t("mcKillMap"),
				children: [art ? u("image", {
					href: art,
					x: 0,
					y: 0,
					width: 1e3,
					height: 1e3
				}) : u("rect", {
					class: "rlc-mc-mapbg",
					x: 0,
					y: 0,
					width: 1e3,
					height: 1e3,
					rx: 24
				}), list.map((k, i) => mode === "me" && k.victim === me ? u("g", {
					class: "rlc-mc-death",
					"data-team": k.team,
					transform: `translate(${at(k).cx} ${at(k).cy})`,
					children: [
						u("path", { d: "M-11 -11 11 11M11 -11 -11 11" }),
						u("circle", {
							r: 18,
							class: "rlc-md-hit"
						}),
						u("title", { children: text(k) })
					]
				}, i) : u("circle", {
					class: "rlc-mc-kill",
					"data-team": k.team,
					...at(k),
					r: 12,
					children: u("title", { children: text(k) })
				}, i))]
			}),
			u("p", {
				class: "rlc-mc-key",
				children: [
					u("span", {
						class: "rlc-md-legend",
						"data-team": "100",
						children: teamName(100)
					}),
					u("span", {
						class: "rlc-md-legend",
						"data-team": "200",
						children: teamName(200)
					}),
					mode === "me" ? u("span", { children: `● ${t("mcYourKills")} · ✕ ${t("mcYourDeaths")}` }) : null
				]
			})
		]
	});
}
function Ranking({ ctx }) {
	const [rank, setRank] = d("damage");
	const n = new Intl.NumberFormat(locale(), { maximumFractionDigits: rank === "dmgPerGold" ? 2 : 0 });
	const pct = new Intl.NumberFormat(locale(), { style: "percent" });
	const value = (p) => RANK_VALUE[rank](p, ctx.game);
	const max = Math.max(rank === "kp" ? 1 : 0, ...ctx.game.participants.map(value)) || 1;
	const show = (p) => rank === "kp" ? pct.format(value(p)) : rank === "cc" ? `${n.format(value(p))} s` : n.format(value(p));
	return u("figure", {
		class: "rlc-md-chart rlc-mc-wide",
		children: [
			u("figcaption", { children: [u("b", { children: t("mcCompare") }), rank === "damage" ? u("span", {
				class: "rlc-mc-key",
				children: SPLIT.map((k, i) => u("span", {
					class: "rlc-mc-swatch",
					"data-split": i,
					children: t(k)
				}, k))
			}) : null] }),
			u(Pills, {
				options: RANKS,
				value: rank,
				onChange: setRank,
				label: t("mcCompare")
			}),
			u("ul", {
				class: "rlc-md-bars",
				children: [...ctx.game.participants].sort((a, b) => a.teamId - b.teamId).map((p) => {
					const ch = ctx.icons.champions.get(p.championId);
					const share = teamShare(ctx.game, p, rank);
					const split = rank === "damage" ? damageSplit(p) : null;
					return u("li", {
						"data-team": p.teamId,
						"data-me": p === ctx.me ? "true" : void 0,
						children: [
							ch?.icon ? u("img", {
								class: "rlc-md-mini",
								src: ch.icon,
								alt: "",
								title: ch.name
							}) : u("span", { class: "rlc-md-mini" }),
							u("span", {
								class: "rlc-md-barname",
								children: playerName(ctx.game, p.participantId)
							}),
							u("span", {
								class: "rlc-md-track",
								title: split ? split.map((v, i) => `${t(SPLIT[i])}: ${n.format(v)}`).join(" · ") : void 0,
								children: split && split.some(Boolean) ? u("span", {
									class: "rlc-mc-stack",
									style: { width: `${value(p) / max * 100}%` },
									children: split.map((v, i) => v ? u("span", {
										class: "rlc-mc-seg",
										"data-split": i,
										style: { flexGrow: v }
									}, i) : null)
								}) : u("span", {
									class: "rlc-md-fill",
									style: { width: `${value(p) / max * 100}%` }
								})
							}),
							u("span", {
								class: "rlc-md-barval",
								children: [show(p), share !== null ? u("small", { children: pct.format(share) }) : null]
							})
						]
					}, p.participantId);
				})
			})
		]
	});
}
function Objectives({ summaries }) {
	const [blue, red] = summaries;
	const c = compact();
	const rows = [
		[
			"mcKills",
			"kills",
			(s) => s.kills
		],
		[
			"gold",
			"gold",
			(s) => s.gold,
			(s) => c.format(s.gold)
		],
		[
			"mcTowers",
			"tower",
			(s) => s.towers
		],
		[
			"mcInhibitors",
			"inhibitor",
			(s) => s.inhibitors
		],
		[
			"mcDragons",
			"dragon",
			(s) => s.dragons.length
		],
		[
			"mcElder",
			"elder",
			(s) => s.elders
		],
		[
			"mcGrubs",
			"grubs",
			(s) => s.grubs
		],
		[
			"mcHeralds",
			"herald",
			(s) => s.heralds
		],
		[
			"mcBarons",
			"baron",
			(s) => s.barons
		],
		[
			"mcAtakhan",
			"atakhan",
			(s) => s.atakhans
		]
	];
	const dragons = (s) => s.dragons.map((d, i) => u("img", {
		class: "rlc-mc-drake",
		src: teamIcon("dragon", s.team, d),
		alt: objName({
			kind: "dragon",
			sub: d
		}),
		title: objName({
			kind: "dragon",
			sub: d
		})
	}, i));
	return u("figure", {
		class: "rlc-md-chart rlc-mc-objs",
		children: [
			u("figcaption", { children: u("b", { children: t("mcObjectives") }) }),
			u("table", { children: [
				u("colgroup", { children: [
					u("col", { class: "rlc-mc-side" }),
					u("col", {}),
					u("col", { class: "rlc-mc-side" })
				] }),
				u("thead", { children: u("tr", { children: [
					u("th", {
						class: "rlc-md-legend",
						"data-team": "100",
						children: teamName(100)
					}),
					u("th", {}),
					u("th", {
						class: "rlc-md-legend",
						"data-team": "200",
						children: teamName(200)
					})
				] }) }),
				u("tbody", { children: rows.filter(([, , v], i) => i < 5 || v(blue) || v(red)).map(([label, ico, v, fmt]) => u("tr", { children: [
					u("td", {
						"data-best": v(blue) > v(red) ? "true" : void 0,
						children: u("span", {
							class: "rlc-mc-val",
							children: [fmt ? fmt(blue) : v(blue), ico === "dragon" ? dragons(blue) : null]
						})
					}),
					u("th", { children: u("span", {
						class: "rlc-mc-objname",
						children: [u(Ico, { kind: ico }), t(label)]
					}) }),
					u("td", {
						"data-best": v(red) > v(blue) ? "true" : void 0,
						children: u("span", {
							class: "rlc-mc-val",
							children: [fmt ? fmt(red) : v(red), ico === "dragon" ? dragons(red) : null]
						})
					})
				] }, label)) })
			] }),
			blue.firsts.length || red.firsts.length ? u("div", {
				class: "rlc-mc-firsts",
				children: [blue, red].map((s) => u("p", {
					"data-team": s.team,
					children: s.firsts.map((f) => u("span", {
						class: "rlc-md-legend",
						"data-team": s.team,
						children: t(FIRST[f])
					}, f))
				}, s.team))
			}) : null
		]
	});
}
var champName, who, compact, signed, W, WIDE, PAD, minutesOf, OBJ_GLYPH, OBJ_NAME, DRAGON, MH, ELEMENT, teamIcon, SPRITE, objName, teamName, METRICS, MAP_SIZE, RANKS, SPLIT, FIRST;
function init_MatchCharts() {
	return (init_MatchCharts = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_format$1();
		init_data();
		init_matchStats();
		init_jsxRuntime();
		champName = (ctx, pid) => ctx.icons.champions.get(ctx.game.participants.find((p) => p.participantId === pid)?.championId ?? 0)?.name ?? "";
		who = (ctx, pid) => {
			const c = champName(ctx, pid);
			return c ? `${playerName(ctx.game, pid)} (${c})` : playerName(ctx.game, pid);
		};
		compact = () => new Intl.NumberFormat(locale(), {
			notation: "compact",
			maximumFractionDigits: 1
		});
		signed = (v, f) => `${v > 0 ? "+" : v < 0 ? "−" : "±"}${f.format(Math.abs(v))}`;
		W = 600;
		WIDE = 1100;
		PAD = {
			l: 52,
			r: 16,
			t: 12,
			b: 28
		};
		minutesOf = (tl) => tl.frames.map((f) => f.timestamp / 6e4);
		OBJ_GLYPH = {
			dragon: "▲",
			elder: "★",
			baron: "◆",
			herald: "●",
			grubs: "•",
			atakhan: "⬢",
			tower: "▮",
			inhibitor: "◇"
		};
		OBJ_NAME = {
			dragon: "mcDragon",
			elder: "mcElder",
			baron: "mcBaron",
			herald: "mcHerald",
			grubs: "mcGrub",
			atakhan: "mcAtakhan",
			tower: "mcTower",
			inhibitor: "mcInhibitor"
		};
		DRAGON = {
			FIRE_DRAGON: "mcDragonFire",
			WATER_DRAGON: "mcDragonWater",
			EARTH_DRAGON: "mcDragonEarth",
			AIR_DRAGON: "mcDragonAir",
			HEXTECH_DRAGON: "mcDragonHextech",
			CHEMTECH_DRAGON: "mcDragonChemtech"
		};
		MH = "/fe/lol-match-history/";
		ELEMENT = {
			FIRE_DRAGON: "fire",
			WATER_DRAGON: "water",
			EARTH_DRAGON: "earth",
			AIR_DRAGON: "air"
		};
		teamIcon = (kind, team, sub) => kind === "grubs" || kind === "atakhan" ? null : `${MH}${kind === "dragon" ? ELEMENT[sub ?? ""] ?? "dragon" : kind}-${team}.png`;
		SPRITE = {
			tower: 0,
			inhibitor: 1,
			baron: 2,
			dragon: 3,
			elder: 3,
			herald: 4,
			grubs: 5
		};
		objName = (o) => o.kind === "dragon" && o.sub && DRAGON[o.sub] ? t("mcDragonOf").replace("{e}", t(DRAGON[o.sub])) : t(OBJ_NAME[o.kind]);
		teamName = (team) => t(team === 100 ? "mdBlueTeam" : "mdRedTeam");
		METRICS = [
			["gold", "gold"],
			["xp", "mcXp"],
			["cs", "farm"],
			["level", "mcLevel"]
		];
		MAP_SIZE = {
			11: 14870,
			12: 12988
		};
		RANKS = [
			["damage", "mcRankDamage"],
			["taken", "mcRankTaken"],
			["mitigated", "mcRankMitigated"],
			["gold", "gold"],
			["cs", "farm"],
			["vision", "vision"],
			["kp", "mcRankKp"],
			["heal", "mcRankHeal"],
			["cc", "mcRankCc"],
			["objectives", "objectives"],
			["turrets", "mcRankTurrets"],
			["dmgPerGold", "mcRankDmgPerGold"]
		];
		SPLIT = [
			"mcPhysical",
			"mcMagic",
			"mcTrue"
		];
		FIRST = {
			blood: "mcFirstBlood",
			tower: "mcFirstTower",
			dragon: "mcFirstDragon",
			baron: "mcFirstBaron",
			inhibitor: "mcFirstInhibitor"
		};
	})))();
}

function PlayerHover({ lcu, player, children }) {
	const [at, setAt] = d(null);
	const timer = T(void 0);
	A(() => () => clearTimeout(timer.current), []);
	const show = (el) => {
		clearTimeout(timer.current);
		timer.current = setTimeout(() => {
			const r = localRect(el);
			const left = r.right + 12 + CARD_W <= viewWidth() ? r.right + 12 : Math.max(8, r.left - CARD_W - 12);
			const top = Math.min(Math.max(8, r.top - 24), viewHeight() - CARD_H - 8);
			setAt({
				left,
				top
			});
		}, 350);
	};
	const hide = () => {
		clearTimeout(timer.current);
		setAt(null);
	};
	const root = document.getElementById("rlc-root");
	return u("span", {
		class: "rlc-phover",
		onMouseEnter: (e) => show(e.currentTarget),
		onMouseLeave: hide,
		children: [children, at && root ? W$1(u(PlayerCard, {
			lcu,
			player,
			at
		}), root) : null]
	});
}
function PlayerCard({ lcu, player, at }) {
	const banner = useBanner(lcu, player.puuid);
	const [ranks, setRanks] = d(void 0);
	A(() => {
		let live = true;
		statsOf(player.puuid).then((m) => live && setRanks(m));
		return () => void (live = false);
	}, [player.puuid]);
	const rows = RANK_ROWS.map(([q, label]) => ({
		label,
		e: ranks?.[q],
		text: tierLabel(ranks?.[q]?.tier, ranks?.[q]?.division)
	})).filter((r) => r.text);
	return u("div", {
		class: "rlc-fcard rlc-pcard",
		role: "tooltip",
		style: {
			left: `${at.left}px`,
			top: `${at.top}px`
		},
		children: [
			banner ? u("div", {
				class: "rlc-fcard-banner",
				"aria-hidden": "true",
				style: { backgroundImage: `url("${banner}")` }
			}) : null,
			u("div", {
				class: "rlc-fcard-head",
				children: [u("span", {
					class: "rlc-fcard-icon",
					children: player.icon ? u("img", {
						src: profileIcon$1(player.icon),
						alt: ""
					}) : null
				}), u("span", {
					class: "rlc-fcard-id",
					children: u("strong", { children: [player.name, player.tag ? u("small", { children: ["#", player.tag] }) : null] })
				})]
			}),
			ranks === void 0 ? null : rows.length ? u("ul", {
				class: "rlc-pcard-ranks",
				children: rows.map((r) => u("li", { children: [
					u("img", {
						src: crestUrl(r.e.tier),
						alt: ""
					}),
					u("span", { children: t(r.label) }),
					u("b", { children: `${r.text} · ${r.e.leaguePoints ?? 0} ${t("lp")}` })
				] }, r.label))
			}) : u("p", {
				class: "rlc-pcard-unranked",
				children: t("unranked")
			})
		]
	});
}
var HOVER_DELAY_MS, CARD_W, CARD_H, RANK_ROWS;
function init_PlayerHover() {
	return (init_PlayerHover = __esmMin((() => {
		init_preact();
		init_hooks();
		init_i18n();
		init_Rank();
		init_FriendCard();
		init_data();
		init_geometry();
		init_jsxRuntime();
		HOVER_DELAY_MS = 350;
		CARD_W = 264;
		CARD_H = 250;
		RANK_ROWS = [["RANKED_SOLO_5x5", "rankedSolo"], ["RANKED_FLEX_SR", "rankedFlex"]];
	})))();
}

var Profile_exports = __exportAll({ Profile: () => Profile });
function useFetched(url) {
	const [value, setValue] = d(null);
	A(() => {
		setValue(null);
		if (!url) return;
		let live = true;
		getJson(url).then((v) => live && setValue(v));
		return () => void (live = false);
	}, [url]);
	return value;
}
function useChampions(lcu) {
	const [map, setMap] = d(new Map());
	A(() => {
		let live = true;
		lcu.game.champions().then((m) => live && setMap(m));
		return () => void (live = false);
	}, [lcu]);
	return map;
}
function Profile({ lcu, puuid }) {
	const [tab, setTab] = d("summary");
	const [leaving, setLeaving] = d(null);
	const sheet = tab === "history" || tab === "ranked";
	const pick = (k) => sheet ? setLeaving(k === tab ? "summary" : k) : setTab(k);
	const id = encodeURIComponent(puuid);
	const summoner = useFetched(`/lol-summoner/v2/summoners/puuid/${id}`);
	const fetchedRanked = useFetched(`/lol-ranked/v1/ranked-stats/${id}`);
	const [ranked, setRanked] = d(null);
	A(() => {
		setRanked(fetchedRanked);
		if (!fetchedRanked) return;
		let live = true;
		withLosses(puuid, fetchedRanked.queueMap).then((queueMap) => live && queueMap !== fetchedRanked.queueMap && setRanked({
			...fetchedRanked,
			queueMap: queueMap ?? void 0
		}));
		return () => void (live = false);
	}, [fetchedRanked, puuid]);
	const summary = useFetched(`/lol-challenges/v1/summary-player-data/player/${id}`);
	const banners = useFetched("/lol-regalia/v3/inventory/REGALIA_BANNER");
	const me = lcu.currentSummoner.value.data;
	const own = !!me?.puuid && me.puuid === puuid;
	const [skin, setSkin] = d(0);
	A(() => {
		let live = true;
		lcu.profile(puuid).then((p) => live && setSkin(p?.backgroundSkinId ?? 0));
		return () => void (live = false);
	}, [lcu, puuid]);
	const [edited, setEdited] = d(null);
	const [drawer, setDrawer] = d({
		open: false,
		tab: "bg"
	});
	const openDrawer = (tab) => setDrawer({
		open: true,
		tab
	});
	const closeDrawer = () => setDrawer((d) => ({
		...d,
		open: false
	}));
	const solo = ranked?.queueMap?.RANKED_SOLO_5x5;
	const level = summoner?.summonerLevel ?? 0;
	const look = edited ?? {
		icon: summoner?.profileIconId ?? 0,
		crest: crestFromId(summary?.crestId),
		prestige: prestigeTheme(summary?.prestigeCrestBorderLevel ?? level),
		tier: solo?.previousSeasonEndTier || solo?.tier || "",
		banner: summary?.bannerId ?? "1",
		title: summary?.title?.itemId ? String(summary.title.itemId) : "",
		titleName: summary?.title?.name ?? "",
		skin,
		level
	};
	const [splashUrl, setSplashUrl] = d(null);
	A(() => {
		let live = true;
		lcu.game.splash(look.skin || void 0).then((u) => live && setSplashUrl(u));
		return () => void (live = false);
	}, [lcu, look.skin]);
	const splash = useDecoded(splashUrl);
	const games = (solo?.wins ?? 0) + (solo?.losses ?? 0);
	const line = [level ? `${t("level")} ${level}` : "", games ? `${Math.round((solo.wins ?? 0) / games * 100)}${t("winRateSuffix")}` : ""].filter(Boolean).join(" · ");
	return u("section", {
		class: "rlc-profile",
		"data-tab": tab,
		"data-sheet": sheet && !leaving ? "true" : void 0,
		"data-decay": own && decayAlerts(ranked).length ? "true" : void 0,
		...profileLook(own),
		children: [
			u("div", {
				class: "rlc-pf-bg",
				style: splash ? { backgroundImage: `url("${splash}")` } : void 0
			}),
			u("nav", {
				class: "rlc-tabs-text",
				children: TABS.map(([k, label]) => u("button", {
					type: "button",
					"aria-current": (leaving ?? tab) === k ? "page" : void 0,
					onClick: () => pick(k),
					children: t(label)
				}, k))
			}),
			tab === "summary" || sheet ? u("div", {
				class: "rlc-pf-showcase",
				children: [u(Badge, {
					look,
					banners,
					onEdit: own ? () => openDrawer("icon") : void 0,
					bare: true
				}), u("div", {
					class: "rlc-pf-who",
					children: [
						u("h1", {
							class: "rlc-pf-name",
							children: summoner?.gameName ?? ""
						}),
						look.titleName ? u("p", {
							class: "rlc-pf-title",
							children: look.titleName
						}) : null,
						u("p", {
							class: "rlc-pf-line",
							children: [
								u(Rank$1, {
									puuid,
									queue: "RANKED_SOLO_5x5"
								}),
								line ? u("span", { children: line }) : null,
								u(Safe, { children: own ? u(DecayAlert, {
									stats: ranked,
									onOpen: () => (leaving ?? tab) !== "ranked" && pick("ranked")
								}) : null })
							]
						})
					]
				})]
			}) : null,
			sheet ? u(HistorySheet, {
				label: t(tab === "ranked" ? "profileRanked" : "profileHistory"),
				leaving: !!leaving,
				onLeave: () => !drawer.open && setLeaving("summary"),
				onClosed: () => {
					setTab(leaving ?? "summary");
					setLeaving(null);
				},
				children: tab === "ranked" ? u(RankedFile, {
					puuid,
					stats: ranked,
					queues: lcu.queues.value.data ?? [],
					own
				}) : u(History, {
					lcu,
					puuid,
					ranked
				})
			}, tab) : null,
			tab === "mastery" ? u(Mastery, {
				lcu,
				puuid
			}) : null,
			u(Safe, {
				reset: tab,
				children: tab === "soloq" ? u(SoloQ, {
					lcu,
					puuid,
					entry: solo ?? null,
					own
				}) : null
			}),
			u(Safe, { children: u(DossierBox, { puuid }) }),
			own ? u(x, { children: [u(CustomizeDrawer, {
				open: drawer.open,
				tab: drawer.tab,
				onTab: (tab) => setDrawer({
					open: true,
					tab
				}),
				onClose: closeDrawer,
				icon: look.icon,
				onIcon: (icon) => setEdited({
					...look,
					icon
				})
			}), u("button", {
				type: "button",
				class: "ef-pf-customize",
				onClick: () => drawer.open ? closeDrawer() : openDrawer("bg"),
				children: "Customize"
			})] }) : null
		]
	});
}
function HistorySheet({ label, leaving, onLeave, onClosed, children }) {
	const ref = T(null);
	const close = useDrawerClose(ref, onClosed);
	A(() => void (leaving && close()), [leaving]);
	useEscape(onLeave);
	return u("div", {
		ref,
		class: "rlc-pf-sheet",
		role: "region",
		"aria-label": label,
		children
	});
}
function GameSwitch({ menu }) {
	const [open, setOpen] = d(false);
	const box = T(null);
	const hasMenu = !!menu && menu.options.length > 1;
	const index = menu ? Math.max(0, menu.options.findIndex(([v]) => v === menu.value)) : 0;
	const picked = menu && index > 0 ? t(menu.options[index][1]) : "";
	return u("div", {
		class: "rlc-pf-gamebox",
		ref: box,
		children: [u("div", {
			class: "rlc-pf-game",
			role: "group",
			"aria-label": t("pfTftGame"),
			children: u("button", {
				type: "button",
				"aria-pressed": true,
				"aria-haspopup": hasMenu ? "listbox" : void 0,
				"aria-expanded": hasMenu ? open : void 0,
				onClick: () => hasMenu && setOpen(!open),
				children: [
					t("pfTftLol"),
					picked ? u("small", { children: picked }) : null,
					hasMenu ? u("svg", {
						class: "rlc-pf-caret",
						viewBox: "0 0 10 6",
						"aria-hidden": "true",
						children: u("path", { d: "M1 1l4 4 4-4" })
					}) : null
				]
			})
		}), open && menu ? u(PillMenu, {
			box,
			options: menu.options.map(([v, label]) => [v, t(label)]),
			value: menu.value,
			onPick: menu.onChange,
			onClose: () => setOpen(false)
		}) : null]
	});
}
function History({ lcu, puuid, ranked }) {
	const head = (menu) => u(GameSwitch, { menu });
	const icons = useIcons(lcu);
	const [games, setGames] = d([]);
	const [filter, setFilter] = d("all");
	const [open, setOpen] = d(null);
	const [loading, setLoading] = d(true);
	A(() => {
		let live = true;
		setLoading(true);
		getJson(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches`).then((r) => {
			if (!live) return;
			setLoading(false);
			setGames(r?.games?.games ?? []);
		});
		return () => void (live = false);
	}, [puuid]);
	const queueName = (id) => lcu.queues.value.data?.find((q) => q.id === id)?.name ?? "";
	if (open) return u(MatchDetail, {
		lcu,
		puuid,
		gameId: open.gameId,
		originY: open.originY,
		onBack: () => setOpen(null)
	});
	const days = byDay(games.filter((g) => inFilter(g.queueId, filter)));
	const dec = new Intl.NumberFormat(locale(), {
		maximumFractionDigits: 1,
		minimumFractionDigits: 1
	});
	return u("div", {
		class: "rlc-pf-feedwrap",
		children: [u("div", {
			class: "rlc-mh",
			children: [head({
				options: FILTERS,
				value: filter,
				onChange: (f) => setFilter(f)
			}), u("div", {
				class: "rlc-mh-list",
				children: [
					days.map((d) => u("section", {
						class: "rlc-pf-day",
						children: [u("header", {
							class: "rlc-pf-dayhead",
							children: [u("h3", { children: d.label }), u("small", {
								class: "rlc-pf-tally",
								children: (() => {
									const w = d.games.filter((g) => mine(g, puuid)?.stats.win).length;
									return t("pfTally").replace("{w}", String(w)).replace("{l}", String(d.games.length - w));
								})()
							})]
						}), u("div", { children: d.games.map((g) => {
							const p = mine(g, puuid);
							const champ = icons.champions.get(p?.championId ?? 0);
							const lane = laneOf$1(g, p);
							return u("button", {
								type: "button",
								class: "rlc-mh-row",
								"data-win": p?.stats.win ? "true" : "false",
								onClick: (e) => setOpen({
									gameId: g.gameId,
									originY: e.currentTarget.offsetTop
								}),
								children: [
									u(RowSplash, {
										splash: lcu.game.splash,
										championId: p?.championId
									}),
									u("span", {
										class: "rlc-mh-champ",
										children: [champ?.icon ? u("img", {
											src: champ.icon,
											alt: champ.name,
											title: champ.name
										}) : u("span", { class: "rlc-mh-icon" }), num(p, "champLevel") ? u("b", {
											class: "rlc-md-lvl",
											children: num(p, "champLevel")
										}) : null]
									}),
									p ? u(Loadout, {
										icons,
										p
									}) : u("span", {}),
									u("span", {
										class: "rlc-mh-result",
										children: [u("b", { children: p?.stats.win ? t("victory") : t("defeat") }), u("span", {
											class: "rlc-mh-meta",
											children: [queueName(g.queueId), lane ? t(lane) : ""].filter(Boolean).join(" · ")
										})]
									}),
									u("span", {
										class: "rlc-mh-score",
										children: [u("span", {
											class: "rlc-mh-kda",
											children: p ? kda(p) : ""
										}), u("small", {
											class: "rlc-mh-ratio",
											children: num(p, "deaths") ? `${dec.format(kdaRatio(p))} ${t("kda")}` : t("kdaPerfect")
										})]
									}),
									u("span", {
										class: "rlc-mh-cs",
										children: [u("span", { children: `${p ? cs(p) : 0} CS` }), u("small", { children: `${dec.format((p ? cs(p) : 0) / Math.max(1, g.gameDuration / 60))}/min` })]
									}),
									p ? u(ItemSlots, {
										icons,
										p
									}) : u("span", {}),
									u("small", {
										class: "rlc-mh-time",
										children: formatClock(g.gameDuration)
									})
								]
							}, g.gameId);
						}) })]
					}, d.label)),
					loading ? u(Loader, {
						small: true,
						label: t("mhLoading")
					}) : null,
					!loading && !days.length ? u("p", {
						class: "rlc-muted",
						children: t("profNoGames")
					}) : null
				]
			})]
		}), u("aside", {
			class: "rlc-pf-aside",
			children: [
				u(EloPanel, { ranked }),
				u(RolesPanel, {
					games,
					puuid
				}),
				u(KdaPanel, {
					games,
					puuid
				})
			]
		})]
	});
}
function EloPanel({ ranked, queues = QUEUES.slice(0, 3) }) {
	return u("div", {
		class: "rlc-pf-panel",
		children: [u("h4", { children: t("profEloByQueue") }), queues.map(([q, label]) => {
			const e = ranked?.queueMap?.[q];
			const tier = tierLabel(e?.tier, e?.division);
			const lp = e?.leaguePoints ?? 0;
			return u("div", {
				class: "rlc-pf-elo",
				children: [
					tier ? u("img", {
						src: crestUrl(e.tier),
						alt: ""
					}) : u("span", {}),
					u("b", { children: tier || t("unranked") }),
					u("small", { children: tier ? `${t(label)} · ${lp} ${t("lp")}` : t(label) }),
					u("span", {
						class: "rlc-pf-bar",
						children: u("i", { style: { width: `${tier ? Math.min(100, lp) : 0}%` } })
					})
				]
			}, q);
		})]
	});
}
function RowSplash({ splash, championId }) {
	const [src, setSrc] = d(null);
	A(() => {
		setSrc(null);
		if (!championId) return;
		let live = true;
		splash(championId * 1e3).then((u) => live && setSrc(u));
		return () => void (live = false);
	}, [championId, splash]);
	return src ? u("img", {
		class: "rlc-mh-art",
		src,
		alt: "",
		loading: "lazy",
		decoding: "async"
	}) : null;
}
function RolesPanel({ games, puuid }) {
	const by = new Map();
	for (const g of games) {
		const p = mine(g, puuid);
		const lane = laneOf$1(g, p);
		if (!lane) continue;
		const r = by.get(lane) ?? {
			n: 0,
			w: 0
		};
		r.n++;
		if (p?.stats.win) r.w++;
		by.set(lane, r);
	}
	const total = [...by.values()].reduce((s, r) => s + r.n, 0);
	if (!total) return null;
	return u("div", {
		class: "rlc-pf-panel",
		children: [u("h4", { children: [u("span", { children: t("profRoles") }), u("span", { children: `${total} ${t("profGames")}` })] }), u("div", {
			class: "rlc-pf-roles",
			children: [
				u("small", {}),
				u("small", { children: t("profColGames") }),
				u("small", { children: t("profColWins") }),
				[...by.entries()].sort((a, b) => b[1].n - a[1].n).map(([lane, r]) => [
					u("span", { children: t(lane) }, `${lane}n`),
					u("span", {
						class: "rlc-pf-bar",
						title: pct(r.n, total),
						children: u("i", { style: { width: pct(r.n, total) } })
					}, `${lane}b`),
					u("span", {
						class: "rlc-muted",
						children: pct(r.w, r.n)
					}, `${lane}w`)
				])
			]
		})]
	});
}
function KdaPanel({ games, puuid }) {
	if (games.length < 2) return null;
	const ps = games.map((g) => mine(g, puuid)).reverse();
	const values = ps.map(kdaRatio);
	const sum = (k) => ps.reduce((s, p) => s + num(p, k), 0);
	const avg = (sum("kills") + sum("assists")) / Math.max(1, sum("deaths"));
	const top = Math.max(6, ...values);
	const w = 200;
	const h = 48;
	const y = (v) => (44 - Math.min(v, top) / top * 40).toFixed(1);
	const dec = new Intl.NumberFormat(locale(), {
		maximumFractionDigits: 1,
		minimumFractionDigits: 1
	});
	return u("div", {
		class: "rlc-pf-panel",
		children: [u("h4", { children: [u("span", { children: `${t("kda")} · ${t("profLast")} ${games.length}` }), u("span", { children: `${t("profAverage")} ${dec.format(avg)}` })] }), u("svg", {
			class: "rlc-pf-kda",
			viewBox: `0 0 ${w} ${h}`,
			preserveAspectRatio: "none",
			role: "img",
			"aria-label": `${t("kda")}: ${values.map((v) => dec.format(v)).join(", ")}`,
			children: [u("line", {
				x1: "0",
				x2: w,
				y1: y(avg),
				y2: y(avg)
			}), u("polyline", { points: values.map((v, i) => `${(4 + i * 192 / (values.length - 1)).toFixed(1)},${y(v)}`).join(" ") })]
		})]
	});
}
function useIcons(lcu) {
	const champions = useChampions(lcu);
	const [rest, setRest] = d({
		items: new Map(),
		spells: new Map(),
		runes: new Map()
	});
	A(() => {
		let live = true;
		Promise.all([
			lcu.game.items(),
			lcu.game.spells(),
			perks()
		]).then(([items, spells, runes]) => live && setRest({
			items,
			spells,
			runes
		}));
		return () => void (live = false);
	}, [lcu]);
	return {
		champions,
		...rest
	};
}
function Loadout({ icons, p }) {
	const s1 = icons.spells.get(p.spell1Id ?? 0);
	const s2 = icons.spells.get(p.spell2Id ?? 0);
	const runes = num(p, "perk0") > 0;
	const keystone = icons.runes.get(num(p, "perk0"));
	const sub = icons.runes.get(num(p, "perkSubStyle"));
	return u("div", {
		class: "rlc-md-loadout",
		"data-runes": runes ? void 0 : "false",
		children: [
			icon(s1?.icon, "rlc-md-spell", s1?.name),
			runes ? icon(keystone?.icon, "rlc-md-rune", keystone?.name) : null,
			icon(s2?.icon, "rlc-md-spell", s2?.name),
			runes ? icon(sub?.icon, "rlc-md-rune", sub?.name) : null
		]
	});
}
function ItemSlots({ icons, p }) {
	return u("div", {
		class: "rlc-md-items",
		children: [
			0,
			1,
			2,
			3,
			4,
			5,
			6
		].map((s) => {
			const src = icons.items.get(num(p, `item${s}`));
			return src ? u("img", {
				class: "rlc-md-item",
				src,
				alt: "",
				"data-slot": s
			}, s) : u("span", {
				class: "rlc-md-item",
				"data-slot": s
			}, s);
		})
	});
}
function MatchDetail({ lcu, puuid, gameId, originY, onBack }) {
	const icons = useIcons(lcu);
	const game = useFetched(`/lol-match-history/v1/games/${gameId}`);
	const [tab, setTab] = d("board");
	const timeline = useFetched(tab === "charts" ? `/lol-match-history/v1/game-timelines/${gameId}` : null);
	const n = new Intl.NumberFormat(locale());
	const me = game ? mine(game, puuid) : void 0;
	const champ = (p) => icons.champions.get(p?.championId ?? 0);
	const [reporting, setReporting] = d(null);
	const [reported, markReported] = useReported(game?.gameId);
	const menuFor = (p) => {
		const who = game?.participantIdentities.find((x) => x.participantId === p.participantId)?.player;
		if (!game || !who?.puuid || who.puuid === lcu.chatMe.value.data?.puuid) return null;
		const target = {
			puuid: who.puuid,
			summonerId: who.summonerId ?? 0,
			name: playerName(game, p.participantId)
		};
		const report = canReportFromHistory(game.gameCreation) && !reported.has(who.puuid) ? () => setReporting(target) : void 0;
		return u(PlayerMenu, {
			lcu,
			target,
			invite: "lobby",
			onReport: report
		});
	};
	return u("div", {
		class: "rlc-md",
		style: { "--rlc-origin-y": `${originY}px` },
		children: [
			u("div", {
				class: "rlc-md-top",
				children: [u("button", {
					type: "button",
					class: "rlc-button rlc-md-back",
					"data-variant": "pill",
					onClick: onBack,
					children: t("backToHistory")
				}), game ? u("nav", {
					class: "rlc-tabs-text rlc-md-tabs",
					children: DETAIL_TABS.map(([k, label]) => u("button", {
						type: "button",
						"aria-current": tab === k ? "page" : void 0,
						onClick: () => setTab(k),
						children: t(label)
					}, k))
				}) : null]
			}),
			game ? u(x, { children: [
				u("h2", {
					class: "rlc-md-result",
					children: me?.stats.win ? t("victory") : t("defeat")
				}),
				u("div", {
					class: "rlc-md-meta",
					children: [u("p", {
						class: "rlc-muted",
						children: `${champ(me)?.name ?? ""} · ${lcu.queues.value.data?.find((q) => q.id === game.queueId)?.name ?? ""} · ${formatClock(game.gameDuration)}`
					}), u(ReplayButton, {
						game: {
							gameId: game.gameId,
							queueId: game.queueId,
							gameType: game.gameType ?? "MATCHED_GAME",
							gameVersion: game.gameVersion,
							gameCreation: game.gameCreation,
							gameDuration: game.gameDuration
						},
						where: "match-history"
					})]
				}),
				tab === "board" ? u(Board, {
					game,
					me,
					icons,
					menuFor,
					lcu
				}) : null,
				tab === "stats" ? u("table", {
					class: "rlc-md-team rlc-md-stats",
					children: [u("thead", { children: u("tr", { children: [
						u("th", {}),
						u("th", { children: t("damage") }),
						u("th", { children: t("gold") }),
						u("th", { children: t("vision") }),
						u("th", { children: t("farm") }),
						u("th", { children: t("objectives") })
					] }) }), u("tbody", { children: game.participants.map((p) => u("tr", {
						"data-me": p === me ? "true" : void 0,
						"data-team": p.teamId,
						children: [
							u("td", { children: u("span", {
								class: "rlc-md-who",
								children: [champ(p)?.icon ? u("img", {
									class: "rlc-md-mini",
									src: champ(p).icon,
									alt: ""
								}) : u("span", { class: "rlc-md-mini" }), playerName(game, p.participantId)]
							}) }),
							u("td", { children: n.format(damageOf(p)) }),
							u("td", { children: n.format(num(p, "goldEarned")) }),
							u("td", { children: n.format(num(p, "visionScore")) }),
							u("td", { children: n.format(cs(p)) }),
							u("td", { children: n.format(num(p, "damageDealtToObjectives")) })
						]
					}, p.participantId)) })]
				}) : null,
				tab === "charts" ? u(MatchCharts, {
					game,
					timeline,
					me,
					icons
				}) : null,
				u(Safe, {
					reset: tab,
					children: tab === "report" ? u(HistoryReport, {
						game,
						gameId,
						puuid
					}) : null
				})
			] }) : u(Loader, { label: t("mhLoading") }),
			reporting && game ? u(ReportDialog, {
				gameId: game.gameId,
				target: reporting,
				from: "history",
				onSent: () => {
					markReported(reporting.puuid);
					setReporting(null);
				},
				onClose: () => setReporting(null)
			}) : null
		]
	});
}
function Board({ game, me, icons, menuFor, lcu }) {
	const n = new Intl.NumberFormat(locale());
	const dec = new Intl.NumberFormat(locale(), {
		maximumFractionDigits: 1,
		minimumFractionDigits: 1
	});
	const minutes = Math.max(1, game.gameDuration / 60);
	const maxDamage = Math.max(1, ...game.participants.map(damageOf));
	return u(x, { children: TEAMS.map(([teamId, label]) => {
		const team = game.participants.filter((p) => p.teamId === teamId);
		if (!team.length) return null;
		const total = (key) => team.reduce((s, p) => s + num(p, key), 0);
		return u("table", {
			class: "rlc-md-team rlc-md-board",
			"data-team": teamId,
			children: [
				u("colgroup", { children: COLS.map((c) => u("col", { "data-col": c }, c)) }),
				u("thead", { children: u("tr", { children: [
					u("th", {
						colSpan: 3,
						children: [u("span", {
							class: "rlc-md-side",
							children: t(label)
						}), u("span", {
							class: "rlc-md-outcome",
							children: team[0].stats.win ? t("victory") : t("defeat")
						})]
					}),
					u("th", { children: `${total("kills")}/${total("deaths")}/${total("assists")}` }),
					u("th", { children: t("farm") }),
					u("th", { children: t("mdItems") }),
					u("th", { children: t("gold") }),
					u("th", { children: t("damage") })
				] }) }),
				u("tbody", { children: team.map((p) => {
					const ch = icons.champions.get(p.championId);
					return u("tr", {
						"data-me": p === me ? "true" : void 0,
						children: [
							u("td", {
								class: "rlc-md-champcell",
								children: [icon(ch?.icon, "rlc-md-champ", ch?.name), num(p, "champLevel") ? u("b", {
									class: "rlc-md-lvl",
									children: num(p, "champLevel")
								}) : null]
							}),
							u("td", { children: u(Loadout, {
								icons,
								p
							}) }),
							u("td", {
								class: "rlc-md-name",
								children: [
									(() => {
										const who = game.participantIdentities.find((x) => x.participantId === p.participantId)?.player;
										const name = u("span", { children: playerName(game, p.participantId) });
										return lcu && who?.puuid ? u(PlayerHover, {
											lcu,
											player: {
												puuid: who.puuid,
												name: playerName(game, p.participantId),
												tag: who.tagLine,
												icon: who.profileIcon
											},
											children: name
										}) : name;
									})(),
									u("small", { children: ch?.name ?? "" }),
									menuFor?.(p)
								]
							}),
							u("td", { children: kda(p) }),
							u("td", {
								class: "rlc-md-cs",
								children: [u("span", { children: n.format(cs(p)) }), u("small", { children: `${dec.format(cs(p) / minutes)}/min` })]
							}),
							u("td", { children: u(ItemSlots, {
								icons,
								p
							}) }),
							u("td", { children: n.format(num(p, "goldEarned")) }),
							u("td", {
								class: "rlc-md-dmg",
								children: [u("span", { children: n.format(damageOf(p)) }), u("span", {
									class: "rlc-md-fill",
									style: { width: `${damageOf(p) / maxDamage * 100}%` }
								})]
							})
						]
					}, p.participantId);
				}) })
			]
		}, teamId);
	}) });
}
function Mastery({ lcu, puuid }) {
	const champions = useChampions(lcu);
	const list = useFetched(`/lol-champion-mastery/v1/${encodeURIComponent(puuid)}/champion-mastery`) ?? [];
	const [sort, setSort] = d("points");
	const [query, setQuery] = d("");
	const n = new Intl.NumberFormat(locale(), { notation: "compact" });
	const name = (id) => champions.get(id)?.name ?? String(id);
	const q = query.trim().toLowerCase();
	const total = list.reduce((sum, m) => sum + m.championPoints, 0);
	const shown = list.filter((m) => !q || name(m.championId).toLowerCase().includes(q)).sort((a, b) => sort === "points" ? b.championPoints - a.championPoints : sort === "level" ? b.championLevel - a.championLevel || b.championPoints - a.championPoints : sort === "recent" ? (b.lastPlayTime ?? 0) - (a.lastPlayTime ?? 0) : name(a.championId).localeCompare(name(b.championId)));
	return u("div", {
		class: "rlc-ms",
		children: [u("div", {
			class: "rlc-chip-row",
			children: [
				u("input", {
					type: "search",
					class: "rlc-input",
					placeholder: t("searchChampion"),
					"aria-label": t("searchChampion"),
					value: query,
					onInput: (e) => setQuery(e.currentTarget.value)
				}),
				SORTS.map(([s, label]) => u("button", {
					type: "button",
					class: "rlc-queue-chip",
					"aria-pressed": sort === s,
					onClick: () => setSort(s),
					children: t(label)
				}, s)),
				u("span", {
					class: "rlc-ms-sum",
					children: `${list.length} ${t("colStatChampions")} · ${n.format(total)} ${t("pgPoints")}`
				})
			]
		}), u("div", {
			class: "rlc-ms-grid",
			children: shown.map((m) => u("div", {
				class: "rlc-ms-champ",
				"aria-label": name(m.championId),
				title: name(m.championId),
				children: [
					u("span", {
						class: "rlc-ms-ring",
						"data-tier": m.championLevel >= 10 ? "high" : m.championLevel >= 5 ? "mid" : "low",
						children: [champions.get(m.championId)?.icon ? u("img", {
							src: champions.get(m.championId).icon,
							alt: ""
						}) : null, u("b", { children: m.championLevel })]
					}),
					u("span", { children: name(m.championId) }),
					u("small", { children: n.format(m.championPoints) }),
					m.championPointsUntilNextLevel ? u("span", {
						class: "rlc-ms-bar",
						title: `${n.format(m.championPointsUntilNextLevel)} → ${m.championLevel + 1}`,
						children: u("i", { style: { width: `${Math.round(100 * (m.championPointsSinceLastLevel ?? 0) / ((m.championPointsSinceLastLevel ?? 0) + m.championPointsUntilNextLevel))}%` } })
					}) : null
				]
			}, m.championId))
		})]
	});
}
var TABS, FILTERS, pct, DETAIL_TABS, cs, damageOf, TEAMS, COLS, icon, QUEUES, SORTS;
function init_Profile() {
	return (init_Profile = __esmMin((() => {
		init_Loader();
		init_hooks();
		init_i18n();
		init_PillMenu();
		init_Rank();
		init_opgg();
		init_useDecoded();
		init_useEscape();
		init_Modes();
		init_format$1();
		init_data();
		init_look();
		init_Identity();
		init_Customize();
		init_ProfileFile();
		init_FieldReport();
		init_Ranked();
		init_SoloQ();
		init_MatchCharts();
		init_PlayerHover();
		init_ReplayButton();
		init_Report();
		init_Boundary();
		init_jsxRuntime();
		TABS = [
			["summary", "profileSummary"],
			["history", "profileHistory"],
			["ranked", "profileRanked"],
			["mastery", "profileMastery"],
			["soloq", "profileSoloQ"]
		];
		FILTERS = [
			["all", "filterAll"],
			["ranked", "filterRanked"],
			["normal", "filterNormal"],
			["aram", "filterAram"]
		];
		pct = (a, b) => `${Math.round(a / Math.max(1, b) * 100)}%`;
		DETAIL_TABS = [
			["board", "mdBoard"],
			["stats", "mdStats"],
			["charts", "mdCharts"],
			["report", "mdReport"]
		];
		cs = (p) => num(p, "totalMinionsKilled") + num(p, "neutralMinionsKilled");
		damageOf = (p) => num(p, "totalDamageDealtToChampions");
		TEAMS = [[100, "mdBlueTeam"], [200, "mdRedTeam"]];
		COLS = [
			"champ",
			"loadout",
			"name",
			"kda",
			"cs",
			"items",
			"gold",
			"damage"
		];
		icon = (src, cls, name = "") => src ? u("img", {
			class: cls,
			src,
			alt: name,
			title: name || void 0
		}) : u("span", { class: cls });
		QUEUES = [["RANKED_SOLO_5x5", "rankedSolo"], ["RANKED_FLEX_SR", "rankedFlex"]];
		SORTS = [
			["points", "sortPoints"],
			["level", "sortLevel"],
			["recent", "sortRecent"],
			["name", "sortName"]
		];
	})))();
}

export { useFetched as a, init_MatchCharts as c, PlayerMenu as d, ReportDialog as f, init_Profile as i, FieldReport as l, useReported as m, Profile_exports as n, useIcons as o, init_Report as p, icon as r, MatchCharts as s, Board as t, init_FieldReport as u };