import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { S as init_preact, c as y, h as init_hooks, l as A, m as d, n as u, o as init_signals_core_module, r as init_signals_module, s as j, t as init_jsxRuntime, w as x } from "./vendor.js";
import { d as request, u as init_request } from "./lcu.js";
import { Ct as writeSetting, St as readSetting, bt as setPrefs, vt as init_prefs, xt as init_storage, yt as prefs } from "./shell.js";
import { l as init_controls, o as Switch, r as Row } from "./screens-settings.js";

async function protectedAudio(nav = navigator) {
	try {
		if (typeof nav.requestMediaKeySystemAccess !== "function") return false;
		await nav.requestMediaKeySystemAccess("com.widevine.alpha", [{
			initDataTypes: ["cenc"],
			audioCapabilities: [{ contentType: "audio/mp4; codecs=\"mp4a.40.2\"" }]
		}]);
		return true;
	} catch {
		return false;
	}
}
async function challengeOf(verifier) {
	return b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier))));
}
function redirectFor(registered, origin = location.origin) {
	try {
		const u = new URL(registered);
		const page = new URL(origin);
		if ((u.hostname === "127.0.0.1" || u.hostname === "[::1]") && !u.port && u.protocol === page.protocol) u.port = page.port;
		return u.href;
	} catch {
		return registered;
	}
}
function readCallback(href, state) {
	let u;
	try {
		u = new URL(href.trim());
	} catch {
		return null;
	}
	const q = u.searchParams;
	if (q.get("state") !== state) return null;
	const error = q.get("error");
	if (error) return { error };
	const code = q.get("code");
	return code ? { code } : null;
}
async function tokenRequest(body) {
	const r = await fetch(`${ACCOUNTS}/api/token`, {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body: new URLSearchParams({
			client_id: spotifyConfig.peek().clientId ?? "",
			...body
		})
	});
	const json = await r.json().catch(() => ({}));
	if (!r.ok || !json.access_token) {
		if (json.error === "invalid_grant" || json.error === "invalid_client") disconnectSpotify();
		spotifyError.value = json.error ?? `HTTP ${r.status}`;
		return false;
	}
	access = {
		token: json.access_token,
		until: Date.now() + (json.expires_in ?? 3600) * 1e3 - 6e4
	};
	if (json.refresh_token) save({ refresh: json.refresh_token });
	spotifyError.value = null;
	return true;
}
async function accessToken(force = false) {
	if (!force && access && access.until > Date.now()) return access.token;
	const refresh = spotifyConfig.peek().refresh;
	if (!refresh) return null;
	return await tokenRequest({
		grant_type: "refresh_token",
		refresh_token: refresh
	}) ? access.token : null;
}
async function api(method, path, now = Date.now, body) {
	if (now() < backoffUntil) return null;
	for (let attempt = 0; attempt < 2; attempt++) {
		const token = await accessToken(attempt > 0);
		if (!token) return null;
		const auth = { Authorization: `Bearer ${token}` };
		const r = await fetch(`${API$1}${path}`, body === void 0 ? {
			method,
			headers: auth
		} : {
			method,
			headers: {
				...auth,
				"Content-Type": "application/json"
			},
			body: JSON.stringify(body)
		});
		if (r.status === 401) continue;
		if (r.status === 429) {
			backoffUntil = now() + (Number(r.headers.get("Retry-After")) || 5) * 1e3;
			return null;
		}
		return r;
	}
	return null;
}
async function authorizeUrl() {
	const { clientId, redirect } = spotifyConfig.peek();
	if (!clientId) return null;
	const verifier = randomString();
	pending = {
		verifier,
		state: randomString(16),
		redirect: redirectFor(redirect || "http://127.0.0.1:8000/rlc-spotify")
	};
	const q = new URLSearchParams({
		client_id: clientId,
		response_type: "code",
		redirect_uri: pending.redirect,
		code_challenge_method: "S256",
		code_challenge: await challengeOf(verifier),
		scope: SCOPES,
		state: pending.state
	});
	return `${ACCOUNTS}/authorize?${q}`;
}
async function finishSpotifyLogin(href) {
	if (!pending) return false;
	const got = readCallback(href, pending.state);
	if (!got) return false;
	if ("error" in got) {
		spotifyError.value = got.error;
		return false;
	}
	const { verifier, redirect } = pending;
	pending = null;
	const ok = await tokenRequest({
		grant_type: "authorization_code",
		code: got.code,
		redirect_uri: redirect,
		code_verifier: verifier
	});
	if (ok) kick();
	return ok;
}
async function connectSpotifyInBrowser() {
	const url = await authorizeUrl();
	if (url) request("POST", "/riotclient/open-url-in-browser", url).catch(() => {});
}
function disconnectSpotify() {
	access = null;
	save({ refresh: void 0 });
	spotifyTrack.value = null;
}
function trackOf(j, at = Date.now()) {
	const item = j.item;
	if (!item?.name) return null;
	const images = item.album?.images ?? item.images ?? item.show?.images ?? [];
	const art = images.filter((i) => (i.width ?? 300) >= 64).pop()?.url ?? images[0]?.url ?? null;
	return {
		name: item.name,
		artists: (item.artists ?? []).map((a) => a.name).filter(Boolean).join(", ") || item.show?.name || "",
		album: item.album?.name ?? item.show?.name ?? "",
		art,
		playing: !!j.is_playing,
		progressMs: j.progress_ms ?? 0,
		durationMs: item.duration_ms ?? 0,
		volume: j.device?.supports_volume === false ? null : j.device?.volume_percent ?? null,
		at,
		...typeof j.shuffle_state === "boolean" ? { shuffle: j.shuffle_state } : {},
		...j.device?.name ? { device: j.device.name } : {}
	};
}
async function poll() {
	timer$1 = null;
	if (!running) return;
	try {
		const r = await api("GET", "/me/player?additional_types=episode");
		if (r?.status === 204) spotifyTrack.value = null;
		else if (r?.ok) spotifyTrack.value = trackOf(await r.json());
	} catch {}
	if (!running) return;
	if (!spotifyConfig.peek().refresh) spotifyTrack.value = null;
	timer$1 = setTimeout(poll, Math.max(slow() ? SLOW_MS : FAST_MS, backoffUntil - Date.now()));
}
function kick(delay = 0) {
	if (!running) return;
	if (timer$1) clearTimeout(timer$1);
	timer$1 = setTimeout(poll, delay);
}
async function spotifyControl(action, value) {
	const path = action === "shuffle" ? `/me/player/shuffle?state=${value ? "true" : "false"}` : action === "volume" ? `/me/player/volume?volume_percent=${Math.round(value ?? 0)}` : action === "seek" ? `/me/player/seek?position_ms=${Math.round(value ?? 0)}` : `/me/player/${action}`;
	const t = spotifyTrack.peek();
	if (t && (action === "play" || action === "pause")) spotifyTrack.value = {
		...t,
		playing: action === "play",
		progressMs: t.progressMs + (t.playing ? Date.now() - t.at : 0),
		at: Date.now()
	};
	if (t && action === "seek") spotifyTrack.value = {
		...t,
		progressMs: value ?? 0,
		at: Date.now()
	};
	if (t && action === "volume") spotifyTrack.value = {
		...t,
		volume: value ?? 0
	};
	if (t && action === "shuffle") spotifyTrack.value = {
		...t,
		shuffle: !!value
	};
	const r = await api(action === "next" || action === "previous" ? "POST" : "PUT", path).catch(() => null);
	if (r?.status === 403) spotifyCanControl.value = false;
	else if (r?.ok) spotifyCanControl.value = true;
	kick(400);
}
function picksOf(kind, page) {
	const out = [];
	for (const it of page?.items ?? []) {
		if (!it?.name || !it.uri) continue;
		const total = it.items?.total ?? it.tracks?.total;
		const sub = kind === "playlist" ? [it.owner?.display_name, typeof total === "number" ? `${total} tracks` : ""].filter(Boolean).join(" · ") : names(it.artists);
		out.push({
			kind,
			name: it.name,
			sub,
			uri: it.uri,
			art: thumb(kind === "track" ? it.album?.images : it.images)
		});
	}
	return out;
}
async function read(path) {
	const r = await api("GET", path).catch(() => null);
	return r?.ok ? await r.json().catch(() => null) : null;
}
async function spotifyPlaylists() {
	const page = await read(`/me/playlists?limit=${50}`);
	return page ? picksOf("playlist", page) : null;
}
async function spotifySearch(query) {
	const found = await read(`/search?q=${encodeURIComponent(query.trim().slice(0, 250))}&type=track,playlist,album&limit=${5}`);
	return found ? [
		...picksOf("track", found.tracks),
		...picksOf("playlist", found.playlists),
		...picksOf("album", found.albums)
	] : null;
}
async function spotifyDevices() {
	return ((await read("/me/player/devices"))?.devices ?? []).filter((d) => d.id && !d.is_restricted).map((d) => ({
		id: d.id,
		name: d.name || "Device",
		type: d.type ?? "",
		active: !!d.is_active
	}));
}
async function spotifyPlay(uri, deviceId) {
	const body = !uri ? void 0 : /^spotify:(track|episode):/.test(uri) ? { uris: [uri] } : { context_uri: uri };
	const send = (id) => api("PUT", `/me/player/play${id ? `?device_id=${encodeURIComponent(id)}` : ""}`, Date.now, body).catch(() => null);
	let r = await send(deviceId);
	if (r?.status === 404 && !deviceId) {
		const devices = await spotifyDevices();
		const target = devices.find((d) => d.active) ?? devices[0];
		if (!target) return "no-device";
		r = await send(target.id);
	}
	if (r?.ok) {
		spotifyCanControl.value = true;
		kick(700);
		return "ok";
	}
	if (r?.status === 404) return "no-device";
	if (r?.status === 403) {
		if ((await r.json().catch(() => null))?.error?.reason === "PREMIUM_REQUIRED") {
			spotifyCanControl.value = false;
			return "premium";
		}
	}
	return "failed";
}
async function spotifyTransfer(deviceId) {
	const r = await api("PUT", "/me/player", Date.now, {
		device_ids: [deviceId],
		play: true
	}).catch(() => null);
	kick(700);
	return !!r?.ok;
}
function syncStatus(lcu, want) {
	const current = lcu.chatMe.peek().data?.statusMessage ?? "";
	const prev = spotifyConfig.peek().prevStatus;
	if (want === null) {
		if (prev === void 0) return;
		save({ prevStatus: void 0 });
		sent = null;
		if (current !== prev) request("PUT", "/lol-chat/v1/me", { statusMessage: prev }).catch(() => {});
		return;
	}
	if (!lcu.chatMe.peek().data) return;
	if (prev === void 0) save({ prevStatus: current });
	if (current === want || sent === want) return;
	sent = want;
	request("PUT", "/lol-chat/v1/me", { statusMessage: want }).catch(() => {});
}
function startSpotify(lcu) {
	loadSpotify();
	slow = () => document.hidden || lcu.gameflowPhase.peek().data === "InProgress";
	const onVisible = () => !document.hidden && kick();
	document.addEventListener("visibilitychange", onVisible);
	const stopPoll = j(() => {
		const on = prefs.value.spotify && !!spotifyConfig.value.refresh;
		if (on === running) return;
		running = on;
		if (on) kick();
		else {
			if (timer$1) clearTimeout(timer$1);
			timer$1 = null;
			spotifyTrack.value = null;
		}
	});
	const stopStatus = j(() => {
		const t = spotifyTrack.value;
		const on = prefs.value.spotify && prefs.value.spotifyStatus;
		lcu.chatMe.value;
		syncStatus(lcu, on && t?.playing ? statusText(t) : null);
	});
	return () => {
		document.removeEventListener("visibilitychange", onVisible);
		stopPoll();
		stopStatus();
		running = false;
		if (timer$1) clearTimeout(timer$1);
		timer$1 = null;
	};
}
var KEY$1, ACCOUNTS, API$1, SCOPES, SEARCH_LIMIT, PLAYLIST_LIMIT, DEFAULT_REDIRECT, FAST_MS, SLOW_MS, spotifyConfig, spotifyTrack, spotifyCanControl, spotifyError, spotifyOnAir, save, loadSpotify, setSpotifyClient, b64url, randomString, access, pending, backoffUntil, timer$1, running, slow, thumb, names, statusText, sent;
function init_spotify() {
	return (init_spotify = __esmMin((() => {
		init_signals_module();
		init_request();
		init_prefs();
		KEY$1 = "rlc.spotify";
		ACCOUNTS = "https://accounts.spotify.com";
		API$1 = "https://api.spotify.com/v1";
		SCOPES = "user-read-playback-state user-modify-playback-state user-read-currently-playing playlist-read-private";
		SEARCH_LIMIT = 5;
		PLAYLIST_LIMIT = 50;
		DEFAULT_REDIRECT = "http://127.0.0.1:8000/rlc-spotify";
		FAST_MS = 5e3;
		SLOW_MS = 3e4;
		spotifyConfig = y({});
		spotifyTrack = y(null);
		spotifyCanControl = y(true);
		spotifyError = y(null);
		spotifyOnAir = () => prefs.value.spotify && spotifyTrack.value?.playing === true;
		save = (patch) => {
			spotifyConfig.value = {
				...spotifyConfig.value,
				...patch
			};
			writeSetting(KEY$1, spotifyConfig.value);
		};
		loadSpotify = () => spotifyConfig.value = readSetting(KEY$1, {}) ?? {};
		setSpotifyClient = (clientId, redirect) => save({
			clientId: clientId.trim(),
			redirect: redirect?.trim() || void 0
		});
		b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
		randomString = (n = 48) => b64url(crypto.getRandomValues(new Uint8Array(n)));
		access = null;
		pending = null;
		backoffUntil = 0;
		timer$1 = null;
		running = false;
		slow = () => false;
		thumb = (images) => {
			const all = images ?? [];
			return all.filter((i) => (i.width ?? 300) >= 64).pop()?.url ?? all[0]?.url ?? null;
		};
		names = (list) => (list ?? []).map((a) => a.name).filter(Boolean).join(", ");
		statusText = (t) => `♪ ${t.name}${t.artists ? ` — ${t.artists}` : ""}`.slice(0, 120);
		sent = null;
	})))();
}

async function findPort() {
	const ask = async (port) => {
		const r = await fetch(`http://127.0.0.1:${port}/bridge-port`, { signal: AbortSignal.timeout(400) });
		const n = r.ok ? parseInt((await r.text()).trim(), 10) : NaN;
		if (!(n > 0)) throw new Error("no port");
		return n;
	};
	const first = cachedPort();
	try {
		return await ask(first);
	} catch {}
	const rest = [];
	for (let p = FIRST_PORT; p <= LAST_PORT; p++) if (p !== first) rest.push(p);
	try {
		return await Promise.any(rest.map(ask));
	} catch {
		return null;
	}
}
function send(msg) {
	if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}
function resend() {
	const c = roseChoice.value;
	if (!c) return;
	send({
		skin: c.name,
		originalName: c.name,
		timestamp: Date.now()
	});
	if (c.chroma) sendChroma(c.chroma);
}
function receive(data) {
	switch (data.type) {
		case "champion-locked":
			if (data.locked) resend();
			else roseModSelected.value = null;
			break;
		case "phase-change":
			if (data.phase === "Lobby") {
				roseChoice.value = null;
				roseMods.value = null;
				roseModSelected.value = null;
			}
			break;
		case "skin-mods-response": {
			const skinId = Number(data.skinId);
			const list = Array.isArray(data.mods) ? data.mods : [];
			const fits = (m) => m.availableForRequestedSkin === true || Array.isArray(m.targetSkinIds) && m.targetSkinIds.map(Number).includes(skinId) || m.availableForRequestedSkin == null && Number(m.skinId) === skinId;
			roseMods.value = {
				skinId,
				mods: list.filter(fits).map(modOf).filter((m) => m.id)
			};
			break;
		}
		case "custom-mod-selection-result":
			if (data.success) roseModSelected.value = data.operation === "select" ? String(data.relativePath || data.modId || "") || null : null;
			break;
		case "custom-mod-state": roseModSelected.value = data.active === false ? null : String(data.relativePath || data.modName || "") || null;
	}
}
function schedule() {
	if (!wanted || timer) return;
	timer = setTimeout(() => {
		timer = null;
		connect();
	}, retry);
	retry = Math.min(retry * 2, RETRY_MAX);
}
async function connect() {
	if (!wanted || ws || connecting) return;
	connecting = true;
	if (roseStatus.value === "off") roseStatus.value = "searching";
	const port = await findPort();
	connecting = false;
	if (!wanted) return;
	if (port === null) {
		roseStatus.value = "absent";
		return schedule();
	}
	try {
		localStorage.setItem(PORT_KEY, String(port));
	} catch {}
	const socket = new WebSocket(`ws://127.0.0.1:${port}`);
	ws = socket;
	socket.onopen = () => {
		retry = RETRY_MIN;
		roseStatus.value = "connected";
		resend();
	};
	socket.onmessage = (e) => {
		try {
			const data = JSON.parse(String(e.data));
			if (data && typeof data === "object") receive(data);
		} catch {}
	};
	socket.onclose = () => {
		if (ws !== socket) return;
		ws = null;
		if (!wanted) return;
		roseStatus.value = "absent";
		schedule();
	};
}
function startRose() {
	wanted = true;
	connect();
}
function stopRose() {
	wanted = false;
	if (timer) clearTimeout(timer);
	timer = null;
	retry = RETRY_MIN;
	const socket = ws;
	ws = null;
	socket?.close();
	roseStatus.value = "off";
}
function useRose(on) {
	A(() => {
		if (!on) return;
		startRose();
		return () => {
			if (!prefs.value.rose) stopRose();
		};
	}, [on]);
}
function roseFindMatchHover() {
	send({
		type: "find-match-hover",
		timestamp: Date.now()
	});
}
function chooseRoseSkin(name) {
	roseChoice.value = {
		name,
		chroma: null
	};
	send({
		skin: name,
		originalName: name,
		timestamp: Date.now()
	});
}
function chooseRoseChroma(skinName, chroma) {
	if (roseChoice.value?.name !== skinName) chooseRoseSkin(skinName);
	roseChoice.value = {
		name: skinName,
		chroma
	};
	sendChroma(chroma);
}
function requestRoseMods(championId, skinId) {
	send({
		type: "request-skin-mods",
		championId,
		skinId
	});
}
function selectRoseMod(championId, skinId, mod) {
	const requestId = `rlc-${Date.now()}`;
	if (mod) send({
		type: "select-skin-mod",
		championId,
		skinId,
		modId: mod.id,
		modData: mod.raw,
		requestId
	});
	else send({
		type: "select-skin-mod",
		championId,
		skinId,
		modId: null,
		expectedModId: roseModSelected.value,
		requestId
	});
}
var roseStatus, roseChoice, roseMods, roseModSelected, FIRST_PORT, LAST_PORT, PORT_KEY, RETRY_MIN, RETRY_MAX, ws, timer, retry, wanted, connecting, cachedPort, sendChroma, modOf;
function init_rose() {
	return (init_rose = __esmMin((() => {
		init_signals_module();
		init_hooks();
		init_prefs();
		roseStatus = y("off");
		roseChoice = y(null);
		roseMods = y(null);
		roseModSelected = y(null);
		FIRST_PORT = 5e4;
		LAST_PORT = 50099;
		PORT_KEY = "rose_bridge_port";
		RETRY_MIN = 1e3;
		RETRY_MAX = 3e4;
		ws = null;
		timer = null;
		retry = RETRY_MIN;
		wanted = false;
		connecting = false;
		cachedPort = () => {
			try {
				return Number(localStorage.getItem(PORT_KEY)) || FIRST_PORT;
			} catch {
				return FIRST_PORT;
			}
		};
		sendChroma = (c) => send({
			type: "chroma-selection",
			skinId: c.id,
			chromaId: c.id,
			chromaName: c.name,
			championId: c.championId,
			baseSkinId: c.baseSkinId,
			timestamp: Date.now()
		});
		modOf = (m) => ({
			id: String(m.relativePath || m.modName || ""),
			name: String(typeof m.displayName === "string" && m.displayName.trim() || m.modName || ""),
			thumbnailUrl: typeof m.thumbnailUrl === "string" ? m.thumbnailUrl : null,
			raw: m
		});
	})))();
}

function chooseAvailability(next) {
	if (next !== "offline" && prefs.peek().appearOffline) {
		restoreTo = next;
		setPrefs({ appearOffline: false });
		return Promise.resolve();
	}
	return request("PUT", "/lol-chat/v1/me", { availability: next });
}
function startAppearOffline(lcu, now = Date.now) {
	let timer = null;
	let lastSent = -Infinity;
	let wasOn = false;
	const cancel = () => {
		if (timer) clearTimeout(timer);
		timer = null;
	};
	const stop = j(() => {
		const on = prefs.value.appearOffline;
		const availability = lcu.chatMe.value.data?.availability;
		if (!on) {
			cancel();
			if (wasOn && availability === "offline") request("PUT", "/lol-chat/v1/me", { availability: restoreTo }).catch(() => {});
			wasOn = false;
			restoreTo = "chat";
			return;
		}
		wasOn = true;
		if (!availability || availability === "offline") return cancel();
		if (timer) return;
		timer = setTimeout(() => {
			timer = null;
			if (!prefs.peek().appearOffline || lcu.chatMe.peek().data?.availability === "offline") return;
			lastSent = now();
			request("PUT", "/lol-chat/v1/me", { availability: "offline" }).catch(() => {});
		}, Math.max(SETTLE_MS, lastSent + MIN_GAP_MS - now()));
	});
	return () => {
		stop();
		cancel();
	};
}
var SETTLE_MS, MIN_GAP_MS, restoreTo;
function init_appearOffline() {
	return (init_appearOffline = __esmMin((() => {
		init_signals_module();
		init_request();
		init_prefs();
		SETTLE_MS = 1500;
		MIN_GAP_MS = 5e3;
		restoreTo = "chat";
	})))();
}

function SpotifyWidget() {
	const tr = spotifyTrack.value;
	const [open, setOpen] = d(false);
	const [, tick] = d(0);
	A(() => {
		if (!open || !tr?.playing) return;
		const id = setInterval(() => tick((n) => n + 1), 1e3);
		return () => clearInterval(id);
	}, [open, tr?.playing]);
	if (!prefs.value.spotify || !tr) return null;
	const can = spotifyCanControl.value;
	const pos = Math.min(tr.durationMs, tr.progressMs + (tr.playing ? Date.now() - tr.at : 0));
	const hint = can ? void 0 : t("spPremium");
	const ctl = (label, d, run) => u("button", {
		type: "button",
		class: "rlc-sp-btn",
		"aria-label": label,
		title: hint ?? label,
		disabled: !can,
		onClick: run,
		children: u(Svg, { d })
	});
	return u("div", {
		class: "rlc-sp-zone",
		"data-open": open ? "true" : void 0,
		children: u("div", {
			class: "rlc-sp",
			"aria-label": t("spNowPlaying"),
			role: "group",
			children: [
				u("button", {
					type: "button",
					class: "rlc-sp-art",
					"aria-expanded": open,
					"aria-label": t("spMore"),
					onClick: () => setOpen(!open),
					children: tr.art ? u("img", {
						src: tr.art,
						alt: ""
					}) : null
				}),
				u("div", {
					class: "rlc-sp-text",
					children: [u("b", {
						title: tr.name,
						children: tr.name
					}), u("span", {
						title: tr.album,
						children: tr.artists
					})]
				}),
				u("div", {
					class: "rlc-sp-ctl",
					children: [
						ctl(t("spPrev"), PREV, () => void spotifyControl("previous")),
						ctl(tr.playing ? t("spPause") : t("spPlay"), tr.playing ? PAUSE : PLAY, () => void spotifyControl(tr.playing ? "pause" : "play")),
						ctl(t("spNext"), NEXT, () => void spotifyControl("next"))
					]
				}),
				open ? u("div", {
					class: "rlc-sp-more",
					children: [
						u("label", {
							class: "rlc-sp-range",
							children: [
								u("span", { children: mmss(pos) }),
								u("input", {
									type: "range",
									"aria-label": t("spSeek"),
									min: 0,
									max: tr.durationMs || 1,
									step: 1e3,
									value: pos,
									disabled: !can,
									onChange: (e) => void spotifyControl("seek", Number(e.currentTarget.value))
								}),
								u("span", { children: mmss(tr.durationMs) })
							]
						}),
						tr.volume !== null ? u("label", {
							class: "rlc-sp-range",
							children: [
								u("span", { children: t("spVolume") }),
								u("input", {
									type: "range",
									"aria-label": t("spVolume"),
									min: 0,
									max: 100,
									step: 1,
									value: tr.volume,
									disabled: !can,
									onChange: (e) => void spotifyControl("volume", Number(e.currentTarget.value))
								}),
								u("span", { children: `${tr.volume}%` })
							]
						}) : null,
						hint ? u("p", {
							class: "rlc-sp-hint",
							children: hint
						}) : null
					]
				}) : null
			]
		})
	});
}
function SpotifySettings() {
	const p = prefs.value;
	return u(x, { children: [
		u(Row, {
			name: t("spName"),
			desc: t("spDesc"),
			children: u(Switch, {
				label: t("spName"),
				checked: p.spotify,
				onChange: (spotify) => setPrefs({ spotify })
			})
		}),
		p.spotify ? u("p", {
			class: "rlc-sp-hint",
			role: "status",
			children: spotifyConfig.value.refresh ? t("spConnected") : t("spSetupWhere")
		}) : null,
		p.spotify ? u(Row, {
			name: t("spStatus"),
			desc: t("spStatusDesc"),
			children: u(Switch, {
				label: t("spStatus"),
				checked: p.spotifyStatus,
				onChange: (spotifyStatus) => setPrefs({ spotifyStatus })
			})
		}) : null
	] });
}
var mmss, Svg, PLAY, PAUSE, NEXT, PREV;
function init_SpotifyWidget() {
	return (init_SpotifyWidget = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_prefs();
		init_controls();
		init_spotify();
		init_jsxRuntime();
		mmss = (ms) => {
			const s = Math.max(0, Math.floor(ms / 1e3));
			return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
		};
		Svg = ({ d }) => u("svg", {
			viewBox: "0 0 24 24",
			width: "18",
			height: "18",
			fill: "currentColor",
			"aria-hidden": "true",
			focusable: "false",
			children: u("path", { d })
		});
		PLAY = "M8 5v14l11-7z";
		PAUSE = "M6 5h4v14H6zM14 5h4v14h-4z";
		NEXT = "M6 6l8.5 6L6 18zM16 6h2v12h-2z";
		PREV = "M18 6l-8.5 6 8.5 6zM6 6h2v12H6z";
	})))();
}

function startAutoAccept(lcu) {
	let timer = null;
	let handled = false;
	const stop = j(() => {
		const check = lcu.readyCheck.value.data;
		const { autoAccept, acceptDelay } = prefs.value;
		if (!(check?.state === "InProgress" && check.playerResponse === "None")) {
			if (timer) clearTimeout(timer);
			timer = null;
			handled = check?.state === "InProgress";
			return;
		}
		if (!autoAccept) {
			if (timer) clearTimeout(timer);
			timer = null;
			return;
		}
		if (handled || timer) return;
		timer = setTimeout(() => {
			timer = null;
			handled = true;
			request("POST", "/lol-matchmaking/v1/ready-check/accept").catch(() => {});
		}, acceptDelay * 1e3);
	});
	return () => {
		stop();
		if (timer) clearTimeout(timer);
	};
}
function init_autoAccept() {
	return (init_autoAccept = __esmMin((() => {
		init_signals_module();
		init_request();
		init_prefs();
	})))();
}

function parseRepo(raw) {
	const m = /^(?:https?:\/\/)?(?:github\.com\/)?([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?(?:\/tree\/([\w.-]+)((?:\/[\w. -]+)*))?\/?$/.exec(raw.trim());
	if (!m) return null;
	return {
		repo: `${m[1]}/${m[2]}`,
		branch: m[3] ?? null,
		path: (m[4] ?? "").replace(/^\/|\/$/g, "")
	};
}
function parseRegistry(text) {
	const items = [];
	let item = null;
	let parent = "";
	for (const line of text.split(/\r?\n/)) {
		const start = /^\s*-\s+name:\s*(.*)$/.exec(line);
		if (start) {
			item = { name: unquote(start[1]) };
			items.push(item);
			parent = "";
			continue;
		}
		if (!item) continue;
		const top = /^ {4}(\w+):\s*(.*)$/.exec(line);
		if (top) {
			parent = top[1];
			if (top[2]) item[parent] = unquote(top[2]);
			continue;
		}
		const sub = /^ {6}(name|github):\s*(.+)$/.exec(line);
		if (sub && parent === "author") item[`author.${sub[1]}`] = unquote(sub[2]);
	}
	return items;
}
function fromRegistry(text) {
	return parseRegistry(text).flatMap((r) => {
		const parsed = r.repo ? parseRepo(r.repo) : null;
		if (!parsed || r.theme === "true") return [];
		return [{
			...parsed,
			name: r.name || readable(parsed.repo),
			author: r["author.name"] || parsed.repo.split("/")[0],
			description: r.description ?? "",
			stars: null,
			url: `https://github.com/${parsed.repo}`,
			tags: tagList(r.tags)
		}];
	});
}
function fromSearch(body) {
	const items = body?.items;
	if (!Array.isArray(items)) return [];
	return items.flatMap((i) => {
		const parsed = typeof i.full_name === "string" ? parseRepo(i.full_name) : null;
		if (!parsed || i.archived || i.fork) return [];
		return [{
			...parsed,
			branch: i.default_branch ?? null,
			name: readable(parsed.repo),
			author: i.owner?.login ?? parsed.repo.split("/")[0],
			description: i.description ?? "",
			stars: i.stargazers_count ?? 0,
			url: `https://github.com/${parsed.repo}`,
			tags: i.topics ?? []
		}];
	});
}
function readable(repo) {
	const name = repo.split("/")[1].replace(/[-_.]+/g, " ").replace(/\b(pengu|loader|plugin|league|lol)\b/gi, "").trim().replace(/\s+/g, " ") || repo.split("/")[1];
	return name.charAt(0).toUpperCase() + name.slice(1);
}
function mergeListings(registry, searches) {
	const out = new Map();
	for (const l of registry) out.set(key(l), l);
	const collections = new Set(registry.filter((l) => l.path).map((l) => l.repo.toLowerCase()));
	for (const l of searches.flat()) {
		if (!l.path && collections.has(l.repo.toLowerCase())) {
			for (const [k, sub] of out) if (sub.repo.toLowerCase() === l.repo.toLowerCase() && sub.stars === null) out.set(k, {
				...sub,
				stars: l.stars
			});
			continue;
		}
		const known = out.get(key(l));
		if (known) out.set(key(l), {
			...known,
			stars: l.stars,
			branch: known.branch ?? l.branch
		});
		else out.set(key(l), l);
	}
	return [...out.values()].filter((l) => !isTheme(l) && !isNotPlugin(l.repo)).sort((a, b) => (b.stars ?? -1) - (a.stars ?? -1) || a.name.localeCompare(b.name));
}
async function loadCatalog(fetcher = defaultFetch) {
	const get = async (url) => {
		const r = await fetcher(url);
		if (!r.ok) throw new Error(String(r.status));
		return r;
	};
	const [reg, ...found] = await Promise.allSettled([get(REGISTRY_URL).then((r) => r.text()), ...SEARCHES.map((u) => get(u).then((r) => r.json()))]);
	if (reg.status === "rejected" && found.every((f) => f.status === "rejected")) throw new Error("catalog");
	return mergeListings(reg.status === "fulfilled" ? fromRegistry(reg.value) : [], found.map((f) => f.status === "fulfilled" ? fromSearch(f.value) : []));
}
function pickEntry(paths, base) {
	const prefix = base ? `${base}/` : "";
	const files = new Set(paths);
	const direct = ENTRIES.map((e) => prefix + e).find((p) => files.has(p));
	if (direct) return direct;
	const nested = paths.filter((p) => p.startsWith(prefix) && /^[^/]+\/index\.js$/.test(p.slice(prefix.length)) && !p.includes("node_modules/"));
	return nested.length === 1 ? nested[0] : null;
}
async function resolveInstall(l, fetcher = defaultFetch) {
	const sha = await latestSha(l, fetcher);
	const r = await fetcher(`${API}/repos/${l.repo}/git/trees/${sha}?recursive=1`);
	if (!r.ok) throw new Error(String(r.status));
	const entry = pickEntry(((await r.json()).tree ?? []).filter((x) => x.type === "blob" && typeof x.path === "string").map((x) => x.path), l.path);
	if (!entry) throw new EntryNotFound(l.repo);
	return {
		repo: l.repo,
		path: l.path,
		branch: l.branch,
		sha,
		entry,
		name: l.name
	};
}
async function latestSha(l, fetcher = defaultFetch) {
	const r = await fetcher(`${API}/repos/${l.repo}/commits/${l.branch ?? "HEAD"}`);
	if (!r.ok) throw new Error(String(r.status));
	const sha = (await r.json()).sha;
	if (typeof sha !== "string" || !SHA.test(sha)) throw new Error("sha");
	return sha;
}
function sanitizeInstalled(v) {
	if (!Array.isArray(v)) return [];
	return v.flatMap((x) => {
		const o = typeof x === "object" && x !== null ? x : {};
		if (!(typeof o.repo === "string" && REPO.test(o.repo) && typeof o.sha === "string" && SHA.test(o.sha) && typeof o.entry === "string" && ENTRY.test(o.entry))) return [];
		return [{
			repo: o.repo,
			sha: o.sha,
			entry: o.entry,
			path: typeof o.path === "string" ? o.path : "",
			branch: typeof o.branch === "string" ? o.branch : null,
			name: typeof o.name === "string" && o.name ? o.name : readable(o.repo)
		}];
	});
}
function saveInstalled(list) {
	installed.value = list;
	changed.value = true;
	writeSetting(KEY, list);
}
function loadInstalled(context, importer = (u) => import(
	
	u
)) {
	const list = sanitizeInstalled(readSetting(KEY, []));
	return Promise.all(list.map(async (p) => {
		try {
			const mod = await importer(cdnUrl(p));
			await mod.init?.(context);
			if (typeof mod.load === "function") {
				const run = () => void Promise.resolve().then(() => mod.load()).catch((e) => console.error("[rlc] plugin", p.repo, e));
				if (document.readyState === "complete") run();
				else window.addEventListener("load", run, { once: true });
			}
		} catch (e) {
			console.error("[rlc] plugin", p.repo, e);
		}
	})).then(() => {});
}
function folderPlugins() {
	const list = window.Pengu?.plugins;
	return Array.isArray(list) ? list.filter((x) => typeof x === "string").map((x) => x.split(/[\\/]/)[0]) : [];
}
var REGISTRY_URL, API, SEARCHES, NOT_PLUGINS, defaultFetch, unquote, tagList, isTheme, isNotPlugin, key, ENTRIES, EntryNotFound, SHA, REPO, ENTRY, KEY, installed, changed, cdnUrl;
function init_market() {
	return (init_market = __esmMin((() => {
		init_signals_module();
		REGISTRY_URL = "https://raw.githubusercontent.com/PenguLoader/plugin-hub/main/registry/plugins.yml";
		API = "https://api.github.com";
		SEARCHES = ["topic:pengu-plugin", "topic:pengu-loader"].map((q) => `${API}/search/repositories?q=${q}&sort=stars&per_page=100`);
		NOT_PLUGINS = new Set([
			"penguloader/penguloader",
			"penguloader/docs",
			"pengu-mac",
			"pengu-rust",
			"plugin-hub",
			"awesome-pengu",
			"league-client-mcp",
			"reimaginedlc"
		]);
		defaultFetch = (u) => fetch(u);
		unquote = (v) => v.trim().replace(/^(['"])(.*)\1$/, "$2");
		tagList = (v) => v ? v.replace(/^\[|\]$/g, "").split(",").map((x) => x.trim()).filter(Boolean) : [];
		isTheme = (l) => [
			l.name,
			l.description,
			l.repo,
			...l.tags
		].some((s) => /theme/i.test(s));
		isNotPlugin = (repo) => NOT_PLUGINS.has(repo.toLowerCase()) || NOT_PLUGINS.has(repo.split("/")[1].toLowerCase());
		key = (l) => `${l.repo.toLowerCase()}/${l.path.toLowerCase()}`;
		ENTRIES = [
			"index.js",
			"dist/index.js",
			"src/index.js"
		];
		EntryNotFound = class extends Error {};
		SHA = /^[0-9a-f]{40}$/;
		REPO = /^[\w.-]+\/[\w.-]+$/;
		ENTRY = /^(?!.*(?:^|\/)\.\.?(?:\/|$))[\w. -]+(?:\/[\w. -]+)*\.js$/;
		KEY = "rlc.plugins";
		installed = y(sanitizeInstalled(readSetting(KEY, [])));
		changed = y(false);
		cdnUrl = (p) => `https://cdn.jsdelivr.net/gh/${p.repo}@${p.sha}/${p.entry.split("/").map(encodeURIComponent).join("/")}`;
	})))();
}

export { startRose as A, spotifyConfig as B, requestRoseMods as C, roseMods as D, roseModSelected as E, finishSpotifyLogin as F, spotifyPlay as G, spotifyDevices as H, init_spotify as I, spotifyTrack as J, spotifyPlaylists as K, protectedAudio as L, DEFAULT_REDIRECT as M, connectSpotifyInBrowser as N, roseStatus as O, disconnectSpotify as P, setSpotifyClient as R, init_rose as S, roseFindMatchHover as T, spotifyError as U, spotifyControl as V, spotifyOnAir as W, startSpotify as X, spotifyTransfer as Y, chooseAvailability as _, installed as a, chooseRoseChroma as b, loadCatalog as c, saveInstalled as d, init_autoAccept as f, init_SpotifyWidget as g, SpotifyWidget as h, init_market as i, useRose as j, selectRoseMod as k, loadInstalled as l, SpotifySettings as m, changed as n, key as o, startAutoAccept as p, spotifySearch as q, folderPlugins as r, latestSha as s, EntryNotFound as t, resolveInstall as u, init_appearOffline as v, roseChoice as w, chooseRoseSkin as x, startAppearOffline as y, spotifyCanControl as z };