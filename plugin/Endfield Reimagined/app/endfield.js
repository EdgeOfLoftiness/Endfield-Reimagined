import { t as __esmMin } from "./rolldown-runtime.js";
import { a as init_signals_core_module, c as A, d as T, l as F, m as init_hooks, n as u, p as d, r as init_signals_module, s as y, t as init_jsxRuntime, v as W, x, y as init_preact } from "./vendor.js";
import { G as init_storage, K as readSetting, q as writeSetting } from "./shell.js";
import { i as init_data$1, n as getJson } from "./screens-profile.js";
import { _ as putMedia, d as background, f as deleteMedia, m as init_background, v as setBackground } from "./theme.js";

function setAssetBase(url) {
	base = url;
}
var base, asset, wallsBase;
function init_assets() {
	return (init_assets = __esmMin((() => {
		base = "";
		asset = (path) => `${base}endfield/${path}`;
		wallsBase = () => `${base}themes/endfield-nocturno/walls/`;
	})))();
}

function setOwnBanner(name) {
	ownBanner.value = name;
	writeSetting(OWN_BANNER_KEY, name);
}
function hash(text) {
	let h = 2166136261;
	for (const ch of text) {
		h ^= ch.codePointAt(0);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}
function assignBanners(seats, previous, names, own = LOCAL_BANNER) {
	const next = new Map();
	const taken = new Set([own]);
	for (const { key, who } of seats) {
		if (who === "\0me") {
			next.set(key, {
				who,
				banner: own
			});
			continue;
		}
		const prev = previous.get(key);
		const banner = prev && prev.who === who && prev.banner && !taken.has(prev.banner) ? prev.banner : void 0;
		next.set(key, {
			who,
			banner
		});
		if (banner) taken.add(banner);
	}
	const free = names.filter((n) => n !== own);
	for (const { key, who } of seats) {
		const seat = next.get(key);
		if (seat.banner || !who || !free.length) continue;
		let i = hash(who) % free.length;
		for (let k = 0; k < free.length && taken.has(free[i]); k++) i = (i + 1) % free.length;
		seat.banner = free[i];
		taken.add(free[i]);
	}
	return next;
}
function useBanners(seats) {
	const [names, setNames] = d([]);
	A(() => {
		let live = true;
		bannerPool().then((l) => live && setNames(l));
		return () => void (live = false);
	}, []);
	const previous = T(new Map());
	const own = names.length && !names.includes(ownBanner.value) ? LOCAL_BANNER : ownBanner.value;
	const next = assignBanners(seats, previous.current, names, own);
	previous.current = next;
	const out = new Map();
	for (const [key, { banner }] of next) if (banner) out.set(key, banner);
	return out;
}
function useNames(puuids, resolve) {
	const [names, setNames] = d(new Map());
	const key = puuids.join("|");
	A(() => {
		let live = true;
		for (const puuid of puuids) resolve(puuid).then((name) => {
			if (live && name) setNames((m) => m.get(puuid) === name ? m : new Map(m).set(puuid, name));
		});
		return () => void (live = false);
	}, [key]);
	return names;
}
var LOCAL_BANNER, OWN_BANNER_KEY, ME, BANNER_ART, storedOwn, ownBanner, bannerUrl, pool, bannerPool;
function init_banners() {
	return (init_banners = __esmMin((() => {
		init_signals_module();
		init_hooks();
		init_data$1();
		init_assets();
		LOCAL_BANNER = "ef-xaihi";
		OWN_BANNER_KEY = "endfield-reimagined.banner";
		ME = "\0me";
		BANNER_ART = {
			"ef-xaihi": "原野香久山",
			"ef-argentflow": "ALZiMi",
			"ef-camille": "起ID无能",
			"ef-ember": "STAR影法师",
			"ef-perlica": "STAR影法师",
			"ef-si": "Maeka",
			faker_1: "zizizi自闭人",
			lny2023: "科学",
			noxus: "MAMAKO"
		};
		storedOwn = () => {
			const value = readSetting(OWN_BANNER_KEY, LOCAL_BANNER);
			return typeof value === "string" && value ? value : LOCAL_BANNER;
		};
		ownBanner = y(storedOwn());
		bannerUrl = (name) => asset(`img/banners/${name}.jpg`);
		pool = null;
		bannerPool = () => pool ??= getJson(asset("img/banners/lista.json")).then((l) => Array.isArray(l) ? l.filter((n) => typeof n === "string") : []);
	})))();
}

var int, compact, dec, pct, big, clock, signed, two, champIcon, profileIcon, isNum;
function init_format() {
	return (init_format = __esmMin((() => {
		int = new Intl.NumberFormat("en");
		compact = new Intl.NumberFormat("en", {
			notation: "compact",
			maximumFractionDigits: 1
		});
		dec = (n, digits = 1) => typeof n === "number" && Number.isFinite(n) ? n.toFixed(digits) : "—";
		pct = (x, digits = 0) => typeof x === "number" && Number.isFinite(x) ? `${(x * 100).toFixed(digits)}%` : "—";
		big = (n) => Math.abs(n) >= 1e4 ? compact.format(n) : int.format(Math.round(n));
		clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
		signed = (n, f = (v) => int.format(v)) => `${n > 0 ? "+" : n < 0 ? "−" : "±"}${f(Math.abs(n))}`;
		two = (i) => String(i).padStart(2, "0");
		champIcon = (id) => `/lol-game-data/assets/v1/champion-icons/${id}.png`;
		profileIcon = (id) => `/lol-game-data/assets/v1/profile-icons/${id}.jpg`;
		isNum = (v) => typeof v === "number" && Number.isFinite(v);
	})))();
}

function useWalls() {
	const [walls, setWalls] = d([]);
	A(() => {
		let live = true;
		wallList().then((l) => live && setWalls(l));
		return () => void (live = false);
	}, []);
	return walls;
}
var THEME_LOBBY_WALL, list, wallList, wallUrl, wallThumb;
function init_walls() {
	return (init_walls = __esmMin((() => {
		init_hooks();
		init_data$1();
		init_assets();
		THEME_LOBBY_WALL = "endfield-16.jpg";
		list = null;
		wallList = () => list ??= getJson(`${wallsBase()}lista.json`).then((l) => Array.isArray(l) ? l : []);
		wallUrl = (file) => `${wallsBase()}${file}`;
		wallThumb = (file) => `${wallsBase()}thumbs/${file}`;
	})))();
}

function currentWall(settings) {
	const entry = settings?.screens?.lobby;
	if (!entry || entry.kind === "none") return { kind: "theme" };
	if (entry.kind === "file" && entry.key.startsWith("ef-wall-")) return {
		kind: "wall",
		file: `${entry.key.slice(8)}.jpg`
	};
	return { kind: "custom" };
}
async function applyWall(file) {
	const settings = background.value;
	const screens = { ...settings.screens };
	const lobby = screens.lobby;
	const prev = lobby?.kind === "file" && lobby.key.startsWith("ef-wall-") ? lobby.key : null;
	if (file) {
		const key = WALL_PREFIX + file.replace(/\.jpg$/i, "");
		const res = await fetch(wallUrl(file));
		const blob = new Blob([await res.arrayBuffer()], { type: "image/jpeg" });
		if (!await putMedia(key, blob)) throw new Error("The background could not be saved");
		screens.lobby = {
			kind: "file",
			key,
			mime: "image/jpeg"
		};
	} else delete screens.lobby;
	setBackground({
		...settings,
		scope: "screens",
		screens
	});
	const next = screens.lobby;
	if (prev && !(next?.kind === "file" && next.key === prev)) deleteMedia(prev);
}
function LobbyTools({ canInvite, inviteLabel, onInvite }) {
	const walls = useWalls();
	const [open, setOpen] = d(false);
	const [opened, setOpened] = d(false);
	const [busy, setBusy] = d(null);
	const box = T(null);
	const current = currentWall(background.value);
	const index = current.kind === "wall" ? walls.findIndex((w) => w.file === current.file) : -1;
	A(() => {
		box.current?.closest("#rlc-root")?.removeAttribute("data-ef-gallery");
	}, []);
	A(() => {
		if (!open) return;
		const root = box.current?.closest("#rlc-root");
		root?.setAttribute("data-ef-gallery", "");
		const onDown = (e) => {
			if (!box.current?.contains(e.target)) setOpen(false);
		};
		const onKey = (e) => {
			if (e.key !== "Escape") return;
			e.stopPropagation();
			setOpen(false);
		};
		document.addEventListener("pointerdown", onDown, true);
		document.addEventListener("keydown", onKey, true);
		return () => {
			root?.removeAttribute("data-ef-gallery");
			document.removeEventListener("pointerdown", onDown, true);
			document.removeEventListener("keydown", onKey, true);
		};
	}, [open]);
	const pick = async (id, file) => {
		if (busy) return;
		setBusy(id);
		try {
			await applyWall(file);
		} catch (err) {
			console.warn("[endfield] lobby background", err);
			window.Toast?.error("Wallpaper could not be applied");
		} finally {
			setBusy(null);
		}
	};
	return u("div", {
		class: "ef-lobby-tools",
		ref: box,
		children: [
			u("button", {
				type: "button",
				class: "ef-tool",
				"data-kind": "invite",
				disabled: !canInvite,
				onClick: onInvite,
				children: [u("b", { children: "+" }), u("span", { children: inviteLabel })]
			}),
			u("button", {
				type: "button",
				class: "ef-tool",
				"data-kind": "wallpaper",
				"aria-label": "Lobby wallpaper",
				"aria-haspopup": "dialog",
				"aria-expanded": open,
				onClick: () => {
					setOpened(true);
					setOpen((o) => !o);
				},
				children: [u("i", {
					class: "ef-tool-thumb",
					style: { backgroundImage: `url("${wallThumb(index >= 0 ? walls[index].file : THEME_LOBBY_WALL)}")` }
				}), u("span", {
					class: "ef-tool-text",
					children: ["Wallpaper", u("small", { children: index >= 0 ? `${two(index + 1)} / ${walls.length}` : current.kind === "custom" ? "CUSTOM" : "THEME" })]
				})]
			}),
			u("div", {
				class: "ef-wp-panel",
				...DIALOG$1,
				"aria-label": "Lobby wallpaper",
				hidden: !open,
				children: [u("p", {
					class: "ef-wp-head",
					children: "LOBBY WALLPAPER  //  ENDFIELD"
				}), u("div", {
					class: "ef-wp-grid",
					children: opened ? u(x, { children: [u("button", {
						type: "button",
						class: "ef-wp-tile",
						"data-default": "",
						"aria-pressed": current.kind === "theme",
						disabled: busy === "default",
						onClick: () => void pick("default", null),
						children: u("span", { children: "THEME" })
					}), walls.map((w, i) => u("button", {
						type: "button",
						class: "ef-wp-tile",
						"data-file": w.file,
						title: `ART ${w.artist}`,
						style: { backgroundImage: `url("${wallThumb(w.file)}")` },
						"aria-pressed": current.kind === "wall" && current.file === w.file,
						disabled: busy === w.file,
						onClick: () => void pick(w.file, w.file),
						children: u("span", { children: two(i + 1) })
					}, w.file))] }) : null
				})]
			})
		]
	});
}
var WALL_PREFIX, DIALOG$1;
function init_LobbyTools() {
	return (init_LobbyTools = __esmMin((() => {
		init_hooks();
		init_background();
		init_format();
		init_walls();
		init_jsxRuntime();
		WALL_PREFIX = "ef-wall-";
		DIALOG$1 = { role: "dialog" };
	})))();
}

function BannerPicker() {
	const [names, setNames] = d([]);
	const [place, setPlace] = d(null);
	const button = T(null);
	const panel = T(null);
	const open = place !== null;
	A(() => {
		let live = true;
		bannerPool().then((l) => live && setNames(l));
		return () => void (live = false);
	}, []);
	A(() => {
		if (!open) return;
		const onDown = (e) => {
			const target = e.target;
			if (!panel.current?.contains(target) && !button.current?.contains(target)) setPlace(null);
		};
		const onKey = (e) => {
			if (e.key !== "Escape") return;
			e.stopPropagation();
			setPlace(null);
		};
		document.addEventListener("pointerdown", onDown, true);
		document.addEventListener("keydown", onKey, true);
		return () => {
			document.removeEventListener("pointerdown", onDown, true);
			document.removeEventListener("keydown", onKey, true);
		};
	}, [open]);
	const toggle = () => {
		if (open) return setPlace(null);
		const r = button.current.getBoundingClientRect();
		const right = Math.max(8, window.innerWidth - r.right);
		setPlace(window.innerHeight - r.bottom >= 392 ? {
			top: r.bottom + 6,
			right
		} : {
			bottom: Math.max(8, window.innerHeight - r.top + 6),
			right
		});
	};
	const current = ownBanner.value;
	const list = open ? u("div", {
		class: "ef-bn-panel",
		ref: panel,
		...DIALOG,
		"aria-label": "Your banner",
		style: {
			top: place.top !== void 0 ? `${place.top}px` : "auto",
			bottom: place.bottom !== void 0 ? `${place.bottom}px` : "auto",
			right: `${place.right}px`
		},
		children: [u("p", {
			class: "ef-wp-head",
			children: "YOUR BANNER  //  ENDFIELD"
		}), u("div", {
			class: "ef-bn-grid",
			children: names.map((name, i) => u("button", {
				type: "button",
				class: "ef-bn-tile",
				"data-banner": name,
				title: BANNER_ART[name] ? `ART ${BANNER_ART[name]}` : void 0,
				style: { backgroundImage: `url("${bannerUrl(name)}")` },
				"aria-pressed": name === current,
				onClick: () => {
					setOwnBanner(name);
					setPlace(null);
				},
				children: u("span", { children: two(i + 1) })
			}, name))
		})]
	}) : null;
	const root = typeof document !== "undefined" ? document.getElementById("rlc-root") : null;
	return u(x, { children: [u("button", {
		ref: button,
		type: "button",
		class: "ef-bn-button",
		"aria-label": "Change your banner",
		title: "Change your banner",
		"aria-haspopup": "dialog",
		"aria-expanded": open,
		onClick: toggle,
		children: u("svg", {
			viewBox: "0 0 16 16",
			"aria-hidden": "true",
			children: [u("rect", {
				x: "2.5",
				y: "1.5",
				width: "8",
				height: "11"
			}), u("path", { d: "M13.5 4.5v10h-8" })]
		})
	}), list && root ? W(list, root) : list] });
}
var DIALOG;
function init_BannerPicker() {
	return (init_BannerPicker = __esmMin((() => {
		init_preact();
		init_hooks();
		init_format();
		init_banners();
		init_jsxRuntime();
		DIALOG = { role: "dialog" };
	})))();
}

function opggRegion() {
	regionPromise ??= getJson("/riotclient/region-locale").then((r) => {
		const id = String(r?.region ?? "").toLowerCase();
		return id ? REGION[id] ?? id.replace(/\d+$/, "") : null;
	});
	return regionPromise;
}
function seasons() {
	seasonsPromise ??= getJson(`${SUMMONER}/meta/seasons`).then((j) => new Map((j?.data ?? []).map((s) => [s.id, `${s.display_value}${s.split ? ` S${s.split}` : ""}`])));
	return seasonsPromise;
}
async function opggMeta() {
	const region = await opggRegion();
	if (!region) return null;
	if (!metaPromises.has(region)) metaPromises.set(region, getJson(`${CHAMPION}/${region}/champions/ranked`).then((j) => {
		const map = new Map();
		for (const c of j?.data ?? []) {
			const pos = (c.positions ?? []).slice().sort((a, b) => (b.stats?.play ?? 0) - (a.stats?.play ?? 0))[0];
			const st = pos?.stats ?? c.average_stats;
			if (!st) continue;
			map.set(c.id, {
				position: pos?.name ?? null,
				tier: (pos?.stats?.tier_data ?? c.average_stats?.tier_data)?.tier ?? null,
				rate: st.win_rate ?? null,
				pick: st.pick_rate ?? null
			});
		}
		return map.size ? {
			patch: j?.meta?.version ?? null,
			map
		} : null;
	}));
	return metaPromises.get(region);
}
async function findAccount(puuid) {
	const [summ, region] = await Promise.all([getJson(`/lol-summoner/v2/summoners/puuid/${encodeURIComponent(puuid)}`), opggRegion()]);
	if (!summ?.gameName || !summ.tagLine || !region) return null;
	const who = (await getJson(`${SUMMONER}/v3/${region}/summoners?riot_id=${encodeURIComponent(`${summ.gameName}#${summ.tagLine}`)}`))?.data?.find((s) => same(s.game_name, summ.gameName) && same(s.tagline, summ.tagLine));
	if (!who?.summoner_id) return null;
	const [summary, names] = await Promise.all([getJson(`${SUMMONER}/${region}/summoners/${encodeURIComponent(who.summoner_id)}/summary`), seasons()]);
	const s = summary?.data?.summoner;
	return s ? {
		region,
		id: who.summoner_id,
		summary: s,
		names
	} : null;
}
function opggAccount(puuid) {
	const hit = accounts.get(puuid);
	if (hit && Date.now() - hit.at < CACHE_MS$1) return hit.promise;
	const promise = findAccount(puuid).catch(() => null);
	accounts.set(puuid, {
		at: Date.now(),
		promise
	});
	return promise;
}
async function opggProfile(puuid) {
	const hit = cache$1.get(puuid);
	if (hit && Date.now() - hit.at < CACHE_MS$1) return hit.data;
	const account = await opggAccount(puuid);
	if (!account) return null;
	const { summary: s, names } = account;
	const league = (type) => {
		const l = s.league_stats?.find((x) => x.game_type === type);
		if (!l) return null;
		const wins = l.win ?? 0;
		const losses = l.lose ?? 0;
		const games = wins + losses;
		return {
			tier: l.tier_info?.tier ?? null,
			division: l.tier_info?.division ?? null,
			lp: l.tier_info?.lp ?? null,
			wins,
			losses,
			games,
			rate: games ? Math.round(wins / games * 100) : null,
			hot: !!l.is_hot_streak
		};
	};
	const mc = s.most_champions;
	const data = {
		updated: s.updated_at ? Date.parse(s.updated_at) : null,
		season: (mc?.season_id !== void 0 ? names.get(mc.season_id) : void 0) ?? null,
		solo: league("SOLORANKED"),
		flex: league("FLEXRANKED"),
		past: (s.previous_seasons ?? []).map((p) => ({
			label: names.get(p.season_id) ?? `#${p.season_id}`,
			tier: p.tier_info?.tier ?? null,
			division: p.tier_info?.division ?? null
		})).filter((p) => p.tier).slice(0, 4),
		champs: (mc?.champion_stats ?? []).filter((c) => c.play > 0).map((c) => ({
			id: c.id,
			games: c.play,
			wins: c.win,
			rate: Math.round(c.win / c.play * 100),
			kda: (c.kill + c.assist) / Math.max(1, c.death),
			csMin: (c.minion_kill + c.neutral_minion_kill) / Math.max(1, c.game_length_second / 60),
			opScore: c.op_score ? c.op_score / c.play : null
		})).sort((a, b) => b.games - a.games)
	};
	cache$1.set(puuid, {
		at: Date.now(),
		data
	});
	return data;
}
function readGame(g, puuid, summonerId) {
	const all = g.participants ?? [];
	const me = all.find((p) => p.summoner?.puuid === puuid) ?? all.find((p) => p.summoner?.summoner_id === summonerId);
	if (!me?.stats || g.is_remake) return null;
	const team = all.filter((p) => p.team_key === me.team_key);
	const total = (key) => team.reduce((t, p) => t + (p.stats?.[key] ?? 0), 0);
	const s = me.stats;
	const convOf = (p) => {
		const taken = p.stats?.total_damage_taken ?? 0;
		return taken > 0 ? (p.stats?.total_damage_dealt_to_champions ?? 0) / taken : null;
	};
	const conv = convOf(me);
	const convs = all.map(convOf).filter((v) => v !== null);
	const tier = g.average_tier_info?.tier;
	return {
		id: g.id,
		created: Date.parse(g.created_at),
		minutes: Math.max(1, g.game_length_second / 60),
		win: s.result === "WIN",
		champ: me.champion_id,
		position: me.position ?? null,
		kp: share((s.kill ?? 0) + (s.assist ?? 0), total("kill")),
		dmgShare: share(s.total_damage_dealt_to_champions, total("total_damage_dealt_to_champions")),
		goldShare: share(s.gold_earned, total("gold_earned")),
		visionShare: share(s.vision_score, total("vision_score")),
		takenShare: share(s.total_damage_taken, total("total_damage_taken")),
		deathShare: share(s.death, total("death")),
		conv,
		convRank: conv === null ? null : 1 + convs.filter((v) => v > conv).length,
		lobbyConv: convs.length ? convs.reduce((t, v) => t + v, 0) / convs.length : null,
		opScore: s.op_score ?? null,
		opRank: s.op_score_rank ?? null,
		best: !!s.is_opscore_max_in_team,
		laneScore: s.lane_score ?? null,
		keyword: s.keyword ?? null,
		early: s.op_score_timeline_analysis?.left ?? null,
		late: s.op_score_timeline_analysis?.right ?? null,
		lpChange: typeof me.tier_diff?.lp_change === "number" ? me.tier_diff.lp_change : null,
		after: me.tier_diff?.after?.tier && typeof me.tier_diff.after.lp === "number" ? {
			tier: me.tier_diff.after.tier,
			division: me.tier_diff.after.division ?? null,
			lp: me.tier_diff.after.lp
		} : null,
		avgTier: tier ? {
			tier,
			division: g.average_tier_info?.division ?? null
		} : null
	};
}
async function loadSolo(puuid) {
	const account = await opggAccount(puuid);
	if (!account) return null;
	const { region, id, summary: s, names } = account;
	const base = `${SUMMONER}/${region}/summoners/${encodeURIComponent(id)}`;
	const seasonId = s.most_champions?.season_id;
	const champsReq = seasonId !== void 0 ? getJson(`${base}/most-champions/rank?game_type=SOLORANKED&season_id=${seasonId}`) : Promise.resolve(null);
	const games = [];
	let endedAt = null;
	for (let page = 0; page < 2; page++) {
		const r = await getJson(`${base}/games?limit=20&game_type=soloranked&hl=en_US${endedAt ? `&ended_at=${encodeURIComponent(endedAt)}` : ""}`);
		const list = r?.data ?? [];
		for (const g of list) {
			if (g.queue_id !== void 0 && g.queue_id !== 420) continue;
			const read = readGame(g, puuid, id);
			if (read && !games.some((x) => x.id === read.id)) games.push(read);
		}
		endedAt = r?.meta?.last_game_created_at ?? null;
		if (list.length < 20 || !endedAt) break;
	}
	const season = await champsReq;
	const l = s.league_stats?.find((x) => x.game_type === "SOLORANKED");
	const wins = l?.win ?? 0;
	const losses = l?.lose ?? 0;
	return {
		updated: s.updated_at ? Date.parse(s.updated_at) : null,
		season: (seasonId !== void 0 ? names.get(seasonId) : void 0) ?? null,
		league: l ? {
			tier: l.tier_info?.tier ?? null,
			division: l.tier_info?.division ?? null,
			lp: l.tier_info?.lp ?? null,
			wins,
			losses,
			games: wins + losses,
			rate: wins + losses ? Math.round(wins / (wins + losses) * 100) : null,
			hot: !!l.is_hot_streak
		} : null,
		past: (s.previous_seasons ?? []).map((p) => ({
			label: names.get(p.season_id) ?? `#${p.season_id}`,
			tier: p.tier_info?.tier ?? null,
			division: p.tier_info?.division ?? null,
			lp: p.tier_info?.lp ?? null
		})).filter((p) => p.tier),
		champs: (season?.data?.champion_stats ?? []).filter((c) => c.play > 0).map((c) => {
			const minutes = Math.max(1, c.game_length_second / 60);
			return {
				id: c.id,
				games: c.play,
				wins: c.win,
				kda: (c.kill + c.assist) / Math.max(1, c.death),
				csMin: (c.minion_kill + c.neutral_minion_kill) / minutes,
				dmgMin: (c.damage_dealt_to_champions ?? 0) / minutes,
				opScore: c.op_score ? c.op_score / c.play : null
			};
		}).sort((a, b) => b.games - a.games || b.wins - a.wins),
		championGames: season?.data?.play ?? 0,
		games: games.sort((a, b) => b.created - a.created)
	};
}
function opggSolo(puuid) {
	const hit = soloCache.get(puuid);
	if (hit && Date.now() - hit.at < CACHE_MS$1) return hit.promise;
	const promise = loadSolo(puuid).catch(() => null);
	soloCache.set(puuid, {
		at: Date.now(),
		promise
	});
	return promise;
}
var SUMMONER, CHAMPION, CACHE_MS$1, REGION, same, regionPromise, seasonsPromise, metaPromises, cache$1, accounts, OPGG_GAME_PAGES, soloCache, share;
function init_opgg() {
	return (init_opgg = __esmMin((() => {
		init_data$1();
		SUMMONER = "https://lol-api-summoner.op.gg/api";
		CHAMPION = "https://lol-api-champion.op.gg/api";
		CACHE_MS$1 = 6e5;
		REGION = {
			la1: "lan",
			la2: "las",
			oc1: "oce",
			eun1: "eune",
			sg2: "sea",
			ph2: "sea",
			th2: "sea",
			tw2: "tw",
			vn2: "vn"
		};
		same = (a, b) => (a ?? "").toLowerCase() === (b ?? "").toLowerCase();
		regionPromise = null;
		seasonsPromise = null;
		metaPromises = new Map();
		cache$1 = new Map();
		accounts = new Map();
		OPGG_GAME_PAGES = 2;
		soloCache = new Map();
		share = (mine, total) => typeof mine === "number" && total > 0 ? mine / total : null;
	})))();
}

function cached(kind, puuid, url) {
	const key = `${kind}:${puuid}`;
	const hit = cache.get(key);
	if (hit && Date.now() - hit.at < CACHE_MS) return hit.promise;
	const promise = getJson(url);
	cache.set(key, {
		at: Date.now(),
		promise
	});
	return promise;
}
function meIn(game, puuid) {
	const id = game.participantIdentities?.find((p) => p.player?.puuid === puuid)?.participantId ?? game.participants?.[0]?.participantId;
	return game.participants?.find((p) => p.participantId === id) ?? game.participants?.[0];
}
async function dossier(puuid, prefs, lite = false) {
	const enc = encodeURIComponent(puuid);
	const [history, mastery, names, op, meta] = await Promise.all([
		cached("history", puuid, `/lol-match-history/v1/products/lol/${enc}/matches`),
		lite ? null : cached("mastery", puuid, `/lol-champion-mastery/v1/${enc}/champion-mastery`),
		champions(),
		prefs.opgg ? opggProfile(puuid).catch(() => null) : null,
		prefs.opgg && !lite ? opggMeta().catch(() => null) : null
	]);
	const allowed = QUEUES[prefs.queue] ?? null;
	const rows = (history?.games?.games ?? []).filter((g) => (g.gameDuration ?? 0) >= REMAKE_SECONDS && (!allowed || allowed.includes(g.queueId ?? -1))).slice(0, prefs.games).map((g) => {
		const p = meIn(g, puuid);
		return {
			champ: p?.championId ?? 0,
			win: p?.stats?.win === true,
			k: stat(p, "kills"),
			d: stat(p, "deaths"),
			a: stat(p, "assists"),
			cs: stat(p, "totalMinionsKilled") + stat(p, "neutralMinionsKilled"),
			min: Math.max(1, (g.gameDuration ?? 0) / 60)
		};
	});
	const sum = (f) => rows.reduce((t, r) => t + f(r), 0);
	const wins = sum((r) => r.win ? 1 : 0);
	const byChamp = new Map();
	for (const r of rows) {
		const c = byChamp.get(r.champ) ?? {
			id: r.champ,
			games: 0,
			wins: 0,
			k: 0,
			d: 0,
			a: 0
		};
		c.games++;
		c.wins += r.win ? 1 : 0;
		c.k += r.k;
		c.d += r.d;
		c.a += r.a;
		byChamp.set(r.champ, c);
	}
	const nameOf = (id) => names.get(id) ?? `#${id}`;
	return {
		record: rows.length ? {
			games: rows.length,
			wins,
			losses: rows.length - wins,
			rate: Math.round(wins / rows.length * 100),
			kda: kda(sum((r) => r.k), sum((r) => r.d), sum((r) => r.a)),
			csMin: sum((r) => r.cs) / sum((r) => r.min),
			form: rows.map((r) => r.win).reverse()
		} : null,
		top: (Array.isArray(mastery) ? mastery : []).slice().sort((x, y) => y.championPoints - x.championPoints).slice(0, 3).map((m) => ({
			id: m.championId,
			name: nameOf(m.championId),
			level: m.championLevel,
			points: m.championPoints
		})),
		recent: [...byChamp.values()].sort((x, y) => y.games - x.games || y.wins - x.wins).slice(0, 3).map((c) => ({
			id: c.id,
			name: nameOf(c.id),
			games: c.games,
			wins: c.wins,
			rate: Math.round(c.wins / c.games * 100),
			kda: kda(c.k, c.d, c.a)
		})),
		op: op && {
			...op,
			champs: op.champs.slice(0, 3).map((c) => ({
				...c,
				name: nameOf(c.id)
			}))
		},
		meta
	};
}
var REMAKE_SECONDS, CACHE_MS, QUEUES, cache, championsPromise, champions, stat, kda;
function init_data() {
	return (init_data = __esmMin((() => {
		init_data$1();
		init_opgg();
		REMAKE_SECONDS = 300;
		CACHE_MS = 18e4;
		QUEUES = {
			all: null,
			ranked: [420, 440],
			normal: [
				400,
				430,
				480,
				490
			],
			aram: [450, 2400]
		};
		cache = new Map();
		championsPromise = null;
		champions = () => championsPromise ??= getJson("/lol-game-data/assets/v1/champion-summary.json").then((list) => new Map((Array.isArray(list) ? list : []).map((c) => [c.id, c.name])));
		stat = (p, key) => Number(p?.stats?.[key] ?? 0);
		kda = (k, d, a) => (k + a) / Math.max(1, d);
	})))();
}

function ago(ms, now = Date.now()) {
	if (!ms) return "";
	const min = Math.max(0, Math.round((now - ms) / 6e4));
	return min < 60 ? `${min}M AGO` : min < 1440 ? `${Math.round(min / 60)}H AGO` : `${Math.round(min / 1440)}D AGO`;
}
function Scan({ label }) {
	return u("p", {
		class: "ef-dos-scan",
		children: [
			label,
			u("i", {}),
			u("i", {}),
			u("i", {})
		]
	});
}
function Form({ record, range }) {
	return u("div", {
		class: "ef-dos-form",
		"aria-label": "Last games, oldest to newest",
		title: range,
		children: record.form.map((win, i) => u("i", { "data-win": String(win) }, i))
	});
}
function Flex({ flex }) {
	return u("p", {
		class: "ef-dos-sub",
		children: [u("b", { children: "FLEX" }), ` ${flex.wins}W ${flex.losses}L · ${flex.rate}% · ${tierShort(flex)}`]
	});
}
function RecordPlate({ data, queue }) {
	const r = data.record;
	const op = data.op;
	const range = rangeOf(r, queue);
	const form = r ? u(Form, {
		record: r,
		range
	}) : null;
	const solo = op?.solo?.games ? op.solo : null;
	if (op && solo) {
		const updated = op.updated ? ago(op.updated) : "";
		return u(x, { children: [
			u("h4", { children: [`SEASON ${op.season ?? ""} `, u("small", {
				title: `op.gg${updated ? ` · updated ${updated.toLowerCase()}` : ""}`,
				children: `OP.GG${updated ? ` · ${updated}` : ""}`
			})] }),
			u("div", {
				class: "ef-dos-big",
				children: [u("b", { children: [solo.rate, u("i", { children: "%" })] }), u("span", { children: `SOLO / DUO${solo.hot ? " · HOT STREAK" : ""}` })]
			}),
			u("dl", {
				class: "ef-dos-stats",
				children: [
					u("div", { children: [u("dt", { children: "W / L" }), u("dd", { children: [
						solo.wins,
						u("i", { children: "/" }),
						solo.losses
					] })] }),
					u("div", { children: [u("dt", { children: "GAMES" }), u("dd", { children: solo.games })] }),
					u("div", {
						"data-tier": solo.tier ?? "",
						children: [u("dt", { children: tierLong(solo) }), u("dd", { children: [`${solo.lp ?? 0} `, u("i", { children: "LP" })] })]
					})
				]
			}),
			op.flex?.games ? u(Flex, { flex: op.flex }) : null,
			op.past.length ? u("p", {
				class: "ef-dos-past",
				children: op.past.map((p, i) => u("span", {
					"data-tier": p.tier ?? "",
					children: [u("small", { children: p.label }), tierShort(p)]
				}, i))
			}) : null,
			form
		] });
	}
	return u(x, { children: [u("h4", { children: ["FIELD RECORD ", u("small", { children: range })] }), r ? u(x, { children: [
		u("div", {
			class: "ef-dos-big",
			children: [u("b", { children: [r.rate, u("i", { children: "%" })] }), u("span", { children: "WIN RATE" })]
		}),
		u("dl", {
			class: "ef-dos-stats",
			children: [
				u("div", { children: [u("dt", { children: "W / L" }), u("dd", { children: [
					r.wins,
					u("i", { children: "/" }),
					r.losses
				] })] }),
				u("div", { children: [u("dt", { children: "KDA" }), u("dd", { children: dec(r.kda) })] }),
				u("div", { children: [u("dt", { children: "CS / MIN" }), u("dd", { children: dec(r.csMin) })] })
			]
		}),
		form
	] }) : u(Empty, { label: "NO FIELD DATA" })] });
}
function DossierPanels({ data, queue }) {
	const range = rangeOf(data.record, queue);
	const meta = data.meta?.map;
	const season = data.op?.champs?.length ? data.op.champs : null;
	const rows = season ?? data.recent;
	return u(x, { children: [
		u("section", {
			class: "ef-dos-panel",
			"data-kind": "record",
			children: u(RecordPlate, {
				data,
				queue
			})
		}),
		u("section", {
			class: "ef-dos-panel",
			"data-kind": "top",
			children: [u("h4", { children: ["TOP OPERATORS ", u("small", { children: data.meta?.patch ? `MASTERY · PATCH ${data.meta.patch}` : "MASTERY" })] }), u("div", {
				class: "ef-dos-ops",
				children: data.top.length ? data.top.map((c, i) => {
					const m = meta?.get(c.id);
					return u("figure", {
						class: "ef-dos-op",
						children: [u("span", {
							class: "ef-dos-op-art",
							style: { backgroundImage: `url('${champIcon(c.id)}')` },
							children: u("em", { children: two(i + 1) })
						}), u("figcaption", { children: [
							u("b", { children: c.name }),
							u("small", { children: `M${c.level} · ${compact.format(c.points)}` }),
							m ? u("small", {
								class: "ef-dos-meta",
								children: [u("b", {
									"data-tier": String(m.tier),
									children: metaTier(m.tier)
								}), ` ${(m.position && POS[m.position]) ?? ""} ${pct(m.rate, 1)}`]
							}) : null
						] })]
					}, c.id);
				}) : u(Empty, { label: "NO MASTERY DATA" })
			})]
		}),
		u("section", {
			class: "ef-dos-panel",
			"data-kind": "recent",
			children: [u("h4", { children: [season ? "SEASON OPERATORS " : "RECENT OPERATORS ", u("small", { children: season ? "RANKED · OP.GG" : range })] }), u("ul", {
				class: "ef-dos-list",
				children: rows.length ? rows.map((c) => u("li", { children: [
					u("img", {
						src: champIcon(c.id),
						alt: ""
					}),
					u("span", {
						class: "ef-dos-name",
						children: [u("b", { children: c.name }), u("small", { children: `${c.games}G · ${dec(c.kda)} KDA${season ? ` · ${dec(c.csMin)} CS` : ""}` })]
					}),
					u("span", {
						class: "ef-dos-rate",
						children: [u("b", { children: `${c.rate}%` }), u("i", { style: { "--w": `${c.rate}%` } })]
					})
				] }, c.id)) : u(Empty, { label: "NO RECENT GAMES" })
			})]
		})
	] });
}
var TIER_SHORT, APEX, POS, tierShort, tierLong, metaTier, rangeOf, Empty;
function init_Dossier() {
	return (init_Dossier = __esmMin((() => {
		init_format();
		init_jsxRuntime();
		TIER_SHORT = {
			IRON: "I",
			BRONZE: "B",
			SILVER: "S",
			GOLD: "G",
			PLATINUM: "P",
			EMERALD: "E",
			DIAMOND: "D",
			MASTER: "M",
			GRANDMASTER: "GM",
			CHALLENGER: "C"
		};
		APEX = new Set([
			"MASTER",
			"GRANDMASTER",
			"CHALLENGER"
		]);
		POS = {
			TOP: "TOP",
			JUNGLE: "JNG",
			MID: "MID",
			ADC: "ADC",
			SUPPORT: "SUP"
		};
		tierShort = (t) => t?.tier ? `${TIER_SHORT[t.tier] ?? t.tier}${APEX.has(t.tier) || !t.division ? "" : t.division}` : "—";
		tierLong = (t) => t?.tier ? `${t.tier}${APEX.has(t.tier) || !t.division ? "" : ` ${[
			"",
			"I",
			"II",
			"III",
			"IV"
		][t.division] ?? t.division}`}` : "UNRANKED";
		metaTier = (t) => t === 0 ? "OP" : typeof t === "number" && Number.isFinite(t) ? `T${t}` : "";
		rangeOf = (r, queue) => r ? `LAST ${r.games}${queue === "all" ? "" : ` · ${queue.toUpperCase()}`}` : "";
		Empty = ({ label }) => u("p", {
			class: "ef-dos-empty",
			children: label
		});
	})))();
}

function profilePrefs() {
	if (!stored.value) {
		const saved = readSetting(PROFILE_PREFS_KEY, null);
		stored.value = {
			...DEFAULT_PROFILE_PREFS,
			...isRecord(saved) ? saved : {}
		};
	}
	return stored.value;
}
function setProfilePrefs(patch) {
	stored.value = {
		...profilePrefs(),
		...patch
	};
	writeSetting(PROFILE_PREFS_KEY, stored.value);
}
var PROFILE_PREFS_KEY, DEFAULT_PROFILE_PREFS, isRecord, stored;
function init_prefs() {
	return (init_prefs = __esmMin((() => {
		init_signals_module();
		PROFILE_PREFS_KEY = "endfield-reimagined.profile";
		DEFAULT_PROFILE_PREFS = {
			bg: null,
			callsign: "",
			data: true,
			games: 20,
			queue: "all",
			ghost: true,
			opgg: true
		};
		isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
		stored = y(null);
	})))();
}

function place(pop, col, lobby) {
	const host = (pop.offsetParent ?? lobby).getBoundingClientRect();
	const card = col.getBoundingClientRect();
	const w = pop.offsetWidth;
	const h = pop.offsetHeight;
	const gap = 12;
	const edge = 8;
	let side = "top";
	let x = card.left + card.width / 2 - w / 2;
	let y = card.top - gap - h;
	if (y < host.top + edge) {
		const stage = col.parentElement.getBoundingClientRect();
		const fitsRight = card.right + gap + w <= host.right - edge;
		const fitsLeft = card.left - gap - w >= host.left + edge;
		const outer = card.left + card.width / 2 >= stage.left + stage.width / 2 ? "right" : "left";
		side = (outer === "right" ? fitsRight : fitsLeft) ? outer : outer === "right" ? "left" : "right";
		x = side === "right" ? card.right + gap : card.left - gap - w;
		y = card.top + Math.min(card.height, 260) / 2 - h / 2;
	}
	x = Math.min(Math.max(x, host.left + edge), host.right - edge - w);
	y = Math.min(Math.max(y, host.top + edge), host.bottom - edge - h);
	pop.dataset.side = side;
	pop.style.left = `${Math.round(x - host.left)}px`;
	pop.style.top = `${Math.round(y - host.top)}px`;
	const notch = side === "top" ? card.left + card.width / 2 - x : card.top + Math.min(card.height, 260) / 2 - y;
	pop.style.setProperty("--ef-notch", `${Math.round(Math.min(Math.max(notch, 18), (side === "top" ? w : h) - 18))}px`);
}
function PlatePeek({ lobby }) {
	const pop = T(null);
	const current = T(null);
	const token = T(0);
	const [shown, setShown] = d(null);
	const shownRef = T(shown);
	shownRef.current = shown;
	const reposition = () => {
		const el = pop.current;
		const col = current.current;
		if (el && col && lobby.current && shownRef.current) place(el, col, lobby.current);
	};
	const hide = () => {
		token.current++;
		current.current = null;
		setShown(null);
	};
	const show = (col) => {
		const puuid = peekOf(col);
		if (!puuid) return hide();
		const wasOpen = shownRef.current !== null;
		current.current = col;
		if (wasOpen && shownRef.current.puuid === puuid) return reposition();
		const my = ++token.current;
		const hit = plates.get(puuid);
		if (hit && Date.now() - hit.at < PLATE_MS) return setShown({
			puuid,
			state: "ready",
			data: hit.data
		});
		setShown({
			puuid,
			state: "loading"
		});
		dossier(puuid, profilePrefs(), true).then((data) => {
			plates.set(puuid, {
				at: Date.now(),
				data
			});
			if (my === token.current) setShown({
				puuid,
				state: "ready",
				data
			});
		}).catch((err) => {
			console.warn("[endfield] lobby preview", err);
			if (my === token.current) setShown({
				puuid,
				state: "empty"
			});
		});
	};
	A(() => {
		const host = lobby.current;
		if (!host) return;
		let hovered = null;
		let timer;
		const onOver = (ev) => {
			const col = ev.target?.closest?.(COL) ?? null;
			if (col === hovered) return;
			hovered = col;
			clearTimeout(timer);
			if (!col) return hide();
			if (shownRef.current) return show(col);
			timer = setTimeout(() => hovered === col && show(col), HOVER_MS);
		};
		const onLeave = () => {
			hovered = null;
			clearTimeout(timer);
			hide();
		};
		const onDown = () => {
			clearTimeout(timer);
			hide();
		};
		host.addEventListener("pointerover", onOver);
		host.addEventListener("pointerleave", onLeave);
		host.addEventListener("pointerdown", onDown, true);
		return () => {
			clearTimeout(timer);
			host.removeEventListener("pointerover", onOver);
			host.removeEventListener("pointerleave", onLeave);
			host.removeEventListener("pointerdown", onDown, true);
		};
	}, []);
	A(() => {
		const el = pop.current;
		if (!el || typeof ResizeObserver === "undefined") return;
		const ro = new ResizeObserver(() => reposition());
		ro.observe(el);
		return () => ro.disconnect();
	}, []);
	F(() => {
		const col = current.current;
		if (!shown || !col) return;
		if (!col.isConnected || col.dataset.empty === "true" || !col.offsetParent) return hide();
		if (peekOf(col) !== shown.puuid) return show(col);
		reposition();
		let live = true;
		const moving = col.getAnimations?.().filter((a) => a.playState === "running") ?? [];
		if (moving.length) Promise.all(moving.map((a) => a.finished)).then(() => live && reposition(), () => {});
		document.fonts?.ready.then(() => live && reposition());
		const id = setTimeout(reposition, SETTLE_MS);
		return () => {
			live = false;
			clearTimeout(id);
		};
	});
	return u("div", {
		class: "ef-plate-pop",
		role: "tooltip",
		hidden: !shown,
		"data-state": shown?.state,
		ref: pop,
		children: u("section", {
			class: "ef-dos-panel",
			"data-kind": "record",
			children: shown?.state === "ready" ? u(RecordPlate, {
				data: shown.data,
				queue: profilePrefs().queue
			}) : shown?.state === "empty" ? u(Empty, { label: "NO SIGNAL" }) : shown ? u(Scan, { label: "SCANNING FIELD DATA" }) : null
		})
	});
}
var HOVER_MS, PLATE_MS, SETTLE_MS, COL, plates, peekOf;
function init_PlatePeek() {
	return (init_PlatePeek = __esmMin((() => {
		init_hooks();
		init_data();
		init_Dossier();
		init_prefs();
		init_jsxRuntime();
		HOVER_MS = 220;
		PLATE_MS = 18e4;
		SETTLE_MS = 600;
		COL = ".rlc-stage > .rlc-col:not([data-empty='true'])";
		plates = new Map();
		peekOf = (col) => col?.dataset.efPeek || null;
	})))();
}

function useFlip(host) {
	const positions = T(new WeakMap());
	const roster = T(null);
	const flip = () => {
		const lobby = host.current;
		if (!lobby) return;
		const visible = [...lobby.querySelectorAll(":scope > .rlc-stage > .rlc-col")].filter((col) => col.offsetParent);
		const prev = roster.current;
		const changed = !prev || prev.length !== visible.length || visible.some((col, i) => prev[i] !== col);
		roster.current = visible;
		const animate = changed && !!prev && !motionOff(lobby);
		for (const col of visible) {
			const now = {
				x: col.offsetLeft,
				y: col.offsetTop
			};
			const before = positions.current.get(col);
			positions.current.set(col, now);
			if (!animate || !before) continue;
			const dx = before.x - now.x;
			const dy = before.y - now.y;
			if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
			col.animate?.([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }], {
				duration: FLIP_MS,
				easing: EASING
			});
		}
	};
	F(flip);
	A(() => {
		window.addEventListener("resize", flip);
		return () => window.removeEventListener("resize", flip);
	}, []);
}
var FLIP_MS, EASING, motionOff;
function init_useFlip() {
	return (init_useFlip = __esmMin((() => {
		init_hooks();
		FLIP_MS = 560;
		EASING = "cubic-bezier(.16, 1, .3, 1)";
		motionOff = (el) => el.closest("#rlc-root")?.dataset.motion === "off";
	})))();
}

var _00_base_default;
function init__00_base() {
	return (init__00_base = __esmMin((() => {
		_00_base_default = "\n@font-face {\n  font-family: 'Urbanist Variable';\n  font-style: normal;\n  font-weight: 100 900;\n  font-display: swap;\n  src: url('fonts/urbanist-latin-wght-normal.woff2') format('woff2-variations'),\n       url('fonts/urbanist-latin-wght-normal.woff2') format('woff2');\n  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;\n}\n@font-face {\n  font-family: 'Urbanist Variable';\n  font-style: normal;\n  font-weight: 100 900;\n  font-display: swap;\n  src: url('fonts/urbanist-latin-ext-wght-normal.woff2') format('woff2-variations'),\n       url('fonts/urbanist-latin-ext-wght-normal.woff2') format('woff2');\n  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;\n}\n@font-face {\n  font-family: 'Archivo Variable';\n  font-style: normal;\n  font-weight: 100 900;\n  font-stretch: 62% 125%;\n  font-display: swap;\n  src: url('fonts/archivo-latin-wdth-normal.woff2') format('woff2-variations'),\n       url('fonts/archivo-latin-wdth-normal.woff2') format('woff2');\n  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;\n}\n@font-face {\n  font-family: 'Archivo Variable';\n  font-style: normal;\n  font-weight: 100 900;\n  font-stretch: 62% 125%;\n  font-display: swap;\n  src: url('fonts/archivo-latin-ext-wdth-normal.woff2') format('woff2-variations'),\n       url('fonts/archivo-latin-ext-wdth-normal.woff2') format('woff2');\n  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;\n}\n\n$R {\n  --ef-ink:            #0a0a1a;\n  --ef-night:          #0b1426;\n  --ef-panel:          rgba(11, 20, 38, .94);\n  --ef-panel-soft:     rgba(11, 20, 38, .72);\n  --ef-surface-1:      rgba(19, 33, 59, .86);\n  --ef-surface-2:      rgba(27, 43, 72, .92);\n  --ef-surface-hover:  rgba(39, 55, 88, .94);\n\n  --ef-fg:             #efe1d6;\n  --ef-fg-muted:       #b59ca2;\n  --ef-fg-subtle:      #9a92a8;\n\n  --ef-border:         rgba(239, 225, 214, .11);\n  --ef-border-strong:  rgba(239, 225, 214, .27);\n\n  --ef-signal:         #b8296a;\n  --ef-signal-hi:      #c9367a;\n  --ef-signal-soft:    rgba(184, 41, 106, .22);\n  --ef-accent:         #e0709a;\n  --ef-accent-text:    #e88aa9;\n  --ef-slate:          #314e6c;\n  --ef-slate-lt:       #6f9cc4;\n  --ef-gold:           #d8b26a;\n  --ef-peri:           #8f8de0;\n\n  --ef-grid:           rgba(111, 156, 196, .06);\n  --ef-tick:           rgba(239, 225, 214, .27);\n  --ef-mark:           rgba(239, 225, 214, .42);\n  --ef-hatch-dark:     repeating-linear-gradient(-45deg, rgba(10, 10, 26, .18) 0 1px, transparent 1px 5px);\n  --ef-hatch-light:    repeating-linear-gradient(-45deg, rgba(239, 225, 214, .07) 0 1px, transparent 1px 6px);\n  --ef-hatch-signal:   repeating-linear-gradient(-45deg, rgba(224, 112, 154, .30) 0 1px, transparent 1px 6px);\n  --ef-chroma:         linear-gradient(90deg, var(--ef-signal) 0 33.3%, var(--ef-peri) 33.3% 66.6%, var(--ef-gold) 66.6% 100%);\n  --ef-mask-arrow:     url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 46 24'%3E%3Cpath fill-rule='evenodd' d='M0 0h46v24H0z M27.6 5 39 16.4V8h2v12H29v-2h8.6L26.2 6.4z'/%3E%3C/svg%3E\");\n  --ef-crop-mark:\n    linear-gradient(var(--ef-mark), var(--ef-mark)) left top / 10px 1px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) left top / 1px 10px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) right top / 10px 1px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) right top / 1px 10px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) left bottom / 10px 1px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) left bottom / 1px 10px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) right bottom / 10px 1px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) right bottom / 1px 10px no-repeat;\n  --ef-crop-accent:\n    linear-gradient(var(--ef-accent), var(--ef-accent)) left top / 14px 2px no-repeat,\n    linear-gradient(var(--ef-accent), var(--ef-accent)) left top / 2px 14px no-repeat,\n    linear-gradient(var(--ef-accent), var(--ef-accent)) right bottom / 14px 2px no-repeat,\n    linear-gradient(var(--ef-accent), var(--ef-accent)) right bottom / 2px 14px no-repeat;\n  --ef-ruler:\n    repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 40px) left bottom / 100% 7px no-repeat,\n    repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 8px) left bottom / 100% 3px no-repeat;\n\n  --ef-wide:           'Archivo Variable', 'Segoe UI', sans-serif;\n  --ef-sweep:          .28s cubic-bezier(.16, 1, .3, 1);\n\n  --rlc-color-sheen:          transparent;\n  --rlc-color-fade:           rgba(11, 20, 38, .12);\n  --rlc-color-hover:          rgba(39, 55, 88, .7);\n  --rlc-color-menu:           rgba(11, 20, 38, .98);\n  --rlc-color-mask:           rgba(10, 10, 26, .7);\n  --rlc-color-ring:           #e0709a;\n  --rlc-color-track:          rgba(239, 225, 214, .12);\n  --rlc-color-mobile:         #9a92a8;\n  --rlc-color-modeGlow:       rgba(184, 41, 106, .26);\n  --rlc-color-runeGlow:       rgba(184, 41, 106, .3);\n  --rlc-color-dangerText:     #f08a9a;\n  --rlc-color-dangerBorder:   rgba(226, 85, 107, .55);\n  --rlc-color-premiumText:    #e9cf98;\n  --rlc-color-teamBlueLine:   #6f9cc4;\n  --rlc-color-teamRedLine:    #e0709a;\n  --rlc-color-letterbox:      #0a0a1a;\n  --rlc-color-flash:          #efe1d6;\n  --rlc-color-on:             #efe1d6;\n  --rlc-color-surfaceLite:         rgba(11, 20, 38, .95);\n  --rlc-color-glassTopLite:        rgba(11, 20, 38, .96);\n  --rlc-color-glassBottomLite:     rgba(10, 10, 26, .97);\n  --rlc-color-glassCardLite:       rgba(19, 33, 59, .9);\n  --rlc-color-glassCardHoverLite:  rgba(39, 55, 88, .95);\n  --rlc-color-barLite:             rgba(11, 20, 38, .97);\n  --rlc-color-sheetTopLite:        rgba(11, 20, 38, .98);\n  --rlc-color-sheetBottomLite:     rgba(10, 10, 26, .99);\n\n  letter-spacing: .005em;\n  font-feature-settings: \"tnum\" 0;\n}\n\n$R ::selection { background: var(--ef-signal); color: var(--ef-fg); }\n\n$R ::-webkit-scrollbar { width: 6px; height: 6px; }\n$R ::-webkit-scrollbar-thumb { background: var(--ef-slate); border-radius: 0; }\n$R ::-webkit-scrollbar-thumb:hover { background: var(--ef-accent); }\n$R ::-webkit-scrollbar-track { background: transparent; }\n\n$R .rlc-cv-sec, $R .rlc-rc-group-title, $R .rlc-lt-section h3, $R .rlc-sto-sec, $R .rlc-st-group h3,\n$R .rlc-st-card h3, $R .rlc-ev-missions h3, $R .rlc-ev-clash h3, $R .rlc-ev-rows, $R .rlc-clash h3,\n$R .rlc-honor-team h3, $R .rlc-cs-team-title, $R .rlc-cs-bench-label, $R .rlc-cs-rounds-title,\n$R .rlc-cs-flow-label, $R .rlc-cs-stage-sub, $R .rlc-invite-title, $R .rlc-rk-card small,\n$R .rlc-rp-section legend, $R .rlc-tabs-text button, $R .rlc-vt-kicker, $R .rlc-cn-kicker, $R .rlc-ctx-toggle,\n$R .rlc-voice-pop-title, $R .rlc-st-bg h3, $R .rlc-arena-head, $R .rlc-lt-rarity {\n  font-family: var(--ef-wide);\n  font-stretch: 118%;\n  font-weight: 700;\n  letter-spacing: .14em;\n}\n\n$R .rlc-button {\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-panel-soft);\n  box-shadow: none;\n  color: var(--ef-fg);\n  font-weight: 650;\n  transition: border-color var(--ef-sweep), background-color var(--ef-sweep), color var(--ef-sweep), outline-offset var(--ef-sweep), opacity .16s;\n}\n$R .rlc-button:not([data-variant=primary]):hover:not(:disabled) {\n  border-color: var(--ef-accent);\n  background-color: var(--ef-surface-1);\n  color: var(--ef-fg);\n}\n$R .rlc-button:active:not(:disabled) { box-shadow: none; transform: translateY(1px); }\n$R .rlc-button:focus-visible, $R .rlc-rail-item:focus-visible {\n  outline: 1px solid var(--ef-accent);\n  outline-offset: 3px;\n}\n\n$R .rlc-button[data-variant=primary] {\n  position: relative;\n  border: 0;\n  border-radius: 0;\n  background: var(--ef-hatch-dark), var(--ef-signal);\n  box-shadow: none;\n  color: var(--ef-fg);\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 800;\n  letter-spacing: .14em;\n  text-transform: uppercase;\n  padding-right: 52px;\n  outline: 1px solid transparent;\n  outline-offset: 2px;\n}\n$R .rlc-button[data-variant=primary]::after {\n  content: \"\";\n  position: absolute;\n  right: 12px;\n  top: 50%;\n  width: 26px;\n  height: 14px;\n  transform: translateY(-50%);\n  background: var(--ef-fg);\n  -webkit-mask: var(--ef-mask-arrow) center / contain no-repeat;\n  transition: transform var(--ef-sweep);\n}\n$R .rlc-button[data-variant=primary]:hover:not(:disabled) {\n  background: var(--ef-hatch-dark), var(--ef-signal-hi);\n  outline-color: var(--ef-accent);\n  outline-offset: 3px;\n}\n$R .rlc-button[data-variant=primary]:hover:not(:disabled)::after { transform: translate(3px, -50%); }\n$R .rlc-button[data-variant=primary]:active:not(:disabled) { box-shadow: none; transform: translateY(1px); outline-offset: 1px; }\n$R .rlc-button[data-variant=primary]:disabled {\n  background: var(--ef-hatch-light), var(--ef-surface-1);\n  color: var(--ef-fg-muted);\n  outline-color: transparent;\n}\n$R .rlc-button[data-variant=primary]:disabled::after { background: var(--ef-fg-muted); }\n\n$R .rlc-button[data-variant=pill] {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: rgba(10, 10, 26, .55);\n  color: var(--ef-fg-muted);\n}\n$R .rlc-button[data-variant=pill]:hover:not(:disabled) { color: var(--ef-fg); }\n$R .rlc-button[data-variant=pill] strong { color: var(--ef-fg); }\n\n$R .rlc-button[data-variant=danger] { border-radius: 0; background: rgba(10, 10, 26, .55); }\n\n$R .rlc-input, $R select, $R textarea {\n  border-radius: 0;\n}\n$R .rlc-input {\n  border: 1px solid var(--ef-border);\n  border-bottom-color: var(--ef-border-strong);\n  background: rgba(10, 10, 26, .62);\n  color: var(--ef-fg);\n}\n$R .rlc-input::placeholder { color: var(--ef-fg-subtle); }\n$R .rlc-input:focus { outline: none; border-color: var(--ef-border-strong); border-bottom-color: var(--ef-accent); }\n\n$R .rlc-panel {\n  border-radius: 0;\n  border-color: var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(var(--ef-panel-soft), var(--ef-panel-soft));\n}\n$R .rlc-dialog {\n  position: relative;\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  border-top: 0;\n  background: var(--ef-crop-mark), linear-gradient(var(--ef-panel), var(--ef-panel));\n  box-shadow: 0 24px 60px rgba(10, 10, 26, .6);\n}\n$R .rlc-dialog::before {\n  content: \"\";\n  position: absolute;\n  left: -1px;\n  right: -1px;\n  top: 0;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .rlc-menu {\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--rlc-color-menu);\n  box-shadow: 0 14px 32px rgba(10, 10, 26, .6);\n}\n$R .rlc-menu button { border-radius: 0; position: relative; }\n$R .rlc-menu button:hover { background: var(--ef-signal-soft); box-shadow: inset 2px 0 0 var(--ef-accent); }\n";
	})))();
}

var _10_shell_default;
function init__10_shell() {
	return (init__10_shell = __esmMin((() => {
		_10_shell_default = "\n$R .rlc-screen::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  pointer-events: none;\n  background-image:\n    url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='380' height='10'%3E%3Ctext x='190' y='8' xml:space='preserve' text-anchor='middle' font-family='Segoe UI,Arial,sans-serif' font-size='8' font-weight='700' letter-spacing='1.4' fill='%23efe1d6' fill-opacity='.34'%3EENDFIELD INDUSTRIES  //  FIELD TERMINAL  //  TALOS-II  %C2%B7  0118%3C/text%3E%3C/svg%3E\"),\n    linear-gradient(var(--ef-border-strong), var(--ef-border-strong)),\n    linear-gradient(var(--ef-mark), var(--ef-mark)), linear-gradient(var(--ef-mark), var(--ef-mark)),\n    linear-gradient(var(--ef-mark), var(--ef-mark)), linear-gradient(var(--ef-mark), var(--ef-mark)),\n    linear-gradient(var(--ef-mark), var(--ef-mark)), linear-gradient(var(--ef-mark), var(--ef-mark)),\n    linear-gradient(var(--ef-accent), var(--ef-accent)), linear-gradient(var(--ef-accent), var(--ef-accent)),\n    repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 40px),\n    repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 8px),\n    linear-gradient(to right, var(--ef-grid) 1px, transparent 1px),\n    linear-gradient(to bottom, var(--ef-grid) 1px, transparent 1px),\n    linear-gradient(135deg, transparent calc(50% - .6px), var(--ef-grid) calc(50% - .6px), var(--ef-grid) calc(50% + .6px), transparent calc(50% + .6px)),\n    linear-gradient(0deg, rgba(10, 10, 26, .55), transparent 34%);\n  background-repeat:\n    no-repeat, no-repeat,\n    no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat,\n    no-repeat, no-repeat,\n    repeat, repeat, repeat,\n    no-repeat;\n  background-position:\n    center top 12px,\n    center top 26px,\n    left 12px top 12px, left 12px top 12px,\n    right 12px top 12px, right 12px top 12px,\n    right 12px bottom 10px, right 12px bottom 10px,\n    left 12px bottom 10px, left 12px bottom 10px,\n    left 0 top 0, left 0 top 0,\n    0 0, 0 0, 0 0,\n    0 0;\n  background-size:\n    380px 10px,\n    300px 1px,\n    14px 1px, 1px 14px,\n    14px 1px, 1px 14px,\n    14px 1px, 1px 14px,\n    16px 2px, 2px 16px,\n    100% 6px, 100% 3px,\n    48px 48px, 48px 48px, 48px 48px,\n    100% 100%;\n}\n\n$R .rlc-rail {\n  gap: 8px;\n  padding: 12px 0 14px;\n  border-right: 1px solid var(--ef-border-strong);\n  background:\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 40px) right 0 top 0 / 7px 100% no-repeat,\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 8px) right 0 top 0 / 3px 100% no-repeat,\n    linear-gradient(180deg, rgba(10, 10, 26, .95), rgba(11, 20, 38, .9));\n}\n$R .rlc-rail::before {\n  content: \"\";\n  flex: none;\n  width: 44px;\n  height: 44px;\n  margin-bottom: 4px;\n  background: url('img/endfield-logo.png') center / contain no-repeat;\n  opacity: .9;\n}\n$R .rlc-rail::after {\n  content: \"\";\n  position: absolute;\n  top: 62px;\n  left: 14px;\n  width: 36px;\n  height: 2px;\n  background: var(--ef-chroma);\n}\n$R .rlc-rail-item {\n  border-radius: 0;\n  width: 40px;\n  height: 40px;\n  color: var(--ef-fg-muted);\n  transition: color var(--ef-sweep), border-color var(--ef-sweep), background-color var(--ef-sweep);\n}\n$R .rlc-rail-item:hover { border-color: var(--ef-border-strong); color: var(--ef-fg); background: rgba(239, 225, 214, .04); }\n$R .rlc-rail-item[aria-current=page] {\n  border-color: transparent;\n  background: var(--ef-hatch-dark), var(--ef-signal);\n  color: var(--ef-fg);\n}\n$R .rlc-rail-item[aria-current=page]::before {\n  content: \"\";\n  position: absolute;\n  left: -12px;\n  top: 8px;\n  bottom: 8px;\n  width: 3px;\n  background: var(--ef-fg);\n}\n$R .rlc-rail-item[aria-current=page]::after {\n  content: \"\";\n  position: absolute;\n  right: 3px;\n  top: 3px;\n  width: 6px;\n  height: 4px;\n  background: var(--ef-fg);\n  clip-path: polygon(0 0, 100% 0, 50% 100%);\n}\n$R .rlc-rail-dot {\n  border-radius: 0;\n  width: 6px;\n  height: 6px;\n  top: 4px;\n  right: 4px;\n  background: var(--ef-gold);\n  box-shadow: 0 0 0 2px var(--ef-ink);\n}\n\n$R .rlc-rc-drawer {\n  border-left: 1px solid var(--ef-border-strong);\n  background:\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 40px) left 0 top 0 / 7px 100% no-repeat,\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 8px) left 0 top 0 / 3px 100% no-repeat,\n    linear-gradient(180deg, rgba(10, 10, 26, .95), rgba(11, 20, 38, .9));\n}\n$R .rlc-rc[data-open=true] .rlc-rc-drawer {\n  background:\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 40px) left 0 top 0 / 7px 100% no-repeat,\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 8px) left 0 top 0 / 3px 100% no-repeat,\n    linear-gradient(180deg, rgba(10, 10, 26, .97), rgba(11, 20, 38, .95));\n  backdrop-filter: none;\n  box-shadow: -28px 0 48px -28px rgba(10, 10, 26, .8);\n}\n$R .rlc-rc-me-row::before, $R .rlc-rc-me-row::after { background: var(--ef-border-strong); }\n\n$R .rlc-rc-me, $R .rlc-rc-avatar { border-radius: 0; }\n$R .rlc-rc-me img, $R .rlc-rc-avatar img { border-radius: 0; }\n$R .rlc-rc-me { border: 1px solid var(--ef-gold); padding: 2px; background: var(--ef-ink); }\n$R .rlc-rc-me:hover { border-color: var(--ef-fg); }\n$R .rlc-rc-avatar { box-shadow: 0 0 0 1px var(--ef-border-strong); }\n$R .rlc-rc-avatar:hover { box-shadow: 0 0 0 1px var(--ef-accent); }\n$R .rlc-rc-avatar::before, $R .rlc-rc-me::before { border-radius: 0; background: var(--ef-ink); }\n$R .rlc-rc-tool, $R .rlc-rc-chatbtn { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .6); }\n$R .rlc-rc-tool:hover, $R .rlc-rc-chatbtn:hover { border-color: var(--ef-accent); color: var(--ef-fg); }\n$R .rlc-rc-tool[aria-pressed=true], $R .rlc-rc-chatbtn[aria-pressed=true] { background: var(--ef-hatch-dark), var(--ef-signal); color: var(--ef-fg); }\n$R .rlc-rc-badge { border-radius: 0; background: var(--ef-signal); color: var(--ef-fg); }\n$R .rlc-rc-friend:hover { background: var(--ef-signal-soft); box-shadow: inset 2px 0 0 var(--ef-accent); }\n$R .rlc-rc-name { letter-spacing: -.01em; }\n$R .rlc-rc-search { background: rgba(10, 10, 26, .7); }\n\n$R .rlc-winbtns .rlc-winbtn, $R .rlc-windowbar .rlc-winbtn { border-radius: 0; }\n$R .rlc-winbtns .rlc-winbtn:hover { background: var(--ef-surface-hover); }\n$R .rlc-winbtns .rlc-winbtn[data-kind=close]:hover { background: var(--ef-signal); color: var(--ef-fg); }\n";
	})))();
}

var _20_home_default;
function init__20_home() {
	return (init__20_home = __esmMin((() => {
		_20_home_default = "\n$R .rlc-feat-tabs {\n  counter-reset: ef-feat;\n  gap: 0;\n  max-width: 300px;\n  padding: 26px 10px 0 0;\n  position: relative;\n}\n$R .rlc-feat-tabs::before {\n  content: \"FIELD BULLETIN\";\n  position: absolute;\n  top: 0;\n  left: 0;\n  padding-left: 14px;\n  color: var(--ef-fg-muted);\n  font: 700 10px/16px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n  background: linear-gradient(var(--ef-signal), var(--ef-signal)) left 4px / 8px 8px no-repeat;\n}\n$R .rlc-feat-tabs button {\n  counter-increment: ef-feat;\n  display: flex;\n  align-items: baseline;\n  gap: 10px;\n  width: 100%;\n  padding: 6px 0 6px 2px;\n  border-bottom: 1px solid var(--ef-border);\n  font-size: 14px;\n  color: var(--ef-fg-muted);\n  transition: color var(--ef-sweep), padding var(--ef-sweep), box-shadow var(--ef-sweep);\n}\n$R .rlc-feat-tabs button::before {\n  content: counter(ef-feat, decimal-leading-zero);\n  flex: none;\n  min-width: 20px;\n  color: var(--ef-fg-subtle);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .08em;\n}\n$R .rlc-feat-tabs button:hover { color: var(--ef-fg); padding-left: 6px; }\n$R .rlc-feat-tabs button[aria-current=true] {\n  color: var(--ef-fg);\n  font-weight: 700;\n  padding-left: 10px;\n  box-shadow: inset 3px 0 0 var(--ef-signal);\n}\n$R .rlc-feat-tabs button[aria-current=true]::before { color: var(--ef-accent-text); }\n\n$R .rlc-feat-side { bottom: 182px; }\n\n$R .rlc-feat-bg::after {\n  background:\n    linear-gradient(90deg, rgba(10, 10, 26, .9) 0%, rgba(10, 10, 26, .35) 38%, transparent 55%),\n    linear-gradient(0deg, rgba(10, 10, 26, .92) 0%, transparent 42%);\n}\n$R .rlc-feat-info { gap: 12px; }\n$R .rlc-feat-super {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--ef-fg);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n}\n$R .rlc-feat-super::before {\n  content: \"\";\n  width: 22px;\n  height: 10px;\n  background: var(--ef-hatch-dark), var(--ef-signal);\n}\n$R .rlc-feat-title { letter-spacing: -.02em; line-height: 1.02; text-shadow: 0 2px 18px rgba(10, 10, 26, .8); }\n$R .rlc-feat-desc { color: var(--ef-fg-muted); }\n$R .rlc-feat-thumb { border-radius: 0; border-width: 1px; border-color: var(--ef-border-strong); position: relative; }\n$R .rlc-feat-thumb[aria-pressed=true] { border-color: var(--ef-accent); box-shadow: 0 0 0 1px var(--ef-accent); }\n$R .rlc-feat-arrow { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .7); }\n$R .rlc-feat-arrow:hover { border-color: var(--ef-accent); }\n$R .rlc-feat-frame { border-radius: 0; }\n\n$R .rlc-home-play { bottom: 52px; left: 48px; }\n$R .rlc-home-play::before {\n  content: \"DEPLOY  //  0118\";\n  display: block;\n  margin-bottom: 10px;\n  padding-bottom: 8px;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n  white-space: pre;\n  background: var(--ef-chroma) left bottom / 72px 2px no-repeat;\n}\n$R .rlc-home-play .rlc-button[data-variant=primary] {\n  min-width: 220px;\n  justify-content: flex-start;\n  padding: 18px 64px 18px 22px;\n  font-size: 20px;\n  letter-spacing: .2em;\n}\n$R .rlc-home-play .rlc-button[data-variant=primary]::after { width: 34px; height: 18px; right: 16px; }\n\n$R .rlc-home-bare {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: rgba(10, 10, 26, .7);\n  backdrop-filter: none;\n}\n$R .rlc-home-bare:hover { border-color: var(--ef-accent); }\n$R .rlc-home-patch .rlc-button[data-variant=pill] {\n  font-size: 12px;\n  background: rgba(10, 10, 26, .7);\n}\n$R .rlc-home-patch .rlc-button[data-variant=pill] strong {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .1em;\n  text-transform: uppercase;\n}\n";
	})))();
}

var _30_modes_default;
function init__30_modes() {
	return (init__30_modes = __esmMin((() => {
		_30_modes_default = "\n$R .rlc-screen { transition: opacity .3s cubic-bezier(.16, 1, .3, 1); }\n$R[data-ef-modes] .rlc-screen { opacity: 0; pointer-events: none; }\n\n$R .rlc-veil.rlc-modes {\n  border: 1px solid var(--ef-border-strong);\n  border-bottom: 0;\n  border-radius: 0;\n  background:\n    var(--ef-chroma) left top / 100% 3px no-repeat,\n    linear-gradient(to right, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    linear-gradient(to bottom, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    linear-gradient(180deg, rgba(10, 10, 26, .16) 0%, rgba(10, 10, 26, .34) 45%, rgba(10, 10, 26, .82) 100%);\n  backdrop-filter: none;\n  box-shadow: none;\n}\n$R .rlc-modes h2 {\n  font-size: 30px;\n  letter-spacing: -.02em;\n  line-height: 1;\n  text-shadow: 0 2px 14px rgba(10, 10, 26, .85);\n}\n$R .rlc-modes h2::before {\n  content: \"OPERATION SELECT  //  MODE\";\n  display: block;\n  margin-bottom: 10px;\n  padding-left: 16px;\n  color: var(--ef-fg-muted);\n  font: 700 10px/12px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n  white-space: pre;\n  background: linear-gradient(var(--ef-signal), var(--ef-signal)) left 2px / 8px 8px no-repeat;\n}\n\n$R .rlc-mode-cards { counter-reset: ef-mode; gap: 14px; }\n$R .rlc-modes .rlc-mode-card {\n  counter-increment: ef-mode;\n  border-radius: 0;\n  border: 1px solid var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(170deg, rgba(19, 33, 59, .5), rgba(10, 10, 26, .68));\n  transition: border-color var(--ef-sweep), background-color var(--ef-sweep), transform var(--ef-sweep);\n}\n$R .rlc-modes .rlc-mode-card:hover {\n  border-color: var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(170deg, rgba(39, 55, 88, .66), rgba(10, 10, 26, .74));\n}\n$R .rlc-modes .rlc-mode-card::before {\n  background: var(--ef-hatch-signal), linear-gradient(0deg, rgba(184, 41, 106, .22), transparent 70%);\n}\n$R .rlc-modes .rlc-mode-card::after {\n  content: counter(ef-mode, decimal-leading-zero);\n  position: absolute;\n  top: 12px;\n  left: 14px;\n  color: var(--ef-fg-subtle);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .12em;\n}\n$R .rlc-modes .rlc-mode-card[aria-pressed=true]::after { color: var(--ef-accent-text); }\n$R .rlc-mode-name { letter-spacing: -.015em; }\n$R .rlc-mode-size {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 700;\n  font-size: 11px;\n  letter-spacing: .16em;\n  color: var(--ef-fg-muted);\n}\n$R .rlc-mode-card .rlc-emblem { color: var(--ef-fg-muted); }\n$R .rlc-mode-card[aria-pressed=true] .rlc-emblem { color: var(--ef-accent); }\n\n$R .rlc-mode-hl {\n  border: 1px solid var(--ef-accent);\n  border-radius: 0;\n  background: var(--ef-crop-accent);\n  top: -5px;\n  bottom: -5px;\n}\n$R .rlc-mode-hl::before {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  left: 50%;\n  width: 14px;\n  height: 8px;\n  transform: translateX(-50%);\n  background: var(--ef-accent);\n  clip-path: polygon(0 0, 100% 0, 50% 100%);\n}\n\n$R .rlc-queue-cat {\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n  text-transform: uppercase;\n}\n$R .rlc-queue-chip {\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .66);\n  color: var(--ef-fg);\n  font-weight: 600;\n  transition: border-color var(--ef-sweep), background-color var(--ef-sweep);\n}\n$R .rlc-queue-chip:hover { border-color: var(--ef-accent); background: var(--ef-surface-1); }\n$R .rlc-queue-chip[aria-pressed=true] {\n  border-color: transparent;\n  background: var(--ef-hatch-dark), var(--ef-signal);\n  color: var(--ef-fg);\n}\n$R .rlc-queue-chip:focus-visible, $R .rlc-mode-card:focus-visible { outline: 1px solid var(--ef-accent); outline-offset: 3px; }\n\n$R .rlc-modes-actions {\n  padding-top: 16px;\n  border-top: 1px solid var(--ef-border);\n}\n$R .rlc-modes-summary { color: var(--ef-fg); font-size: 14px; text-shadow: 0 1px 8px rgba(10, 10, 26, .9); }\n$R .rlc-queue-cat { text-shadow: 0 1px 8px rgba(10, 10, 26, .9); }\n\n";
	})))();
}

var _40_lobby_default;
function init__40_lobby() {
	return (init__40_lobby = __esmMin((() => {
		_40_lobby_default = "\n$R .rlc-stage {\n  counter-reset: ef-op;\n  align-items: flex-end;\n  justify-content: center;\n  gap: 12px;\n  padding: 0 32px 132px 24px;\n}\n$R .rlc-lobby[data-ef-tools]:not([data-custom=true]) .rlc-stage > .rlc-col[data-empty=true] { display: none; }\n\n$R .rlc-stage > .rlc-col {\n  counter-increment: ef-op;\n  flex: 0 1 176px;\n  height: 300px;\n  min-width: 0;\n  padding: 0 6px 10px !important;\n  justify-content: flex-end;\n  border: 1px solid var(--ef-border-strong);\n  box-shadow: 0 14px 30px rgba(10, 10, 26, .45);\n  animation-name: ef-op-in;\n  animation-duration: .6s;\n  animation-timing-function: cubic-bezier(.16, 1, .3, 1);\n  animation-fill-mode: both;\n}\n@keyframes ef-op-in {\n  from { opacity: 0; transform: translateY(28px) scale(.96); }\n}\n$R .rlc-stage > .rlc-col:not([data-empty=true]) {\n  background: var(--ef-crop-mark), var(--ef-banner, linear-gradient(170deg, #142440, #0a0a1a));\n}\n$R .rlc-stage > .rlc-col > .rlc-col-splash { display: none; }\n$R .rlc-stage > .rlc-col::after {\n  inset: 0;\n  -webkit-mask-image: none;\n  background: linear-gradient(180deg, rgba(10, 10, 26, .2) 0%, transparent 26%, rgba(10, 10, 26, .5) 52%, rgba(10, 10, 26, .94) 78%);\n}\n$R .rlc-stage > .rlc-col[data-empty=true]::after { display: none; }\n$R .rlc-stage > .rlc-col::before {\n  content: counter(ef-op, decimal-leading-zero);\n  position: absolute;\n  z-index: 2;\n  top: 10px;\n  left: 11px;\n  color: transparent;\n  -webkit-text-stroke: 1px rgba(239, 225, 214, .55);\n  font: 800 26px/1 var(--ef-wide);\n  font-stretch: 125%;\n  letter-spacing: -.02em;\n  pointer-events: none;\n}\n$R .rlc-stage > .rlc-col[data-empty=true]::before { -webkit-text-stroke-color: rgba(239, 225, 214, .22); }\n\n$R .rlc-stage > .rlc-col[data-local=true] {\n  border-color: var(--ef-signal);\n  box-shadow: inset 0 -3px 0 var(--ef-signal), 0 14px 30px rgba(10, 10, 26, .45);\n  background:\n    url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 8'%3E%3Cpath fill='%23b8296a' d='M0 0h14L7 8z'/%3E%3C/svg%3E\") 50% 0 / 14px 8px no-repeat,\n    var(--ef-crop-mark), var(--ef-banner, linear-gradient(170deg, #142440, #0a0a1a));\n}\n\n$R .rlc-stage > .rlc-col .rlc-col-info::after {\n  color: var(--ef-fg-muted);\n  font: 600 10px/1.2 'Urbanist Variable', 'Microsoft YaHei', 'Segoe UI', sans-serif;\n  letter-spacing: .08em;\n  white-space: pre;\n  max-width: 100%;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  margin-top: 1px;\n}\n\n$R .rlc-col-info { border-radius: 0; text-shadow: 0 1px 6px rgba(10, 10, 26, .9); }\n$R .rlc-stage > .rlc-col .rlc-col-info, $R .rlc-stage > .rlc-col .rlc-col-main { gap: 5px; padding: 4px 2px; width: 100%; }\n$R .rlc-col-info::before {\n  content: \"OPERATOR  //  \" counter(ef-op, decimal-leading-zero);\n  white-space: pre;\n  color: var(--ef-fg-muted);\n  font: 700 8px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n  padding: 0 0 5px;\n  background: var(--ef-chroma) center bottom / 40px 2px no-repeat;\n}\n$R .rlc-col-name { letter-spacing: -.015em; }\n$R .rlc-stage > .rlc-col .rlc-col-name { font-size: 15px; gap: 5px; }\n$R .rlc-col-leader { color: var(--ef-gold); }\n$R .rlc-stage > .rlc-col .rlc-pos { gap: 5px; }\n$R .rlc-stage > .rlc-col .rlc-pos-slot { width: 28px; height: 28px; }\n$R .rlc-stage > .rlc-col .rlc-pos-slot .rlc-role, $R .rlc-stage > .rlc-col .rlc-pos-slot img { width: 17px; height: 17px; }\n$R .rlc-stage > .rlc-col .rlc-rank { font-size: 11px; gap: 4px; }\n$R .rlc-stage > .rlc-col .rlc-rank img { width: 16px; height: 16px; }\n$R .rlc-stage > .rlc-col .rlc-col-menu { top: 6px; right: 6px; width: 24px; height: 24px; font-size: 12px; }\n$R .rlc-stage > .rlc-col .ef-bn-button {\n  position: absolute;\n  top: 6px;\n  right: 6px;\n  z-index: 2;\n  display: grid;\n  place-items: center;\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .8);\n  color: var(--ef-fg-muted);\n  cursor: pointer;\n  opacity: .8;\n  transition: opacity var(--ef-sweep), border-color var(--ef-sweep), color var(--ef-sweep);\n}\n$R .rlc-stage > .rlc-col:hover .ef-bn-button, $R .rlc-stage > .rlc-col .ef-bn-button[aria-expanded=true] { opacity: 1; }\n$R .rlc-stage > .rlc-col .ef-bn-button:hover, $R .rlc-stage > .rlc-col .ef-bn-button[aria-expanded=true] { border-color: var(--ef-accent); color: var(--ef-fg); }\n$R .rlc-stage > .rlc-col .ef-bn-button:focus-visible { outline: 1px solid var(--ef-accent); outline-offset: 2px; }\n$R .ef-bn-button svg { width: 12px; height: 12px; fill: none; stroke: currentColor; stroke-width: 1.4; }\n$R .ef-bn-panel {\n  position: fixed;\n  z-index: 60;\n  width: 264px;\n  padding: 12px;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .96), rgba(10, 10, 26, .96));\n  box-shadow: 0 18px 44px rgba(10, 10, 26, .6);\n  animation: ef-wp-in .28s cubic-bezier(.16, 1, .3, 1) both;\n}\n$R .ef-bn-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n$R .ef-bn-tile {\n  position: relative;\n  aspect-ratio: 3 / 4;\n  padding: 0;\n  border: 1px solid var(--ef-border);\n  background: #0b1426 50% 30% / cover no-repeat;\n  cursor: pointer;\n  transition: border-color var(--ef-sweep);\n}\n$R .ef-bn-tile:hover { border-color: var(--ef-border-strong); }\n$R .ef-bn-tile[aria-pressed=true] { border-color: var(--ef-accent); box-shadow: 0 0 0 1px var(--ef-accent); }\n$R .ef-bn-tile span {\n  position: absolute;\n  left: 0;\n  bottom: 0;\n  padding: 2px 6px;\n  background: rgba(10, 10, 26, .82);\n  color: var(--ef-fg);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .12em;\n}\n\n$R .rlc-stage > .rlc-col[data-empty=true] {\n  justify-content: center;\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .26), rgba(10, 10, 26, .26));\n  border-color: var(--ef-border);\n  box-shadow: none;\n}\n$R .rlc-col-invite, $R .rlc-col-empty > button {\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .72);\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n  padding: 9px 12px;\n}\n$R .rlc-col-invite:hover, $R .rlc-col-empty > button:hover { border-color: var(--ef-accent); color: var(--ef-fg); }\n$R .rlc-col-wait { border-radius: 0; background: rgba(10, 10, 26, .85); }\n$R .rlc-col-wait i { border-radius: 0; }\n\n$R .rlc-lobby[data-custom=true] .rlc-stage { padding-top: 10px; padding-bottom: 6px; }\n$R .rlc-lobby[data-custom=true] .rlc-stage[data-band=blue] { align-items: flex-end; border-bottom: 0; }\n$R .rlc-lobby[data-custom=true] .rlc-stage[data-band=red] { align-items: flex-start; padding-top: 6px; padding-bottom: 132px; }\n$R .rlc-lobby[data-custom=true] .rlc-stage > .rlc-col { height: 214px; }\n$R .rlc-stage[data-band=blue] > .rlc-col { border-color: rgba(111, 156, 196, .6); }\n$R .rlc-stage[data-band=red] > .rlc-col { border-color: rgba(226, 85, 107, .55); }\n$R .rlc-stage[data-band=blue] > .rlc-col[data-empty=true] { background: var(--ef-crop-mark), linear-gradient(rgba(49, 78, 108, .26), rgba(49, 78, 108, .26)); }\n$R .rlc-stage[data-band=red] > .rlc-col[data-empty=true] { background: var(--ef-crop-mark), linear-gradient(rgba(184, 41, 106, .16), rgba(184, 41, 106, .16)); }\n\n$R .rlc-pos-slot {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: rgba(10, 10, 26, .75);\n}\n$R button.rlc-pos-slot:hover, $R button.rlc-pos-slot[aria-expanded=true] { border-color: var(--ef-accent); }\n$R .rlc-pos-picker {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(rgba(11, 20, 38, .97), rgba(11, 20, 38, .97));\n  backdrop-filter: none;\n}\n$R .rlc-pos-option { border-radius: 0; }\n$R .rlc-pos-option[aria-pressed=true] { border-color: var(--ef-accent); background: var(--ef-signal-soft); }\n$R .rlc-pos-option[data-scarce=true]::after, $R .rlc-pos-slot[data-scarce=true]::after { border-radius: 0; }\n\n$R .rlc-bar {\n  position: relative;\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-ruler), var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .6), rgba(10, 10, 26, .6));\n  backdrop-filter: none;\n  padding: 12px 14px 14px;\n}\n$R .rlc-bar::before {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  left: -1px;\n  width: 96px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .rlc-bar-mode { border-radius: 0; }\n$R .rlc-bar-mode .rlc-emblem { color: var(--ef-accent); }\n$R button.rlc-bar-mode:hover { border-color: var(--ef-border-strong); background: var(--ef-surface-1); }\n$R .rlc-bar-queue { letter-spacing: -.01em; }\n$R .rlc-bar-title small, $R .rlc-bar-end small {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 700;\n  font-size: 10px;\n  letter-spacing: .16em;\n  text-transform: uppercase;\n}\n$R .rlc-bar-clock {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 800;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: .04em;\n  color: var(--ef-fg);\n}\n$R .rlc-bar-error { border-radius: 0; }\n\n$R .rlc-qpill {\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: linear-gradient(var(--ef-signal), var(--ef-signal)) left top / 3px 100% no-repeat, rgba(11, 20, 38, .96);\n  backdrop-filter: none;\n}\n$R .rlc-qpill-open { border-radius: 0; }\n$R .rlc-qpill-open:hover { background: var(--ef-surface-1); }\n$R .rlc-qpill-clock {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 800;\n  font-variant-numeric: tabular-nums;\n}\n$R .rlc-qpill-cancel { border-radius: 0; }\n$R .rlc-qpill-cancel:hover { background: var(--ef-signal); color: var(--ef-fg); }\n\n$R .rlc-invites > * { border-radius: 0; }\n\n$R .rlc-lobby[data-ef-tools] .rlc-bar > .rlc-col-invite { display: none; }\n$R .ef-lobby-tools {\n  position: absolute;\n  z-index: 7;\n  top: 24px;\n  left: 24px;\n  display: flex;\n  gap: 8px;\n}\n$R .ef-tool {\n  height: 42px;\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  padding: 0 16px 0 14px;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .74);\n  color: var(--ef-fg);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n  cursor: pointer;\n  transition: border-color var(--ef-sweep), background-color var(--ef-sweep);\n}\n$R .ef-tool:hover:not(:disabled), $R .ef-tool[aria-expanded=true] { border-color: var(--ef-accent); background-color: rgba(19, 33, 59, .9); }\n$R .ef-tool:focus-visible { outline: 1px solid var(--ef-accent); outline-offset: 3px; }\n$R .ef-tool:disabled { opacity: .4; cursor: default; }\n$R .ef-tool[data-kind=invite] { box-shadow: inset 3px 0 0 var(--ef-signal); }\n$R .ef-tool[data-kind=invite] b { color: var(--ef-accent-text); font-size: 15px; letter-spacing: 0; }\n$R .ef-tool-thumb {\n  width: 46px;\n  height: 26px;\n  border: 1px solid var(--ef-border-strong);\n  background: #0b1426 center / cover no-repeat;\n}\n$R .ef-tool-text { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; line-height: 1; }\n$R .ef-tool-text small { color: var(--ef-fg-muted); font-size: 9px; letter-spacing: .16em; }\n\n$R .ef-wp-panel {\n  position: absolute;\n  top: 52px;\n  left: 0;\n  width: 588px;\n  max-height: 452px;\n  overflow-y: auto;\n  padding: 14px;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .96), rgba(10, 10, 26, .96));\n  box-shadow: 0 18px 44px rgba(10, 10, 26, .6);\n  animation: ef-wp-in .28s cubic-bezier(.16, 1, .3, 1) both;\n}\n$R .ef-wp-panel[hidden] { display: none; }\n@keyframes ef-wp-in { from { opacity: 0; transform: translateY(-8px); } }\n$R .ef-wp-head {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  margin: 0 0 12px;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n}\n$R .ef-wp-head::before { content: \"\"; width: 8px; height: 8px; background: var(--ef-signal); }\n$R .ef-wp-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }\n$R .ef-wp-tile {\n  position: relative;\n  aspect-ratio: 16 / 9;\n  padding: 0;\n  border: 1px solid var(--ef-border);\n  background: #0b1426 center / cover no-repeat;\n  cursor: pointer;\n  transition: border-color var(--ef-sweep);\n}\n$R .ef-wp-tile:hover { border-color: var(--ef-border-strong); }\n$R .ef-wp-tile[aria-pressed=true] { border-color: var(--ef-accent); box-shadow: 0 0 0 1px var(--ef-accent); }\n$R .ef-wp-tile[aria-pressed=true]::after {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  left: 50%;\n  width: 12px;\n  height: 7px;\n  transform: translateX(-50%);\n  background: var(--ef-accent);\n  clip-path: polygon(0 0, 100% 0, 50% 100%);\n}\n$R .ef-wp-tile span {\n  position: absolute;\n  left: 0;\n  bottom: 0;\n  padding: 2px 6px;\n  background: rgba(10, 10, 26, .82);\n  color: var(--ef-fg);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .12em;\n}\n$R .ef-wp-tile[data-default] { background-image: none; background-color: rgba(19, 33, 59, .7); }\n$R .ef-wp-tile[data-default] span { position: static; display: grid; place-items: center; height: 100%; background: none; color: var(--ef-fg-muted); }\n\n$R .rlc-app[data-screen=lobby] .rlc-bar-wrap { left: 24px; right: 32px; }\n$R .rlc-app[data-screen=lobby] .rlc-ctx {\n  top: 78px;\n  bottom: auto;\n  left: 88px;\n}\n$R .rlc-app[data-screen=lobby] .rlc-ctx[data-open=true] { height: 200px; max-height: 200px; }\n$R[data-ef-gallery] .rlc-app[data-screen=lobby] .rlc-ctx { visibility: hidden; }\n";
	})))();
}

var _41_lobby_banners_default;
function init__41_lobby_banners() {
	return (init__41_lobby_banners = __esmMin((() => {
		_41_lobby_banners_default = "\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-xaihi\"] { --ef-banner: url(\"img/banners/ef-xaihi.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-xaihi\"] .rlc-col-info::after { content: \"ART  原野香久山\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-argentflow\"] { --ef-banner: url(\"img/banners/ef-argentflow.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-argentflow\"] .rlc-col-info::after { content: \"ART  ALZiMi\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-camille\"] { --ef-banner: url(\"img/banners/ef-camille.jpg\") 83% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-camille\"] .rlc-col-info::after { content: \"ART  起ID无能\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-ember\"] { --ef-banner: url(\"img/banners/ef-ember.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-ember\"] .rlc-col-info::after { content: \"ART  STAR影法师\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-perlica\"] { --ef-banner: url(\"img/banners/ef-perlica.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-perlica\"] .rlc-col-info::after { content: \"ART  STAR影法师\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-si\"] { --ef-banner: url(\"img/banners/ef-si.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-si\"] .rlc-col-info::after { content: \"ART  Maeka\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"faker_1\"] { --ef-banner: url(\"img/banners/faker_1.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"faker_1\"] .rlc-col-info::after { content: \"ART  zizizi自闭人\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"lny2023\"] { --ef-banner: url(\"img/banners/lny2023.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"lny2023\"] .rlc-col-info::after { content: \"ART  科学\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"noxus\"] { --ef-banner: url(\"img/banners/noxus.jpg\") 49% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"noxus\"] .rlc-col-info::after { content: \"ART  MAMAKO\"; }\n";
	})))();
}

var _42_lobby_peek_default;
function init__42_lobby_peek() {
	return (init__42_lobby_peek = __esmMin((() => {
		_42_lobby_peek_default = "$R .ef-plate-pop {\n  position: absolute;\n  z-index: 40;\n  left: 0;\n  top: 0;\n  width: 372px;\n  pointer-events: none;\n  filter: drop-shadow(0 16px 28px rgba(0, 0, 0, .5));\n  animation: ef-plate-in .24s cubic-bezier(.2, .8, .2, 1) both;\n}\n$R .ef-plate-pop[hidden] { display: none; }\n$R .ef-plate-pop[data-side=right] { animation-name: ef-plate-in-x; }\n$R .ef-plate-pop[data-side=left] { animation-name: ef-plate-in-x; --ef-from: 8px; }\n$R[data-motion=off] .ef-plate-pop { animation: none; }\n@keyframes ef-plate-in { from { opacity: 0; transform: translateY(8px); } }\n@keyframes ef-plate-in-x { from { opacity: 0; transform: translateX(var(--ef-from, -8px)); } }\n$R .ef-plate-pop > .ef-dos-panel {\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .95), rgba(10, 10, 26, .95));\n  border-color: var(--ef-border-strong);\n}\n$R .ef-plate-pop > .ef-dos-panel .ef-dos-form { margin-top: 2px; }\n$R .ef-plate-pop > .ef-dos-panel .ef-dos-scan { margin: 6px 0; }\n$R .ef-plate-pop > .ef-dos-panel .ef-dos-empty { margin: 6px 0; }\n$R .ef-plate-pop::after {\n  content: \"\";\n  position: absolute;\n  width: 12px;\n  height: 12px;\n  background: rgb(10, 10, 26);\n  border: 1px solid var(--ef-border-strong);\n  transform: rotate(45deg);\n}\n$R .ef-plate-pop[data-side=top]::after {\n  left: calc(var(--ef-notch, 50%) - 6px);\n  bottom: -6px;\n  border-top: 0;\n  border-left: 0;\n}\n$R .ef-plate-pop[data-side=right]::after {\n  top: calc(var(--ef-notch, 50%) - 6px);\n  left: -6px;\n  border-top: 0;\n  border-right: 0;\n}\n$R .ef-plate-pop[data-side=left]::after {\n  top: calc(var(--ef-notch, 50%) - 6px);\n  right: -6px;\n  border-bottom: 0;\n  border-left: 0;\n}\n";
	})))();
}

var _50_readycheck_default;
function init__50_readycheck() {
	return (init__50_readycheck = __esmMin((() => {
		_50_readycheck_default = "\n$R .rlc-readycheck h2 {\n  font-family: var(--ef-wide);\n  font-stretch: 118%;\n  font-weight: 800;\n  letter-spacing: .14em;\n  text-transform: uppercase;\n}\n$R .rlc-rcheck-queue {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 700;\n  font-size: 11px;\n  letter-spacing: .24em;\n  text-transform: uppercase;\n  color: var(--ef-fg-muted);\n}\n$R .rlc-rcheck-bar { border-radius: 0; background: var(--ef-border-strong); }\n$R .rlc-rcheck-bar i { background: var(--ef-accent); }\n$R .rlc-ring-count { font-family: var(--ef-wide); font-stretch: 112%; font-weight: 800; }\n$R .rlc-rcheck-plate, $R .rlc-rcheck-band { backdrop-filter: none; }\n$R .rlc-readycheck[data-style=card] .rlc-rcheck-body { border-radius: 0; backdrop-filter: none; }\n$R .rlc-readycheck[data-response=Accepted] .rlc-rcheck-bar i { background: var(--rlc-color-online); }\n\n$R .rlc-readycheck[data-style=iris] .rlc-rcheck-fx {\n  backdrop-filter: none;\n  background:\n    repeating-radial-gradient(circle at 50% 46%, transparent 0 30px, rgba(111, 156, 196, .09) 30px 31px),\n    linear-gradient(to right, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    linear-gradient(to bottom, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    radial-gradient(circle at 50% 46%, rgba(27, 43, 72, .94), rgba(10, 10, 26, .985) 62%);\n}\n$R .rlc-readycheck[data-style=iris] .rlc-rcheck-fx::before {\n  content: \"\";\n  position: absolute;\n  left: 50%;\n  top: 46%;\n  width: 600px;\n  height: 600px;\n  margin: -300px 0 0 -300px;\n  border-radius: 50%;\n  background: conic-gradient(from 0deg, rgba(224, 112, 154, .2), rgba(224, 112, 154, 0) 70deg, transparent 360deg);\n  -webkit-mask: radial-gradient(circle, #000 0 69%, transparent 70%);\n  animation: ef-rc-spin 3.2s linear infinite;\n}\n$R .rlc-readycheck[data-style=iris] .rlc-rcheck-fx::after {\n  content: \"\";\n  position: absolute;\n  left: 50%;\n  top: 46%;\n  width: 470px;\n  height: 470px;\n  margin: -235px 0 0 -235px;\n  border-radius: 50%;\n  background: repeating-conic-gradient(rgba(239, 225, 214, .5) 0 .7deg, transparent .7deg 6deg);\n  -webkit-mask: radial-gradient(circle, transparent 0 93%, #000 93.5% 97%, transparent 97.5%);\n  opacity: .8;\n  animation: ef-rc-spin 40s linear infinite reverse;\n}\n\n$R .rlc-readycheck[data-style=iris] .rlc-rcheck-body .rlc-emblem { display: none; }\n$R .rlc-readycheck[data-style=iris] .rlc-rcheck-emblem {\n  width: 250px;\n  height: 244px;\n  background: url('img/endfield-logo.png') center top / 250px 250px no-repeat;\n}\n\n$R .rlc-readycheck[data-style=iris] .rlc-rcheck-body { gap: 16px; }\n$R .rlc-readycheck[data-style=iris] .rlc-rcheck-emblem { margin-bottom: 6px; }\n$R .rlc-readycheck[data-style=iris] h2 { font-size: 40px; line-height: 1; text-shadow: 0 2px 20px rgba(10, 10, 26, .9); }\n$R .rlc-readycheck[data-style=iris] h2::before {\n  content: \"SIGNAL ACQUIRED\";\n  display: block;\n  margin-bottom: 12px;\n  color: var(--ef-accent-text);\n  font-size: 11px;\n  font-weight: 700;\n  letter-spacing: .4em;\n  text-shadow: none;\n}\n$R .rlc-readycheck[data-style=iris] .rlc-rcheck-queue {\n  display: inline-flex;\n  align-items: center;\n  gap: 12px;\n  margin-top: 10px;\n}\n$R .rlc-readycheck[data-style=iris] .rlc-rcheck-queue::before,\n$R .rlc-readycheck[data-style=iris] .rlc-rcheck-queue::after {\n  content: \"\";\n  width: 40px;\n  height: 1px;\n  background: var(--ef-border-strong);\n}\n\n$R .rlc-readycheck[data-style=iris]::before,\n$R .rlc-readycheck[data-style=iris]::after {\n  position: absolute;\n  z-index: 1;\n  left: 0;\n  right: 0;\n  height: 44px;\n  display: flex;\n  align-items: center;\n  padding: 0 28px;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .3em;\n  white-space: pre;\n  pointer-events: none;\n  background: var(--ef-hatch-light), rgba(10, 10, 26, .82);\n}\n$R .rlc-readycheck[data-style=iris]::before {\n  content: \"SIGNAL ACQUIRED  //  MATCHMAKING\";\n  top: 0;\n  border-bottom: 1px solid var(--ef-border-strong);\n  box-shadow: inset 0 -2px 0 rgba(184, 41, 106, .0);\n}\n$R .rlc-readycheck[data-style=iris]::after {\n  content: \"TALOS-II  //  0118  //  ENDFIELD INDUSTRIES\";\n  bottom: 0;\n  justify-content: flex-end;\n  border-top: 1px solid var(--ef-border-strong);\n}\n\n$R .rlc-readycheck[data-style=iris] .rlc-button[data-variant=primary] { padding: 16px 64px 16px 30px; font-size: 18px; }\n$R .rlc-readycheck[data-style=iris] .rlc-button[data-variant=primary]::before {\n  border-radius: 0;\n  inset: auto 0 -10px 0;\n  height: 3px;\n  background: linear-gradient(90deg, var(--ef-accent) calc(var(--rlc-rc-left, 1) * 100%), var(--ef-border-strong) 0);\n  transition: background 1s linear;\n}\n$R .rlc-readycheck[data-style=iris] .rlc-readycheck-actions { align-items: center; gap: 14px; margin-top: 14px; }\n$R .rlc-rcheck-in { opacity: .75; }\n$R .rlc-readycheck[data-response=Accepted] h2::before { content: \"SIGNAL LOCKED\"; color: var(--rlc-color-online); }\n$R .rlc-readycheck[data-response=Declined] h2::before { content: \"SIGNAL LOST\"; color: var(--rlc-color-danger); }\n\n$R .rlc-readycheck[data-anim][data-style=iris]::before { animation: ef-rc-plate-t .55s cubic-bezier(.2, .8, .2, 1) both; }\n$R .rlc-readycheck[data-anim][data-style=iris]::after { animation: ef-rc-plate-b .55s cubic-bezier(.2, .8, .2, 1) both; }\n$R .rlc-readycheck[data-anim][data-style=iris] h2 { animation: ef-rc-track .9s cubic-bezier(.2, .8, .2, 1) .35s both; }\n\n@keyframes ef-rc-spin { to { transform: rotate(360deg); } }\n@keyframes ef-rc-step {\n  0%, 26%   { transform: rotate(0deg); }\n  33%, 59%  { transform: rotate(120deg); }\n  66%, 92%  { transform: rotate(240deg); }\n  100%      { transform: rotate(360deg); }\n}\n@keyframes ef-rc-plate-t { from { transform: translateY(-100%); } }\n@keyframes ef-rc-plate-b { from { transform: translateY(100%); } }\n@keyframes ef-rc-track { from { opacity: 0; letter-spacing: .5em; } }\n";
	})))();
}

var _60_views_default;
function init__60_views() {
	return (init__60_views = __esmMin((() => {
		_60_views_default = "\n$R .rlc-cv-side, $R .rlc-lt-rail, $R .rlc-lt-stage, $R .rlc-lt-tray, $R .rlc-lt-note, $R .rlc-lt-wallet,\n$R .rlc-ev-missions, $R .rlc-ev-stats > div, $R .rlc-clash-hero, $R .rlc-st-tile, $R .rlc-st-panels .rlc-st-card,\n$R .rlc-profile[data-tab] > .rlc-pf-sheet, $R .rlc-pf-menu, $R .rlc-chat-dock, $R .rlc-ctx {\n  backdrop-filter: none;\n}\n$R .rlc-lt-rail, $R .rlc-lt-stage, $R .rlc-lt-tray, $R .rlc-lt-note, $R .rlc-lt-wallet,\n$R .rlc-ev-missions, $R .rlc-ev-stats > div, $R .rlc-clash-hero, $R .rlc-st-tile, $R .rlc-st-panels .rlc-st-card {\n  border-radius: 0;\n  border-color: var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(180deg, rgba(11, 20, 38, .9), rgba(10, 10, 26, .92));\n}\n$R .rlc-cv-side {\n  border-right-color: var(--ef-border-strong);\n  background: linear-gradient(180deg, rgba(11, 20, 38, .94), rgba(10, 10, 26, .95));\n}\n$R .rlc-profile[data-tab] > .rlc-pf-sheet {\n  border-radius: 0;\n  background: linear-gradient(180deg, rgba(11, 20, 38, .9), rgba(10, 10, 26, .93));\n}\n$R .rlc-st-tile:hover { border-color: var(--ef-accent); }\n$R .rlc-st-tile-name { letter-spacing: -.01em; }\n\n$R .rlc-tabs-text { gap: 26px; }\n$R .rlc-tabs-text button {\n  position: relative;\n  font-size: 11px;\n  letter-spacing: .18em;\n  padding-bottom: 7px;\n  transition: color var(--ef-sweep), border-color var(--ef-sweep);\n}\n$R .rlc-tabs-text button:hover { color: var(--ef-fg); border-bottom-color: var(--ef-border-strong); }\n$R .rlc-tabs-text button[aria-current=page] { color: var(--ef-fg); border-bottom-color: var(--ef-signal); }\n$R .rlc-tabs-text button[aria-current=page]::after {\n  content: \"\";\n  position: absolute;\n  left: 50%;\n  bottom: -9px;\n  width: 8px;\n  height: 5px;\n  transform: translateX(-50%);\n  background: var(--ef-signal);\n  clip-path: polygon(0 0, 100% 0, 50% 100%);\n}\n$R .rlc-sheet-tabs button[aria-selected=true] { border-bottom-color: var(--ef-signal); }\n\n$R .rlc-cv-nav button { border-radius: 0; }\n$R .rlc-cv-mark {\n  border-radius: 0;\n  border: 0;\n  background: linear-gradient(var(--ef-signal), var(--ef-signal)) left top / 3px 100% no-repeat, var(--ef-signal-soft);\n}\n$R .rlc-cv-stats div { border-radius: 0; border-color: var(--ef-border); background: var(--ef-crop-mark); }\n$R .rlc-cv-stats b { font-family: var(--ef-wide); font-stretch: 112%; font-weight: 800; letter-spacing: .02em; }\n$R .rlc-cv-hero::after { background: linear-gradient(180deg, rgba(11, 20, 38, .1), rgba(10, 10, 26, .95)); }\n\n$R .rlc-pf-menu { border-radius: 0; }\n$R .rlc-pf-menu-pill { border-radius: 0; background: var(--ef-hatch-dark), var(--ef-signal); }\n$R .rlc-pf-menu button { border-radius: 0; }\n$R .rlc-pf-menu button[data-pill=true] { color: var(--ef-fg); }\n\n$R .rlc-lt-tabs button, $R .rlc-lt-subtabs button, $R .rlc-lt-rail button, $R .rlc-lt-kinds button { border-radius: 0; }\n$R .rlc-lt-tabs button[aria-pressed=true], $R .rlc-lt-subtabs button[aria-pressed=true], $R .rlc-lt-rail button[aria-pressed=true] {\n  background: var(--ef-hatch-dark), var(--ef-signal);\n  color: var(--ef-fg);\n}\n$R .rlc-lt-tile { border-radius: 0; }\n$R .rlc-lt-tile[aria-pressed=true] {\n  border-color: var(--ef-gold);\n  box-shadow: 0 0 0 1px var(--ef-gold);\n}\n\n$R .rlc-ev-claimbar, $R .rlc-ev-state, $R .rlc-ev-lvl i, $R .rlc-ev-rw, $R .rlc-ev-tag, $R .rlc-ev-option, $R .rlc-ev-page, $R .rlc-ev-xp, $R .rlc-ev-mission { border-radius: 0; }\n$R .rlc-ev-lvl[data-current=true] i { background: var(--ef-signal); color: var(--ef-fg); }\n$R .rlc-ev-xp i { background: var(--ef-accent); }\n$R .rlc-ev-rw[aria-pressed=true] { outline: 1px solid var(--ef-accent); outline-offset: 2px; }\n$R .rlc-ev-bg::after {\n  background: linear-gradient(90deg, rgba(10, 10, 26, .9), rgba(10, 10, 26, .2) 70%), linear-gradient(0deg, rgba(10, 10, 26, .92), transparent 55%);\n}\n$R .rlc-ev-check { border-radius: 0; }\n\n$R .rlc-sto-top .rlc-wallet { border-radius: 0; background: rgba(11, 20, 38, .94); backdrop-filter: none; }\n$R .rlc-sto-hero { border-radius: 0; }\n$R .rlc-sto-hero::before {\n  content: \"\";\n  position: absolute;\n  inset: 10px;\n  z-index: 2;\n  pointer-events: none;\n  background: var(--ef-crop-mark);\n}\n$R .rlc-sto-tile, $R .rlc-sto-offer { border-radius: 0; }\n$R .rlc-sto-tile:hover, $R .rlc-sto-offer:hover { border-color: var(--ef-accent); }\n\n$R .rlc-st-seg { border-radius: 0; }\n$R .rlc-st-switch { border-radius: 0; background: var(--ef-border-strong); }\n$R .rlc-st-switch::after { border-radius: 0; background: var(--ef-fg); }\n$R .rlc-st-switch:checked { background: var(--ef-hatch-dark), var(--ef-signal); }\n$R .rlc-st-switch:checked::after { background: var(--ef-fg); }\n\n$R .rlc-chat-dock {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: var(--ef-chroma) left top / 96px 3px no-repeat, linear-gradient(180deg, rgba(11, 20, 38, .96), rgba(10, 10, 26, .97));\n}\n$R .rlc-ctx { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .7); }\n$R .rlc-col-menu { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .8); }\n$R .rlc-col-menu:hover { border-color: var(--ef-accent); }\n\n$R .rlc-screen h2 { letter-spacing: -.02em; }\n";
	})))();
}

var _65_profile_default;
function init__65_profile() {
	return (init__65_profile = __esmMin((() => {
		_65_profile_default = "\n$R .rlc-profile[data-tab] > .rlc-pf-sheet {\n  animation: ef-pf-in .7s cubic-bezier(.25, .8, .25, 1) .14s both;\n  border-radius: 0;\n}\n$R .rlc-profile > .rlc-ms { animation: ef-pf-in .7s cubic-bezier(.25, .8, .25, 1) .14s both; }\n@keyframes ef-pf-in {\n  from { opacity: 0; transform: translateY(64px); }\n  35%  { opacity: 1; }\n}\n$R .rlc-profile[data-tab] > .rlc-pf-showcase { transition-duration: .6s, .6s; }\n$R .rlc-pf-name, $R .rlc-pf-id[data-bare] { transition-duration: .6s; }\n\n$R .rlc-profile[data-tab=summary] > .rlc-pf-bg::after {\n  background:\n    linear-gradient(to right, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    linear-gradient(to bottom, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    linear-gradient(90deg, rgba(10, 10, 26, .92) 0%, rgba(10, 10, 26, .55) 40%, transparent 72%),\n    linear-gradient(0deg, rgba(10, 10, 26, .9) 0%, transparent 46%);\n}\n\n$R .rlc-profile[data-tab=summary] > .rlc-pf-showcase::after {\n  content: \"PERSONNEL\";\n  position: absolute;\n  z-index: -1;\n  right: 0;\n  top: -96px;\n  color: transparent;\n  -webkit-text-stroke: 1px rgba(239, 225, 214, .13);\n  font: 800 118px/1 var(--ef-wide);\n  font-stretch: 125%;\n  letter-spacing: -.02em;\n  pointer-events: none;\n}\n\n$R .rlc-profile .rlc-pf-id::before {\n  content: \"\";\n  position: absolute;\n  inset: -16px;\n  z-index: -1;\n  pointer-events: none;\n  background: var(--ef-crop-mark);\n}\n$R .rlc-profile[data-tab=summary] .rlc-pf-id::after {\n  content: \"\";\n  position: absolute;\n  z-index: -1;\n  inset: -12px;\n  border-radius: 50%;\n  pointer-events: none;\n  background: repeating-conic-gradient(rgba(239, 225, 214, .38) 0 .8deg, transparent .8deg 7.5deg);\n  -webkit-mask: radial-gradient(circle, transparent 0 64%, #000 64.5% 68%, transparent 68.5%);\n}\n$R .rlc-pf-level {\n  border-radius: 0;\n  border-color: transparent;\n  background: var(--ef-hatch-dark), var(--ef-signal);\n  color: var(--ef-fg);\n  font: 800 11px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .1em;\n  padding: 2px 9px;\n}\n\n$R .rlc-profile .rlc-pf-who { gap: 10px; }\n$R .rlc-profile[data-tab=summary] .rlc-pf-who::before {\n  content: \"OPERATOR FILE  //  PERSONNEL RECORD\";\n  padding-left: 16px;\n  color: var(--ef-fg-muted);\n  font: 700 10px/12px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .24em;\n  white-space: pre;\n  background: linear-gradient(var(--ef-signal), var(--ef-signal)) left 2px / 8px 8px no-repeat;\n}\n$R .rlc-pf-name {\n  font-weight: 800;\n  letter-spacing: -.025em;\n  text-shadow: 0 4px 28px rgba(10, 10, 26, .9);\n}\n$R .rlc-profile[data-tab=summary] .rlc-pf-name::after {\n  content: \"\";\n  display: block;\n  width: 150px;\n  height: 3px;\n  margin-top: 16px;\n  background: var(--ef-chroma);\n}\n$R .rlc-pf-title {\n  margin: 0;\n  padding: 4px 11px;\n  border: 1px solid var(--ef-accent);\n  background: rgba(184, 41, 106, .14);\n  color: var(--ef-accent-text);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n  text-transform: uppercase;\n}\n$R .rlc-profile .rlc-pf-line { gap: 8px; margin-top: 2px; }\n$R .rlc-profile .rlc-pf-line > * {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  min-height: 34px;\n  padding: 5px 12px;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .66);\n  color: var(--ef-fg);\n}\n$R .rlc-profile .rlc-pf-line > .rlc-rank { box-shadow: inset 3px 0 0 var(--ef-gold); font-size: 15px; }\n$R .rlc-profile .rlc-pf-line > span:not(.rlc-rank) {\n  color: var(--ef-fg-muted);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .14em;\n  text-transform: uppercase;\n}\n\n$R .rlc-profile[data-tab=summary]::after {\n  content: \"ENDFIELD INDUSTRIES  //  PERSONNEL RECORD  //  TALOS-II  ·  0118\";\n  position: absolute;\n  z-index: 1;\n  left: 48px;\n  bottom: 30px;\n  padding-top: 12px;\n  color: var(--ef-fg-subtle);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .24em;\n  white-space: pre;\n  pointer-events: none;\n  background:\n    repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 40px) left top / 100% 7px no-repeat,\n    repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 8px) left top / 100% 3px no-repeat;\n}\n";
	})))();
}

var _66_profile_dossier_default;
function init__66_profile_dossier() {
	return (init__66_profile_dossier = __esmMin((() => {
		_66_profile_dossier_default = "\n$R .rlc-profile[data-tab=summary] > .rlc-pf-showcase { top: 21%; }\n$R .rlc-profile[data-tab=summary] > .rlc-pf-showcase::after { top: -58px; }\n\n$R .rlc-profile > .ef-dossier {\n  position: absolute;\n  z-index: 1;\n  left: 48px;\n  right: 48px;\n  bottom: 80px;\n  height: 236px;\n  display: grid;\n  grid-template-columns: 1fr 1.2fr 1.2fr;\n  gap: 14px;\n  animation: ef-pf-in .7s cubic-bezier(.25, .8, .25, 1) .2s both;\n}\n$R .rlc-profile:not([data-tab=summary]) > .ef-dossier { display: none; }\n\n$R .ef-dos-panel {\n  position: relative;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 14px 16px;\n  border: 1px solid var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .8), rgba(10, 10, 26, .8));\n}\n$R .ef-dos-panel::before {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  left: -1px;\n  width: 64px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .ef-dos-panel h4 {\n  margin: 0;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n}\n$R .ef-dos-panel h4::before { content: \"\"; flex: none; width: 8px; height: 8px; background: var(--ef-signal); }\n$R .ef-dos-panel h4 small { margin-left: auto; color: var(--ef-fg-subtle); font-size: 9px; letter-spacing: .18em; }\n\n$R .ef-dos-big { display: flex; align-items: baseline; gap: 10px; }\n$R .ef-dos-big b { color: var(--ef-fg); font: 800 42px/1 var(--ef-wide); font-stretch: 112%; letter-spacing: -.01em; }\n$R .ef-dos-big b i { font-style: normal; font-size: 20px; color: var(--ef-fg-muted); margin-left: 2px; }\n$R .ef-dos-big span { color: var(--ef-accent-text); font: 700 10px var(--ef-wide); font-stretch: 118%; letter-spacing: .2em; }\n$R .ef-dos-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 0; }\n$R .ef-dos-stats div { padding-left: 8px; border-left: 2px solid var(--ef-border-strong); }\n$R .ef-dos-stats dt { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-dos-stats dd { margin: 2px 0 0; color: var(--ef-fg); font: 800 17px var(--ef-wide); font-stretch: 108%; }\n$R .ef-dos-stats dd i { font-style: normal; color: var(--ef-fg-subtle); margin: 0 3px; }\n$R .ef-dos-form { display: flex; gap: 3px; margin-top: auto; }\n$R .ef-dos-form i { flex: 1; height: 10px; background: rgba(226, 85, 107, .75); }\n$R .ef-dos-form i[data-win=true] { background: var(--rlc-color-win, #5fc79a); }\n$R .ef-dos-form i:last-child { box-shadow: 0 0 0 1px var(--ef-fg); }\n\n$R .ef-dos-ops { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }\n$R .ef-dos-op { margin: 0; min-width: 0; display: flex; flex-direction: column; gap: 6px; }\n$R .ef-dos-op-art {\n  position: relative;\n  display: block;\n  width: 100%;\n  max-width: 96px;\n  aspect-ratio: 1;\n  border: 1px solid var(--ef-border-strong);\n  background: #0b1426 center / cover no-repeat;\n}\n$R .ef-dos-op:first-child .ef-dos-op-art { border-color: var(--ef-gold); }\n$R .ef-dos-op-art em {\n  position: absolute;\n  left: -1px;\n  top: -1px;\n  padding: 2px 5px;\n  background: rgba(10, 10, 26, .88);\n  color: var(--ef-fg);\n  font: 800 9px var(--ef-wide);\n  font-stretch: 112%;\n  font-style: normal;\n  letter-spacing: .1em;\n}\n$R .ef-dos-op figcaption { display: flex; flex-direction: column; gap: 1px; min-width: 0; }\n$R .ef-dos-op figcaption > b { font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-dos-op figcaption small { color: var(--ef-fg-muted); font: 700 10px var(--ef-wide); font-stretch: 108%; letter-spacing: .06em; }\n\n$R .ef-dos-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }\n$R .ef-dos-list li {\n  display: grid;\n  grid-template-columns: 34px minmax(0, 1fr) 76px;\n  align-items: center;\n  gap: 10px;\n  padding-bottom: 8px;\n  border-bottom: 1px solid var(--ef-border);\n}\n$R .ef-dos-list li:last-child { border-bottom: 0; padding-bottom: 0; }\n$R .ef-dos-list img { width: 34px; height: 34px; border: 1px solid var(--ef-border-strong); object-fit: cover; }\n$R .ef-dos-name { display: flex; flex-direction: column; min-width: 0; }\n$R .ef-dos-name b { font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-dos-name small { color: var(--ef-fg-muted); font: 700 10px var(--ef-wide); font-stretch: 108%; letter-spacing: .06em; }\n$R .ef-dos-rate { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }\n$R .ef-dos-rate b { font: 800 14px var(--ef-wide); font-stretch: 108%; }\n$R .ef-dos-rate i { display: block; width: 100%; height: 3px; background: linear-gradient(90deg, var(--ef-accent) var(--w), var(--ef-border-strong) 0); }\n\n$R .ef-dos-scan, $R .ef-dossier > .ef-dos-empty {\n  grid-column: 1 / -1;\n  align-self: center;\n  justify-self: start;\n  margin: 0;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .24em;\n}\n$R .ef-dos-scan i { display: inline-block; width: 4px; height: 4px; margin-left: 5px; background: var(--ef-accent); animation: ef-dos-blink 1.2s steps(1) infinite; }\n$R .ef-dos-scan i:nth-child(2) { animation-delay: .2s; }\n$R .ef-dos-scan i:nth-child(3) { animation-delay: .4s; }\n@keyframes ef-dos-blink { 50% { opacity: 0; } }\n$R .ef-dos-panel .ef-dos-empty { margin: auto 0; color: var(--ef-fg-subtle); font: 700 10px var(--ef-wide); letter-spacing: .2em; }\n\n$R .ef-dos-panel [data-tier=IRON], $R .ef-dos-panel [data-tier=BRONZE] { --ef-tier: #a5704c; }\n$R .ef-dos-panel [data-tier=SILVER] { --ef-tier: #a9b6c2; }\n$R .ef-dos-panel [data-tier=GOLD] { --ef-tier: #d8b26a; }\n$R .ef-dos-panel [data-tier=PLATINUM] { --ef-tier: #4fb7a6; }\n$R .ef-dos-panel [data-tier=EMERALD] { --ef-tier: #5fc79a; }\n$R .ef-dos-panel [data-tier=DIAMOND] { --ef-tier: #6f9cc4; }\n$R .ef-dos-panel [data-tier=MASTER] { --ef-tier: #8f8de0; }\n$R .ef-dos-panel [data-tier=GRANDMASTER] { --ef-tier: #e2556b; }\n$R .ef-dos-panel [data-tier=CHALLENGER] { --ef-tier: #e9cf98; }\n$R .ef-dos-stats div[data-tier] { border-left-color: var(--ef-tier, var(--ef-border-strong)); }\n$R .ef-dos-stats div[data-tier] dt { color: var(--ef-tier, var(--ef-fg-subtle)); }\n$R .ef-dos-sub { margin: 0; color: var(--ef-fg-muted); font: 700 10px var(--ef-wide); font-stretch: 108%; letter-spacing: .08em; }\n$R .ef-dos-sub b { color: var(--ef-fg); margin-right: 4px; }\n$R .ef-dos-past { display: flex; gap: 6px; margin: 0; }\n$R .ef-dos-past span {\n  display: inline-flex;\n  align-items: baseline;\n  gap: 5px;\n  padding: 2px 7px;\n  border: 1px solid var(--ef-tier, var(--ef-border-strong));\n  color: var(--ef-tier, var(--ef-fg));\n  font: 800 10px var(--ef-wide);\n  font-stretch: 108%;\n  letter-spacing: .06em;\n}\n$R .ef-dos-past small { color: var(--ef-fg-subtle); font-weight: 700; font-size: 9px; }\n$R .ef-dos-meta { display: flex; align-items: center; gap: 5px; margin-top: 3px; white-space: nowrap; font-size: 9px; letter-spacing: .04em; }\n$R .ef-dos-meta b {\n  padding: 1px 5px;\n  background: var(--ef-surface-2);\n  color: var(--ef-fg);\n  font: 800 9px var(--ef-wide);\n  font-stretch: 108%;\n  letter-spacing: .06em;\n}\n$R .ef-dos-meta b[data-tier=\"0\"] { background: var(--ef-hatch-dark), var(--ef-signal); }\n$R .ef-dos-meta b[data-tier=\"1\"] { background: var(--ef-accent); color: #0a0a1a; }\n$R .ef-dos-meta b[data-tier=\"2\"] { background: var(--ef-peri); color: #0a0a1a; }\n$R .ef-dos-meta b[data-tier=\"3\"] { background: var(--ef-slate); }\n";
	})))();
}

var _67_profile_customize_default;
function init__67_profile_customize() {
	return (init__67_profile_customize = __esmMin((() => {
		_67_profile_customize_default = "\n$R .rlc-profile > .ef-pf-customize {\n  position: absolute;\n  z-index: 2;\n  right: 32px;\n  bottom: 28px;\n  padding: 12px 18px;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .74);\n  box-shadow: inset 3px 0 0 var(--ef-signal);\n  color: var(--ef-fg);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n  cursor: pointer;\n  animation: rlc-fade .3s ease both;\n}\n$R .rlc-profile > .ef-pf-customize:hover { border-color: var(--ef-accent); }\n$R .rlc-profile:not([data-tab=summary]) > .ef-pf-customize,\n$R .rlc-profile:not([data-tab=summary]) > .ef-pf-drawer { display: none; }\n\n$R .rlc-profile[data-ef-own][data-ef-bg] > .rlc-pf-bg {\n  background-image: var(--ef-pf-bg) !important;\n  background-position: 50% 50% !important;\n}\n\n$R .rlc-profile .rlc-pf-who::before { order: 0; }\n$R .rlc-profile .rlc-pf-name { order: 1; }\n$R .rlc-profile .rlc-pf-title { order: 2; }\n$R .rlc-profile .rlc-pf-line { order: 3; }\n$R .rlc-profile[data-ef-callsign] .rlc-pf-title { display: none; }\n$R .rlc-profile[data-ef-callsign] .rlc-pf-who::after {\n  content: var(--ef-callsign);\n  order: 2;\n  padding: 4px 11px;\n  border: 1px solid var(--ef-accent);\n  background: rgba(184, 41, 106, .14);\n  color: var(--ef-accent-text);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n  text-transform: uppercase;\n}\n\n$R .rlc-profile[data-ef-noghost] > .rlc-pf-showcase::after { display: none; }\n$R .rlc-profile[data-ef-nodata] > .ef-dossier { display: none; }\n\n$R .rlc-profile > .ef-pf-drawer {\n  position: absolute;\n  z-index: 4;\n  top: 84px;\n  right: 32px;\n  bottom: 84px;\n  width: 448px;\n  display: flex;\n  flex-direction: column;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(#0a0a1a, #0a0a1a);\n  box-shadow: 0 24px 60px rgba(10, 10, 26, .6);\n  animation: ef-pf-in .45s cubic-bezier(.25, .8, .25, 1) both;\n}\n$R .rlc-profile > .ef-pf-drawer[hidden] { display: none; }\n$R .ef-pf-drawer::before {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  left: -1px;\n  width: 96px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .ef-pf-drawer header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 8px; }\n$R .ef-pf-drawer h3 {\n  margin: 0;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--ef-fg);\n  font: 800 12px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n}\n$R .ef-pf-drawer h3::before { content: \"\"; width: 8px; height: 8px; background: var(--ef-signal); }\n$R .ef-pf-drawer h3 small { color: var(--ef-fg-subtle); font-size: 9px; letter-spacing: .2em; }\n$R .ef-pf-x {\n  width: 28px;\n  height: 28px;\n  border: 1px solid var(--ef-border-strong);\n  background: transparent;\n  color: var(--ef-fg-muted);\n  font: 16px/1 sans-serif;\n  cursor: pointer;\n}\n$R .ef-pf-x:hover { border-color: var(--ef-accent); color: var(--ef-fg); }\n$R .ef-pf-tabs { display: flex; gap: 20px; padding: 0 16px 10px; border-bottom: 1px solid var(--ef-border); }\n$R .ef-pf-tabs button {\n  padding: 6px 0;\n  border: 0;\n  border-bottom: 2px solid transparent;\n  background: none;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n  cursor: pointer;\n}\n$R .ef-pf-tabs button:hover { color: var(--ef-fg); }\n$R .ef-pf-tabs button[aria-current=page] { color: var(--ef-fg); border-bottom-color: var(--ef-signal); }\n$R .ef-pf-body { flex: 1; min-height: 0; overflow-y: auto; padding: 14px 16px 16px; }\n$R .ef-pf-body > section[hidden] { display: none; }\n\n$R .ef-pf-grid[data-kind=bg] { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }\n\n$R .ef-pf-search { margin-bottom: 12px; }\n$R .ef-pf-grid[data-kind=icon] { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; }\n$R .ef-pf-icon {\n  position: relative;\n  aspect-ratio: 1;\n  padding: 0;\n  border: 1px solid var(--ef-border);\n  background: #0b1426;\n  cursor: pointer;\n}\n$R .ef-pf-icon img { display: block; width: 100%; height: 100%; object-fit: cover; }\n$R .ef-pf-icon:hover { border-color: var(--ef-border-strong); }\n$R .ef-pf-icon[aria-pressed=true] { border-color: var(--ef-accent); box-shadow: 0 0 0 1px var(--ef-accent); }\n\n$R .ef-pf-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }\n$R .ef-pf-field > span { color: var(--ef-fg-muted); font: 700 10px var(--ef-wide); font-stretch: 118%; letter-spacing: .2em; }\n$R .ef-pf-seg { display: flex; }\n$R .ef-pf-seg button {\n  flex: 1;\n  padding: 8px 6px;\n  border: 1px solid var(--ef-border-strong);\n  margin-left: -1px;\n  background: rgba(10, 10, 26, .6);\n  color: var(--ef-fg-muted);\n  font: 600 12px var(--rlc-font-body);\n  cursor: pointer;\n}\n$R .ef-pf-seg button:first-child { margin-left: 0; }\n$R .ef-pf-seg button:hover { color: var(--ef-fg); }\n$R .ef-pf-seg button[aria-pressed=true] { position: relative; border-color: transparent; background: var(--ef-hatch-dark), var(--ef-signal); color: var(--ef-fg); }\n$R .ef-pf-note { margin: 4px 0 0; color: var(--ef-fg-subtle); font-size: 12px; line-height: 1.4; }\n";
	})))();
}

var _68_profile_soloq_default;
function init__68_profile_soloq() {
	return (init__68_profile_soloq = __esmMin((() => {
		_68_profile_soloq_default = "$R .rlc-profile > .ef-sq {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  grid-auto-rows: 300px;\n  gap: 14px;\n  padding: 4px 0 8px;\n  animation: ef-pf-in .7s cubic-bezier(.25, .8, .25, 1) .14s both;\n}\n$R .ef-sq-panel { min-height: 0; overflow-y: auto; overscroll-behavior: contain; }\n$R .ef-sq-panel > * { flex-shrink: 0; }\n$R .ef-sq-panel[data-kind=wait] { grid-column: 2 / -1; justify-content: center; }\n$R .ef-sq-panel .ef-dos-scan { align-self: flex-start; }\n\n$R .ef-sq-rank { display: flex; align-items: center; gap: 14px; }\n$R .ef-sq-crest { flex: none; width: 72px; height: 72px; background: center / contain no-repeat; }\n$R .ef-sq-rank[data-tier=UNRANKED] .ef-sq-crest { border: 1px dashed var(--ef-border-strong); }\n$R .ef-sq-rank > div { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }\n$R .ef-sq-rank b { color: var(--ef-fg); font: 800 24px/1 var(--ef-wide); font-stretch: 112%; text-transform: uppercase; letter-spacing: .02em; }\n$R .ef-sq-rank small { color: var(--ef-accent-text); font: 700 11px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-lp { display: block; height: 4px; margin-top: 2px; background: var(--ef-border-strong); }\n$R .ef-sq-lp i { display: block; height: 100%; background: var(--ef-gold); }\n\n$R .ef-sq-panel .ef-dos-stats dt { white-space: nowrap; letter-spacing: .12em; }\n$R .ef-sq-panel .ef-dos-stats dd { font-size: 14px; text-transform: uppercase; }\n$R .ef-sq-recent { display: flex; flex-direction: column; gap: 6px; margin-top: auto; }\n$R .ef-sq-recent p { margin: 0; display: flex; align-items: baseline; gap: 10px; }\n$R .ef-sq-recent small { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-recent small:last-child { margin-left: auto; }\n$R .ef-sq-recent b { color: var(--ef-fg); font: 800 15px var(--ef-wide); font-stretch: 108%; }\n$R .ef-sq-recent em { font: 700 9px var(--ef-wide); font-style: normal; font-stretch: 112%; letter-spacing: .16em; color: rgba(226, 85, 107, .95); }\n$R .ef-sq-recent em[data-win=true] { color: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-recent .ef-dos-form { margin-top: 0; }\n\n$R .ef-sq-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 14px; margin: 0; }\n$R .ef-sq-grid div { padding-left: 8px; border-left: 2px solid var(--ef-border-strong); }\n$R .ef-sq-grid div:first-child { border-left-color: var(--ef-gold); }\n$R .ef-sq-grid dt { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-grid dd { margin: 2px 0 0; color: var(--ef-fg); font: 800 17px var(--ef-wide); font-stretch: 108%; white-space: nowrap; }\n\n$R .ef-sq-legend { margin: 0; display: flex; justify-content: space-between; font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-legend [data-side=win] { color: var(--ef-gold); }\n$R .ef-sq-legend [data-side=loss] { color: var(--ef-accent-text); }\n$R .ef-sq-vs { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }\n$R .ef-sq-vs li { display: grid; grid-template-columns: 56px minmax(0, 1fr) 56px; align-items: center; column-gap: 10px; row-gap: 4px; }\n$R .ef-sq-vs li > b { grid-row: 1 / 3; color: var(--ef-fg-muted); font: 800 12.5px var(--ef-wide); font-stretch: 106%; }\n$R .ef-sq-vs li > b:last-of-type { grid-column: 3; text-align: right; }\n$R .ef-sq-vs li[data-better=win] > b:first-of-type { color: var(--ef-gold); }\n$R .ef-sq-vs li[data-better=loss] > b:last-of-type { color: var(--ef-fg); }\n$R .ef-sq-vs li > small { grid-column: 2; grid-row: 1; text-align: center; color: var(--ef-fg-subtle); font: 700 8.5px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-tug { grid-column: 2; grid-row: 2; position: relative; height: 6px; background: rgba(224, 112, 154, .55); }\n$R .ef-sq-tug i { position: absolute; inset: 0 auto 0 0; width: var(--a); background: var(--ef-gold); box-shadow: 2px 0 0 rgba(10, 10, 26, .95); }\n$R .ef-sq-tug::after { content: \"\"; position: absolute; left: 50%; top: -2px; bottom: -2px; width: 1px; background: var(--ef-fg); }\n\n$R .ef-sq-rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }\n$R .ef-sq-rows li { display: grid; grid-template-columns: minmax(0, 1fr) auto 44px; grid-template-rows: auto 3px; align-items: center; column-gap: 10px; row-gap: 4px; }\n$R .ef-sq-rows li > span { color: var(--ef-fg); font: 700 11px var(--ef-wide); font-stretch: 112%; letter-spacing: .12em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-sq-rows li > small { color: var(--ef-fg-muted); font: 700 10px var(--ef-wide); font-stretch: 108%; letter-spacing: .06em; white-space: nowrap; }\n$R .ef-sq-rows li > b { grid-column: 3; grid-row: 1; text-align: right; font: 800 13px var(--ef-wide); font-stretch: 108%; color: var(--ef-accent-text); }\n$R .ef-sq-rows li[data-good=true] > b { color: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-rows li > i { grid-column: 1 / -1; grid-row: 2; display: block; height: 3px; background: linear-gradient(90deg, var(--ef-accent) var(--w), var(--ef-border-strong) 0); }\n$R .ef-sq-rows li[data-good=true] > i { background: linear-gradient(90deg, var(--rlc-color-win, #5fc79a) var(--w), var(--ef-border-strong) 0); }\n\n$R .ef-sq-noicon { width: 34px; height: 34px; border: 1px solid var(--ef-border-strong); }\n\n$R .ef-sq-panel .ef-dos-big[data-sign=up] b { color: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-panel .ef-dos-big[data-sign=down] b { color: var(--ef-accent-text); }\n$R .ef-sq-lpbars { position: relative; display: flex; gap: 2px; height: 52px; margin-top: auto; }\n$R .ef-sq-lpbars::after { content: \"\"; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: var(--ef-border-strong); }\n$R .ef-sq-lpbars i { position: relative; flex: 1; }\n$R .ef-sq-lpbars i::before { content: \"\"; position: absolute; left: 0; right: 0; height: max(2px, calc(var(--h) / 2)); }\n$R .ef-sq-lpbars i[data-up=true]::before { bottom: 50%; background: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-lpbars i[data-up=false]::before { top: 50%; background: rgba(226, 85, 107, .85); }\n\n$R .ef-sq-grid[data-cols=\"3\"] { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n$R .ef-sq-grid dt { white-space: nowrap; }\n$R .ef-sq-grid[data-cols=\"3\"] dt { letter-spacing: .1em; }\n$R .ef-sq-tags { margin: auto 0 0; display: flex; flex-wrap: wrap; gap: 6px; }\n$R .ef-sq-tags span { padding: 3px 7px; border: 1px solid var(--ef-border-strong); color: var(--ef-fg-muted); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; }\n$R .ef-sq-tags span[data-tone=up] { border-color: rgba(95, 199, 154, .55); color: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-tags span[data-tone=down] { border-color: rgba(224, 112, 154, .5); color: var(--ef-accent-text); }\n\n$R .ef-sq-seasons { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }\n$R .ef-sq-seasons li { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; align-items: center; gap: 10px; padding-bottom: 6px; border-bottom: 1px solid var(--ef-border); }\n$R .ef-sq-seasons li:last-child { border-bottom: 0; padding-bottom: 0; }\n$R .ef-sq-seasons img { width: 26px; height: 26px; object-fit: contain; }\n$R .ef-sq-seasons span { color: var(--ef-fg-muted); font: 700 10px var(--ef-wide); font-stretch: 112%; letter-spacing: .12em; }\n$R .ef-sq-seasons b { color: var(--ef-fg); font: 800 12px var(--ef-wide); font-stretch: 108%; text-transform: uppercase; letter-spacing: .04em; }\n$R .ef-sq-seasons li[data-now=true] span, $R .ef-sq-seasons li[data-now=true] b { color: var(--ef-gold); }\n\n$R .ef-sq-panel [data-t=phys] { --ef-t: var(--ef-gold); }\n$R .ef-sq-panel [data-t=magic] { --ef-t: var(--ef-peri); }\n$R .ef-sq-panel [data-t=true] { --ef-t: var(--ef-fg); }\n$R .ef-sq-panel [data-t=all] { --ef-t: var(--ef-accent); }\n$R .ef-sq-panel .ef-pgr-bar { grid-template-columns: 48px minmax(0, 1fr) 46px; }\n\n$R .ef-sq-chart { position: relative; flex-shrink: 0; height: 92px; margin: auto 0 6px 72px; }\n$R .ef-sq-panel[data-kind=seasons] .ef-sq-chart { height: 74px; margin: 6px 0 10px 72px; }\n$R .ef-sq-chart-line { position: absolute; left: 0; right: 0; height: 0; border-top: 1px dashed rgba(239, 225, 214, .14); }\n$R .ef-sq-chart-line small { position: absolute; right: calc(100% + 8px); top: -6px; white-space: nowrap; color: var(--ef-fg-subtle); font: 700 8px var(--ef-wide); font-stretch: 108%; letter-spacing: .1em; }\n$R .ef-sq-chart svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n$R .ef-sq-chart polyline { fill: none; stroke: var(--ef-gold); stroke-width: 2; stroke-linejoin: round; }\n$R .ef-sq-chart i { position: absolute; width: 6px; height: 6px; margin: -3px 0 0 -3px; background: var(--ef-gold); }\n$R .ef-sq-chart i[data-win=true] { background: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-chart i[data-win=false] { background: rgba(226, 85, 107, .95); }\n$R .ef-sq-chart[data-kind=seasons] i { width: 8px; height: 8px; margin: -4px 0 0 -4px; transform: rotate(45deg); }\n$R .ef-sq-chart-x { position: absolute; left: 0; right: 0; top: calc(100% + 6px); margin: 0; display: flex; justify-content: space-between; color: var(--ef-fg-subtle); font: 700 8px var(--ef-wide); font-stretch: 108%; letter-spacing: .1em; }\n$R .ef-sq-panel[data-kind=seasons] .ef-sq-chart { margin-bottom: 24px; }\n";
	})))();
}

var _70_champselect_default;
function init__70_champselect() {
	return (init__70_champselect = __esmMin((() => {
		_70_champselect_default = "\n$R .rlc-champselect { --cs-ease: cubic-bezier(.16, 1, .3, 1); }\n\n$R .rlc-cs-cell { border-radius: 0; border-color: var(--ef-border); }\n$R .rlc-cs-cell::before {\n  content: \"\";\n  position: absolute;\n  inset: 3px;\n  z-index: 1;\n  pointer-events: none;\n  background: var(--ef-crop-mark);\n  opacity: .8;\n}\n$R .rlc-cs-cell::after {\n  border-width: 1px;\n  border-radius: 0;\n  box-shadow: none;\n  background: linear-gradient(var(--cs-accent), var(--cs-accent)) left top / 16px 3px no-repeat,\n              linear-gradient(var(--cs-accent), var(--cs-accent)) right bottom / 16px 3px no-repeat;\n}\n$R .rlc-cs-cell > .rlc-cs-pos { border-radius: 0; background: rgba(10, 10, 26, .82); border-color: var(--ef-border-strong); }\n$R .rlc-cs-you {\n  border-radius: 0;\n  background: var(--ef-signal);\n  color: var(--ef-fg);\n  font-family: var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .16em;\n}\n$R .rlc-cs-cell > .rlc-cs-intent { border-radius: 0; }\n$R .rlc-cs-spell, $R .rlc-cs-cell > .rlc-cs-sub img { border-radius: 0; }\n$R .rlc-cs-team-title {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 10px;\n  letter-spacing: .22em;\n}\n$R .rlc-cs-team-title::before {\n  content: \"\";\n  width: 8px;\n  height: 8px;\n  background: var(--cs-blue);\n}\n$R .rlc-cs-side[data-side=theirs] .rlc-cs-team-title { justify-content: flex-end; padding-right: 84px; }\n$R .rlc-cs-side[data-side=theirs] .rlc-cs-team-title::before { order: 2; background: var(--cs-red); }\n\n$R .rlc-cs-clock {\n  font-family: var(--ef-wide);\n  font-stretch: 118%;\n  font-weight: 700;\n  font-size: 10px;\n  letter-spacing: .24em;\n}\n$R .rlc-cs-timer { color: var(--ef-fg); }\n$R .rlc-cs-title { font-weight: 800; letter-spacing: -.015em; }\n$R .rlc-cs-timebar { border-radius: 0; height: 3px; background: var(--ef-border-strong); }\n$R .rlc-champselect[data-turn=true] .rlc-cs-timebar { height: 4px; }\n$R .rlc-champselect[data-turn=true] .rlc-cs-timebar i { background: var(--ef-signal); }\n\n$R .rlc-cs-ban { border-radius: 0; }\n$R .rlc-cs-ban img { border-radius: 0; }\n$R .rlc-cs-side .rlc-cs-bans img, $R .rlc-cs-ban-empty { border-radius: 0; }\n$R .rlc-cs-ban[data-state=hidden]::before { border-radius: 0; }\n\n$R .rlc-cs-stage-sub {\n  font-size: 10px;\n  letter-spacing: .24em;\n}\n$R .rlc-cs-champ-name { letter-spacing: .1em; }\n$R .rlc-cs-stage-line { background: var(--ef-chroma); opacity: .9; height: 3px; }\n$R .rlc-champselect[data-stage=full] .rlc-cs-stage-line { background: var(--ef-chroma); }\n\n$R .rlc-cs-drawer {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .9), rgba(10, 10, 26, .9));\n}\n$R .rlc-cs-drawer-head h2 {\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n  text-transform: uppercase;\n  color: var(--ef-fg-muted);\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n$R .rlc-cs-drawer-head h2::before { content: \"\"; width: 8px; height: 8px; background: var(--ef-signal); }\n$R .rlc-cs-drawer-close { border-radius: 0; }\n$R .rlc-cs-drawer-tools .rlc-cs-search { height: 34px; }\n$R .rlc-cs-sort .rlc-queue-chip { height: 34px; font-size: 12px; }\n$R .rlc-cs-sort-dir { color: var(--ef-accent-text); font-weight: 800; }\n$R .rlc-cs-sort .rlc-queue-chip[aria-pressed=true] .rlc-cs-sort-dir { color: var(--ef-fg); }\n\n$R .rlc-cs-wave {\n  position: absolute;\n  inset: 0;\n  z-index: 3;\n  pointer-events: none;\n}\n$R .rlc-cs-wave::before,\n$R .rlc-cs-wave::after {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n}\n$R .rlc-cs-wave::before {\n  box-shadow: inset 0 0 0 2px rgba(232, 138, 169, .9), inset 0 0 90px 4px rgba(184, 41, 106, .38);\n  animation: ef-cs-wave-edge 1s ease-out infinite;\n}\n$R .rlc-cs-wave::after {\n  border: 3px solid var(--ef-accent-text);\n  box-shadow: 0 0 28px 3px rgba(224, 112, 154, .6), inset 0 0 28px 3px rgba(224, 112, 154, .38);\n  animation: ef-cs-wave-in 1s cubic-bezier(.2, .55, .35, 1) infinite;\n}\n@keyframes ef-cs-wave-edge { 0% { opacity: .3; } 10% { opacity: 1; } 60%, 100% { opacity: 0; } }\n@keyframes ef-cs-wave-in { 0% { opacity: 1; transform: scale(1); } 65% { opacity: .7; } 100% { opacity: 0; transform: scale(.8); } }\n$R[data-motion=reduced] .rlc-cs-wave::after, $R[data-motion=off] .rlc-cs-wave::after { display: none; }\n$R[data-motion=off] .rlc-cs-wave::before { animation: none; opacity: .55; }\n$R .rlc-cs-champ { border-radius: 0; border-width: 1px; border-color: var(--ef-border); }\n$R .rlc-cs-champ:hover { border-color: var(--ef-border-strong); }\n$R .rlc-cs-champ[aria-pressed=true] { border-color: var(--ef-accent); box-shadow: 0 0 0 1px var(--ef-accent); }\n$R .rlc-cs-tile[data-wanted=true] .rlc-cs-champ { border-color: var(--ef-gold); }\n$R .rlc-cs-tile-name { font-size: 11px; }\n$R .rlc-cs-bench .rlc-cs-champ { border-radius: 0; }\n\n$R .rlc-cs-bar {\n  position: relative;\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: var(--ef-ruler), var(--ef-crop-mark), linear-gradient(rgba(11, 20, 38, .95), rgba(11, 20, 38, .95));\n}\n$R .rlc-cs-bar::before {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  left: -1px;\n  width: 96px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .rlc-cs-spell-slot, $R .rlc-cs-spell-slot img { border-radius: 0; }\n$R .rlc-cs-page-name { font-size: 12px; color: var(--ef-fg-muted); }\n\n$R .rlc-cs-view { top: 2px; filter: drop-shadow(0 6px 14px rgba(10, 10, 26, .5)); }\n$R .rlc-cs-view button {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  padding: 5px 12px;\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .72);\n  color: var(--ef-fg-muted);\n  font: 800 9.5px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n  transition: color var(--ef-sweep), background-color var(--ef-sweep), border-color var(--ef-sweep);\n}\n$R .rlc-cs-view button::before { content: \"\"; width: 6px; height: 6px; background: var(--ef-border-strong); }\n$R .rlc-cs-view button:hover { color: var(--ef-fg); border-color: var(--ef-accent); }\n$R .rlc-cs-view button[aria-pressed=true] { background: var(--ef-hatch-dark), var(--ef-signal); border-color: var(--ef-signal); color: var(--ef-fg); }\n$R .rlc-cs-view button[aria-pressed=true]::before { background: var(--ef-fg); }\n";
	})))();
}

var _80_postgame_default;
function init__80_postgame() {
	return (init__80_postgame = __esmMin((() => {
		_80_postgame_default = "\n$R .rlc-postgame[data-result=win]  { --rlc-pg-tone: var(--ef-gold); }\n$R .rlc-postgame[data-result=loss] { --rlc-pg-tone: #e2556b; }\n$R .rlc-postgame {\n  --ef-pg-blue: var(--rlc-color-teamBlueLine, #6f9cc4);\n  --ef-pg-red:  var(--rlc-color-teamRedLine, #e0709a);\n}\n\n$R .rlc-postgame::before {\n  width: 12px;\n  background:\n    linear-gradient(var(--rlc-pg-tone), var(--rlc-pg-tone)) left top / 3px 100% no-repeat,\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 24px) 6px 0 / 6px 100% no-repeat,\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 6px) 6px 0 / 3px 100% no-repeat;\n}\n$R .rlc-pg-bg::after {\n  background:\n    linear-gradient(to right, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    linear-gradient(to bottom, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    linear-gradient(90deg, rgba(10, 10, 26, .9) 0%, rgba(10, 10, 26, .5) 48%, rgba(10, 10, 26, .2) 80%),\n    linear-gradient(0deg, rgba(10, 10, 26, .92) 0%, transparent 52%);\n}\n\n$R .rlc-pg-scroll { display: flex; flex-direction: column; }\n$R .rlc-pg-scroll > * { flex-shrink: 0; }\n$R .rlc-pg-head { order: 0; position: relative; min-height: 46vh; }\n$R .rlc-pg-scroll > .ef-pg-report { order: 1; margin-bottom: 26px; }\n$R .rlc-pg-detail { order: 2; }\n\n$R .rlc-pg-head::before {\n  content: \"DEBRIEF\";\n  position: absolute;\n  z-index: -1;\n  right: 340px;\n  top: -6vh;\n  color: transparent;\n  -webkit-text-stroke: 1px rgba(239, 225, 214, .07);\n  font: 900 150px/1 var(--ef-wide);\n  font-stretch: 125%;\n  letter-spacing: -.02em;\n  pointer-events: none;\n}\n\n$R .rlc-pg-result {\n  font-family: var(--ef-wide);\n  font-stretch: 116%;\n  font-weight: 800;\n  letter-spacing: -.01em;\n  font-size: clamp(64px, 9vw, 132px);\n  line-height: .9;\n  margin: 0 0 -4px -3px;\n  text-shadow: 0 6px 32px rgba(10, 10, 26, .7);\n}\n$R .rlc-pg-result::before {\n  content: \"OPERATION REPORT\";\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  margin: 0 0 14px 3px;\n  color: var(--rlc-pg-tone);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .32em;\n  text-shadow: none;\n}\n$R .rlc-postgame[data-result=win]  .rlc-pg-result::before { content: \"■  OPERATION COMPLETE\"; }\n$R .rlc-postgame[data-result=loss] .rlc-pg-result::before { content: \"■  OPERATION FAILED\"; }\n$R .rlc-pg-result::after {\n  width: min(100%, 560px);\n  height: 11px;\n  margin-top: 14px;\n  margin-left: 3px;\n  border-radius: 0;\n  background:\n    linear-gradient(var(--rlc-pg-tone), var(--rlc-pg-tone)) left top / 128px 4px no-repeat,\n    var(--ef-ruler);\n}\n\n$R .rlc-pg-portrait {\n  border-radius: 0;\n  border: 1px solid var(--rlc-pg-tone);\n  box-shadow: 0 0 0 3px rgba(10, 10, 26, .85), 0 0 0 4px var(--ef-border-strong);\n  width: 54px;\n  height: 54px;\n}\n$R .rlc-pg-who b { font-size: 24px; font-weight: 800; letter-spacing: .01em; }\n$R .rlc-pg-who span {\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n}\n$R .rlc-pg-who span + span::before { content: \"//\"; margin-right: 12px; color: var(--ef-fg-subtle); }\n\n$R .rlc-pg-numbers div {\n  border-right: 0;\n  border-left: 2px solid var(--ef-border-strong);\n  margin-right: 22px;\n  padding: 0 0 0 12px;\n  min-width: 104px;\n}\n$R .rlc-pg-numbers div:first-child { border-left-color: var(--rlc-pg-tone); }\n$R .rlc-pg-numbers dt {\n  color: var(--ef-fg-subtle);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n  text-transform: uppercase;\n}\n$R .rlc-pg-numbers dd { font: 800 28px/1.15 var(--ef-wide); font-stretch: 108%; letter-spacing: .01em; }\n$R .rlc-pg-numbers small {\n  align-self: flex-start;\n  margin-top: 3px;\n  padding: 1px 6px;\n  border: 1px solid var(--ef-border-strong);\n  color: var(--ef-fg-muted);\n  font: 800 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .12em;\n  text-transform: uppercase;\n}\n$R .rlc-pg-numbers small[data-place=\"1\"] { border-color: var(--ef-gold); background: var(--ef-gold); color: var(--ef-ink); }\n\n$R .rlc-pg-marks { gap: 8px; }\n$R .rlc-pg-marks li {\n  gap: 8px;\n  padding: 4px 12px 4px 4px;\n  border: 1px solid var(--ef-border);\n  background: rgba(10, 10, 26, .62);\n}\n$R .rlc-pg-marks li[data-me=true] { border-color: var(--ef-gold); box-shadow: inset 2px 0 0 var(--ef-gold); }\n$R .rlc-pg-marks small {\n  opacity: 1;\n  color: var(--ef-fg-subtle);\n  font: 700 8.5px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .16em;\n  text-transform: uppercase;\n}\n$R .rlc-pg-marks li[data-me=true] small { color: var(--ef-gold); }\n$R .rlc-pg-marks .rlc-md-mini { border-radius: 0; box-shadow: 0 0 0 1px var(--ef-pg-blue); }\n$R .rlc-pg-marks li[data-team=\"200\"] .rlc-md-mini { box-shadow: 0 0 0 1px var(--ef-pg-red); }\n\n$R .rlc-pg-progress {\n  position: relative;\n  border-radius: 0;\n  border: 1px solid var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .86), rgba(10, 10, 26, .86));\n  backdrop-filter: none;\n  gap: 16px;\n  padding: 18px 20px 16px;\n}\n$R .rlc-pg-progress::before {\n  content: \"PROGRESS\";\n  position: absolute;\n  left: -1px;\n  top: -1px;\n  padding: 3px 10px 3px 8px;\n  background: var(--ef-hatch-dark), var(--ef-signal);\n  color: var(--ef-fg);\n  font: 800 8.5px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .24em;\n}\n$R .rlc-pg-progress > li:first-child { margin-top: 10px; }\n$R .rlc-pg-progress small {\n  color: var(--ef-fg-subtle);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n  text-transform: uppercase;\n}\n$R .rlc-pg-progress b { font-weight: 800; text-transform: capitalize; }\n$R .rlc-pg-delta { font: 800 13px var(--ef-wide); font-stretch: 108%; letter-spacing: .04em; }\n$R .rlc-pg-meter {\n  height: 5px;\n  border-radius: 0;\n  background: repeating-linear-gradient(90deg, rgba(239, 225, 214, .16) 0 1px, transparent 1px 10%), rgba(239, 225, 214, .08);\n}\n$R .rlc-pg-meter i { border-radius: 0; }\n$R .rlc-pg-progress em { font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; text-transform: uppercase; }\n$R .rlc-pg-honors .rlc-md-mini { border-radius: 0; }\n\n$R .rlc-pg-detail {\n  position: relative;\n  border-radius: 0;\n  border: 1px solid var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .88), rgba(10, 10, 26, .88));\n  backdrop-filter: none;\n}\n$R .rlc-pg-detail::before {\n  content: \"\";\n  position: absolute;\n  left: -1px;\n  top: -1px;\n  width: 64px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .rlc-pg-board .rlc-md-board tr[data-me=true] td:first-child { box-shadow: inset 3px 0 0 var(--rlc-pg-tone); }\n";
	})))();
}

var _81_postgame_report_default;
function init__81_postgame_report() {
	return (init__81_postgame_report = __esmMin((() => {
		_81_postgame_report_default = "$R .ef-pg-report { position: relative; display: flex; flex-direction: column; gap: 12px; }\n$R .ef-pg-report[data-state=loading], $R .ef-pg-report[data-state=empty] { padding: 14px 0; }\n$R .ef-pgr-empty {\n  margin: 0;\n  color: var(--ef-fg-subtle);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .24em;\n}\n\n$R .ef-pgr-head {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 10px 16px;\n  padding-bottom: 12px;\n  background: var(--ef-ruler);\n}\n$R .ef-pgr-head h3 {\n  margin: 0;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  color: var(--ef-fg);\n  font: 800 15px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .24em;\n}\n$R .ef-pgr-head h3::before { content: \"\"; width: 10px; height: 10px; background: var(--ef-signal); }\n$R .ef-pgr-head h3 small { color: var(--ef-fg-subtle); font-size: 9px; letter-spacing: .22em; }\n$R .ef-pgr-tags { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }\n$R .ef-pgr-tags li {\n  padding: 3px 8px;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .6);\n  color: var(--ef-fg-muted);\n  font: 800 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .14em;\n}\n$R .ef-pgr-tags li[data-tone=gold] { border-color: var(--ef-gold); color: var(--ef-gold); }\n$R .ef-pgr-tags li[data-tone=accent] { border-color: var(--ef-accent); color: var(--ef-fg); background: var(--ef-hatch-signal), rgba(184, 41, 106, .3); }\n$R .ef-pgr-src {\n  margin: 0 0 0 auto;\n  color: var(--ef-fg-subtle);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .18em;\n}\n$R .ef-pg-report[data-source=eog] .ef-pgr-src { color: var(--ef-gold); }\n\n$R .ef-pgr-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 12px; }\n$R .ef-pgr-panel { grid-column: span 4; }\n$R .ef-pgr-panel[data-kind=spread] { grid-column: span 7; }\n$R .ef-pgr-panel[data-kind=share] { grid-column: span 5; }\n$R .ef-pgr-panel[data-kind=spread]:last-child { grid-column: 1 / -1; }\n\n$R .ef-pgr-panel {\n  position: relative;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 14px 16px;\n  border: 1px solid var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .86), rgba(10, 10, 26, .86));\n}\n$R .ef-pgr-panel::before {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  left: -1px;\n  width: 64px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .ef-pgr-panel h4 {\n  margin: 0;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n}\n$R .ef-pgr-panel h4::before { content: \"\"; flex: none; width: 8px; height: 8px; background: var(--ef-signal); }\n$R .ef-pgr-panel h4 small { margin-left: auto; color: var(--ef-fg-subtle); font-size: 8.5px; letter-spacing: .16em; text-align: right; }\n\n$R .ef-pgr-big { display: flex; align-items: flex-end; gap: 12px; }\n$R .ef-pgr-big > b { color: var(--ef-fg); font: 800 40px/1 var(--ef-wide); font-stretch: 112%; letter-spacing: -.01em; }\n$R .ef-pgr-big > b i { font-style: normal; font-size: 22px; color: var(--ef-fg-muted); margin-left: 2px; }\n$R .ef-pgr-big > span { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding-bottom: 2px; }\n$R .ef-pgr-big > span > small { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; }\n$R .ef-pgr-rank {\n  display: inline-flex;\n  align-items: baseline;\n  gap: 1px;\n  padding: 1px 6px;\n  border: 1px solid var(--ef-border-strong);\n  color: var(--ef-fg-muted);\n  font: 800 11px var(--ef-wide);\n  font-stretch: 108%;\n  font-style: normal;\n  letter-spacing: .04em;\n  white-space: nowrap;\n}\n$R .ef-pgr-rank small { font-size: 8.5px; color: inherit; opacity: .7; letter-spacing: 0; }\n$R .ef-pgr-rank[data-rank=\"1\"] { background: var(--ef-gold); border-color: var(--ef-gold); color: var(--ef-ink); }\n$R .ef-pgr-rank[data-rank=\"2\"], $R .ef-pgr-rank[data-rank=\"3\"] { border-color: var(--ef-gold); color: var(--ef-gold); }\n$R .ef-pgr-gap {\n  margin-left: auto;\n  display: flex;\n  align-items: baseline;\n  gap: 3px;\n  font: 800 22px/1 var(--ef-wide);\n  font-stretch: 108%;\n  font-style: normal;\n}\n$R .ef-pgr-gap small { font-size: 9px; letter-spacing: .16em; color: var(--ef-fg-subtle); }\n$R .ef-pgr-gap[data-sign=up] { color: var(--ef-gold); }\n$R .ef-pgr-gap[data-sign=down] { color: #e2556b; }\n$R .ef-pgr-gap[data-sign=even] { color: var(--ef-fg-muted); }\n\n$R .ef-pgr-say { margin: 0; color: var(--ef-fg-muted); font-size: 12.5px; line-height: 1.35; }\n$R .ef-pgr-say b { color: var(--ef-fg); font-weight: 800; }\n$R .ef-pgr-note { margin: -4px 0 0; color: var(--ef-fg-subtle); font-size: 10.5px; }\n\n$R .ef-pgr-bars { display: flex; flex-direction: column; gap: 8px; }\n$R .ef-pgr-bar { display: grid; grid-template-columns: 64px minmax(0, 1fr) 52px; align-items: center; column-gap: 10px; row-gap: 3px; }\n$R .ef-pgr-bar > span, $R .ef-pgr-spread li > span, $R .ef-pgr-shares li > span {\n  color: var(--ef-fg-subtle);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .14em;\n  white-space: nowrap;\n}\n$R .ef-pgr-bar > b { text-align: right; color: var(--ef-fg); font: 800 13px var(--ef-wide); font-stretch: 106%; }\n$R .ef-pgr-bars[data-kind=share] .ef-pgr-bar { grid-template-columns: 78px minmax(0, 1fr) 52px; }\n$R .ef-pgr-bars[data-kind=share] .ef-pgr-track { height: 10px; }\n$R .ef-pgr-track {\n  position: relative;\n  height: 12px;\n  display: flex;\n  overflow: hidden;\n  background:\n    repeating-linear-gradient(90deg, rgba(239, 225, 214, .12) 0 1px, transparent 1px 10%),\n    rgba(239, 225, 214, .05);\n}\n$R .ef-pgr-track > i { flex: none; height: 100%; transform-origin: left; animation: ef-pgr-grow .9s cubic-bezier(.2, .8, .2, 1) .25s both; }\n$R .ef-pgr-track > i + i { box-shadow: inset 1px 0 0 rgba(10, 10, 26, .9); }\n$R .ef-pgr-panel [data-t=phys]  { --ef-t: var(--ef-gold); }\n$R .ef-pgr-panel [data-t=magic] { --ef-t: var(--ef-peri); }\n$R .ef-pgr-panel [data-t=true]  { --ef-t: var(--ef-fg); }\n$R .ef-pgr-panel [data-t=all], $R .ef-pgr-panel [data-t=share] { --ef-t: var(--ef-accent); }\n$R .ef-pgr-track > i[data-t] { background: var(--ef-t); }\n$R .ef-pgr-track > i[data-t=mitig] { background: var(--ef-hatch-light), rgba(239, 225, 214, .08); box-shadow: inset 0 0 0 1px rgba(239, 225, 214, .3); }\n$R .ef-pgr-track[style*=\"--even\"]::after {\n  content: \"\";\n  position: absolute;\n  top: -2px;\n  bottom: -2px;\n  left: var(--even);\n  width: 2px;\n  background: var(--ef-fg);\n  box-shadow: 0 0 0 1px rgba(10, 10, 26, .9);\n}\n$R .ef-pgr-mix { grid-column: 2; display: flex; gap: 10px; font: 700 9px var(--ef-wide); font-stretch: 108%; letter-spacing: .06em; color: var(--ef-fg-muted); }\n$R .ef-pgr-mix span { display: inline-flex; align-items: center; gap: 4px; }\n$R .ef-pgr-mix span::before { content: \"\"; width: 6px; height: 6px; background: var(--ef-t); }\n\n$R .ef-pgr-legend { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 14px; }\n$R .ef-pgr-legend li {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--ef-fg-subtle);\n  font: 700 8.5px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .14em;\n}\n$R .ef-pgr-legend li b { color: var(--ef-fg-muted); }\n$R .ef-pgr-legend li::before { content: \"\"; width: 8px; height: 8px; background: var(--ef-t, var(--ef-fg-muted)); }\n$R .ef-pgr-legend li[data-t=mitig]::before { background: var(--ef-hatch-light), rgba(239, 225, 214, .08); box-shadow: inset 0 0 0 1px rgba(239, 225, 214, .4); }\n\n$R .ef-pgr-mini { margin: auto 0 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }\n$R .ef-pgr-mini div { padding-left: 8px; border-left: 2px solid var(--ef-border-strong); min-width: 0; }\n$R .ef-pgr-mini dt { color: var(--ef-fg-subtle); font: 700 8.5px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; white-space: nowrap; }\n$R .ef-pgr-mini dd { margin: 2px 0 0; color: var(--ef-fg); font: 800 15px var(--ef-wide); font-stretch: 106%; }\n\n$R .ef-pgr-vs { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 10px; }\n$R .ef-pgr-vs figure { margin: 0; min-width: 0; display: flex; align-items: center; gap: 8px; }\n$R .ef-pgr-vs figure[data-side=opp] { flex-direction: row-reverse; text-align: right; }\n$R .ef-pgr-vs img { flex: none; width: 34px; height: 34px; object-fit: cover; border: 1px solid var(--ef-gold); }\n$R .ef-pgr-vs figure[data-side=opp] img { border-color: var(--ef-opp, var(--ef-pg-red)); }\n$R .ef-pgr-vs figcaption { display: flex; flex-direction: column; min-width: 0; }\n$R .ef-pgr-vs figcaption b { font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-pgr-vs figcaption small { color: var(--ef-fg-subtle); font-size: 10.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-pgr-vs em { color: var(--ef-accent-text); font: 800 11px var(--ef-wide); font-stretch: 118%; font-style: normal; letter-spacing: .2em; }\n\n$R .ef-pgr-duel { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }\n$R .ef-pgr-duel li { display: grid; grid-template-columns: 52px minmax(0, 1fr) 52px; align-items: center; column-gap: 10px; row-gap: 4px; }\n$R .ef-pgr-duel li > b { grid-row: 1 / 3; color: var(--ef-fg-muted); font: 800 12.5px var(--ef-wide); font-stretch: 106%; }\n$R .ef-pgr-duel li > b:last-of-type { grid-column: 3; text-align: right; }\n$R .ef-pgr-duel li[data-lead=me] > b:first-of-type { color: var(--ef-gold); }\n$R .ef-pgr-duel li[data-lead=opp] > b:last-of-type { color: var(--ef-fg); }\n$R .ef-pgr-duel li > small {\n  grid-column: 2;\n  grid-row: 1;\n  text-align: center;\n  color: var(--ef-fg-subtle);\n  font: 700 8.5px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .16em;\n}\n$R .ef-pgr-tug {\n  grid-column: 2;\n  grid-row: 2;\n  position: relative;\n  height: 6px;\n  background: var(--ef-opp, var(--ef-pg-red));\n  opacity: .9;\n}\n$R .ef-pgr-tug i {\n  position: absolute;\n  inset: 0 auto 0 0;\n  width: var(--a);\n  background: var(--ef-gold);\n  box-shadow: 2px 0 0 rgba(10, 10, 26, .95);\n  transform-origin: left;\n  animation: ef-pgr-grow .9s cubic-bezier(.2, .8, .2, 1) .3s both;\n}\n$R .ef-pgr-tug::after { content: \"\"; position: absolute; left: 50%; top: -2px; bottom: -2px; width: 1px; background: var(--ef-fg); }\n$R .ef-pgr-at { margin: auto 0 0; display: flex; align-items: center; flex-wrap: wrap; gap: 6px; padding-top: 8px; border-top: 1px solid var(--ef-border); }\n$R .ef-pgr-at > b { margin-right: 4px; color: var(--ef-fg-muted); font: 800 10px var(--ef-wide); font-stretch: 112%; letter-spacing: .12em; }\n$R .ef-pgr-at span {\n  display: inline-flex;\n  align-items: baseline;\n  gap: 5px;\n  padding: 2px 7px;\n  border: 1px solid var(--ef-border-strong);\n  font: 800 11px var(--ef-wide);\n  font-stretch: 106%;\n}\n$R .ef-pgr-at span small { color: var(--ef-fg-subtle); font-size: 8.5px; letter-spacing: .14em; }\n$R .ef-pgr-at span[data-sign=up] { border-color: var(--ef-gold); color: var(--ef-gold); }\n$R .ef-pgr-at span[data-sign=down] { border-color: #e2556b; color: #f08a9a; }\n\n$R .ef-pgr-list { margin: 0; display: flex; flex-direction: column; }\n$R .ef-pgr-list div { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 7px 0; border-bottom: 1px solid var(--ef-border); }\n$R .ef-pgr-list div:last-child { border-bottom: 0; }\n$R .ef-pgr-list dt { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; }\n$R .ef-pgr-list dd { margin: 0; display: flex; align-items: center; gap: 8px; color: var(--ef-fg); font: 800 14px var(--ef-wide); font-stretch: 106%; }\n\n$R .ef-pgr-spread { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }\n$R .ef-pgr-spread li { display: grid; grid-template-columns: 84px minmax(0, 1fr) 52px 46px; align-items: center; column-gap: 12px; height: 22px; }\n$R .ef-pgr-spread li > b { text-align: right; color: var(--ef-fg); font: 800 12.5px var(--ef-wide); font-stretch: 106%; }\n$R .ef-pgr-spread .ef-pgr-rank { justify-self: start; font-size: 10px; }\n$R .ef-pgr-strip {\n  position: relative;\n  height: 100%;\n  background:\n    linear-gradient(rgba(239, 225, 214, .16), rgba(239, 225, 214, .16)) 0 50% / 100% 1px no-repeat,\n    repeating-linear-gradient(90deg, rgba(239, 225, 214, .14) 0 1px, transparent 1px 25%) 0 50% / calc(100% + 1px) 7px no-repeat;\n}\n$R .ef-pgr-strip i {\n  position: absolute;\n  top: 50%;\n  width: 7px;\n  height: 7px;\n  transform: translate(-50%, -50%);\n  background: var(--ef-pg-blue);\n  opacity: .85;\n  animation: ef-pgr-dot .6s cubic-bezier(.2, .8, .2, 1) .3s both;\n}\n$R .ef-pgr-strip i[data-team=\"200\"] { background: var(--ef-pg-red); }\n$R .ef-pgr-strip i[data-opp] {\n  z-index: 1;\n  width: 9px;\n  height: 9px;\n  opacity: 1;\n  outline: 1px solid var(--ef-fg);\n  outline-offset: 2px;\n}\n$R .ef-pgr-strip i[data-me] {\n  z-index: 2;\n  width: 11px;\n  height: 11px;\n  opacity: 1;\n  background: var(--ef-gold);\n  transform: translate(-50%, -50%) rotate(45deg);\n  box-shadow: 0 0 0 2px rgba(10, 10, 26, .95);\n  animation-name: ef-pgr-dot-me;\n}\n$R .ef-pgr-legend[data-kind=dots] li::before { width: 7px; height: 7px; }\n$R .ef-pgr-legend li[data-dot=me]::before { width: 8px; height: 8px; background: var(--ef-gold); transform: rotate(45deg); }\n$R .ef-pgr-legend li[data-dot=opp]::before { background: transparent; outline: 1px solid var(--ef-fg); outline-offset: 1px; }\n$R .ef-pgr-legend li[data-dot=\"100\"]::before { background: var(--ef-pg-blue); }\n$R .ef-pgr-legend li[data-dot=\"200\"]::before { background: var(--ef-pg-red); }\n\n$R .ef-pgr-seg { display: inline-flex; margin-left: 10px; }\n$R .ef-pgr-seg button {\n  padding: 3px 9px;\n  border: 1px solid var(--ef-border-strong);\n  background: transparent;\n  color: var(--ef-fg-subtle);\n  font: 800 8.5px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .16em;\n  text-transform: uppercase;\n  cursor: pointer;\n}\n$R .ef-pgr-seg button + button { border-left: 0; }\n$R .ef-pgr-seg button:hover { color: var(--ef-fg); }\n$R .ef-pgr-seg button[aria-pressed=true] { background: var(--ef-hatch-dark), var(--ef-signal); border-color: var(--ef-signal); color: var(--ef-fg); }\n\n$R .ef-pgr-shares { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }\n$R .ef-pgr-panel[data-kind=share] .ef-pgr-note { margin: auto 0 0; }\n$R .ef-pgr-shares[hidden] { display: none; }\n$R .ef-pgr-shares li { display: grid; grid-template-columns: 74px minmax(0, 1fr); align-items: center; column-gap: 12px; }\n$R .ef-pgr-stack { display: flex; gap: 2px; height: 24px; }\n$R .ef-pgr-stack i {\n  flex: 0 1 0;\n  min-width: 3px;\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  padding: 0 4px 0 3px;\n  overflow: hidden;\n  background: rgba(111, 156, 196, .5);\n  transform-origin: left;\n  animation: ef-pgr-grow .9s cubic-bezier(.2, .8, .2, 1) .3s both;\n}\n$R .ef-pgr-stack i[data-n=\"1\"] { background: rgba(111, 156, 196, .3); }\n$R .ef-pgr-shares[data-side=\"200\"] .ef-pgr-stack i { background: rgba(224, 112, 154, .5); }\n$R .ef-pgr-shares[data-side=\"200\"] .ef-pgr-stack i[data-n=\"1\"] { background: rgba(224, 112, 154, .3); }\n$R .ef-pgr-stack i[data-me] { background: var(--ef-gold) !important; }\n$R .ef-pgr-stack img { flex: none; width: 18px; height: 18px; object-fit: cover; box-shadow: 0 0 0 1px rgba(10, 10, 26, .7); }\n$R .ef-pgr-stack b { color: var(--ef-fg); font: 800 10px var(--ef-wide); font-stretch: 106%; white-space: nowrap; }\n$R .ef-pgr-stack i[data-me] b { color: var(--ef-ink); }\n\n$R .ef-pgr-head { animation: ef-pgr-in .5s cubic-bezier(.2, .8, .2, 1) both; }\n$R .ef-pgr-panel { animation: ef-pgr-in .6s cubic-bezier(.2, .8, .2, 1) both; }\n$R .ef-pgr-panel:nth-child(2) { animation-delay: .06s; }\n$R .ef-pgr-panel:nth-child(3) { animation-delay: .12s; }\n$R .ef-pgr-panel:nth-child(4) { animation-delay: .18s; }\n$R .ef-pgr-panel:nth-child(5) { animation-delay: .24s; }\n@keyframes ef-pgr-in { from { opacity: 0; transform: translateY(18px); } }\n@keyframes ef-pgr-grow { from { transform: scaleX(0); } }\n@keyframes ef-pgr-dot { from { opacity: 0; transform: translate(-50%, -50%) scale(0); } }\n@keyframes ef-pgr-dot-me { from { opacity: 0; transform: translate(-50%, -50%) rotate(45deg) scale(0); } }\n$R[data-motion=off] .ef-pgr-head, $R[data-motion=off] .ef-pgr-panel, $R[data-motion=off] .ef-pgr-track > i,\n$R[data-motion=off] .ef-pgr-tug i, $R[data-motion=off] .ef-pgr-strip i, $R[data-motion=off] .ef-pgr-stack i { animation: none; }\n";
	})))();
}

var _85_match_detail_default;
function init__85_match_detail() {
	return (init__85_match_detail = __esmMin((() => {
		_85_match_detail_default = "$R {\n  --rlc-color-dmgPhysical: #d8b26a;\n  --rlc-color-dmgMagic: #8f8de0;\n  --rlc-color-dmgTrue: #efe1d6;\n}\n$R .rlc-md-board thead th, $R .rlc-md-board th {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-size: 9.5px;\n  font-weight: 700;\n  letter-spacing: .16em;\n  text-transform: uppercase;\n}\n$R .rlc-md-side { font-size: 11px; letter-spacing: .2em; }\n$R .rlc-md-side::before { border-radius: 0; width: 8px; height: 8px; }\n$R .rlc-md-dmg .rlc-md-fill, $R .rlc-md-track .rlc-md-fill { border-radius: 0; }\n$R .rlc-md-mini { border-radius: 0; }\n$R .rlc-md-chart {\n  position: relative;\n  border-radius: 0;\n  border: 1px solid var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(rgba(19, 33, 59, .42), rgba(19, 33, 59, .42));\n}\n$R .rlc-md-chart figcaption b {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n  text-transform: uppercase;\n}\n$R .rlc-md-chart figcaption b::before { content: \"\"; width: 8px; height: 8px; background: var(--ef-signal); }\n$R .rlc-md-legend::before { border-radius: 0; }\n$R .rlc-md-chart text { font-family: var(--ef-wide); font-size: 10px; letter-spacing: .04em; }\n$R .rlc-mc-tip { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .96); }\n$R .rlc-mc-tip span[data-team]::before { border-radius: 0; }\n$R .rlc-mc-who button { border-radius: 0; border-width: 1px; }\n$R .rlc-mc-pills button { border-radius: 0; font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; text-transform: uppercase; }\n$R .rlc-mc-pills button[aria-pressed=true] { border-color: var(--ef-signal); background: var(--ef-signal-soft); }\n$R .rlc-mc-tile { border-radius: 0; border-left: 2px solid var(--ef-border-strong); background: rgba(10, 10, 26, .5); }\n$R .rlc-mc-tile[data-sign=up] { border-left-color: var(--ef-gold); }\n$R .rlc-mc-tile[data-sign=down] { border-left-color: #e2556b; }\n$R .rlc-mc-tile small { font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; text-transform: uppercase; }\n$R .rlc-mc-tile b { font: 800 20px var(--ef-wide); font-stretch: 108%; }\n$R .rlc-mc-tile[data-sign=up] b::after { color: var(--ef-gold); }\n$R .rlc-mc-map svg { border-radius: 0; }\n$R .rlc-mc-seg:first-child, $R .rlc-mc-seg:last-child, $R .rlc-mc-seg:only-child { border-radius: 0; }\n$R .rlc-mc-swatch::before { border-radius: 0; }\n$R .rlc-mc-objs th, $R .rlc-mc-objs td { border-bottom-color: var(--ef-border); }\n";
	})))();
}

function skinCss(resolve = asset) {
	return Object.keys(parts).sort().map((key) => parts[key].replace(/\$R\b/g, SKIN_SCOPE).replace(LOCAL_URL, (_, quote, path) => `url(${quote}${resolve(path)}${quote})`).trim()).join("\n\n") + "\n";
}
function mountSkin(doc = document) {
	let style = doc.getElementById("ef-skin");
	if (!style) {
		style = doc.createElement("style");
		style.id = "ef-skin";
		style.textContent = skinCss();
	}
	doc.head.append(style);
	return style;
}
var parts, SKIN_SCOPE, LOCAL_URL;
function init_skin() {
	return (init_skin = __esmMin((() => {
		init__00_base();
		init__10_shell();
		init__20_home();
		init__30_modes();
		init__40_lobby();
		init__41_lobby_banners();
		init__42_lobby_peek();
		init__50_readycheck();
		init__60_views();
		init__65_profile();
		init__66_profile_dossier();
		init__67_profile_customize();
		init__68_profile_soloq();
		init__70_champselect();
		init__80_postgame();
		init__81_postgame_report();
		init__85_match_detail();
		init_assets();
		parts = Object.assign({
			"./css/00-base.css": _00_base_default,
			"./css/10-shell.css": _10_shell_default,
			"./css/20-home.css": _20_home_default,
			"./css/30-modes.css": _30_modes_default,
			"./css/40-lobby.css": _40_lobby_default,
			"./css/41-lobby-banners.css": _41_lobby_banners_default,
			"./css/42-lobby-peek.css": _42_lobby_peek_default,
			"./css/50-readycheck.css": _50_readycheck_default,
			"./css/60-views.css": _60_views_default,
			"./css/65-profile.css": _65_profile_default,
			"./css/66-profile-dossier.css": _66_profile_dossier_default,
			"./css/67-profile-customize.css": _67_profile_customize_default,
			"./css/68-profile-soloq.css": _68_profile_soloq_default,
			"./css/70-champselect.css": _70_champselect_default,
			"./css/80-postgame.css": _80_postgame_default,
			"./css/81-postgame-report.css": _81_postgame_report_default,
			"./css/85-match-detail.css": _85_match_detail_default
		});
		SKIN_SCOPE = "#rlc-root[data-theme=\"endfield-nocturno\"]";
		LOCAL_URL = /url\((['"]?)((?:fonts|img)\/[^'")]+)\1\)/g;
	})))();
}

export { dec as A, useNames as B, init_walls as C, big as D, wallUrl as E, profileIcon as F, init_assets as H, signed as I, two as L, int as M, isNum as N, champIcon as O, pct as P, init_banners as R, init_LobbyTools as S, wallThumb as T, setAssetBase as U, asset as V, init_opgg as _, PlatePeek as a, init_BannerPicker as b, profilePrefs as c, Empty as d, Scan as f, init_data as g, dossier as h, useFlip as i, init_format as j, clock as k, setProfilePrefs as l, init_Dossier as m, mountSkin as n, init_PlatePeek as o, ago as p, init_useFlip as r, init_prefs as s, init_skin as t, DossierPanels as u, opggSolo as v, useWalls as w, LobbyTools as x, BannerPicker as y, useBanners as z };