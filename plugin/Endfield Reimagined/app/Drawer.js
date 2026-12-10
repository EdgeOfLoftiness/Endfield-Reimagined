import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { S as init_preact, f as T, h as init_hooks, l as A, m as d, n as u, t as init_jsxRuntime, u as F, w as x, x as W } from "./vendor.js";
import { A as Rank, M as init_Rank, P as statsOf, _ as local, b as viewWidth, d as init_RoleIcon, f as roleOf, h as init_geometry, m as useDecoded, p as init_useDecoded, u as RoleIcon, v as localRect, y as viewHeight } from "./ui.js";
import { i as getJson, o as init_data } from "./screens-profile.js";
import { Ct as writeSetting, St as readSetting, xt as init_storage } from "./shell.js";
import { _ as init_format, d as init_Voice, u as VoiceMark, v as positionKey } from "./screens-lobby.js";
import { b as flatActions, l as NO_BAN_ICON, x as init_logic, y as displayedChampion } from "./screens-champselect.js";

function summarize(games) {
	let k = 0;
	let d = 0;
	let a = 0;
	const lanes = new Map();
	let n = 0;
	for (const g of games) {
		const p = g.participants?.[0];
		if (!p?.stats) continue;
		n++;
		k += p.stats.kills ?? 0;
		d += p.stats.deaths ?? 0;
		a += p.stats.assists ?? 0;
		const role = roleOf(p.timeline?.lane === "BOTTOM" && /SUPPORT/.test(p.timeline.role ?? "") ? "UTILITY" : p.timeline?.lane);
		if (role !== "UNSELECTED") lanes.set(role, (lanes.get(role) ?? 0) + 1);
	}
	const lane = [...lanes].sort((x, y) => y[1] - x[1])[0]?.[0] ?? null;
	return {
		kda: n ? (k + a) / Math.max(1, d) : null,
		lane,
		games: n
	};
}
function recentOf(puuid) {
	let p = recent.get(puuid);
	if (!p) {
		p = getJson(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=0&endIndex=20`).then((r) => r?.games?.games ? summarize(r.games.games) : null);
		recent.set(puuid, p);
	}
	return p;
}
var recent;
function init_recent() {
	return (init_recent = __esmMin((() => {
		init_data();
		init_RoleIcon();
		recent = new Map();
	})))();
}

function usePulse(on, ms) {
	const [pulsing, setPulsing] = d(false);
	const was = T(on);
	A(() => {
		const start = on && !was.current;
		was.current = on;
		if (!start) {
			if (!on) setPulsing(false);
			return;
		}
		setPulsing(true);
		const timer = setTimeout(() => setPulsing(false), ms);
		return () => clearTimeout(timer);
	}, [on]);
	return pulsing;
}
function useChangePulse(value, ms) {
	const [pulsing, setPulsing] = d(false);
	const was = T(value);
	A(() => {
		const before = was.current;
		was.current = value;
		if (value === before) return;
		if (value <= 0 || before < 0) return setPulsing(false);
		setPulsing(true);
		const timer = setTimeout(() => setPulsing(false), ms);
		return () => clearTimeout(timer);
	}, [value]);
	return pulsing;
}
function useLockEvent(session) {
	const seen = T(null);
	const [event, setEvent] = d(null);
	const timer = T(void 0);
	A(() => () => clearTimeout(timer.current), []);
	const cells = session ? [...session.myTeam.map((c, index) => ({
		cell: c,
		foe: false,
		index
	})), ...session.theirTeam.map((c, index) => ({
		cell: c,
		foe: true,
		index
	}))] : [];
	const key = cells.map((c) => `${c.cell.cellId}:${c.cell.championId}`).join(",");
	A(() => {
		if (!session) return;
		const before = seen.current?.id === session.id ? seen.current.champs : null;
		seen.current = {
			id: session.id,
			champs: new Map(cells.map((c) => [c.cell.cellId, c.cell.championId]))
		};
		if (!before) return;
		const fresh = cells.filter((c) => c.cell.cellId !== session.localPlayerCellId && c.cell.championId > 0 && before.has(c.cell.cellId) && !(before.get(c.cell.cellId) > 0));
		if (!fresh.length) return;
		setEvent(fresh[fresh.length - 1]);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setEvent(null), LOCK_SHOW_MS);
	}, [key, session?.id]);
	return event;
}
function useBraveryEvent(session, brave) {
	const seen = T(null);
	const [event, setEvent] = d(null);
	const timer = T(void 0);
	A(() => () => clearTimeout(timer.current), []);
	const cells = session ? [...session.myTeam, ...session.theirTeam].filter((c) => c.championId === brave) : [];
	const key = cells.map((c) => c.cellId).join(",");
	A(() => {
		if (!session) return;
		const before = seen.current?.id === session.id ? seen.current.on : null;
		seen.current = {
			id: session.id,
			on: new Set(cells.map((c) => c.cellId))
		};
		const fresh = before ? cells.filter((c) => !before.has(c.cellId)) : [];
		if (!fresh.length) return;
		setEvent(fresh[fresh.length - 1]);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setEvent(null), BRAVE_MS);
	}, [key, session?.id]);
	return event;
}
function useBanReveal(session) {
	const seen = T(null);
	const [reveal, setReveal] = d(null);
	const timer = T(void 0);
	A(() => () => clearTimeout(timer.current), []);
	const bans = session ? flatActions(session).filter((a) => a.type === "ban") : [];
	const banning = bans.some((a) => a.isInProgress && !a.completed) && session?.timer?.phase === "BAN_PICK";
	const key = bans.map((a) => `${a.id}:${a.completed ? a.championId : "-"}`).join(",") + banning;
	A(() => {
		if (!session) return;
		const before = seen.current?.id === session.id ? seen.current : null;
		if (banning) {
			seen.current = {
				id: session.id,
				done: before?.done ?? new Set(),
				banning: true
			};
			return;
		}
		seen.current = {
			id: session.id,
			done: new Set(bans.filter((a) => a.completed).map((a) => a.id)),
			banning: false
		};
		if (!before?.banning) return;
		const slotOf = (id, ally) => bans.filter((a) => a.isAllyAction === ally).findIndex((a) => a.id === id);
		const fresh = bans.filter((a) => a.completed && a.championId > 0 && !before.done.has(a.id)).map((a) => ({
			ally: a.isAllyAction,
			slot: slotOf(a.id, a.isAllyAction),
			championId: a.championId,
			cellId: a.actorCellId
		}));
		if (!fresh.length) return;
		setReveal(fresh);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setReveal(null), REVEAL_MS);
	}, [key, session?.id]);
	return reveal;
}
var LOCK_SHOW_MS, BRAVE_MS, REVEAL_MS;
function init_fx() {
	return (init_fx = __esmMin((() => {
		init_hooks();
		init_logic();
		LOCK_SHOW_MS = 2400;
		BRAVE_MS = 2600;
		REVEAL_MS = 2900;
	})))();
}

function Team({ cells, side, bans = [], active, left = 1, intents, localCellId, champions, spells, name, splash, menuFor, rankQueue = null, icons = false, title, crowd, footer }) {
	return u("div", {
		class: "rlc-cs-side",
		"data-side": side,
		children: [
			u("h2", {
				class: "rlc-cs-team-title",
				children: title ?? t(side === "mine" ? "csYourTeam" : "csEnemyTeam")
			}),
			u("div", {
				class: "rlc-cs-team",
				children: cells.map((c, i) => side === "mine" ? u(Slot, {
					cell: c,
					acting: active.get(c.cellId),
					left,
					intent: intents?.get(c.cellId),
					local: c.cellId === localCellId,
					champions,
					spells,
					name,
					splash,
					menu: menuFor?.(c),
					rankQueue,
					icon: icons,
					crowd
				}, c.cellId) : u(Foe, {
					cell: c,
					index: i,
					acting: active.get(c.cellId),
					left,
					champions,
					splash
				}, c.cellId))
			}),
			footer,
			bans.length ? u("div", {
				class: "rlc-cs-bans",
				"aria-label": t("bans"),
				title: t("bans"),
				children: bans.map((id, i) => {
					if (!id) return u("span", {
						class: "rlc-cs-ban-none",
						role: "img",
						"aria-label": t("csBanNone"),
						title: t("csBanNone")
					}, i);
					const champ = champions.get(id);
					return champ?.icon ? u("img", {
						src: champ.icon,
						alt: champ.name,
						title: champ.name
					}, i) : u("span", { class: "rlc-cs-ban-empty" }, i);
				})
			}) : null
		]
	});
}
function Badge({ kind }) {
	const label = t(kind === "brave" ? "csBravery" : "csCrowdFavorite");
	return u("i", {
		class: "rlc-cs-badge",
		"data-kind": kind,
		role: "img",
		"aria-label": label,
		title: label,
		children: u("svg", {
			viewBox: "0 0 24 24",
			"aria-hidden": "true",
			children: kind === "brave" ? u("path", { d: "M13 2c.6 3.6 5 5.6 5 11a6 6 0 0 1-12 0c0-2.4 1.1-4 2.4-5.2.2 1.8.9 2.8 2 3.4C10.2 8 10.8 5 13 2z" }) : u("path", { d: "M12 3.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4zM6.2 21v-3a5.8 5.8 0 0 1 11.6 0v3zM4.8 7.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM1 20v-2.4a3.9 3.9 0 0 1 5-3.7A7.6 7.6 0 0 0 4.4 18v2zM19.2 7.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6zM23 20v-2.4a3.9 3.9 0 0 0-5-3.7 7.6 7.6 0 0 1 1.6 4.1v2z" })
		})
	});
}
function ArenaTeams({ subteams, champions, bans, active, left = 1, crowd, rolling }) {
	return u("div", {
		class: "rlc-cs-side rlc-cs-arena",
		"data-side": "theirs",
		children: [u("h2", {
			class: "rlc-cs-team-title",
			children: t("csOtherTeams")
		}), subteams.map((team) => {
			const key = SUBTEAMS[team.index];
			const label = subteamLabel(team.index);
			const doing = team.cells.map((c) => active.get(c.cellId)).find(Boolean);
			return u("section", {
				class: "rlc-cs-subteam",
				"aria-label": label,
				"data-team": team.index % 8,
				"data-size": team.cells.length,
				"data-acting": doing ? "true" : void 0,
				children: [
					u("header", {
						class: "rlc-cs-subteam-head",
						children: [
							key ? u("img", {
								class: "rlc-cs-subteam-icon",
								src: `/fe/lol-champ-select/images/subteams/${key}.png`,
								alt: ""
							}) : null,
							u("span", { children: label }),
							doing ? u("em", { children: t(doing === "ban" ? "cellBanning" : "cellPicking") }) : null
						]
					}),
					u("div", {
						class: "rlc-cs-subteam-picks",
						children: team.cells.map((c) => {
							const brave = c.championId === -3;
							const shown = displayedChampion(c);
							const champ = shown ? champions.get(shown.championId) : void 0;
							const acting = active.get(c.cellId);
							const text = brave ? t("csBravery") : champ?.name ?? (acting === "ban" ? t("cellBanning") : acting === "pick" ? t("cellPicking") : t("csSubWaiting"));
							const icon = brave ? BRAVERY_ICON : champ?.icon;
							const ban = bans.get(c.cellId);
							const banned = ban?.state === "done" ? champions.get(ban.id) : void 0;
							const banLabel = !ban ? "" : ban.state === "hidden" ? t("csBanHidden") : ban.state === "none" ? t("csBanNone") : `${t("csBanned")}: ${banned?.name ?? ""}`;
							const who = c.nameVisibilityType !== "HIDDEN" ? c.gameName : "";
							return u("div", {
								class: "rlc-cs-subteam-pick",
								title: who || void 0,
								"data-locked": brave || shown?.locked ? "true" : void 0,
								"data-acting": acting,
								"data-rolling": rolling === c.cellId ? "true" : void 0,
								children: [u("span", {
									class: "rlc-cs-subteam-face",
									children: [
										icon ? u("img", {
											src: icon,
											alt: ""
										}, icon) : null,
										ban && ban.state !== "intent" ? u("i", {
											class: "rlc-cs-subteam-ban",
											"data-ban-cell": c.cellId,
											"data-state": ban.state,
											role: "img",
											"aria-label": banLabel,
											title: banLabel,
											children: banned?.icon ? u("img", {
												src: banned.icon,
												alt: ""
											}) : null
										}) : null,
										brave ? u(Badge, { kind: "brave" }) : shown?.locked && crowd?.has(shown.championId) ? u(Badge, { kind: "crowd" }) : null
									]
								}), u("span", {
									class: "rlc-cs-subteam-name",
									title: text,
									children: text
								})]
							}, c.cellId);
						})
					}),
					doing ? u("span", {
						class: "rlc-cs-subteam-bar",
						"aria-hidden": "true",
						children: u("i", { style: { transform: `scaleX(${left})` } })
					}) : null
				]
			}, team.index);
		})]
	});
}
function useCellArt(cell, splash) {
	const shown = displayedChampion(cell);
	const skinId = shown ? shown.locked && cell.selectedSkinId > 0 ? cell.selectedSkinId : shown.championId * 1e3 : 0;
	const [url, setUrl] = d(null);
	A(() => {
		setUrl(null);
		if (!skinId) return;
		let live = true;
		splash(skinId).then((u) => live && setUrl(u)).catch(() => {});
		return () => void (live = false);
	}, [skinId, splash]);
	return useDecoded(url);
}
function Layers({ url, locked, acting, left }) {
	return u("span", {
		class: "rlc-cs-clip",
		"aria-hidden": "true",
		children: [
			url ? u("span", {
				class: "rlc-cs-art",
				"data-locked": locked ? "true" : void 0,
				style: { backgroundImage: `url("${url}")` }
			}) : null,
			u("i", { class: "rlc-cs-veil" }),
			u("b", {
				class: "rlc-cs-q",
				children: "?"
			}),
			u("i", { class: "rlc-cs-sweep" }),
			u("i", { class: "rlc-cs-edge" }),
			acting ? u("span", {
				class: "rlc-cs-turnbar",
				children: u("i", { style: { transform: `scaleX(${left})` } })
			}) : null
		]
	});
}
function Slot({ cell, acting, left, intent, local, champions, spells, name, splash, menu, rankQueue, icon, crowd }) {
	const shown = displayedChampion(cell);
	const champ = shown ? champions.get(shown.championId) : void 0;
	const label = useCellName(cell, name);
	const art = useCellArt(cell, splash);
	const puuid = cell.puuid || void 0;
	const pos = positionKey((cell.assignedPosition ?? "").toUpperCase());
	const brave = cell.championId === -3;
	const locked = brave || shown?.locked === true;
	const fx = usePulse(locked, 900);
	const doing = acting === "ban" ? t("cellBanning") : acting === "pick" ? t("cellPicking") : "";
	const who = brave ? t("csBravery") : champ?.name ?? "";
	const status = locked ? who : who ? `${who} · ${doing || t("csIntent")}` : doing;
	const ban = intent ? champions.get(intent.championId) : void 0;
	const banLabel = ban ? `${t(intent.done ? "csBanned" : "csBanIntent")}: ${ban.name}` : "";
	return u("div", {
		class: "rlc-cs-cell",
		"data-state": stateOf(shown, brave),
		"data-active": acting ? "true" : void 0,
		"data-local": local ? "true" : void 0,
		"data-fx": fx ? "lock" : void 0,
		children: [
			u(Layers, {
				url: brave ? BRAVERY_BG : art,
				locked,
				acting: !!acting,
				left
			}),
			pos ? u("span", {
				class: "rlc-cs-pos",
				role: "img",
				"aria-label": t(pos),
				title: t(pos),
				children: u(RoleIcon, { role: cell.assignedPosition })
			}) : icon ? u("span", {
				class: "rlc-cs-ic",
				"data-fly": `cell:${cell.cellId}`,
				"aria-hidden": "true",
				children: champ?.icon ? u("img", {
					src: champ.icon,
					alt: ""
				}, champ.id) : null
			}) : null,
			u("span", {
				class: "rlc-cs-sub",
				children: [cell.spell1Id, cell.spell2Id].map((id, i) => {
					const spell = spells.get(id);
					return spell?.icon ? u("img", {
						class: "rlc-cs-spell",
						src: spell.icon,
						alt: spell.name
					}, i) : null;
				})
			}),
			u("div", {
				class: "rlc-cs-meta",
				children: [
					u("span", {
						class: "rlc-cs-who",
						children: [
							u("span", {
								class: "rlc-cs-name",
								children: label
							}),
							local ? u("u", {
								class: "rlc-cs-you",
								children: t("socYou")
							}) : null,
							u(VoiceMark, { ids: voiceIds(cell) }),
							brave ? u(Badge, { kind: "brave" }) : locked && crowd?.has(cell.championId) ? u(Badge, { kind: "crowd" }) : null
						]
					}),
					u(Rank, {
						puuid,
						queue: rankQueue
					}),
					puuid ? u(PlayerLine, {
						puuid,
						queue: rankQueue
					}) : null,
					status ? u("span", {
						class: "rlc-cs-status",
						"data-champ": locked && who ? "true" : void 0,
						children: status
					}) : null
				]
			}),
			ban ? u("span", {
				class: "rlc-cs-intent",
				"data-ban-cell": cell.cellId,
				"data-done": intent.done ? "true" : void 0,
				role: "img",
				"aria-label": banLabel,
				title: banLabel,
				children: ban.icon ? u("img", {
					src: ban.icon,
					alt: ""
				}) : null
			}) : null,
			menu
		]
	});
}
function Foe({ cell, index, acting, left, champions, splash }) {
	const shown = displayedChampion(cell);
	const champ = shown ? champions.get(shown.championId) : void 0;
	const art = useCellArt(cell, splash);
	const locked = shown?.locked === true;
	const fx = usePulse(locked, 900);
	const status = champ?.name ?? (acting === "ban" ? t("cellBanning") : acting === "pick" ? t("cellPicking") : "");
	return u("div", {
		class: "rlc-cs-cell",
		"data-state": stateOf(shown),
		"data-active": acting ? "true" : void 0,
		"data-empty": champ ? void 0 : "true",
		"data-fx": fx ? "lock" : void 0,
		children: [u(Layers, {
			url: art,
			locked,
			acting: !!acting,
			left
		}), u("div", {
			class: "rlc-cs-meta",
			children: [u("span", {
				class: "rlc-cs-who",
				children: u("span", {
					class: "rlc-cs-name",
					children: foeName(cell, index)
				})
			}), status ? u("span", {
				class: "rlc-cs-status",
				"data-champ": locked ? "true" : void 0,
				children: status
			}) : null]
		})]
	});
}
function voiceLabels(cells, champions) {
	const out = new Map();
	cells.forEach((cell, i) => {
		const lane = positionKey((cell.assignedPosition ?? "").toUpperCase());
		const champ = champions.get(displayedChampion(cell)?.championId ?? 0)?.name;
		const label = cell.nameVisibilityType === "HIDDEN" ? lane ? t(lane) : champ || `${t("csAlly")} ${i + 1}` : cell.gameName || "";
		if (label) for (const id of voiceIds(cell)) out.set(id, label);
	});
	return out;
}
function useCellName(cell, name) {
	const [found, setFound] = d(null);
	const direct = cell.gameName || null;
	const puuid = !direct && cell.puuid ? cell.puuid : null;
	A(() => {
		setFound(null);
		if (!puuid) return;
		let live = true;
		name(puuid).then((n) => live && setFound(n));
		return () => void (live = false);
	}, [puuid, name]);
	return direct ?? found ?? "";
}
function PlayerLine({ puuid, queue }) {
	const [season, setSeason] = d(null);
	const [recent, setRecent] = d(null);
	A(() => {
		setSeason(null);
		setRecent(null);
		let live = true;
		if (queue) statsOf(puuid).then((m) => {
			const e = m?.[queue];
			if (live && e && (e.wins ?? 0) + (e.losses ?? 0) > 0) setSeason({
				wins: e.wins ?? 0,
				losses: e.losses ?? 0
			});
		});
		recentOf(puuid).then((r) => live && setRecent(r));
		return () => void (live = false);
	}, [puuid, queue]);
	if (!season && !recent?.games) return null;
	const total = season ? season.wins + season.losses : 0;
	return u("span", {
		class: "rlc-cs-stats",
		children: [
			season ? u("span", {
				title: `${t("csSeasonWins")}: ${season.wins}${t("csWinsShort")} ${season.losses}${t("csLossesShort")}`,
				children: [pct(season.wins / total), u("small", { children: ` ${season.wins}${t("csWinsShort")} ${season.losses}${t("csLossesShort")}` })]
			}) : null,
			recent?.kda != null ? u("span", {
				title: t("csRecentKda"),
				children: `${dec(recent.kda)} KDA`
			}) : null,
			recent?.lane ? u("span", {
				title: t("csRecentLane"),
				children: u(RoleIcon, { role: recent.lane })
			}) : null
		]
	});
}
var SUBTEAMS, SUBTEAM_NAME, BRAVERY_ICON, BRAVERY_BG, subteamLabel, CARD_FX_MS, stateOf, voiceIds, foeName, pct, dec;
function init_Teams() {
	return (init_Teams = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_Rank();
		init_RoleIcon();
		init_format();
		init_logic();
		init_recent();
		init_useDecoded();
		init_fx();
		init_Voice();
		init_jsxRuntime();
		SUBTEAMS = [
			"Poro",
			"Minion",
			"Scuttle",
			"Krug",
			"Raptor",
			"Sentinel",
			"Wolf",
			"Gromp"
		];
		SUBTEAM_NAME = {
			Poro: "csSubPoro",
			Minion: "csSubMinion",
			Scuttle: "csSubScuttle",
			Krug: "csSubKrug",
			Raptor: "csSubRaptor",
			Sentinel: "csSubSentinel",
			Wolf: "csSubWolf",
			Gromp: "csSubGromp"
		};
		BRAVERY_ICON = "/fe/lol-champ-select/images/champion-grid/bravery-champion.png";
		BRAVERY_BG = "/fe/lol-champ-select/images/background/bravery-splash-background.png";
		subteamLabel = (index) => {
			const key = SUBTEAMS[index];
			return key ? t(SUBTEAM_NAME[key]) : `${t("csTeamN")} ${index + 1}`;
		};
		CARD_FX_MS = 900;
		stateOf = (shown, brave = false) => brave || shown?.locked ? "locked" : shown ? "hover" : "empty";
		voiceIds = (cell) => [cell.puuid, cell.obfuscatedPuuid].filter((id) => !!id);
		foeName = (cell, index) => cell.nameVisibilityType !== "HIDDEN" && cell.gameName || `${t("csEnemy")} ${index + 1}`;
		pct = (x) => new Intl.NumberFormat(locale(), {
			style: "percent",
			maximumFractionDigits: 0
		}).format(x);
		dec = (x) => new Intl.NumberFormat(locale(), { maximumFractionDigits: 1 }).format(x);
	})))();
}

function Drawer({ onClose, tools, children }) {
	return u("div", {
		class: "rlc-cs-drawer",
		children: [u("div", {
			class: "rlc-cs-drawer-head",
			children: [
				u("h2", { children: t("tabChampions") }),
				tools ? u("div", {
					class: "rlc-cs-drawer-tools",
					children: tools
				}) : null,
				u("button", {
					type: "button",
					class: "rlc-cs-drawer-close",
					"aria-label": t("csDrawerClose"),
					title: t("csDrawerClose"),
					onClick: onClose,
					children: "✕"
				})
			]
		}), children]
	});
}
function useGridControls(open) {
	const [query, setQuery] = d("");
	const [order, setOrderState] = d(() => {
		const saved = readSetting(GRID_ORDER_KEY, "name-asc");
		return ORDERS.includes(saved) ? saved : "name-asc";
	});
	A(() => {
		if (!open) setQuery("");
	}, [open]);
	const setOrder = (next) => {
		setOrderState(next);
		writeSetting(GRID_ORDER_KEY, next);
	};
	return {
		query,
		setQuery,
		order,
		setOrder
	};
}
function GridControls({ query, setQuery, order, setOrder }) {
	return u(x, { children: [u("input", {
		type: "search",
		class: "rlc-input rlc-cs-search",
		placeholder: t("searchChampion"),
		"aria-label": t("searchChampion"),
		value: query,
		onInput: (e) => setQuery(e.currentTarget.value)
	}), u("div", {
		class: "rlc-cs-sort",
		role: "group",
		"aria-label": t("csSortLabel"),
		children: SORTS.map((s) => {
			const on = order === s.first || order === s.second;
			const shown = on ? order : s.first;
			const down = shown === s.first;
			return u("button", {
				type: "button",
				class: "rlc-queue-chip",
				"data-sort": s.by,
				"data-dir": down ? "down" : "up",
				"aria-pressed": on,
				title: t(s.hint[shown]),
				"aria-label": `${t(s.label)}: ${t(s.hint[shown])}`,
				onClick: () => setOrder(on ? order === s.first ? s.second : s.first : s.first),
				children: [t(s.label), u("span", {
					class: "rlc-cs-sort-dir",
					"aria-hidden": "true",
					children: down ? "↓" : "↑"
				})]
			}, s.by);
		})
	})] });
}
function useMasteryPoints(puuid) {
	const [points, setPoints] = d(new Map());
	A(() => {
		if (!puuid) return;
		let live = true;
		getJson(`/lol-champion-mastery/v1/${encodeURIComponent(puuid)}/champion-mastery`).then((m) => {
			if (live && Array.isArray(m)) setPoints(new Map(m.map((x) => [x.championId, x.championPoints])));
		});
		return () => void (live = false);
	}, [puuid]);
	return points;
}
function orderChampions(order, mastery) {
	const byName = (a, b) => a.name.localeCompare(b.name);
	const pts = (c) => mastery.get(c.id) ?? 0;
	switch (order) {
		case "mastery-desc": return (a, b) => pts(b) - pts(a) || byName(a, b);
		case "mastery-asc": return (a, b) => pts(a) - pts(b) || byName(a, b);
		case "name-desc": return (a, b) => byName(b, a);
		default: return byName;
	}
}
function ChampionGrid({ ids, champions, selected, onPick, lanes, favorites, initialLane, onFavorite, onHover, blocked, wanted, crowd, bravery, none, query = "", order = "name-asc", mastery = NO_MASTERY }) {
	const [lane, setLane] = d(initialLane);
	const [menu, setMenu] = d(null);
	const openMenu = (e, id) => {
		e.preventDefault();
		const from = e.currentTarget;
		const r = localRect(from);
		const mouse = e instanceof MouseEvent && (e.clientX || e.clientY);
		setMenu({
			id,
			x: mouse ? local(e.clientX) : r.left,
			y: mouse ? local(e.clientY) : r.bottom,
			from
		});
	};
	const closeMenu = () => {
		menu?.from.focus();
		setMenu(null);
	};
	const q = query.trim().toLowerCase();
	const byLane = lane !== null && lane !== "ALL" ? lane : null;
	const isFav = (id) => byLane !== null && (favorites.get(id) ?? []).includes(byLane.toLowerCase());
	const isFan = (id) => lane !== "ALL" && !!crowd?.has(id) && !blocked?.has(id);
	const sorted = orderChampions(order, mastery);
	const list = ids.filter((id) => id > 0).map((id) => champions.get(id) ?? {
		id,
		name: String(id),
		icon: "",
		roles: []
	}).filter((c) => (!q || c.name.toLowerCase().includes(q)) && (!byLane || !lanes[String(c.id)]?.recommendedPositions?.length || lanes[String(c.id)].recommendedPositions.includes(byLane))).sort((a, b) => Number(isFan(b.id)) - Number(isFan(a.id)) || Number(isFav(b.id)) - Number(isFav(a.id)) || sorted(a, b));
	return u("div", {
		class: "rlc-cs-grid-wrap",
		children: [
			u("div", {
				class: "rlc-cs-filters",
				children: [u("button", {
					type: "button",
					class: "rlc-queue-chip",
					"aria-pressed": lane === "ALL",
					onClick: () => setLane(lane === "ALL" ? null : "ALL"),
					children: t("csAll")
				}), LANES.map((l) => u("button", {
					type: "button",
					class: "rlc-queue-chip rlc-cs-lane",
					"aria-pressed": lane === l,
					onClick: () => setLane(lane === l ? null : l),
					children: [u(RoleIcon, { role: l }), t(positionKey(l))]
				}, l))]
			}),
			u("div", {
				class: "rlc-cs-grid",
				onMouseLeave: () => onHover?.(null),
				children: [
					none && !q ? u("div", {
						class: "rlc-cs-tile",
						"data-none": "true",
						children: [u("button", {
							type: "button",
							class: "rlc-cs-champ",
							"aria-label": t("csBanNone"),
							title: t("csBanNone"),
							"aria-pressed": none.selected,
							onMouseEnter: () => onHover?.(null),
							onClick: none.onPick,
							children: u("img", {
								src: NO_BAN_ICON,
								alt: ""
							})
						}), u("span", {
							class: "rlc-cs-tile-name",
							"aria-hidden": "true",
							children: t("csBanNone")
						})]
					}, "none") : null,
					bravery && !q ? u("div", {
						class: "rlc-cs-tile",
						"data-bravery": "true",
						children: [u("button", {
							type: "button",
							class: "rlc-cs-champ",
							"aria-label": t("csBravery"),
							title: t("csBraveryHint"),
							"aria-pressed": bravery.selected,
							onMouseEnter: () => onHover?.(null),
							onClick: bravery.onPick,
							children: u("img", {
								src: BRAVERY_ICON,
								alt: ""
							})
						}), u("span", {
							class: "rlc-cs-tile-name",
							"aria-hidden": "true",
							children: t("csBravery")
						})]
					}, "bravery") : null,
					list.map((c) => {
						const state = blocked?.get(c.id);
						const want = !state && wanted?.has(c.id);
						const fan = !state && crowd?.has(c.id);
						const note = state ? t(state === "banned" ? "csBanned" : "csPicked") : want ? t("csAllyWants") : fan ? t("csCrowdFavorite") : "";
						const label = note ? `${c.name} · ${note}` : c.name;
						return u("div", {
							class: "rlc-cs-tile",
							"data-state": state,
							"data-wanted": want ? "true" : void 0,
							children: [
								u("button", {
									type: "button",
									class: "rlc-cs-champ",
									"aria-label": label,
									title: label,
									"aria-pressed": c.id === selected,
									disabled: !!state,
									onMouseEnter: () => onHover?.(c.id),
									onClick: () => onPick(c.id),
									onContextMenu: (e) => openMenu(e, c.id),
									onKeyDown: (e) => (e.key === "ContextMenu" || e.shiftKey && e.key === "F10") && openMenu(e, c.id),
									children: [c.icon ? u("img", {
										src: c.icon,
										alt: "",
										loading: "lazy",
										decoding: "async"
									}) : null, fan ? u("img", {
										class: "rlc-cs-crowd",
										src: CROWD_ICON,
										alt: ""
									}) : null]
								}),
								u("span", {
									class: "rlc-cs-tile-name",
									"aria-hidden": "true",
									children: c.name
								}),
								byLane ? u("button", {
									type: "button",
									class: "rlc-cs-fav",
									"aria-label": t("favorite"),
									title: t("favorite"),
									"aria-pressed": isFav(c.id),
									onClick: () => onFavorite(c.id, byLane),
									children: "★"
								}) : (favorites.get(c.id)?.length ?? 0) > 0 ? u("span", {
									class: "rlc-cs-fav-mark",
									"aria-hidden": "true",
									children: "★"
								}) : null,
								want ? u("span", {
									class: "rlc-cs-want",
									"aria-hidden": "true"
								}) : null
							]
						}, c.id);
					})
				]
			}),
			menu ? u(FavMenu, {
				name: champions.get(menu.id)?.name ?? "",
				at: menu,
				favorited: favorites.get(menu.id) ?? [],
				onToggle: (l) => {
					onFavorite(menu.id, l);
					closeMenu();
				},
				onClose: closeMenu
			}) : null
		]
	});
}
function FavMenu({ name, at, favorited, onToggle, onClose }) {
	const ref = T(null);
	const [pos, setPos] = d({
		x: at.x,
		y: at.y
	});
	F(() => {
		const el = ref.current;
		setPos({
			x: fit(at.x, el.offsetWidth, viewWidth()),
			y: fit(at.y, el.offsetHeight, viewHeight())
		});
		el.querySelector("[role=\"menuitemcheckbox\"]")?.focus();
	}, [at.x, at.y]);
	const onKey = (e) => {
		if (e.key === "Escape" || e.key === "Tab") {
			e.preventDefault();
			e.stopPropagation();
			onClose();
		} else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			e.preventDefault();
			const items = [...ref.current.querySelectorAll("[role=\"menuitemcheckbox\"]")];
			items[(items.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
		}
	};
	return W(u(x, { children: [u("div", {
		class: "rlc-cs-ctx-backdrop",
		onClick: onClose,
		onContextMenu: (e) => {
			e.preventDefault();
			onClose();
		}
	}), u("div", {
		ref,
		class: "rlc-cs-ctx",
		role: "menu",
		"aria-label": name,
		style: {
			left: pos.x,
			top: pos.y
		},
		onKeyDown: onKey,
		children: [u("p", {
			class: "rlc-cs-ctx-title",
			"aria-hidden": "true",
			children: name
		}), LANES.map((l) => u("button", {
			type: "button",
			role: "menuitemcheckbox",
			"aria-checked": favorited.includes(l.toLowerCase()),
			onClick: () => onToggle(l),
			children: [
				u(RoleIcon, { role: l }),
				u("span", { children: [
					t("csFavFor"),
					" ",
					t(positionKey(l))
				] }),
				u("span", {
					class: "rlc-cs-ctx-check",
					"aria-hidden": "true",
					children: "★"
				})
			]
		}, l))]
	})] }), document.getElementById("rlc-root") ?? document.body);
}
var GRID_ORDER_KEY, ORDERS, SORTS, LANES, NO_MASTERY, CROWD_ICON, MARGIN, fit;
function init_Drawer() {
	return (init_Drawer = __esmMin((() => {
		init_preact();
		init_hooks();
		init_i18n();
		init_RoleIcon();
		init_data();
		init_format();
		init_logic();
		init_Teams();
		init_geometry();
		init_jsxRuntime();
		GRID_ORDER_KEY = "rlc.cs.gridOrder";
		ORDERS = [
			"mastery-desc",
			"mastery-asc",
			"name-asc",
			"name-desc"
		];
		SORTS = [{
			by: "mastery",
			label: "csSortMastery",
			first: "mastery-desc",
			second: "mastery-asc",
			hint: {
				"mastery-desc": "csSortMasteryDesc",
				"mastery-asc": "csSortMasteryAsc"
			}
		}, {
			by: "name",
			label: "csSortName",
			first: "name-asc",
			second: "name-desc",
			hint: {
				"name-asc": "csSortNameAsc",
				"name-desc": "csSortNameDesc"
			}
		}];
		LANES = [
			"TOP",
			"JUNGLE",
			"MIDDLE",
			"BOTTOM",
			"UTILITY"
		];
		NO_MASTERY = new Map();
		CROWD_ICON = "/fe/lol-champ-select/images/config/champ-crowd-favorite.png";
		MARGIN = 8;
		fit = (at, size, room) => Math.max(MARGIN, Math.min(at, room - size - MARGIN));
	})))();
}

export { useLockEvent as C, useChangePulse as S, voiceIds as _, init_Drawer as a, useBanReveal as b, ArenaTeams as c, Badge as d, Team as f, useCellName as g, subteamLabel as h, LANES as i, BRAVERY_BG as l, init_Teams as m, Drawer as n, useGridControls as o, foeName as p, GridControls as r, useMasteryPoints as s, ChampionGrid as t, BRAVERY_ICON as u, voiceLabels as v, usePulse as w, useBraveryEvent as x, init_fx as y };