import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { a as g, c as y, o as init_signals_core_module, r as init_signals_module } from "./vendor.js";
import { i as getJson, o as init_data } from "./screens-profile.js";
import { n as init_gamedata, t as createGameData } from "./data.js";

async function request(method, path, body, fetcher = (u, i) => fetch(u, i)) {
	const init = body === void 0 ? { method } : {
		method,
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body)
	};
	let response;
	try {
		response = await fetcher(path, init);
	} catch (error) {
		window.Toast?.error(t("lcuOffline"));
		throw new LcuError(String(error));
	}
	const text = await response.text().catch(() => "");
	if (!response.ok) {
		const message = lcuMessage(text) ?? `${t("lcuError")} (${response.status})`;
		window.Toast?.error(message);
		throw new LcuError(message);
	}
	return text ? JSON.parse(text) : null;
}
function lcuMessage(text) {
	try {
		const parsed = JSON.parse(text);
		return typeof parsed?.message === "string" && parsed.message ? parsed.message : null;
	} catch {
		return null;
	}
}
var LcuError;
function init_request() {
	return (init_request = __esmMin((() => {
		init_i18n();
		LcuError = class extends Error {};
	})))();
}

function opggRegion(region) {
	const r = region.toLowerCase();
	return {
		la1: "lan",
		la2: "las",
		oc1: "oce",
		eun1: "eune",
		sg2: "sea",
		ph2: "sea",
		th2: "sea",
		tw2: "tw",
		vn2: "vn"
	}[r] ?? r.replace(/\d+$/, "");
}
async function lookup(puuid) {
	const [who, where] = await Promise.all([getJson(`/lol-summoner/v2/summoners/puuid/${encodeURIComponent(puuid)}`), getJson("/riotclient/region-locale")]);
	if (!who?.gameName || !who.tagLine || !where?.region) return null;
	const region = opggRegion(where.region);
	const found = await getJson(`${API}/v3/${region}/summoners?riot_id=${encodeURIComponent(`${who.gameName}#${who.tagLine}`)}`);
	const same = (a, b) => (a ?? "").toLowerCase() === b.toLowerCase();
	const hit = found?.data?.find((d) => same(d.game_name, who.gameName) && same(d.tagline, who.tagLine));
	if (!hit?.summoner_id) return null;
	const summary = await getJson(`${API}/${region}/summoners/${encodeURIComponent(hit.summoner_id)}/summary`);
	const out = {};
	for (const [q, type] of Object.entries(OPGG_QUEUE)) {
		const l = summary?.data?.summoner?.league_stats?.find((x) => x.game_type === type);
		if (typeof l?.win === "number" && typeof l.lose === "number") out[q] = {
			wins: l.win,
			losses: l.lose
		};
	}
	return out;
}
async function withLosses(puuid, map) {
	if (!map) return null;
	if (!Object.entries(map).some(([q, e]) => hidesLosses(q, e))) return map;
	let p = cache.get(puuid);
	if (!p) cache.set(puuid, p = lookup(puuid).catch(() => null));
	const opgg = await p;
	if (!opgg) return map;
	const out = { ...map };
	for (const [q, e] of Object.entries(map)) if (hidesLosses(q, e) && opgg[q]) out[q] = {
		...e,
		...opgg[q]
	};
	return out;
}
var OPGG_QUEUE, API, hidesLosses, cache;
function init_opgg() {
	return (init_opgg = __esmMin((() => {
		init_data();
		OPGG_QUEUE = {
			RANKED_SOLO_5x5: "SOLORANKED",
			RANKED_FLEX_SR: "FLEXRANKED"
		};
		API = "https://lol-api-summoner.op.gg/api";
		hidesLosses = (q, e) => q in OPGG_QUEUE && !!e?.tier && (e.wins ?? 0) > 0 && !e.losses;
		cache = new Map();
	})))();
}

function endpointName(method, path) {
	const pascal = (s) => s.split(/[-_]/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join("");
	const parts = path.split("?")[0].split("/").filter(Boolean).map((seg) => /^\{.+\}$/.test(seg) ? `By${pascal(seg.slice(1, -1))}` : pascal(seg));
	return pascal(method.toLowerCase()) + parts.join("");
}
function loadEndpoints(fetcher = (u, i) => fetch(u, i)) {
	loading ??= fetcher("/help", { headers: { Accept: "application/json" } }).then((r) => r.ok ? r.json() : null).then((j) => {
		const fns = j?.functions;
		const names = Array.isArray(fns) ? fns.map((f) => f.name) : fns ? Object.keys(fns) : [];
		if (names.length) endpoints.value = new Set(names);
		else loading = null;
	}).catch(() => {
		loading = null;
	});
	return loading;
}
var endpoints, supports, loading;
function init_capabilities() {
	return (init_capabilities = __esmMin((() => {
		init_signals_module();
		endpoints = y(null);
		supports = (method, path) => endpoints.value?.has(endpointName(method, path)) ?? true;
		loading = null;
	})))();
}

function connect(url, WS = WebSocket, wait = (fn, ms) => setTimeout(fn, ms)) {
	const listeners = new Map();
	const reconnectListeners = new Set();
	const prefixListeners = new Set();
	let ws = null;
	let attempt = 0;
	let everOpened = false;
	let closed = false;
	const open = () => {
		if (closed) return;
		const socket = new WS(url, "wamp");
		ws = socket;
		socket.onopen = () => {
			socket.send(JSON.stringify([5, "OnJsonApiEvent"]));
			const hadFailures = attempt > 0;
			attempt = 0;
			if (everOpened || hadFailures) reconnectListeners.forEach((fn) => fn());
			everOpened = true;
		};
		socket.onmessage = (message) => {
			let parsed;
			try {
				parsed = JSON.parse(String(message.data));
			} catch {
				return;
			}
			if (!Array.isArray(parsed) || parsed[0] !== 8) return;
			const payload = parsed[2];
			if (!payload || typeof payload.uri !== "string") return;
			const uri = payload.uri;
			listeners.get(uri)?.forEach((fn) => {
				try {
					fn(String(payload.eventType), payload.data);
				} catch (error) {
					console.error("[rlc] LCU listener failed", error);
				}
			});
			for (const p of prefixListeners) {
				if (!uri.startsWith(p.prefix)) continue;
				try {
					p.fn(uri, String(payload.eventType), payload.data);
				} catch (error) {
					console.error("[rlc] LCU listener failed", error);
				}
			}
		};
		socket.onclose = () => {
			if (closed) return;
			wait(open, backoff(attempt++));
		};
	};
	open();
	return {
		subscribe(uri, fn) {
			const set = listeners.get(uri) ?? new Set();
			listeners.set(uri, set);
			set.add(fn);
			return () => void set.delete(fn);
		},
		subscribePrefix(prefix, fn) {
			const entry = {
				prefix,
				fn
			};
			prefixListeners.add(entry);
			return () => void prefixListeners.delete(entry);
		},
		onReconnect(fn) {
			reconnectListeners.add(fn);
			return () => void reconnectListeners.delete(fn);
		},
		close() {
			closed = true;
			ws?.close();
		}
	};
}
var backoff;
function init_socket() {
	return (init_socket = __esmMin((() => {
		backoff = (attempt) => Math.min(3e4, 1e3 * 2 ** attempt);
	})))();
}

function createStore(uri, socket, get = (u) => fetch(u), wait = (fn, ms) => setTimeout(fn, ms)) {
	const state = y({
		status: "loading",
		data: null
	});
	let updateCounter = 0;
	let failures = 0;
	const refresh = async () => {
		const counter = ++updateCounter;
		let outcome;
		try {
			const response = await get(uri);
			if (response.status === 404) outcome = {
				status: "ready",
				data: null
			};
			else if (!response.ok) outcome = {
				status: "unavailable",
				data: null
			};
			else {
				const text = await response.text();
				outcome = {
					status: "ready",
					data: text ? JSON.parse(text) : null
				};
			}
		} catch {
			outcome = {
				status: "unavailable",
				data: null
			};
		}
		if (counter !== updateCounter) return;
		state.value = outcome;
		if (outcome.status === "unavailable") {
			const ms = RETRY_MS[Math.min(failures++, RETRY_MS.length - 1)];
			wait(() => counter === updateCounter && void refresh(), ms);
		} else failures = 0;
	};
	socket.subscribe(uri, (eventType, data) => {
		++updateCounter;
		state.value = {
			status: "ready",
			data: eventType === "Delete" ? null : data
		};
	});
	socket.onReconnect(() => void refresh());
	refresh();
	return Object.assign(state, { refresh });
}
function createListStore(uri, socket, get) {
	const store = createStore(uri, socket, get);
	socket.subscribePrefix(`${uri}/`, (itemUri, eventType, data) => {
		const id = decodeURIComponent(itemUri.slice(uri.length + 1));
		if (!id || id.includes("/")) return;
		const list = store.peek().data;
		if (!list) return;
		const rest = list.filter((x) => x.id !== id);
		if (eventType === "Delete") {
			if (rest.length !== list.length) store.value = {
				status: "ready",
				data: rest
			};
		} else if (data && typeof data === "object" && data.id === id) {
			const i = list.findIndex((x) => x.id === id);
			const next = [...list];
			if (i >= 0) next[i] = data;
			else next.push(data);
			store.value = {
				status: "ready",
				data: next
			};
		}
	});
	return store;
}
var RETRY_MS;
function init_store() {
	return (init_store = __esmMin((() => {
		init_signals_module();
		RETRY_MS = [
			1e3,
			2e3,
			4e3,
			8e3,
			15e3,
			3e4
		];
	})))();
}

function cachedByPuuid(url, pick, fetcher) {
	const cache = new Map();
	return (puuid) => {
		let entry = cache.get(puuid);
		if (!entry) {
			entry = fetcher(url(encodeURIComponent(puuid))).then((r) => r.ok ? r.json() : null).then((body) => body ? pick(body) : null).catch(() => null);
			cache.set(puuid, entry);
		}
		return entry;
	};
}
function refreshOnPrefix(store, socket, prefix, skip) {
	let timer = null;
	socket.subscribePrefix(prefix, (uri) => {
		if (uri === skip || timer) return;
		timer = setTimeout(() => {
			timer = null;
			store.refresh();
		}, 300);
	});
	return store;
}
function firstWithData(stores) {
	return g(() => stores.find((s) => s.value.data != null)?.value ?? stores[0].value);
}
function createLcu(doc = document) {
	const link = doc.querySelector("link[rel=\"riot:plugins:websocket\"]");
	if (!link) throw new Error("LCU WebSocket link not found");
	const socket = connect(link.href);
	const games = createStore("/lol-lobby/v1/custom-games", socket);
	return {
		gameflowPhase: createStore("/lol-gameflow/v1/gameflow-phase", socket),
		currentSummoner: createStore("/lol-summoner/v1/current-summoner", socket),
		build: createStore("/system/v1/builds", socket),
		regionLocale: createStore("/riotclient/region-locale", socket),
		lobby: createStore("/lol-lobby/v2/lobby", socket),
		search: createStore("/lol-matchmaking/v1/search", socket),
		readyCheck: createStore("/lol-matchmaking/v1/ready-check", socket),
		invitations: createStore("/lol-lobby/v2/received-invitations", socket),
		queues: createStore("/lol-game-queues/v1/queues", socket),
		friends: createListStore("/lol-chat/v1/friends", socket),
		friendGroups: refreshOnPrefix(createStore("/lol-chat/v1/friend-groups", socket), socket, "/lol-chat/v1/friend-groups/"),
		customGames: {
			state: games,
			refresh: async () => {
				await request("POST", "/lol-lobby/v1/custom-games/refresh").catch(() => {});
				await games.refresh();
			}
		},
		profile: createProfiles(),
		name: createNames(),
		game: createGameData(),
		champSelect: createStore("/lol-champ-select/v1/session", socket),
		skins: createStore("/lol-champ-select/v1/skin-carousel-skins", socket),
		pickable: createStore("/lol-champ-select/v1/pickable-champion-ids", socket),
		bannable: createStore("/lol-champ-select/v1/bannable-champion-ids", socket),
		subset: createStore("/lol-lobby-team-builder/champ-select/v1/subset-champion-list", socket),
		crowdFavorites: firstWithData([createStore("/lol-lobby-team-builder/champ-select/v1/crowd-favorte-champion-list", socket), createStore("/lol-lobby-team-builder/champ-select/v1/crowd-favorite-champion-list", socket)]),
		perkPages: createStore("/lol-perks/v1/pages", socket),
		currentPerkPage: createStore("/lol-perks/v1/currentpage", socket),
		gameflowSession: createStore("/lol-gameflow/v1/session", socket),
		spectating: createStore("/lol-gameflow/v1/spectate", socket),
		honorBallot: createStore("/lol-honor-v2/v1/ballot", socket),
		honorRecognition: createStore("/lol-honor-v2/v1/recognition", socket),
		endOfGame: createStore("/lol-end-of-game/v1/eog-stats-block", socket),
		eogParty: createStore("/lol-lobby/v2/party/eog-status", socket),
		lanes: createStore("/lol-perks/v1/recommended-champion-positions", socket),
		gridChampions: createStore("/lol-champ-select/v1/all-grid-champions", socket),
		chatMe: createStore("/lol-chat/v1/me", socket),
		wallet: refreshOnPrefix(createStore("/lol-inventory/v1/wallet?currencyTypes=" + encodeURIComponent("[\"RP\",\"lol_blue_essence\"]"), socket), socket, "/lol-inventory/"),
		orangeEssence: createStore("/lol-loot/v1/player-loot/CURRENCY_cosmetic", socket),
		friendRequests: friendRequestsStore(socket),
		audioSettings: createStore("/lol-settings/v1/local/lol-audio", socket),
		conversations: createListStore("/lol-chat/v1/conversations", socket),
		loot: lootStore(socket),
		events: { onPrefix: (prefix, fn) => socket.subscribePrefix(prefix, fn) }
	};
}
var createProfiles, createNames, REFRESH_BATCH_MS, friendRequestsStore, lootStore;
function init_lcu() {
	return (init_lcu = __esmMin((() => {
		init_signals_module();
		init_gamedata();
		init_request();
		init_socket();
		init_store();
		createProfiles = (fetcher = (u) => fetch(u)) => cachedByPuuid((p) => `/lol-summoner/v1/summoner-profile?puuid=${p}`, (b) => b, fetcher);
		createNames = (fetcher = (u) => fetch(u)) => cachedByPuuid((p) => `/lol-summoner/v1/summoners-by-puuid-cached/${p}`, (b) => {
			const n = b.gameName;
			return typeof n === "string" && n ? n : null;
		}, fetcher);
		REFRESH_BATCH_MS = 300;
		friendRequestsStore = (socket) => refreshOnPrefix(createStore("/lol-chat/v2/friend-requests", socket), socket, "/lol-chat/v1/friend-requests");
		lootStore = (socket) => refreshOnPrefix(createStore("/lol-loot/v1/player-loot", socket), socket, "/lol-loot/", "/lol-loot/v1/player-loot");
	})))();
}

export { supports as a, withLosses as c, request as d, loadEndpoints as i, LcuError as l, init_lcu as n, hidesLosses as o, init_capabilities as r, init_opgg as s, createLcu as t, init_request as u };