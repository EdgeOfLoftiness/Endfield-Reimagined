import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { c as y, o as init_signals_core_module, r as init_signals_module } from "./vendor.js";
import { Ct as writeSetting, St as readSetting, xt as init_storage } from "./shell.js";

function sanitizeSource(v) {
	if (!isRecord$2(v)) return { kind: "none" };
	if (v.kind === "splash" && typeof v.skinId === "number" && Number.isInteger(v.skinId) && v.skinId > 0) return {
		kind: "splash",
		skinId: v.skinId
	};
	if (v.kind === "file" && typeof v.key === "string" && /^[\w-]{1,64}$/.test(v.key) && typeof v.mime === "string" && MEDIA.test(v.mime)) return {
		kind: "file",
		key: v.key,
		mime: v.mime
	};
	return { kind: "none" };
}
function sanitizeBg(v) {
	if (!isRecord$2(v)) return DEFAULT_BG;
	const screens = {};
	if (isRecord$2(v.screens)) {
		for (const s of BG_SCREENS) if (Object.hasOwn(v.screens, s)) screens[s] = sanitizeSource(v.screens[s]);
	}
	return {
		scope: v.scope === "screens" ? "screens" : "global",
		global: sanitizeSource(v.global),
		screens,
		random: v.random === true,
		dim: clamp(v.dim, 0, .9, 0),
		blur: clamp(v.blur, 0, 20, 0),
		posX: clamp(v.posX, 0, 100, 50),
		posY: clamp(v.posY, 0, 100, 30)
	};
}
function setBackground(b) {
	background.value = b;
	writeSetting(KEY, b);
}
function sourceFor(b, screen) {
	if (!GLOBAL_SCREENS.includes(screen)) return null;
	const own = b.scope === "screens" ? b.screens[screen] : void 0;
	const src = own && own.kind !== "none" ? own : b.global;
	return src.kind === "none" ? null : src;
}
function wantsRandom(b, screen) {
	if (!b.random || !GLOBAL_SCREENS.includes(screen)) return false;
	const own = b.scope === "screens" ? b.screens[screen] : void 0;
	return !own || own.kind === "none";
}
function pickRandom(skins, seed) {
	const owned = skins.filter((s) => s.owned);
	if (!owned.length) return null;
	return owned[Math.floor(seed * owned.length) % owned.length].id;
}
function open() {
	if (typeof indexedDB === "undefined") return Promise.resolve(null);
	db ??= new Promise((resolve) => {
		const req = indexedDB.open(DB, 1);
		req.onupgradeneeded = () => req.result.createObjectStore(STORE);
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => resolve(null);
	}).then((d) => d ? d : (db = null, null));
	return db;
}
async function shrink(blob) {
	if (!/^image\/(png|jpeg|webp)$/.test(blob.type) || typeof createImageBitmap === "undefined") return blob;
	try {
		const img = await createImageBitmap(blob);
		const scale = Math.min(1, PERSIST_SIDE / Math.max(img.width, img.height));
		if (scale === 1 && blob.size <= 6291456) return blob;
		const canvas = document.createElement("canvas");
		canvas.width = Math.round(img.width * scale);
		canvas.height = Math.round(img.height * scale);
		canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
		return await new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? blob), "image/webp", .9));
	} catch {
		return blob;
	}
}
function fromDataUrl(url) {
	const m = typeof url === "string" ? /^data:([\w/+.-]+);base64,(.*)$/s.exec(url) : null;
	if (!m || !MEDIA.test(m[1])) return null;
	try {
		const bin = atob(m[2]);
		const bytes = new Uint8Array(bin.length);
		for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
		return new Blob([bytes], { type: m[1] });
	} catch {
		return null;
	}
}
async function persist(key, blob) {
	const small = await shrink(blob);
	if (small.size > 6291456) return false;
	const url = await toDataUrl(small);
	if (!url) return false;
	writeSetting(persistKey(key), url);
	return true;
}
async function idbDelete(key) {
	const d = await open();
	if (!d) return;
	await new Promise((resolve) => {
		const tx = d.transaction(STORE, "readwrite");
		tx.objectStore(STORE).delete(key);
		tx.oncomplete = () => resolve();
		tx.onerror = () => resolve();
	});
}
async function idbPut(key, blob) {
	const d = await open();
	if (!d) return false;
	return new Promise((resolve) => {
		const tx = d.transaction(STORE, "readwrite");
		tx.objectStore(STORE).put(blob, key);
		tx.oncomplete = () => resolve(true);
		tx.onerror = () => resolve(false);
	});
}
async function idbGet(key) {
	const d = await open();
	if (!d) return null;
	return new Promise((resolve) => {
		const req = d.transaction(STORE).objectStore(STORE).get(key);
		req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
		req.onerror = () => resolve(null);
	});
}
async function deleteMedia(key) {
	try {
		window.DataStore?.remove(persistKey(key));
	} catch {}
	await idbDelete(key);
}
async function putMedia(key, blob) {
	const [idb, kept] = await Promise.all([idbPut(key, blob), persist(key, blob)]);
	return kept ? "kept" : idb ? "session" : false;
}
async function getMedia(key) {
	const hit = await idbGet(key);
	if (hit) return hit;
	const copy = fromDataUrl(readSetting(persistKey(key), null));
	if (copy) idbPut(key, copy);
	return copy;
}
var BG_SCREENS, GLOBAL_SCREENS, DEFAULT_BG, KEY, MEDIA, MAX_MEDIA_BYTES, clamp, isRecord$2, loadBg, background, SESSION_SEED, DB, STORE, db, PERSIST_BYTES, PERSIST_SIDE, persistKey, toDataUrl;
function init_background() {
	return (init_background = __esmMin((() => {
		init_signals_module();
		BG_SCREENS = [
			"home",
			"lobby",
			"profile",
			"collection",
			"postgame"
		];
		GLOBAL_SCREENS = [
			...BG_SCREENS,
			"loot",
			"events",
			"store",
			"settings",
			"champselect",
			"honor",
			"ingame"
		];
		DEFAULT_BG = {
			scope: "global",
			global: { kind: "none" },
			screens: {},
			random: false,
			dim: 0,
			blur: 0,
			posX: 50,
			posY: 30
		};
		KEY = "rlc.background";
		MEDIA = /^(image\/(png|jpeg|webp|gif)|video\/(webm|mp4))$/;
		MAX_MEDIA_BYTES = 157286400;
		clamp = (v, min, max, def) => typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def;
		isRecord$2 = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
		loadBg = () => sanitizeBg(readSetting(KEY, null));
		background = y(DEFAULT_BG);
		SESSION_SEED = Math.random();
		DB = "reimaginedlc";
		STORE = "media";
		db = null;
		PERSIST_BYTES = 6291456;
		PERSIST_SIDE = 2560;
		persistKey = (key) => `rlc.media.${key}`;
		toDataUrl = (blob) => new Promise((resolve) => {
			const r = new FileReader();
			r.onload = () => resolve(typeof r.result === "string" ? r.result : null);
			r.onerror = () => resolve(null);
			r.readAsDataURL(blob);
		});
	})))();
}

function applyTheme(el, theme) {
	for (const property of applied.get(el) ?? []) el.style.removeProperty(property);
	const properties = Object.keys(theme.tokens).map(cssVar);
	for (const [token, value] of Object.entries(theme.tokens)) el.style.setProperty(cssVar(token), value);
	applied.set(el, properties);
	el.dataset.theme = theme.name;
	el.dataset.transition = theme.transition;
}
function mediaUrl(theme, screen, base) {
	const own = (key) => Object.hasOwn(theme.backgrounds, key) ? theme.backgrounds[key] : void 0;
	const background = own(screen) ?? own("default");
	if (!background || background.path === "") return null;
	if (background.path.startsWith("/")) return background.path;
	return `${base.endsWith("/") ? base : base + "/"}themes/${background.theme}/${background.path}`;
}
var cssVar, applied;
function init_apply() {
	return (init_apply = __esmMin((() => {
		cssVar = (token) => `--rlc-${token.replaceAll(".", "-")}`;
		applied = new WeakMap();
	})))();
}

function validateTheme(input) {
	if (!isRecord$1(input)) return fail("theme", "must be an object");
	for (const key of Object.keys(input)) if (!ROOT_KEYS.has(key)) return fail(key, "unknown field");
	if (input.$schema !== void 0 && (typeof input.$schema !== "string" || input.$schema.length > MAX_MEDIA_PATH)) return fail("schema", "must be a URL");
	const { name, label, version, tokens = {}, transition, backgrounds = {}, layouts = {} } = input;
	const parent = input.extends ?? null;
	if (typeof name !== "string" || !NAME.test(name)) return fail("name", "use only lowercase letters, digits and hyphens (up to 40)");
	if (typeof label !== "string" || label.length === 0 || label.length > 60) return fail("label", "text of 1 to 60 characters");
	if (version !== 1) return fail("version", "only version 1 is supported");
	if (parent !== null && (typeof parent !== "string" || !NAME.test(parent))) return fail("extends", "invalid theme name");
	if (transition !== void 0 && !TRANSITIONS.includes(transition)) return fail("transition", `use one of ${TRANSITIONS.join(", ")}`);
	if (!isRecord$1(tokens)) return fail("tokens", "must be an object");
	const cleanTokens = {};
	for (const [token, value] of Object.entries(tokens)) {
		if (!Object.hasOwn(TOKEN_KINDS, token)) return fail(`tokens.${token}`, "unknown token");
		const kind = TOKEN_KINDS[token];
		if (typeof value !== "string" || value.length > MAX_VALUE || !FORMAT[kind].test(value)) return fail(`tokens.${token}`, `value does not match the ${kind} format`);
		if (kind === "weight" && Number(value) > 900) return fail(`tokens.${token}`, "weight from 100 to 900");
		cleanTokens[token] = value;
	}
	if (!isRecord$1(backgrounds)) return fail("backgrounds", "must be an object");
	const cleanBackgrounds = {};
	for (const [screen, path] of Object.entries(backgrounds)) {
		if (!SIMPLE.test(screen)) return fail(`backgrounds.${screen}`, "invalid screen name");
		if (typeof path !== "string" || !validMedia(path)) return fail(`backgrounds.${screen}`, "media path not allowed");
		cleanBackgrounds[screen] = path;
	}
	if (!isRecord$1(layouts)) return fail("layouts", "must be an object");
	const cleanLayouts = {};
	for (const [screen, layout] of Object.entries(layouts)) {
		if (!SIMPLE.test(screen) || typeof layout !== "string" || !SIMPLE.test(layout)) return fail(`layouts.${screen}`, "invalid layout name");
		cleanLayouts[screen] = layout;
	}
	return {
		ok: true,
		theme: {
			name,
			label,
			version: 1,
			extends: parent,
			tokens: cleanTokens,
			...transition ? { transition } : {},
			backgrounds: cleanBackgrounds,
			layouts: cleanLayouts
		}
	};
}
var CORE_TOKENS, OPTIONAL_KINDS, TOKEN_KINDS, OPTIONAL_TOKENS, TRANSITIONS, NUMBER, COMPONENT, HUE, colorFn, COLOR, EASING, FAMILY_CHARS, HAS_LETTER, FAMILY, FONT, FORMAT, MAX_VALUE, MAX_MEDIA_PATH, NAME, SIMPLE, MEDIA_EXT, RELATIVE_MEDIA, CLIENT_MEDIA, ROOT_KEYS, isRecord$1, validMedia, safe, fail;
function init_validate() {
	return (init_validate = __esmMin((() => {
		CORE_TOKENS = {
			"color.bg": "color",
			"color.surface": "color",
			"color.border": "color",
			"color.text": "color",
			"color.textMuted": "color",
			"color.accent": "color",
			"color.onAccent": "color",
			"font.body": "font",
			"font.display": "font",
			"font.displayWeight": "weight",
			"radius.sm": "length",
			"radius.md": "length",
			"radius.pill": "length",
			"blur.surface": "length",
			"motion.duration": "duration",
			"motion.easing": "easing"
		};
		OPTIONAL_KINDS = {
			"color.highlight": "color",
			"color.danger": "color",
			"color.onDanger": "color",
			"color.win": "color",
			"color.loss": "color",
			"color.premium": "color",
			"color.online": "color",
			"color.away": "color",
			"color.playing": "color",
			"color.teamBlue": "color",
			"color.teamRed": "color",
			"color.scrim": "color",
			"color.shade": "color",
			"color.textShadow": "color",
			"color.glassTop": "color",
			"color.glassBottom": "color",
			"color.glassCard": "color",
			"color.glassCardHover": "color",
			"color.bar": "color",
			"color.sheetTop": "color",
			"color.sheetBottom": "color",
			"radius.lg": "length"
		};
		TOKEN_KINDS = {
			...CORE_TOKENS,
			...OPTIONAL_KINDS
		};
		OPTIONAL_TOKENS = new Set(Object.keys(OPTIONAL_KINDS));
		TRANSITIONS = [
			"wipe",
			"fade",
			"slide",
			"zoom"
		];
		NUMBER = String.raw`-?(?:\d+(?:\.\d+)?|\.\d+)`;
		COMPONENT = `${NUMBER}%?`;
		HUE = `${NUMBER}(?:%|deg)?`;
		colorFn = (names, first) => String.raw`(?:${names})\((?:${first}(?:, ?${COMPONENT}){2}(?:, ?${COMPONENT})?|${first}(?: ${COMPONENT}){2}(?: ?/ ?${COMPONENT})?)\)`;
		COLOR = `#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|${colorFn("rgba?", COMPONENT)}|${colorFn("hsla?", HUE)}`;
		EASING = String.raw`linear|ease|ease-in|ease-out|ease-in-out|cubic-bezier\( ?${NUMBER}(?:, ?${NUMBER}){3} ?\)`;
		FAMILY_CHARS = String.raw`\p{L}\p{N}_-`;
		HAS_LETTER = String.raw`(?=[\p{N}_ -]*\p{L})`;
		FAMILY = `(?:${String.raw`(?:'${HAS_LETTER}[ ${FAMILY_CHARS}]+'|"${HAS_LETTER}[ ${FAMILY_CHARS}]+")`}|${String.raw`${HAS_LETTER}[${FAMILY_CHARS}]+(?: [${FAMILY_CHARS}]+)*`})`;
		FONT = `${FAMILY}(?:, ?${FAMILY})*`;
		FORMAT = {
			color: new RegExp(`^(?:${COLOR})$`, "i"),
			length: /^\d+(\.\d+)?(px|rem|%)$/,
			duration: /^\d+(\.\d+)?(ms|s)$/,
			weight: /^[1-9]\d0$/,
			easing: new RegExp(`^(?:${EASING})$`),
			font: new RegExp(`^${FONT}$`, "u")
		};
		MAX_VALUE = 200;
		MAX_MEDIA_PATH = 300;
		NAME = /^[a-z0-9-]{1,40}$/;
		SIMPLE = /^[a-z0-9-]{1,40}$/i;
		MEDIA_EXT = [
			"png",
			"jpg",
			"webp",
			"gif",
			"webm",
			"mp4"
		].map((e) => [...e].map((c) => `[${c}${c.toUpperCase()}]`).join("")).join("|");
		RELATIVE_MEDIA = new RegExp(String.raw`^[\w.-]+(?:/[\w.-]+)*\.(?:${MEDIA_EXT})$`);
		CLIENT_MEDIA = new RegExp(String.raw`^/(?:fe|lol-game-data/assets)(?:/[\w.-]+)+\.(?:${MEDIA_EXT})$`);
		ROOT_KEYS = new Set([
			"$schema",
			"name",
			"label",
			"version",
			"extends",
			"tokens",
			"transition",
			"backgrounds",
			"layouts"
		]);
		isRecord$1 = (v) => {
			if (typeof v !== "object" || v === null) return false;
			const proto = Object.getPrototypeOf(v);
			return proto === Object.prototype || proto === null;
		};
		validMedia = (path) => path === "" || path.length <= MAX_MEDIA_PATH && !path.includes("..") && (RELATIVE_MEDIA.test(path) || CLIENT_MEDIA.test(path));
		safe = (text) => text.slice(0, 40).replace(/[^\w.-]/g, "?");
		fail = (field, why) => ({
			ok: false,
			error: `${safe(field)}: ${why}`
		});
	})))();
}

function resolveTheme(name, themes) {
	const chain = [];
	const seen = new Set();
	for (let current = name; current !== null;) {
		if (seen.has(current)) return {
			ok: false,
			error: `extends: cycle at "${current}"`
		};
		seen.add(current);
		const manifest = themes.get(current);
		if (!manifest) return {
			ok: false,
			error: `theme "${current}" not found`
		};
		chain.push(manifest);
		if (chain.length > MAX_DEPTH) return {
			ok: false,
			error: `extends: depth above ${MAX_DEPTH}`
		};
		current = manifest.extends;
	}
	const own = chain[0];
	const resolved = {
		name: own.name,
		label: own.label,
		tokens: Object.create(null),
		transition: "fade",
		backgrounds: Object.create(null)
	};
	for (const manifest of chain.reverse()) {
		for (const [token, value] of Object.entries(manifest.tokens)) resolved.tokens[token] = value;
		if (manifest.transition) resolved.transition = manifest.transition;
		for (const [screen, path] of Object.entries(manifest.backgrounds)) resolved.backgrounds[screen] = {
			theme: manifest.name,
			path
		};
	}
	const missing = Object.keys(TOKEN_KINDS).filter((token) => !OPTIONAL_TOKENS.has(token) && !Object.hasOwn(resolved.tokens, token));
	if (missing.length) return {
		ok: false,
		error: `missing tokens: ${missing.join(", ")}`
	};
	return {
		ok: true,
		theme: resolved
	};
}
var MAX_DEPTH;
function init_resolve() {
	return (init_resolve = __esmMin((() => {
		init_validate();
		MAX_DEPTH = 3;
	})))();
}

async function loadManifest(base, name, get) {
	try {
		const response = await get(`${base}themes/${name}/theme.json`);
		if (!response.ok) return `${name}: HTTP ${response.status}`;
		const result = validateTheme(await response.json());
		if (!result.ok) return `${name}: ${result.error}`;
		if (result.theme.name !== name) return `${name}: name does not match its folder`;
		return result.theme;
	} catch (e) {
		return `${name}: ${e instanceof Error ? e.message : "failed to load"}`;
	}
}
async function createThemeEngine(base, get = (url) => fetch(url)) {
	const manifests = new Map();
	for (const name of BUILTIN) {
		const loaded = await loadManifest(base, name, get);
		if (typeof loaded === "string") window.Toast?.error(`${t("themeInvalid")}: ${loaded}`);
		else manifests.set(name, loaded);
	}
	const resolved = new Map();
	for (const name of manifests.keys()) {
		const result = resolveTheme(name, manifests);
		if (result.ok) resolved.set(name, result.theme);
		else window.Toast?.error(`${t("themeInvalid")}: ${name}: ${result.error}`);
	}
	const fallback = resolved.get(FALLBACK);
	if (!fallback) throw new Error(`built-in theme "${FALLBACK}" unavailable`);
	const stored = readSetting("rlc.theme", null);
	const saved = isRecord(stored) ? stored : {};
	const pick = (game, def) => resolved.get(typeof saved[game] === "string" ? saved[game] : def) ?? resolved.get(def) ?? fallback;
	const forGame = { lol: y(pick("lol", FALLBACK)) };
	const list = y([...resolved.values()].map(({ name, label }) => ({
		name,
		label
	})));
	const setFor = (name, game) => {
		const theme = resolved.get(name);
		if (!theme) {
			window.Toast?.error(`${t("themeInvalid")}: ${name}`);
			return;
		}
		const current = readSetting("rlc.theme", null);
		writeSetting("rlc.theme", {
			...isRecord(current) ? current : {},
			[game]: name
		});
		forGame[game].value = theme;
	};
	return {
		active: forGame.lol,
		forGame,
		list,
		get available() {
			return list.value.map(({ name, label }) => ({
				name,
				label
			}));
		},
		set: (name, game = "lol") => setFor(name, game)
	};
}
var BUILTIN, FALLBACK, isRecord;
function init_engine() {
	return (init_engine = __esmMin((() => {
		init_signals_module();
		init_i18n();
		init_resolve();
		init_validate();
		BUILTIN = ["endfield-nocturno"];
		FALLBACK = "endfield-nocturno";
		isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
	})))();
}

export { putMedia as _, mediaUrl as a, wantsRandom as b, MAX_MEDIA_BYTES as c, background as d, deleteMedia as f, pickRandom as g, loadBg as h, init_apply as i, MEDIA as l, init_background as m, init_engine as n, BG_SCREENS as o, getMedia as p, applyTheme as r, DEFAULT_BG as s, createThemeEngine as t, SESSION_SEED as u, setBackground as v, sourceFor as y };