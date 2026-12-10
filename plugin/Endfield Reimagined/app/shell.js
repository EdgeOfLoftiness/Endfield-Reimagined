import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, i as setLocale, n as init_i18n } from "./i18n.js";
import { C as k, S as init_preact, a as g, b as S, c as y, f as T, h as init_hooks, i as useComputed, l as A, m as d, n as u, o as init_signals_core_module, r as init_signals_module, s as j, t as init_jsxRuntime, u as F, v as K, w as x, x as W } from "./vendor.js";
import { d as request$1, i as loadEndpoints, n as init_lcu, r as init_capabilities, t as createLcu, u as init_request } from "./lcu.js";
import { F as init_useAction, I as useAction, L as Loader, O as init_useEscape, R as init_Loader, a as Rail, c as init_MediaBackground, g as layoutScale, h as init_geometry, i as init_Reveal, k as useEscape, m as useDecoded, n as watchScrollEdges, o as init_Rail, p as init_useDecoded, r as Reveal, s as MediaBackground, t as init_scrollEdges, v as localRect } from "./ui.js";
import { n as init_Honor, t as Honor } from "./screens-honor.js";
import { a as init_Modes, c as init_Emblems, i as Modes, l as init_queues, n as init_CustomBrowser, r as LAST_QUEUE_KEY, s as ModeEmblem, t as CustomBrowser, u as queueGroup } from "./screens-modes.js";
import { i as getJson, o as init_data } from "./screens-profile.js";
import { B as loadLibrary, G as nextTrackId, H as trackUrl, J as LoopMusic, Jt as setAssetBase, K as playTrack, Kt as asset, R as init_radioLibrary, U as currentTrack, V as trackData, W as init_radio, X as musicLevel, Y as init_backgroundMusic, Z as musicState, a as init_RankNotices, c as init_lpWatch, d as init_Ops, f as init_readyCheckMusic, i as init_Celebrations, l as useLpWatch, n as mountSkin, o as operatorName, p as useMatchFoundMusic, q as radioClock, qt as init_assets, r as Notices, t as init_skin, u as Ops, z as libraryPending } from "./endfield.js";
import { I as init_spotify, W as spotifyOnAir, X as startSpotify, f as init_autoAccept, g as init_SpotifyWidget, h as SpotifyWidget, p as startAutoAccept, v as init_appearOffline, y as startAppearOffline } from "./plugins.js";
import { n as init_Home, t as Home } from "./screens-home.js";
import { _ as init_format, a as MemberMenu, c as init_InviteFriends, g as formatClock, n as init_Lobby, o as init_MemberMenu, r as lobbyPanelOpen, s as friendDrag, t as Lobby, y as useClock } from "./screens-lobby.js";
import { A as openParty, C as watchSpectateEntry, D as friendName, E as activityLine, M as profileIcon, O as init_FriendCard, T as PRESENCE_ORDER, a as init_FriendTools, c as init_SpectateNotice, d as roomChatOpen, f as ChatDock, g as canWatch, i as StatusEditor, j as presenceOf, k as isActive, l as ContextChat, n as Folder, o as EyeIcon, p as init_Chat, r as FriendRequests, s as SpectateNotice, t as AddFriend, u as init_ContextChat, v as init_spectate, w as FriendCard, x as watchFriend } from "./screens-social.js";
import { n as init_InGame, t as InGame } from "./screens-ingame.js";
import { a as mediaUrl, b as wantsRandom, d as background, g as pickRandom, h as loadBg, i as init_apply, m as init_background, n as init_engine, p as getMedia, r as applyTheme, s as DEFAULT_BG, t as createThemeEngine, u as SESSION_SEED, y as sourceFor } from "./theme.js";
import { n as init_Unknown, t as Unknown } from "./screens-unknown.js";
import { h as pendingClaims, l as init_data$1 } from "./screens-events.js";
import { n as styles_default, t as init_styles } from "./styles.js";
import { n as init_extensions, r as startServices } from "./extensions.js";

function readSetting(key, fallback) {
	try {
		const store = window.DataStore;
		if (!store || !store.has(key)) return fallback;
		return store.get(key);
	} catch {
		return fallback;
	}
}
function writeSetting(key, value) {
	try {
		window.DataStore?.set(key, value);
	} catch {}
}
function init_storage() {
	return (init_storage = __esmMin((() => {})))();
}

function sanitizePrefs(v) {
	const o = typeof v === "object" && v !== null ? v : {};
	return {
		motion: oneOf(o.motion, [
			"full",
			"reduced",
			"off"
		], "full"),
		video: o.video !== false,
		locale: oneOf(o.locale, ["auto", "en"], "auto"),
		openOnStart: typeof o.openOnStart === "boolean" ? o.openOnStart : null,
		clicks: bool(o.clicks, DEFAULT_PREFS.clicks),
		clickVolume: unit(o.clickVolume, DEFAULT_PREFS.clickVolume),
		readyCheckAnim: bool(o.readyCheckAnim, DEFAULT_PREFS.readyCheckAnim),
		readyCheckStyle: oneOf(o.readyCheckStyle, [
			"iris",
			"curtain",
			"wave",
			"band",
			"card",
			"cinema"
		], DEFAULT_PREFS.readyCheckStyle),
		lobbyAnim: bool(o.lobbyAnim, DEFAULT_PREFS.lobbyAnim),
		runesAuto: bool(o.runesAuto, DEFAULT_PREFS.runesAuto),
		runesMatchup: bool(o.runesMatchup, DEFAULT_PREFS.runesMatchup),
		runesApplyOnLock: bool(o.runesApplyOnLock, DEFAULT_PREFS.runesApplyOnLock),
		runeView: oneOf(o.runeView, ["quick", "detail"], DEFAULT_PREFS.runeView),
		allSplashes: bool(o.allSplashes, DEFAULT_PREFS.allSplashes),
		autoAccept: bool(o.autoAccept, DEFAULT_PREFS.autoAccept),
		acceptDelay: typeof o.acceptDelay === "number" && Number.isFinite(o.acceptDelay) ? Math.min(10, Math.max(0, Math.round(o.acceptDelay))) : DEFAULT_PREFS.acceptDelay,
		appearOffline: bool(o.appearOffline, DEFAULT_PREFS.appearOffline),
		socialPinned: bool(o.socialPinned, DEFAULT_PREFS.socialPinned),
		lite: oneOf(o.lite, [
			"auto",
			"on",
			"off"
		], "auto"),
		chatSound: bool(o.chatSound, DEFAULT_PREFS.chatSound),
		rose: bool(o.rose, DEFAULT_PREFS.rose),
		spotify: bool(o.spotify, DEFAULT_PREFS.spotify),
		spotifyStatus: bool(o.spotifyStatus, DEFAULT_PREFS.spotifyStatus),
		dodge: bool(o.dodge, DEFAULT_PREFS.dodge),
		homeBare: bool(o.homeBare, DEFAULT_PREFS.homeBare),
		homeView: oneOf(o.homeView, ["deck", "bulletin"], DEFAULT_PREFS.homeView),
		radioTrack: typeof o.radioTrack === "string" && /^[a-z0-9-]{1,48}$/.test(o.radioTrack) ? o.radioTrack : DEFAULT_PREFS.radioTrack,
		radioMode: oneOf(o.radioMode, [
			"repeat",
			"playlist",
			"shuffle"
		], DEFAULT_PREFS.radioMode),
		radioOff: Array.isArray(o.radioOff) ? [...new Set(o.radioOff.filter((id) => typeof id === "string" && /^[a-z0-9-]{1,48}$/.test(id)))].slice(0, 200) : DEFAULT_PREFS.radioOff,
		opsTab: oneOf(o.opsTab, [
			"session",
			"squad",
			"replays",
			"radio"
		], DEFAULT_PREFS.opsTab),
		sidebarGlass: bool(o.sidebarGlass, DEFAULT_PREFS.sidebarGlass),
		riftMap: bool(o.riftMap, DEFAULT_PREFS.riftMap),
		fullscreen: bool(o.fullscreen, DEFAULT_PREFS.fullscreen),
		fullscreenOn: bool(o.fullscreenOn, DEFAULT_PREFS.fullscreenOn),
		showAllModes: bool(o.showAllModes, DEFAULT_PREFS.showAllModes),
		uiScale: oneOf(o.uiScale, [
			"room",
			"balanced",
			"client"
		], DEFAULT_PREFS.uiScale)
	};
}
function setPrefs(patch) {
	prefs.value = {
		...prefs.value,
		...patch
	};
	writeSetting(KEY, prefs.value);
}
function effectiveLocale(pref, client) {
	if (pref === "en") return "en_US";
	return client ?? null;
}
var DEFAULT_PREFS, KEY, oneOf, bool, unit, prefs, loadPrefs;
function init_prefs() {
	return (init_prefs = __esmMin((() => {
		init_signals_module();
		DEFAULT_PREFS = {
			motion: "full",
			video: true,
			locale: "auto",
			openOnStart: null,
			clicks: true,
			clickVolume: .6,
			readyCheckAnim: true,
			readyCheckStyle: "iris",
			lobbyAnim: true,
			runesAuto: true,
			runesMatchup: true,
			runesApplyOnLock: false,
			runeView: "quick",
			allSplashes: false,
			autoAccept: false,
			acceptDelay: 3,
			appearOffline: false,
			socialPinned: false,
			lite: "auto",
			chatSound: true,
			rose: false,
			spotify: false,
			spotifyStatus: false,
			dodge: false,
			homeBare: false,
			homeView: "deck",
			radioTrack: "planters-trace",
			radioMode: "repeat",
			radioOff: [],
			opsTab: "session",
			sidebarGlass: false,
			riftMap: true,
			fullscreen: false,
			fullscreenOn: false,
			showAllModes: true,
			uiScale: "balanced"
		};
		KEY = "rlc.prefs";
		oneOf = (v, options, def) => options.includes(v) ? v : def;
		bool = (v, def) => typeof v === "boolean" ? v : def;
		unit = (v, def) => typeof v === "number" && v >= 0 && v <= 1 ? v : def;
		prefs = y(DEFAULT_PREFS);
		loadPrefs = () => prefs.value = sanitizePrefs(readSetting(KEY, null));
	})))();
}

function plainText(value) {
	if (typeof value !== "string") return "";
	return value.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
}
function classify(entry) {
	const data = dataOf(entry);
	if (!data) return null;
	const art = `${typeof data.backgroundVideoUrl === "string" ? data.backgroundVideoUrl : ""} ${typeof data.backgroundImageUrl === "string" ? data.backgroundImageUrl : ""}`.toLowerCase();
	if (art.includes("/champion-mastery/")) return "mastery";
	if (art.includes("/honor/celebration/background")) return "honor";
	if (art.includes("/challenges-shared/vgn_crs_bg")) return "challenge";
	return null;
}
function headerOf(entry) {
	const header = dataOf(entry)?.header;
	return {
		title: plainText(header?.title),
		detail: plainText(header?.titleSubtext)
	};
}
function masteryOf(payload) {
	const list = Array.isArray(payload) ? payload : [payload];
	for (let n = list.length - 1; n >= 0; n--) {
		const item = list[n];
		const championId = whole(item?.championId);
		const level = whole(item?.championLevel);
		if (item?.championLevelUp === true && championId !== null && championId > 0 && level !== null && level > 1) return {
			kind: "mastery",
			championId,
			level
		};
	}
	return null;
}
function honorOf(payload) {
	const change = payload;
	const action = typeof change?.actionType === "string" ? HONOR_ACTIONS[change.actionType] : void 0;
	const level = whole(change?.currentState?.level);
	if (!action || level === null || level < 0 || level > 5) return null;
	const checkpoint = Math.min(3, Math.max(0, whole(change?.currentState?.checkpoint) ?? 0));
	if (action === "checkpoint" && checkpoint < 1) return null;
	return {
		kind: "honor",
		level,
		checkpoint,
		action
	};
}
function honorMailOf(payload) {
	if (!Array.isArray(payload)) return null;
	for (const mail of payload) {
		if (typeof mail?.message !== "string") continue;
		try {
			const found = honorOf(JSON.parse(mail.message));
			if (found) return found;
		} catch {
			continue;
		}
	}
	return null;
}
function challengeRank(text) {
	const upper = typeof text === "string" ? text.toUpperCase() : "";
	if (!upper) return null;
	return [...CHALLENGE_RANKS].sort((a, b) => b.length - a.length).find((rank) => new RegExp(`(^|[^A-Z])${rank}([^A-Z]|$)`).test(upper)) ?? null;
}
function challengeOf(title, summary) {
	const rank = challengeRank(title) ?? challengeRank(summary?.overallChallengeLevel);
	return rank ? {
		kind: "challenge",
		rank
	} : null;
}
async function read$1(url, fetcher) {
	try {
		const r = await fetcher(url);
		return r.ok ? await r.json() : null;
	} catch {
		return null;
	}
}
async function resolveCelebration(kind, entry, fetcher = (u, i) => fetch(u, i)) {
	const header = headerOf(entry);
	let found = null;
	if (kind === "mastery") found = masteryOf(await read$1(MASTERY_NOTIFICATIONS, fetcher));
	else if (kind === "honor") found = honorOf(await read$1("/lol-honor-v2/v1/level-change", fetcher)) ?? honorMailOf(await read$1("/lol-honor-v2/v1/level-change-notifications", fetcher));
	else found = challengeOf(header.title, challengeRank(header.title) ? null : await read$1(CHALLENGE_SUMMARY, fetcher));
	return found ? {
		...found,
		...header
	} : null;
}
function pushCelebration(c, onClose, preview = false) {
	const key = `e${++serial$1}`;
	if (onClose) closers$1.set(key, onClose);
	celebrations.value = [...celebrations.value, {
		...c,
		key,
		preview
	}];
	return key;
}
function closeCelebration(key) {
	if (!celebrations.value.some((c) => c.key === key)) return;
	celebrations.value = celebrations.value.filter((c) => c.key !== key);
	const done = closers$1.get(key);
	closers$1.delete(key);
	done?.();
}
function topChampion(payload) {
	if (!Array.isArray(payload)) return null;
	let best = null;
	for (const item of payload) {
		const id = whole(item?.championId);
		const points = typeof item?.championPoints === "number" ? item.championPoints : 0;
		if (id !== null && id > 0 && (!best || points > best.points)) best = {
			id,
			points
		};
	}
	return best?.id ?? null;
}
async function previewCelebration(kind, fetcher = (u, i) => fetch(u, i)) {
	if (celebrations.value.length) return;
	let sample = PREVIEWS[kind];
	if (sample.kind === "mastery") {
		const mine = topChampion(await read$1("/lol-champion-mastery/v1/local-player/champion-mastery", fetcher));
		if (mine !== null) sample = {
			...sample,
			championId: mine
		};
	}
	if (celebrations.value.length) return;
	pushCelebration({
		...sample,
		title: "",
		detail: ""
	}, void 0, true);
}
var MASTERY_NOTIFICATIONS, HONOR_CHANGE, HONOR_MAIL, CHALLENGE_SUMMARY, CHALLENGE_RANKS, HONOR_MAX, celebrations, closers$1, serial$1, dataOf, whole, HONOR_ACTIONS, PREVIEW_CHAMPION, PREVIEWS;
function init_celebrations() {
	return (init_celebrations = __esmMin((() => {
		init_signals_module();
		MASTERY_NOTIFICATIONS = "/lol-champion-mastery/v1/notifications";
		HONOR_CHANGE = "/lol-honor-v2/v1/level-change";
		HONOR_MAIL = "/lol-honor-v2/v1/level-change-notifications";
		CHALLENGE_SUMMARY = "/lol-challenges/v1/summary-player-data/local-player";
		CHALLENGE_RANKS = [
			"IRON",
			"BRONZE",
			"SILVER",
			"GOLD",
			"PLATINUM",
			"DIAMOND",
			"MASTER",
			"GRANDMASTER",
			"CHALLENGER"
		];
		HONOR_MAX = 5;
		celebrations = y([]);
		closers$1 = new Map();
		serial$1 = 0;
		dataOf = (entry) => {
			const data = entry?.data;
			return data && typeof data === "object" ? data : null;
		};
		whole = (value) => typeof value === "number" && Number.isInteger(value) ? value : null;
		HONOR_ACTIONS = {
			LEVEL_UP: "levelup",
			RECLIMB_LEVEL_UP: "levelup",
			REWARDS_UNLOCKED: "unlock",
			CHECKPOINT_REACHED: "checkpoint",
			RECLIMB_CHECKPOINT_REACHED: "checkpoint"
		};
		PREVIEW_CHAMPION = 202;
		PREVIEWS = {
			mastery: {
				kind: "mastery",
				championId: 202,
				level: 10
			},
			honor: {
				kind: "honor",
				level: 5,
				checkpoint: 0,
				action: "levelup"
			},
			challenge: {
				kind: "challenge",
				rank: "CHALLENGER"
			}
		};
	})))();
}

function syncLayer() {
	enabled.value = loadPrefs().openOnStart ?? readSetting("rlc.enabled", true) === true;
	hideRiot.value = readSetting("rlc.hideRiot", true) !== false;
}
function setEnabled(value) {
	enabled.value = value;
	writeSetting("rlc.enabled", value);
	window.Toast?.success(value ? t("layerOn") : t("layerOff"));
}
var enabled, shown, hideRiot, toggleEnabled;
function init_layer() {
	return (init_layer = __esmMin((() => {
		init_signals_module();
		init_i18n();
		init_prefs();
		enabled = y(false);
		shown = y(false);
		hideRiot = y(true);
		toggleEnabled = () => setEnabled(!enabled.value);
	})))();
}

function previousTier(tier, division) {
	const at = RANK_TIERS.indexOf(tier);
	if (at <= 0) return null;
	return APEX_TIERS.includes(tier) || division === "IV" ? RANK_TIERS[at - 1] ?? null : null;
}
function ceremonyOf(n) {
	const tier = String(n?.tier ?? "").toUpperCase();
	const queueType = String(n?.queueType ?? "");
	if (!n || !RANK_TIERS.includes(tier) || !RANK_QUEUES.includes(queueType)) return null;
	const division = String(n.division ?? "NA").toUpperCase();
	const leaguePoints = typeof n.leaguePoints === "number" && Number.isFinite(n.leaguePoints) ? n.leaguePoints : null;
	if (n.notifyReason === "LEAGUE_PROMOTED") return {
		kind: "promoted",
		tier,
		division,
		queueType,
		from: previousTier(tier, division),
		leaguePoints
	};
	if (n.notifyReason === "COMPLETED_PROVISIONALS") return {
		kind: "placed",
		tier,
		division,
		queueType,
		from: null,
		leaguePoints
	};
	return null;
}
function noticeId(id) {
	const m = typeof id === "string" ? /^leagues-notification-(.+)$/.exec(id) : null;
	return m ? m[1] ?? null : null;
}
function toastOf(entry) {
	const data = entry?.data;
	const icon = data?.iconElement;
	if (!data || !icon || typeof icon.querySelector !== "function") return null;
	const emblem = icon.matches?.("lol-regalia-emblem-element") ? icon : icon.querySelector("lol-regalia-emblem-element");
	const tier = String(emblem?.getAttribute("ranked-tier") ?? "").toUpperCase();
	const title = typeof data.title === "string" ? data.title.trim() : "";
	if (!RANK_TIERS.includes(tier) || !title) return null;
	return {
		tier,
		title,
		details: typeof data.details === "string" ? data.details.trim() : "",
		muted: data.isMuted === true
	};
}
async function findNotification(id, fetcher = (u, i) => fetch(u, i)) {
	try {
		const r = await fetcher(NOTIFICATIONS);
		const list = r.ok ? await r.json() : null;
		return Array.isArray(list) ? list.find((n) => String(n?.id) === id) ?? null : null;
	} catch {
		return null;
	}
}
function acknowledge(id, fetcher = (u, i) => fetch(u, i)) {
	return fetcher(`${NOTIFICATIONS}/${encodeURIComponent(id)}/acknowledge`, { method: "POST" }).then(() => void 0, () => void 0);
}
function pushCeremony(c, onClose, preview = false) {
	const key = `c${++serial}`;
	if (onClose) closers.set(key, onClose);
	rankCeremonies.value = [...rankCeremonies.value, {
		...c,
		key,
		preview
	}];
	return key;
}
function closeCeremony(key) {
	if (!rankCeremonies.value.some((c) => c.key === key)) return;
	rankCeremonies.value = rankCeremonies.value.filter((c) => c.key !== key);
	const done = closers.get(key);
	closers.delete(key);
	done?.();
}
function pushToast(toast, hooks) {
	const key = `t${++serial}`;
	if (hooks) toastHooks.set(key, hooks);
	rankToasts.value = [...rankToasts.value, {
		...toast,
		key
	}];
	return key;
}
function closeToast(key, clicked = false) {
	if (!rankToasts.value.some((x) => x.key === key)) return;
	rankToasts.value = rankToasts.value.filter((x) => x.key !== key);
	const hooks = toastHooks.get(key);
	toastHooks.delete(key);
	try {
		if (clicked) hooks?.click?.();
		hooks?.close?.(clicked);
	} catch (e) {
		console.error("[rlc]", e);
	}
}
function plainToastOf(entry) {
	const e = entry;
	const data = e?.data;
	if (!data || typeof data !== "object") return null;
	if (e.type !== void 0 && e.type !== null && !(typeof e.type === "string" && PLAIN_TOASTS.includes(e.type))) return null;
	const title = plainText(data.title);
	if (!title) return null;
	const icon = [data.iconUrl, data.backgroundImageUrl].find((u) => typeof u === "string" && u.trim() !== "");
	return {
		tier: "",
		title,
		details: plainText(data.details),
		muted: data.isMuted === true,
		icon,
		hold: typeof e.timing === "string" && e.timing.toUpperCase() === "INFINITE"
	};
}
function managerOf(api, getter) {
	const get = api?.[getter];
	if (typeof get !== "function") return null;
	try {
		const m = get.call(api);
		return isManager(m) && !m.__efRank ? m : null;
	} catch {
		return null;
	}
}
function routeRankNotices(api, { active = () => enabled.peek(), find = findNotification, ack = acknowledge, resolve = resolveCelebration } = {}) {
	let routed = 0;
	const vignettes = managerOf(api, "getVignetteCelebrationManager");
	if (vignettes) {
		const add = vignettes.add;
		const remove = vignettes.remove;
		const ours = new Map();
		const others = new Map();
		const finish = (entry) => {
			try {
				entry.onClick?.();
			} catch (e) {
				console.error("[rlc]", e);
			}
			others.delete(entry);
			try {
				entry.onRemove?.({ type: "dismissed" });
			} catch (e) {
				console.error("[rlc]", e);
			}
		};
		const settle = (entry, id) => {
			let own = false;
			try {
				if (typeof entry.onClick === "function") {
					entry.onClick();
					own = true;
				}
			} catch (e) {
				console.error("[rlc]", e);
			}
			if (!own) ack(id);
			ours.delete(id);
			try {
				entry.onRemove?.();
			} catch (e) {
				console.error("[rlc]", e);
			}
		};
		vignettes.add = function(entry) {
			const id = noticeId(entry?.id);
			if (!active()) return add.call(this, entry);
			const riot = () => {
				try {
					add.call(vignettes, entry);
				} catch (e) {
					console.error("[rlc]", e);
				}
			};
			if (id === null) {
				const kind = classify(entry);
				if (!kind) return add.call(this, entry);
				resolve(kind, entry).then((c) => {
					if (!c || !active()) return riot();
					others.set(entry, pushCelebration(c, () => finish(entry)));
				}, riot);
				return entry;
			}
			find(id).then((n) => {
				const c = active() ? ceremonyOf(n) : null;
				if (!c) return riot();
				ours.set(id, pushCeremony(c, () => settle(entry, id)));
			}, riot);
			return entry;
		};
		if (typeof remove === "function") vignettes.remove = function(entry, other) {
			const id = noticeId(entry?.id);
			const key = id === null ? void 0 : ours.get(id);
			if (key !== void 0) {
				closeCeremony(key);
				return;
			}
			const mine = others.get(entry);
			if (mine === void 0) return remove.call(this, entry, other);
			closeCelebration(mine);
			if (typeof other === "function") other({ type: "managed" });
		};
		vignettes.__efRank = true;
		routed++;
	}
	const toasts = managerOf(api, "getToastCelebrationManager");
	if (toasts) {
		const add = toasts.add;
		toasts.add = function(entry) {
			if (!active()) return add.call(this, entry);
			const toast = toastOf(entry);
			if (toast) {
				pushToast(toast);
				return entry;
			}
			const plain = plainToastOf(entry);
			if (!plain) return add.call(this, entry);
			const hooks = entry;
			pushToast(plain, {
				click: () => hooks.onClick?.(),
				close: (clicked) => hooks.onRemove?.({ type: clicked ? "dismissed" : "timeout" })
			});
			return entry;
		};
		toasts.__efRank = true;
		routed++;
	}
	return routed;
}
function previewRank(stats) {
	for (const queueType of RANK_QUEUES) {
		const q = stats?.queueMap?.[queueType];
		const tier = String(q?.tier ?? "").toUpperCase();
		if (RANK_TIERS.includes(tier)) return {
			tier,
			division: String(q?.division ?? "NA").toUpperCase(),
			queueType,
			leaguePoints: q?.leaguePoints ?? 0
		};
	}
	return {
		...SAMPLE,
		queueType: "RANKED_SOLO_5x5"
	};
}
async function previewRankNotice(kind, title, details) {
	let stats = null;
	try {
		const r = await fetch("/lol-ranked/v1/current-ranked-stats");
		stats = r.ok ? await r.json() : null;
	} catch {
		stats = null;
	}
	const rank = previewRank(stats);
	if (kind === "toast") {
		if (rankToasts.value.length) return;
		pushToast({
			tier: rank.tier,
			title: title(rank.tier, rank.division),
			details: details(rank.queueType),
			muted: false
		});
		return;
	}
	if (rankCeremonies.value.length) return;
	pushCeremony({
		...PREVIEW_CEREMONY,
		queueType: rank.queueType
	}, void 0, true);
}
var RANK_TIERS, APEX_TIERS, RANK_QUEUES, NOTIFICATIONS, TOAST_MS, TOAST_HOLD_MS, rankCeremonies, rankToasts, closers, toastHooks, serial, PLAIN_TOASTS, isManager, SAMPLE, PREVIEW_CEREMONY;
function init_rankNotices() {
	return (init_rankNotices = __esmMin((() => {
		init_signals_module();
		init_celebrations();
		init_layer();
		RANK_TIERS = [
			"IRON",
			"BRONZE",
			"SILVER",
			"GOLD",
			"PLATINUM",
			"EMERALD",
			"DIAMOND",
			"MASTER",
			"GRANDMASTER",
			"CHALLENGER"
		];
		APEX_TIERS = [
			"MASTER",
			"GRANDMASTER",
			"CHALLENGER"
		];
		RANK_QUEUES = ["RANKED_SOLO_5x5", "RANKED_FLEX_SR"];
		NOTIFICATIONS = "/lol-ranked/v1/notifications";
		TOAST_MS = 7e3;
		TOAST_HOLD_MS = 12e3;
		rankCeremonies = y([]);
		rankToasts = y([]);
		closers = new Map();
		toastHooks = new Map();
		serial = 0;
		PLAIN_TOASTS = ["DialogToastCelebration", "ToastCelebration"];
		isManager = (m) => !!m && typeof m.add === "function";
		SAMPLE = {
			tier: "GOLD",
			division: "IV",
			leaguePoints: 0
		};
		PREVIEW_CEREMONY = {
			kind: "promoted",
			tier: "CHALLENGER",
			division: "NA",
			from: "GRANDMASTER",
			leaguePoints: 0
		};
	})))();
}

function playSfx(kind, audio) {
	const volume = prefs.value.clickVolume * sfxVolume(audio);
	if (volume <= 0) return;
	const a = new Audio(SOUNDS[kind]);
	a.volume = volume;
	a.play().catch(() => {});
}
function playChatSound(audio) {
	if (prefs.value.chatSound) playSfx("chat", audio);
}
function saveClientAudio(doc, data) {
	return request$1("PATCH", AUDIO_SETTINGS, {
		schemaVersion: doc?.schemaVersion ?? 5,
		data
	}).then(() => void 0, () => void 0);
}
function sfxVolume(a) {
	if (!a || a.masterSoundEnabled === false || a.sfxEnabled === false) return 0;
	return (a.sfxVolume ?? 100) / 100 * ((a.masterVolume ?? 100) / 100);
}
function homeMusicVolume(a) {
	if (!a || a.masterSoundEnabled === false || a.musicEnabled === false || a.clientAmbienceMusicEnabled === false) return 0;
	return (a.musicVolume ?? 100) / 100 * ((a.masterVolume ?? 100) / 100);
}
function clickSound(target) {
	const el = target?.closest("button, [role=\"button\"], [role=\"tab\"], a");
	if (!el || el.disabled) return null;
	if (el.matches("[data-variant=\"primary\"]")) return "confirm";
	if (el.matches("[role=\"tab\"], .rlc-queue-chip, .rlc-mode-card, .rlc-rail-item")) return "tab";
	return "click";
}
function useSound(root, screen, visible, focused, audio, phase = "") {
	const p = prefs.value;
	const volume = homeMusicVolume(audio);
	const state = libraryPending() ? "release" : musicState({
		visible,
		focused,
		phase,
		framed: musicHeld(screen, homeIframe.value, rankCeremonies.value.length + celebrations.value.length) || spotifyOnAir(),
		volume
	});
	const level = musicLevel({
		focused,
		volume
	});
	const track = currentTrack();
	const repeat = p.radioMode === "repeat";
	const music = T(null);
	const audioNow = T(audio);
	audioNow.current = audio;
	A(() => {
		if (state === "release" && !music.current) return;
		if (!music.current) {
			const made = new LoopMusic(void 0, trackData, track, trackUrl);
			made.setTrack(track, repeat);
			made.onEnded = () => playTrack(nextTrackId(prefs.value.radioMode, currentTrack().id));
			radioClock.read = () => made.position();
			music.current = made;
		}
		music.current.set(state, level);
	}, [state, level]);
	A(() => {
		music.current?.setTrack(track, repeat);
	}, [track.id, repeat]);
	A(() => () => {
		music.current?.set("release", 0);
		radioClock.read = () => null;
	}, []);
	A(() => {
		if (!visible || !p.clicks) return;
		const onClick = (e) => {
			const kind = clickSound(e.target);
			if (kind) playSfx(kind, audioNow.current);
		};
		root.addEventListener("click", onClick, true);
		return () => root.removeEventListener("click", onClick, true);
	}, [
		root,
		visible,
		p.clicks
	]);
}
var SOUNDS, AUDIO_SETTINGS, musicMuted, muteMusic, homeIframe, musicHeld;
function init_sound() {
	return (init_sound = __esmMin((() => {
		init_signals_module();
		init_hooks();
		init_backgroundMusic();
		init_radio();
		init_radioLibrary();
		init_request();
		init_spotify();
		init_prefs();
		init_celebrations();
		init_rankNotices();
		SOUNDS = {
			click: "/fe/lol-parties/sfx-soc-ui-click-generic.ogg",
			confirm: "/fe/lol-parties/sfx-gameselect-button-confirm-click.ogg",
			tab: "/fe/lol-parties/sfx-uikit-grid-click.ogg",
			chat: "/fe/lol-social/sounds/sfx-soc-notif-chat-rcvd.ogg"
		};
		AUDIO_SETTINGS = "/lol-settings/v1/local/lol-audio";
		musicMuted = (a) => a?.musicEnabled === false || a?.clientAmbienceMusicEnabled === false;
		muteMusic = (muted) => ({
			musicEnabled: !muted,
			clientAmbienceMusicEnabled: !muted
		});
		homeIframe = y(false);
		musicHeld = (screen, iframe, ceremonies) => screen === "home" && iframe || ceremonies > 0;
	})))();
}

function saveError(error) {
	try {
		sessionStorage.setItem("rlc:lastError", `${(new Date()).toISOString()} ${error instanceof Error ? error.stack : String(error)}`);
	} catch {}
}
function lastError() {
	try {
		return sessionStorage.getItem("rlc:lastError");
	} catch {
		return null;
	}
}
function errorReport(env) {
	const p = prefs.value;
	const error = lastError();
	return [
		"### Endfield Reimagined report",
		`- Version: Endfield Reimagined (ReimaginedLC 0.2.37 base)`,
		`- Time: ${(new Date()).toISOString()}`,
		`- Game phase: ${env.phase ?? "unknown"}`,
		`- Theme: ${env.theme}`,
		`- Language: ${p.locale}, lite: ${p.lite}, motion: ${p.motion}`,
		`- Plugins: ${[
			p.autoAccept && "auto-accept",
			p.appearOffline && "appear-offline",
			p.rose && "rose",
			p.spotify && "spotify"
		].filter(Boolean).join(", ") || "none"}`,
		`- Browser: ${navigator.userAgent}`,
		"",
		"### Last error",
		"```",
		error ?? "none recorded in this session",
		"```"
	].join("\n");
}
function init_report() {
	return (init_report = __esmMin((() => {
		init_prefs();
	})))();
}

var RECOVERY, Retries, Boundary, ScreenBoundary, Safe;
function init_Boundary() {
	return (init_Boundary = __esmMin((() => {
		init_preact();
		init_i18n();
		init_Loader();
		init_report();
		init_jsxRuntime();
		RECOVERY = {
			delays: [
				250,
				1e3,
				2500
			],
			widgetDelays: [
				1e3,
				3e3,
				1e4
			],
			windowMs: 6e4,
			screenHoldMs: 15e3
		};
		Retries = class {
			fails = [];
			timer;
			fail(error, delays, retry) {
				console.error("[rlc]", error);
				saveError(error);
				const now = Date.now();
				this.fails = this.fails.filter((at) => now - at < RECOVERY.windowMs);
				const wait = delays[this.fails.push(now) - 1];
				clearTimeout(this.timer);
				if (wait === void 0) return false;
				this.timer = setTimeout(retry, wait);
				return true;
			}
			reset() {
				this.fails = [];
				clearTimeout(this.timer);
			}
			stop() {
				clearTimeout(this.timer);
			}
		};
		Boundary = class extends S {
			state = { failed: false };
			retries = new Retries();
			componentDidCatch(error) {
				this.setState({ failed: true });
				if (!this.retries.fail(error, RECOVERY.delays, () => this.setState({ failed: false }))) this.props.onError(error);
			}
			componentWillUnmount() {
				this.retries.stop();
			}
			render() {
				return this.state.failed ? u("div", {
					class: "rlc-recover",
					"aria-busy": "true"
				}) : this.props.children;
			}
		};
		ScreenBoundary = class extends S {
			state = {
				failed: false,
				gaveUp: false
			};
			retries = new Retries();
			componentDidCatch(error) {
				const retrying = this.retries.fail(error, RECOVERY.delays, () => this.setState({ failed: false }));
				this.setState({
					failed: true,
					gaveUp: !retrying
				});
				if (!retrying && this.props.escalate) this.props.escalate(error);
			}
			componentWillUnmount() {
				this.retries.stop();
			}
			render() {
				if (!this.state.failed) return this.props.children;
				if (!this.state.gaveUp) return u("div", {
					class: "rlc-lazy",
					"aria-busy": "true",
					children: u(Loader, {})
				});
				if (this.props.escalate) return null;
				return u("div", {
					class: "rlc-lazy",
					"data-failed": "true",
					role: "alert",
					children: [u("p", { children: t("screenError") }), u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						onClick: () => {
							this.retries.reset();
							this.setState({
								failed: false,
								gaveUp: false
							});
						},
						children: t("mkRetry")
					})]
				});
			}
		};
		Safe = class extends S {
			state = { failed: false };
			retries = new Retries();
			componentDidCatch(error) {
				this.setState({ failed: true });
				if (!this.retries.fail(error, this.props.escalate ? RECOVERY.delays : RECOVERY.widgetDelays, () => this.setState({ failed: false })) && this.props.escalate) this.props.escalate(error);
			}
			componentDidUpdate(prev) {
				if (this.state.failed && prev.reset !== this.props.reset) {
					this.retries.reset();
					this.setState({ failed: false });
				}
			}
			componentWillUnmount() {
				this.retries.stop();
			}
			render() {
				return this.state.failed ? null : this.props.children;
			}
		};
	})))();
}

function Confirm({ message, confirmLabel, onConfirm, onCancel }) {
	const cancel = T(null);
	useEscape(onCancel);
	A(() => cancel.current?.focus(), []);
	return u("div", {
		class: "rlc-veil",
		role: "dialog",
		"aria-modal": "true",
		children: u("div", {
			class: "rlc-dialog",
			children: [u("p", { children: message }), u("div", {
				class: "rlc-dialog-actions",
				children: [u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "primary",
					onClick: onConfirm,
					children: confirmLabel
				}), u("button", {
					type: "button",
					class: "rlc-button",
					ref: cancel,
					onClick: onCancel,
					children: t("cancel")
				})]
			})]
		})
	});
}
function init_Confirm() {
	return (init_Confirm = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_useEscape();
		init_jsxRuntime();
	})))();
}

var profileRequest, openProfile, storeRequest, openStoreChampion, opsRequest;
function init_nav() {
	return (init_nav = __esmMin((() => {
		init_signals_module();
		profileRequest = y(null);
		openProfile = (puuid) => void (profileRequest.value = puuid);
		storeRequest = y(null);
		openStoreChampion = (championId) => void (storeRequest.value = championId);
		opsRequest = y(null);
	})))();
}

function reloadClient(reload = () => window.location.reload()) {
	if (canReload.value) reload();
}
function watchPhase(lcu) {
	phase.value = lcu.gameflowPhase;
}
var SAFE, safeToReload, phase, canReload;
function init_reload() {
	return (init_reload = __esmMin((() => {
		init_signals_module();
		SAFE = new Set([
			"None",
			"Lobby",
			"EndOfGame",
			"PreEndOfGame",
			"WaitingForStats"
		]);
		safeToReload = (phase) => typeof phase === "string" && SAFE.has(phase);
		phase = y(null);
		canReload = g(() => safeToReload(phase.value?.value.data));
	})))();
}

function lazyView(load) {
	let Loaded = null;
	let pending = null;
	const preload = () => pending ??= load().then((c) => void (Loaded = c), (e) => {
		pending = null;
		throw e;
	});
	function Lazy(props) {
		const [failed, setFailed] = d(null);
		const [, setReady] = d(false);
		A(() => {
			if (!Loaded) preload().then(() => setReady(true), setFailed);
		}, []);
		if (failed) return u("div", {
			class: "rlc-lazy",
			"data-failed": "true",
			children: [u("p", { children: t("lazyFailed") }), u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "primary",
				disabled: !canReload.value,
				title: canReload.value ? void 0 : t("reloadLater"),
				onClick: () => reloadClient(),
				children: t("mkReload")
			})]
		});
		return Loaded ? u(Loaded, { ...props }) : u("div", {
			class: "rlc-lazy",
			"aria-busy": "true",
			children: u(Loader, {})
		});
	}
	return Object.assign(Lazy, { preload });
}
function idle(fn) {
	const run = () => void Promise.resolve().then(fn).catch(() => {});
	if (typeof requestIdleCallback === "function") requestIdleCallback(run, { timeout: 3e3 });
	else setTimeout(run, 200);
}
function init_lazy() {
	return (init_lazy = __esmMin((() => {
		init_i18n();
		init_Loader();
		init_hooks();
		init_reload();
		init_jsxRuntime();
	})))();
}

function InvitationCards({ invitations, queues, name = noName }) {
	const pending = invitations.filter((i) => i.state === "Pending");
	if (pending.length === 0) return null;
	return u("aside", {
		class: "rlc-invites",
		"aria-live": "polite",
		children: pending.map((i) => u(Card, {
			invitation: i,
			name,
			queueName: queues.find((q) => q.id === i.gameConfig?.queueId)?.name ?? null
		}, i.invitationId))
	});
}
function Card({ invitation, name, queueName }) {
	const [found, setFound] = d(null);
	A(() => {
		if (invitation.fromSummonerName) return;
		let live = true;
		name(invitation.fromPuuid).then((n) => live && setFound(n));
		return () => void (live = false);
	}, [
		invitation.fromPuuid,
		invitation.fromSummonerName,
		name
	]);
	const base = `/lol-lobby/v2/received-invitations/${encodeURIComponent(invitation.invitationId)}`;
	const accept = useAction(() => request$1("POST", `${base}/accept`));
	const decline = useAction(() => request$1("POST", `${base}/decline`));
	const busy = accept.pending || decline.pending;
	return u("div", {
		class: "rlc-invite",
		children: [
			u("span", {
				class: "rlc-invite-title",
				children: t("partyInvite")
			}),
			u("strong", { children: invitation.fromSummonerName || found }),
			queueName ? u("span", {
				class: "rlc-invite-queue",
				children: queueName
			}) : null,
			u("div", {
				class: "rlc-invite-actions",
				children: [u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					disabled: busy || !invitation.canAcceptInvitation,
					onClick: () => accept.run(),
					children: t("accept")
				}), u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					disabled: busy,
					onClick: () => decline.run(),
					children: t("decline")
				})]
			})
		]
	});
}
var noName;
function init_Invitations() {
	return (init_Invitations = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_useAction();
		init_jsxRuntime();
		noName = async () => null;
	})))();
}

function QueuePill({ lcu, onLobby, onOpen }) {
	const search = lcu.search.value.data;
	const phase = lcu.gameflowPhase.value.data;
	const searching = search?.isCurrentlyInQueue === true && (phase === "Matchmaking" || phase === "Lobby");
	const clock = useClock(search?.timeInQueue ?? 0, searching);
	const cancel = useAction(() => request$1("DELETE", "/lol-lobby/v2/lobby/matchmaking/search"));
	const ref = T(null);
	const was = T(onLobby);
	const barRect = T(null);
	const [stretching, setStretching] = d(false);
	const [, bump] = d(0);
	const entering = searching && onLobby && !was.current;
	F(() => {
		const prev = was.current;
		was.current = onLobby;
		const bar = onLobby ? document.querySelector(BAR) : null;
		if (bar) barRect.current = {
			rect: localRect(bar),
			radius: getComputedStyle(bar).borderRadius
		};
		const el = ref.current;
		if (!searching || prev === onLobby || !el) return;
		const target = barRect.current;
		const canAnimate = typeof el.animate === "function" && target && target.rect.width > 0 && !still();
		if (onLobby) {
			if (!canAnimate) return void bump((n) => n + 1);
			setStretching(true);
			const pill = box(localRect(el), el.offsetParent ? localRect(el.offsetParent) : void 0, `${el.offsetHeight / 2}px`);
			el.querySelector(".rlc-qpill-body")?.animate([{ opacity: 1 }, { opacity: 0 }], {
				duration: MS * .35,
				fill: "forwards"
			});
			const wrap = bar?.parentElement;
			if (wrap) wrap.style.animation = "none";
			bar?.animate([
				{ opacity: 0 },
				{
					opacity: 0,
					offset: .85
				},
				{ opacity: 1 }
			], {
				duration: MS,
				easing: "linear"
			});
			el.animate([pill, box(target.rect, el.offsetParent ? localRect(el.offsetParent) : void 0, target.radius)], {
				duration: MS,
				easing: EASE,
				fill: "forwards"
			}).onfinish = () => setStretching(false);
		} else if (canAnimate) {
			const end = box(localRect(el), el.offsetParent ? localRect(el.offsetParent) : void 0, `${el.offsetHeight / 2}px`);
			el.animate([box(target.rect, el.offsetParent ? localRect(el.offsetParent) : void 0, target.radius), end], {
				duration: MS,
				easing: EASE
			});
			el.querySelector(".rlc-qpill-body")?.animate([
				{ opacity: 0 },
				{
					opacity: 0,
					offset: .6
				},
				{ opacity: 1 }
			], { duration: MS });
		}
	});
	if (!searching || onLobby && !entering && !stretching) return null;
	const queueId = search?.queueId ?? lcu.lobby.value.data?.gameConfig.queueId;
	const queueName = lcu.queues.value.data?.find((q) => q.id === queueId)?.name ?? "";
	const leader = lcu.lobby.value.data?.localMember.isLeader !== false;
	return u("div", {
		ref,
		class: "rlc-qpill",
		"data-stretch": onLobby ? "true" : void 0,
		children: u("div", {
			class: "rlc-qpill-body",
			children: [u("button", {
				type: "button",
				class: "rlc-qpill-open",
				title: t("queuePillBack"),
				"aria-label": `${t("queuePillBack")}: ${queueName}`,
				onClick: onOpen,
				children: [u("span", {
					class: "rlc-qpill-clock",
					children: formatClock(clock)
				}), u("span", {
					class: "rlc-qpill-text",
					children: [u("span", {
						class: "rlc-qpill-queue",
						children: queueName
					}), u("small", { children: [
						formatClock(search?.estimatedQueueTime ?? 0),
						" ",
						t("estimated")
					] })]
				})]
			}), leader ? u("button", {
				type: "button",
				class: "rlc-qpill-cancel",
				"aria-label": t("queuePillCancel"),
				title: t("queuePillCancel"),
				disabled: cancel.pending,
				onClick: () => cancel.run(),
				children: "✕"
			}) : null]
		})
	});
}
var BAR, EASE, MS, still, box;
function init_QueuePill() {
	return (init_QueuePill = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_format();
		init_useAction();
		init_prefs();
		init_geometry();
		init_jsxRuntime();
		BAR = "#rlc-root .rlc-lobby .rlc-bar";
		EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
		MS = 420;
		still = () => prefs.value.motion === "off" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
		box = (r, o, radius) => ({
			left: `${r.left - (o?.left ?? 0)}px`,
			top: `${r.top - (o?.top ?? 0)}px`,
			width: `${r.width}px`,
			height: `${r.height}px`,
			right: "auto",
			bottom: "auto",
			borderRadius: radius
		});
	})))();
}

function choiceOf(g) {
	const cfg = g.rewardGroup.selectionStrategyConfig;
	const max = cfg?.maxSelectionsAllowed ?? 1;
	if (g.info.status !== "PENDING_SELECTION" || g.rewardGroup.rewards.length <= max) return null;
	return {
		grantId: g.info.id,
		rewardGroupId: g.info.rewardGroupId,
		min: cfg?.minSelectionsAllowed ?? 1,
		max,
		options: g.rewardGroup.rewards.map((r) => ({
			id: r.id,
			name: r.localizations.title ?? "",
			icon: r.media.iconUrl ?? ""
		}))
	};
}
function grantItems(g) {
	const given = new Set([...g.info.selectedIds ?? [], ...(g.info.grantElements ?? []).map((e) => e.elementId)]);
	return (given.size ? g.rewardGroup.rewards.filter((r) => given.has(r.id)) : g.rewardGroup.rewards).map((r) => ({
		name: r.localizations.title ?? "",
		art: r.media.iconUrl || r.media.splashImage || void 0
	}));
}
function toCelebrate(grants) {
	return grants.filter((g) => choiceOf(g) || g.info.viewed === false && g.rewardGroup.celebrationType !== "NONE" && g.info.status !== "PENDING_SELECTION");
}
function Rewards({ lcu }) {
	const [queue, setQueue] = d([]);
	const [done] = d(() => new Set());
	A(() => {
		let live = true;
		const load = () => void fetch(GRANTS).then((r) => r.ok ? r.json() : []).then((list) => live && Array.isArray(list) && setQueue(toCelebrate(list).filter((g) => !done.has(g.info.id)))).catch(() => {});
		load();
		const off = lcu.events.onPrefix(GRANTS, () => load());
		return () => {
			live = false;
			off();
		};
	}, [lcu]);
	const choose = useAction(async (c, ids) => {
		await selectChoice(c, ids);
		close(c.grantId);
	});
	const g = queue[0];
	if (!g) return null;
	function close(id) {
		done.add(id);
		markViewed([id]);
		setQueue((q) => q.filter((x) => x.info.id !== id));
	}
	const choice = choiceOf(g);
	if (choice) return u(ChoicePicker, {
		choice,
		title: g.rewardGroup.localizations?.title,
		pending: choose.pending,
		onPick: (ids) => choose.run(choice, ids),
		onCancel: () => setQueue((q) => (done.add(g.info.id), q.slice(1)))
	});
	return u(Reveal, {
		title: g.rewardGroup.localizations?.title?.trim() || t("lootReceived"),
		items: grantItems(g),
		onClose: () => close(g.info.id)
	}, g.info.id);
}
function ChoicePicker({ choice, title, pending, onPick, onCancel }) {
	const [picked, setPicked] = d([]);
	useEscape(onCancel);
	const toggle = (id) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : choice.max === 1 ? [id] : picked.length < choice.max ? [...picked, id] : picked);
	return u("div", {
		class: "rlc-veil",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t("evChooseTitle"),
		children: u("div", {
			class: "rlc-dialog rlc-ev-choice",
			children: [
				title?.trim() ? u("h2", { children: title.trim() }) : null,
				u("p", { children: [t("evChooseTitle"), choice.max > 1 ? ` (${picked.length}/${choice.max})` : ""] }),
				u("div", {
					class: "rlc-ev-options",
					children: choice.options.map((o) => u("button", {
						type: "button",
						class: "rlc-ev-option",
						"aria-pressed": picked.includes(o.id),
						onClick: () => toggle(o.id),
						children: [o.icon ? u("img", {
							src: o.icon,
							alt: ""
						}) : null, u("span", { children: o.name })]
					}, o.id))
				}),
				u("div", {
					class: "rlc-dialog-actions",
					children: [u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: pending || picked.length < choice.min,
						onClick: () => onPick(picked),
						children: t("evChooseConfirm")
					}), u("button", {
						type: "button",
						class: "rlc-button",
						onClick: onCancel,
						children: t("cancel")
					})]
				})
			]
		})
	});
}
var selectChoice, GRANTS, markViewed;
function init_Rewards() {
	return (init_Rewards = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_Reveal();
		init_useAction();
		init_useEscape();
		init_jsxRuntime();
		selectChoice = (c, selections) => request$1("POST", `/lol-rewards/v1/grants/${encodeURIComponent(c.grantId)}/select`, {
			grantId: c.grantId,
			rewardGroupId: c.rewardGroupId,
			selections
		});
		GRANTS = "/lol-rewards/v1/grants";
		markViewed = (ids) => fetch(`${GRANTS}/view`, {
			method: "PATCH",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(ids)
		}).catch(() => {});
	})))();
}

function showReadyCheck(rc) {
	return rc.data?.state === "InProgress" && rc.data.suppressUx !== true;
}
function Fx({ style }) {
	if (style === "curtain") return u(x, { children: [u("span", {
		class: "rlc-rcheck-plate",
		"data-side": "top"
	}), u("span", {
		class: "rlc-rcheck-plate",
		"data-side": "bottom"
	})] });
	if (style === "wave") return u("span", {
		class: "rlc-rcheck-fx",
		children: [
			u("i", { class: "rlc-rcheck-wave" }),
			u("i", { class: "rlc-rcheck-wave" }),
			u("i", { class: "rlc-rcheck-wave" })
		]
	});
	if (style === "band") return u(x, { children: [u("span", { class: "rlc-rcheck-fx" }), u("span", { class: "rlc-rcheck-band" })] });
	if (style === "cinema") return u(x, { children: [
		u("span", { class: "rlc-rcheck-fx" }),
		u("span", {
			class: "rlc-rcheck-letterbox",
			"data-side": "top"
		}),
		u("span", {
			class: "rlc-rcheck-letterbox",
			"data-side": "bottom"
		})
	] });
	return u("span", { class: "rlc-rcheck-fx" });
}
function ReadyCheckOverlay({ rc, mode = "sr", queueName, audio, onRespond }) {
	useMatchFoundMusic(rc.playerResponse, audio);
	const accept = useAction(() => onRespond ? Promise.resolve(onRespond(true)) : request$1("POST", "/lol-matchmaking/v1/ready-check/accept"));
	const decline = useAction(() => onRespond ? Promise.resolve(onRespond(false)) : request$1("POST", "/lol-matchmaking/v1/ready-check/decline"));
	const remaining = Math.max(0, Math.ceil(10 - rc.timer));
	const left = Math.max(0, Math.min(1, (10 - rc.timer) / 10));
	const busy = accept.pending || decline.pending;
	A(() => {
		const manager = document.getElementById("lol-uikit-layer-manager");
		manager?.setAttribute("data-rlc-readycheck", "");
		return () => manager?.removeAttribute("data-rlc-readycheck");
	}, []);
	const animate = prefs.value.readyCheckAnim && prefs.value.motion !== "off";
	const style = prefs.value.readyCheckStyle;
	return u("div", {
		class: "rlc-veil rlc-readycheck",
		role: "alertdialog",
		"aria-modal": "true",
		"aria-label": t("matchFound"),
		"data-style": style,
		"data-anim": animate ? "true" : void 0,
		"data-response": rc.playerResponse,
		style: { "--rlc-rc-left": String(left) },
		children: [u(Fx, { style }), u("div", {
			class: "rlc-rcheck-body",
			children: [
				u("span", {
					class: "rlc-rcheck-emblem",
					"aria-hidden": "true",
					children: [style === "wave" ? u("svg", {
						class: "rlc-rcheck-ring",
						viewBox: "0 0 100 100",
						children: [u("circle", {
							cx: "50",
							cy: "50",
							r: "46"
						}), u("circle", {
							cx: "50",
							cy: "50",
							r: "46",
							"data-part": "left",
							"stroke-dasharray": RING,
							"stroke-dashoffset": RING * (1 - left)
						})]
					}) : null, u(ModeEmblem, { id: mode })]
				}),
				u("div", {
					class: "rlc-rcheck-text",
					children: [u("h2", { children: t("matchFound") }), queueName ? u("p", {
						class: "rlc-rcheck-queue",
						children: queueName
					}) : null]
				}),
				u("div", {
					class: "rlc-rcheck-time",
					children: [u("span", {
						class: "rlc-rcheck-bar",
						"aria-hidden": "true",
						children: u("i", { style: { width: `${left * 100}%` } })
					}), u("span", {
						class: "rlc-ring-count",
						children: remaining
					})]
				}),
				rc.playerResponse === "None" ? u("div", {
					class: "rlc-readycheck-actions",
					children: [u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: busy,
						onClick: () => accept.run(),
						children: [t("accept"), style === "iris" ? u("span", {
							class: "rlc-rcheck-in",
							"aria-hidden": "true",
							children: remaining
						}) : null]
					}), u("button", {
						type: "button",
						class: "rlc-button",
						disabled: busy,
						onClick: () => decline.run(),
						children: t("decline")
					})]
				}) : u("p", {
					class: "rlc-readycheck-state",
					children: rc.playerResponse === "Accepted" ? t("acceptedWaiting") : t("declined")
				})
			]
		})]
	});
}
function ReadyCheckPreview({ mode = "sr", queueName, audio }) {
	const [timer, setTimer] = d(0);
	const [response, setResponse] = d("None");
	A(() => {
		const start = Date.now();
		const id = setInterval(() => setTimer((Date.now() - start) / 1e3), 250);
		return () => clearInterval(id);
	}, []);
	A(() => {
		if (timer < 11 && response === "None") return;
		const id = setTimeout(() => readyCheckPreview.value = false, 1500);
		return () => clearTimeout(id);
	}, [timer >= 11, response]);
	return u(ReadyCheckOverlay, {
		rc: {
			state: "InProgress",
			playerResponse: response,
			timer,
			declinerIds: [],
			suppressUx: false,
			dodgeWarning: "None"
		},
		mode,
		queueName,
		audio,
		onRespond: (ok) => setResponse(ok ? "Accepted" : "Declined")
	});
}
var READY_CHECK_SECONDS, READY_STYLES, RING, readyCheckPreview;
function init_ReadyCheck() {
	return (init_ReadyCheck = __esmMin((() => {
		init_signals_module();
		init_hooks();
		init_i18n();
		init_request();
		init_Emblems();
		init_useAction();
		init_readyCheckMusic();
		init_prefs();
		init_jsxRuntime();
		READY_CHECK_SECONDS = 10;
		READY_STYLES = [
			"iris",
			"curtain",
			"wave",
			"band",
			"card",
			"cinema"
		];
		RING = 2 * Math.PI * 46;
		readyCheckPreview = y(false);
	})))();
}

function screenFor(phase) {
	if (phase.status !== "ready" || !phase.data) return null;
	return Object.hasOwn(ROUTES, phase.data) ? ROUTES[phase.data] : "unknown";
}
var ROUTES;
function init_router() {
	return (init_router = __esmMin((() => {
		ROUTES = {
			None: "home",
			TerminatedInError: "home",
			Lobby: "lobby",
			Matchmaking: "lobby",
			ReadyCheck: "lobby",
			ChampSelect: "champselect",
			GameStart: "ingame",
			InProgress: "ingame",
			Reconnect: "ingame",
			FailedToLaunch: "ingame",
			WaitingForStats: "ingame",
			PreEndOfGame: "honor",
			EndOfGame: "postgame"
		};
	})))();
}

function freezeRiot(riot, ours, doc = document) {
	const paused = new Set();
	let held = false;
	const pause = (v) => {
		if (v.paused) return;
		v.pause();
		paused.add(v);
	};
	const onPlay = (e) => {
		if (!held && e.target instanceof HTMLVideoElement && riot.contains(e.target)) pause(e.target);
	};
	const freeze = () => {
		riot.dataset.rlcFrozen = "";
		riot.querySelectorAll("video").forEach(pause);
	};
	const thaw = () => {
		delete riot.dataset.rlcFrozen;
		for (const v of paused) if (v.isConnected && !v.ended) v.play()?.catch(() => {});
		paused.clear();
	};
	const check = () => {
		const page = !!ours.querySelector(RIOT_PAGE);
		if (page === held) return;
		held = page;
		if (page) thaw();
		else freeze();
	};
	const observer = new MutationObserver(check);
	observer.observe(ours, {
		childList: true,
		subtree: true
	});
	doc.addEventListener("play", onPlay, true);
	held = !!ours.querySelector(RIOT_PAGE);
	if (!held) freeze();
	return () => {
		observer.disconnect();
		doc.removeEventListener("play", onPlay, true);
		thaw();
	};
}
function measureFps(ms = 3e3, raf = (fn) => requestAnimationFrame(fn), now = () => performance.now()) {
	return new Promise((resolve) => {
		let frames = 0;
		const start = now();
		const tick = () => {
			frames++;
			const elapsed = now() - start;
			if (elapsed < ms) raf(tick);
			else resolve(frames * 1e3 / elapsed);
		};
		raf(tick);
	});
}
function probeLite(focused, nav, measure = () => measureFps()) {
	if (weakHardware(nav)) {
		liteAuto.value = true;
		return;
	}
	let done = false;
	let running = false;
	const stop = j(() => {
		const isFocused = focused.value;
		if (done || running || !isFocused) return;
		running = true;
		measure().then((fps) => {
			running = false;
			if (done || !focused.peek()) return;
			done = true;
			if (fps < MIN_FPS) liteAuto.value = true;
		});
	});
	setTimeout(() => {
		done = true;
		stop();
	}, PROBE_WINDOW_MS);
}
async function readPotato(fetcher = (u) => fetch(u)) {
	try {
		const r = await fetcher(UX);
		if (!r.ok) return null;
		return (await r.json())?.data?.potatoModeEnabled === true;
	} catch {
		return null;
	}
}
var RIOT_PAGE, liteAuto, weakHardware, isLite, MIN_FPS, PROBE_WINDOW_MS, UX, writePotato;
function init_perf() {
	return (init_perf = __esmMin((() => {
		init_signals_module();
		init_request();
		RIOT_PAGE = ".rlc-sto-riot";
		liteAuto = y(false);
		weakHardware = (nav = navigator) => nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4 || typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;
		isLite = (pref, auto) => pref === "auto" ? auto : pref === "on";
		MIN_FPS = 40;
		PROBE_WINDOW_MS = 6e4;
		UX = "/lol-settings/v1/local/lol-user-experience";
		writePotato = (on) => request$1("PATCH", UX, {
			schemaVersion: 3,
			data: { potatoModeEnabled: on }
		});
	})))();
}

function healthOf(s) {
	const state = s.login?.state;
	const login = {
		key: "login",
		ok: state === "SUCCEEDED",
		text: state === "SUCCEEDED" ? "ok" : state === "ERROR" ? s.login?.error?.description || s.login?.error?.errorCode || "error" : s.login?.isInLoginQueue ? "in queue" : state === "IN_PROGRESS" ? "logging in" : "no answer"
	};
	const readiness = s.config?.readiness;
	const missed = s.lolConfig === "missing" && readiness === "Ready" && state !== "SUCCEEDED";
	const config = {
		key: "config",
		ok: s.lolConfig === "ready" || s.lolConfig === null && readiness === "Ready",
		text: missed ? "not received" : readiness && readiness !== "Ready" ? words(readiness) : s.lolConfig === "missing" ? "not loaded" : "no answer"
	};
	const account = {
		key: "account",
		ok: !!s.account?.puuid,
		text: s.account?.puuid ? "ok" : "not loaded"
	};
	const chatState = s.chat?.sessionState;
	const friends = {
		key: "friends",
		ok: chatState === "loaded",
		text: chatState ? words(chatState) : "no answer"
	};
	const flow = s.play?.state;
	const parts = [
		login,
		config,
		account,
		friends,
		{
			key: "play",
			ok: s.play?.isAvailable === true || flow === "InGameFlow",
			text: flow === "Patching" ? "updating" : flow ? words(flow) : "no answer"
		}
	];
	return {
		parts,
		ok: parts.every((p) => p.ok),
		blocking: !login.ok || !config.ok || !account.ok,
		missed,
		leaving: state === "LOGGING_OUT"
	};
}
async function read(fetcher, url) {
	try {
		const r = await fetcher(url);
		return r.ok ? await r.json() : null;
	} catch {
		return null;
	}
}
async function readLolConfig(fetcher) {
	try {
		const r = await fetcher(LOL_CONFIG);
		if (r.ok || r.status === 404) return "ready";
		return (await r.json().catch(() => null))?.message === "CLIENT_CONFIG_NOT_AVAILABLE" ? "missing" : null;
	} catch {
		return null;
	}
}
async function snapshot(fetcher) {
	const [login, config, lolConfig, account, chat, play] = await Promise.all([
		read(fetcher, "/lol-login/v1/session"),
		read(fetcher, "/client-config/v1/status/player"),
		readLolConfig(fetcher),
		read(fetcher, "/lol-summoner/v1/current-summoner"),
		read(fetcher, "/lol-chat/v1/session"),
		read(fetcher, "/lol-gameflow/v1/availability")
	]);
	return {
		login,
		config,
		lolConfig,
		account,
		chat,
		play
	};
}
function useHealthWatch(fetcher = (u, i) => fetch(u, i), now = Date.now, reload = reloadClient) {
	const sickSince = T(null);
	const wasBlocked = T(false);
	A(() => {
		let live = true;
		let timer;
		const tick = async () => {
			const health = healthOf(await snapshot(fetcher));
			if (!live) return;
			const at = now();
			let recovering = false;
			if (health.ok || health.leaving) {
				if (wasBlocked.current && !health.leaving) {
					recovering = true;
					setTimeout(() => live && reload(), HEALTH.reloadMs);
				}
				sickSince.current = null;
				wasBlocked.current = false;
			} else {
				sickSince.current ??= at;
				if (health.blocking && at - sickSince.current >= HEALTH.graceMs) wasBlocked.current = true;
			}
			clientHealth.value = {
				health,
				sickSince: sickSince.current,
				recovering
			};
			timer = setTimeout(() => void tick(), health.ok ? HEALTH.wellPollMs : HEALTH.sickPollMs);
		};
		tick();
		return () => {
			live = false;
			clearTimeout(timer);
		};
	}, []);
}
function useNow() {
	const [now, setNow] = d(Date.now());
	A(() => {
		const id = setInterval(() => setNow(Date.now()), 1e3);
		return () => clearInterval(id);
	}, []);
	return now;
}
function ClientHealthNotice({ fetcher = (u, i) => fetch(u, i) }) {
	const now = useNow();
	const [armed, setArmed] = d(false);
	const [dismissed, setDismissed] = d(null);
	A(() => {
		if (!armed) return;
		const id = setTimeout(() => setArmed(false), HEALTH.confirmMs);
		return () => clearTimeout(id);
	}, [armed]);
	const state = clientHealth.value;
	if (!state) return null;
	const { health, sickSince, recovering } = state;
	if (recovering) return u("div", {
		class: "rlc-health",
		role: "status",
		"aria-live": "polite",
		"data-level": "ok",
		children: [u("b", { children: t("healthBack") }), u("small", { children: t("healthReloading") })]
	});
	if (health.ok || health.leaving || sickSince === null) return null;
	const sick = now - sickSince;
	if (sick < HEALTH.graceMs || dismissed === sickSince) return null;
	const missed = health.missed && sick >= HEALTH.missedMs;
	const stuck = missed || health.blocking && sick >= HEALTH.stuckMs;
	const level = stuck ? "stuck" : health.blocking ? "connecting" : "partial";
	const title = missed ? "healthMissed" : stuck ? "healthStuck" : health.blocking ? "healthConnecting" : "healthPartial";
	const text = missed ? "healthMissedText" : stuck ? "healthStuckText" : health.blocking ? "healthConnectingText" : "healthPartialText";
	const close = () => {
		if (!armed) return setArmed(true);
		fetcher("/process-control/v1/process/quit", { method: "POST" }).catch(() => void 0);
	};
	return u("div", {
		class: "rlc-health",
		role: "status",
		"aria-live": "polite",
		"data-level": level,
		children: [
			u("div", {
				class: "rlc-health-head",
				children: [
					u("b", { children: t(title) }),
					u("time", { children: formatClock(sick / 1e3) }),
					!health.blocking ? u("button", {
						type: "button",
						class: "rlc-health-x",
						"aria-label": t("close"),
						title: t("close"),
						onClick: () => setDismissed(sickSince),
						children: "✕"
					}) : null
				]
			}),
			u("ul", {
				class: "rlc-health-parts",
				children: health.parts.map((p) => u("li", {
					"data-ok": p.ok ? "true" : "false",
					children: [u("small", { children: t(LABEL[p.key]) }), u("span", { children: p.ok ? t("healthOk") : p.text })]
				}, p.key))
			}),
			u("p", {
				class: "rlc-health-text",
				children: t(text)
			}),
			stuck ? u("div", {
				class: "rlc-health-actions",
				children: [u("button", {
					type: "button",
					class: "rlc-health-btn",
					title: t("healthRiotHint"),
					onClick: () => void (enabled.value = false),
					children: t("healthShowRiot")
				}), u("button", {
					type: "button",
					class: "rlc-health-btn",
					"data-danger": "true",
					onClick: close,
					children: armed ? t("healthCloseSure") : t("healthClose")
				})]
			}) : null
		]
	});
}
var HEALTH, LOL_CONFIG, words, clientHealth, LABEL;
function init_ClientHealth() {
	return (init_ClientHealth = __esmMin((() => {
		init_signals_module();
		init_hooks();
		init_i18n();
		init_format();
		init_layer();
		init_reload();
		init_jsxRuntime();
		HEALTH = {
			graceMs: 12e3,
			missedMs: 2e4,
			stuckMs: 6e4,
			sickPollMs: 4e3,
			wellPollMs: 3e4,
			reloadMs: 2500,
			confirmMs: 4e3
		};
		LOL_CONFIG = "/lol-client-config/v3/client-config/lol.client_settings.riotclient.disable_recovery";
		words = (s) => s.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/_/g, " ").toLowerCase();
		clientHealth = y(null);
		LABEL = {
			login: "healthLogin",
			config: "healthConfig",
			account: "healthAccount",
			friends: "healthFriends",
			play: "healthPlay"
		};
	})))();
}

function useMySplash(lcu, open) {
	const [skin, setSkin] = d(null);
	A(() => {
		if (!open) return;
		let live = true;
		getJson(MY_PROFILE).then((p) => live && p && setSkin(p.backgroundSkinId ?? 0));
		const off = lcu.events.onPrefix(MY_PROFILE, (_u, _t, data) => {
			const id = data?.backgroundSkinId;
			if (typeof id === "number") setSkin(id);
		});
		return () => {
			live = false;
			off();
		};
	}, [lcu, open]);
	const [url, setUrl] = d(null);
	A(() => {
		if (skin === null) return;
		let live = true;
		lcu.game.splash(skin || void 0).then((u) => live && setUrl(u));
		return () => void (live = false);
	}, [lcu, skin]);
	return useDecoded(url);
}
function RightColumn({ lcu, open: wanted, onOpen, onClose, onFriend, onProfile, menuFor, onWatch, chatOpen = false, chatUnread = 0, onChat }) {
	const champ = lcu.gameflowPhase.value.data === "ChampSelect";
	const pinned = prefs.value.socialPinned && !champ;
	const locked = champ || chatOpen && !pinned;
	const open = pinned || wanted && !locked;
	const me = lcu.chatMe.value.data;
	const friends = [...lcu.friends.value.data ?? []].sort(byPresence);
	const [adding, setAdding] = d(false);
	const [query, setQuery] = d("");
	const [hover, setHover] = d(null);
	const [editing, setEditing] = d(null);
	const aside = T(null);
	const showCard = (f, row) => {
		const box = localRect(aside.current);
		const top = localRect(row).top - box.top;
		setHover({
			friend: f,
			top: Math.max(8, Math.min(top, box.height - CARD_ROOM))
		});
	};
	const hovered = hover && open ? friends.find((f) => f.id === hover.friend.id) : void 0;
	const banner = useMySplash(lcu, open);
	const avatar = (f) => f.icon ? u("img", {
		src: profileIcon(f.icon),
		alt: ""
	}) : null;
	return u("aside", {
		ref: aside,
		class: "rlc-rc",
		"data-open": open ? "true" : void 0,
		"data-pinned": pinned ? "true" : void 0,
		onMouseEnter: () => !locked && !pinned && onOpen(),
		onMouseLeave: () => {
			setHover(null);
			onClose();
		},
		children: [
			u("div", {
				class: "rlc-rc-drawer",
				children: u("div", {
					class: "rlc-rc-inner",
					children: [
						u("div", {
							class: "rlc-rc-row rlc-rc-me-row",
							children: [
								banner ? u("div", {
									class: "rlc-rc-banner",
									"aria-hidden": "true",
									style: { backgroundImage: `url("${banner}")` }
								}) : null,
								u("div", {
									class: "rlc-rc-label",
									children: [u("div", {
										class: "rlc-rc-head",
										children: [u("button", {
											type: "button",
											class: "rlc-rc-name",
											onClick: onProfile,
											children: [me?.gameName ?? "", me?.gameTag ? u("small", { children: ["#", me.gameTag] }) : null]
										}), u("button", {
											type: "button",
											class: "rlc-rc-pin",
											"aria-label": t("socialPin"),
											title: t("socialPin"),
											"aria-pressed": prefs.value.socialPinned,
											onClick: () => setPrefs({ socialPinned: !prefs.value.socialPinned }),
											children: u("svg", {
												viewBox: "0 0 24 24",
												width: "16",
												height: "16",
												"aria-hidden": "true",
												children: u("path", {
													d: "M9 3.5h6M10 3.5v5.2L6.8 12v1.8h10.4V12L14 8.7V3.5M12 13.8v6.7",
													fill: "none",
													stroke: "currentColor",
													"stroke-width": "1.7",
													"stroke-linecap": "round",
													"stroke-linejoin": "round"
												})
											})
										})]
									}), u(StatusEditor, { lcu })]
								}),
								u("button", {
									type: "button",
									class: "rlc-rc-cell rlc-rc-me",
									"data-avail": me?.availability,
									"aria-label": t("viewProfile"),
									title: `${me?.gameName ?? ""} · ${t(availabilityKey(me?.availability))}`,
									onClick: onProfile,
									children: me?.icon ? u("img", {
										src: profileIcon(me.icon),
										alt: ""
									}) : null
								})
							]
						}),
						u("div", {
							class: "rlc-rc-row rlc-rc-tools",
							children: [u("div", {
								class: "rlc-rc-label",
								children: adding ? u(AddFriend, { onDone: () => setAdding(false) }) : u("input", {
									type: "search",
									class: "rlc-input rlc-rc-search",
									placeholder: t("searchFriendsList"),
									"aria-label": t("searchFriendsList"),
									value: query,
									onInput: (e) => setQuery(e.currentTarget.value)
								})
							}), u("button", {
								type: "button",
								class: "rlc-rc-cell rlc-rc-tool",
								"aria-label": t("addFriend"),
								title: t("addFriend"),
								"aria-pressed": adding,
								onClick: () => setAdding(!adding),
								children: u("svg", {
									viewBox: "0 0 24 24",
									width: "18",
									height: "18",
									"aria-hidden": "true",
									children: [u("circle", {
										cx: "10",
										cy: "8",
										r: "3.6",
										fill: "none",
										stroke: "currentColor",
										"stroke-width": "1.7"
									}), u("path", {
										d: "M3.5 19.5c.8-3.4 3.4-5.2 6.5-5.2s5.7 1.8 6.5 5.2M18.5 6.5v6M15.5 9.5h6",
										fill: "none",
										stroke: "currentColor",
										"stroke-width": "1.7",
										"stroke-linecap": "round"
									})]
								})
							})]
						}),
						u("div", {
							class: "rlc-rc-list",
							children: open ? u(x, { children: [u(FriendRequests, { lcu }), u(FriendFolders, {
								lcu,
								friends,
								groups: lcu.friendGroups.value.data ?? [],
								query,
								avatar,
								onFriend,
								menuFor,
								onWatch,
								onHover: showCard,
								onLeave: () => setHover(null),
								onEdit: setEditing
							})] }) : friends.filter((f) => isActive(presenceOf(f))).map((f) => u("div", {
								class: "rlc-rc-row",
								...friendDrag(f),
								children: u("button", {
									type: "button",
									class: "rlc-rc-cell rlc-rc-avatar",
									"data-group": presenceOf(f),
									"aria-label": friendName(f),
									title: friendName(f),
									onClick: () => onFriend?.(f),
									children: avatar(f)
								})
							}, f.puuid || f.id))
						}),
						onChat ? u("div", {
							class: "rlc-rc-row rlc-rc-foot",
							children: [u("span", {
								class: "rlc-rc-label",
								children: t("chatRecent")
							}), u("button", {
								type: "button",
								class: "rlc-rc-cell rlc-rc-chatbtn",
								"aria-label": t("chatRecent"),
								title: t("chatRecent"),
								"aria-pressed": chatOpen,
								onClick: onChat,
								children: [u("svg", {
									viewBox: "0 0 24 24",
									width: "18",
									height: "18",
									"aria-hidden": "true",
									children: u("path", {
										d: "M4 5h16v11H9l-5 4z",
										fill: "none",
										stroke: "currentColor",
										"stroke-width": "1.8",
										"stroke-linejoin": "round"
									})
								}), chatUnread > 0 ? u("span", {
									class: "rlc-rc-badge",
									children: chatUnread > 99 ? "99+" : chatUnread
								}) : null]
							})]
						}) : null
					]
				})
			}),
			hovered ? u(FriendCard, {
				lcu,
				friend: hovered,
				top: hover.top
			}, hovered.id) : null,
			editing ? portal(u(FolderDialog, {
				edit: editing,
				groups: lcu.friendGroups.value.data ?? [],
				refresh: lcu.friendGroups.refresh,
				onClose: () => setEditing(null)
			})) : null
		]
	});
}
function FriendFolders({ lcu, friends, groups, query, avatar, onFriend, menuFor, onWatch, onHover, onLeave, onEdit }) {
	const q = query.trim().toLowerCase();
	const shown = q ? friends.filter((f) => friendName(f).toLowerCase().includes(q)) : friends;
	const folders = [...groups];
	for (const f of friends) if (!folders.some((g) => g.id === f.groupId)) folders.push({
		id: f.groupId,
		name: f.groupName,
		priority: -1,
		collapsed: false,
		isLocalized: false,
		isMetaGroup: false
	});
	folders.sort((a, b) => b.priority - a.priority);
	const own = (f) => folders.some((g) => g.id === f.groupId && g.name !== DEFAULT_GROUP);
	const offline = shown.filter((f) => presenceOf(f) === "offline" && !own(f));
	const row = (f) => {
		const p = presenceOf(f);
		return u("div", {
			class: "rlc-rc-row rlc-rc-friend",
			"data-group": p,
			...friendDrag(f),
			onMouseEnter: (e) => onHover(f, e.currentTarget),
			onMouseLeave: onLeave,
			onContextMenu: (e) => {
				const more = e.currentTarget.querySelector(".rlc-col-menu");
				if (!more) return;
				e.preventDefault();
				onLeave();
				more.click();
			},
			children: [u("div", {
				class: "rlc-rc-label",
				children: [
					u("button", {
						type: "button",
						class: "rlc-rc-friend-main",
						onClick: () => onFriend?.(f),
						children: [u("span", {
							class: "rlc-rc-fname",
							children: friendName(f)
						}), u("small", { children: activityLine(lcu, f) })]
					}),
					onWatch && canWatch(f) ? u("button", {
						type: "button",
						class: "rlc-rc-watch",
						"aria-label": `${t("spectate")} · ${friendName(f)}`,
						title: t("spectate"),
						onClick: () => onWatch(f),
						children: u(EyeIcon, {})
					}) : null,
					menuFor?.(f)
				]
			}), u("button", {
				type: "button",
				class: "rlc-rc-cell rlc-rc-avatar",
				"data-group": p,
				"aria-label": friendName(f),
				tabIndex: -1,
				onClick: () => onFriend?.(f),
				children: avatar(f)
			})]
		}, f.puuid || f.id);
	};
	return u(x, { children: [folders.map((g) => {
		const list = shown.filter((f) => f.groupId === g.id && (g.name !== DEFAULT_GROUP || presenceOf(f) !== "offline"));
		const total = friends.filter((f) => f.groupId === g.id);
		if (!total.length && g.isMetaGroup || q && !list.length) return null;
		const on = total.filter((f) => isActive(presenceOf(f))).length;
		return u(Folder, {
			id: String(g.id),
			title: groupLabel(g),
			count: `${on}/${total.length}`,
			auto: on > 0,
			forceOpen: !!q,
			menu: u(FolderMenu, {
				group: g,
				groups,
				refresh: lcu.friendGroups.refresh,
				onEdit
			}),
			children: () => list.map(row)
		}, g.id);
	}), offline.length ? u(Folder, {
		id: "offline",
		title: t("groupOffline"),
		count: String(offline.length),
		auto: false,
		forceOpen: !!q,
		children: () => offline.map(row)
	}) : null] });
}
function MoveFriend({ lcu, friend, onClose }) {
	const [name, setName] = d("");
	useEscape(onClose);
	const groups = (lcu.friendGroups.value.data ?? []).filter((g) => !g.isMetaGroup).sort((a, b) => b.priority - a.priority);
	const move = useAction(async (target) => {
		let id = "id" in target ? target.id : void 0;
		if (id === void 0) {
			const wanted = target.name;
			await request$1("POST", "/lol-chat/v1/friend-groups", { name: wanted });
			lcu.friendGroups.refresh();
			id = (await request$1("GET", "/lol-chat/v1/friend-groups"))?.find((g) => g.name === wanted)?.id;
			if (id === void 0) return;
		}
		await request$1("PUT", `/lol-chat/v1/friends/${encodeURIComponent(friend.id)}`, { groupId: id });
		onClose();
	});
	const typed = name.trim();
	const same = groups.find((g) => groupLabel(g).toLowerCase() === typed.toLowerCase() || g.name.toLowerCase() === typed.toLowerCase());
	return u("div", {
		class: "rlc-veil",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t("friendMoveTitle"),
		children: u("div", {
			class: "rlc-dialog rlc-move-friend",
			children: [
				u("p", { children: [
					t("friendMoveTitle"),
					": ",
					u("b", { children: friendName(friend) })
				] }),
				u("div", {
					class: "rlc-move-groups",
					children: groups.map((g) => u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "pill",
						"aria-pressed": g.id === friend.groupId,
						disabled: move.pending || g.id === friend.groupId,
						onClick: () => move.run({ id: g.id }),
						children: groupLabel(g)
					}, g.id))
				}),
				u("form", {
					class: "rlc-move-new",
					onSubmit: (e) => {
						e.preventDefault();
						if (typed) move.run(same ? { id: same.id } : { name: typed });
					},
					children: [u("input", {
						class: "rlc-input",
						maxLength: 40,
						placeholder: t("friendNewFolder"),
						"aria-label": t("friendNewFolder"),
						value: name,
						onInput: (e) => setName(e.currentTarget.value)
					}), u("button", {
						type: "submit",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: !typed || move.pending || same?.id === friend.groupId,
						children: same ? t("friendMoveHere") : t("friendCreateMove")
					})]
				}),
				u("div", {
					class: "rlc-dialog-actions",
					children: u("button", {
						type: "button",
						class: "rlc-button",
						onClick: onClose,
						children: t("cancel")
					})
				})
			]
		})
	});
}
function reorder(groups, name, dir) {
	const names = userGroups(groups).map((g) => g.name);
	const i = names.indexOf(name);
	const j = i + dir;
	if (i < 0 || j < 0 || j >= names.length) return names;
	[names[i], names[j]] = [names[j], names[i]];
	return names;
}
function FolderMenu({ group: g, groups, refresh, onEdit }) {
	const order = userGroups(groups);
	const i = order.findIndex((x) => x.id === g.id);
	if (i < 0) return null;
	const fixed = g.name === DEFAULT_GROUP;
	const move = (dir) => void request$1("PUT", `${GROUPS}/order`, { groups: reorder(groups, g.name, dir) }).then(refresh).catch(() => {});
	return u(MemberMenu, { items: [
		{
			label: t("folderNew"),
			run: () => onEdit({ kind: "new" })
		},
		...fixed ? [] : [{
			label: t("folderRename"),
			run: () => onEdit({
				kind: "rename",
				group: g
			})
		}],
		...i > 0 ? [{
			label: t("folderUp"),
			run: () => move(-1)
		}] : [],
		...i < order.length - 1 ? [{
			label: t("folderDown"),
			run: () => move(1)
		}] : [],
		...fixed ? [] : [{
			label: t("folderDelete"),
			run: () => onEdit({
				kind: "delete",
				group: g
			})
		}]
	] });
}
function FolderDialog({ edit, groups, refresh, onClose }) {
	const [name, setName] = d(edit.kind === "rename" ? edit.group.name : "");
	useEscape(onClose);
	const save = useAction(async (value) => {
		if (edit.kind === "rename") await request$1("PUT", `${GROUPS}/${edit.group.id}`, {
			...edit.group,
			name: value
		});
		else await request$1("POST", GROUPS, { name: value });
		refresh();
		onClose();
	});
	if (edit.kind === "delete") return u(Confirm, {
		message: t("folderDeleteConfirm").replace("{name}", edit.group.name),
		confirmLabel: t("folderDelete"),
		onConfirm: () => {
			request$1("DELETE", `${GROUPS}/${edit.group.id}`).then(refresh).catch(() => {});
			onClose();
		},
		onCancel: onClose
	});
	const value = name.trim();
	const taken = groups.some((g) => g.name.toLowerCase() === value.toLowerCase() && !(edit.kind === "rename" && g.id === edit.group.id)) || value.toLowerCase() === DEFAULT_GROUP.toLowerCase();
	const same = edit.kind === "rename" && value === edit.group.name;
	return u("div", {
		class: "rlc-veil",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t(edit.kind === "new" ? "folderNew" : "folderRename"),
		children: u("form", {
			class: "rlc-dialog rlc-move-friend",
			onSubmit: (e) => {
				e.preventDefault();
				if (value && !taken && !same) save.run(value);
			},
			children: [
				u("p", { children: t(edit.kind === "new" ? "folderNew" : "folderRename") }),
				u("input", {
					class: "rlc-input",
					maxLength: 40,
					placeholder: t("folderName"),
					"aria-label": t("folderName"),
					value: name,
					onInput: (e) => setName(e.currentTarget.value),
					autoFocus: true
				}),
				taken ? u("small", {
					class: "rlc-muted",
					children: t("folderExists")
				}) : null,
				u("div", {
					class: "rlc-dialog-actions",
					children: [u("button", {
						type: "submit",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: !value || taken || same || save.pending,
						children: t(edit.kind === "new" ? "folderCreate" : "folderSave")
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
var byPresence, groupLabel, availabilityKey, CARD_ROOM, MY_PROFILE, portal, GROUPS, DEFAULT_GROUP, userGroups;
function init_RightColumn() {
	return (init_RightColumn = __esmMin((() => {
		init_preact();
		init_hooks();
		init_i18n();
		init_request();
		init_FriendCard();
		init_FriendTools();
		init_InviteFriends();
		init_MemberMenu();
		init_spectate();
		init_SpectateNotice();
		init_data();
		init_useAction();
		init_useDecoded();
		init_useEscape();
		init_Confirm();
		init_prefs();
		init_geometry();
		init_jsxRuntime();
		byPresence = (a, b) => PRESENCE_ORDER.indexOf(presenceOf(a)) - PRESENCE_ORDER.indexOf(presenceOf(b)) || friendName(a).localeCompare(friendName(b));
		groupLabel = (g) => g.name === "**Default" ? t("groupGeneral") : g.name;
		availabilityKey = (a) => a === "away" ? "statusAway" : a === "offline" ? "statusInvisible" : a === "dnd" ? "statusDnd" : a === "mobile" ? "statusMobile" : "statusOnline";
		CARD_ROOM = 300;
		MY_PROFILE = "/lol-summoner/v1/current-summoner/summoner-profile";
		portal = (node) => {
			const host = document.getElementById("rlc-root");
			return host ? W(node, host) : node;
		};
		GROUPS = "/lol-chat/v1/friend-groups";
		DEFAULT_GROUP = "**Default";
		userGroups = (groups) => groups.filter((g) => !g.isMetaGroup).sort((a, b) => b.priority - a.priority);
	})))();
}

function useBackground(lcu, screen) {
	const b = background.value;
	const source = sourceFor(b, screen);
	const sid = lcu.chatMe.value.data?.summonerId;
	const [result, setResult] = d(null);
	const random = wantsRandom(b, screen);
	const key = JSON.stringify([
		source,
		random,
		sid
	]);
	A(() => {
		setResult(null);
		let live = true;
		let objectUrl = null;
		const done = (r) => live && setResult(r);
		if (random && sid) getJson(`/lol-champions/v1/inventories/${sid}/skins-minimal`).then((skins) => pickRandom((skins ?? []).filter((s) => !s.isBase).map((s) => ({
			id: s.id,
			owned: !!s.ownership?.owned
		})), SESSION_SEED)).then((id) => id ? lcu.game.splash(id) : null).then((url) => done(url ? {
			src: url,
			video: false
		} : null));
		else if (source?.kind === "splash") lcu.game.splash(source.skinId).then((url) => done(url ? {
			src: url,
			video: false
		} : null));
		else if (source?.kind === "file") getMedia(source.key).then((blob) => {
			if (!blob || !live) return;
			objectUrl = URL.createObjectURL(blob);
			done({
				src: objectUrl,
				video: source.mime.startsWith("video/")
			});
		});
		return () => {
			live = false;
			if (objectUrl) URL.revokeObjectURL(objectUrl);
		};
	}, [key]);
	return result;
}
function init_useBackground() {
	return (init_useBackground = __esmMin((() => {
		init_hooks();
		init_data();
		init_background();
	})))();
}

function keepThroughClientShow(doc) {
	const host = doc;
	const original = host.webkitExitFullscreen;
	if (typeof original !== "function") return () => {};
	const own = Object.getOwnPropertyDescriptor(doc, "webkitExitFullscreen");
	Object.defineProperty(doc, "webkitExitFullscreen", {
		configurable: true,
		writable: true,
		value: function() {
			if (want() && doc.fullscreenElement === doc.documentElement) return void 0;
			return original.call(this);
		}
	});
	return () => {
		if (own) Object.defineProperty(doc, "webkitExitFullscreen", own);
		else delete host.webkitExitFullscreen;
	};
}
function request(doc, warn) {
	return (doc.documentElement.requestFullscreen?.() ?? Promise.reject(new Error("no Fullscreen API"))).catch((e) => {
		if (warn) window.Toast?.error(t("fullscreenFailed"));
		throw e;
	});
}
function arm(doc) {
	if (disarm) return;
	const go = () => {
		if (!want() || doc.fullscreenElement) return disarm?.();
		if (!activated()) return;
		disarm?.();
		request(doc, false).catch(() => want() && !doc.fullscreenElement && arm(doc));
	};
	doc.addEventListener("pointerdown", go, true);
	doc.addEventListener("keydown", go, true);
	disarm = () => {
		doc.removeEventListener("pointerdown", go, true);
		doc.removeEventListener("keydown", go, true);
		disarm = null;
	};
}
function toggleFullscreen(doc = document) {
	if (doc.fullscreenElement) {
		setPrefs({ fullscreenOn: false });
		doc.exitFullscreen().catch(() => {});
	} else {
		setPrefs({ fullscreenOn: true });
		request(doc, true).catch(() => {});
	}
}
function startFullscreen(doc = document) {
	const view = doc.defaultView ?? window;
	let full = [0, 0];
	const onChange = () => {
		if (doc.fullscreenElement) {
			full = [view.outerWidth, view.outerHeight];
			return;
		}
		if (leavingForRiot || minimized(doc)) {
			leavingForRiot = false;
			if (want()) arm(doc);
			return;
		}
		if (prefs.value.fullscreenOn) setPrefs({ fullscreenOn: false });
	};
	doc.addEventListener("fullscreenchange", onChange);
	const releaseExit = keepThroughClientShow(doc);
	let check;
	const onResize = () => {
		clearTimeout(check);
		check = setTimeout(() => {
			if (!doc.fullscreenElement || minimized(doc)) return;
			const w = view.outerWidth;
			const h = view.outerHeight;
			if (w >= full[0] - 8 && h >= full[1] - 8) {
				full = [Math.max(w, full[0]), Math.max(h, full[1])];
				return;
			}
			leavingForRiot = true;
			doc.exitFullscreen().catch(() => {});
		}, 600);
	};
	view.addEventListener("resize", onResize);
	const stop = j(() => {
		const on = shown.value;
		const allowed = prefs.value.fullscreen;
		if (!on || !allowed) {
			disarm?.();
			if (doc.fullscreenElement) {
				leavingForRiot = !on && allowed;
				doc.exitFullscreen().catch(() => {});
			}
			return;
		}
		if (want() && !doc.fullscreenElement) arm(doc);
	});
	return () => {
		stop();
		disarm?.();
		doc.removeEventListener("fullscreenchange", onChange);
		releaseExit();
		view.removeEventListener("resize", onResize);
		clearTimeout(check);
	};
}
var RESIZE_SETTLE_MS, leavingForRiot, disarm, want, minimized, activated;
function init_fullscreen() {
	return (init_fullscreen = __esmMin((() => {
		init_signals_module();
		init_i18n();
		init_layer();
		init_prefs();
		RESIZE_SETTLE_MS = 600;
		leavingForRiot = false;
		disarm = null;
		want = () => shown.value && prefs.value.fullscreen && prefs.value.fullscreenOn;
		minimized = (doc) => doc.visibilityState === "hidden";
		activated = () => navigator.userActivation?.isActive !== false;
	})))();
}

function useFullscreen(enabled) {
	const [on, setOn] = d(!!document.fullscreenElement);
	A(() => {
		if (!enabled) return;
		const sync = () => setOn(!!document.fullscreenElement);
		const onKey = (e) => {
			if (e.key !== "F11") return;
			e.preventDefault();
			toggleFullscreen();
		};
		document.addEventListener("fullscreenchange", sync);
		document.addEventListener("keydown", onKey);
		return () => {
			document.removeEventListener("fullscreenchange", sync);
			document.removeEventListener("keydown", onKey);
		};
	}, [enabled]);
	return on;
}
function WindowBar({ onClose, fullscreen = false }) {
	const minimize = useAction(() => request$1("POST", "/riotclient/ux-minimize"));
	const full = useFullscreen(fullscreen);
	const fullLabel = t(full ? "fullscreenExit" : "fullscreenEnter");
	return u(x, { children: [u("header", { class: "rlc-windowbar" }), u("div", {
		class: "rlc-winbtns",
		children: [
			u("button", {
				type: "button",
				class: "rlc-winbtn",
				"aria-label": t("minimize"),
				title: t("minimize"),
				disabled: minimize.pending,
				onClick: () => minimize.run(),
				children: u("svg", {
					viewBox: "0 0 12 12",
					width: "12",
					height: "12",
					"aria-hidden": "true",
					children: u("path", { d: "M2 6.5h8" })
				})
			}),
			fullscreen ? u("button", {
				type: "button",
				class: "rlc-winbtn",
				"data-kind": "fullscreen",
				"aria-label": fullLabel,
				title: `${fullLabel} (F11)`,
				"aria-pressed": full,
				onClick: () => toggleFullscreen(),
				children: u("svg", {
					viewBox: "0 0 12 12",
					width: "12",
					height: "12",
					"aria-hidden": "true",
					children: full ? u("path", { d: "M4.5 1.5v3h-3M7.5 1.5v3h3M4.5 10.5v-3h-3M7.5 10.5v-3h3" }) : u("path", { d: "M1.5 4.5v-3h3M10.5 4.5v-3h-3M1.5 7.5v3h3M10.5 7.5v3h-3" })
				})
			}) : null,
			u("button", {
				type: "button",
				class: "rlc-winbtn",
				"data-kind": "close",
				"aria-label": t("close"),
				title: t("close"),
				onClick: onClose,
				children: u("svg", {
					viewBox: "0 0 12 12",
					width: "12",
					height: "12",
					"aria-hidden": "true",
					children: u("path", { d: "M2.5 2.5l7 7M9.5 2.5l-7 7" })
				})
			})
		]
	})] });
}
function init_WindowBar() {
	return (init_WindowBar = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_useAction();
		init_fullscreen();
		init_jsxRuntime();
	})))();
}

var appBase;
function init_base() {
	return (init_base = __esmMin((() => {
		appBase = new URL(
			
			".",
			import.meta.url
		).href;
	})))();
}

function showBoot(doc = document) {
	if (doc.getElementById("rlc-boot")) return;
	const el = doc.createElement("div");
	el.id = BOOT_ID;
	el.setAttribute("role", "status");
	el.setAttribute("aria-live", "polite");
	const style = doc.createElement("style");
	style.textContent = css(appBase);
	const mark = doc.createElement("div");
	mark.className = "rlc-boot-mark";
	mark.setAttribute("aria-hidden", "true");
	const name = doc.createElement("p");
	name.className = "rlc-boot-name";
	name.append("Endfield", Object.assign(doc.createElement("span"), { textContent: "Reimagined" }));
	const status = doc.createElement("p");
	status.className = "rlc-boot-status";
	status.textContent = t("bootClient");
	const bar = doc.createElement("div");
	bar.className = "rlc-boot-bar";
	el.append(style, mark, name, status, bar);
	doc.documentElement.append(el);
	window.__rlcBoot = { shown: performance.now() };
	timer = setTimeout(() => hideBoot(doc), BOOT_MAX_MS);
}
function bootStatus(text, doc = document) {
	const s = doc.querySelector(`#${BOOT_ID} .rlc-boot-status`);
	if (s && s.textContent !== text) s.textContent = text;
}
function hideBoot(doc = document) {
	clearTimeout(timer);
	const el = doc.getElementById(BOOT_ID);
	if (!el || el.dataset.leaving !== void 0) return;
	el.dataset.leaving = "";
	const diag = window.__rlcBoot;
	if (diag) diag.hidden = performance.now();
	setTimeout(() => el.remove(), 500);
}
var BOOT_ID, BOOT_MAX_MS, WIDE, css, timer;
function init_boot() {
	return (init_boot = __esmMin((() => {
		init_i18n();
		init_base();
		BOOT_ID = "rlc-boot";
		BOOT_MAX_MS = 3e4;
		WIDE = `'Archivo Variable', 'Segoe UI', sans-serif`;
		css = (base) => `
@font-face { font-family: 'Urbanist Variable'; font-weight: 100 900; font-display: swap; src: url("${base}endfield/fonts/urbanist-latin-wght-normal.woff2") format("woff2"); }
@font-face { font-family: 'Archivo Variable'; font-weight: 100 900; font-stretch: 62% 125%; font-display: swap; src: url("${base}endfield/fonts/archivo-latin-wdth-normal.woff2") format("woff2"); }
#${BOOT_ID} { position: fixed; inset: 0; z-index: 2147483000; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
  background: repeating-linear-gradient(-45deg, rgba(239, 225, 214, 0.035) 0 1px, transparent 1px 6px), radial-gradient(ellipse 70% 60% at 50% 42%, #13213b 0%, #0b1426 55%, #0a0a1a 100%);
  color: #efe1d6; font-family: 'Urbanist Variable', 'Segoe UI', sans-serif; transition: opacity 0.45s ease; -webkit-app-region: drag; }
#${BOOT_ID}[data-leaving] { opacity: 0; pointer-events: none; }
#${BOOT_ID}::before, #${BOOT_ID}::after { position: absolute; left: 0; right: 0; height: 44px; display: flex; align-items: center; padding: 0 28px; box-sizing: border-box;
  color: #b59ca2; font: 700 10px ${WIDE}; font-stretch: 118%; letter-spacing: 0.3em; white-space: pre; background: rgba(10, 10, 26, 0.82); }
#${BOOT_ID}::before { content: "ENDFIELD INDUSTRIES  //  FIELD TERMINAL"; top: 0; border-bottom: 1px solid rgba(239, 225, 214, 0.27); }
#${BOOT_ID}::after { content: "TALOS-II  //  0118  //  BOOT SEQUENCE"; bottom: 0; justify-content: flex-end; border-top: 1px solid rgba(239, 225, 214, 0.27); }
#${BOOT_ID} .rlc-boot-mark { width: 150px; height: 150px; background: url("${base}endfield/img/endfield-logo.png") center / contain no-repeat; animation: rlc-boot-pulse 2.4s ease-in-out infinite; }
#${BOOT_ID} .rlc-boot-name { margin: 0; padding-left: 0.32em; font-size: 26px; font-weight: 800; letter-spacing: 0.32em; text-transform: uppercase; }
#${BOOT_ID} .rlc-boot-name span { margin-left: 0.4em; color: #e0709a; font-weight: 300; }
#${BOOT_ID} .rlc-boot-status { margin: 0; min-height: 1.2em; color: #b59ca2; font: 700 11px ${WIDE}; font-stretch: 118%; letter-spacing: 0.3em; text-transform: uppercase; }
#${BOOT_ID} .rlc-boot-bar { width: 240px; height: 3px; overflow: hidden; background: rgba(239, 225, 214, 0.12); }
#${BOOT_ID} .rlc-boot-bar::after { content: ''; display: block; width: 40%; height: 100%; background: linear-gradient(90deg, #b8296a 0 33.3%, #8f8de0 33.3% 66.6%, #d8b26a 66.6% 100%); animation: rlc-boot-slide 1.1s ease-in-out infinite; }
@keyframes rlc-boot-pulse { 50% { opacity: 0.72; transform: scale(0.96); } }
@keyframes rlc-boot-slide { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
@media (prefers-reduced-motion: reduce) { #${BOOT_ID} *, #${BOOT_ID} *::after { animation-duration: 3s !important; } }
`;
		;
	})))();
}

function init_devhook() {
	return (init_devhook = __esmMin((() => {
		init_capabilities();
		init_layer();
		init_prefs();
		init_report();
	})))();
}

function App({ root, lcu, themes, base, focused, dom, screens = {
	home: Home,
	lobby: Lobby,
	champselect: ChampSelect,
	ingame: InGame,
	honor: Honor,
	postgame: PostGame
}, readyCheckOverlay: ReadyCheck = ReadyCheckOverlay, views = {} }) {
	const domVersion = dom.value;
	const csStatus = useComputed(() => lcu.champSelect.value.status);
	const hasLobby = useComputed(() => !!lcu.lobby.value.data);
	const lobbyQueue = useComputed(() => lcu.lobby.value.data?.gameConfig.queueId);
	const flowQueue = useComputed(() => lcu.gameflowSession.value.data?.gameData?.queue?.id);
	const lobbyRoom = useComputed(() => roomKey(lcu.lobby.value.data));
	const champRoom = useComputed(() => lcu.champSelect.value.data?.isSpectating ? "" : roomKey(lcu.champSelect.value.data?.chatDetails));
	const eogRoom = useComputed(() => roomKey(lcu.endOfGame.value.data));
	const unread = useComputed(() => (lcu.conversations.value.data ?? []).filter((c) => c.type === "chat").reduce((n, c) => n + (c.unreadMessageCount ?? 0), 0));
	const lootDot = useComputed(() => (lcu.loot.value.data ?? []).some((l) => l.isNew && l.count > 0 && l.type !== "CURRENCY"));
	const readyShown = useComputed(() => showReadyCheck(lcu.readyCheck.value));
	const myPuuid = useComputed(() => lcu.chatMe.value.data?.puuid);
	const route = screenFor(lcu.gameflowPhase.value);
	const screen = useHeld(route === "champselect" && csStatus.value === "unavailable" ? null : route, RECOVERY.screenHoldMs);
	const phaseName = lcu.gameflowPhase.value.data ?? "";
	const visible = enabled.value && screen !== null;
	const theme = themes.active.value;
	const hide = visible && hideRiot.value;
	const profileReady = lcu.currentSummoner.value.status !== "loading";
	A(() => {
		if (!enabled.value || visible && profileReady) hideBoot();
		else bootStatus(t(visible ? "bootProfile" : "bootClient"));
	}, [
		enabled.value,
		visible,
		profileReady
	]);
	const [confirmClose, setConfirmClose] = d(false);
	useHealthWatch();
	const [view, setView] = d(null);
	const [rightOpen, setRightOpen] = d(false);
	const rightTimer = T(null);
	const holdRight = (open) => {
		if (rightTimer.current) clearTimeout(rightTimer.current);
		rightTimer.current = setTimeout(() => {
			rightTimer.current = null;
			setRightOpen(open);
		}, open ? RIGHT_OPEN_MS : RIGHT_CLOSE_MS);
	};
	A(() => () => void (rightTimer.current && clearTimeout(rightTimer.current)), []);
	const [chat, setChat] = d({
		open: false,
		active: null
	});
	const [removing, setRemoving] = d(null);
	const [moving, setMoving] = d(null);
	const [profilePuuid, setProfilePuuid] = d(null);
	const [settingsArea, setSettingsArea] = d(null);
	const [lootStart, setLootStart] = d(null);
	const [storeChampion, setStoreChampion] = d(null);
	const free = screen === "home" || screen === "lobby" || screen === "postgame";
	A(() => {
		if (!free) setView(null);
	}, [free]);
	const shownView = free ? view : null;
	const asked = profileRequest.value;
	A(() => {
		if (!asked) return;
		profileRequest.value = null;
		setProfilePuuid(asked === lcu.chatMe.value.data?.puuid ? null : asked);
		setView("profile");
	}, [asked]);
	const buyChampion = storeRequest.value;
	A(() => {
		if (!buyChampion) return;
		storeRequest.value = null;
		setStoreChampion(buyChampion);
		setView("store");
	}, [buyChampion]);
	const opsTab = opsRequest.value;
	A(() => {
		if (!opsTab) return;
		opsRequest.value = null;
		setPrefs({ opsTab });
		setView("ops");
	}, [opsTab]);
	A(() => {
		const next = NEXT[phaseName];
		if (visible && next) idle(next.preload);
	}, [phaseName, visible]);
	const [atHome, setAtHome] = d(false);
	A(() => setAtHome(false), [screen]);
	const page = (screen === "lobby" || screen === "ingame") && atHome ? "home" : screen;
	const [claims, setClaims] = d(0);
	A(() => {
		if (!visible || !free) return;
		let live = true;
		const read = () => void pendingClaims(lcu).then((n) => live && setClaims(n)).catch(() => {});
		read();
		const id = setInterval(read, 6e5);
		return () => {
			live = false;
			clearInterval(id);
		};
	}, [
		visible,
		free,
		shownView === "events"
	]);
	A(() => {
		background.value = loadBg();
	}, []);
	const custom = useBackground(lcu, shownView ?? page ?? "");
	useSound(root, shownView ?? page ?? "", visible, focused.value, lcu.audioSettings.value.data?.data, phaseName);
	useLpWatch(phaseName);
	A(() => {
		if (phaseName === "TerminatedInError") window.Toast?.error(t("gameError"));
	}, [phaseName]);
	const [panel, setPanel] = d(null);
	A(() => setPanel(null), [screen, visible]);
	const [entering, setEntering] = d(false);
	A(() => {
		if (!entering || screen !== "lobby") return;
		setEntering(false);
		setPanel(null);
		setView(null);
		setAtHome(false);
	}, [entering, screen]);
	A(() => {
		if (!entering) return;
		const id = setTimeout(() => setPanel(null), ENTER_LOBBY_MS);
		return () => clearTimeout(id);
	}, [entering]);
	const readyVisible = visible && readyShown.value;
	const queueId = lobbyQueue.value ?? flowQueue.value;
	const currentQueue = (lcu.queues.value.data ?? []).find((q) => q.id === queueId) ?? null;
	A(() => {
		if (!readyVisible || focused.peek()) return;
		request$1("POST", "/riotclient/ux-show").catch(() => {});
		request$1("POST", "/riotclient/ux-flash").catch(() => {});
	}, [readyVisible]);
	F(() => applyTheme(root, theme), [root, theme]);
	const lite = isLite(prefs.value.lite, liteAuto.value);
	F(() => void (lite ? root.dataset.lite = "" : delete root.dataset.lite), [root, lite]);
	const motion = lite && prefs.value.motion === "full" ? "reduced" : prefs.value.motion;
	F(() => void (root.dataset.motion = motion), [root, motion]);
	F(() => void delete root.dataset.glass, [root]);
	const hidden = T(null);
	const frozen = T(null);
	const sync = (show, hideIt) => {
		root.dataset.visible = String(show);
		shown.value = show;
		const riot = document.getElementById(RIOT_ROOT_ID);
		const mine = hidden.current;
		if (frozen.current && (frozen.current.el !== riot || !hideIt)) {
			frozen.current.stop();
			frozen.current = null;
		}
		if (riot && hideIt && !frozen.current) frozen.current = {
			el: riot,
			stop: freezeRiot(riot, root)
		};
		if (mine && mine.el !== riot) {
			if (mine.el.isConnected) mine.el.style.visibility = mine.prev;
			hidden.current = null;
		}
		if (!riot) return;
		if (hideIt) {
			hidden.current ??= {
				el: riot,
				prev: riot.style.visibility
			};
			riot.style.visibility = "hidden";
		} else if (hidden.current) {
			riot.style.visibility = hidden.current.prev;
			hidden.current = null;
		}
	};
	F(() => sync(visible, hide), [
		root,
		visible,
		hide,
		domVersion
	]);
	F(() => () => sync(false, false), [root]);
	if (!visible || screen === null) return null;
	const bare = page === "home" && !shownView && prefs.value.homeBare;
	const withPanelClose = (items) => items.map((i) => ({
		...i,
		onSelect: () => (setPanel(null), i.onSelect())
	}));
	const openChat = async (f) => {
		if (!lcu.conversations.value.data?.some((c) => c.id === f.id)) await request$1("POST", "/lol-chat/v1/conversations", {
			id: f.id,
			type: "chat"
		}).catch(() => {});
		setChat({
			open: true,
			active: f.id
		});
	};
	const partyItem = (f) => {
		const party = openParty(f, lcu.lobby.value.data?.partyId);
		if (!party) return [];
		const join = () => request$1("POST", `/lol-lobby/v2/party/${encodeURIComponent(party)}/join`, {}).catch(() => window.Toast?.error(t("joinPartyFailed")));
		return [{
			label: t("joinParty"),
			run: () => void join()
		}];
	};
	const friendMenu = (f) => u(MemberMenu, { items: [
		{
			label: t("chatWith"),
			run: () => void openChat(f)
		},
		{
			label: t("viewProfile"),
			run: () => {
				setProfilePuuid(f.puuid);
				setView("profile");
			}
		},
		...canWatch(f) ? [{
			label: t("spectate"),
			run: () => void watchFriend(lcu, f)
		}] : [],
		...partyItem(f),
		...lcu.lobby.value.data ? [{
			label: t("inviteToLobby"),
			run: () => void request$1("POST", "/lol-lobby/v2/lobby/invitations", [{ toSummonerId: f.summonerId }]).catch(() => {})
		}] : [],
		{
			label: t("friendMove"),
			run: () => setMoving(f)
		},
		{
			label: t("removeFriend"),
			run: () => setRemoving(f)
		}
	] });
	const room = page === "lobby" ? roomOf(lobbyRoom.value, "customGame") : screen === "champselect" ? roomOf(champRoom.value, "championSelect") : screen === "postgame" ? roomOf(eogRoom.value, "postGame") : null;
	const roomId = room?.id;
	const join = room?.password && room.mucJwtDto ? {
		type: room.type,
		password: room.password,
		mucJwtDto: room.mucJwtDto
	} : void 0;
	const onError = () => {
		enabled.value = false;
		window.Toast?.error(t("screenFailed"));
	};
	return u("div", {
		class: "rlc-app",
		"data-screen": shownView ?? page ?? void 0,
		"data-custom-bg": custom ? "true" : void 0,
		"data-room-chat": roomId && !shownView && roomChatOpen.value ? "open" : void 0,
		"data-lobby": lcu.lobby.value.data?.gameConfig?.isCustom ? "custom" : void 0,
		"data-social": prefs.value.socialPinned && phaseName !== "ChampSelect" ? "pinned" : void 0,
		style: {
			"--rlc-bg-dim": bare ? "0" : String(Math.min(background.value.dim, MAX_DIM)),
			"--rlc-bg-blur": bare ? "0px" : `${background.value.blur}px`,
			"--rlc-bg-pos": `${DEFAULT_BG.posX}% ${DEFAULT_BG.posY}%`
		},
		children: u(Boundary, {
			onError,
			children: [
				u(Safe, {
					reset: page,
					children: u(MediaBackground, {
						src: custom?.src ?? mediaUrl(theme, page ?? "", base),
						video: custom?.video,
						playing: focused.value && prefs.value.video && (!lite || !!custom) && phaseName !== "InProgress"
					})
				}),
				u("div", { class: "rlc-bg-dim" }),
				u(Safe, {
					reset: screen,
					children: u(Rail, { items: withPanelClose([
						{
							id: "home",
							label: t("home"),
							active: page === "home" && !shownView && panel !== "modes",
							onSelect: () => (setView(null), setAtHome(true))
						},
						...screen === "home" || screen === "lobby" ? [{
							id: "play",
							label: t("play"),
							active: panel === "modes",
							onSelect: () => setPanel(panel === "modes" ? null : "modes")
						}] : [],
						...hasLobby.value ? [{
							id: "lobby",
							label: t("lobby"),
							active: page === "lobby" && !shownView,
							onSelect: () => (setView(null), setAtHome(false))
						}] : [],
						...RAIL[screen] ? [{
							id: screen,
							label: t(RAIL[screen]),
							active: page === screen && !shownView,
							onSelect: () => setAtHome(false)
						}] : [],
						...free ? Object.keys(VIEW_LABEL).map((v) => ({
							id: v,
							label: t(VIEW_LABEL[v]),
							active: shownView === v,
							dot: v === "events" && claims > 0 || v === "loot" && lootDot.value,
							onSelect: () => {
								if (v === "profile") setProfilePuuid(null);
								if (v === "settings") setSettingsArea(null);
								if (v === "loot") setLootStart(null);
								if (v === "store") setStoreChampion(null);
								setView(v);
							}
						})) : []
					]) })
				}),
				u("main", {
					class: "rlc-screen",
					children: u(ScreenBoundary, {
						escalate: screen === "champselect" && !shownView ? onError : void 0,
						children: shownView ? views[shownView] ? k(views[shownView], { lcu }) : shownView === "profile" && (profilePuuid ?? myPuuid.value) ? u(Profile, {
							lcu,
							puuid: profilePuuid ?? myPuuid.value
						}, profilePuuid ?? "me") : shownView === "collection" ? u(Collection, { lcu }) : shownView === "loot" ? u("section", {
							class: "rlc-loot-view",
							children: u(Loot, {
								lcu,
								tab: lootStart?.tab,
								bannerId: lootStart?.bannerId ?? null
							}, lootStart ? `${lootStart.tab}:${lootStart.bannerId ?? ""}` : "loot")
						}) : shownView === "events" ? u(Events, { lcu }) : shownView === "clash" ? u(Clash, { lcu }) : shownView === "store" ? u(Store, {
							lcu,
							champion: storeChampion ?? void 0
						}, storeChampion ?? "store") : shownView === "ops" ? u(Ops, {
							lcu,
							onProfile: (puuid) => (setProfilePuuid(puuid), setView("profile"))
						}) : shownView === "settings" ? u(Settings, {
							lcu,
							themes,
							initialArea: settingsArea
						}, settingsArea ?? "start") : u("section", {
							class: "rlc-unknown",
							children: u("h2", { children: t(VIEW_LABEL[shownView]) })
						}) : page === "home" && screens.home ? k(screens.home, {
							version: lcu.build.value.data?.version ?? null,
							locale: lcu.regionLocale.value.data?.locale ?? null,
							onPlay: () => setPanel("modes"),
							onStore: () => (setStoreChampion(null), setView("store")),
							onEvents: () => setView("events"),
							onLoot: (tab, bannerId) => (setLootStart({
								tab,
								bannerId
							}), setView("loot")),
							onProfile: () => (setProfilePuuid(null), setView("profile")),
							lcu
						}) : page === "lobby" && screens.lobby ? k(screens.lobby, {
							lcu,
							onModes: () => setPanel("modes")
						}) : screen !== "home" && screen !== "lobby" && screen !== "unknown" && screens[screen] ? k(screens[screen], { lcu }) : u(Unknown, { phase: phaseName })
					}, shownView ?? page ?? screen)
				}),
				u(Safe, {
					reset: screen,
					children: u(RightColumn, {
						lcu,
						open: rightOpen,
						onOpen: () => holdRight(true),
						onClose: () => holdRight(false),
						chatOpen: chat.open,
						chatUnread: unread.value,
						onChat: () => setChat((c) => ({
							...c,
							open: !c.open
						})),
						onFriend: (f) => void openChat(f),
						menuFor: friendMenu,
						onWatch: (f) => void watchFriend(lcu, f),
						onProfile: () => {
							setProfilePuuid(null);
							setView("profile");
						}
					})
				}),
				u(Safe, {
					reset: roomId,
					children: roomId && !shownView ? u(ContextChat, {
						lcu,
						roomId,
						join,
						kind: room?.type,
						hidden: lobbyPanelOpen.value || panel === "modes" || panel === "custom"
					}, roomId) : null
				}),
				u(Safe, { children: u(SpectateNotice, {}) }),
				u(Safe, { children: u(ClientHealthNotice, {}) }),
				u(Safe, {
					reset: chat.active,
					children: u(ChatDock, {
						lcu,
						open: chat.open,
						active: chat.active,
						onActivate: (id) => setChat({
							open: true,
							active: id
						}),
						onClose: () => setChat((c) => ({
							...c,
							open: false
						}))
					})
				}),
				removing ? u(Confirm, {
					message: `${t("removeFriendConfirm")} ${removing.gameName}`,
					confirmLabel: t("removeFriend"),
					onConfirm: () => {
						request$1("DELETE", `/lol-chat/v1/friends/${encodeURIComponent(removing.id)}`).catch(() => {});
						setRemoving(null);
					},
					onCancel: () => setRemoving(null)
				}) : null,
				u(Safe, {
					reset: moving,
					children: moving ? u(MoveFriend, {
						lcu,
						friend: moving,
						onClose: () => setMoving(null)
					}) : null
				}),
				u(Safe, {
					reset: panel,
					children: [panel === "modes" ? u(Modes, {
						queues: lcu.queues.value.data ?? [],
						current: lobbyQueue.value ?? readSetting("rlc.lastQueue", null),
						onClose: () => setPanel(null),
						onCustom: () => setPanel("custom"),
						onDone: () => setEntering(true)
					}) : null, panel === "custom" ? u(CustomBrowser, {
						lcu,
						onClose: () => setPanel(null),
						onDone: () => setEntering(true)
					}) : null]
				}),
				u(Safe, {
					reset: phaseName,
					children: u(QueuePill, {
						lcu,
						onLobby: page === "lobby" && !shownView,
						onOpen: () => (setPanel(null), setView(null), setAtHome(false))
					})
				}),
				u(Safe, {
					reset: phaseName,
					children: u(Rewards, { lcu })
				}),
				u(Safe, { children: u(Notices, {
					audio: lcu.audioSettings.value.data?.data,
					name: operatorName(lcu.currentSummoner.value.data)
				}) }),
				u(Safe, {
					reset: phaseName,
					children: u(InvitationCards, {
						invitations: lcu.invitations.value.data ?? [],
						queues: lcu.queues.value.data ?? [],
						name: lcu.name
					})
				}),
				u(Safe, {
					escalate: onError,
					children: readyVisible ? u(ReadyNow, {
						lcu,
						overlay: ReadyCheck,
						mode: currentQueue ? queueGroup(currentQueue) : "sr",
						queueName: currentQueue?.name,
						audio: lcu.audioSettings.value.data?.data
					}) : visible && readyCheckPreview.value ? u(ReadyCheckPreview, {
						queueName: currentQueue?.name,
						audio: lcu.audioSettings.value.data?.data
					}) : null
				}),
				u(Safe, { children: u(SpotifyWidget, {}) }),
				u(Safe, { children: u(WindowBar, {
					onClose: () => setConfirmClose(true),
					fullscreen: prefs.value.fullscreen
				}) }),
				confirmClose ? u(Confirm, {
					message: t("quitConfirm"),
					confirmLabel: t("quit"),
					onConfirm: () => {
						setConfirmClose(false);
						request$1("POST", "/process-control/v1/process/quit").catch(() => {});
					},
					onCancel: () => setConfirmClose(false)
				}) : null
			]
		})
	}, theme.name);
}
function useHeld(value, ms) {
	const last = T(value);
	const [, expire] = d(0);
	if (value !== null) last.current = value;
	const gone = value === null && last.current !== null;
	F(() => {
		if (!gone) return;
		const id = setTimeout(() => {
			last.current = null;
			expire((n) => n + 1);
		}, ms);
		return () => clearTimeout(id);
	}, [gone]);
	return value ?? last.current;
}
function roomKey(chat) {
	return chat ? JSON.stringify([
		chat.multiUserChatId,
		chat.multiUserChatPassword,
		chat.mucJwtDto ?? null
	]) : "";
}
function roomOf(key, type) {
	if (!key) return null;
	const [id, password, mucJwtDto] = JSON.parse(key);
	return {
		id,
		password,
		mucJwtDto: mucJwtDto ?? void 0,
		type
	};
}
function ReadyNow({ lcu, overlay: Overlay, ...rest }) {
	const rc = lcu.readyCheck.value.data;
	return rc ? u(Overlay, {
		rc,
		...rest
	}) : null;
}
var ChampSelect, PostGame, Collection, Loot, Settings, Profile, Store, Events, Clash, NEXT, RAIL, MAX_DIM, RIGHT_OPEN_MS, RIGHT_CLOSE_MS, ENTER_LOBBY_MS, RIOT_ROOT_ID, VIEW_LABEL;
function init_App() {
	return (init_App = __esmMin((() => {
		init_signals_module();
		init_preact();
		init_hooks();
		init_i18n();
		init_request();
		init_Honor();
		init_Home();
		init_InGame();
		init_Lobby();
		init_Unknown();
		init_CustomBrowser();
		init_Modes();
		init_queues();
		init_apply();
		init_MediaBackground();
		init_nav();
		init_Rail();
		init_Boundary();
		init_layer();
		init_Confirm();
		init_Invitations();
		init_QueuePill();
		init_Rewards();
		init_ReadyCheck();
		init_router();
		init_prefs();
		init_perf();
		init_Chat();
		init_ContextChat();
		init_FriendCard();
		init_spectate();
		init_SpectateNotice();
		init_ClientHealth();
		init_MemberMenu();
		init_background();
		init_RightColumn();
		init_SpotifyWidget();
		init_data$1();
		init_lazy();
		init_useBackground();
		init_sound();
		init_Ops();
		init_lpWatch();
		init_Celebrations();
		init_RankNotices();
		init_WindowBar();
		init_boot();
		init_devhook();
		init_jsxRuntime();
		ChampSelect = lazyView(() => import("./ChampSelect.js").then((m) => m.ChampSelect));
		PostGame = lazyView(() => import("./PostGame.js").then((m) => m.PostGame));
		Collection = lazyView(() => import("./Collection.js").then((m) => m.Collection));
		Loot = lazyView(() => import("./Loot.js").then((m) => m.Loot));
		Settings = lazyView(() => import("./Settings.js").then((m) => m.Settings));
		Profile = lazyView(() => import("./Profile.js").then((n) => (n.i(), n.n)).then((m) => m.Profile));
		Store = lazyView(() => import("./Store.js").then((m) => m.Store));
		Events = lazyView(() => import("./Events.js").then((m) => m.Events));
		Clash = lazyView(() => import("./Clash.js").then((m) => m.Clash));
		NEXT = {
			Lobby: ChampSelect,
			Matchmaking: ChampSelect,
			ReadyCheck: ChampSelect,
			InProgress: PostGame,
			WaitingForStats: PostGame,
			PreEndOfGame: PostGame
		};
		RAIL = {
			champselect: "railChampSelect",
			ingame: "railGame",
			honor: "railHonor",
			postgame: "railPostGame"
		};
		MAX_DIM = .85;
		RIGHT_OPEN_MS = 220;
		RIGHT_CLOSE_MS = 350;
		ENTER_LOBBY_MS = 2500;
		RIOT_ROOT_ID = "rcp-fe-viewport-root";
		VIEW_LABEL = {
			profile: "navProfile",
			collection: "navCollection",
			loot: "colLoot",
			events: "navEvents",
			clash: "navClash",
			store: "navStore",
			ops: "navOps",
			settings: "navSettings"
		};
	})))();
}

function registerHotkey(target = window) {
	if (registered) return;
	registered = true;
	target.addEventListener("keydown", (e) => {
		if (!(e.ctrlKey && e.shiftKey && !e.altKey && e.code === "KeyL")) return;
		e.preventDefault();
		e.stopPropagation();
		if (e.repeat) return;
		toggleEnabled();
	}, true);
}
var registered;
function init_hotkey() {
	return (init_hotkey = __esmMin((() => {
		init_layer();
		registered = false;
	})))();
}

function registerCommands(_themes) {
	const bar = window.CommandBar;
	if (!bar) return;
	bar.addAction({
		name: `${GROUP}: ${t("toggleLayer")}`,
		group: GROUP,
		perform: toggleEnabled
	});
}
var GROUP;
function init_commands() {
	return (init_commands = __esmMin((() => {
		init_i18n();
		init_layer();
		GROUP = "Endfield Reimagined";
	})))();
}

function layoutFor(zoom, mode) {
	if (!(zoom > 1) || mode === "client") return 1;
	const size = mode === "room" ? 1 : 1 + (zoom - 1) * UI_SCALE.balanced;
	return Math.round(zoom / size * 1e4) / 1e4;
}
function applyLayout(root, k) {
	const s = root.style;
	if (k === 1) {
		s.removeProperty("width");
		s.removeProperty("height");
		s.removeProperty("transform");
		return;
	}
	s.width = `${innerWidth * k}px`;
	s.height = `${innerHeight * k}px`;
	s.transform = `scale(${1 / k})`;
}
function watchLayout(root) {
	let media = null;
	const update = () => {
		const k = layoutFor(globalThis.devicePixelRatio || 1, prefs.value.uiScale);
		applyLayout(root, k);
		layoutScale.value = k;
	};
	const onZoom = () => {
		watchZoom();
		update();
	};
	const watchZoom = () => {
		media?.removeEventListener?.("change", onZoom);
		media = globalThis.matchMedia?.(`(resolution: ${globalThis.devicePixelRatio || 1}dppx)`) ?? null;
		media?.addEventListener?.("change", onZoom);
	};
	watchZoom();
	window.addEventListener("resize", update);
	const stop = j(update);
	return () => {
		stop();
		window.removeEventListener("resize", update);
		media?.removeEventListener?.("change", onZoom);
	};
}
var UI_SCALE;
function init_uiScale() {
	return (init_uiScale = __esmMin((() => {
		init_signals_module();
		init_geometry();
		init_prefs();
		UI_SCALE = { balanced: .3 };
	})))();
}

function syncRiotNotices(doc = document) {
	const manager = doc.getElementById(MANAGER);
	if (!manager) return false;
	const open = !!manager.querySelector(NOTICES);
	if (open) manager.setAttribute("data-rlc-notice", "");
	else manager.removeAttribute("data-rlc-notice");
	return open;
}
function watchRiotNotices(doc = document) {
	let watched = null;
	const inner = new MutationObserver(() => void syncRiotNotices(doc));
	const attach = () => {
		const manager = doc.getElementById(MANAGER);
		if (manager !== watched) {
			inner.disconnect();
			watched = manager;
			if (manager) inner.observe(manager, {
				childList: true,
				subtree: true
			});
		}
		syncRiotNotices(doc);
	};
	const outer = new MutationObserver(attach);
	outer.observe(doc.body, { childList: true });
	attach();
	return () => {
		outer.disconnect();
		inner.disconnect();
		watched?.removeAttribute("data-rlc-notice");
	};
}
var MANAGER, NOTICES;
function init_riotNotices() {
	return (init_riotNotices = __esmMin((() => {
		MANAGER = "lol-uikit-layer-manager";
		NOTICES = [
			"#lol-uikit-layer-manager-wrapper > .modal",
			".lol-uikit-vignette-celebration-layer > *",
			".lol-uikit-toast-celebration-layer > *"
		].join(", ");
	})))();
}

function setRiotAudio(api) {
	riotAudio = api && typeof api.getChannel === "function" ? api : null;
	muteRiotReadyCheck(riotAudio, () => enabled.peek());
}
function muteRiotReadyCheck(api, active) {
	if (!api) return 0;
	let patched = 0;
	for (const name of PROBES) {
		const channel = api.getChannel(name);
		if (!channel || typeof channel.createSound !== "function") continue;
		let probe;
		try {
			probe = channel.createSound(null);
		} catch {
			continue;
		}
		const proto = probe && typeof probe === "object" ? Object.getPrototypeOf(probe) : null;
		quiet(() => probe?.dispose?.());
		if (!proto || proto === Object.prototype || typeof proto.play !== "function" || proto[MUTED]) continue;
		const play = proto.play;
		proto.play = function(...args) {
			if (active() && READY_CHECK_SOUND.test(urlOf(this))) return Promise.resolve(this);
			return play.apply(this, args);
		};
		proto[MUTED] = true;
		patched++;
	}
	return patched;
}
function stopAcceptLoop(api = riotAudio) {
	const channel = api?.getChannel(CHANNEL);
	const playing = channel ? channel.playingSounds : null;
	if (!Array.isArray(playing)) return 0;
	let stopped = 0;
	for (const sound of [...playing]) {
		if (!urlOf(sound).includes("sfx-readycheck-ringmagic-accepted-loop") || typeof sound.stop !== "function") continue;
		try {
			Promise.resolve(sound.stop()).catch(() => {});
			stopped++;
		} catch {
			continue;
		}
	}
	return stopped;
}
function startReadyCheckSound(lcu, api = () => riotAudio) {
	let wasInProgress = false;
	let timer = null;
	const halt = () => {
		if (timer) clearInterval(timer);
		timer = null;
	};
	const stop = j(() => {
		if (lcu.readyCheck.value.data?.state === "InProgress") {
			wasInProgress = true;
			halt();
			return;
		}
		if (!wasInProgress) return;
		wasInProgress = false;
		halt();
		stopAcceptLoop(api());
		let left = Math.ceil(WATCH_MS / 200);
		timer = setInterval(() => {
			stopAcceptLoop(api());
			if (--left <= 0) halt();
		}, 200);
	});
	return () => {
		stop();
		halt();
	};
}
var ACCEPT_LOOP, CHANNEL, WATCH_MS, STEP_MS, READY_CHECK_SOUND, PROBES, MUTED, riotAudio, urlOf, quiet;
function init_readyCheckSound() {
	return (init_readyCheckSound = __esmMin((() => {
		init_signals_module();
		init_layer();
		ACCEPT_LOOP = "sfx-readycheck-ringmagic-accepted-loop";
		CHANNEL = "sfx-ui";
		WATCH_MS = 1e4;
		STEP_MS = 200;
		READY_CHECK_SOUND = /\/sfx-readycheck-[^/]*$/i;
		PROBES = ["sfx-ui", "music"];
		MUTED = "__efReadyCheckMuted";
		riotAudio = null;
		urlOf = (sound) => {
			const url = typeof sound.get === "function" ? sound.get("url") : sound.url;
			return typeof url === "string" ? url : "";
		};
		quiet = (fn) => {
			try {
				Promise.resolve(fn()).catch(() => {});
			} catch {
				return;
			}
		};
	})))();
}

async function start() {
	if (document.getElementById("rlc-root")) return;
	syncLayer();
	const style = document.createElement("style");
	style.dataset.rlc = "";
	style.textContent = styles_default;
	document.head.append(style);
	setAssetBase(base);
	const skin = mountSkin();
	loadLibrary();
	const root = document.createElement("div");
	root.id = "rlc-root";
	root.dataset.visible = "false";
	document.body.append(root);
	watchScrollEdges(root);
	watchLayout(root);
	watchRiotNotices();
	let observer;
	try {
		const focused = y(document.hasFocus());
		window.addEventListener("focus", () => void (focused.value = true));
		window.addEventListener("blur", () => void (focused.value = false));
		probeLite(focused);
		const dom = y(0);
		let riotRoot = document.getElementById(RIOT_ROOT_ID);
		const guard = () => {
			let changed = false;
			for (const el of document.querySelectorAll("#rlc-root")) if (el !== root) el.remove();
			if (!root.isConnected) {
				document.body.append(root);
				changed = true;
			}
			const current = document.getElementById(RIOT_ROOT_ID);
			if (current !== riotRoot) {
				riotRoot = current;
				changed = true;
			}
			if (changed) dom.value++;
		};
		observer = new MutationObserver(guard);
		observer.observe(document.body, { childList: true });
		guard();
		const lcu = createLcu();
		loadEndpoints();
		startServices(lcu);
		startAutoAccept(lcu);
		startReadyCheckSound(lcu);
		startAppearOffline(lcu);
		startSpotify(lcu);
		j(() => {
			const client = lcu.regionLocale.value.data?.locale;
			const locale = effectiveLocale(prefs.value.locale, typeof client === "string" ? client : void 0);
			if (locale) setLocale(locale);
		});
		const themes = await createThemeEngine(base);
		registerCommands(themes);
		watchPhase(lcu);
		watchSpectateEntry(lcu);
		const onError = () => {
			enabled.value = false;
			window.Toast?.error(t("screenFailed"));
		};
		K(k(Boundary, {
			onError,
			children: k(App, {
				root,
				lcu,
				themes,
				base,
				focused,
				dom
			})
		}), root);
		startFullscreen();
	} catch (e) {
		observer?.disconnect();
		root.remove();
		style.remove();
		skin.remove();
		throw e;
	}
}
var base;
function init_start() {
	return (init_start = __esmMin((() => {
		init_signals_module();
		init_preact();
		init_i18n();
		init_lcu();
		init_engine();
		init_styles();
		init_App();
		init_Boundary();
		init_capabilities();
		init_commands();
		init_layer();
		init_perf();
		init_prefs();
		init_reload();
		init_spectate();
		init_fullscreen();
		init_extensions();
		init_appearOffline();
		init_autoAccept();
		init_spotify();
		init_scrollEdges();
		init_uiScale();
		init_riotNotices();
		init_readyCheckSound();
		init_assets();
		init_skin();
		init_radioLibrary();
		init_base();
		base = appBase;
	})))();
}

function holdRiotMusic(api, active) {
	const channel = api?.getChannel(RIOT_MUSIC);
	if (!isChannel(channel) || channel.__efMusicHeld) return null;
	const set = channel.set;
	let wanted = channel.get("volume");
	channel.set = function(key, value) {
		if (key !== "volume") return set.call(this, key, value);
		wanted = value;
		return set.call(this, key, active() ? 0 : value);
	};
	channel.__efMusicHeld = true;
	return () => {
		try {
			set.call(channel, "volume", active() ? 0 : typeof wanted === "number" ? wanted : 1);
		} catch {
			return;
		}
	};
}
function silenceRiotMusic(api) {
	const sync = holdRiotMusic(api && typeof api.getChannel === "function" ? api : null, () => enabled.peek());
	if (!sync) return () => {};
	return j(() => {
		enabled.value;
		sync();
	});
}
var RIOT_MUSIC, isChannel;
function init_riotMusic() {
	return (init_riotMusic = __esmMin((() => {
		init_signals_module();
		init_layer();
		RIOT_MUSIC = "music";
		isChannel = (c) => !!c && typeof c.get === "function" && typeof c.set === "function";
	})))();
}

function riotSfxRoute(src) {
	if (typeof src !== "string") return null;
	return SILENCED_SOUNDS.some((r) => r.test(src)) ? asset(SILENCE) : null;
}
function routeRiotSfx(api, active = () => enabled.peek()) {
	const riot = api && typeof api.getChannel === "function" ? api : null;
	let routed = 0;
	for (const name of SFX_CHANNELS) {
		const channel = riot?.getChannel(name);
		if (!isSfxChannel(channel) || channel.__efSfxRouted) continue;
		const create = channel.createSound;
		channel.createSound = function(src, options) {
			const to = active() ? riotSfxRoute(src) : null;
			return create.call(this, to ?? src, options);
		};
		channel.__efSfxRouted = true;
		routed++;
	}
	return routed;
}
var SFX_CHANNELS, SILENCE, SILENCED_SOUNDS, isSfxChannel;
function init_riotSfx() {
	return (init_riotSfx = __esmMin((() => {
		init_assets();
		init_layer();
		SFX_CHANNELS = ["sfx-ui", "sfx-notifications"];
		SILENCE = "audio/silence.wav";
		SILENCED_SOUNDS = [
			/sfx-gameselect-trans-to-lobby\.ogg$/,
			/sfx-lobby-banner-intro-flare\.ogg$/,
			/sfx-parties-member-banner-invited\.ogg$/
		];
		isSfxChannel = (c) => !!c && typeof c.createSound === "function";
	})))();
}

function setUikitApi(api) {
	const get = api?.getWindowManager;
	if (typeof get !== "function") return;
	try {
		manager = get.call(api) ?? null;
	} catch {
		manager = null;
	}
}
async function windowSizes() {
	try {
		const list = await manager?.getValidWindowSizes?.();
		const valid = Array.isArray(list) ? list.filter(isSize) : [];
		if (valid.length) return valid.map(({ width, height, scale }) => ({
			width,
			height,
			scale
		})).sort((a, b) => a.scale - b.scale);
	} catch {
		return FALLBACK_SIZES;
	}
	return FALLBACK_SIZES;
}
var FALLBACK_SIZES, manager, isSize;
function init_riotWindow() {
	return (init_riotWindow = __esmMin((() => {
		FALLBACK_SIZES = [
			{
				width: 1024,
				height: 576,
				scale: .8
			},
			{
				width: 1280,
				height: 720,
				scale: 1
			},
			{
				width: 1600,
				height: 900,
				scale: 1.25
			}
		];
		manager = null;
		isSize = (s) => !!s && [
			s.width,
			s.height,
			s.scale
		].every((n) => typeof n === "number" && Number.isFinite(n) && n > 0);
	})))();
}

export { APEX_TIERS as $, init_Rewards as A, Safe as B, readPotato as C, writeSetting as Ct, readyCheckPreview as D, init_ReadyCheck as E, openProfile as F, homeIframe as G, errorReport as H, openStoreChampion as I, musicMuted as J, homeMusicVolume as K, opsRequest as L, init_lazy as M, lazyView as N, ChoicePicker as O, init_nav as P, sfxVolume as Q, Confirm as R, liteAuto as S, readSetting as St, READY_STYLES as T, init_report as U, init_Boundary as V, lastError as W, playChatSound as X, muteMusic as Y, saveClientAudio as Z, init_boot as _, previewCelebration as _t, routeRiotSfx as a, init_rankNotices as at, init_perf as b, setPrefs as bt, init_start as c, rankToasts as ct, setRiotAudio as d, init_layer as dt, RANK_TIERS as et, init_hotkey as f, shown as ft, hideBoot as g, init_celebrations as gt, init_App as h, closeCelebration as ht, init_riotSfx as i, closeToast as it, selectChoice as j, choiceOf as k, start as l, routeRankNotices as lt, RIOT_ROOT_ID as m, celebrations as mt, setUikitApi as n, TOAST_MS as nt, init_riotMusic as o, previewRankNotice as ot, registerHotkey as p, syncLayer as pt, init_sound as q, windowSizes as r, closeCeremony as rt, silenceRiotMusic as s, rankCeremonies as st, init_riotWindow as t, TOAST_HOLD_MS as tt, init_readyCheckSound as u, enabled as ut, showBoot as v, init_prefs as vt, writePotato as w, isLite as x, init_storage as xt, init_RightColumn as y, prefs as yt, init_Confirm as z };