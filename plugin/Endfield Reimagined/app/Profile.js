import { n as __exportAll, t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { c as A, d as T, f as b, m as init_hooks, n as u, p as d, t as init_jsxRuntime, u as P, v as W$1, x, y as init_preact } from "./vendor.js";
import { E as openProfile, T as init_nav } from "./shell.js";
import { l as init_request, o as init_opgg, s as withLosses, u as request } from "./lcu.js";
import { D as Loader, E as useAction, O as init_Loader, T as init_useAction, b as useEscape, f as init_useDecoded, g as init_Rank, h as crestUrl, m as Rank, p as useDecoded, v as statsOf, y as init_useEscape } from "./ui.js";
import { a as kda, c as mine, f as perks, i as init_data, l as niceStep, m as tierLabel, n as getJson, o as kdaRatio, p as playerName, r as inFilter, s as laneOf, t as byDay, u as num } from "./screens-profile.js";
import { a as init_MemberMenu, c as formatClock, i as MemberMenu, l as init_format } from "./screens-lobby.js";
import { a as init_Modes, l as queueLabel, o as useDrawerClose, s as init_queues } from "./screens-modes.js";
import { A as dec, C as init_walls, E as wallUrl, F as profileIcon, I as signed$1, L as two, M as int, O as champIcon, P as pct$1, T as wallThumb, _ as init_opgg$1, c as profilePrefs, d as Empty, f as Scan, g as init_data$1, h as dossier, j as init_format$1, k as clock, l as setProfilePrefs, m as init_Dossier, p as ago, s as init_prefs, u as DossierPanels, v as opggSolo, w as useWalls } from "./endfield.js";
import { b as useBanner, h as init_FriendCard, y as profileIcon$1 } from "./screens-social.js";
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

function ReplayButton({ game, where }) {
	const [config, setConfig] = d(null);
	const [meta, setMeta] = d(null);
	const [tick, setTick] = d(0);
	const componentType = `replay-button_${where}`;
	A(() => {
		let live = true;
		setMeta(null);
		(async () => {
			const c = await getJson(`${BASE}/v1/configuration`);
			if (!live) return;
			setConfig(c);
			if (!c?.isReplaysEnabled) return;
			const body = {
				gameVersion: game.gameVersion || c.gameVersion || "unknown_version",
				gameType: game.gameType,
				queueId: game.queueId
			};
			if (game.gameCreation && game.gameDuration) body.gameEnd = game.gameCreation + game.gameDuration;
			await request("POST", `${BASE}/v2/metadata/${game.gameId}/create`, body).catch(() => {});
			if (live) setTick((n) => n + 1);
		})();
		return () => void (live = false);
	}, [game.gameId]);
	A(() => {
		if (!tick) return;
		let live = true;
		getJson(`${BASE}/v1/metadata/${game.gameId}`).then((m) => live && setMeta(m));
		return () => void (live = false);
	}, [tick, game.gameId]);
	A(() => {
		if (!meta || !BUSY.includes(meta.state)) return;
		const timer = setTimeout(() => setTick((n) => n + 1), REPLAY_POLL_MS);
		return () => clearTimeout(timer);
	}, [meta]);
	if (!config?.isReplaysEnabled) return null;
	if (where === "match-history" && config.isReplaysForMatchHistoryEnabled === false) return null;
	if (where === "end-of-game" && config.isReplaysForEndOfGameEnabled === false) return null;
	const state = meta?.state ?? "checking";
	const blockedWatch = config.isPatching || config.isInTournament || config.isPlayingGame || config.isPlayingReplay;
	const run = (path) => {
		request("POST", `${BASE}/v1/rofls/${game.gameId}/${path}`, { componentType }).catch(() => {}).then(() => setTick((n) => n + 1));
	};
	const progress = state === "downloading" && typeof meta?.downloadProgress === "number" && meta.downloadProgress >= 0 && meta.downloadProgress <= 100 ? Math.round(meta.downloadProgress) : null;
	const label = progress !== null ? `${t("rpyDownloading")} ${progress}%` : t(LABEL[state]);
	const action = state === "download" || state === "retryDownload" ? config.isPatching ? null : () => run("download") : state === "watch" && !blockedWatch ? () => run("watch") : null;
	return u("button", {
		type: "button",
		class: "rlc-button rlc-replay",
		"data-variant": "pill",
		"data-state": state,
		disabled: !action,
		title: label,
		onClick: () => action?.(),
		children: [
			u("svg", {
				viewBox: "0 0 24 24",
				width: "14",
				height: "14",
				"aria-hidden": "true",
				children: state === "watch" ? u("path", {
					fill: "currentColor",
					d: "M8 5v14l11-7z"
				}) : u("path", {
					fill: "currentColor",
					d: "M12 3v10.6l3.3-3.3 1.4 1.4L12 16.4l-4.7-4.7 1.4-1.4 3.3 3.3V3zM5 19h14v2H5z"
				})
			}),
			u("span", { children: label }),
			progress !== null ? u("i", {
				class: "rlc-replay-bar",
				style: { width: `${progress}%` },
				"aria-hidden": "true"
			}) : null
		]
	});
}
var BASE, REPLAY_POLL_MS, BUSY, LABEL;
function init_ReplayButton() {
	return (init_ReplayButton = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_data();
		init_jsxRuntime();
		BASE = "/lol-replays";
		REPLAY_POLL_MS = 1e3;
		BUSY = [
			"checking",
			"found",
			"downloading"
		];
		LABEL = {
			checking: "rpyChecking",
			found: "rpyChecking",
			download: "rpyDownload",
			retryDownload: "rpyRetry",
			downloading: "rpyDownloading",
			watch: "rpyWatch",
			incompatible: "rpyIncompatible",
			missingOrExpired: "rpyExpired",
			lost: "rpyLost",
			error: "rpyError",
			unsupported: "rpyUnsupported"
		};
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
		init_format$1();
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

function soloGames(games, puuid) {
	return games.filter((g) => g.queueId === 420 && g.gameDuration >= REMAKE_SECONDS).map((g) => {
		const p = mine(g, puuid);
		if (!p) return null;
		return {
			id: g.gameId,
			created: g.gameCreation,
			minutes: Math.max(1, g.gameDuration / 60),
			win: p.stats.win === true,
			champ: p.championId,
			lane: laneOf(g, p),
			side: p.teamId,
			k: num(p, "kills"),
			d: num(p, "deaths"),
			a: num(p, "assists"),
			cs: num(p, "totalMinionsKilled") + num(p, "neutralMinionsKilled"),
			gold: num(p, "goldEarned"),
			dmg: num(p, "totalDamageDealtToChampions"),
			taken: num(p, "totalDamageTaken"),
			vision: num(p, "visionScore"),
			firstBlood: !!(p.stats.firstBloodKill || p.stats.firstBloodAssist),
			firstTower: !!(p.stats.firstTowerKill || p.stats.firstTowerAssist),
			dmgPhys: num(p, "physicalDamageDealtToChampions"),
			dmgMagic: num(p, "magicDamageDealtToChampions"),
			dmgTrue: num(p, "trueDamageDealtToChampions"),
			takenPhys: num(p, "physicalDamageTaken"),
			takenMagic: num(p, "magicalDamageTaken"),
			takenTrue: num(p, "trueDamageTaken"),
			mitigated: num(p, "damageSelfMitigated"),
			heal: num(p, "totalHeal"),
			cc: num(p, "timeCCingOthers"),
			objDmg: num(p, "damageDealtToObjectives"),
			turretDmg: num(p, "damageDealtToTurrets"),
			wards: num(p, "wardsPlaced"),
			wardKills: num(p, "wardsKilled"),
			controlWards: num(p, "visionWardsBoughtInGame"),
			turrets: num(p, "turretKills")
		};
	}).filter((g) => g !== null).sort((a, b) => b.created - a.created);
}
async function loadSoloGames(puuid, onPage) {
	const seen = new Set();
	const all = [];
	let begin = 0;
	while (all.length < 300) {
		const list = (await getJson(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=${begin}&endIndex=${begin + 20}`))?.games?.games ?? [];
		const fresh = list.filter((g) => !seen.has(g.gameId));
		if (!fresh.length) break;
		for (const g of fresh) {
			seen.add(g.gameId);
			all.push(g);
		}
		const solo = soloGames(all, puuid);
		if (solo.length >= 100) break;
		onPage?.(solo);
		begin += list.length;
	}
	return soloGames(all, puuid).slice(0, 100);
}
function averages(games) {
	if (!games.length) return null;
	const n = games.length;
	return {
		k: sum(games, (g) => g.k) / n,
		d: sum(games, (g) => g.d) / n,
		a: sum(games, (g) => g.a) / n,
		kda: kdaOf(games),
		csMin: perMin(games, (g) => g.cs),
		goldMin: perMin(games, (g) => g.gold),
		dmgMin: perMin(games, (g) => g.dmg),
		takenMin: perMin(games, (g) => g.taken),
		visionMin: perMin(games, (g) => g.vision),
		dmgPerGold: sum(games, (g) => g.dmg) / Math.max(1, sum(games, (g) => g.gold)),
		conv: sum(games, (g) => g.dmg) / Math.max(1, sum(games, (g) => g.taken)),
		minutes: sum(games, (g) => g.minutes) / n
	};
}
function damageProfile(games) {
	if (!games.length || !sum(games, (g) => g.dmg) || !sum(games, (g) => g.taken)) return null;
	return {
		conv: sum(games, (g) => g.dmg) / sum(games, (g) => g.taken),
		perLife: sum(games, (g) => g.dmg) / sum(games, (g) => g.d + 1),
		dealtMin: perMin(games, (g) => g.dmg),
		takenMin: perMin(games, (g) => g.taken),
		mitigatedMin: perMin(games, (g) => g.mitigated),
		healMin: perMin(games, (g) => g.heal),
		dealt: mixOf(games, (g) => g.dmgPhys, (g) => g.dmgMagic, (g) => g.dmgTrue),
		taken: mixOf(games, (g) => g.takenPhys, (g) => g.takenMagic, (g) => g.takenTrue)
	};
}
function utility(games) {
	if (!games.length) return null;
	const n = games.length;
	return {
		ccPerGame: sum(games, (g) => g.cc) / n,
		objMin: perMin(games, (g) => g.objDmg),
		turretMin: perMin(games, (g) => g.turretDmg),
		wardsMin: perMin(games, (g) => g.wards),
		wardKillsMin: perMin(games, (g) => g.wardKills),
		controlPerGame: sum(games, (g) => g.controlWards) / n,
		turretsPerGame: sum(games, (g) => g.turrets) / n
	};
}
function streakOf(games) {
	const first = games[0];
	if (!first) return null;
	let n = 0;
	while (n < games.length && games[n].win === first.win) n++;
	return {
		win: first.win,
		n
	};
}
function byRole(games) {
	const lanes = new Map();
	for (const g of games) if (g.lane) lanes.set(g.lane, [...lanes.get(g.lane) ?? [], g]);
	return [...lanes].map(([lane, list]) => ({
		...split(lane, list),
		lane,
		kda: kdaOf(list)
	})).sort((a, b) => b.games - a.games || b.wins - a.wins);
}
function byChampion(games, limit = 5) {
	const champs = new Map();
	for (const g of games) champs.set(g.champ, [...champs.get(g.champ) ?? [], g]);
	return [...champs].map(([id, list]) => ({
		...split(String(id), list),
		id,
		kda: kdaOf(list),
		csMin: perMin(list, (g) => g.cs)
	})).sort((a, b) => b.games - a.games || b.wins - a.wins).slice(0, limit);
}
function conditions(games) {
	return [
		[
			"blue",
			"BLUE SIDE",
			games.filter((g) => g.side === 100)
		],
		[
			"red",
			"RED SIDE",
			games.filter((g) => g.side === 200)
		],
		[
			"short",
			"UNDER 25 MIN",
			games.filter((g) => g.minutes < 25)
		],
		[
			"mid",
			"25–35 MIN",
			games.filter((g) => g.minutes >= 25 && g.minutes < 35)
		],
		[
			"long",
			"OVER 35 MIN",
			games.filter((g) => g.minutes >= 35)
		],
		[
			"fb",
			"IN FIRST BLOOD",
			games.filter((g) => g.firstBlood)
		],
		[
			"ft",
			"IN FIRST TOWER",
			games.filter((g) => g.firstTower)
		]
	].map(([key, label, list]) => ({
		...split(key, list),
		label
	})).filter((r) => r.games > 0);
}
function winsVsLosses(games) {
	const wins = averages(games.filter((g) => g.win));
	const losses = averages(games.filter((g) => !g.win));
	if (!wins || !losses) return [];
	return [
		{
			label: "KDA",
			win: wins.kda,
			loss: losses.kda,
			digits: 2
		},
		{
			label: "DMG ÷ TAKEN",
			win: wins.conv,
			loss: losses.conv,
			digits: 2
		},
		{
			label: "DEATHS",
			win: wins.d,
			loss: losses.d,
			lowerIsBetter: true,
			digits: 1
		},
		{
			label: "CS / MIN",
			win: wins.csMin,
			loss: losses.csMin,
			digits: 1
		},
		{
			label: "GOLD / MIN",
			win: wins.goldMin,
			loss: losses.goldMin,
			digits: 0
		},
		{
			label: "DMG / MIN",
			win: wins.dmgMin,
			loss: losses.dmgMin,
			digits: 0
		},
		{
			label: "VISION / MIN",
			win: wins.visionMin,
			loss: losses.visionMin,
			digits: 2
		}
	];
}
function lpTrend(games) {
	const ranked = games.filter((g) => g.lpChange !== null);
	if (!ranked.length) return null;
	const changes = ranked.map((g) => g.lpChange).reverse();
	return {
		games: ranked.length,
		net: changes.reduce((t, v) => t + v, 0),
		gain: mean(ranked.filter((g) => g.win).map((g) => g.lpChange)),
		loss: mean(ranked.filter((g) => !g.win).map((g) => g.lpChange)),
		changes
	};
}
function performance(games) {
	if (!games.length) return null;
	const rated = games.filter((g) => g.early || g.late);
	const words = new Map();
	for (const g of games) if (g.keyword) words.set(g.keyword, (words.get(g.keyword) ?? 0) + 1);
	const lobbies = new Map();
	for (const g of games) {
		if (!g.avgTier) continue;
		const key = `${g.avgTier.tier}:${g.avgTier.division ?? ""}`;
		const hit = lobbies.get(key) ?? {
			...g.avgTier,
			n: 0
		};
		hit.n++;
		lobbies.set(key, hit);
	}
	const lobby = [...lobbies.values()].sort((a, b) => b.n - a.n)[0];
	return {
		games: games.length,
		opScore: mean(games.map((g) => g.opScore)),
		opRank: mean(games.map((g) => g.opRank)),
		mvp: games.filter((g) => g.best && g.win).length,
		ace: games.filter((g) => g.best && !g.win).length,
		kp: mean(games.map((g) => g.kp)),
		dmgShare: mean(games.map((g) => g.dmgShare)),
		goldShare: mean(games.map((g) => g.goldShare)),
		visionShare: mean(games.map((g) => g.visionShare)),
		takenShare: mean(games.map((g) => g.takenShare)),
		deathShare: mean(games.map((g) => g.deathShare)),
		convRank: mean(games.map((g) => g.convRank)),
		lobbyConv: mean(games.map((g) => g.lobbyConv)),
		laneScore: mean(games.map((g) => g.laneScore)),
		strongEarly: rated.length ? rated.filter((g) => g.early === "UP").length / rated.length : null,
		strongLate: rated.length ? rated.filter((g) => g.late === "UP").length / rated.length : null,
		keywords: [...words].sort((a, b) => b[1] - a[1]).slice(0, 3),
		lobby: lobby ? {
			tier: lobby.tier,
			division: lobby.division
		} : null
	};
}
function ladder(t) {
	if (!t.tier) return null;
	const i = LADDER.indexOf(t.tier);
	if (i >= 0) return i * 400 + (4 - Math.min(4, Math.max(1, t.division ?? 4))) * 100 + Math.min(100, Math.max(0, t.lp ?? 0));
	return APEX$2.includes(t.tier) ? APEX_BASE + Math.max(0, t.lp ?? 0) : null;
}
function ladderLabel(v) {
	if (v >= APEX_BASE) return v === APEX_BASE ? "MASTER" : `+${v - APEX_BASE} LP`;
	return `${LADDER[Math.floor(v / 400)]} ${ROMAN$1[4 - Math.floor(v % 400 / 100)]}`;
}
function lpSeries(games) {
	return games.filter((g) => g.after).slice().reverse().flatMap((g) => {
		const v = ladder(g.after);
		return v === null ? [] : [{
			v,
			win: g.win,
			label: pointLabel(g.after)
		}];
	});
}
function seasonSeries(seasons) {
	return seasons.slice().reverse().flatMap((s) => {
		const v = ladder(s);
		if (v === null || !s.tier) return [];
		return [{
			v,
			name: s.label,
			label: `${s.label} · ${pointLabel({
				tier: s.tier,
				division: s.division,
				lp: s.lp
			})}`
		}];
	});
}
var SOLO_QUEUE, PAGE_SIZE, MAX_SCANNED, TARGET_SOLO, REMAKE_SECONDS, sum, kdaOf, perMin, mixOf, split, mean, LADDER, APEX$2, ROMAN$1, APEX_BASE, pointLabel;
function init_soloqData() {
	return (init_soloqData = __esmMin((() => {
		init_data();
		SOLO_QUEUE = 420;
		PAGE_SIZE = 20;
		MAX_SCANNED = 300;
		TARGET_SOLO = 100;
		REMAKE_SECONDS = 300;
		sum = (games, f) => games.reduce((t, g) => t + f(g), 0);
		kdaOf = (games) => (sum(games, (g) => g.k) + sum(games, (g) => g.a)) / Math.max(1, sum(games, (g) => g.d));
		perMin = (games, f) => sum(games, f) / Math.max(1, sum(games, (g) => g.minutes));
		mixOf = (games, phys, magic, tru) => {
			const p = sum(games, phys);
			const m = sum(games, magic);
			const t = sum(games, tru);
			const all = p + m + t;
			return all > 0 ? {
				phys: p / all,
				magic: m / all,
				true: t / all
			} : null;
		};
		split = (key, games) => ({
			key,
			games: games.length,
			wins: games.filter((g) => g.win).length
		});
		mean = (values) => {
			const list = values.filter((v) => typeof v === "number" && Number.isFinite(v));
			return list.length ? list.reduce((t, v) => t + v, 0) / list.length : null;
		};
		LADDER = [
			"IRON",
			"BRONZE",
			"SILVER",
			"GOLD",
			"PLATINUM",
			"EMERALD",
			"DIAMOND"
		];
		APEX$2 = [
			"MASTER",
			"GRANDMASTER",
			"CHALLENGER"
		];
		ROMAN$1 = [
			"",
			"I",
			"II",
			"III",
			"IV"
		];
		APEX_BASE = LADDER.length * 400;
		pointLabel = (t) => `${t.tier}${APEX$2.includes(t.tier) || !t.division ? "" : ` ${ROMAN$1[t.division]}`} · ${t.lp ?? 0} LP`;
	})))();
}

function Rows({ rows }) {
	return u("ul", {
		class: "ef-sq-rows",
		children: rows.map((r) => {
			const wr = rate(r.wins, r.games);
			return u("li", {
				"data-good": wr >= 50 ? "true" : "false",
				children: [
					u("span", { children: r.label }),
					u("small", { children: `${r.wins}W ${r.games - r.wins}L${r.extra ? ` · ${r.extra}` : ""}` }),
					u("i", { style: { "--w": `${wr}%` } }),
					u("b", { children: `${wr}%` })
				]
			}, r.key);
		})
	});
}
function RankPanel({ entry, games }) {
	const tier = entry?.tier && entry.tier !== "NONE" ? entry.tier : "";
	const label = tier ? tierLabel(tier, entry?.division) : "";
	const lp = entry?.leaguePoints ?? 0;
	const wins = entry?.wins ?? 0;
	const losses = entry?.losses ?? 0;
	const peak = tierLabel(entry?.highestTier, entry?.highestDivision);
	const prev = tierLabel(entry?.previousSeasonEndTier, entry?.previousSeasonEndDivision);
	const streak = games ? streakOf(games) : null;
	const recent = games?.slice(0, 20) ?? [];
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "rank",
		children: [
			u("h4", { children: ["SOLO / DUO ", u("small", { children: `SEASON · ${wins}W ${losses}L` })] }),
			u("div", {
				class: "ef-sq-rank",
				"data-tier": tier || "UNRANKED",
				children: [tier ? u("span", {
					class: "ef-sq-crest",
					style: { backgroundImage: `url("${crestUrl(tier)}")` }
				}) : u("span", { class: "ef-sq-crest" }), u("div", { children: [
					u("b", { children: label || "UNRANKED" }),
					u("small", { children: tier ? `${lp} LP` : entry?.provisionalGamesRemaining ? `${entry.provisionalGamesRemaining} PLACEMENTS LEFT` : "NO RANK THIS SEASON" }),
					tier && !APEX$1.has(tier) ? u("span", {
						class: "ef-sq-lp",
						children: u("i", { style: { width: `${Math.min(100, lp)}%` } })
					}) : null
				] })]
			}),
			u("dl", {
				class: "ef-dos-stats",
				children: [
					u("div", { children: [u("dt", { children: "WIN RATE" }), u("dd", { children: wins + losses ? `${rate(wins, wins + losses)}%` : "—" })] }),
					u("div", { children: [u("dt", { children: "PEAK" }), u("dd", { children: peak || "—" })] }),
					u("div", { children: [u("dt", { children: "LAST SEASON" }), u("dd", { children: prev || "—" })] })
				]
			}),
			recent.length ? u("div", {
				class: "ef-sq-recent",
				children: [u("p", { children: [
					u("small", { children: `LAST ${recent.length}` }),
					u("b", { children: `${rate(recent.filter((g) => g.win).length, recent.length)}%` }),
					streak && streak.n > 1 ? u("em", {
						"data-win": String(streak.win),
						children: `${streak.n}${streak.win ? "W" : "L"} STREAK`
					}) : null,
					u("small", { children: ago(recent[0].created + recent[0].minutes * 6e4) })
				] }), u("div", {
					class: "ef-dos-form",
					"aria-label": "Last games, oldest to newest",
					children: [...recent].reverse().map((g) => u("i", { "data-win": String(g.win) }, g.id))
				})]
			}) : null
		]
	});
}
function CombatPanel({ games }) {
	const avg = averages(games);
	const cells = avg ? [
		["K / D / A", `${dec(avg.k)} / ${dec(avg.d)} / ${dec(avg.a)}`],
		["KDA", dec(avg.kda, 2)],
		["CS / MIN", dec(avg.csMin)],
		["GOLD / MIN", int.format(Math.round(avg.goldMin))],
		["DMG / MIN", int.format(Math.round(avg.dmgMin))],
		["TAKEN / MIN", int.format(Math.round(avg.takenMin))],
		["VISION / MIN", dec(avg.visionMin, 2)],
		["DMG / GOLD", dec(avg.dmgPerGold, 2)]
	] : [];
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "combat",
		children: [u("h4", { children: ["COMBAT ", u("small", { children: avg ? `PER GAME · AVG ${clock(avg.minutes * 60)}` : "PER GAME" })] }), avg ? u("dl", {
			class: "ef-sq-grid",
			children: cells.map(([k, v]) => u("div", { children: [u("dt", { children: k }), u("dd", { children: v })] }, k))
		}) : u(Empty, { label: "NO SOLO/DUO GAMES" })]
	});
}
function ContrastPanel({ games }) {
	const rows = winsVsLosses(games);
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "contrast",
		children: [u("h4", { children: ["WINS VS LOSSES ", u("small", { children: "WHAT CHANGES" })] }), rows.length ? u(x, { children: [u("p", {
			class: "ef-sq-legend",
			children: [u("span", {
				"data-side": "win",
				children: "IN WINS"
			}), u("span", {
				"data-side": "loss",
				children: "IN LOSSES"
			})]
		}), u("ul", {
			class: "ef-sq-vs",
			children: rows.map((r) => {
				const total = r.win + r.loss;
				const share = total > 0 ? r.win / total : .5;
				const fmt = (v) => r.digits ? dec(v, r.digits) : int.format(Math.round(v));
				return u("li", {
					"data-better": (r.lowerIsBetter ? r.win < r.loss : r.win > r.loss) ? "win" : "loss",
					children: [
						u("b", { children: fmt(r.win) }),
						u("span", {
							class: "ef-sq-tug",
							style: { "--a": `${(share * 100).toFixed(2)}%` },
							children: u("i", {})
						}),
						u("b", { children: fmt(r.loss) }),
						u("small", { children: r.label })
					]
				}, r.label);
			})
		})] }) : u(Empty, { label: games.length ? "NEEDS WINS AND LOSSES" : "NO SOLO/DUO GAMES" })]
	});
}
function ChampionsPanel({ games, champions, season }) {
	const fromSeason = !!season?.champs.length;
	const rows = fromSeason ? season.champs.slice(0, 5).map((c) => ({
		id: c.id,
		games: c.games,
		wins: c.wins,
		line: `${c.games}G · ${dec(c.kda)} KDA · ${dec(c.csMin)} CS${c.opScore !== null ? ` · OP ${dec(c.opScore)}` : ""}`
	})) : byChampion(games).map((c) => ({
		id: c.id,
		games: c.games,
		wins: c.wins,
		line: `${c.games}G · ${dec(c.kda)} KDA · ${dec(c.csMin)} CS`
	}));
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "champions",
		children: [u("h4", { children: ["OPERATORS ", u("small", { children: fromSeason ? `${season.season ? `${season.season} · ` : ""}${season.championGames} GAMES · OP.GG` : `SOLO/DUO · LAST ${games.length}` })] }), u("ul", {
			class: "ef-dos-list",
			children: rows.length ? rows.map((c) => {
				const champ = champions.get(c.id);
				const wr = rate(c.wins, c.games);
				return u("li", { children: [
					u("img", {
						src: champ?.icon || champIcon(c.id),
						alt: ""
					}),
					u("span", {
						class: "ef-dos-name",
						children: [u("b", { children: champ?.name ?? `#${c.id}` }), u("small", { children: c.line })]
					}),
					u("span", {
						class: "ef-dos-rate",
						children: [u("b", { children: `${wr}%` }), u("i", { style: { "--w": `${wr}%` } })]
					})
				] }, c.id);
			}) : u(Empty, { label: "NO SOLO/DUO GAMES" })
		})]
	});
}
function LadderChart({ points, kind }) {
	const values = points.map((p) => p.v);
	let lo = Math.floor(Math.min(...values) / 100) * 100;
	let hi = Math.ceil(Math.max(...values) / 100) * 100;
	if (hi - lo < 200) {
		lo = Math.max(0, Math.floor(((lo + hi) / 2 - 100) / 100) * 100);
		hi = lo + 200;
	}
	const step = hi - lo > 1200 ? 400 : hi - lo > 600 ? 200 : 100;
	const lines = [];
	for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) lines.push(v);
	const x = (i) => points.length === 1 ? 50 : i / (points.length - 1) * 100;
	const y = (v) => 100 - (v - lo) / (hi - lo) * 100;
	return u("div", {
		class: "ef-sq-chart",
		"data-kind": kind,
		children: [
			lines.map((v) => u("span", {
				class: "ef-sq-chart-line",
				style: { top: `${y(v).toFixed(2)}%` },
				children: u("small", { children: ladderLabel(v) })
			}, v)),
			u("svg", {
				viewBox: "0 0 100 100",
				preserveAspectRatio: "none",
				"aria-hidden": "true",
				children: u("polyline", {
					points: points.map((p, i) => `${x(i).toFixed(2)},${y(p.v).toFixed(2)}`).join(" "),
					"vector-effect": "non-scaling-stroke"
				})
			}),
			points.map((p, i) => u("i", {
				"data-win": p.win === void 0 ? void 0 : String(p.win),
				style: {
					left: `${x(i).toFixed(2)}%`,
					top: `${y(p.v).toFixed(2)}%`
				},
				title: p.label
			}, i)),
			kind === "seasons" && points.length > 1 ? u("p", {
				class: "ef-sq-chart-x",
				children: [u("span", { children: points[0].name }), u("span", { children: points[points.length - 1].name })]
			}) : null
		]
	});
}
function LpPanel({ solo }) {
	const lp = lpTrend(solo.games);
	const top = lp ? Math.max(1, ...lp.changes.map((v) => Math.abs(v))) : 1;
	const series = lpSeries(solo.games);
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "lp",
		children: [u("h4", { children: [
			`LP${solo.season ? ` · ${solo.season}` : ""}`,
			" ",
			u("small", { children: lp ? `LAST ${lp.games} GAMES · OP.GG` : "OP.GG" })
		] }), lp ? u(x, { children: [
			u("div", {
				class: "ef-dos-big",
				"data-sign": lp.net > 0 ? "up" : lp.net < 0 ? "down" : "even",
				children: [u("b", { children: [signed$1(lp.net), u("i", { children: "LP" })] }), u("span", { children: "NET" })]
			}),
			u("dl", {
				class: "ef-dos-stats",
				children: [
					u("div", { children: [u("dt", { children: "AVG GAIN" }), u("dd", { children: lp.gain !== null ? signed$1(Math.round(lp.gain)) : "—" })] }),
					u("div", { children: [u("dt", { children: "AVG LOSS" }), u("dd", { children: lp.loss !== null ? signed$1(Math.round(lp.loss)) : "—" })] }),
					u("div", { children: [u("dt", { children: "GAIN : LOSS" }), u("dd", { children: lp.gain !== null && lp.loss ? dec(lp.gain / Math.abs(lp.loss), 2) : "—" })] })
				]
			}),
			series.length > 1 ? u(LadderChart, {
				points: series,
				kind: "games"
			}) : u("div", {
				class: "ef-sq-lpbars",
				"aria-label": "LP per game, oldest to newest",
				children: lp.changes.map((v, i) => u("i", {
					"data-up": v >= 0 ? "true" : "false",
					style: { "--h": `${Math.round(Math.abs(v) / top * 100)}%` },
					title: `${signed$1(v)} LP`
				}, i))
			})
		] }) : u(Empty, { label: "NO LP DATA" })]
	});
}
function PerformancePanel({ solo }) {
	const p = performance(solo.games);
	const cells = p ? [
		["KILL PART.", pct$1(p.kp)],
		["DMG SHARE", pct$1(p.dmgShare)],
		["GOLD SHARE", pct$1(p.goldShare)],
		["VISION SHARE", pct$1(p.visionShare)],
		["TAKEN SHARE", pct$1(p.takenShare)],
		["DEATH SHARE", pct$1(p.deathShare)],
		["LANE SCORE", p.laneScore !== null ? String(Math.round(p.laneScore)) : "—"],
		["LOBBY RANK", p.opRank !== null ? `#${dec(p.opRank)}` : "—"]
	] : [];
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "performance",
		children: [u("h4", { children: ["PERFORMANCE ", u("small", { children: `OP.GG${solo.updated ? ` · ${ago(solo.updated)}` : ""}` })] }), p ? u(x, { children: [
			u("div", {
				class: "ef-dos-big",
				children: [u("b", { children: dec(p.opScore) }), u("span", { children: "OP SCORE" })]
			}),
			u("dl", {
				class: "ef-sq-grid",
				"data-cols": "3",
				children: cells.map(([k, v]) => u("div", { children: [u("dt", { children: k }), u("dd", { children: v })] }, k))
			}),
			u("p", {
				class: "ef-sq-tags",
				children: [
					p.strongEarly !== null ? u("span", {
						"data-tone": p.strongEarly >= .5 ? "up" : "down",
						children: `STRONG EARLY ${pct$1(p.strongEarly)}`
					}) : null,
					p.strongLate !== null ? u("span", {
						"data-tone": p.strongLate >= .5 ? "up" : "down",
						children: `STRONG LATE ${pct$1(p.strongLate)}`
					}) : null,
					p.mvp ? u("span", {
						"data-tone": "up",
						children: `MVP ×${p.mvp}`
					}) : null,
					p.ace ? u("span", { children: `ACE ×${p.ace}` }) : null,
					p.keywords.map(([k, n]) => u("span", { children: `${words(k)} ×${n}` }, k)),
					p.lobby ? u("span", { children: `LOBBY ${opggTier(p.lobby)}` }) : null
				]
			})
		] }) : u(Empty, { label: "NO OP.GG GAMES" })]
	});
}
function SeasonsPanel({ solo, entry }) {
	const current = solo.league?.tier ? {
		label: solo.season ?? "NOW",
		tier: solo.league.tier,
		division: solo.league.division,
		lp: solo.league.lp
	} : null;
	const rows = [...current ? [current] : [], ...solo.past];
	const series = seasonSeries(rows.slice(0, 12));
	const peak = tierLabel(entry?.highestTier, entry?.highestDivision);
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "seasons",
		children: [
			u("h4", { children: ["SEASONS ", u("small", { children: peak ? `PEAK THIS SEASON · ${peak}` : "OP.GG" })] }),
			series.length > 1 ? u(LadderChart, {
				points: series,
				kind: "seasons"
			}) : null,
			rows.length ? u("ul", {
				class: "ef-sq-seasons",
				children: rows.slice(0, 7).map((r, i) => u("li", {
					"data-now": i === 0 && current ? "true" : void 0,
					children: [
						u("img", {
							src: crestUrl(r.tier),
							alt: ""
						}),
						u("span", { children: r.label }),
						u("b", { children: opggTier(r) })
					]
				}, `${r.label}-${i}`))
			}) : u(Empty, { label: "NO PAST SEASONS" })
		]
	});
}
function DamagePanel({ games, solo }) {
	const d = damageProfile(games);
	const lobby = solo ? performance(solo.games) : null;
	if (!d) return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "damage",
		children: [u("h4", { children: ["DAMAGE ", u("small", { children: "PER MIN" })] }), u(Empty, { label: "NO DAMAGE DATA" })]
	});
	const scale = Math.max(1, d.dealtMin, d.takenMin + d.mitigatedMin);
	const width = (v) => `${(v / scale * 100).toFixed(2)}%`;
	const segs = (mix, total) => mix ? TYPES.map((t) => mix[t] > 0 ? u("i", {
		"data-t": t,
		style: { width: width(total * mix[t]) },
		title: `${t.toUpperCase()} ${pct$1(mix[t])}`
	}, t) : null) : u("i", {
		"data-t": "all",
		style: { width: width(total) }
	});
	const mixLine = (mix) => mix ? u("small", {
		class: "ef-pgr-mix",
		children: TYPES.filter((t) => mix[t] > 0).map((t) => u("span", {
			"data-t": t,
			children: pct$1(mix[t])
		}, t))
	}) : null;
	const cells = [
		["DMG / LIFE", int.format(Math.round(d.perLife))],
		["MITIGATED / MIN", int.format(Math.round(d.mitigatedMin))],
		["HEALED / MIN", int.format(Math.round(d.healMin))]
	];
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "damage",
		children: [
			u("h4", { children: ["DAMAGE ", u("small", { children: `LAST ${games.length} · PER MIN` })] }),
			u("div", {
				class: "ef-dos-big",
				children: [u("b", { children: [dec(d.conv, 2), u("i", { children: "×" })] }), u("span", { children: "DEALT ÷ TAKEN" })]
			}),
			u("p", {
				class: "ef-pgr-say",
				children: d.conv >= 1 ? u(x, { children: [
					"You deal ",
					u("b", { children: dec(d.conv, 2) }),
					" damage to champions for every 1 you take."
				] }) : u(x, { children: [
					"You take ",
					u("b", { children: dec(1 / d.conv, 2) }),
					" damage for every 1 you deal to champions."
				] })
			}),
			u("div", {
				class: "ef-pgr-bars",
				children: [u("div", {
					class: "ef-pgr-bar",
					children: [
						u("span", { children: "DEALT" }),
						u("div", {
							class: "ef-pgr-track",
							children: segs(d.dealt, d.dealtMin)
						}),
						u("b", { children: int.format(Math.round(d.dealtMin)) }),
						mixLine(d.dealt)
					]
				}), u("div", {
					class: "ef-pgr-bar",
					children: [
						u("span", { children: "TAKEN" }),
						u("div", {
							class: "ef-pgr-track",
							children: [segs(d.taken, d.takenMin), d.mitigatedMin > 0 ? u("i", {
								"data-t": "mitig",
								style: { width: width(d.mitigatedMin) },
								title: `SELF-MITIGATED ${int.format(Math.round(d.mitigatedMin))}`
							}) : null]
						}),
						u("b", { children: int.format(Math.round(d.takenMin)) }),
						mixLine(d.taken)
					]
				})]
			}),
			u("ul", {
				class: "ef-pgr-legend",
				children: [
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
					}),
					d.mitigatedMin > 0 ? u("li", {
						"data-t": "mitig",
						children: "MITIGATED"
					}) : null
				]
			}),
			u("dl", {
				class: "ef-sq-grid",
				"data-cols": "3",
				children: cells.map(([k, v]) => u("div", { children: [u("dt", { children: k }), u("dd", { children: v })] }, k))
			}),
			lobby && (lobby.lobbyConv !== null || lobby.convRank !== null) ? u("p", {
				class: "ef-sq-tags",
				children: [lobby.lobbyConv !== null ? u("span", { children: `LOBBY AVG ${dec(lobby.lobbyConv, 2)}×` }) : null, lobby.convRank !== null ? u("span", {
					"data-tone": lobby.convRank <= 5 ? "up" : "down",
					children: `AVG #${dec(lobby.convRank)} OF 10`
				}) : null]
			}) : null
		]
	});
}
function UtilityPanel({ games }) {
	const u$1 = utility(games);
	const cells = u$1 ? [
		["CC SCORE / GAME", int.format(Math.round(u$1.ccPerGame))],
		["OBJ. DMG / MIN", int.format(Math.round(u$1.objMin))],
		["TOWER DMG / MIN", int.format(Math.round(u$1.turretMin))],
		["TOWERS / GAME", dec(u$1.turretsPerGame)],
		["WARDS / MIN", dec(u$1.wardsMin, 2)],
		["WARD KILLS / MIN", dec(u$1.wardKillsMin, 2)],
		["CONTROL / GAME", dec(u$1.controlPerGame)]
	] : [];
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "utility",
		children: [u("h4", { children: ["MAP & UTILITY ", u("small", { children: `LAST ${games.length}` })] }), u$1 ? u("dl", {
			class: "ef-sq-grid",
			children: cells.map(([k, v]) => u("div", { children: [u("dt", { children: k }), u("dd", { children: v })] }, k))
		}) : u(Empty, { label: "NO SOLO/DUO GAMES" })]
	});
}
function RolesPanel$1({ games }) {
	const rows = byRole(games);
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "roles",
		children: [u("h4", { children: ["ROLES ", u("small", { children: "WIN RATE · KDA" })] }), rows.length ? u(Rows, { rows: rows.map((r) => ({
			key: r.lane,
			label: t(r.lane).toUpperCase(),
			games: r.games,
			wins: r.wins,
			extra: `${dec(r.kda)} KDA`
		})) }) : u(Empty, { label: "NO ROLE DATA" })]
	});
}
function ConditionsPanel({ games }) {
	const rows = conditions(games);
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "conditions",
		children: [u("h4", { children: ["CONDITIONS ", u("small", { children: "WHEN YOU WIN" })] }), rows.length ? u(Rows, { rows }) : u(Empty, { label: "NO SOLO/DUO GAMES" })]
	});
}
function useChampions$1(lcu) {
	const [map, setMap] = d(new Map());
	A(() => {
		let live = true;
		lcu.game.champions().then((m) => live && setMap(m));
		return () => void (live = false);
	}, [lcu]);
	return map;
}
function SoloQ({ lcu, puuid, entry }) {
	const champions = useChampions$1(lcu);
	const useOpgg = profilePrefs().opgg;
	const [games, setGames] = d(null);
	const [solo, setSolo] = d(useOpgg ? "loading" : null);
	A(() => {
		let live = true;
		setGames(null);
		loadSoloGames(puuid, (partial) => live && setGames(partial)).then((list) => live && setGames(list)).catch(() => live && setGames([]));
		return () => void (live = false);
	}, [puuid]);
	A(() => {
		if (!useOpgg) {
			setSolo(null);
			return;
		}
		let live = true;
		setSolo("loading");
		opggSolo(puuid).then((data) => live && setSolo(data));
		return () => void (live = false);
	}, [puuid, useOpgg]);
	const season = solo === "loading" ? null : solo;
	const waiting = (kind) => u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": kind,
		children: u(Scan, { label: "CONTACTING OP.GG" })
	});
	return u("div", {
		class: "ef-sq",
		"data-state": games ? "ready" : "loading",
		"data-opgg": !useOpgg ? "off" : solo === "loading" ? "loading" : solo ? "ready" : "none",
		children: [
			u(RankPanel, {
				entry,
				games
			}),
			solo === "loading" ? waiting("lp") : season ? u(LpPanel, { solo: season }) : null,
			games ? u(x, { children: [
				u(CombatPanel, { games }),
				u(DamagePanel, {
					games,
					solo: season
				}),
				solo === "loading" ? waiting("performance") : season ? u(PerformancePanel, { solo: season }) : null,
				u(ContrastPanel, { games }),
				u(ChampionsPanel, {
					games,
					champions,
					season
				}),
				u(UtilityPanel, { games }),
				u(RolesPanel$1, { games }),
				u(ConditionsPanel, { games }),
				season ? u(SeasonsPanel, {
					solo: season,
					entry
				}) : null
			] }) : u("section", {
				class: "ef-dos-panel ef-sq-panel",
				"data-kind": "wait",
				children: u(Scan, { label: "SCANNING SOLO/DUO DATA" })
			})
		]
	});
}
var APEX$1, ROMAN, opggTier, words, rate, TYPES;
function init_SoloQ() {
	return (init_SoloQ = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_data();
		init_Rank();
		init_format$1();
		init_opgg$1();
		init_Dossier();
		init_prefs();
		init_soloqData();
		init_jsxRuntime();
		APEX$1 = new Set([
			"MASTER",
			"GRANDMASTER",
			"CHALLENGER"
		]);
		ROMAN = [
			"",
			"I",
			"II",
			"III",
			"IV"
		];
		opggTier = (t) => t?.tier ? tierLabel(t.tier, t.division ? ROMAN[t.division] : void 0) : "";
		words = (code) => code.replace(/_/g, " ");
		rate = (wins, games) => games ? Math.round(wins / games * 100) : 0;
		TYPES = [
			"phys",
			"magic",
			"true"
		];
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
		init_format();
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
			const r = el.getBoundingClientRect();
			const left = r.right + 12 + CARD_W <= window.innerWidth ? r.right + 12 : Math.max(8, r.left - CARD_W - 12);
			const top = Math.min(Math.max(8, r.top - 24), window.innerHeight - CARD_H - 8);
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
							children: [u(Rank, {
								puuid,
								queue: "RANKED_SOLO_5x5"
							}), line ? u("span", { children: line }) : null]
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
				children: tab === "ranked" ? u(RankedCards, {
					ranked,
					queues: lcu.queues.value.data ?? []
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
			tab === "soloq" ? u(SoloQ, {
				lcu,
				puuid,
				entry: solo ?? null
			}) : null,
			u(DossierBox, { puuid }),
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
							const lane = laneOf(g, p);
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
		const lane = laneOf(g, p);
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
			u("button", {
				type: "button",
				class: "rlc-button rlc-md-back",
				"data-variant": "pill",
				onClick: onBack,
				children: t("backToHistory")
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
				u("nav", {
					class: "rlc-tabs-text",
					children: DETAIL_TABS.map(([k, label]) => u("button", {
						type: "button",
						"aria-current": tab === k ? "page" : void 0,
						onClick: () => setTab(k),
						children: t(label)
					}, k))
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
				}) : null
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
function RankedCards({ ranked, queues }) {
	const label = (q) => {
		const known = QUEUES.find(([k]) => k === q);
		if (q.includes("TFT")) return "";
		const queue = queues.find((x) => x.type === q);
		return known ? t(known[1]) : queue ? queueLabel(queue) : "";
	};
	const order = (q) => {
		const i = QUEUES.findIndex(([k]) => k === q);
		return i < 0 ? QUEUES.length : i;
	};
	const shown = Object.entries(ranked?.queueMap ?? {}).filter(([q, e]) => tierLabel(e.tier, e.division) && label(q)).sort(([a], [b]) => order(a) - order(b));
	if (!shown.length) return u("p", {
		class: "rlc-muted",
		children: t("unranked")
	});
	return u("div", {
		class: "rlc-rk",
		children: u("div", {
			class: "rlc-rk-cards",
			children: shown.map(([q, e]) => {
				const tier = tierLabel(e.tier, e.division);
				const games = (e.wins ?? 0) + (e.losses ?? 0);
				const peak = tierLabel(e.highestTier, e.highestDivision);
				const prev = tierLabel(e.previousSeasonEndTier, e.previousSeasonEndDivision);
				return u("div", {
					class: "rlc-rk-card",
					"data-tier": e.tier.toLowerCase(),
					children: [
						u("small", { children: label(q) }),
						u("div", {
							class: "rlc-rk-emblem",
							"data-tight": "true",
							style: { backgroundImage: `url("${crestUrl(e.tier)}")` }
						}),
						u("strong", { children: tier }),
						!APEX.includes(e.tier) ? u("span", {
							class: "rlc-rk-lp",
							"aria-hidden": "true",
							children: u("i", { style: { width: `${Math.min(100, e.leaguePoints ?? 0)}%` } })
						}) : null,
						u("span", {
							class: "rlc-muted",
							children: `${e.leaguePoints ?? 0} ${t("lp")} · ${e.wins ?? 0} ${t("winsShort")} / ${e.losses ?? 0} ${t("lossesShort")}`
						}),
						games ? u("span", {
							class: "rlc-muted",
							children: `${Math.round(100 * (e.wins ?? 0) / games)}${t("winRateSuffix")}`
						}) : null,
						e.provisionalGamesRemaining ? u("span", {
							class: "rlc-muted",
							children: t("rkPlacements").replace("{n}", String(e.provisionalGamesRemaining))
						}) : null,
						peak && peak !== tier ? u("span", {
							class: "rlc-rk-extra",
							children: `${t("rkPeak")}: ${peak}`
						}) : null,
						prev ? u("span", {
							class: "rlc-rk-extra",
							children: `${t("previousSeason")}: ${prev}`
						}) : null
					]
				}, q);
			})
		})
	});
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
var TABS, FILTERS, pct, DETAIL_TABS, cs, damageOf, TEAMS, COLS, icon, QUEUES, APEX, SORTS;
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
		init_format();
		init_queues();
		init_data();
		init_look();
		init_Identity();
		init_Customize();
		init_ProfileFile();
		init_SoloQ();
		init_MatchCharts();
		init_PlayerHover();
		init_ReplayButton();
		init_Report();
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
			["charts", "mdCharts"]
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
		APEX = [
			"MASTER",
			"GRANDMASTER",
			"CHALLENGER"
		];
		SORTS = [
			["points", "sortPoints"],
			["level", "sortLevel"],
			["recent", "sortRecent"],
			["name", "sortName"]
		];
	})))();
}

export { useFetched as a, init_MatchCharts as c, PlayerMenu as d, ReportDialog as f, init_Profile as i, ReplayButton as l, useReported as m, Profile_exports as n, useIcons as o, init_Report as p, icon as r, MatchCharts as s, Board as t, init_ReplayButton as u };