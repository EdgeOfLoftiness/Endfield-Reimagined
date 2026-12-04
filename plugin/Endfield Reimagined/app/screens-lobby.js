import { t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { S as init_preact, c as y, f as T, h as init_hooks, l as A, m as d, n as u, o as init_signals_core_module, r as init_signals_module, t as init_jsxRuntime, w as x, x as W } from "./vendor.js";
import { l as init_request, u as request } from "./lcu.js";
import { A as Rank, F as init_useAction, I as useAction, M as init_Rank, N as rankedQueueOf, O as init_useEscape, _ as local, b as viewWidth, d as init_RoleIcon, h as init_geometry, k as useEscape, m as useDecoded, p as init_useDecoded, u as RoleIcon, v as localRect, y as viewHeight } from "./ui.js";
import { c as init_Emblems, d as queueLabel, l as init_queues, s as ModeEmblem, u as queueGroup } from "./screens-modes.js";
import { i as getJson$1, o as init_data } from "./screens-profile.js";
import { D as init_banners, O as useBanners, _ as MusicTool, b as init_LobbyTools, d as PlatePeek, f as init_PlatePeek, g as init_BannerPicker, h as BannerPicker, k as useNames, l as init_useFlip, u as useFlip, v as init_MusicTool, y as LobbyTools } from "./endfield.js";
import { H as init_Confirm, I as init_lazy, L as lazyView, R as init_nav, U as Safe, V as Confirm, W as init_Boundary, nt as init_prefs, rt as prefs, z as openProfile } from "./shell.js";
import { p as init_logic, s as arenaTeamSize } from "./screens-champselect.js";
import { D as roseFindMatchHover, w as init_rose } from "./plugins.js";

function formatClock(seconds) {
	const s = Math.max(0, Math.floor(seconds));
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
function useClock(base, active) {
	const [anchor, setAnchor] = d(() => ({
		base,
		at: Date.now()
	}));
	const [, tick] = d(0);
	A(() => setAnchor({
		base,
		at: Date.now()
	}), [base]);
	A(() => {
		if (!active) return;
		const id = setInterval(() => tick((n) => n + 1), 1e3);
		return () => clearInterval(id);
	}, [active]);
	return active ? anchor.base + (Date.now() - anchor.at) / 1e3 : base;
}
var POSITIONS, positionKey;
function init_format() {
	return (init_format = __esmMin((() => {
		init_hooks();
		POSITIONS = [
			"TOP",
			"JUNGLE",
			"MIDDLE",
			"BOTTOM",
			"UTILITY",
			"FILL"
		];
		positionKey = (p) => POSITIONS.includes(p) ? `pos${p}` : null;
	})))();
}

async function send(fetcher, method, path, body) {
	try {
		const r = await fetcher(path, body === void 0 ? { method } : {
			method,
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body)
		});
		const text = await r.text().catch(() => "");
		let message = "";
		try {
			message = JSON.parse(text)?.message ?? "";
		} catch {
			message = "";
		}
		return {
			ok: r.ok,
			message
		};
	} catch (error) {
		return {
			ok: false,
			message: String(error)
		};
	}
}
function untilOut(lcu, ms) {
	return new Promise((resolve) => {
		if (!inLobby(lcu)) return resolve(true);
		const stops = [];
		let settled = false;
		const finish = (out) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			for (const stop of stops) stop();
			resolve(out);
		};
		const timer = setTimeout(() => finish(!inLobby(lcu)), ms);
		const check = () => {
			if (!inLobby(lcu)) finish(true);
		};
		stops.push(lcu.gameflowPhase.subscribe(check), lcu.lobby.subscribe(check));
		if (settled) for (const stop of stops) stop();
	});
}
async function leaveLobby(lcu, fetcher = (u, i) => fetch(u, i)) {
	const left = await send(fetcher, "DELETE", "/lol-lobby/v2/lobby");
	if (left.ok) return true;
	if (!GHOST_LOBBY.test(left.message)) {
		window.Toast?.error(left.message || t("lcuError"));
		return false;
	}
	const type = lcu.lobby.value.data?.partyType === "open" ? "open" : "closed";
	await send(fetcher, "PUT", "/lol-lobby/v2/lobby/partyType", type === "open" ? "closed" : "open");
	if (await untilOut(lcu, 2500)) return true;
	await send(fetcher, "PUT", "/lol-lobby/v2/lobby/partyType", type);
	window.Toast?.error(t("leaveLobbyStuck"));
	return false;
}
var GHOST_LOBBY, RESYNC_MS, inLobby;
function init_leave() {
	return (init_leave = __esmMin((() => {
		init_i18n();
		GHOST_LOBBY = /CONTENT_RESPONSE_MISMATCH/i;
		RESYNC_MS = 2500;
		inLobby = (lcu) => lcu.gameflowPhase.value.data === "Lobby" && !!lcu.lobby.value.data;
	})))();
}

function useVoice(lcu) {
	const [state, setState] = d({
		availability: null,
		session: null,
		settings: null,
		participants: []
	});
	A(() => {
		let live = true;
		const load = () => void Promise.all([
			getJson$1(`${VOICE}/availability`),
			getJson$1(`${VOICE}/session`),
			getJson$1(`${VOICE}/settings`),
			getJson$1(`${VOICE}/participants`)
		]).then(([availability, session, settings, participants]) => live && setState({
			availability,
			session,
			settings,
			participants: participants ?? []
		}));
		load();
		let timer = null;
		const off = lcu.events.onPrefix(`${VOICE}/`, () => {
			if (timer) return;
			timer = setTimeout(() => {
				timer = null;
				load();
			}, 250);
		});
		return () => {
			live = false;
			off();
			if (timer) clearTimeout(timer);
		};
	}, [lcu]);
	return state;
}
function Voice({ lcu }) {
	const v = useVoice(lcu);
	const join = useAction(() => request("POST", `${VOICE}/session`));
	const leave = useAction(() => request("DELETE", `${VOICE}/session`));
	const mute = useAction((muted) => request("PUT", `${VOICE}/self/mute`, muted ? 1 : 0));
	const [hover, setHover] = d(false);
	const [pinned, setPinned] = d(false);
	useEscape(() => setPinned(false));
	const me = lcu.chatMe.value.data?.puuid;
	if (!v.availability?.enabled || !v.availability.showUI) return null;
	if (!!!v.session?.id) {
		const can = v.availability.voiceChannelAvailable;
		return u("button", {
			type: "button",
			class: "rlc-button rlc-voice",
			"data-variant": "pill",
			"aria-label": t("voiceJoin"),
			disabled: !can || join.pending,
			title: can ? t("voiceJoin") : t("voiceAlone"),
			onClick: () => join.run(),
			children: u(MicIcon, {})
		});
	}
	const ptt = v.settings?.inputMode === "pushToTalk";
	const muted = v.settings?.localMicMuted ?? v.session?.isMuted ?? false;
	const speaking = v.participants.filter((p) => p.isSpeaking).map((p) => p.displayName);
	const open = hover || pinned;
	return u("div", {
		class: "rlc-voice-group",
		role: "group",
		"aria-label": t("voiceName"),
		onMouseLeave: () => setHover(false),
		children: [
			open ? u("div", {
				class: "rlc-voice-pop",
				role: "list",
				"aria-label": t("voiceInChannel"),
				children: [u("p", {
					class: "rlc-voice-pop-title",
					children: t("voiceInChannel")
				}), v.participants.length ? v.participants.map((p) => u("div", {
					class: "rlc-voice-person",
					role: "listitem",
					"aria-label": [
						p.displayName,
						p.isSpeaking ? t("voiceSpeaking") : "",
						p.isMuted ? t("voiceMuted") : ""
					].filter(Boolean).join(" · "),
					"data-speaking": p.isSpeaking ? "true" : void 0,
					"data-muted": p.isMuted ? "true" : void 0,
					children: [
						u("i", {
							class: "rlc-voice-dot",
							"aria-hidden": "true"
						}),
						u("span", {
							class: "rlc-voice-name",
							children: [p.displayName, p.puuid && p.puuid === me ? u("small", {
								class: "rlc-muted",
								children: [
									" (",
									t("voiceYou"),
									")"
								]
							}) : null]
						}),
						p.isMuted ? u("span", {
							class: "rlc-voice-state",
							role: "img",
							"aria-label": t("voiceMuted"),
							title: t("voiceMuted"),
							children: u(MicIcon, { off: true })
						}) : null
					]
				}, p.puuid || p.participantId)) : u("p", {
					class: "rlc-muted",
					children: t("voiceEmpty")
				})]
			}) : null,
			u("button", {
				type: "button",
				class: "rlc-button rlc-voice",
				"data-variant": "pill",
				"data-muted": muted && !ptt ? "true" : void 0,
				"aria-pressed": !ptt ? muted : void 0,
				disabled: ptt || mute.pending,
				title: ptt ? `${t("voicePtt")}: ${(v.settings?.pttKey ?? "").replace(/[[\]]/g, "")}` : muted ? t("voiceUnmute") : t("voiceMute"),
				onClick: () => mute.run(!muted),
				children: u(MicIcon, { off: muted && !ptt })
			}),
			u("button", {
				type: "button",
				class: "rlc-button rlc-voice-people",
				"data-variant": "pill",
				"aria-expanded": open,
				"aria-label": `${t("voiceInChannel")}: ${v.participants.length}`,
				onMouseEnter: () => setHover(true),
				onFocus: () => setHover(true),
				onBlur: () => setHover(false),
				onClick: () => setPinned(!pinned),
				children: [u(PeopleIcon, {}), u("span", {
					class: "rlc-voice-count",
					"data-speaking": speaking.length ? "true" : void 0,
					children: v.participants.length
				})]
			}),
			u("button", {
				type: "button",
				class: "rlc-button rlc-voice-leave",
				"data-variant": "pill",
				"aria-label": t("voiceLeave"),
				title: t("voiceLeave"),
				disabled: leave.pending,
				onClick: () => leave.run(),
				children: u("svg", {
					viewBox: "0 0 24 24",
					width: "16",
					height: "16",
					"aria-hidden": "true",
					children: u("path", {
						d: "M3 15c5-5 13-5 18 0l-2.5 2.5-3-1.5v-2.5c-2-.7-5-.7-7 0V16l-3 1.5z",
						fill: "none",
						stroke: "currentColor",
						"stroke-width": "1.8",
						"stroke-linejoin": "round"
					})
				})
			})
		]
	});
}
function PeopleIcon() {
	return u("svg", {
		viewBox: "0 0 24 24",
		width: "16",
		height: "16",
		"aria-hidden": "true",
		children: u("path", {
			d: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c0-3 2.7-5 6-5s6 2 6 5M16 5.5a3 3 0 0 1 0 5.5M18 14c2 .6 3 2.3 3 5",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "1.8",
			"stroke-linecap": "round",
			"stroke-linejoin": "round"
		})
	});
}
function MicIcon({ off = false }) {
	return u("svg", {
		viewBox: "0 0 24 24",
		width: "16",
		height: "16",
		"aria-hidden": "true",
		children: [u("path", {
			d: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4m-3 0h6",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "1.8",
			"stroke-linecap": "round",
			"stroke-linejoin": "round"
		}), off ? u("path", {
			d: "M4 4l16 16",
			stroke: "currentColor",
			"stroke-width": "1.8",
			"stroke-linecap": "round"
		}) : null]
	});
}
var VOICE;
function init_Voice() {
	return (init_Voice = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_useAction();
		init_useEscape();
		init_data();
		init_jsxRuntime();
		VOICE = "/lol-premade-voice/v1";
	})))();
}

function useBots(enabled, game) {
	const [bots, setBots] = d([]);
	A(() => {
		if (!enabled) return;
		let live = true;
		Promise.all([getJson("/lol-lobby/v2/lobby/custom/available-bots"), game.champions()]).then(([list, champions]) => {
			if (!live || !Array.isArray(list)) return;
			setBots(list.filter((b) => b.active !== false).map((b) => ({
				...b,
				name: champions.get(b.id)?.name ?? b.name
			})));
		}).catch(() => {});
		return () => void (live = false);
	}, [enabled, game]);
	return bots;
}
function BotPicker({ bots, teamId, onClose }) {
	const [champion, setChampion] = d(null);
	const [difficulty, setDifficulty] = d(null);
	useEscape(onClose);
	const add = useAction(async () => {
		await request("POST", "/lol-lobby/v1/lobby/custom/bots", {
			championId: champion.id,
			botDifficulty: difficulty,
			teamId: String(teamId),
			position: "MIDDLE",
			botUuid: ""
		});
		onClose();
	});
	return u("div", {
		class: "rlc-veil",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t("addBot"),
		children: u("div", {
			class: "rlc-dialog rlc-bot-picker",
			children: [
				u("p", { children: t("champion") }),
				u("div", {
					class: "rlc-chip-row rlc-bot-list",
					children: [...bots].sort((a, b) => a.name.localeCompare(b.name)).map((b) => u("button", {
						type: "button",
						class: "rlc-queue-chip",
						"aria-pressed": champion?.id === b.id,
						onClick: () => {
							setChampion(b);
							if (difficulty && !b.botDifficulties.includes(difficulty)) setDifficulty(null);
						},
						children: b.name
					}, b.id))
				}),
				u("p", { children: t("difficulty") }),
				u("div", {
					class: "rlc-chip-row",
					children: (champion?.botDifficulties ?? []).map((d) => u("button", {
						type: "button",
						class: "rlc-queue-chip",
						"aria-pressed": difficulty === d,
						onClick: () => setDifficulty(d),
						children: DIFFICULTY[d] ? t(DIFFICULTY[d]) : d
					}, d))
				}),
				u("div", {
					class: "rlc-dialog-actions",
					children: [u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: !champion || !difficulty || add.pending,
						onClick: () => add.run(),
						children: t("add")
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
}
var DIFFICULTY, getJson;
function init_BotPicker() {
	return (init_BotPicker = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_useAction();
		init_useEscape();
		init_jsxRuntime();
		DIFFICULTY = {
			INTRO: "botINTRO",
			RSINTRO: "botINTRO",
			EASY: "botEASY",
			RSBEGINNER: "botEASY",
			MEDIUM: "botMEDIUM",
			RSINTERMEDIATE: "botMEDIUM",
			HARD: "botHARD"
		};
		getJson = (url) => fetch(url).then((r) => r.ok ? r.json() : null);
	})))();
}

function friendDrag(f) {
	if (!f.summonerId) return {};
	return {
		draggable: true,
		onDragStart: (e) => {
			e.dataTransfer?.setData(FRIEND_DRAG, String(f.summonerId));
			if (e.dataTransfer) e.dataTransfer.effectAllowed = "copy";
		}
	};
}
function canBeInvitedBy(f, me) {
	const platform = !me?.platformId || !f.platformId || f.platformId === me.platformId;
	const product = !me?.product || !f.product || f.product === me.product;
	return INVITABLE.has(f.availability) && platform && product;
}
function matches(p, words) {
	const key = `${p.name || ""}${p.gameName || ""}#${p.gameTag || ""}`.toLowerCase().replace(/\s/g, "");
	return words.every((w) => key.includes(w.toLowerCase()));
}
function recentOrder(list) {
	return [...list].sort((a, b) => a.honor === b.honor ? b.gameId - a.gameId : a.honor ? -1 : 1);
}
function InviteFriends({ friends, groups = [], me, memberIds = [], exclude, onClose }) {
	useEscape(onClose);
	const [gameName, setGameName] = d("");
	const [tagLine, setTagLine] = d("");
	const [error, setError] = d("");
	const [shake, setShake] = d(0);
	const [selected, setSelected] = d(() => new Set());
	const [byName, setByName] = d([]);
	const [recent, setRecent] = d([]);
	const [closed, setClosed] = d(() => new Set());
	const tagInput = T(null);
	const nameInput = T(null);
	A(() => {
		nameInput.current?.focus();
		let live = true;
		(async () => {
			if (await getJson$1(RECENT_OFF) === true) return;
			const [list, honors] = await Promise.all([getJson$1("/lol-match-history/v1/recently-played-summoners"), getJson$1("/lol-honor-v2/v1/recognition-history")]);
			const honored = new Set((Array.isArray(honors) ? honors : []).map((h) => h.summonerId));
			if (live && Array.isArray(list)) setRecent(recentOrder(list.map((r) => ({
				...r,
				honor: honored.has(r.summonerId)
			}))));
		})();
		return () => void (live = false);
	}, []);
	const members = new Set(memberIds);
	const inviteable = friends.filter((f) => f.summonerId && canBeInvitedBy(f, me) && !members.has(f.summonerId) && !exclude.has(f.puuid));
	const words = (gameName || tagLine ? `${gameName} ${tagLine}` : "").split(" ");
	const shown = (list) => list.filter((p) => matches(p, words));
	const recentPlayers = recent.filter((r) => r.summonerId && !members.has(r.summonerId)).map((r) => ({
		summonerId: r.summonerId,
		puuid: r.puuid,
		name: r.summonerName,
		gameName: r.gameName,
		gameTag: r.tagLine
	}));
	const userGroups = groups.filter((g) => !g.isMetaGroup && !HIDDEN_GROUPS.has(g.name)).sort((a, b) => b.priority - a.priority);
	const grouped = userGroups.length ? userGroups.map((g) => ({
		key: `g${g.id}`,
		name: g.name === DEFAULT_GROUP ? t("groupGeneral") : g.name,
		players: inviteable.filter((f) => f.displayGroupId === g.id && f.relationshipOnRiot !== "none").map(fromFriend)
	})) : [{
		key: "gall",
		name: t("groupGeneral"),
		players: inviteable.map(fromFriend)
	}];
	const sections = [
		{
			key: "byname",
			name: t("inviteByName"),
			players: byName
		},
		...recentPlayers.length ? [{
			key: "recent",
			name: t("inviteRecent"),
			players: recentPlayers
		}] : [],
		...grouped
	];
	const fail = (text) => {
		setError(text);
		setShake((n) => n + 1);
	};
	const toggle = (id) => setSelected((s) => {
		const next = new Set(s);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		return next;
	});
	const add = (found) => {
		const id = found.summonerId;
		const friend = friends.find((f) => f.summonerId === id);
		if (members.has(id) || friend && !canBeInvitedBy(friend, me)) return fail(t("inviteNotAvailable"));
		if (!(inviteable.some((f) => f.summonerId === id) || byName.some((p) => p.summonerId === id))) setByName((list) => [{
			summonerId: id,
			puuid: found.puuid,
			name: found.displayName,
			gameName: found.gameName,
			gameTag: found.tagLine
		}, ...list]);
		setSelected((s) => new Set(s).add(id));
		setError("");
		setGameName("");
		setTagLine("");
	};
	const lookup = useAction(async () => {
		const name = gameName.trim();
		const tag = tagLine.trim();
		if (!name) return;
		if (!tag) return fail(t("inviteNoTagline"));
		let found = null;
		try {
			found = await request("POST", "/lol-summoner/v1/summoners/aliases", [{
				gameName: name,
				tagLine: tag
			}]);
		} catch {
			setShake((n) => n + 1);
			return;
		}
		const first = Array.isArray(found) ? found[0] : null;
		if (!first?.summonerId) return fail(t("inviteNotFound"));
		add(first);
	});
	const send = useAction(async () => {
		const ids = [...selected];
		if (!ids.length) return;
		await request("POST", "/lol-lobby/v2/lobby/invitations", ids.map((toSummonerId) => ({ toSummonerId })));
		onClose();
	});
	const onKey = (e) => {
		if (e.key === "Enter") lookup.run();
	};
	return u("div", {
		class: "rlc-veil",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t("invite"),
		children: u("div", {
			class: "rlc-dialog rlc-invite-friends",
			children: [
				u("label", {
					class: "rlc-inv-label",
					for: "rlc-inv-name",
					children: t("inviteFilter")
				}),
				u("div", {
					class: "rlc-inv-search",
					"data-shake": shake ? String(shake % 2) : void 0,
					children: [
						u("input", {
							id: "rlc-inv-name",
							ref: nameInput,
							type: "text",
							class: "rlc-input rlc-inv-name",
							placeholder: t("inviteGameName"),
							"aria-label": t("inviteGameName"),
							value: gameName,
							onInput: (e) => {
								const value = e.currentTarget.value;
								setError("");
								const hash = value.indexOf("#");
								if (hash >= 0) {
									setGameName(value.slice(0, hash));
									setTagLine(value.slice(hash + 1).replace(/#/g, ""));
									tagInput.current?.focus();
								} else setGameName(value);
							},
							onKeyDown: onKey
						}),
						u("span", {
							class: "rlc-inv-hash",
							"aria-hidden": "true",
							children: "#"
						}),
						u("input", {
							ref: tagInput,
							type: "text",
							class: "rlc-input rlc-inv-tag",
							placeholder: t("inviteTagline"),
							"aria-label": t("inviteTagline"),
							value: tagLine,
							onInput: (e) => {
								setError("");
								setTagLine(e.currentTarget.value.replace(/#/g, ""));
							},
							onKeyDown: onKey
						})
					]
				}),
				error ? u("p", {
					class: "rlc-inv-error",
					role: "status",
					children: error
				}) : null,
				u("h3", {
					class: "rlc-inv-available",
					children: t("inviteAvailable")
				}),
				u("div", {
					class: "rlc-inv-groups",
					children: sections.map((s) => {
						const open = !closed.has(s.key);
						const list = shown(s.players);
						return u("section", {
							class: "rlc-inv-group",
							"data-open": open ? "true" : void 0,
							children: [u("button", {
								type: "button",
								class: "rlc-inv-head",
								"aria-expanded": open,
								onClick: () => setClosed((c) => c.has(s.key) ? new Set([...c].filter((k) => k !== s.key)) : new Set(c).add(s.key)),
								children: [u("span", {
									class: "rlc-inv-caret",
									"aria-hidden": "true"
								}), s.name]
							}), open ? list.map((p) => u("button", {
								type: "button",
								class: "rlc-friend rlc-inv-player",
								role: "checkbox",
								"aria-checked": selected.has(p.summonerId),
								onClick: () => toggle(p.summonerId),
								children: [u("span", {
									class: "rlc-inv-check",
									"aria-hidden": "true"
								}), u("span", {
									class: "rlc-inv-who",
									children: [p.gameName || p.name, p.gameTag ? u("small", { children: ["#", p.gameTag] }) : null]
								})]
							}, `${s.key}-${p.summonerId}`)) : null]
						}, s.key);
					})
				}),
				u("div", {
					class: "rlc-dialog-actions",
					children: [u("button", {
						type: "button",
						class: "rlc-button",
						onClick: onClose,
						children: t("cancel")
					}), u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: !selected.size || send.pending,
						onClick: () => send.run(),
						children: t("inviteSend")
					})]
				})
			]
		})
	});
}
var FRIEND_DRAG, INVITABLE, HIDDEN_GROUPS, DEFAULT_GROUP, RECENT_OFF, fromFriend;
function init_InviteFriends() {
	return (init_InviteFriends = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_useAction();
		init_useEscape();
		init_data();
		init_jsxRuntime();
		FRIEND_DRAG = "application/x-rlc-friend";
		INVITABLE = new Set(["chat", "away"]);
		HIDDEN_GROUPS = new Set([
			"DISCORD",
			"OFFLINE",
			"MOBILE"
		]);
		DEFAULT_GROUP = "**Default";
		RECENT_OFF = "/lol-client-config/v3/client-config/lol.client_settings.match_history.recently_played_summoners.invite_dialog_disabled";
		fromFriend = (f) => ({
			summonerId: f.summonerId,
			puuid: f.puuid,
			name: f.name,
			gameName: f.gameName,
			gameTag: f.gameTag
		});
	})))();
}

function inviteStatus(state) {
	if (state === "Accepted" || state === "Joined") return "joined";
	if (state === "Declined" || state === "Error" || state === "Kicked") return "declined";
	return "pending";
}
function useInviteName(invite, name) {
	const [found, setFound] = d(null);
	const puuid = invite.toSummonerName ? null : invite.toPuuid;
	A(() => {
		setFound(null);
		if (!puuid) return;
		let live = true;
		name(puuid).then((n) => live && setFound(n));
		return () => void (live = false);
	}, [puuid, name]);
	return invite.toSummonerName || found || "";
}
function Invites({ invitations, name, canInvite = false }) {
	const [hover, setHover] = d(false);
	const [pinned, setPinned] = d(false);
	useEscape(() => setPinned(false));
	if (!invitations.length) return null;
	const pending = invitations.filter((v) => inviteStatus(v.state) === "pending").length;
	const open = hover || pinned;
	return u("div", {
		class: "rlc-voice-group rlc-inv",
		onMouseLeave: () => setHover(false),
		children: [open ? u("div", {
			class: "rlc-voice-pop",
			role: "list",
			"aria-label": t("invitesTitle"),
			children: [u("p", {
				class: "rlc-voice-pop-title",
				children: t("invitesTitle")
			}), invitations.map((v) => u(InviteRow, {
				invite: v,
				name,
				canInvite
			}, v.invitationId || v.toPuuid))]
		}) : null, u("button", {
			type: "button",
			class: "rlc-button rlc-voice-people",
			"data-variant": "pill",
			"aria-expanded": open,
			"aria-label": `${t("invitesTitle")}: ${invitations.length}`,
			onMouseEnter: () => setHover(true),
			onFocus: () => setHover(true),
			onBlur: () => setHover(false),
			onClick: () => setPinned(!pinned),
			children: [u("svg", {
				viewBox: "0 0 24 24",
				width: "16",
				height: "16",
				"aria-hidden": "true",
				children: u("path", {
					d: "M4 6h16v12H4zM4 7l8 6 8-6",
					fill: "none",
					stroke: "currentColor",
					"stroke-width": "1.8",
					"stroke-linejoin": "round"
				})
			}), pending ? u("span", {
				class: "rlc-voice-count",
				children: pending
			}) : null]
		})]
	});
}
function InviteRow({ invite, name, canInvite }) {
	const who = useInviteName(invite, name);
	const status = inviteStatus(invite.state);
	const again = useAction(() => request("POST", "/lol-lobby/v2/lobby/invitations", [{
		toSummonerId: invite.toSummonerId,
		toPuuid: invite.toPuuid
	}]));
	return u("div", {
		class: "rlc-voice-person rlc-inv-row",
		role: "listitem",
		"data-status": status,
		"aria-label": `${who} · ${t(LABEL[status])}`,
		children: [
			u("span", {
				class: "rlc-voice-name",
				children: who
			}),
			u("span", {
				class: "rlc-inv-state",
				title: t(LABEL[status]),
				"aria-hidden": "true",
				children: status === "pending" ? u("span", {
					class: "rlc-inv-dots",
					children: [
						u("i", {}),
						u("i", {}),
						u("i", {})
					]
				}) : status === "joined" ? u("svg", {
					viewBox: "0 0 24 24",
					width: "14",
					height: "14",
					children: u("path", {
						d: "M5 12.5l4.5 4.5L19 7.5",
						fill: "none",
						stroke: "currentColor",
						"stroke-width": "2.2",
						"stroke-linecap": "round",
						"stroke-linejoin": "round"
					})
				}) : u("svg", {
					viewBox: "0 0 24 24",
					width: "14",
					height: "14",
					children: u("path", {
						d: "M6 6l12 12M18 6L6 18",
						fill: "none",
						stroke: "currentColor",
						"stroke-width": "2.2",
						"stroke-linecap": "round"
					})
				})
			}),
			canInvite && status !== "joined" ? u("button", {
				type: "button",
				class: "rlc-inv-again",
				"aria-label": `${t("inviteAgain")}: ${who}`,
				title: t("inviteAgain"),
				disabled: again.pending,
				onClick: () => again.run(),
				children: u("svg", {
					viewBox: "0 0 24 24",
					width: "14",
					height: "14",
					"aria-hidden": "true",
					children: u("path", {
						d: "M19 12a7 7 0 1 1-2-4.9M19 4v4h-4",
						fill: "none",
						stroke: "currentColor",
						"stroke-width": "2",
						"stroke-linecap": "round",
						"stroke-linejoin": "round"
					})
				})
			}) : null
		]
	});
}
var LABEL;
function init_Invites() {
	return (init_Invites = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_useAction();
		init_useEscape();
		init_jsxRuntime();
		LABEL = {
			pending: "invitePending",
			joined: "inviteJoined",
			declined: "inviteDeclined"
		};
	})))();
}

function MemberMenu({ items, floating = false }) {
	const [open, setOpen] = d(null);
	const button = T(null);
	const toggle = () => {
		if (open) return setOpen(null);
		if (!floating) return setOpen({ right: 0 });
		const r = localRect(button.current);
		const right = viewWidth() - r.right;
		const below = viewHeight() - r.bottom;
		setOpen(below >= items.length * ITEM_H + 24 ? {
			top: r.bottom + 6,
			right
		} : {
			bottom: viewHeight() - r.top + 6,
			right
		});
	};
	const list = open ? u(MenuList, {
		items,
		close: () => setOpen(null),
		place: floating ? open : null
	}) : null;
	const root = floating ? document.getElementById("rlc-root") : null;
	return u(x, { children: [u("button", {
		type: "button",
		ref: button,
		class: "rlc-col-menu",
		"aria-label": t("memberActions"),
		"aria-expanded": !!open,
		onClick: toggle,
		children: "⋯"
	}), list && root ? W(list, root) : list] });
}
function placeAt(x, y, count) {
	const below = viewHeight() - y;
	const right = viewWidth() - x;
	return {
		...below >= count * ITEM_H + 24 ? { top: y } : { bottom: viewHeight() - y },
		...right >= MENU_W ? { left: x } : { right: viewWidth() - x }
	};
}
function ContextMenu({ items, at, onClose }) {
	const list = u(MenuList, {
		items,
		close: onClose,
		place: placeAt(at.x, at.y, items.length)
	});
	const root = document.getElementById("rlc-root");
	return root ? W(list, root) : list;
}
function MenuList({ items, close, place }) {
	useEscape(close);
	A(() => {
		const previous = closeShown;
		closeShown = close;
		previous?.();
		return () => void (closeShown === close && (closeShown = null));
	}, []);
	const style = place ? {
		top: px(place.top),
		bottom: px(place.bottom),
		left: px(place.left),
		right: px(place.right)
	} : void 0;
	return u(x, { children: [u("div", {
		class: "rlc-menu-backdrop",
		"data-floating": place ? "true" : void 0,
		onClick: close,
		onContextMenu: (e) => {
			e.preventDefault();
			close();
		}
	}), u("div", {
		class: "rlc-menu",
		role: "menu",
		"data-floating": place ? "true" : void 0,
		style,
		children: items.map((item) => u("button", {
			type: "button",
			role: "menuitem",
			onClick: () => {
				close();
				item.run();
			},
			children: item.label
		}, item.label))
	})] });
}
var ITEM_H, MENU_W, px, closeShown;
function init_MemberMenu() {
	return (init_MemberMenu = __esmMin((() => {
		init_preact();
		init_hooks();
		init_i18n();
		init_useEscape();
		init_geometry();
		init_jsxRuntime();
		ITEM_H = 34;
		MENU_W = 200;
		px = (v) => v !== void 0 ? `${v}px` : "auto";
		closeShown = null;
	})))();
}

function choose(first, second, slot, p) {
	const valid = (x) => positionKey(x) ? x : "UNSELECTED";
	if (slot === 0) return [p, p === "FILL" ? "UNSELECTED" : second === p ? valid(first) : valid(second)];
	return [first === p ? valid(second) : valid(first), p];
}
function PositionIcons({ first, second, editable, scarce = [], force = false, primaryOnly = false }) {
	const [shown, setShown] = d(null);
	const [open, setOpen] = d(null);
	A(() => setShown(null), [first, second]);
	const [a, b] = shown ?? [first, second];
	const forced = force && scarce.length > 0;
	const slots = primaryOnly || a === "FILL" || forced && inDemand(scarce, a) ? [[0, a]] : [[0, a], [1, b]];
	const pick = (slot, p) => {
		setOpen(null);
		const next = choose(a, b, slot, p);
		setShown(next);
		request("PUT", "/lol-lobby/v2/lobby/members/localMember/position-preferences", {
			firstPreference: next[0],
			secondPreference: next[1]
		}).catch(() => setShown(null));
	};
	return u("span", {
		class: "rlc-pos",
		children: [slots.map(([slot, p]) => {
			const label = `${t(slot === 0 ? "lobbyPosPrimary" : "lobbyPosSecondary")}: ${t(positionKey(p) ?? "lobbyPosNone")}`;
			return editable ? u("button", {
				type: "button",
				class: "rlc-pos-slot",
				"data-scarce": p !== "FILL" && scarce.includes(p) ? "true" : void 0,
				"aria-label": label,
				title: label,
				"aria-expanded": open === slot,
				onClick: () => setOpen(open === slot ? null : slot),
				children: u(RoleIcon, { role: p })
			}, slot) : u("span", {
				class: "rlc-pos-slot",
				title: label,
				role: "img",
				"aria-label": label,
				children: u(RoleIcon, { role: p })
			}, slot);
		}), open !== null ? u(Picker, {
			slot: open,
			current: open === 0 ? a : b,
			other: open === 0 ? b : a,
			scarce,
			only: open === 1 && forced && !inDemand(scarce, a) ? scarce : null,
			onPick: (p) => pick(open, p),
			onClose: () => setOpen(null)
		}) : null]
	});
}
function Picker({ slot, current, other, scarce, only, onPick, onClose }) {
	useEscape(onClose);
	const list = only ? POSITIONS.filter((p) => only.includes(p)) : POSITIONS;
	return u(x, { children: [u("div", {
		class: "rlc-menu-backdrop",
		onClick: onClose
	}), u("div", {
		class: "rlc-pos-picker",
		role: "dialog",
		"aria-label": t(slot === 0 ? "lobbyPosPrimary" : "lobbyPosSecondary"),
		children: list.map((p) => {
			const hot = p !== "FILL" && scarce.includes(p);
			const label = hot ? `${t(positionKey(p))} · ${t("posInDemand")}` : t(positionKey(p));
			return u("button", {
				type: "button",
				class: "rlc-pos-option",
				"aria-pressed": p === current,
				"data-other": p === other ? "true" : void 0,
				"data-scarce": hot ? "true" : void 0,
				"aria-label": label,
				title: label,
				onClick: () => onPick(p),
				children: u(RoleIcon, { role: p })
			}, p);
		})
	})] });
}
var inDemand;
function init_Positions() {
	return (init_Positions = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_RoleIcon();
		init_useEscape();
		init_format();
		init_jsxRuntime();
		inDemand = (scarce, p) => p === "FILL" || scarce.includes(p);
	})))();
}

function Stage({ band, children }) {
	return u("div", {
		class: "rlc-stage",
		"data-band": band,
		children
	});
}
function Column({ member, profile, name, splash: splashOf, isLocal = false, showPositions = false, scarce, forceScarce, primaryOnly, label, editPositions = false, rankQueue = null, menu, actions, empty, slots, searching = false, banner, peek }) {
	const splash = useDecoded(useSplash(member, profile, splashOf));
	const resolved = useName(member, name);
	const [menuAt, setMenuAt] = d(null);
	if (!member) return u("div", {
		class: "rlc-col",
		"data-empty": "true",
		children: u("div", {
			class: "rlc-col-empty",
			children: empty
		})
	});
	const body = u(x, { children: [
		u("span", {
			class: "rlc-col-name",
			children: [u("span", {
				class: "rlc-col-nick",
				children: label ?? resolved
			}), member.isLeader ? u("span", {
				class: "rlc-col-leader",
				title: t("leaderMark"),
				"aria-label": t("leaderMark"),
				children: " ★"
			}) : null]
		}),
		showPositions ? u(PositionIcons, {
			first: member.firstPositionPreference,
			second: member.secondPositionPreference,
			editable: editPositions,
			scarce,
			force: forceScarce,
			primaryOnly
		}) : null,
		member.isBot ? null : u(Rank, {
			puuid: member.puuid,
			queue: rankQueue
		}),
		slots
	] });
	const waiting = member.ready === false && !member.isBot && !searching;
	const hasActions = !!actions?.length;
	return u("div", {
		class: "rlc-col",
		"data-local": isLocal ? "true" : void 0,
		"data-unready": waiting ? "true" : void 0,
		"data-ef-banner": banner,
		"data-ef-peek": peek,
		onContextMenu: hasActions ? (e) => {
			e.preventDefault();
			setMenuAt({
				x: local(e.clientX),
				y: local(e.clientY)
			});
		} : void 0,
		children: [
			waiting ? u("span", {
				class: "rlc-col-wait",
				role: "status",
				"aria-label": t("socNotReady"),
				title: t("socNotReady"),
				children: [
					u("i", {}),
					u("i", {}),
					u("i", {})
				]
			}) : null,
			splash ? u("div", {
				class: "rlc-col-splash",
				style: { backgroundImage: `url("${splash}")` }
			}) : null,
			u("div", {
				class: "rlc-col-info",
				children: body
			}),
			menu,
			menuAt && hasActions ? u(ContextMenu, {
				items: actions,
				at: menuAt,
				onClose: () => setMenuAt(null)
			}) : null
		]
	});
}
function Invited({ invite, name }) {
	const who = useInviteName(invite, name);
	return u("div", {
		class: "rlc-col-invited",
		children: [u("span", {
			class: "rlc-col-nick",
			children: who
		}), u("small", { children: t("invitePending") })]
	});
}
function useName(member, name) {
	const [found, setFound] = d(null);
	const direct = member?.summonerName || null;
	const puuid = member && !direct && !member.isBot ? member.puuid : null;
	A(() => {
		setFound(null);
		if (!puuid) return;
		let live = true;
		name(puuid).then((n) => live && setFound(n));
		return () => void (live = false);
	}, [puuid, name]);
	return direct ?? found ?? "";
}
function useSplash(member, profile, splashOf) {
	const [url, setUrl] = d(null);
	const puuid = member && !member.isBot ? member.puuid : null;
	A(() => {
		setUrl(null);
		if (!puuid) return;
		let live = true;
		profile(puuid).then((p) => splashOf(p?.backgroundSkinId)).then((u) => live && setUrl(u));
		return () => void (live = false);
	}, [
		puuid,
		profile,
		splashOf
	]);
	return url;
}
function arenaTeams(members, slots, size) {
	const teams = Array.from({ length: Math.ceil(Math.max(slots, members.length) / size) }, () => Array(size).fill(null));
	const loose = [];
	for (const m of members) {
		const row = teams[(m.subteamIndex ?? 0) - 1];
		const i = (m.intraSubteamPosition ?? 0) - 1;
		if (row && i >= 0 && i < size && !row[i]) row[i] = m;
		else loose.push(m);
	}
	for (const m of loose) {
		const row = teams.find((r) => r.includes(null));
		row[row.indexOf(null)] = m;
	}
	return teams;
}
function init_Stage() {
	return (init_Stage = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_Rank();
		init_useDecoded();
		init_geometry();
		init_Invites();
		init_MemberMenu();
		init_Positions();
		init_jsxRuntime();
	})))();
}

function normalizeSlots(slots) {
	return [slots?.[0] ?? emptySlot(), slots?.[1] ?? emptySlot()];
}
function spellsFor(position, spell1, spell2) {
	if (position === "JUNGLE") {
		if (spell1 === SMITE || spell2 === SMITE) return [spell1, spell2];
		return spell1 === FLASH ? [spell1, SMITE] : [SMITE, spell2];
	}
	const swap = ROUTE_SPELL[position] ?? HEAL;
	const pick = (s, other) => s === SMITE ? other === swap ? HEAL : swap : s;
	return [pick(spell1, spell2), pick(spell2, spell1)];
}
function withPosition(slots, i, p) {
	const next = [{ ...slots[0] }, { ...slots[1] }];
	const other = next[1 - i];
	if (other.positionPreference === p) other.positionPreference = next[i].positionPreference;
	next[i].positionPreference = p;
	for (const s of next) [s.spell1, s.spell2] = spellsFor(s.positionPreference, s.spell1, s.spell2);
	return next;
}
function withChampion(slots, i, championId, perks) {
	const next = [{ ...slots[0] }, { ...slots[1] }];
	const other = next[1 - i];
	if (other.championId === championId) [other.championId, other.skinId, other.perks] = [
		next[i].championId,
		next[i].skinId,
		next[i].perks
	];
	Object.assign(next[i], {
		championId,
		skinId: championId * 1e3,
		perks
	});
	for (const s of next) if (!s.spell1 || !s.spell2) [s.spell1, s.spell2] = spellsFor(s.positionPreference, FLASH, ROUTE_SPELL[s.positionPreference] ?? HEAL);
	return next;
}
function editedPage(before, after) {
	const old = new Map(before.map((p) => [p.id, p.lastModified ?? 0]));
	return after.filter((p) => p.isValid && p.selectedPerkIds?.length && old.get(p.id) !== (p.lastModified ?? 0)).sort((a, b) => (b.lastModified ?? 0) - (a.lastModified ?? 0))[0] ?? null;
}
function useOwnedSkins(summonerId, championId) {
	const [skins, setSkins] = d([]);
	A(() => {
		setSkins([]);
		if (!championId) return;
		let live = true;
		getJson$1(`/lol-champions/v1/inventories/${summonerId}/champions/${championId}/skins`).then((l) => live && setSkins((l ?? []).filter((s) => s.ownership?.owned || s.id === championId * 1e3)));
		return () => void (live = false);
	}, [summonerId, championId]);
	return skins;
}
function quickPlayProblem(restrictions, scarce) {
	const r = restrictions?.find((x) => x.restrictionCode.startsWith("QP"));
	if (!r) return null;
	if (r.restrictionCode === "QPInvalidChampionSelectionRestriction") return t("qpNeedChampion");
	if (/Scarce/.test(r.restrictionCode)) return `${t("qpNeedScarce")} ${(scarce ?? []).map((p) => t(positionKey(p) ?? "lobbyPosNone")).join(", ")}`;
	if (/NonUnique/.test(r.restrictionCode)) return t("qpNotUnique");
	return t("qpInvalid");
}
function SlotStrip({ slots, champions, onEdit }) {
	const [a, b] = normalizeSlots(slots);
	const shown = secondaryHidden(a.positionPreference) ? [[0, a]] : [[0, a], [1, b]];
	return u("span", {
		class: "rlc-qp-strip",
		children: shown.map(([i, s]) => {
			const champ = champions.get(s.championId);
			const label = `${t(i === 0 ? "lobbyPosPrimary" : "lobbyPosSecondary")}: ${champ?.name ?? t("qpPickChampion")} · ${t(positionKey(s.positionPreference) ?? "lobbyPosNone")}`;
			const body = u(x, { children: [champ?.icon ? u("img", {
				src: champ.icon,
				alt: ""
			}) : u("i", {
				"aria-hidden": "true",
				children: "+"
			}), u(RoleIcon, { role: s.positionPreference })] });
			return onEdit ? u("button", {
				type: "button",
				class: "rlc-qp-slot",
				"aria-label": label,
				title: label,
				onClick: () => onEdit(i),
				children: body
			}, i) : u("span", {
				class: "rlc-qp-slot",
				role: "img",
				"aria-label": label,
				title: label,
				children: body
			}, i);
		})
	});
}
function QuickPlayEditor({ lcu, slots: current, queueId, summonerId, initial, scarce = [], onClose }) {
	const [editing, setEditing] = d(null);
	useEscape(() => !editing && onClose());
	const [tab, setTab] = d(initial);
	const [query, setQuery] = d("");
	const [champions, setChampions] = d(new Map());
	const [spells, setSpells] = d([]);
	const [playable, setPlayable] = d(null);
	const [spellOpen, setSpellOpen] = d(null);
	A(() => {
		let live = true;
		lcu.game.champions().then((m) => live && setChampions(m));
		lcu.game.spells().then((m) => live && setSpells([...m.values()].filter((s) => s.gameModes.includes("SWIFTPLAY")).sort((a, b) => a.name.localeCompare(b.name))));
		getJson$1(`/lol-champions/v1/inventories/${summonerId}/${queueId}/champions-minimal-per-queue`).then((l) => live && setPlayable((l ?? []).map((c) => c.id).filter((id) => id > 0)));
		return () => void (live = false);
	}, [
		lcu,
		summonerId,
		queueId
	]);
	const slots = normalizeSlots(current);
	const put = useAction((next) => save(next));
	const slot = slots[tab];
	const hidden = secondaryHidden(slots[0].positionPreference);
	const pickChampion = useAction(async (id) => save(withChampion(slots, tab, id, await perksFor(id, slot.positionPreference))));
	const skins = useOwnedSkins(summonerId, slot.championId);
	const [pages, setPages] = d([]);
	const [allPages, setAllPages] = d([]);
	const loadPages = () => getJson$1("/lol-perks/v1/pages").then((l) => {
		setAllPages(l ?? []);
		setPages((l ?? []).filter((p) => p.isValid && p.selectedPerkIds?.length));
		return l ?? [];
	});
	A(() => void loadPages(), []);
	const closeRunes = async () => {
		const before = editing ?? [];
		setEditing(null);
		const page = editedPage(before, await loadPages());
		if (page) put.run(withSlot({ perks: pagePerks(page) }));
	};
	const withSlot = (patch) => tab === 0 ? [{
		...slots[0],
		...patch
	}, slots[1]] : [slots[0], {
		...slots[1],
		...patch
	}];
	const recommended = useAction(async () => save(withSlot({ perks: await perksFor(slot.championId, slot.positionPreference) })));
	const currentPage = pages.find((p) => pagePerks(p) === slot.perks);
	const q = query.trim().toLowerCase();
	const list = (playable ?? []).map((id) => champions.get(id)).filter((c) => !!c && (!q || c.name.toLowerCase().includes(q))).sort((a, b) => a.name.localeCompare(b.name));
	const busy = put.pending || pickChampion.pending || recommended.pending;
	const spellOf = (id) => spells.find((s) => s.id === id);
	const setSpell = (which, id) => {
		setSpellOpen(null);
		const s = { ...slot };
		const [mine, other] = which === 1 ? [s.spell1, s.spell2] : [s.spell2, s.spell1];
		if (id === mine) return;
		if (which === 1) [s.spell1, s.spell2] = [id, id === other ? mine : s.spell2];
		else [s.spell1, s.spell2] = [id === other ? mine : s.spell1, id];
		const next = tab === 0 ? [s, slots[1]] : [slots[0], s];
		put.run(next);
	};
	return u("section", {
		class: "rlc-sheet-drawer rlc-qp",
		role: "dialog",
		"aria-label": t("qpTitle"),
		children: [
			u("header", {
				class: "rlc-sheet-head",
				children: [u("nav", {
					class: "rlc-sheet-tabs",
					role: "tablist",
					children: [0, 1].map((i) => i === 1 && hidden ? null : u("button", {
						type: "button",
						role: "tab",
						"aria-selected": tab === i,
						onClick: () => setTab(i),
						children: t(i === 0 ? "lobbyPosPrimary" : "lobbyPosSecondary")
					}, i))
				}), u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					onClick: onClose,
					children: t("close")
				})]
			}),
			u("aside", {
				class: "rlc-sheet-preview",
				children: [
					u("div", {
						class: "rlc-qp-pick",
						children: [champions.get(slot.championId)?.icon ? u("img", {
							src: champions.get(slot.championId).icon,
							alt: ""
						}) : u("span", {
							"aria-hidden": "true",
							children: "?"
						}), u("h3", { children: champions.get(slot.championId)?.name ?? t("qpPickChampion") })]
					}),
					u("div", {
						class: "rlc-qp-positions",
						role: "radiogroup",
						"aria-label": t("qpPosition"),
						children: POSITIONS.filter((p) => tab === 0 || p !== "FILL").map((p) => u("button", {
							type: "button",
							role: "radio",
							"aria-checked": slot.positionPreference === p,
							"data-scarce": scarce.includes(p) ? "true" : void 0,
							"aria-label": t(positionKey(p)),
							title: scarce.includes(p) ? `${t(positionKey(p))} · ${t("qpScarce")}` : t(positionKey(p)),
							disabled: busy,
							onClick: () => put.run(withPosition(slots, tab, p)),
							children: u(RoleIcon, { role: p })
						}, p))
					}),
					u("div", {
						class: "rlc-qp-spells",
						children: [[1, 2].map((w) => {
							const sp = spellOf(w === 1 ? slot.spell1 : slot.spell2);
							return u("button", {
								type: "button",
								class: "rlc-cs-spell-slot",
								"aria-label": `${t("spell")} ${w}: ${sp?.name ?? ""}`,
								title: sp?.name,
								"aria-expanded": spellOpen === w,
								onClick: () => setSpellOpen(spellOpen === w ? null : w),
								children: sp?.icon ? u("img", {
									src: sp.icon,
									alt: ""
								}) : null
							}, w);
						}), spellOpen ? u("div", {
							class: "rlc-cs-spell-list",
							role: "menu",
							children: spells.map((s) => u("button", {
								type: "button",
								role: "menuitem",
								class: "rlc-cs-spell-option",
								"aria-label": s.name,
								title: s.name,
								disabled: busy,
								onClick: () => setSpell(spellOpen, s.id),
								children: s.icon ? u("img", {
									src: s.icon,
									alt: ""
								}) : s.name
							}, s.id))
						}) : null]
					}),
					skins.length > 1 ? u("div", {
						class: "rlc-qp-skins",
						role: "radiogroup",
						"aria-label": t("tabSkins"),
						children: skins.map((s) => u("button", {
							type: "button",
							role: "radio",
							"aria-checked": (slot.skinId || slot.championId * 1e3) === s.id,
							"aria-label": s.name,
							title: s.name,
							disabled: busy,
							onClick: () => put.run(withSlot({ skinId: s.id })),
							children: s.tilePath ? u("img", {
								src: s.tilePath,
								alt: "",
								loading: "lazy"
							}) : s.name
						}, s.id))
					}) : null,
					slot.championId ? u("label", {
						class: "rlc-qp-runes",
						children: [u("span", { children: t("runeOpen") }), u("span", {
							class: "rlc-qp-runes-row",
							children: [u("select", {
								class: "rlc-input",
								value: currentPage ? String(currentPage.id) : "reco",
								disabled: busy,
								onChange: (e) => {
									const v = e.currentTarget.value;
									const page = pages.find((p) => String(p.id) === v);
									if (page) put.run(withSlot({ perks: pagePerks(page) }));
									else recommended.run();
								},
								children: [u("option", {
									value: "reco",
									children: t("qpRunesReco")
								}), pages.map((p) => u("option", {
									value: String(p.id),
									children: p.name
								}, p.id))]
							}), u("button", {
								type: "button",
								class: "rlc-qp-runes-edit",
								"aria-label": t("qpRunesEdit"),
								title: t("qpRunesEdit"),
								disabled: busy,
								onClick: () => setEditing(allPages),
								children: u("svg", {
									viewBox: "0 0 24 24",
									width: "16",
									height: "16",
									"aria-hidden": "true",
									children: u("path", {
										fill: "currentColor",
										d: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.21a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
									})
								})
							})]
						})]
					}) : null,
					u("p", {
						class: "rlc-sheet-desc",
						children: t("qpRunesNote")
					})
				]
			}),
			u("div", {
				class: "rlc-sheet-main",
				children: [u("div", {
					class: "rlc-sheet-tools",
					children: u("input", {
						type: "search",
						class: "rlc-input",
						placeholder: t("searchChampion"),
						"aria-label": t("searchChampion"),
						value: query,
						onInput: (e) => setQuery(e.currentTarget.value)
					})
				}), u("div", {
					class: "rlc-sheet-body",
					children: u("div", {
						class: "rlc-qp-grid",
						children: list.map((c) => u("button", {
							type: "button",
							class: "rlc-qp-champ",
							"aria-label": c.name,
							title: c.name,
							"aria-pressed": slot.championId === c.id,
							disabled: busy,
							onClick: () => pickChampion.run(c.id),
							children: [u("img", {
								src: c.icon,
								alt: "",
								loading: "lazy"
							}), u("span", { children: c.name })]
						}, c.id))
					})
				})]
			}),
			editing ? u(RuneEditor, {
				lcu,
				mode: "full",
				initialPageId: currentPage?.id ?? null,
				onClose: () => void closeRunes()
			}) : null
		]
	});
}
var SLOTS, FLASH, SMITE, ROUTE_SPELL, HEAL, emptySlot, secondaryHidden, perksFor, save, RuneEditor, pagePerks;
function init_QuickPlay() {
	return (init_QuickPlay = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_RoleIcon();
		init_useAction();
		init_useEscape();
		init_lazy();
		init_data();
		init_format();
		init_jsxRuntime();
		SLOTS = "/lol-lobby/v1/lobby/members/localMember/player-slots";
		FLASH = 4;
		SMITE = 11;
		ROUTE_SPELL = {
			TOP: 12,
			MIDDLE: 14,
			BOTTOM: 7,
			UTILITY: 3
		};
		HEAL = 7;
		emptySlot = () => ({
			championId: 0,
			skinId: 0,
			positionPreference: "UNSELECTED",
			perks: "",
			spell1: FLASH,
			spell2: 14
		});
		secondaryHidden = (primary) => primary === "FILL";
		perksFor = (championId, position) => getJson$1(`/lol-perks/v1/quick-play-selections/champion/${championId}/position/${position === "UNSELECTED" || position === "FILL" ? "MIDDLE" : position}`).then((p) => typeof p === "string" ? p : "");
		save = (slots) => request("PUT", SLOTS, slots);
		RuneEditor = lazyView(() => import("./RuneEditor.js").then((n) => (n.r(), n.n)).then((m) => m.RuneEditor));
		pagePerks = (p) => JSON.stringify({
			perkIds: p.selectedPerkIds,
			perkStyle: p.primaryStyleId,
			perkSubStyle: p.subStyleId
		});
	})))();
}

function seatsOf(data, botName, names) {
	if (!data) return [];
	const config = data.gameConfig;
	if (!config.isCustom && config.gameMode === "CHERRY") return [];
	const local = data.localMember;
	return (config.isCustom ? [...config.customTeam100, ...config.customTeam200] : data.members).map((m) => ({
		key: m.puuid || m.botUuid,
		who: m.summonerId === local.summonerId ? "\0me" : m.isBot ? botName(m) : m.summonerName || names.get(m.puuid) || ""
	}));
}
function Lobby({ lcu, onModes }) {
	const [panel, setPanel] = d(null);
	const [dropping, setDropping] = d(false);
	const [champions, setChampions] = d(new Map());
	const quickPlay = lcu.lobby.value.data?.gameConfig.showQuickPlaySlotSelection === true;
	A(() => {
		lobbyPanelOpen.value = panel !== null;
		return () => void (lobbyPanelOpen.value = false);
	}, [panel !== null]);
	A(() => {
		if (!quickPlay) return;
		let live = true;
		lcu.game.champions().then((m) => live && setChampions(m));
		return () => void (live = false);
	}, [quickPlay]);
	const [kicking, setKicking] = d(null);
	const [blocking, setBlocking] = d(null);
	const [requested, setRequested] = d(() => new Set());
	const bots = useBots(lcu.lobby.value.data?.gameConfig.isCustom === true, lcu.game);
	const switchTeam = useAction((team) => request("POST", `/lol-lobby/v2/lobby/team/TEAM${team === 100 ? 1 : 2}`));
	const moveTo = useAction((subteamIndex, intraSubteamPosition) => request("PUT", "/lol-lobby/v2/lobby/subteamData", {
		subteamIndex,
		intraSubteamPosition
	}));
	const data = lcu.lobby.value.data;
	const section = T(null);
	const botName = (m) => bots.find((b) => b.id === m.botChampionId)?.name ?? t("bot");
	const names = useNames(data ? data.members.filter((m) => !m.isBot && !m.summonerName).map((m) => m.puuid) : [], lcu.name);
	const banners = useBanners(seatsOf(data, botName, names));
	useFlip(section);
	if (!data) return u("section", {
		class: "rlc-lobby",
		ref: section,
		"data-ef-tools": "",
		children: [u(LobbyTools, {
			canInvite: false,
			inviteLabel: t("invite"),
			onInvite: () => {},
			children: u(Safe, { children: u(MusicTool, { doc: lcu.audioSettings.value.data }) })
		}), u(Safe, { children: u(PlatePeek, { lobby: section }) })]
	});
	const local = data.localMember;
	const config = data.gameConfig;
	const leader = local.isLeader;
	const canInvite = leader || local.allowedInviteOthers;
	const isLocal = (m) => m.summonerId === local.summonerId;
	const searching = lcu.search.value.data?.isCurrentlyInQueue === true;
	const friends = new Set((lcu.friends.value.data ?? []).map((f) => f.puuid));
	const nameOf = (m) => m.summonerName || names.get(m.puuid) || "";
	const befriend = (m) => void request("POST", "/lol-chat/v2/friend-requests", {
		direction: "out",
		puuid: m.puuid
	}).then(() => {
		setRequested((s) => new Set(s).add(m.puuid));
		window.Toast?.success(t("pgFriendSent"));
	}).catch(() => {});
	const actionsFor = (m, team = m.teamId) => {
		if (m.isBot) return leader ? [{
			label: t("removeBot"),
			run: () => void request("DELETE", `/lol-lobby/v1/lobby/custom/bots/${encodeURIComponent(m.summonerInternalName || "bot")}/${encodeURIComponent(m.botUuid)}/${team}`).catch(() => {})
		}] : [];
		if (isLocal(m)) return [];
		const friend = friends.has(m.puuid) || requested.has(m.puuid) ? [] : [{
			label: t("sendFriendRequest"),
			run: () => befriend(m)
		}];
		const profile = {
			label: t("viewProfile"),
			run: () => openProfile(m.puuid)
		};
		if (leader && !searching) return [
			{
				label: t("promote"),
				run: () => void request("POST", `${MEMBERS}/${m.summonerId}/promote`).catch(() => {})
			},
			{
				label: t("kick"),
				run: () => setKicking(m)
			},
			...friend,
			m.allowedInviteOthers ? {
				label: t("revokeInvite"),
				run: () => void request("POST", `${MEMBERS}/${m.summonerId}/revoke-invite`).catch(() => {})
			} : {
				label: t("grantInvite"),
				run: () => void request("POST", `${MEMBERS}/${m.summonerId}/grant-invite`).catch(() => {})
			},
			profile
		];
		return [
			...friend,
			{
				label: t("blockPlayer"),
				run: () => setBlocking(m)
			},
			profile
		];
	};
	const memberMenu = (m, team = m.teamId) => leader && !isLocal(m) ? u(MemberMenu, { items: actionsFor(m, team) }) : null;
	const inviteSlot = leader || local.allowedInviteOthers ? u("button", {
		type: "button",
		class: "rlc-col-invite",
		onClick: () => setPanel("invite"),
		children: ["+ ", t("invite")]
	}) : null;
	const queue = lcu.queues.value.data?.find((q) => q.id === config.queueId);
	const queueName = queue ? queueLabel(queue) : "";
	const column = (m, key, empty, team) => u(Column, {
		member: m,
		profile: lcu.profile,
		name: lcu.name,
		splash: lcu.game.splash,
		isLocal: m ? isLocal(m) : false,
		showPositions: !config.isCustom && config.showPositionSelector,
		scarce: data.scarcePositions ?? [],
		forceScarce: config.shouldForceScarcePositionSelection === true,
		primaryOnly: data.members.length >= 5,
		label: m?.isBot ? botName(m) : void 0,
		banner: m ? banners.get(m.puuid || m.botUuid) : void 0,
		peek: m && !m.isBot ? m.puuid : void 0,
		editPositions: m ? isLocal(m) : false,
		rankQueue: rankedQueueOf(config.queueId),
		menu: m ? isLocal(m) && banners.has(m.puuid || m.botUuid) ? u(BannerPicker, {}) : memberMenu(m, team) : null,
		actions: m ? actionsFor(m, team) : void 0,
		empty,
		searching,
		slots: quickPlay && m && !m.isBot ? u(SlotStrip, {
			slots: m.playerSlots,
			champions,
			onEdit: isLocal(m) ? (i) => setPanel({ qp: i }) : void 0
		}) : void 0
	}, m ? m.puuid || m.botUuid : key);
	let stage;
	let bar;
	let toolInvite = false;
	if (config.isCustom) {
		const size = Math.max(1, config.numPlayersPerTeam);
		const same = (a, b) => a.puuid !== "" && a.puuid === b.puuid || a.summonerId === b.summonerId;
		const localTeam = config.customTeam100.some((m) => same(m, local)) ? 100 : config.customTeam200.some((m) => same(m, local)) ? 200 : 0;
		const band = (team, members) => u(Stage, {
			band: team === 100 ? "blue" : "red",
			children: Array.from({ length: Math.max(size, members.length) }, (_, i) => column(members[i] ?? null, `${team}-${i}`, u(x, { children: [localTeam !== team ? u("button", {
				type: "button",
				disabled: switchTeam.pending,
				onClick: () => switchTeam.run(team),
				children: t("switchTeam")
			}) : null, leader ? u("button", {
				type: "button",
				onClick: () => setPanel({ botTeam: team }),
				children: t("addBot")
			}) : null] }), team))
		});
		const spectators = config.customSpectators.length;
		toolInvite = !!inviteSlot;
		stage = u(x, { children: [band(100, config.customTeam100), band(200, config.customTeam200)] });
		bar = u(LobbyBar, {
			lcu,
			title: config.customLobbyName,
			subtitle: [queueName, spectators === 1 ? t("spectatorOne") : spectators > 1 ? `${spectators} ${t("spectatorMany")}` : ""].filter(Boolean).join(" · "),
			leader,
			start: leader ? {
				label: t("start"),
				path: "/lol-lobby/v1/lobby/custom/start-champ-select",
				enabled: true
			} : null,
			children: inviteSlot
		});
	} else {
		const arena = config.gameMode === "CHERRY";
		if (arena) {
			const size = arenaTeamSize(config.queueId);
			stage = u("div", {
				class: "rlc-arena",
				"data-size": size,
				children: arenaTeams(data.members, config.maxLobbySize, size).map((row, ti) => {
					const label = `${t("arenaTeam")} ${ti + 1}`;
					return u("section", {
						class: "rlc-arena-team",
						"aria-label": label,
						"data-mine": row.some((m) => m && isLocal(m)) ? "true" : void 0,
						children: [u("header", {
							class: "rlc-arena-head",
							children: [u("span", { children: label }), u("small", { children: [
								row.filter(Boolean).length,
								"/",
								size
							] })]
						}), u("div", {
							class: "rlc-arena-slots",
							children: row.map((m, pi) => column(m, `arena-${ti}-${pi}`, u("button", {
								type: "button",
								disabled: moveTo.pending,
								onClick: () => moveTo.run(ti + 1, pi + 1),
								children: t("arenaMoveHere")
							})))
						})]
					}, ti);
				})
			});
		} else {
			const slots = Array.from({ length: Math.max(config.maxLobbySize, data.members.length) }, (_, i) => data.members[i] ?? null);
			const pending = (data.invitations ?? []).filter((v) => v.state === "Pending" && !data.members.some((m) => m.puuid === v.toPuuid));
			toolInvite = !!inviteSlot && slots.some((m) => !m);
			stage = u(Stage, { children: slots.map((m, i) => {
				const invite = pending[i - data.members.length];
				return column(m, `empty-${i}`, invite ? u(x, { children: [u(Invited, {
					invite,
					name: lcu.name
				}), inviteSlot] }) : inviteSlot);
			}) });
		}
		bar = u(LobbyBar, {
			lcu,
			title: queueName,
			subtitle: quickPlay ? quickPlayProblem(data.restrictions, data.scarcePositions) ?? void 0 : void 0,
			onTitle: leader ? onModes : void 0,
			leader,
			partyType: data.partyType,
			start: leader ? {
				label: t("findMatch"),
				path: "/lol-lobby/v2/lobby/matchmaking/search",
				enabled: data.canStartActivity && !(quickPlay && quickPlayProblem(data.restrictions, data.scarcePositions))
			} : null,
			children: arena && (leader || local.allowedInviteOthers) ? u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "pill",
				onClick: () => setPanel("invite"),
				children: ["+ ", t("invite")]
			}) : null
		});
	}
	return u("section", {
		class: "rlc-lobby",
		ref: section,
		"data-ef-tools": "",
		"data-custom": config.isCustom ? "true" : void 0,
		"data-enter": prefs.value.lobbyAnim && prefs.value.motion !== "off" ? "true" : void 0,
		"data-drop": dropping ? "true" : void 0,
		onDragOver: (e) => {
			if (!canInvite || !e.dataTransfer?.types.includes("application/x-rlc-friend")) return;
			e.preventDefault();
			e.dataTransfer.dropEffect = "copy";
			if (!dropping) setDropping(true);
		},
		onDragLeave: (e) => !e.currentTarget.contains(e.relatedTarget) && setDropping(false),
		onDrop: (e) => {
			setDropping(false);
			const id = Number(e.dataTransfer?.getData(FRIEND_DRAG));
			if (!canInvite || !id) return;
			e.preventDefault();
			if (!data.members.some((m) => m.summonerId === id)) request("POST", "/lol-lobby/v2/lobby/invitations", [{ toSummonerId: id }]).catch(() => {});
		},
		children: [
			stage,
			bar,
			panel === "invite" ? u(InviteFriends, {
				friends: lcu.friends.value.data ?? [],
				groups: lcu.friendGroups.value.data ?? [],
				me: lcu.chatMe.value.data,
				memberIds: data.members.map((m) => m.summonerId),
				exclude: new Set(data.members.map((m) => m.puuid)),
				onClose: () => setPanel(null)
			}) : null,
			panel && typeof panel === "object" && "qp" in panel ? u(QuickPlayEditor, {
				lcu,
				slots: local.playerSlots,
				queueId: config.queueId,
				summonerId: local.summonerId,
				initial: panel.qp,
				scarce: data.scarcePositions,
				onClose: () => setPanel(null)
			}) : null,
			panel && typeof panel === "object" && "botTeam" in panel ? u(BotPicker, {
				bots,
				teamId: panel.botTeam,
				onClose: () => setPanel(null)
			}) : null,
			kicking ? u(Confirm, {
				message: `${t("kickConfirm")} ${nameOf(kicking)}`,
				confirmLabel: t("kick"),
				onConfirm: () => {
					request("POST", `${MEMBERS}/${kicking.summonerId}/kick`).catch(() => {});
					setKicking(null);
				},
				onCancel: () => setKicking(null)
			}) : null,
			blocking ? u(Confirm, {
				message: `${t("blockConfirm")} ${nameOf(blocking)}`,
				confirmLabel: t("blockPlayer"),
				onConfirm: () => {
					request("POST", "/lol-chat/v1/blocked-players", {
						summonerId: blocking.summonerId,
						puuid: blocking.puuid
					}).catch(() => {});
					setBlocking(null);
				},
				onCancel: () => setBlocking(null)
			}) : null,
			u(LobbyTools, {
				canInvite: toolInvite,
				inviteLabel: t("invite"),
				onInvite: () => setPanel("invite"),
				children: u(Safe, { children: u(MusicTool, { doc: lcu.audioSettings.value.data }) })
			}),
			u(Safe, { children: u(PlatePeek, { lobby: section }) })
		]
	});
}
function lobbyEmblem(lcu) {
	const config = lcu.lobby.value.data?.gameConfig;
	const q = lcu.queues.value.data?.find((x) => x.id === config?.queueId);
	if (q) return queueGroup(q);
	const mode = config?.gameMode ?? "";
	return mode === "ARAM" || mode.startsWith("KIWI") ? "aram" : mode === "CLASSIC" || mode === "SWIFTPLAY" ? "sr" : "other";
}
function LobbyBar({ lcu, title, subtitle, onTitle, leader, partyType, start, children }) {
	const leave = useAction(() => leaveLobby(lcu));
	const begin = useAction((path) => request("POST", path));
	const cancel = useAction(() => request("DELETE", "/lol-lobby/v2/lobby/matchmaking/search"));
	const party = useAction((type) => request("PUT", "/lol-lobby/v2/lobby/partyType", type));
	const search = lcu.search.value.data;
	const searching = search?.isCurrentlyInQueue === true;
	const clock = useClock(search?.timeInQueue ?? 0, searching);
	const error = search?.errors?.[0];
	return u("div", {
		class: "rlc-bar-wrap",
		children: [error ? u("div", {
			class: "rlc-bar-error",
			role: "status",
			children: [error.message, error.penaltyTimeRemaining > 0 ? u("strong", { children: [" ", formatClock(error.penaltyTimeRemaining)] }) : null]
		}) : null, u("div", {
			class: "rlc-bar",
			children: [
				onTitle && !searching ? u("button", {
					type: "button",
					class: "rlc-bar-mode",
					"aria-label": `${t("changeMode")}: ${title}`,
					title,
					onClick: onTitle,
					children: [u(ModeEmblem, { id: lobbyEmblem(lcu) }), u("span", {
						class: "rlc-bar-caret",
						"aria-hidden": "true",
						children: "▾"
					})]
				}) : u("span", {
					class: "rlc-bar-mode",
					"aria-hidden": "true",
					children: u(ModeEmblem, { id: lobbyEmblem(lcu) })
				}),
				subtitle || !onTitle || searching ? u("div", {
					class: "rlc-bar-title",
					children: [!onTitle || searching ? u("span", {
						class: "rlc-bar-queue",
						children: title
					}) : null, subtitle ? u("small", { children: subtitle }) : null]
				}) : null,
				leader && partyType && !searching ? u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					disabled: party.pending,
					onClick: () => party.run(partyType === "open" ? "closed" : "open"),
					children: partyType === "open" ? t("openLobby") : t("closedLobby")
				}) : null,
				children,
				!searching ? u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "danger",
					disabled: leave.pending,
					onClick: () => leave.run(),
					children: t("leave")
				}) : null,
				u(Invites, {
					invitations: (lcu.lobby.value.data?.invitations ?? []).filter((v) => v.toPuuid !== lcu.lobby.value.data?.localMember.puuid),
					name: lcu.name,
					canInvite: leader || lcu.lobby.value.data?.localMember.allowedInviteOthers === true
				}),
				u(Voice, { lcu }),
				u("div", {
					class: "rlc-bar-end",
					children: searching ? u(x, { children: [
						u("span", {
							class: "rlc-bar-clock",
							children: formatClock(clock)
						}),
						u("small", { children: [
							formatClock(search?.estimatedQueueTime ?? 0),
							" ",
							t("estimated")
						] }),
						leader ? u("button", {
							type: "button",
							class: "rlc-button",
							disabled: cancel.pending,
							onClick: () => cancel.run(),
							children: t("cancel")
						}) : null
					] }) : start ? u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: !start.enabled || begin.pending,
						onMouseEnter: roseFindMatchHover,
						onClick: () => begin.run(start.path),
						children: start.label
					}) : null
				})
			]
		})]
	});
}
var MEMBERS, lobbyPanelOpen;
function init_Lobby() {
	return (init_Lobby = __esmMin((() => {
		init_Voice();
		init_Emblems();
		init_queues();
		init_signals_module();
		init_hooks();
		init_prefs();
		init_i18n();
		init_request();
		init_Confirm();
		init_Rank();
		init_useAction();
		init_BotPicker();
		init_format();
		init_leave();
		init_InviteFriends();
		init_Invites();
		init_MemberMenu();
		init_nav();
		init_Stage();
		init_logic();
		init_QuickPlay();
		init_rose();
		init_banners();
		init_LobbyTools();
		init_MusicTool();
		init_BannerPicker();
		init_PlatePeek();
		init_useFlip();
		init_Boundary();
		init_jsxRuntime();
		MEMBERS = "/lol-lobby/v2/lobby/members";
		lobbyPanelOpen = y(false);
	})))();
}

export { init_MemberMenu as a, init_leave as c, init_format as d, positionKey as f, MemberMenu as i, leaveLobby as l, init_Lobby as n, friendDrag as o, useClock as p, lobbyPanelOpen as r, init_InviteFriends as s, Lobby as t, formatClock as u };