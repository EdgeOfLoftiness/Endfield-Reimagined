import { i as __toESM, n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { S as init_preact, c as y, f as T, h as init_hooks, l as A, m as d, n as u, o as init_signals_core_module, p as b, r as init_signals_module, t as init_jsxRuntime, u as F, w as x, x as W } from "./vendor.js";
import { d as request, o as hidesLosses, s as init_opgg$1, u as init_request } from "./lcu.js";
import { D as init_SkinPreview, E as championJson, M as init_Rank, O as init_useEscape, b as viewWidth, h as init_geometry, j as crestUrl, k as useEscape, v as localRect, y as viewHeight } from "./ui.js";
import { d as queueLabel, l as init_queues } from "./screens-modes.js";
import { f as num$1, g as tierLabel, i as getJson, l as laneOf, n as init_ReplayButton, o as init_data$1, t as ReplayButton, u as mine } from "./screens-profile.js";
import { $ as APEX_TIERS$1, Ct as writeSetting, J as musicMuted, K as homeMusicVolume, L as opsRequest, P as init_nav, Q as sfxVolume, St as readSetting, Y as muteMusic, Z as saveClientAudio, at as init_rankNotices, bt as setPrefs, ct as rankToasts, et as RANK_TIERS, gt as init_celebrations, ht as closeCelebration, it as closeToast, mt as celebrations, nt as TOAST_MS, q as init_sound, rt as closeCeremony, st as rankCeremonies, tt as TOAST_HOLD_MS, vt as init_prefs$1, xt as init_storage, yt as prefs } from "./shell.js";
import { B as spotifyConfig, F as finishSpotifyLogin, G as spotifyPlay, H as spotifyDevices, I as init_spotify, J as spotifyTrack, K as spotifyPlaylists, L as protectedAudio, M as DEFAULT_REDIRECT, N as connectSpotifyInBrowser, P as disconnectSpotify, R as setSpotifyClient, U as spotifyError, V as spotifyControl, W as spotifyOnAir, Y as spotifyTransfer, q as spotifySearch, z as spotifyCanControl } from "./plugins.js";
import { _ as putMedia, d as background, f as deleteMedia, m as init_background, v as setBackground } from "./theme.js";
import { l as init_controls, s as VolumeRow } from "./screens-settings.js";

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

var int, compact, dec, pct$1, big, clock, signed, two, champIcon, profileIcon, isNum;
function init_format() {
	return (init_format = __esmMin((() => {
		int = new Intl.NumberFormat("en");
		compact = new Intl.NumberFormat("en", {
			notation: "compact",
			maximumFractionDigits: 1
		});
		dec = (n, digits = 1) => typeof n === "number" && Number.isFinite(n) ? n.toFixed(digits) : "—";
		pct$1 = (x, digits = 0) => typeof x === "number" && Number.isFinite(x) ? `${(x * 100).toFixed(digits)}%` : "—";
		big = (n) => Math.abs(n) >= 1e4 ? compact.format(n) : int.format(Math.round(n));
		clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
		signed = (n, f = (v) => int.format(v)) => `${n > 0 ? "+" : n < 0 ? "−" : "±"}${f(Math.abs(n))}`;
		two = (i) => String(i).padStart(2, "0");
		champIcon = (id) => `/lol-game-data/assets/v1/champion-icons/${id}.png`;
		profileIcon = (id) => `/lol-game-data/assets/v1/profile-icons/${id}.jpg`;
		isNum = (v) => typeof v === "number" && Number.isFinite(v);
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
		const stamp = `OP.GG${updated ? ` · ${updated}` : ""}`;
		const opggNote = `op.gg${updated ? ` · updated ${updated.toLowerCase()}` : ""}`;
		const source = solo.rank !== "client" ? {
			text: stamp,
			note: opggNote
		} : solo.counts === "client" ? {
			text: "RIOT CLIENT",
			note: `Rank, LP and W/L: Riot client · past seasons: ${opggNote}`
		} : {
			text: `W/L ${stamp}`,
			note: `Rank and LP: Riot client · W/L and past seasons: ${opggNote}`
		};
		return u(x, { children: [
			u("h4", { children: [`SEASON ${op.season ?? ""} `, u("small", {
				title: source.note,
				children: source.text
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
								}), ` ${(m.position && POS[m.position]) ?? ""} ${pct$1(m.rate, 1)}`]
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
var TIER_SHORT$1, APEX$4, POS, tierShort, tierLong, metaTier, rangeOf, Empty;
function init_Dossier() {
	return (init_Dossier = __esmMin((() => {
		init_format();
		init_jsxRuntime();
		TIER_SHORT$1 = {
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
		APEX$4 = new Set([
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
		tierShort = (t) => t?.tier ? `${TIER_SHORT$1[t.tier] ?? t.tier}${APEX$4.has(t.tier) || !t.division ? "" : t.division}` : "—";
		tierLong = (t) => t?.tier ? `${t.tier}${APEX$4.has(t.tier) || !t.division ? "" : ` ${[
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
	if (hit && Date.now() - hit.at < CACHE_MS$2) return hit.promise;
	const promise = findAccount(puuid).catch(() => null);
	accounts.set(puuid, {
		at: Date.now(),
		promise
	});
	return promise;
}
async function opggProfile(puuid) {
	const hit = cache$1.get(puuid);
	if (hit && Date.now() - hit.at < CACHE_MS$2) return hit.data;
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
async function opggSeasons(puuid) {
	const account = await opggAccount(puuid);
	if (!account) return null;
	const { summary: s, names } = account;
	const seasonId = s.most_champions?.season_id;
	return {
		updated: s.updated_at ? Date.parse(s.updated_at) : null,
		season: (seasonId !== void 0 ? names.get(seasonId) : void 0) ?? null,
		past: pastOf(s, names)
	};
}
function readSquadGame(g, puuid, summonerId) {
	const all = g.participants ?? [];
	const me = all.find((p) => p.summoner?.puuid === puuid) ?? all.find((p) => p.summoner?.summoner_id === summonerId);
	if (!me?.stats) return null;
	return {
		id: g.id,
		at: Date.parse(g.created_at),
		win: me.stats.result === "WIN",
		remake: !!g.is_remake,
		queueId: g.queue_id ?? 0,
		champ: me.champion_id,
		k: me.stats.kill ?? 0,
		d: me.stats.death ?? 0,
		a: me.stats.assist ?? 0,
		mates: all.filter((p) => p !== me && p.team_key === me.team_key && p.summoner?.puuid).map((p) => ({
			puuid: p.summoner.puuid,
			champ: p.champion_id,
			name: p.summoner?.game_name ?? "",
			tag: p.summoner?.tagline ?? ""
		})),
		origin: "opgg"
	};
}
async function loadSquad(puuid, pages) {
	squadLoad.value = {
		puuid,
		found: false,
		page: 0,
		pages,
		games: 0
	};
	const account = await opggAccount(puuid);
	if (!account) return null;
	const base = `${SUMMONER}/${account.region}/summoners/${encodeURIComponent(account.id)}`;
	const games = [];
	let endedAt = null;
	let end = "limit";
	let read = 0;
	squadLoad.value = {
		puuid,
		found: true,
		page: 0,
		pages,
		games: 0
	};
	for (let page = 0; page < pages; page++) {
		const r = await getJson(`${base}/games?limit=20&game_type=total&hl=en_US${endedAt ? `&ended_at=${encodeURIComponent(endedAt)}` : ""}`);
		if (!r) {
			end = "cut";
			break;
		}
		read = page + 1;
		const list = r.data ?? [];
		for (const g of list) {
			const one = readSquadGame(g, puuid, account.id);
			if (one && !games.some((x) => x.id === one.id)) games.push(one);
		}
		squadLoad.value = {
			puuid,
			found: true,
			page: read,
			pages,
			games: games.length
		};
		endedAt = r.meta?.last_game_created_at ?? null;
		if (list.length < 20 || !endedAt) {
			end = "all";
			break;
		}
	}
	const updated = account.summary.updated_at ? Date.parse(account.summary.updated_at) : null;
	return games.length ? {
		updated,
		games: games.sort((a, b) => b.at - a.at),
		end,
		pages: read
	} : null;
}
function opggSquad(puuid, pages = 10) {
	const hit = squadCache.get(puuid);
	if (hit && Date.now() - hit.at < CACHE_MS$2) return hit.promise;
	const promise = loadSquad(puuid, pages).catch(() => null);
	squadCache.set(puuid, {
		at: Date.now(),
		promise
	});
	return promise;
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
	if (hit && Date.now() - hit.at < CACHE_MS$2) return hit.promise;
	const promise = loadSolo(puuid).catch(() => null);
	soloCache.set(puuid, {
		at: Date.now(),
		promise
	});
	return promise;
}
var SUMMONER, CHAMPION, CACHE_MS$2, REGION, same, regionPromise, seasonsPromise, metaPromises, cache$1, accounts, pastOf, OPGG_GAME_PAGES, OPGG_SQUAD_PAGES, soloCache, squadCache, squadLoad, share;
function init_opgg() {
	return (init_opgg = __esmMin((() => {
		init_signals_module();
		init_data$1();
		SUMMONER = "https://lol-api-summoner.op.gg/api";
		CHAMPION = "https://lol-api-champion.op.gg/api";
		CACHE_MS$2 = 6e5;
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
		pastOf = (s, names) => (s.previous_seasons ?? []).map((p) => ({
			label: names.get(p.season_id) ?? `#${p.season_id}`,
			tier: p.tier_info?.tier ?? null,
			division: p.tier_info?.division ?? null,
			lp: p.tier_info?.lp ?? null
		})).filter((p) => p.tier);
		OPGG_GAME_PAGES = 2;
		OPGG_SQUAD_PAGES = 10;
		soloCache = new Map();
		squadCache = new Map();
		squadLoad = y(null);
		share = (mine, total) => typeof mine === "number" && total > 0 ? mine / total : null;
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

function soloGames(games, puuid) {
	return games.filter((g) => g.queueId === 420 && g.gameDuration >= REMAKE_SECONDS$1).map((g) => {
		const p = mine(g, puuid);
		if (!p) return null;
		return {
			id: g.gameId,
			platform: g.platformId ?? "",
			version: g.gameVersion ?? "",
			created: g.gameCreation,
			minutes: Math.max(1, g.gameDuration / 60),
			win: p.stats.win === true,
			champ: p.championId,
			lane: laneOf(g, p),
			side: p.teamId,
			k: num$1(p, "kills"),
			d: num$1(p, "deaths"),
			a: num$1(p, "assists"),
			cs: num$1(p, "totalMinionsKilled") + num$1(p, "neutralMinionsKilled"),
			gold: num$1(p, "goldEarned"),
			dmg: num$1(p, "totalDamageDealtToChampions"),
			taken: num$1(p, "totalDamageTaken"),
			vision: num$1(p, "visionScore"),
			firstBlood: !!(p.stats.firstBloodKill || p.stats.firstBloodAssist),
			firstTower: !!(p.stats.firstTowerKill || p.stats.firstTowerAssist),
			dmgPhys: num$1(p, "physicalDamageDealtToChampions"),
			dmgMagic: num$1(p, "magicDamageDealtToChampions"),
			dmgTrue: num$1(p, "trueDamageDealtToChampions"),
			takenPhys: num$1(p, "physicalDamageTaken"),
			takenMagic: num$1(p, "magicalDamageTaken"),
			takenTrue: num$1(p, "trueDamageTaken"),
			mitigated: num$1(p, "damageSelfMitigated"),
			heal: num$1(p, "totalHeal"),
			cc: num$1(p, "timeCCingOthers"),
			objDmg: num$1(p, "damageDealtToObjectives"),
			turretDmg: num$1(p, "damageDealtToTurrets"),
			wards: num$1(p, "wardsPlaced"),
			wardKills: num$1(p, "wardsKilled"),
			controlWards: num$1(p, "visionWardsBoughtInGame"),
			turrets: num$1(p, "turretKills"),
			perks: perksOf(p.stats)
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
		kda: kdaOf$1(games),
		csMin: perMin$1(games, (g) => g.cs),
		goldMin: perMin$1(games, (g) => g.gold),
		dmgMin: perMin$1(games, (g) => g.dmg),
		takenMin: perMin$1(games, (g) => g.taken),
		visionMin: perMin$1(games, (g) => g.vision),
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
		dealtMin: perMin$1(games, (g) => g.dmg),
		takenMin: perMin$1(games, (g) => g.taken),
		mitigatedMin: perMin$1(games, (g) => g.mitigated),
		healMin: perMin$1(games, (g) => g.heal),
		dealt: mixOf(games, (g) => g.dmgPhys, (g) => g.dmgMagic, (g) => g.dmgTrue),
		taken: mixOf(games, (g) => g.takenPhys, (g) => g.takenMagic, (g) => g.takenTrue)
	};
}
function utility(games) {
	if (!games.length) return null;
	const n = games.length;
	return {
		ccPerGame: sum(games, (g) => g.cc) / n,
		objMin: perMin$1(games, (g) => g.objDmg),
		turretMin: perMin$1(games, (g) => g.turretDmg),
		wardsMin: perMin$1(games, (g) => g.wards),
		wardKillsMin: perMin$1(games, (g) => g.wardKills),
		controlPerGame: sum(games, (g) => g.controlWards) / n,
		turretsPerGame: sum(games, (g) => g.turrets) / n
	};
}
function streakOf$1(games) {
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
		kda: kdaOf$1(list)
	})).sort((a, b) => b.games - a.games || b.wins - a.wins);
}
function byChampion(games, limit = 5) {
	const champs = new Map();
	for (const g of games) champs.set(g.champ, [...champs.get(g.champ) ?? [], g]);
	return [...champs].map(([id, list]) => ({
		...split(String(id), list),
		id,
		kda: kdaOf$1(list),
		csMin: perMin$1(list, (g) => g.cs)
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
function performance$1(games) {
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
	return APEX$3.includes(t.tier) ? APEX_BASE + Math.max(0, t.lp ?? 0) : null;
}
function ladderLabel(v) {
	if (v >= APEX_BASE) return v === APEX_BASE ? "MASTER" : `+${v - APEX_BASE} LP`;
	return `${LADDER[Math.floor(v / 400)]} ${ROMAN$2[4 - Math.floor(v % 400 / 100)]}`;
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
var SOLO_QUEUE, PAGE_SIZE, MAX_SCANNED, TARGET_SOLO, REMAKE_SECONDS$1, perksOf, sum, kdaOf$1, perMin$1, mixOf, split, mean, LADDER, APEX$3, ROMAN$2, APEX_BASE, pointLabel;
function init_soloqData() {
	return (init_soloqData = __esmMin((() => {
		init_data$1();
		SOLO_QUEUE = 420;
		PAGE_SIZE = 20;
		MAX_SCANNED = 300;
		TARGET_SOLO = 100;
		REMAKE_SECONDS$1 = 300;
		perksOf = (stats) => {
			const out = {};
			for (const [k, v] of Object.entries(stats)) if (/^perk\d(Var\d)?$/.test(k) && typeof v === "number") out[k] = v;
			return out;
		};
		sum = (games, f) => games.reduce((t, g) => t + f(g), 0);
		kdaOf$1 = (games) => (sum(games, (g) => g.k) + sum(games, (g) => g.a)) / Math.max(1, sum(games, (g) => g.d));
		perMin$1 = (games, f) => sum(games, f) / Math.max(1, sum(games, (g) => g.minutes));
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
		APEX$3 = [
			"MASTER",
			"GRANDMASTER",
			"CHALLENGER"
		];
		ROMAN$2 = [
			"",
			"I",
			"II",
			"III",
			"IV"
		];
		APEX_BASE = LADDER.length * 400;
		pointLabel = (t) => `${t.tier}${APEX$3.includes(t.tier) || !t.division ? "" : ` ${ROMAN$2[t.division]}`}${t.lp === null ? "" : ` · ${t.lp} LP`}`;
	})))();
}

function summarizeLadder(raw, puuid) {
	if (!raw?.divisions?.length) return null;
	const rows = raw.divisions.flatMap((d) => (d.standings ?? []).map((s) => ({
		...s,
		tier: s.tier || d.tier,
		division: s.division || d.division
	})));
	if (!rows.length) return null;
	rows.sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
	const index = rows.findIndex((s) => s.puuid === puuid);
	if (index < 0) return null;
	const me = rows[index];
	const apex = isApex(me.tier);
	const lp = me.leaguePoints ?? 0;
	const bands = apex ? APEX_TIERS.map((tier) => {
		const of = rows.filter((s) => s.tier === tier);
		const first = of.length ? Math.min(...of.map((s) => s.position ?? 0)) : 0;
		return {
			tier,
			players: of.length,
			cutoff: tier !== "MASTER" && of.length ? Math.min(...of.map((s) => s.leaguePoints ?? 0)) : null,
			first
		};
	}) : [{
		tier: me.tier ?? "",
		players: rows.length,
		cutoff: null,
		first: 1
	}];
	const binLp = apex ? 50 : 10;
	const top = apex ? Math.max(binLp, ...rows.map((s) => s.leaguePoints ?? 0)) : 99;
	const bins = new Array(Math.floor(top / binLp) + 1).fill(0);
	for (const s of rows) bins[Math.min(bins.length - 1, Math.max(0, Math.floor((s.leaguePoints ?? 0) / binLp)))]++;
	const from = Math.max(0, Math.min(index - NEAR, rows.length - 7));
	const neighbors = rows.slice(from, from + 6 + 1).map((s, i) => ({
		position: s.position || from + i + 1,
		lp: s.leaguePoints ?? 0,
		wins: s.wins ?? 0,
		losses: s.losses ?? 0,
		me: s === me
	}));
	return {
		queue: raw.queueType ?? "",
		apex,
		tier: me.tier ?? "",
		division: me.division ?? "",
		position: me.position || index + 1,
		total: rows.length,
		delta: me.positionDelta ?? 0,
		lp,
		bands,
		bins,
		binLp,
		neighbors,
		nextUpdate: apex && raw.nextApexUpdateMillis ? raw.nextApexUpdateMillis : null
	};
}
function lpToCutoff(view, tier) {
	const band = view.bands.find((b) => b.tier === tier);
	if (!band || band.cutoff === null) return null;
	return Math.max(0, band.cutoff - view.lp);
}
function bandMark(view) {
	const band = view.bands.find((b) => b.tier === view.tier);
	if (!band || band.players < 2) return band ? 50 : null;
	const inside = view.position - band.first;
	return Math.max(0, Math.min(100, (1 - inside / (band.players - 1)) * 100));
}
function loadLadders(puuid) {
	const hit = ladderCache.get(puuid);
	if (hit && Date.now() - hit.at < CACHE_MS$1) return hit.promise;
	const promise = getJson(`/lol-ranked/v1/league-ladders/${encodeURIComponent(puuid)}`).then((list) => {
		const out = new Map();
		for (const q of LADDER_QUEUES) {
			const view = summarizeLadder((list ?? []).find((l) => l.queueType === q), puuid);
			if (view) out.set(q, view);
		}
		return out;
	});
	ladderCache.set(puuid, {
		at: Date.now(),
		promise
	});
	return promise;
}
function serverName() {
	serverPromise ??= getJson("/riotclient/region-locale").then((r) => (r?.webRegion || r?.region || "").toUpperCase());
	return serverPromise;
}
function serviceRecord(past) {
	const ranked = past.filter((p) => p.tier);
	let best = null;
	for (const p of ranked) if (!best || (ladder(p) ?? -1) > (ladder(best) ?? -1)) best = p;
	return {
		seasons: ranked.length,
		best,
		apex: ranked.filter((p) => isApex(p.tier)).length
	};
}
function daysUntil(ms, now = Date.now()) {
	if (!ms || ms <= now) return null;
	return Math.ceil((ms - now) / 864e5);
}
function decayStatus(entry, seasonEnd, now = Date.now()) {
	const tier = entry?.tier ?? "";
	const raw = entry?.warnings?.daysUntilDecay;
	if (!(tier === "DIAMOND" || isApex(tier)) || typeof raw !== "number" || raw < 0) return null;
	const rules = tier === "DIAMOND" ? DECAY_RULES.DIAMOND : DECAY_RULES.APEX;
	const days = Math.min(rules.max, Math.floor(raw));
	const warned = !!entry?.warnings?.displayDecayWarning;
	const level = days <= 0 ? "decaying" : days <= 3 || warned ? "danger" : days <= 7 ? "watch" : "safe";
	const seasonLeft = daysUntil(seasonEnd, now);
	const safeToEnd = seasonLeft === null ? null : days > seasonLeft;
	const gamesForEnd = seasonLeft !== null && !safeToEnd && seasonLeft + 1 <= rules.max ? Math.ceil((seasonLeft + 1 - days) / rules.perGame) : 0;
	const lp = Math.max(0, entry?.leaguePoints ?? 0);
	const division = entry?.division ?? "";
	return {
		days,
		max: rules.max,
		perGame: rules.perGame,
		lpPerDay: rules.lpPerDay,
		level,
		until: now + days * 864e5,
		refill: Math.max(0, Math.ceil((rules.max - days) / rules.perGame)),
		seasonLeft,
		safeToEnd,
		gamesForEnd,
		dropTo: tier === "DIAMOND" ? LOWER[division] ? `DIAMOND ${LOWER[division]}` : "EMERALD I" : "DIAMOND II",
		dropAfter: Math.max(1, Math.ceil(lp / rules.lpPerDay))
	};
}
function hoursUntil(ms, now = Date.now()) {
	if (!ms || ms <= now) return null;
	return Math.max(1, Math.round((ms - now) / 36e5));
}
var LADDER_QUEUES, APEX_TIERS, ROMAN$1, CACHE_MS$1, NEAR, isApex, ladderCache, serverPromise, seasonName, divisionNumber, DECAY_RULES, LOWER;
function init_rankedData() {
	return (init_rankedData = __esmMin((() => {
		init_data$1();
		init_soloqData();
		LADDER_QUEUES = ["RANKED_SOLO_5x5", "RANKED_FLEX_SR"];
		APEX_TIERS = [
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
		CACHE_MS$1 = 3e5;
		NEAR = 3;
		isApex = (tier) => !!tier && APEX_TIERS.includes(tier);
		ladderCache = new Map();
		serverPromise = null;
		seasonName = (label) => /^\d{1,2}$/.test(label) ? `S${label}` : label;
		divisionNumber = (division) => {
			const i = ROMAN$1.indexOf(division ?? "");
			return i > 0 ? i : null;
		};
		DECAY_RULES = {
			DIAMOND: {
				perGame: 7,
				max: 28,
				lpPerDay: 50
			},
			APEX: {
				perGame: 1,
				max: 14,
				lpPerDay: 75
			}
		};
		LOWER = {
			I: "II",
			II: "III",
			III: "IV"
		};
	})))();
}

function kindOf(id, label, timed) {
	if (timed || /\btime\b|seconds|duration/i.test(label)) return "time";
	if (/\//.test(label) && /damage|heal|shield/i.test(label)) return "other";
	if (/block|mitigat|reduced/i.test(label)) return "mitigation";
	if (/shield/i.test(label)) return "shield";
	if (/ally heal/i.test(label)) return "allyHeal";
	if (/heal|health restored/i.test(label)) return "heal";
	if (/gold/i.test(label)) return "gold";
	if (/mana|resource/i.test(label)) return "mana";
	if (/damage/i.test(label)) return id === DEMOLISH ? "structure" : "damage";
	return "other";
}
function parseStatDescs(id, descs) {
	const specs = descs.flatMap((d) => d.split(/<br\s*\/?>/i)).map((s) => s.replace(/<[^>]+>/g, "").trim()).filter((s) => /@eogvar\d@/.test(s)).map((seg) => {
		const vars = [...seg.matchAll(/@eogvar(\d)@/g)].map((m) => Number(m[1]));
		const timed = /@eogvar\d@:@eogvar\d@/.test(seg);
		const label = (seg.includes(":") ? seg.slice(0, seg.indexOf(":")) : seg.slice(0, seg.indexOf("@"))).trim();
		const unit = timed || /@eogvar\d@s\b|@eogvar\d@\s*seconds/i.test(seg) ? "s" : /@eogvar\d@%/.test(seg) ? "%" : "";
		return {
			label,
			vars: timed ? vars.slice(0, 2) : vars.slice(0, 1),
			kind: kindOf(id, label, unit === "s"),
			unit
		};
	});
	const used = new Map();
	for (const s of specs) for (const v of s.vars) used.set(v, (used.get(v) ?? 0) + 1);
	return specs.filter((s) => !(s.vars.length === 2 && s.vars.some((v) => (used.get(v) ?? 0) > 1)));
}
function runeYields(st, info) {
	const out = [];
	for (let slot = 0; slot < 6; slot++) {
		const id = st[`perk${slot}`];
		if (!id) continue;
		const r = info.get(id);
		if (!r) continue;
		const vars = [
			0,
			st[`perk${slot}Var1`] ?? 0,
			st[`perk${slot}Var2`] ?? 0,
			st[`perk${slot}Var3`] ?? 0
		];
		const parts = r.parts.map((p) => ({
			label: p.label,
			kind: p.kind,
			unit: p.unit,
			value: p.vars.length === 2 ? vars[p.vars[0]] * 60 + vars[p.vars[1]] : vars[p.vars[0]]
		}));
		out.push({
			id,
			slot,
			name: r.name,
			icon: r.icon,
			parts
		});
	}
	return out;
}
function kindTotals(rows) {
	const out = [];
	for (const kind of SHARE_KINDS) {
		let value = 0;
		let base = 0;
		let withBase = 0;
		let rated = 0;
		for (const { yields, st } of rows) {
			const v = yields.reduce((t, y) => t + y.parts.filter((p) => p.kind === kind).reduce((s, p) => s + p.value, 0), 0);
			value += v;
			const b = KIND_BASE[kind].get(st);
			if (typeof b === "number" && b > 0) {
				base += b;
				withBase += v;
				rated++;
			}
		}
		if (value <= 0) continue;
		const share = rated && base > 0 ? withBase / base : null;
		out.push({
			kind,
			value,
			base: rated ? base : null,
			share: share !== null && share <= 1 ? share : null
		});
	}
	return out;
}
var DEMOLISH, infos, runeInfos, SHARE_KINDS, KIND_LABEL, selfHeal, KIND_BASE, SPELLS, spellName;
function init_runes() {
	return (init_runes = __esmMin((() => {
		init_data$1();
		DEMOLISH = 8446;
		infos = null;
		runeInfos = () => infos ??= getJson("/lol-game-data/assets/v1/perks.json").then((list) => {
			const map = new Map();
			for (const p of Array.isArray(list) ? list : []) map.set(p.id, {
				id: p.id,
				name: p.name ?? "",
				icon: p.iconPath ?? "",
				parts: parseStatDescs(p.id, p.endOfGameStatDescs ?? [])
			});
			if (!map.size) infos = null;
			return map;
		});
		SHARE_KINDS = [
			"damage",
			"heal",
			"allyHeal",
			"shield",
			"mitigation",
			"gold",
			"structure",
			"mana"
		];
		KIND_LABEL = {
			damage: "DAMAGE",
			heal: "HEALING",
			allyHeal: "ALLY HEALING",
			shield: "SHIELDING",
			mitigation: "MITIGATION",
			gold: "GOLD",
			structure: "TOWER DAMAGE",
			mana: "MANA"
		};
		selfHeal = (st) => {
			const all = st.totalHeal;
			if (typeof all !== "number") return void 0;
			const ally = st.totalHealsOnTeammates;
			return typeof ally === "number" ? Math.max(0, all - ally) : all;
		};
		KIND_BASE = {
			damage: {
				of: "OF YOUR CHAMPION DAMAGE",
				get: (st) => st.totalDamageDealtToChampions
			},
			heal: {
				of: "OF YOUR SELF-HEALING",
				get: selfHeal
			},
			allyHeal: {
				of: "OF YOUR HEALING ON ALLIES",
				get: (st) => st.totalHealsOnTeammates
			},
			shield: {
				of: "OF YOUR SHIELDING ON ALLIES",
				get: (st) => st.totalDamageShieldedOnTeammates
			},
			mitigation: {
				of: "OF YOUR SELF-MITIGATED DAMAGE",
				get: (st) => st.damageSelfMitigated
			},
			gold: {
				of: "OF YOUR GOLD",
				get: (st) => st.goldEarned
			},
			structure: {
				of: "OF YOUR TOWER DAMAGE",
				get: (st) => st.damageDealtToTurrets
			},
			mana: {
				of: "RESTORED OR GAINED",
				get: () => void 0
			}
		};
		SPELLS = {
			1: "CLEANSE",
			3: "EXHAUST",
			4: "FLASH",
			6: "GHOST",
			7: "HEAL",
			11: "SMITE",
			12: "TELEPORT",
			13: "CLARITY",
			14: "IGNITE",
			21: "BARRIER",
			32: "MARK"
		};
		spellName = (id) => SPELLS[id] ?? `SPELL ${id}`;
	})))();
}

function useRuneInfo() {
	const [info, setInfo] = d(void 0);
	A(() => {
		let live = true;
		runeInfos().then((m) => live && setInfo(m.size ? m : null));
		return () => void (live = false);
	}, []);
	return info;
}
function YieldList({ totals, per = 1, unit }) {
	return u("ul", {
		class: "ef-ry-yield",
		children: totals.map((t) => u("li", {
			"data-kind": t.kind,
			children: [
				u("span", { children: KIND_LABEL[t.kind] }),
				u("b", { children: `${yieldValue(t.kind, t.value / per)}${unit ? ` ${unit}` : ""}` }),
				u("small", { children: t.share !== null ? `${pct$1(t.share, t.share < .1 ? 1 : 0)} ${KIND_BASE[t.kind].of}` : KIND_BASE[t.kind].of }),
				t.share !== null ? u("i", { style: { "--w": `${Math.min(100, t.share * 100).toFixed(1)}%` } }) : null
			]
		}, t.kind))
	});
}
function RuneCards({ yields }) {
	return u("ul", {
		class: "ef-ry-cards",
		children: yields.map((y) => u("li", {
			"data-slot": String(y.slot),
			children: [
				y.icon ? u("img", {
					src: y.icon,
					alt: ""
				}) : u("i", {}),
				u("b", { children: y.name.toUpperCase() }),
				y.parts.length ? y.parts.map((p) => u("small", {
					"data-kind": p.kind,
					children: [u("em", { children: partValue(p) }), p.label.toUpperCase()]
				}, p.label)) : u("small", { children: "NO TRACKED VALUE" })
			]
		}, y.slot))
	});
}
var yieldValue, partValue;
function init_RuneYield() {
	return (init_RuneYield = __esmMin((() => {
		init_hooks();
		init_format();
		init_runes();
		init_jsxRuntime();
		yieldValue = (kind, v) => kind === "mana" || kind === "gold" ? int.format(Math.round(v)) : big(v);
		partValue = (p) => p.kind === "time" && p.unit === "s" ? clock(p.value) : p.unit === "%" ? `${Math.round(p.value)}%` : yieldValue(p.kind, p.value);
	})))();
}

function fromEog(eog) {
	if (!eog?.teams?.length) return null;
	const players = [];
	for (const t of eog.teams) for (const p of t.players ?? []) {
		const st = {};
		for (const [key, up] of Object.entries(EOG)) {
			const v = num(p.stats?.[up]);
			if (v !== void 0) st[key] = v;
		}
		players.push({
			team: p.teamId || t.teamId || 0,
			sub: num(p.subteamId) || num(p.stats?.PLAYER_SUBTEAM) || 0,
			champ: p.championId,
			champName: p.championName || "",
			name: p.riotIdGameName || p.summonerName || "",
			puuid: p.puuid || "",
			bot: !!p.botPlayer,
			spells: [p.spell1Id, p.spell2Id],
			pos: validPos(p.detectedTeamPosition) ?? validPos(p.selectedPosition),
			win: !!t.isWinningTeam,
			st,
			...empty()
		});
	}
	return {
		gameId: eog.gameId,
		duration: eog.gameLength ?? 0,
		mode: eog.gameMode ?? "",
		map: null,
		players,
		source: "eog"
	};
}
function fromGame(game) {
	if (!game?.participants?.length) return null;
	const who = new Map((game.participantIdentities ?? []).map((i) => [i.participantId, i.player ?? {}]));
	const players = game.participants.map((p) => {
		const id = who.get(p.participantId) ?? {};
		const st = {};
		for (const [k, v] of Object.entries(p.stats ?? {})) {
			const n = num(v);
			if (n !== void 0) st[k] = n;
		}
		return {
			pid: p.participantId,
			team: p.teamId,
			sub: st.playerSubteamId || 0,
			champ: p.championId,
			champName: "",
			name: id.gameName || id.summonerName || "",
			puuid: id.puuid || "",
			bot: false,
			spells: [p.spell1Id, p.spell2Id],
			pos: null,
			lane: p.timeline?.lane ?? null,
			win: p.stats?.win === true,
			st,
			...empty()
		};
	});
	return {
		gameId: game.gameId,
		duration: game.gameDuration ?? 0,
		mode: game.gameMode ?? "",
		map: game.mapId ?? null,
		players,
		source: "game"
	};
}
function fromRofl(file) {
	if (!file?.players?.length) return null;
	const teams = [100, 200].map((teamId) => {
		const players = file.players.filter((p) => Number(p.TEAM) === teamId);
		return {
			teamId,
			isWinningTeam: players.some((p) => p.WIN === "Win"),
			players: players.map((p) => ({
				teamId,
				championId: 0,
				championName: "",
				riotIdGameName: p.RIOT_ID_GAME_NAME ?? "",
				puuid: p.PUUID ?? "",
				detectedTeamPosition: p.TEAM_POSITION ?? "",
				stats: Object.fromEntries(Object.entries(p).map(([k, v]) => [k, Number(v)]))
			}))
		};
	});
	return fromEog({
		gameLength: Math.round(file.gameLength / 1e3),
		teams
	});
}
function merge(fromG, fromE) {
	if (!fromG) return fromE;
	if (!fromE) return fromG;
	const pool = [...fromE.players];
	for (const p of fromG.players) {
		const i = pool.findIndex((e) => p.puuid && e.puuid === p.puuid || e.team === p.team && e.champ === p.champ);
		if (i < 0) continue;
		const e = pool.splice(i, 1)[0];
		p.st = {
			...e.st,
			...p.st
		};
		p.pos = e.pos;
		p.champName = e.champName;
		p.bot = e.bot;
		if (!p.name) p.name = e.name;
	}
	return {
		...fromG,
		mode: fromG.mode || fromE.mode
	};
}
function avgSpot(timeline, pid) {
	const pts = (timeline?.frames ?? []).slice(2, 11).map((f) => f.participantFrames?.[String(pid)]?.position).filter((p) => !!p && (p.x > 0 || p.y > 0));
	return pts.length ? {
		x: pts.reduce((t, p) => t + p.x, 0) / pts.length,
		y: pts.reduce((t, p) => t + p.y, 0) / pts.length
	} : null;
}
function assignPositions(model, timeline) {
	for (const team of [100, 200]) {
		const mine = model.players.filter((p) => p.team === team);
		const given = mine.map((p) => p.pos);
		if (mine.length === 5 && given.every(Boolean) && new Set(given).size === 5) continue;
		const bottom = [];
		for (const p of mine) {
			p.pos = null;
			if (p.spells.includes(11)) {
				p.pos = "JUNGLE";
				continue;
			}
			const spot = p.pid ? avgSpot(timeline, p.pid) : null;
			const lane = spot ? spot.y - spot.x > 4e3 ? "TOP" : spot.x - spot.y > 4e3 ? "BOTTOM" : "MIDDLE" : validPos(p.lane);
			if (lane === "BOTTOM") bottom.push(p);
			else p.pos = lane;
		}
		bottom.sort((a, b) => (b.st.totalMinionsKilled ?? 0) - (a.st.totalMinionsKilled ?? 0)).forEach((p, i) => {
			p.pos = i === 0 ? "BOTTOM" : "UTILITY";
		});
	}
}
function derive(model) {
	const min = Math.max(1, model.duration / 60);
	const teams = new Map();
	for (const p of model.players) {
		p.squad = squadOf$1(p);
		const t = teams.get(p.squad) ?? {
			kills: 0,
			deaths: 0,
			gold: 0,
			dmg: 0,
			taken: 0,
			vision: 0
		};
		t.kills += S(p, "kills") ?? 0;
		t.deaths += S(p, "deaths") ?? 0;
		t.gold += S(p, "goldEarned") ?? 0;
		t.dmg += S(p, "totalDamageDealtToChampions") ?? 0;
		t.taken += S(p, "totalDamageTaken") ?? 0;
		t.vision += S(p, "visionScore") ?? 0;
		teams.set(p.squad, t);
	}
	for (const p of model.players) {
		const t = teams.get(p.squad);
		const k = S(p, "kills") ?? 0;
		const d = S(p, "deaths") ?? 0;
		const a = S(p, "assists") ?? 0;
		const dmg = S(p, "totalDamageDealtToChampions");
		const taken = S(p, "totalDamageTaken");
		const gold = S(p, "goldEarned");
		const cs = (S(p, "totalMinionsKilled") ?? 0) + (S(p, "neutralMinionsKilled") ?? 0);
		p.m = {
			kda: (k + a) / Math.max(1, d),
			cs,
			dpm: ratio(dmg, min),
			tpm: ratio(taken, min),
			tpmChamps: ratio(S(p, "totalDamageTakenFromChampions"), min),
			gpm: ratio(gold, min),
			cspm: cs / min,
			vspm: ratio(S(p, "visionScore"), min),
			wpm: ratio(S(p, "wardsPlaced"), min),
			conv: ratio(dmg, taken),
			dpg: ratio(dmg, gold),
			perLife: ratio(dmg, d + 1),
			kp: t.kills ? (k + a) / t.kills : void 0,
			killShare: t.kills ? k / t.kills : void 0,
			dmgShare: ratio(dmg, t.dmg),
			goldShare: ratio(gold, t.gold),
			takenShare: ratio(taken, t.taken),
			deathShare: t.deaths ? d / t.deaths : void 0,
			visionShare: ratio(S(p, "visionScore"), t.vision),
			cc: S(p, "timeCCingOthers"),
			obj: S(p, "damageDealtToObjectives")
		};
	}
}
function csAt(timeline, p, minute) {
	const f = timeline?.frames?.[minute]?.participantFrames?.[String(p.pid)];
	return f && p.pid ? (f.minionsKilled ?? 0) + (f.jungleMinionsKilled ?? 0) : void 0;
}
var EOG, num, POSITIONS, POS_ALIAS, validPos, POS_LABEL, empty, S, ratio, squadOf$1, finite, rank, lessIsBetterTaken, avg;
function init_model() {
	return (init_model = __esmMin((() => {
		EOG = {
			kills: "CHAMPIONS_KILLED",
			deaths: "NUM_DEATHS",
			assists: "ASSISTS",
			totalMinionsKilled: "MINIONS_KILLED",
			neutralMinionsKilled: "NEUTRAL_MINIONS_KILLED",
			goldEarned: "GOLD_EARNED",
			goldSpent: "GOLD_SPENT",
			champLevel: "LEVEL",
			totalDamageDealtToChampions: "TOTAL_DAMAGE_DEALT_TO_CHAMPIONS",
			physicalDamageDealtToChampions: "PHYSICAL_DAMAGE_DEALT_TO_CHAMPIONS",
			magicDamageDealtToChampions: "MAGIC_DAMAGE_DEALT_TO_CHAMPIONS",
			trueDamageDealtToChampions: "TRUE_DAMAGE_DEALT_TO_CHAMPIONS",
			totalDamageTaken: "TOTAL_DAMAGE_TAKEN",
			totalDamageTakenFromChampions: "TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS",
			physicalDamageTaken: "PHYSICAL_DAMAGE_TAKEN",
			magicalDamageTaken: "MAGIC_DAMAGE_TAKEN",
			trueDamageTaken: "TRUE_DAMAGE_TAKEN",
			damageSelfMitigated: "TOTAL_DAMAGE_SELF_MITIGATED",
			totalHeal: "TOTAL_HEAL",
			timeCCingOthers: "TIME_CCING_OTHERS",
			visionScore: "VISION_SCORE",
			wardsPlaced: "WARD_PLACED",
			wardsKilled: "WARD_KILLED",
			visionWardsBoughtInGame: "VISION_WARDS_BOUGHT_IN_GAME",
			damageDealtToObjectives: "TOTAL_DAMAGE_DEALT_TO_OBJECTIVES",
			damageDealtToTurrets: "TOTAL_DAMAGE_DEALT_TO_TURRETS",
			turretKills: "TURRETS_KILLED",
			largestKillingSpree: "LARGEST_KILLING_SPREE",
			largestMultiKill: "LARGEST_MULTI_KILL",
			longestTimeSpentLiving: "LONGEST_TIME_SPENT_LIVING",
			totalTimeSpentDead: "TOTAL_TIME_SPENT_DEAD",
			totalHealsOnTeammates: "TOTAL_HEAL_ON_TEAMMATES",
			totalDamageShieldedOnTeammates: "TOTAL_DAMAGE_SHIELDED_ON_TEAMMATES"
		};
		for (let slot = 0; slot < 6; slot++) {
			EOG[`perk${slot}`] = `PERK${slot}`;
			for (let v = 1; v <= 3; v++) EOG[`perk${slot}Var${v}`] = `PERK${slot}_VAR${v}`;
		}
		num = (v) => typeof v === "number" && Number.isFinite(v) ? v : typeof v === "boolean" ? Number(v) : void 0;
		POSITIONS = new Set([
			"TOP",
			"JUNGLE",
			"MIDDLE",
			"BOTTOM",
			"UTILITY"
		]);
		POS_ALIAS = {
			MID: "MIDDLE",
			SUPPORT: "UTILITY",
			ADC: "BOTTOM",
			BOT: "BOTTOM"
		};
		validPos = (p) => {
			const v = String(p ?? "").toUpperCase();
			const a = POS_ALIAS[v] ?? v;
			return POSITIONS.has(a) ? a : null;
		};
		POS_LABEL = {
			TOP: "TOP",
			JUNGLE: "JUNGLE",
			MIDDLE: "MID",
			BOTTOM: "BOTTOM",
			UTILITY: "SUPPORT"
		};
		empty = () => ({
			squad: 0,
			m: {
				kda: 0,
				cs: 0,
				cspm: 0
			}
		});
		S = (p, k) => p.st[k];
		ratio = (a, b) => typeof a === "number" && Number.isFinite(a) && typeof b === "number" && Number.isFinite(b) && b > 0 ? a / b : void 0;
		squadOf$1 = (p) => p.sub > 0 ? `s${p.sub}` : p.team;
		finite = (v) => typeof v === "number" && Number.isFinite(v);
		rank = (players, f, me, low = false) => {
			const v = f(me);
			return finite(v) ? 1 + players.filter((p) => finite(f(p)) && (low ? f(p) < v : f(p) > v)).length : null;
		};
		lessIsBetterTaken = (pos) => pos === "BOTTOM" || pos === "MIDDLE";
		avg = (players, f) => {
			const vs = players.map(f).filter(finite);
			return vs.length ? vs.reduce((t, v) => t + v, 0) / vs.length : void 0;
		};
	})))();
}

async function headAndTail(res) {
	if (!res.body) {
		const all = new Uint8Array(await res.arrayBuffer());
		return {
			head: all.slice(0, 64),
			tail: all.slice(Math.max(0, all.length - TAIL_BYTES))
		};
	}
	const reader = res.body.getReader();
	const kept = [];
	let size = 0;
	let head = null;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		if (!value?.length) continue;
		if (!head) head = value.slice(0, 64);
		kept.push(value);
		size += value.length;
		while (kept.length > 1 && size - kept[0].length >= TAIL_BYTES) size -= kept.shift().length;
	}
	return {
		head: head ?? new Uint8Array(),
		tail: concat(kept)
	};
}
function parseRofl(head, tail) {
	if (head.length < 16 || String.fromCharCode(...head.slice(0, 4)) !== "RIOT" || head[4] !== 2) return null;
	if (tail.length < 8) return null;
	const n = new DataView(tail.buffer, tail.byteOffset, tail.byteLength).getUint32(tail.length - 4, true);
	if (!n || n + 4 > tail.length) return null;
	try {
		const meta = JSON.parse(new TextDecoder().decode(tail.subarray(tail.length - 4 - n, tail.length - 4)));
		const players = JSON.parse(meta.statsJson ?? "[]");
		if (!Array.isArray(players) || !players.length) return null;
		const len = head[14] ?? 0;
		const version = len > 0 && len < 40 && head.length >= 15 + len ? new TextDecoder().decode(head.subarray(15, 15 + len)) : "";
		return {
			version: /^\d+\.\d+/.test(version) ? version : "",
			gameLength: meta.gameLength ?? 0,
			players
		};
	} catch {
		return null;
	}
}
async function readRofl(name) {
	try {
		const res = await fetch(roflUrl(name), { cache: "no-store" });
		if (!res.ok) return null;
		const { head, tail } = await headAndTail(res);
		return parseRofl(head, tail);
	} catch {
		return null;
	}
}
function extractRofl(file, puuid, id) {
	const me = file.players.find((p) => p.PUUID === puuid);
	if (!me) return null;
	const pos = me.TEAM_POSITION || "";
	const opp = pos ? file.players.find((p) => p !== me && p.TEAM !== me.TEAM && p.TEAM_POSITION === pos) : void 0;
	return {
		id,
		seconds: Number(me.TIME_PLAYED) || Math.round(file.gameLength / 1e3),
		pos,
		me: lineOf(me),
		opp: opp ? lineOf(opp) : null
	};
}
function readRoflCache() {
	const raw = readSetting(ROFL_CACHE_KEY, null);
	const out = new Map();
	if (!raw || raw.keys !== ROFL_KEYS.join(",") || !Array.isArray(raw.games)) return out;
	for (const g of raw.games) {
		if (!Array.isArray(g) || typeof g[0] !== "number" || !Array.isArray(g[3])) continue;
		out.set(g[0], {
			id: g[0],
			seconds: g[1],
			pos: g[2],
			me: unpack(g[3]),
			opp: Array.isArray(g[4]) ? unpack(g[4]) : null
		});
	}
	return out;
}
function writeRoflCache(games) {
	const list = [...games.values()].sort((a, b) => b.id - a.id).slice(0, CACHE_SIZE);
	writeSetting(ROFL_CACHE_KEY, {
		keys: ROFL_KEYS.join(","),
		games: list.map((g) => [
			g.id,
			g.seconds,
			g.pos,
			pack(g.me),
			g.opp ? pack(g.opp) : 0
		])
	});
}
function forgetMissing(name) {
	if (name) missing.delete(name);
	else missing.clear();
}
async function loadRoflGames(targets, puuid, onProgress, alive = () => true) {
	const cache = readRoflCache();
	const out = new Map();
	const todo = [];
	for (const t of targets) {
		const hit = cache.get(t.id);
		if (hit) out.set(t.id, hit);
		else if (t.platform && !missing.has(roflName(t.platform, t.id))) todo.push(t);
	}
	let found = 0;
	for (let i = 0; i < todo.length && alive(); i++) {
		onProgress?.(i, todo.length);
		const t = todo[i];
		const name = roflName(t.platform, t.id);
		const file = await readRofl(name);
		const game = file ? extractRofl(file, puuid, t.id) : null;
		if (game) {
			out.set(t.id, game);
			cache.set(t.id, game);
			found++;
		} else missing.add(name);
	}
	if (found) writeRoflCache(cache);
	return out;
}
async function readRoflGame(platform, id) {
	return platform ? readRofl(roflName(platform, id)) : null;
}
var REPLAY_LINK, ROFL_CACHE_KEY, BASE, TAIL_BYTES, CACHE_SIZE, roflName, roflUrl, concat, ROFL_KEYS, PING_KEYS, lineOf, pack, unpack, missing;
function init_rofl() {
	return (init_rofl = __esmMin((() => {
		REPLAY_LINK = "Endfield Replays";
		ROFL_CACHE_KEY = "endfield-reimagined.rofl.v1";
		BASE = `https://plugins/${encodeURIComponent(REPLAY_LINK)}/`;
		TAIL_BYTES = 1 << 20;
		CACHE_SIZE = 150;
		roflName = (platformId, gameId) => `${platformId.toUpperCase()}-${gameId}.rofl`;
		roflUrl = (name) => BASE + encodeURIComponent(name);
		concat = (parts) => {
			const out = new Uint8Array(parts.reduce((t, p) => t + p.length, 0));
			let at = 0;
			for (const p of parts) {
				out.set(p, at);
				at += p.length;
			}
			return out;
		};
		ROFL_KEYS = [
			"ALL_IN_PINGS",
			"ASSIST_ME_PINGS",
			"BASIC_PINGS",
			"COMMAND_PINGS",
			"DANGER_PINGS",
			"ENEMY_MISSING_PINGS",
			"ENEMY_VISION_PINGS",
			"GET_BACK_PINGS",
			"HOLD_PINGS",
			"NEED_VISION_PINGS",
			"ON_MY_WAY_PINGS",
			"PUSH_PINGS",
			"RETREAT_PINGS",
			"VISION_CLEARED_PINGS",
			"SPELL1_CAST",
			"SPELL2_CAST",
			"SPELL3_CAST",
			"SPELL4_CAST",
			"SUMMON_SPELL1_CAST",
			"SUMMON_SPELL2_CAST",
			"SUMMONER_SPELL_1",
			"SUMMONER_SPELL_2",
			"Missions_ChampionsHitWithAbilitiesEarlyGame",
			"Missions_ImmobilizeChampions",
			"Missions_TurretPlatesDestroyed",
			"Missions_GoldFromTurretPlatesTaken",
			"Missions_TakedownsBefore15Min",
			"Missions_TakedownsUnderTurret",
			"Missions_CannonMinionsKilled",
			"NEUTRAL_MINIONS_KILLED_ENEMY_JUNGLE",
			"TOTAL_DAMAGE_TAKEN_FROM_BUILDINGS",
			"TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS",
			"TOTAL_TIME_CROWD_CONTROL_DEALT_TO_CHAMPIONS",
			"DRAGON_KILLS",
			"BARON_KILLS",
			"RIFT_HERALD_KILLS",
			"HORDE_KILLS",
			"Missions_PlaceUsefulWards",
			"Missions_PlaceUsefulControlWards",
			"Missions_DamageToChampsWithItems",
			"EXP",
			"Missions_TakedownEpicMonsters",
			"Missions_TakedownDragons",
			"Missions_TakedownBaronsElderDragons",
			"OBJECTIVES_STOLEN",
			"OBJECTIVES_STOLEN_ASSISTS",
			"TURRET_TAKEDOWNS",
			"BARRACKS_TAKEDOWNS",
			"Missions_GoldFromStructuresDestroyed",
			"TOTAL_DAMAGE_DEALT_TO_EPIC_MONSTERS",
			"TOTAL_HEAL",
			"TOTAL_HEAL_ON_TEAMMATES",
			"TOTAL_DAMAGE_SHIELDED_ON_TEAMMATES",
			"TOTAL_UNITS_HEALED",
			"Missions_HealingFromLevelObjects",
			"TOTAL_TIME_SPENT_DEAD",
			"LONGEST_TIME_SPENT_LIVING",
			"TIME_PLAYED",
			"PING",
			"TIME_SPENT_DISCONNECTED",
			"WAS_AFK",
			"PLAYERS_I_MUTED",
			"PLAYERS_THAT_MUTED_ME",
			"WARD_PLACED_DETECTOR",
			"WARD_PLACED",
			"WARD_KILLED",
			"VISION_SCORE",
			"CHAMPIONS_KILLED",
			"NUM_DEATHS",
			"ASSISTS",
			"GOLD_EARNED",
			"TOTAL_DAMAGE_DEALT_TO_CHAMPIONS",
			"TOTAL_DAMAGE_TAKEN",
			"MINIONS_KILLED",
			"NEUTRAL_MINIONS_KILLED"
		];
		PING_KEYS = [
			["ENEMY_MISSING_PINGS", "MISSING"],
			["ON_MY_WAY_PINGS", "ON MY WAY"],
			["GET_BACK_PINGS", "CAUTION"],
			["ASSIST_ME_PINGS", "ASSIST ME"],
			["ALL_IN_PINGS", "ALL IN"],
			["PUSH_PINGS", "PUSH"],
			["HOLD_PINGS", "HOLD"],
			["RETREAT_PINGS", "RETREAT"],
			["DANGER_PINGS", "DANGER"],
			["ENEMY_VISION_PINGS", "ENEMY VISION"],
			["NEED_VISION_PINGS", "NEED VISION"],
			["VISION_CLEARED_PINGS", "VISION CLEARED"],
			["COMMAND_PINGS", "COMMAND"],
			["BASIC_PINGS", "BASIC"]
		];
		lineOf = (s) => {
			const out = {};
			for (const k of ROFL_KEYS) {
				const v = Number(s[k]);
				if (s[k] !== void 0 && s[k] !== "" && Number.isFinite(v)) out[k] = v;
			}
			return out;
		};
		pack = (l) => ROFL_KEYS.map((k) => l[k] ?? null);
		unpack = (a) => {
			const out = {};
			ROFL_KEYS.forEach((k, i) => {
				const v = a[i];
				if (typeof v === "number") out[k] = v;
			});
			return out;
		};
		missing = new Set();
	})))();
}

function comms(list) {
	if (!list.length) return null;
	const wins = list.filter((j) => j.g.win);
	const losses = list.filter((j) => !j.g.win);
	const opp = list.filter((j) => j.r.opp);
	return {
		games: list.length,
		perGame: perGame(list, (j) => pingsOf(j.r.me)),
		perMin: perMin(list, (j) => pingsOf(j.r.me)),
		winPerGame: wins.length ? perGame(wins, (j) => pingsOf(j.r.me)) : null,
		lossPerGame: losses.length ? perGame(losses, (j) => pingsOf(j.r.me)) : null,
		types: PING_KEYS.map(([k, label]) => ({
			label,
			perGame: perGame(list, (j) => val(j.r.me, k))
		})).filter((t) => t.perGame > 0).sort((a, b) => b.perGame - a.perGame),
		mutedBy: perGame(list, (j) => val(j.r.me, "PLAYERS_THAT_MUTED_ME")),
		muted: perGame(list, (j) => val(j.r.me, "PLAYERS_I_MUTED")),
		oppPerGame: opp.length ? perGame(opp, (j) => pingsOf(j.r.opp)) : null
	};
}
function mechanics(list) {
	if (!list.length) return null;
	const opp = list.filter((j) => j.r.opp);
	const spells = new Map();
	for (const j of list) for (const [idKey, castKey] of [["SUMMONER_SPELL_1", "SUMMON_SPELL1_CAST"], ["SUMMONER_SPELL_2", "SUMMON_SPELL2_CAST"]]) {
		const id = val(j.r.me, idKey);
		if (!id) continue;
		const hit = spells.get(id) ?? {
			uses: 0,
			games: 0
		};
		hit.uses += val(j.r.me, castKey);
		hit.games++;
		spells.set(id, hit);
	}
	return {
		games: list.length,
		castsMin: perMin(list, (j) => castsOf(j.r.me)),
		oppCastsMin: opp.length ? perMin(opp, (j) => castsOf(j.r.opp)) : null,
		keys: [
			"SPELL1_CAST",
			"SPELL2_CAST",
			"SPELL3_CAST",
			"SPELL4_CAST"
		].map((k, i) => ({
			key: "QWER"[i],
			perGame: perGame(list, (j) => val(j.r.me, k)),
			perMin: perMin(list, (j) => val(j.r.me, k))
		})),
		spells: [...spells].map(([id, s]) => ({
			name: spellName(id),
			perGame: s.uses / s.games,
			games: s.games
		})).sort((a, b) => b.games - a.games).slice(0, 4),
		hitsEarly: perGame(list, (j) => val(j.r.me, "Missions_ChampionsHitWithAbilitiesEarlyGame")),
		immobilize: perGame(list, (j) => val(j.r.me, "Missions_ImmobilizeChampions")),
		ccChamps: perGame(list, (j) => val(j.r.me, "TOTAL_TIME_CROWD_CONTROL_DEALT_TO_CHAMPIONS"))
	};
}
function laning(list) {
	if (!list.length) return null;
	const opp = list.filter((j) => j.r.opp);
	const duel = (label, f, digits = 1, lowerIsBetter = false) => ({
		label,
		me: perGame(list, (j) => f(j.r.me)),
		opp: opp.length ? perGame(opp, (j) => f(j.r.opp)) : null,
		digits,
		lowerIsBetter
	});
	const plates = (j) => val(j.r.me, "Missions_TurretPlatesDestroyed");
	const early = (j) => val(j.r.me, "Missions_TakedownsBefore15Min");
	const lowTaken = list.filter((j) => lessIsBetterTaken(j.r.pos)).length * 2 > list.length;
	const rows = [
		duel("PLATES", (l) => val(l, "Missions_TurretPlatesDestroyed")),
		duel("PLATE GOLD", (l) => val(l, "Missions_GoldFromTurretPlatesTaken"), 0),
		duel("TAKEDOWNS < 15", (l) => val(l, "Missions_TakedownsBefore15Min")),
		duel("DIVE TAKEDOWNS", (l) => val(l, "Missions_TakedownsUnderTurret")),
		duel("TOWER DMG TAKEN", (l) => val(l, "TOTAL_DAMAGE_TAKEN_FROM_BUILDINGS"), 0, true),
		duel("CHAMP DMG TAKEN", (l) => val(l, "TOTAL_DAMAGE_TAKEN_FROM_CHAMPIONS"), 0, lowTaken),
		duel("ENEMY JUNGLE CS", (l) => val(l, "NEUTRAL_MINIONS_KILLED_ENEMY_JUNGLE")),
		duel("CANNONS", (l) => val(l, "Missions_CannonMinionsKilled")),
		duel("XP", (l) => val(l, "EXP"), 0)
	];
	const splits = [
		splitOf("plates2", "2+ PLATES", list.filter((j) => plates(j) >= 2)),
		splitOf("plates0", "NO PLATES", list.filter((j) => plates(j) === 0)),
		splitOf("early2", "2+ TAKEDOWNS < 15", list.filter((j) => early(j) >= 2)),
		splitOf("early0", "NO TAKEDOWN < 15", list.filter((j) => early(j) === 0)),
		splitOf("outplate", "MORE PLATES THAN OPP.", opp.filter((j) => plates(j) > val(j.r.opp, "Missions_TurretPlatesDestroyed")))
	].filter((s) => s.games > 0);
	return {
		games: list.length,
		rows,
		splits
	};
}
function objectives(list) {
	if (!list.length) return null;
	const epic = (j) => val(j.r.me, "Missions_TakedownEpicMonsters");
	const big = (j) => val(j.r.me, "Missions_TakedownBaronsElderDragons");
	const [dragons, barons, heralds, grubs] = [
		"DRAGON_KILLS",
		"BARON_KILLS",
		"RIFT_HERALD_KILLS",
		"HORDE_KILLS"
	].map((k) => perGame(list, (j) => val(j.r.me, k)));
	const steals = total(list, (j) => val(j.r.me, "OBJECTIVES_STOLEN") + val(j.r.me, "OBJECTIVES_STOLEN_ASSISTS"));
	return {
		games: list.length,
		cells: [
			[
				"EPIC TAKEDOWNS",
				"PER GAME",
				perGame(list, epic),
				1
			],
			[
				"EPIC SECURED",
				"PER GAME",
				dragons + barons + heralds + grubs,
				1,
				`LAST HITS / GAME · DRAGONS ${dec(dragons)} · BARONS ${dec(barons)} · HERALDS ${dec(heralds)} · GRUBS ${dec(grubs)}`
			],
			[
				"DRAGONS",
				"PER GAME",
				perGame(list, (j) => val(j.r.me, "Missions_TakedownDragons")),
				1
			],
			[
				"DRAGONS SECURED",
				"PER GAME",
				dragons,
				1
			],
			[
				"BARON / ELDER",
				"PER GAME",
				perGame(list, big),
				2
			],
			[
				"STRUCTURES",
				"PER GAME",
				perGame(list, (j) => val(j.r.me, "TURRET_TAKEDOWNS") + val(j.r.me, "BARRACKS_TAKEDOWNS")),
				1
			],
			[
				"STRUCTURE GOLD",
				"PER GAME",
				perGame(list, (j) => val(j.r.me, "Missions_GoldFromStructuresDestroyed")),
				0
			],
			[
				"EPIC DMG",
				"PER MIN",
				perMin(list, (j) => val(j.r.me, "TOTAL_DAMAGE_DEALT_TO_EPIC_MONSTERS")),
				0
			]
		],
		steals,
		splits: [
			splitOf("epic3", "3+ EPIC TAKEDOWNS", list.filter((j) => epic(j) >= 3)),
			splitOf("epic0", "NO EPIC TAKEDOWN", list.filter((j) => epic(j) === 0)),
			splitOf("baron", "IN A BARON / ELDER", list.filter((j) => big(j) > 0)),
			splitOf("steal", "WITH A STEAL", list.filter((j) => val(j.r.me, "OBJECTIVES_STOLEN") + val(j.r.me, "OBJECTIVES_STOLEN_ASSISTS") > 0))
		].filter((s) => s.games > 0)
	};
}
function sustain(list) {
	if (!list.length) return null;
	const self = (l) => Math.max(0, val(l, "TOTAL_HEAL") - val(l, "TOTAL_HEAL_ON_TEAMMATES"));
	const allHeal = total(list, (j) => val(j.r.me, "TOTAL_HEAL"));
	const opp = list.filter((j) => j.r.opp);
	return {
		games: list.length,
		selfMin: perMin(list, (j) => self(j.r.me)),
		allyMin: perMin(list, (j) => val(j.r.me, "TOTAL_HEAL_ON_TEAMMATES")),
		shieldMin: perMin(list, (j) => val(j.r.me, "TOTAL_DAMAGE_SHIELDED_ON_TEAMMATES")),
		allyShare: allHeal > 0 ? total(list, (j) => val(j.r.me, "TOTAL_HEAL_ON_TEAMMATES")) / allHeal : 0,
		units: perGame(list, (j) => val(j.r.me, "TOTAL_UNITS_HEALED")),
		pickups: perGame(list, (j) => val(j.r.me, "Missions_HealingFromLevelObjects")),
		oppAllyMin: opp.length ? perMin(opp, (j) => val(j.r.opp, "TOTAL_HEAL_ON_TEAMMATES") + val(j.r.opp, "TOTAL_DAMAGE_SHIELDED_ON_TEAMMATES")) : null
	};
}
function uptime(list) {
	if (!list.length) return null;
	const dead = (j) => val(j.r.me, "TOTAL_TIME_SPENT_DEAD");
	const share = (j) => dead(j) / Math.max(1, j.r.seconds || j.g.minutes * 60);
	const pinged = list.filter((j) => val(j.r.me, "PING") > 0);
	return {
		games: list.length,
		deadShare: total(list, dead) / Math.max(1, total(list, (j) => j.r.seconds || j.g.minutes * 60)),
		deadPerGame: perGame(list, dead),
		longestLife: perGame(list, (j) => val(j.r.me, "LONGEST_TIME_SPENT_LIVING")),
		latency: pinged.length ? perGame(pinged, (j) => val(j.r.me, "PING")) : null,
		disconnected: total(list, (j) => val(j.r.me, "TIME_SPENT_DISCONNECTED")),
		afk: list.filter((j) => val(j.r.me, "WAS_AFK") > 0).length,
		splits: [splitOf("dead10", "DEAD UNDER 10%", list.filter((j) => share(j) < .1)), splitOf("dead20", "DEAD OVER 20%", list.filter((j) => share(j) > .2))].filter((s) => s.games > 0)
	};
}
function warding(list) {
	if (!list.length) return null;
	const opp = list.filter((j) => j.r.opp);
	return {
		games: list.length,
		placed: perGame(list, (j) => val(j.r.me, "WARD_PLACED")),
		useful: perGame(list, (j) => val(j.r.me, "Missions_PlaceUsefulWards")),
		usefulShare: shareOf(list, (j) => val(j.r.me, "Missions_PlaceUsefulWards"), (j) => val(j.r.me, "WARD_PLACED")),
		control: perGame(list, (j) => val(j.r.me, "WARD_PLACED_DETECTOR")),
		usefulControlShare: shareOf(list, (j) => val(j.r.me, "Missions_PlaceUsefulControlWards"), (j) => val(j.r.me, "WARD_PLACED_DETECTOR")),
		bought: perGame(list, (j) => j.g.controlWards),
		oppUsefulShare: opp.length ? shareOf(opp, (j) => val(j.r.opp, "Missions_PlaceUsefulWards"), (j) => val(j.r.opp, "WARD_PLACED")) : null
	};
}
function itemDamage(list) {
	if (!list.length) return null;
	const dmg = (j) => val(j.r.me, "Missions_DamageToChampsWithItems");
	const champ = (j) => val(j.r.me, "TOTAL_DAMAGE_DEALT_TO_CHAMPIONS") || j.g.dmg;
	const wins = list.filter((j) => j.g.win);
	const losses = list.filter((j) => !j.g.win);
	const opp = list.filter((j) => j.r.opp);
	return {
		games: list.length,
		perGame: perGame(list, dmg),
		share: shareOf(list, dmg, champ),
		oppPerGame: opp.length ? perGame(opp, (j) => val(j.r.opp, "Missions_DamageToChampsWithItems")) : null,
		winPerGame: wins.length ? perGame(wins, dmg) : null,
		lossPerGame: losses.length ? perGame(losses, dmg) : null
	};
}
function replayContrast(list) {
	const wins = list.filter((j) => j.g.win);
	const losses = list.filter((j) => !j.g.win);
	if (!wins.length || !losses.length) return [];
	const row = (label, f, per, digits, lowerIsBetter = false) => {
		const m = per === "min" ? perMin : perGame;
		return {
			label,
			win: m(wins, f),
			loss: m(losses, f),
			digits,
			lowerIsBetter
		};
	};
	return [
		row("PINGS / MIN", (j) => pingsOf(j.r.me), "min", 2),
		row("CASTS / MIN", (j) => castsOf(j.r.me), "min", 1),
		row("PLATES", (j) => val(j.r.me, "Missions_TurretPlatesDestroyed"), "game", 1),
		row("TAKEDOWNS < 15", (j) => val(j.r.me, "Missions_TakedownsBefore15Min"), "game", 1),
		row("EPIC TAKEDOWNS", (j) => val(j.r.me, "Missions_TakedownEpicMonsters"), "game", 1),
		row("CONTROL WARDS", (j) => val(j.r.me, "WARD_PLACED_DETECTOR"), "game", 1),
		row("TOWER DMG TAKEN", (j) => val(j.r.me, "TOTAL_DAMAGE_TAKEN_FROM_BUILDINGS"), "game", 0, true),
		row("TIME DEAD", (j) => val(j.r.me, "TOTAL_TIME_SPENT_DEAD"), "game", 0, true)
	];
}
function runeReport(games, info, rofl) {
	const rows = games.map((g) => {
		const st = bagOf(g, rofl.get(g.id));
		return {
			g,
			st,
			yields: runeYields(st, info)
		};
	}).filter((r) => r.yields.length);
	if (!rows.length) return null;
	const byKey = new Map();
	for (const r of rows) {
		const key = r.yields.find((y) => y.slot === 0);
		if (key) byKey.set(key.id, [...byKey.get(key.id) ?? [], r]);
	}
	const keystones = [...byKey].map(([id, list]) => {
		const first = list[0].yields.find((y) => y.slot === 0);
		const mainPart = first.parts.find((p) => p.kind !== "other" && p.kind !== "time") ?? null;
		const main = mainPart ? (() => {
			const kind = mainPart.kind;
			const hit = kindTotals(list.map((r) => ({
				st: r.st,
				yields: r.yields.filter((y) => y.slot === 0)
			}))).find((x) => x.kind === kind);
			return {
				label: mainPart.label.toUpperCase(),
				kind,
				perGame: (hit?.value ?? 0) / list.length,
				share: hit?.share ?? null
			};
		})() : null;
		return {
			key: String(id),
			id,
			name: first.name,
			icon: first.icon,
			games: list.length,
			wins: list.filter((r) => r.g.win).length,
			main
		};
	}).sort((a, b) => b.games - a.games || b.wins - a.wins);
	return {
		games: rows.length,
		totals: kindTotals(rows),
		keystones,
		selfHealKnown: rows.filter((r) => typeof r.st.totalHealsOnTeammates === "number").length
	};
}
var joinRofl, val, mins, total, perGame, perMin, splitOf, pingsOf, castsOf, shareOf, bagOf;
function init_replayData() {
	return (init_replayData = __esmMin((() => {
		init_format();
		init_model();
		init_rofl();
		init_runes();
		joinRofl = (games, rofl) => games.flatMap((g) => {
			const r = rofl.get(g.id);
			return r ? [{
				g,
				r
			}] : [];
		});
		val = (l, k) => l?.[k] ?? 0;
		mins = (j) => Math.max(1, (j.r.seconds || j.g.minutes * 60) / 60);
		total = (list, f) => list.reduce((t, j) => t + f(j), 0);
		perGame = (list, f) => list.length ? total(list, f) / list.length : 0;
		perMin = (list, f) => total(list, f) / Math.max(1, total(list, mins));
		splitOf = (key, label, list) => ({
			key,
			label,
			games: list.length,
			wins: list.filter((j) => j.g.win).length
		});
		pingsOf = (l) => PING_KEYS.reduce((t, [k]) => t + val(l, k), 0);
		castsOf = (l) => val(l, "SPELL1_CAST") + val(l, "SPELL2_CAST") + val(l, "SPELL3_CAST") + val(l, "SPELL4_CAST");
		shareOf = (list, part, whole) => {
			const w = total(list, whole);
			return w > 0 ? Math.min(1, total(list, part) / w) : null;
		};
		bagOf = (g, r) => ({
			...g.perks,
			totalDamageDealtToChampions: g.dmg,
			totalHeal: g.heal,
			damageSelfMitigated: g.mitigated,
			goldEarned: g.gold,
			damageDealtToTurrets: g.turretDmg,
			totalHealsOnTeammates: r?.me.TOTAL_HEAL_ON_TEAMMATES,
			totalDamageShieldedOnTeammates: r?.me.TOTAL_DAMAGE_SHIELDED_ON_TEAMMATES
		});
	})))();
}

function Rows({ rows }) {
	return u("ul", {
		class: "ef-sq-rows",
		children: rows.map((r) => {
			const wr = rate$1(r.wins, r.games);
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
function VsList({ rows }) {
	return u(x, { children: [u("p", {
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
			const same = Math.abs(r.win - r.loss) < 1e-9;
			return u("li", {
				"data-better": same ? "even" : (r.lowerIsBetter ? r.win < r.loss : r.win > r.loss) ? "win" : "loss",
				children: [
					u("b", { children: fmt(r.win) }),
					u("span", {
						class: "ef-sq-tug",
						style: { "--a": `${(share * 100).toFixed(2)}%` },
						children: u("i", {})
					}),
					u("b", { children: fmt(r.loss) }),
					u("small", { children: r.lowerIsBetter ? `${r.label} · LESS = BETTER` : r.label })
				]
			}, r.label);
		})
	})] });
}
function Cells({ cells, cols }) {
	return u("dl", {
		class: "ef-sq-grid",
		"data-cols": cols ? String(cols) : void 0,
		children: cells.map(([k, v, title]) => u("div", {
			title,
			children: [u("dt", { children: k }), u("dd", { children: v })]
		}, k))
	});
}
function Bars({ rows, digits = 1 }) {
	const top = Math.max(1e-9, ...rows.map((r) => r.value));
	return u("ul", {
		class: "ef-sq-bars",
		children: rows.map((r) => u("li", { children: [
			u("span", { children: r.label }),
			u("i", { style: { "--w": `${(r.value / top * 100).toFixed(1)}%` } }),
			u("b", { children: digits ? dec(r.value, digits) : int.format(Math.round(r.value)) }),
			r.note ? u("small", { children: r.note }) : null
		] }, r.label))
	});
}
var rate$1;
function init_soloqUi() {
	return (init_soloqUi = __esmMin((() => {
		init_format();
		init_jsxRuntime();
		rate$1 = (wins, games) => games ? Math.round(wins / games * 100) : 0;
	})))();
}

function useRofl(games, puuid, enabled) {
	const [state, setState] = d({
		map: new Map(),
		reading: null
	});
	const [nonce, setNonce] = d(0);
	const key = games ? games.map((g) => g.id).join(",") : "";
	A(() => {
		if (!enabled || !games?.length) {
			setState({
				map: new Map(),
				reading: null
			});
			return;
		}
		let live = true;
		setState((s) => ({
			...s,
			reading: [0, games.length]
		}));
		loadRoflGames(games.map((g) => ({
			id: g.id,
			platform: g.platform
		})), puuid, (done, total) => live && setState((s) => ({
			...s,
			reading: [done, total]
		})), () => live).then((map) => live && setState({
			map,
			reading: null
		}));
		return () => void (live = false);
	}, [
		key,
		puuid,
		enabled,
		nonce
	]);
	return {
		...state,
		refresh: () => setNonce((n) => n + 1)
	};
}
async function replayState(g, current) {
	const body = {
		gameVersion: g.version || current,
		gameType: "MATCHED_GAME",
		queueId: 420
	};
	await request("POST", `/lol-replays/v2/metadata/${g.id}/create`, body).catch(() => null);
	return (await getJson(`/lol-replays/v1/metadata/${g.id}`))?.state ?? "error";
}
async function downloadReplay(id, onProgress, alive) {
	await request("POST", `/lol-replays/v1/rofls/${id}/download`, { componentType: "replay-button_match-history" }).catch(() => null);
	const start = Date.now();
	for (;;) {
		await wait(DOWNLOAD_POLL_MS);
		if (!alive()) return "cancelled";
		const m = await getJson(`/lol-replays/v1/metadata/${id}`);
		const state = m?.state ?? "error";
		const early = state === "download" && Date.now() - start < 5 * 1e3;
		if (BUSY.has(state) || early) {
			const p = m?.downloadProgress;
			onProgress(state === "downloading" && typeof p === "number" && p >= 0 && p <= 100 ? p : null);
			if (Date.now() - start > DOWNLOAD_LIMIT_MS) return "timeout";
			continue;
		}
		return state;
	}
}
function ArchivePanel({ games, puuid, rofl, reading, onFound }) {
	const [scan, setScan] = d(null);
	const [job, setJob] = d(null);
	const [broken, setBroken] = d(false);
	const missingIds = games.filter((g) => !rofl.has(g.id)).map((g) => g.id).join(",");
	A(() => {
		if (reading) return;
		let live = true;
		(async () => {
			const [config, path] = await Promise.all([getJson("/lol-replays/v1/configuration"), getJson("/lol-replays/v1/rofls/path")]);
			const states = new Map();
			const current = config?.gameVersion ?? "";
			if (config?.isReplaysEnabled) for (const g of games) {
				if (!live) return;
				if (rofl.has(g.id)) continue;
				if (!current || !g.version || patchOf(g.version) !== patchOf(current)) states.set(g.id, "expired");
				else states.set(g.id, await replayState(g, current));
			}
			if (live) setScan({
				enabled: !!config?.isReplaysEnabled,
				path: typeof path === "string" ? path : "",
				states
			});
		})();
		return () => void (live = false);
	}, [missingIds, !!reading]);
	A(() => {
		if (scan && [...scan.states.values()].includes("watch")) setBroken(true);
	}, [scan]);
	const downloadable = scan ? games.filter((g) => ["download", "retryDownload"].includes(scan.states.get(g.id) ?? "")) : [];
	const expired = scan ? [...scan.states.values()].filter((s) => s === "expired" || s === "missingOrExpired" || s === "lost").length : 0;
	const start = () => {
		if (job || !downloadable.length) return;
		let failed = 0;
		(async () => {
			for (let i = 0; i < downloadable.length; i++) {
				const g = downloadable[i];
				setJob({
					at: i,
					of: downloadable.length,
					progress: null,
					failed
				});
				if (await downloadReplay(g.id, (p) => setJob({
					at: i,
					of: downloadable.length,
					progress: p,
					failed
				}), () => true) !== "watch") {
					failed++;
					continue;
				}
				forgetMissing(roflName(g.platform, g.id));
				if (!(await loadRoflGames([{
					id: g.id,
					platform: g.platform
				}], puuid)).has(g.id)) setBroken(true);
			}
			setJob(null);
			onFound();
		})();
	};
	const read = rofl.size;
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "archive",
		"data-src": "rofl",
		children: [
			u("h4", { children: ["REPLAY ARCHIVE ", u("small", { children: ".ROFL · YOUR GAMES" })] }),
			u("div", {
				class: "ef-dos-big",
				children: [u("b", { children: [read, u("i", { children: `/${games.length}` })] }), u("span", { children: "GAMES WITH REPLAY DATA" })]
			}),
			reading ? u(Scan, { label: `READING REPLAYS ${reading[0]}/${reading[1]}` }) : null,
			u(Cells, {
				cols: 3,
				cells: [
					["READ", String(read)],
					["DOWNLOADABLE", scan ? String(downloadable.length) : "…"],
					["OLDER PATCH", scan ? String(expired) : "…"]
				]
			}),
			job ? u("div", {
				class: "ef-sq-job",
				children: [u("span", { children: `DOWNLOADING ${job.at + 1}/${job.of}${job.progress !== null ? ` · ${Math.round(job.progress)}%` : ""}` }), u("i", { style: { "--w": `${((job.at + (job.progress ?? 0) / 100) / job.of * 100).toFixed(1)}%` } })]
			}) : downloadable.length ? u("button", {
				type: "button",
				class: "ef-sq-action",
				onClick: start,
				children: [`DOWNLOAD ${downloadable.length} REPLAY${downloadable.length === 1 ? "" : "S"}`, u("small", { children: `~${downloadable.length * 15} MB · CURRENT PATCH ONLY` })]
			}) : null,
			broken ? u("p", {
				class: "ef-sq-note",
				"data-tone": "warn",
				children: [
					`The client has replays this page cannot read. Link your replays folder as plugins\\${REPLAY_LINK}:`,
					u("code", { children: `mklink /J "<Pengu Loader>\\plugins\\${REPLAY_LINK}" "${(scan?.path || "<replays folder>").replace(/\//g, "\\")}"` }),
					window.openPluginsFolder ? u("button", {
						type: "button",
						onClick: () => window.openPluginsFolder?.(),
						children: "OPEN PLUGINS FOLDER"
					}) : null
				]
			}) : u("p", {
				class: "ef-sq-note",
				children: "Replays carry the full end-of-game record: pings, ability casts, plates, healing on allies, time dead. Riot only serves replays of the current patch."
			}),
			scan && !scan.enabled ? u("p", {
				class: "ef-sq-note",
				"data-tone": "warn",
				children: "Replays are turned off in the client."
			}) : null
		]
	});
}
function CommsPanel({ list }) {
	const c = comms(list);
	if (!c) return null;
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "comms",
		"data-src": "rofl",
		children: [
			head("COMMS", list, "PINGS"),
			u("div", {
				class: "ef-dos-big",
				children: [u("b", { children: dec(c.perGame, 1) }), u("span", { children: `PINGS / GAME · ${dec(c.perMin, 2)} / MIN` })]
			}),
			u(Bars, { rows: c.types.slice(0, 6).map((t) => ({
				label: t.label,
				value: t.perGame
			})) }),
			u("p", {
				class: "ef-sq-tags",
				children: [
					c.winPerGame !== null ? u("span", { children: `WINS ${dec(c.winPerGame)} / GAME` }) : null,
					c.lossPerGame !== null ? u("span", { children: `LOSSES ${dec(c.lossPerGame)} / GAME` }) : null,
					c.oppPerGame !== null ? u("span", { children: `LANE OPP. ${dec(c.oppPerGame)} / GAME` }) : null,
					u("span", {
						"data-tone": c.mutedBy > .5 ? "down" : void 0,
						children: `MUTED BY ${dec(c.mutedBy)} / GAME`
					}),
					c.muted > 0 ? u("span", { children: `YOU MUTED ${dec(c.muted)} / GAME` }) : null
				]
			})
		]
	});
}
function MechanicsPanel({ list }) {
	const m = mechanics(list);
	if (!m) return null;
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "mechanics",
		"data-src": "rofl",
		children: [
			head("MECHANICS", list, "CASTS"),
			u("div", {
				class: "ef-dos-big",
				children: [u("b", { children: dec(m.castsMin, 1) }), u("span", { children: `ABILITY CASTS / MIN${m.oppCastsMin !== null ? ` · LANE OPP. ${dec(m.oppCastsMin, 1)}` : ""}` })]
			}),
			u(Bars, {
				digits: 0,
				rows: m.keys.map((k) => ({
					label: k.key,
					value: k.perGame,
					note: `${dec(k.perMin, 2)}/MIN`
				}))
			}),
			u(Cells, {
				cols: 3,
				cells: [
					...m.spells.slice(0, 2).map((s) => [`${s.name} / GAME`, dec(s.perGame)]),
					["EARLY HITS", dec(m.hitsEarly)],
					["IMMOBILIZE", dec(m.immobilize)],
					[
						"CC DEALT",
						`${int.format(Math.round(m.ccChamps))} S`,
						"SECONDS OF CROWD CONTROL ON CHAMPIONS / GAME"
					]
				]
			})
		]
	});
}
function LaningPanel({ list }) {
	const l = laning(list);
	if (!l) return null;
	const hasOpp = l.rows.some((r) => r.opp !== null);
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "laning",
		"data-src": "rofl",
		children: [
			head("LANE PRESSURE", list, "PER GAME"),
			u("ul", {
				class: "ef-sq-duel",
				children: [u("li", {
					"data-head": "",
					children: [
						u("small", {}),
						u("b", { children: "YOU" }),
						hasOpp ? u("b", { children: "LANE OPP." }) : null
					]
				}), l.rows.map((r) => {
					const fmt = (v) => r.digits ? dec(v, r.digits) : int.format(Math.round(v));
					const better = r.opp === null || Math.abs(r.me - r.opp) < 1e-9 ? "even" : (r.lowerIsBetter ? r.me < r.opp : r.me > r.opp) ? "me" : "opp";
					return u("li", {
						"data-better": better,
						children: [
							u("small", { children: r.lowerIsBetter ? `${r.label} ↓` : r.label }),
							u("b", { children: fmt(r.me) }),
							hasOpp ? u("b", { children: r.opp === null ? "—" : fmt(r.opp) }) : null
						]
					}, r.label);
				})]
			}),
			l.splits.length ? u(Rows, { rows: l.splits }) : null
		]
	});
}
function ReplayObjectivesPanel({ list }) {
	const o = objectives(list);
	if (!o) return null;
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "robjectives",
		"data-src": "rofl",
		children: [
			head("OBJECTIVES", list, o.steals ? `${o.steals} STEAL${o.steals === 1 ? "" : "S"}` : void 0),
			u(Cells, { cells: o.cells.map(([k, unit, v, d, title]) => [
				`${k}${unit === "PER MIN" ? " / MIN" : ""}`,
				d ? dec(v, d) : int.format(Math.round(v)),
				title
			]) }),
			o.splits.length ? u(Rows, { rows: o.splits }) : null
		]
	});
}
function HealingPanel({ list }) {
	const s = sustain(list);
	if (!s) return null;
	const scale = Math.max(1, s.selfMin + s.allyMin + s.shieldMin);
	const w = (v) => `${(v / scale * 100).toFixed(2)}%`;
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "healing",
		"data-src": "rofl",
		children: [
			head("HEALING", list, "PER MIN"),
			u("div", {
				class: "ef-dos-big",
				children: [u("b", { children: pct$1(s.allyShare) }), u("span", { children: "OF YOUR HEALING WENT TO ALLIES" })]
			}),
			u("div", {
				class: "ef-pgr-bars",
				children: u("div", {
					class: "ef-pgr-bar",
					children: [
						u("span", { children: "TOTAL" }),
						u("div", {
							class: "ef-pgr-track",
							children: [
								s.selfMin > 0 ? u("i", {
									"data-t": "self",
									style: { width: w(s.selfMin) },
									title: `SELF ${int.format(Math.round(s.selfMin))}/MIN`
								}) : null,
								s.allyMin > 0 ? u("i", {
									"data-t": "ally",
									style: { width: w(s.allyMin) },
									title: `ALLIES ${int.format(Math.round(s.allyMin))}/MIN`
								}) : null,
								s.shieldMin > 0 ? u("i", {
									"data-t": "shield",
									style: { width: w(s.shieldMin) },
									title: `SHIELDS ${int.format(Math.round(s.shieldMin))}/MIN`
								}) : null
							]
						}),
						u("b", { children: int.format(Math.round(s.selfMin + s.allyMin + s.shieldMin)) })
					]
				})
			}),
			u("ul", {
				class: "ef-pgr-legend",
				children: [
					u("li", {
						"data-t": "self",
						children: "SELF"
					}),
					u("li", {
						"data-t": "ally",
						children: "ALLIES"
					}),
					u("li", {
						"data-t": "shield",
						children: "SHIELDS"
					})
				]
			}),
			u(Cells, { cells: [
				["SELF HEAL / MIN", int.format(Math.round(s.selfMin))],
				["ALLY HEAL / MIN", int.format(Math.round(s.allyMin))],
				["ALLY SHIELD / MIN", int.format(Math.round(s.shieldMin))],
				["LANE OPP. ALLY H+S", s.oppAllyMin !== null ? int.format(Math.round(s.oppAllyMin)) : "—"],
				["UNITS HEALED", dec(s.units)],
				["PICKUP HEAL / GAME", int.format(Math.round(s.pickups))]
			] })
		]
	});
}
function UptimePanel({ list }) {
	const u$2 = uptime(list);
	if (!u$2) return null;
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "uptime",
		"data-src": "rofl",
		children: [
			head("UPTIME", list),
			u("div", {
				class: "ef-dos-big",
				children: [u("b", { children: pct$1(u$2.deadShare, 1) }), u("span", { children: `OF THE GAME DEAD · ${clock(u$2.deadPerGame)} / GAME` })]
			}),
			u(Cells, { cells: [
				["LONGEST LIFE", clock(u$2.longestLife)],
				["LATENCY", u$2.latency !== null ? `${Math.round(u$2.latency)} MS` : "—"],
				["DISCONNECTED", u$2.disconnected ? clock(u$2.disconnected) : "0:00"],
				["AFK GAMES", String(u$2.afk)]
			] }),
			u$2.splits.length ? u(Rows, { rows: u$2.splits }) : null
		]
	});
}
function WardingPanel({ list }) {
	const w = warding(list);
	if (!w) return null;
	const share = (v) => v === null ? "—" : pct$1(v);
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "rvision",
		"data-src": "rofl",
		children: [
			head("WARDING", list, "RIOT'S COUNT"),
			u("div", {
				class: "ef-dos-big",
				children: [u("b", { children: share(w.usefulShare) }), u("span", { children: "OF YOUR WARDS COUNTED AS USEFUL" })]
			}),
			u(Cells, { cells: [
				["WARDS / GAME", dec(w.placed)],
				["USEFUL / GAME", dec(w.useful)],
				["CONTROL / GAME", dec(w.control)],
				["USEFUL CONTROL", share(w.usefulControlShare)],
				["BOUGHT / GAME", dec(w.bought)],
				["LANE OPP. USEFUL", share(w.oppUsefulShare)]
			] })
		]
	});
}
function ItemsPanel({ list }) {
	const d = itemDamage(list);
	if (!d) return null;
	const n = (v) => v === null ? "—" : int.format(Math.round(v));
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "ritems",
		"data-src": "rofl",
		children: [
			head("ITEM DAMAGE", list),
			u("div", {
				class: "ef-dos-big",
				children: [u("b", { children: d.share === null ? "—" : pct$1(d.share) }), u("span", { children: "OF YOUR CHAMPION DAMAGE CAME FROM ITEMS" })]
			}),
			u(Cells, { cells: [
				["YOU / GAME", n(d.perGame)],
				["LANE OPP. / GAME", n(d.oppPerGame)],
				["IN WINS / GAME", n(d.winPerGame)],
				["IN LOSSES / GAME", n(d.lossPerGame)]
			] }),
			u("p", {
				class: "ef-sq-note",
				children: "Damage to champions dealt with items, as Riot counts it for its missions."
			})
		]
	});
}
function ReplayContrastPanel({ list }) {
	const rows = replayContrast(list);
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "rcontrast",
		"data-src": "rofl",
		children: [head("WINS VS LOSSES", list, "REPLAYS"), rows.length ? u(VsList, { rows }) : u(Empty, { label: "NEEDS WINS AND LOSSES" })]
	});
}
function RunesPanel({ games, rofl, info }) {
	if (info === null) return null;
	if (!info) return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "runes",
		children: [u("h4", { children: ["RUNES ", u("small", { children: "WHAT THEY ADDED" })] }), u(Scan, { label: "READING RUNE DATA" })]
	});
	const r = runeReport(games, info, rofl);
	if (!r) return null;
	return u("section", {
		class: "ef-dos-panel ef-sq-panel",
		"data-kind": "runes",
		children: [u("h4", { children: ["RUNES ", u("small", { children: `WHAT THEY ADDED · ${r.games} GAMES` })] }), u(x, { children: [u(YieldList, {
			totals: r.totals,
			per: r.games,
			unit: "/ GAME"
		}), u("ul", {
			class: "ef-sq-keys",
			children: r.keystones.slice(0, 4).map((k) => u("li", {
				"data-good": rate$1(k.wins, k.games) >= 50 ? "true" : "false",
				children: [
					k.icon ? u("img", {
						src: k.icon,
						alt: ""
					}) : u("i", {}),
					u("span", { children: [u("b", { children: k.name.toUpperCase() }), u("small", { children: k.main ? `${yieldValue(k.main.kind, k.main.perGame)} ${k.main.label} / GAME${k.main.share !== null ? ` · ${pct$1(k.main.share)}` : ""}` : "NO TRACKED VALUE" })] }),
					u("em", { children: `${k.games}G · ${rate$1(k.wins, k.games)}%` })
				]
			}, k.id))
		})] })]
	});
}
function ReplayPanels({ games, rofl }) {
	const list = joinRofl(games, rofl);
	if (!list.length) return null;
	return u(x, { children: [
		u(ReplayContrastPanel, { list }),
		u(LaningPanel, { list }),
		u(MechanicsPanel, { list }),
		u(CommsPanel, { list }),
		u(ReplayObjectivesPanel, { list }),
		u(HealingPanel, { list }),
		u(UptimePanel, { list }),
		u(WardingPanel, { list }),
		u(ItemsPanel, { list })
	] });
}
var patchOf, wait, BUSY, DOWNLOAD_POLL_MS, DOWNLOAD_LIMIT_MS, head;
function init_SoloQReplays() {
	return (init_SoloQReplays = __esmMin((() => {
		init_hooks();
		init_request();
		init_data$1();
		init_format();
		init_rofl();
		init_RuneYield();
		init_Dossier();
		init_replayData();
		init_soloqUi();
		init_jsxRuntime();
		patchOf = (v) => v.split(".").slice(0, 2).join(".");
		wait = (ms) => new Promise((r) => setTimeout(r, ms));
		BUSY = new Set([
			"checking",
			"found",
			"downloading"
		]);
		DOWNLOAD_POLL_MS = 1e3;
		DOWNLOAD_LIMIT_MS = 18e4;
		head = (title, list, extra) => u("h4", { children: [
			title,
			" ",
			u("small", { children: `${extra ? `${extra} · ` : ""}${list.length} REPLAY${list.length === 1 ? "" : "S"}` })
		] });
	})))();
}

function RankPanel({ entry, games }) {
	const tier = entry?.tier && entry.tier !== "NONE" ? entry.tier : "";
	const label = tier ? tierLabel(tier, entry?.division) : "";
	const lp = entry?.leaguePoints ?? 0;
	const wins = entry?.wins ?? 0;
	const losses = entry?.losses ?? 0;
	const peak = tierLabel(entry?.highestTier, entry?.highestDivision);
	const prev = tierLabel(entry?.previousSeasonEndTier, entry?.previousSeasonEndDivision);
	const streak = games ? streakOf$1(games) : null;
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
					tier && !APEX$2.has(tier) ? u("span", {
						class: "ef-sq-lp",
						children: u("i", { style: { width: `${Math.min(100, lp)}%` } })
					}) : null
				] })]
			}),
			u("dl", {
				class: "ef-dos-stats",
				children: [
					u("div", { children: [u("dt", { children: "WIN RATE" }), u("dd", { children: wins + losses ? `${rate$1(wins, wins + losses)}%` : "—" })] }),
					u("div", { children: [u("dt", { children: "PEAK" }), u("dd", { children: peak || "—" })] }),
					u("div", { children: [u("dt", { children: "LAST SEASON" }), u("dd", { children: prev || "—" })] })
				]
			}),
			recent.length ? u("div", {
				class: "ef-sq-recent",
				children: [u("p", { children: [
					u("small", { children: `LAST ${recent.length}` }),
					u("b", { children: `${rate$1(recent.filter((g) => g.win).length, recent.length)}%` }),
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
		children: [u("h4", { children: ["WINS VS LOSSES ", u("small", { children: "WHAT CHANGES" })] }), rows.length ? u(VsList, { rows }) : u(Empty, { label: games.length ? "NEEDS WINS AND LOSSES" : "NO SOLO/DUO GAMES" })]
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
				const wr = rate$1(c.wins, c.games);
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
				children: [u("b", { children: [signed(lp.net), u("i", { children: "LP" })] }), u("span", { children: "NET" })]
			}),
			u("dl", {
				class: "ef-dos-stats",
				children: [
					u("div", { children: [u("dt", { children: "AVG GAIN" }), u("dd", { children: lp.gain !== null ? signed(Math.round(lp.gain)) : "—" })] }),
					u("div", { children: [u("dt", { children: "AVG LOSS" }), u("dd", { children: lp.loss !== null ? signed(Math.round(lp.loss)) : "—" })] }),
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
					title: `${signed(v)} LP`
				}, i))
			})
		] }) : u(Empty, { label: "NO LP DATA" })]
	});
}
function PerformancePanel({ solo }) {
	const p = performance$1(solo.games);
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
function DamagePanel({ games, solo, rofl }) {
	const d = damageProfile(games);
	const heal = sustain(joinRofl(games, rofl));
	const lobby = solo ? performance$1(solo.games) : null;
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
		...heal ? [["SELF HEAL / MIN", int.format(Math.round(heal.selfMin))], ["ALLY HEAL / MIN", int.format(Math.round(heal.allyMin))]] : [["ALL HEAL / MIN", int.format(Math.round(d.healMin))]]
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
function RolesPanel({ games }) {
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
function useChampions(lcu) {
	const [map, setMap] = d(new Map());
	A(() => {
		let live = true;
		lcu.game.champions().then((m) => live && setMap(m));
		return () => void (live = false);
	}, [lcu]);
	return map;
}
function SoloQ({ lcu, puuid, entry, own = false }) {
	const champions = useChampions(lcu);
	const useOpgg = profilePrefs().opgg;
	const [games, setGames] = d(null);
	const [final, setFinal] = d(null);
	const [solo, setSolo] = d(useOpgg ? "loading" : null);
	const runeInfo = useRuneInfo();
	const rofl = useRofl(final, puuid, own);
	A(() => {
		let live = true;
		setGames(null);
		setFinal(null);
		loadSoloGames(puuid, (partial) => live && setGames(partial)).then((list) => {
			if (!live) return;
			setGames(list);
			setFinal(list);
		}).catch(() => {
			if (!live) return;
			setGames([]);
			setFinal([]);
		});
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
					solo: season,
					rofl: rofl.map
				}),
				solo === "loading" ? waiting("performance") : season ? u(PerformancePanel, { solo: season }) : null,
				u(ContrastPanel, { games }),
				u(ChampionsPanel, {
					games,
					champions,
					season
				}),
				u(UtilityPanel, { games }),
				u(RolesPanel, { games }),
				u(ConditionsPanel, { games }),
				final ? u(RunesPanel, {
					games: final,
					rofl: rofl.map,
					info: runeInfo
				}) : null,
				own && final?.length ? u(ArchivePanel, {
					games: final,
					puuid,
					rofl: rofl.map,
					reading: rofl.reading,
					onFound: rofl.refresh
				}) : null,
				own && final ? u(ReplayPanels, {
					games: final,
					rofl: rofl.map
				}) : null
			] }) : u("section", {
				class: "ef-dos-panel ef-sq-panel",
				"data-kind": "wait",
				children: u(Scan, { label: "SCANNING SOLO/DUO DATA" })
			})
		]
	});
}
var APEX$2, ROMAN, opggTier, words, TYPES;
function init_SoloQ() {
	return (init_SoloQ = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_data$1();
		init_Rank();
		init_format();
		init_opgg();
		init_Dossier();
		init_prefs();
		init_RuneYield();
		init_replayData();
		init_soloqData();
		init_SoloQReplays();
		init_soloqUi();
		init_jsxRuntime();
		APEX$2 = new Set([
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
		TYPES = [
			"phys",
			"magic",
			"true"
		];
	})))();
}

function otherQueues(stats, queues) {
	return Object.entries(stats?.queueMap ?? {}).filter(([q, e]) => !MAIN.some(([k]) => k === q) && !q.includes("TFT") && tierLabel(e.tier, e.division)).map(([q, e]) => {
		const queue = queues.find((x) => x.type === q);
		return {
			q,
			e,
			label: queue ? queueLabel(queue) : ""
		};
	}).filter((r) => r.label);
}
function decayLine(d) {
	if (d.level === "decaying") return {
		head: "DECAYING",
		note: `−${d.lpPerDay} LP / DAY · ${d.dropTo} IN ${plural(d.dropAfter, "DAY")}`
	};
	const head = `SAFE ${d.days}D`;
	if (d.gamesForEnd > 0) return {
		head,
		note: `PLAY ${plural(d.gamesForEnd, "GAME")} BEFORE THE SEASON ENDS`
	};
	if (d.safeToEnd) return {
		head,
		note: "SAFE UNTIL THE SEASON ENDS"
	};
	if (d.level !== "safe") return {
		head,
		note: `DECAY ON ${shortDate(d.until)} · 1 GAME = +${d.perGame}D`
	};
	return {
		head,
		note: `UNTIL ${shortDate(d.until)} · +${d.perGame}D PER GAME`
	};
}
function DecayMeter({ decay }) {
	const { head, note } = decayLine(decay);
	return u("div", {
		class: "ef-rk-decay",
		"data-level": decay.level,
		title: decayHelp(decay),
		children: [u("p", { children: [
			u("small", { children: "DECAY" }),
			u("b", { children: head }),
			u("span", { children: note })
		] }), u("span", {
			class: "ef-rk-bank",
			"data-max": String(decay.max),
			"aria-label": `${decay.days} of ${decay.max} banked days`,
			children: Array.from({ length: decay.max }, (_, i) => u("i", { "data-on": i < decay.days ? "true" : void 0 }, i))
		})]
	});
}
function decayAlerts(stats) {
	return MAIN.flatMap(([q]) => {
		const d = decayStatus(stats?.queueMap?.[q], stats?.seasons?.[q]?.currentSeasonEnd);
		return d && (d.level !== "safe" || d.gamesForEnd > 0) ? [{
			q,
			d
		}] : [];
	});
}
function DecayAlert({ stats, onOpen }) {
	const alerts = decayAlerts(stats);
	return u(x, { children: alerts.map(({ q, d }) => u("button", {
		type: "button",
		class: "ef-pf-decay",
		"data-level": d.level,
		title: decayHelp(d),
		onClick: onOpen,
		children: [u("i", {
			"aria-hidden": "true",
			children: "!"
		}), `${SHORT[q]} · ${d.level === "decaying" ? "DECAYING" : d.gamesForEnd > 0 && d.level === "safe" ? `PLAY ${d.gamesForEnd} BEFORE SEASON END` : `DECAY IN ${d.days}D`}`]
	}, q)) });
}
function QueuePlate({ q, index, label, entry, end, view, own }) {
	const tier = rankedTier(entry);
	const wins = entry?.wins ?? 0;
	const losses = entry?.losses ?? 0;
	const wr = rate(wins, losses);
	const lp = entry?.leaguePoints ?? 0;
	const peak = tierLabel(entry?.highestTier, entry?.highestDivision);
	const prev = tierLabel(entry?.previousSeasonEndTier, entry?.previousSeasonEndDivision);
	const prevPeak = tierLabel(entry?.previousSeasonHighestTier, entry?.previousSeasonHighestDivision);
	const days = daysUntil(end);
	const decay = own ? decayStatus(entry, end) : null;
	const placements = entry?.provisionalGamesRemaining ?? 0;
	return u("section", {
		class: "ef-dos-panel ef-rk-plate",
		"data-tier": tier || "UNRANKED",
		"data-queue": q,
		"data-code": `RK-0${index} // ${SHORT[q] ?? q}`,
		style: order(index),
		"aria-label": label,
		children: [
			tier ? u("span", {
				class: "ef-rk-mark",
				style: { backgroundImage: `url("${crestUrl(tier)}")` }
			}) : null,
			u("h4", { children: [
				label.toUpperCase(),
				" ",
				u("small", { children: days ? `SEASON ENDS IN ${days}D` : "THIS SEASON" })
			] }),
			u("div", {
				class: "ef-rk-head",
				children: [tier ? u("span", {
					class: "ef-rk-crest",
					style: { backgroundImage: `url("${crestUrl(tier)}")` }
				}) : u("span", { class: "ef-rk-crest" }), u("div", { children: [
					u("b", { children: tier ? tierLabel(tier, entry?.division) : t("unranked") }),
					u("small", { children: tier ? `${int.format(lp)} LP` : placements ? `${placements} PLACEMENTS LEFT` : "NO RANK THIS SEASON" }),
					tier && !APEX$1.has(tier) ? u("span", {
						class: "ef-rk-lpbar",
						"aria-hidden": "true",
						children: u("i", { style: { width: `${Math.min(100, lp)}%` } })
					}) : null
				] })]
			}),
			u("p", {
				class: "ef-rk-wl",
				children: [
					u("span", { children: [u("b", { children: int.format(wins) }), "W"] }),
					u("span", { children: [u("b", { children: int.format(losses) }), "L"] }),
					u("span", {
						"data-good": wr !== null && wr >= 50 ? "true" : "false",
						children: [u("b", { children: wr ?? "—" }), wr !== null ? "%" : ""]
					})
				]
			}),
			u("dl", {
				class: "ef-dos-stats",
				children: [
					u("div", {
						"data-tier": entry?.highestTier || void 0,
						children: [u("dt", { children: "PEAK" }), u("dd", { children: peak || "—" })]
					}),
					u("div", {
						"data-tier": entry?.previousSeasonEndTier || void 0,
						children: [u("dt", { children: "LAST SEASON" }), u("dd", { children: prev || "—" })]
					}),
					u("div", {
						"data-tier": entry?.previousSeasonHighestTier || void 0,
						children: [u("dt", { children: "LAST PEAK" }), u("dd", { children: prevPeak || "—" })]
					})
				]
			}),
			decay ? u(DecayMeter, { decay }) : u("p", {
				class: "ef-sq-tags",
				children: [view ? u("span", {
					"data-tone": "up",
					children: view.apex ? `LADDER #${int.format(view.position)}` : `LEAGUE #${int.format(view.position)}`
				}) : null, wins + losses ? u("span", { children: `${int.format(wins + losses)} GAMES` }) : null]
			})
		]
	});
}
function Goals({ view, entry }) {
	const cells = [];
	if (view.apex) for (const tier of ["GRANDMASTER", "CHALLENGER"]) {
		const band = view.bands.find((b) => b.tier === tier);
		if (!band || band.cutoff === null) continue;
		if (view.tier === tier) cells.push([
			`OVER ${tier === "CHALLENGER" ? "CHALL." : "GM"} CUTOFF`,
			`${signed(view.lp - band.cutoff)} LP`,
			tier
		]);
		else if (view.tier === "MASTER" || view.tier === "GRANDMASTER" && tier === "CHALLENGER") {
			const gap = lpToCutoff(view, tier);
			cells.push([
				`TO ${tier}`,
				gap ? `+${int.format(gap)} LP` : "IN RANGE",
				tier
			]);
		}
	}
	else {
		const v = entry ? ladder({
			tier: entry.tier ?? null,
			division: divisionNumber(entry.division),
			lp: entry.leaguePoints ?? 0
		}) : null;
		cells.push([
			"TO MASTER",
			v !== null ? `+${int.format(Math.max(0, APEX_BASE - v))} LP` : "—",
			"MASTER"
		]);
	}
	cells.push([
		"ABOVE · BELOW",
		`${int.format(view.position - 1)} · ${int.format(view.total - view.position)}`,
		void 0
	]);
	return u("dl", {
		class: "ef-rk-goals",
		"data-cols": String(cells.length),
		children: cells.map(([k, v, tier]) => u("div", {
			"data-tier": tier,
			children: [u("dt", { children: k }), u("dd", { children: v })]
		}, k))
	});
}
function Distribution({ view }) {
	const max = Math.max(1, ...view.bins);
	const span = view.bins.length * view.binLp;
	const at = (lp) => `${Math.min(100, Math.max(0, lp / span * 100)).toFixed(2)}%`;
	const cut = (tier) => view.bands.find((b) => b.tier === tier)?.cutoff ?? null;
	const gm = cut("GRANDMASTER");
	const ch = cut("CHALLENGER");
	const zone = (start) => !view.apex ? view.tier : ch !== null && start >= ch ? "CHALLENGER" : gm !== null && start >= gm ? "GRANDMASTER" : "MASTER";
	const mine = Math.min(view.bins.length - 1, Math.floor(view.lp / view.binLp));
	return u("figure", {
		class: "ef-rk-dist",
		"aria-label": `LP distribution of ${int.format(view.total)} players`,
		children: [u("div", {
			class: "ef-rk-bars",
			children: [
				view.bins.map((n, i) => u("i", {
					"data-tier": zone(i * view.binLp),
					"data-me": i === mine ? "true" : void 0,
					style: {
						"--h": `${n ? Math.max(4, Math.round(Math.sqrt(n / max) * 100)) : 0}%`,
						"--n": String(i)
					},
					title: `${int.format(i * view.binLp)}–${int.format((i + 1) * view.binLp - 1)} LP · ${int.format(n)}`
				}, i)),
				view.apex && gm !== null ? u("span", {
					class: "ef-rk-cut",
					"data-tier": "GRANDMASTER",
					style: { left: at(gm) },
					children: u("small", { children: "GM" })
				}) : null,
				view.apex && ch !== null ? u("span", {
					class: "ef-rk-cut",
					"data-tier": "CHALLENGER",
					style: { left: at(ch) },
					children: u("small", { children: "CHALL" })
				}) : null,
				u("span", {
					class: "ef-rk-you",
					"data-flip": (view.lp + view.binLp / 2) / span > .8 ? "true" : void 0,
					style: { left: at(view.lp + view.binLp / 2) },
					children: u("small", { children: "YOU" })
				})
			]
		}), u("figcaption", {
			class: "ef-rk-axis",
			children: [
				u("span", { children: "0 LP" }),
				u("span", { children: `${view.apex ? "LP DISTRIBUTION · MASTER+" : "LP DISTRIBUTION · LEAGUE"}` }),
				u("span", { children: `${int.format(span)} LP` })
			]
		})]
	});
}
function LadderPanel({ views, entries, server }) {
	const available = LADDER_QUEUES.filter((q) => views?.has(q));
	const [queue, setQueue] = d(LADDER_QUEUES[0]);
	const active = views?.has(queue) ? queue : available[0] ?? queue;
	const view = views?.get(active) ?? null;
	const where = server ? `${server} · ` : "";
	const head = (title, extra = "RIOT CLIENT") => u("h4", { children: [
		title,
		" ",
		u("small", { children: `${where}${extra}` })
	] });
	if (!views || !view) return u("section", {
		class: "ef-dos-panel ef-rk-ladder",
		"data-state": views ? "none" : "loading",
		"data-code": "RK-03 // LADDER",
		style: order(3),
		children: [
			head("SERVER LADDER"),
			views ? u(Empty, { label: "NO LADDER POSITION" }) : u(Scan, { label: "QUERYING LADDER" }),
			views ? u("p", {
				class: "ef-rk-note",
				children: "Ranked games in Solo/Duo or Flex place this profile in a league."
			}) : null
		]
	});
	const top = view.apex ? view.position / view.total * 100 : null;
	const mark = bandMark(view);
	const hours = hoursUntil(view.nextUpdate);
	const entry = entries[active];
	return u("section", {
		class: "ef-dos-panel ef-rk-ladder",
		"data-apex": String(view.apex),
		"data-tier": view.tier,
		"data-code": "RK-03 // LADDER",
		style: order(3),
		children: [
			head(view.apex ? "SERVER LADDER" : "LEAGUE STANDING"),
			available.length > 1 ? u("div", {
				class: "ef-rk-switch",
				role: "group",
				"aria-label": "Queue",
				children: available.map((q) => u("button", {
					type: "button",
					"aria-pressed": q === active,
					onClick: () => setQueue(q),
					children: SHORT[q]
				}, q))
			}) : null,
			u("div", {
				class: "ef-rk-pos",
				children: [
					u("b", { children: [u("i", { children: "#" }), int.format(view.position)] }),
					view.delta ? u("em", {
						"data-dir": view.delta > 0 ? "up" : "down",
						title: "Since the last ladder update",
						children: `${view.delta > 0 ? "↑" : "↓"}${int.format(Math.abs(view.delta))}`
					}) : null,
					u("span", { children: view.apex ? `OF ${int.format(view.total)} MASTER+ PLAYERS${server ? ` ON ${server}` : ""}` : `OF ${int.format(view.total)} IN YOUR ${tierLabel(view.tier, view.division).toUpperCase()} LEAGUE` }),
					u("small", { children: top !== null ? `TOP ${dec(top)}% OF THE APEX LADDER · ${SHORT[active]}` : `${SHORT[active]} · SERVER LADDER POSITION STARTS AT MASTER` })
				]
			}),
			view.apex ? u("ol", {
				class: "ef-rk-bands",
				children: view.bands.map((b) => u("li", {
					"data-tier": b.tier,
					"data-me": b.tier === view.tier ? "true" : void 0,
					children: [
						u("img", {
							src: crestUrl(b.tier),
							alt: ""
						}),
						u("span", { children: [u("b", { children: BAND_NAME[b.tier] }), u("small", { children: `${int.format(b.players)}${b.cutoff !== null ? ` · ${int.format(b.cutoff)} LP+` : ""}` })] }),
						b.tier === view.tier && mark !== null ? u("i", { style: { left: `${mark.toFixed(1)}%` } }) : null
					]
				}, b.tier))
			}) : null,
			u(Distribution, { view }),
			u(Goals, {
				view,
				entry
			}),
			u("ol", {
				class: "ef-rk-near",
				"aria-label": "Nearby on the ladder",
				children: view.neighbors.map((n) => {
					const wr = rate(n.wins, n.losses);
					return u("li", {
						"data-me": n.me ? "true" : void 0,
						children: [
							u("span", { children: `#${int.format(n.position)}` }),
							u("b", { children: n.me ? "YOU" : `${signed(n.lp - view.lp)} LP` }),
							u("small", { children: `${n.wins}W ${n.losses}L${wr !== null ? ` · ${wr}%` : ""}` }),
							u("em", { children: `${int.format(n.lp)} LP` })
						]
					}, n.position);
				})
			}),
			u("p", {
				class: "ef-rk-foot",
				children: [u("span", { children: hours ? `NEXT LADDER UPDATE IN ${hours}H` : view.apex ? "LADDER UPDATES DAILY" : "LEAGUE LP UPDATES AFTER EACH GAME" }), u("span", { children: "NAMES WITHHELD" })]
			})
		]
	});
}
function HistoryPanel({ seasons, stats, solo }) {
	const op = seasons && typeof seasons === "object" ? seasons : null;
	const soloTier = rankedTier(solo);
	const current = soloTier ? {
		label: "NOW",
		tier: soloTier,
		division: divisionNumber(solo?.division),
		lp: solo?.leaguePoints ?? 0
	} : null;
	const lastFromClient = !op && solo?.previousSeasonEndTier ? [{
		label: "LAST",
		tier: solo.previousSeasonEndTier,
		division: divisionNumber(solo.previousSeasonEndDivision),
		lp: null
	}] : [];
	const past = op ? op.past : lastFromClient;
	const rows = [...current ? [current] : [], ...past];
	const series = seasonSeries(rows.map((r) => ({
		...r,
		label: seasonName(r.label)
	})));
	const record = serviceRecord(op?.past ?? []);
	const highestEnd = tierLabel(stats?.highestPreviousSeasonEndTier, stats?.highestPreviousSeasonEndDivision);
	const peakNow = tierLabel(solo?.highestTier, solo?.highestDivision);
	const strip = T(null);
	F(() => {
		if (strip.current) strip.current.scrollLeft = strip.current.scrollWidth;
	}, [rows.length]);
	return u("section", {
		class: "ef-dos-panel ef-rk-history",
		"data-code": "RK-04 // ARCHIVE",
		style: order(4),
		children: [u("h4", { children: ["SEASON HISTORY ", u("small", { children: op ? `SOLO/DUO · ${op.past.length} PAST SEASONS · OP.GG${op.updated ? ` · ${ago(op.updated)}` : ""}` : `SOLO/DUO · RIOT CLIENT${seasons === "off" ? " · OP.GG OFF" : ""}` })] }), u("div", {
			class: "ef-rk-hist",
			children: [u("div", {
				class: "ef-rk-hist-main",
				children: [seasons === "loading" ? u(Scan, { label: "CONTACTING OP.GG" }) : series.length > 1 ? u(LadderChart, {
					points: series,
					kind: "seasons"
				}) : u(Empty, { label: seasons === "off" ? "OP.GG DATA OFF · CLIENT RECORD ONLY" : "NO PAST SEASONS ON RECORD" }), rows.length ? u("ol", {
					class: "ef-rk-strip",
					ref: strip,
					children: [...rows].reverse().map((r, i) => u("li", {
						"data-tier": r.tier ?? "",
						"data-now": r === current ? "true" : void 0,
						title: r === current && op?.season ? op.season : void 0,
						children: [
							u("img", {
								src: crestUrl(r.tier),
								alt: ""
							}),
							u("small", { children: seasonName(r.label) }),
							u("b", { children: short(r.tier, r.division) }),
							u("em", { children: r.lp !== null && (APEX$1.has(r.tier) || r === current) ? `${int.format(r.lp)} LP` : "\xA0" })
						]
					}, `${r.label}-${i}`))
				}) : null]
			}), u("dl", {
				class: "ef-rk-record",
				children: [
					u("div", { children: [u("dt", { children: "SEASONS RANKED" }), u("dd", { children: op ? record.seasons + (current ? 1 : 0) : "—" })] }),
					u("div", {
						"data-tier": record.best?.tier ?? stats?.highestPreviousSeasonEndTier ?? void 0,
						children: [u("dt", { children: "BEST FINISH" }), u("dd", { children: [record.best ? `${short(record.best.tier, record.best.division)}${record.best.lp !== null && APEX$1.has(record.best.tier) ? ` ${int.format(record.best.lp)}` : ""}` : highestEnd || "—", record.best ? u("small", { children: seasonName(record.best.label) }) : null] })]
					}),
					u("div", { children: [u("dt", { children: "APEX FINISHES" }), u("dd", { children: op ? record.apex : "—" })] }),
					u("div", {
						"data-tier": solo?.highestTier || void 0,
						children: [u("dt", { children: "PEAK THIS SEASON" }), u("dd", { children: peakNow || "—" })]
					})
				]
			})]
		})]
	});
}
function OthersPanel({ rows }) {
	return u("section", {
		class: "ef-dos-panel ef-rk-others",
		"data-code": "RK-05 // OTHER",
		style: order(5),
		children: [u("h4", { children: ["OTHER QUEUES ", u("small", { children: "THIS SEASON" })] }), u("ul", { children: rows.map(({ q, e, label }) => u("li", {
			class: "ef-rk-other",
			"data-tier": e.tier,
			children: [
				u("img", {
					src: crestUrl(e.tier),
					alt: ""
				}),
				u("span", { children: label }),
				u("b", { children: tierLabel(e.tier, e.division) }),
				u("small", { children: [`${e.leaguePoints ?? 0} LP · ${e.wins ?? 0}W ${e.losses ?? 0}L`, e.provisionalGamesRemaining ? ` · ${t("rkPlacements").replace("{n}", String(e.provisionalGamesRemaining))}` : ""] })
			]
		}, q)) })]
	});
}
function RankedFile({ puuid, stats, queues, own = false }) {
	const useOpgg = profilePrefs().opgg;
	const [views, setViews] = d(null);
	const [server, setServer] = d("");
	const [seasons, setSeasons] = d(useOpgg ? "loading" : "off");
	A(() => {
		let live = true;
		setViews(null);
		loadLadders(puuid).then((v) => live && setViews(v)).catch(() => live && setViews(new Map()));
		return () => void (live = false);
	}, [puuid]);
	A(() => {
		let live = true;
		serverName().then((s) => live && setServer(s));
		return () => void (live = false);
	}, []);
	A(() => {
		if (!useOpgg) {
			setSeasons("off");
			return;
		}
		let live = true;
		setSeasons("loading");
		opggSeasons(puuid).then((s) => live && setSeasons(s));
		return () => void (live = false);
	}, [puuid, useOpgg]);
	const map = stats?.queueMap ?? {};
	const others = otherQueues(stats, queues);
	return u("div", {
		class: "ef-rk",
		"data-state": views ? "ready" : "loading",
		children: [
			MAIN.map(([q, key], i) => u(QueuePlate, {
				q,
				index: i + 1,
				label: t(key),
				entry: map[q],
				end: stats?.seasons?.[q]?.currentSeasonEnd,
				view: views?.get(q) ?? null,
				own
			}, q)),
			u(LadderPanel, {
				views,
				entries: map,
				server
			}),
			u(HistoryPanel, {
				seasons,
				stats,
				solo: map.RANKED_SOLO_5x5
			}),
			others.length ? u(OthersPanel, { rows: others }) : null
		]
	});
}
var MAIN, SHORT, TIER_SHORT, BAND_NAME, APEX$1, rankedTier, rate, short, order, plural, shortDate, titled, decayHelp;
function init_Ranked() {
	return (init_Ranked = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_queues();
		init_data$1();
		init_Rank();
		init_format();
		init_opgg();
		init_Dossier();
		init_prefs();
		init_rankedData();
		init_SoloQ();
		init_soloqData();
		init_jsxRuntime();
		MAIN = [["RANKED_SOLO_5x5", "rankedSolo"], ["RANKED_FLEX_SR", "rankedFlex"]];
		SHORT = {
			RANKED_SOLO_5x5: "SOLO/DUO",
			RANKED_FLEX_SR: "FLEX"
		};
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
		BAND_NAME = {
			MASTER: "MASTER",
			GRANDMASTER: "GRANDMASTER",
			CHALLENGER: "CHALLENGER"
		};
		APEX$1 = new Set([
			"MASTER",
			"GRANDMASTER",
			"CHALLENGER"
		]);
		rankedTier = (e) => e?.tier && e.tier !== "NONE" ? e.tier : "";
		rate = (wins, losses) => wins + losses ? Math.round(wins / (wins + losses) * 100) : null;
		short = (tier, division) => tier ? `${TIER_SHORT[tier] ?? tier}${APEX$1.has(tier) || !division ? "" : division}` : "—";
		order = (i) => ({ "--i": String(i) });
		plural = (n, word) => `${n} ${word}${n === 1 ? "" : "S"}`;
		shortDate = (ms) => new Date(ms).toLocaleDateString("en", {
			month: "short",
			day: "numeric"
		}).toUpperCase();
		titled = (s) => s.split(" ").map((w) => /^[IV]+$/.test(w) ? w : `${w.charAt(0)}${w.slice(1).toLowerCase()}`).join(" ");
		decayHelp = (d) => `Inactivity bank: ${d.days} of ${d.max} days. Each ranked game in this queue adds ${plural(d.perGame, "day").toLowerCase()} (max ${d.max}). When it runs out you lose ${d.lpPerDay} LP per day; at 0 LP you drop to ${titled(d.dropTo)}. Riot checks decay once more on the last day of the season.`;
	})))();
}

function operations(games, puuid) {
	return (games ?? []).map((g) => {
		const id = g.participantIdentities?.find((p) => p.player?.puuid === puuid)?.participantId;
		const me = g.participants?.find((p) => p.participantId === id);
		if (!me) return null;
		const s = me.stats;
		return {
			id: g.gameId,
			champ: me.championId,
			win: s?.win === true,
			remake: (g.gameDuration ?? 0) < 300,
			k: stat$1(s, "kills"),
			d: stat$1(s, "deaths"),
			a: stat$1(s, "assists"),
			cs: stat$1(s, "totalMinionsKilled") + stat$1(s, "neutralMinionsKilled"),
			seconds: g.gameDuration ?? 0,
			queueId: g.queueId,
			at: g.gameCreation ?? 0
		};
	}).filter((o) => !!o).sort((x, y) => y.at - x.at);
}
function startOfDay(now = Date.now()) {
	const d = new Date(now);
	d.setHours(0, 0, 0, 0);
	return d.getTime();
}
function todayOf(ops, now = Date.now()) {
	const from = startOfDay(now);
	const list = counted(ops).filter((o) => o.at >= from);
	const wins = list.filter((o) => o.win).length;
	return {
		games: list.length,
		wins,
		losses: list.length - wins,
		seconds: list.reduce((t, o) => t + o.seconds, 0),
		form: list.map((o) => o.win).reverse()
	};
}
function streakOf(ops) {
	const list = counted(ops);
	if (!list.length) return null;
	const win = list[0].win;
	let count = 0;
	while (count < list.length && list[count].win === win) count++;
	return {
		win,
		count
	};
}
function recentChamps(ops, limit = 3) {
	const by = new Map();
	for (const o of counted(ops)) {
		const c = by.get(o.champ) ?? {
			id: o.champ,
			games: 0,
			wins: 0,
			k: 0,
			d: 0,
			a: 0
		};
		c.games++;
		c.wins += o.win ? 1 : 0;
		c.k += o.k;
		c.d += o.d;
		c.a += o.a;
		by.set(o.champ, c);
	}
	return [...by.values()].sort((x, y) => y.games - x.games || y.wins - x.wins).slice(0, limit).map((c) => ({
		id: c.id,
		games: c.games,
		wins: c.wins,
		rate: Math.round(c.wins / c.games * 100),
		kda: kdaOf(c)
	}));
}
function ladderValue(e) {
	const tier = TIERS.indexOf(e?.tier ?? "");
	if (tier < 0) return null;
	const lp = e?.leaguePoints ?? 0;
	if (tier >= APEX_FROM) return APEX_FROM * 400 + lp;
	return tier * 400 + Math.max(0, DIVISIONS.indexOf(e?.division ?? "IV")) * 100 + lp;
}
function noteLp(log, stats, now = Date.now()) {
	const next = [...log.filter((m) => isMark(m) && now - m.t < 14 * 864e5)];
	for (const q of DECK_QUEUES) {
		const v = ladderValue(stats?.queueMap?.[q]);
		if (v === null) continue;
		const last = [...next].reverse().find((m) => m.q === q);
		if (!last || last.v !== v) next.push({
			t: now,
			q,
			v
		});
	}
	return next;
}
function lpToday(log, q, now = Date.now()) {
	const marks = log.filter((m) => m.q === q);
	if (!marks.length) return null;
	const from = startOfDay(now);
	const before = marks.filter((m) => m.t < from);
	const base = before.length ? before[before.length - 1] : marks.find((m) => m.t >= from);
	if (!base) return null;
	return marks[marks.length - 1].v - base.v;
}
function readLpLog() {
	const raw = readSetting(LP_LOG_KEY, []);
	return Array.isArray(raw) ? raw.filter(isMark) : [];
}
function recordLp(stats, now = Date.now()) {
	const before = readLpLog();
	const after = noteLp(before, stats, now);
	if (after.length !== before.length || after.some((m, i) => m !== before[i])) writeSetting(LP_LOG_KEY, after);
	return after;
}
function ordersOf(list, now = Date.now()) {
	const out = [];
	for (const m of Array.isArray(list) ? list : []) {
		if (m.status !== "PENDING" || (m.startTime ?? 0) > now || (m.endTime ?? 0) <= now) continue;
		const slot = (m.display?.locations ?? []).map((l) => SLOT.exec(l)).find(Boolean);
		const objectives = m.objectives ?? [];
		const o = objectives[0];
		if (!slot || objectives.length !== 1 || !o?.description || HIDDEN.test(o.description)) continue;
		const total = Math.max(1, o.progress?.totalCount ?? 1);
		const current = Math.min(total, o.progress?.currentProgress ?? 0);
		if (current >= total) continue;
		out.push({
			id: m.id ?? `${slot[0]}:${o.description}`,
			kind: slot[2],
			mode: slot[1] ?? "",
			text: o.description,
			current,
			total,
			ends: m.endTime,
			seq: m.sequence ?? 0
		});
	}
	return out.sort((x, y) => (x.kind === y.kind ? 0 : x.kind === "DAILY" ? -1 : 1) || x.ends - y.ends || x.seq - y.seq).slice(0, 3).map(({ seq: _seq, ...o }) => o);
}
function endsIn(ms, now = Date.now()) {
	const min = Math.max(0, Math.round((ms - now) / 6e4));
	if (min < 60) return `${min}M`;
	if (min < 2880) return `${Math.round(min / 60)}H`;
	return `${Math.round(min / 1440)}D`;
}
function playTime(seconds) {
	const min = Math.round(seconds / 60);
	return min < 60 ? `${min}M` : `${Math.floor(min / 60)}H ${String(min % 60).padStart(2, "0")}M`;
}
var REMAKE_S, LP_LOG_KEY, LP_LOG_DAYS, MAX_ORDERS, stat$1, kdaOf, counted, TIERS, DIVISIONS, APEX_FROM, DECK_QUEUES, isMark, SLOT, HIDDEN;
function init_deckData() {
	return (init_deckData = __esmMin((() => {
		REMAKE_S = 300;
		LP_LOG_KEY = "endfield-reimagined.lp-log";
		LP_LOG_DAYS = 14;
		MAX_ORDERS = 3;
		stat$1 = (stats, key) => Number(stats?.[key] ?? 0);
		kdaOf = (o) => (o.k + o.a) / Math.max(1, o.d);
		counted = (ops) => ops.filter((o) => !o.remake);
		TIERS = [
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
		DIVISIONS = [
			"IV",
			"III",
			"II",
			"I"
		];
		APEX_FROM = TIERS.indexOf("MASTER");
		DECK_QUEUES = ["RANKED_SOLO_5x5", "RANKED_FLEX_SR"];
		isMark = (m) => !!m && typeof m.t === "number" && typeof m.q === "string" && typeof m.v === "number";
		SLOT = /^LOL_(?:([A-Z]+)_)?(DAILY|WEEKLY)$/;
		HIDDEN = /^\(?DNT\b/;
	})))();
}

function Deck({ lcu, onProfile, onEvents, now = Date.now }) {
	const me = lcu.currentSummoner.value.data;
	const puuid = me?.puuid;
	const [stats, setStats] = d(void 0);
	const [games, setGames] = d(void 0);
	const [missions, setMissions] = d(void 0);
	const [names, setNames] = d(new Map());
	const [log, setLog] = d(readLpLog);
	A(() => {
		let live = true;
		getJson("/lol-ranked/v1/current-ranked-stats").then((s) => {
			if (!live) return;
			setStats(s);
			setLog(recordLp(s, now()));
		});
		getJson("/lol-missions/v1/missions").then((m) => live && setMissions(m));
		championNames().then((n) => live && setNames(n));
		return () => void (live = false);
	}, []);
	A(() => {
		if (!puuid) return;
		let live = true;
		getJson(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=0&endIndex=${20}`).then((r) => live && setGames(r?.games?.games ?? null));
		return () => void (live = false);
	}, [puuid]);
	const at = now();
	const ops = puuid && games ? operations(games, puuid) : null;
	const nameOf = (id) => names.get(id) ?? "";
	const queueOf = (id) => lcu.queues.value.data?.find((q) => q.id === id);
	return u("div", {
		class: "ef-deck",
		children: [u("div", {
			class: "ef-deck-left",
			children: [
				u("header", {
					class: "ef-deck-id",
					children: [
						u("p", {
							class: "ef-deck-kicker",
							children: `COMMAND DECK  //  ${deckDate(at)}`
						}),
						u("h1", { children: [me?.gameName || me?.displayName || "", me?.tagLine ? u("small", { children: ["#", me.tagLine] }) : null] }),
						me ? u(Level, {
							level: me.summonerLevel,
							since: me.xpSinceLastLevel,
							until: me.xpUntilNextLevel
						}) : null
					]
				}),
				u(RankCard, {
					stats,
					log,
					now: at,
					onProfile
				}),
				u(TodayCard, {
					ops,
					log,
					stats,
					now: at
				})
			]
		}), u("div", {
			class: "ef-deck-right",
			children: [
				u(LastCard, {
					ops,
					nameOf,
					queueOf,
					now: at,
					onProfile
				}),
				u(RecentCard, {
					ops,
					nameOf
				}),
				u(OrdersCard, {
					orders: missions === void 0 ? void 0 : ordersOf(missions, at),
					now: at,
					onEvents
				})
			]
		})]
	});
}
function Level({ level, since, until }) {
	const total = (since ?? 0) + (until ?? 0);
	const share = total > 0 ? Math.min(1, (since ?? 0) / total) : 0;
	return u("div", {
		class: "ef-deck-level",
		children: [
			u("b", { children: ["LV ", level ?? "—"] }),
			u("span", {
				class: "ef-deck-bar",
				"aria-hidden": "true",
				children: u("i", { style: { width: `${Math.round(share * 100)}%` } })
			}),
			total > 0 ? u("small", { children: `${int.format(since ?? 0)} / ${int.format(total)} XP` }) : null
		]
	});
}
function Head({ children, action }) {
	return u("p", {
		class: "ef-deck-head",
		children: [u("span", { children }), action?.run ? u("button", {
			type: "button",
			class: "ef-deck-link",
			onClick: action.run,
			children: action.label
		}) : null]
	});
}
function RankCard({ stats, log, now, onProfile }) {
	const queues = DECK_QUEUES.filter((q) => ranked$1(stats?.queueMap?.[q]));
	const main = queues[0] ?? null;
	const entry = main ? stats?.queueMap?.[main] : void 0;
	const other = queues[1] ?? null;
	const alerts = decayAlerts(stats ?? null);
	const tier = entry?.tier ?? "";
	const lp = entry?.leaguePoints ?? 0;
	const wins = entry?.wins ?? 0;
	const losses = entry?.losses ?? 0;
	const delta = main ? lpToday(log, main, now) : null;
	return u("section", {
		class: "ef-deck-card ef-deck-rank",
		"data-tier": tier.toLowerCase() || void 0,
		children: [u(Head, {
			action: {
				label: "PROFILE ›",
				run: onProfile
			},
			children: main ? `RANKED  //  ${QUEUE_NAME$1[main]}` : "RANKED"
		}), stats === void 0 ? u(Scan, { label: "SCANNING" }) : !entry ? u("p", {
			class: "ef-deck-empty",
			children: "UNRANKED · PLAY RANKED TO BE PLACED"
		}) : u(x, { children: [
			u("div", {
				class: "ef-deck-rank-main",
				children: [u("span", {
					class: "ef-deck-crest",
					style: { backgroundImage: `url("${crestUrl(tier)}")` }
				}), u("div", {
					class: "ef-deck-rank-text",
					children: [
						u("b", { children: tierLabel(entry.tier, entry.division) }),
						u("span", { children: [u("strong", { children: [int.format(lp), " LP"] }), delta !== null && delta !== 0 ? u("em", {
							"data-sign": delta > 0 ? "up" : "down",
							children: `${signed(delta)} TODAY`
						}) : null] }),
						APEX.has(tier) ? null : u("span", {
							class: "ef-deck-bar ef-deck-lp",
							"aria-label": `${lp} of 100 LP`,
							children: u("i", { style: { width: `${Math.min(100, Math.max(0, lp))}%` } })
						}),
						u("small", { children: `${wins}W ${losses}L${wins + losses ? ` · ${Math.round(wins / (wins + losses) * 100)}%` : ""}` })
					]
				})]
			}),
			other ? u("p", {
				class: "ef-deck-other",
				children: [u("span", { children: QUEUE_NAME$1[other] }), `${tierLabel(stats?.queueMap?.[other]?.tier, stats?.queueMap?.[other]?.division)} · ${int.format(stats?.queueMap?.[other]?.leaguePoints ?? 0)} LP`]
			}) : null,
			alerts.map(({ q, d }) => u("p", {
				class: "ef-deck-decay",
				"data-level": d.level,
				children: [u("i", {
					"aria-hidden": "true",
					children: "!"
				}), `${QUEUE_NAME$1[q]} · ${decayLine(d).head} · ${decayLine(d).note}`]
			}, q))
		] })]
	});
}
function Pips({ form, label }) {
	return u("span", {
		class: "ef-deck-pips",
		role: "img",
		"aria-label": label,
		children: form.map((w, i) => u("i", { "data-win": w ? "true" : "false" }, i))
	});
}
function TodayCard({ ops, log, stats, now }) {
	const today = ops ? todayOf(ops, now) : null;
	const streak = ops ? streakOf(ops) : null;
	const main = DECK_QUEUES.find((q) => ranked$1(stats?.queueMap?.[q])) ?? null;
	const lp = main ? lpToday(log, main, now) : null;
	const tilt = streak && !streak.win && streak.count >= 3;
	return u("section", {
		class: "ef-deck-card ef-deck-today",
		children: [u(Head, { children: "TODAY  //  SESSION" }), !today ? u(Scan, { label: "SCANNING" }) : u(x, { children: [
			u("dl", {
				class: "ef-deck-stats",
				children: [
					u("div", { children: [u("dt", { children: "GAMES" }), u("dd", { children: today.games })] }),
					u("div", { children: [u("dt", { children: "RECORD" }), u("dd", { children: `${today.wins}W ${today.losses}L` })] }),
					u("div", { children: [u("dt", { children: main ? `LP · ${QUEUE_NAME$1[main]}` : "LP" }), u("dd", {
						"data-sign": lp ? lp > 0 ? "up" : "down" : void 0,
						children: lp === null ? "—" : signed(lp)
					})] }),
					u("div", { children: [u("dt", { children: "TIME" }), u("dd", { children: today.games ? playTime(today.seconds) : "—" })] })
				]
			}),
			today.games ? u(Pips, {
				form: today.form,
				label: `Today: ${today.wins} wins, ${today.losses} losses`
			}) : u("p", {
				class: "ef-deck-empty",
				children: "NO OPERATIONS YET TODAY"
			}),
			streak && streak.count >= 2 ? u("p", {
				class: "ef-deck-streak",
				"data-win": streak.win ? "true" : "false",
				children: `${streak.count} ${streak.win ? "WINS" : "LOSSES"} IN A ROW${tilt ? "  //  TAKE A BREAK" : ""}`
			}) : null
		] })]
	});
}
function LastCard({ ops, nameOf, queueOf, now, onProfile }) {
	const last = ops?.[0];
	const [splash, setSplash] = d(null);
	A(() => {
		setSplash(null);
		if (!last) return;
		let live = true;
		championJson(last.champ).then((c) => {
			const skin = c?.skins?.find((s) => s.isBase) ?? c?.skins?.[0];
			if (live) setSplash(skin?.uncenteredSplashPath || skin?.splashPath || null);
		});
		return () => void (live = false);
	}, [last?.champ]);
	if (!last) return u("section", {
		class: "ef-deck-card ef-deck-last",
		children: [u(Head, { children: "LAST OPERATION" }), ops ? u("p", {
			class: "ef-deck-empty",
			children: "NO OPERATIONS ON RECORD"
		}) : u(Scan, { label: "SCANNING" })]
	});
	const queue = queueOf(last.queueId);
	const result = last.remake ? "REMAKE" : last.win ? "VICTORY" : "DEFEAT";
	return u("button", {
		type: "button",
		class: "ef-deck-card ef-deck-last",
		"data-result": result.toLowerCase(),
		onClick: onProfile,
		"aria-label": `Last game: ${result}, ${nameOf(last.champ)}. Open profile`,
		children: [
			u("span", {
				class: "ef-deck-splash",
				style: splash ? { backgroundImage: `url("${splash}")` } : void 0
			}),
			u(Head, { children: `LAST OPERATION  //  ${ago(last.at + last.seconds * 1e3, now)}` }),
			u("b", {
				class: "ef-deck-result",
				children: result
			}),
			u("span", {
				class: "ef-deck-champ",
				children: [nameOf(last.champ), queue ? u("small", { children: queueLabel(queue) }) : null]
			}),
			u("span", {
				class: "ef-deck-line",
				children: [
					u("span", { children: [u("small", { children: "K/D/A" }), `${last.k}/${last.d}/${last.a}`] }),
					u("span", { children: [u("small", { children: "KDA" }), dec(kdaOf(last), 2)] }),
					u("span", { children: [u("small", { children: "CS" }), `${last.cs} · ${dec(last.cs / Math.max(1, last.seconds / 60))}/M`] }),
					u("span", { children: [u("small", { children: "TIME" }), clock(last.seconds)] })
				]
			})
		]
	});
}
function RecentCard({ ops, nameOf }) {
	const list = ops ? counted(ops) : null;
	const wins = list?.filter((o) => o.win).length ?? 0;
	const champs = ops ? recentChamps(ops) : [];
	const kda = list?.length ? kdaOf(list.reduce((t, o) => ({
		k: t.k + o.k,
		d: t.d + o.d,
		a: t.a + o.a
	}), {
		k: 0,
		d: 0,
		a: 0
	})) : null;
	return u("section", {
		class: "ef-deck-card ef-deck-recent",
		children: [u(Head, { children: list ? `RECENT  //  LAST ${list.length}` : "RECENT" }), !list ? u(Scan, { label: "SCANNING" }) : !list.length ? u("p", {
			class: "ef-deck-empty",
			children: "NO OPERATIONS ON RECORD"
		}) : u(x, { children: [u("div", {
			class: "ef-deck-form",
			children: [u(Pips, {
				form: list.map((o) => o.win).reverse(),
				label: `Last ${list.length}: ${wins} wins, ${list.length - wins} losses`
			}), u("span", { children: `${wins}W ${list.length - wins}L · ${Math.round(wins / list.length * 100)}% · KDA ${dec(kda, 2)}` })]
		}), u("ul", {
			class: "ef-deck-champs",
			children: champs.map((c) => u("li", { children: [
				u("img", {
					src: champIcon(c.id),
					alt: ""
				}),
				u("b", { children: nameOf(c.id) }),
				u("span", { children: `${c.games} ${c.games === 1 ? "GAME" : "GAMES"} · ${c.rate}% · KDA ${dec(c.kda, 1)}` })
			] }, c.id))
		})] })]
	});
}
function OrdersCard({ orders, now, onEvents }) {
	return u("section", {
		class: "ef-deck-card ef-deck-orders",
		children: [u(Head, {
			action: {
				label: "EVENTS ›",
				run: onEvents
			},
			children: "ORDERS  //  DAILY · WEEKLY"
		}), orders === void 0 ? u(Scan, { label: "SCANNING" }) : !orders.length ? u("p", {
			class: "ef-deck-empty",
			children: "NO OPEN ORDERS"
		}) : u("ul", {
			class: "ef-deck-order-list",
			children: orders.map((o) => u("li", {
				"data-kind": o.kind.toLowerCase(),
				children: [
					u("span", {
						class: "ef-deck-tag",
						children: o.mode ? `${o.kind} · ${o.mode}` : o.kind
					}),
					u("b", { children: o.text }),
					u("span", {
						class: "ef-deck-bar",
						"aria-label": `${o.current} of ${o.total}`,
						children: u("i", { style: { width: `${Math.round(o.current / o.total * 100)}%` } })
					}),
					u("small", { children: `${int.format(o.current)}/${int.format(o.total)} · ENDS IN ${endsIn(o.ends, now)}` })
				]
			}, o.id))
		})]
	});
}
var QUEUE_NAME$1, APEX, DAYS$1, MONTHS$3, deckDate, namesPromise, championNames, ranked$1;
function init_Deck() {
	return (init_Deck = __esmMin((() => {
		init_hooks();
		init_queues();
		init_data$1();
		init_Rank();
		init_SkinPreview();
		init_format();
		init_Dossier();
		init_Ranked();
		init_deckData();
		init_jsxRuntime();
		QUEUE_NAME$1 = {
			RANKED_SOLO_5x5: "SOLO/DUO",
			RANKED_FLEX_SR: "FLEX"
		};
		APEX = new Set([
			"MASTER",
			"GRANDMASTER",
			"CHALLENGER"
		]);
		DAYS$1 = [
			"SUN",
			"MON",
			"TUE",
			"WED",
			"THU",
			"FRI",
			"SAT"
		];
		MONTHS$3 = [
			"JAN",
			"FEB",
			"MAR",
			"APR",
			"MAY",
			"JUN",
			"JUL",
			"AUG",
			"SEP",
			"OCT",
			"NOV",
			"DEC"
		];
		deckDate = (now) => {
			const d = new Date(now);
			return `${DAYS$1[d.getDay()]} ${two(d.getDate())} ${MONTHS$3[d.getMonth()]}`;
		};
		namesPromise = null;
		championNames = () => namesPromise ??= getJson("/lol-game-data/assets/v1/champion-summary.json").then((list) => new Map((Array.isArray(list) ? list : []).map((c) => [c.id, c.name])));
		ranked$1 = (e) => !!e?.tier && e.tier !== "NONE";
	})))();
}

function musicState({ visible, phase, framed, volume }) {
	if (!visible || volume <= 0 || IN_GAME.has(phase)) return "release";
	if (framed || QUIET.has(phase)) return "pause";
	return "play";
}
function musicLevel({ focused, volume }) {
	return focused ? volume : volume * BACKGROUND_SHARE;
}
var BACKGROUND_MUSIC, LOOP_START_S, LOOP_END_S, DECODE_RATE, FADE_IN_S, FADE_OUT_S, DEFAULT_TRACK, IN_GAME, QUIET, BACKGROUND_SHARE, LoopMusic;
function init_backgroundMusic() {
	return (init_backgroundMusic = __esmMin((() => {
		init_assets();
		BACKGROUND_MUSIC = "audio/background-loop.ogg";
		LOOP_START_S = 1475664 / 48e3;
		LOOP_END_S = 9826960 / 48e3;
		DECODE_RATE = 32e3;
		FADE_IN_S = 2.5;
		FADE_OUT_S = .9;
		DEFAULT_TRACK = {
			id: "planters-trace",
			file: BACKGROUND_MUSIC,
			loop: [LOOP_START_S, LOOP_END_S]
		};
		IN_GAME = new Set([
			"GameStart",
			"InProgress",
			"Reconnect"
		]);
		QUIET = new Set(["ReadyCheck", "ChampSelect"]);
		BACKGROUND_SHARE = .2;
		LoopMusic = class {
			make;
			fetchData;
			track;
			resolve;
			ctx = null;
			gain = null;
			source = null;
			loading = null;
			state = "release";
			volume = 0;
			generation = 0;
			suspendTimer = null;
			repeat = true;
			startedAt = 0;
			onEnded = null;
			constructor(make = () => typeof AudioContext === "undefined" ? null : new AudioContext({ sampleRate: DECODE_RATE }), fetchData = (url) => fetch(url).then((r) => r.arrayBuffer()), track = DEFAULT_TRACK, resolve = asset) {
				this.make = make;
				this.fetchData = fetchData;
				this.track = track;
				this.resolve = resolve;
			}
			get trackId() {
				return this.track.id;
			}
			position() {
				const source = this.source;
				const ctx = this.ctx;
				const duration = source?.buffer?.duration;
				if (!source || !ctx || !duration) return null;
				let at = Math.max(0, ctx.currentTime - this.startedAt);
				if (source.loop && at > source.loopEnd && source.loopEnd > source.loopStart) at = source.loopStart + (at - source.loopStart) % (source.loopEnd - source.loopStart);
				return {
					at: Math.min(at, duration),
					duration
				};
			}
			setTrack(track, repeat = true) {
				const same = track.id === this.track.id;
				this.track = track;
				this.repeat = repeat;
				if (same) {
					if (this.source) this.loopOn(this.source);
					return;
				}
				this.generation++;
				this.loading = null;
				const old = this.source;
				const ctx = this.ctx;
				this.source = null;
				if (old && ctx) {
					this.ramp(0, FADE_OUT_S);
					try {
						old.stop(ctx.currentTime + FADE_OUT_S);
					} catch {
						old.disconnect?.();
					}
				} else if (ctx && this.gain) this.ramp(0, .05);
				if (this.state !== "release") this.apply(old && ctx ? ctx.currentTime + FADE_OUT_S : 0);
			}
			loopOn(source) {
				const loop = this.repeat;
				source.loop = loop;
				const duration = source.buffer?.duration ?? 0;
				const [start, end] = loop && this.track.loop ? this.track.loop : [0, duration];
				source.loopStart = start;
				source.loopEnd = Math.min(end, duration || end);
			}
			get current() {
				return this.state;
			}
			get loaded() {
				return !!this.source;
			}
			set(state, volume) {
				this.volume = volume;
				this.state = state;
				if (state === "release") this.release();
				else this.apply();
			}
			ramp(to, seconds) {
				if (!this.ctx || !this.gain) return;
				const now = this.ctx.currentTime;
				const g = this.gain.gain;
				g.cancelScheduledValues(now);
				g.setValueAtTime(g.value, now);
				g.linearRampToValueAtTime(to, now + seconds);
			}
			async apply(when = 0) {
				if (this.suspendTimer) {
					clearTimeout(this.suspendTimer);
					this.suspendTimer = null;
				}
				if (!this.ctx) {
					const ctx = this.make();
					if (!ctx) return;
					this.ctx = ctx;
					this.gain = ctx.createGain();
					this.gain.gain.value = 0;
					this.gain.connect(ctx.destination);
				}
				if (!this.source) {
					const generation = this.generation;
					const ctx = this.ctx;
					const track = this.track;
					this.loading ??= this.fetchData(this.resolve(track.file)).then((data) => ctx.decodeAudioData(data)).then((buffer) => {
						if (generation !== this.generation || this.ctx !== ctx || !this.gain) return;
						const source = ctx.createBufferSource();
						source.buffer = buffer;
						this.loopOn(source);
						source.connect(this.gain);
						source.onended = () => {
							if (this.source !== source) return;
							this.source = null;
							this.onEnded?.();
						};
						if (when > ctx.currentTime) source.start(when);
						else source.start();
						this.startedAt = Math.max(when, ctx.currentTime);
						this.source = source;
					}).catch(() => {}).finally(() => {
						this.loading = null;
					});
					await this.loading;
					if (generation !== this.generation || !this.source) return;
				}
				const ctx = this.ctx;
				if (!ctx) return;
				if (this.state === "play") {
					if (ctx.state === "suspended") await ctx.resume().catch(() => {});
					if (when > ctx.currentTime && this.gain) {
						const g = this.gain.gain;
						g.cancelScheduledValues(when);
						g.setValueAtTime(0, when);
						g.linearRampToValueAtTime(this.volume, when + FADE_IN_S);
					} else {
						const lower = !!this.gain && this.gain.gain.value > this.volume;
						this.ramp(this.volume, lower ? FADE_OUT_S : FADE_IN_S);
					}
				} else if (this.state === "pause") {
					this.ramp(0, FADE_OUT_S);
					this.suspendTimer = setTimeout(() => {
						this.suspendTimer = null;
						if (this.state === "pause" && this.ctx === ctx) ctx.suspend().catch(() => {});
					}, 960);
				}
			}
			release() {
				this.generation++;
				if (this.suspendTimer) {
					clearTimeout(this.suspendTimer);
					this.suspendTimer = null;
				}
				const ctx = this.ctx;
				const source = this.source;
				if (!ctx) return;
				this.ramp(0, FADE_OUT_S);
				this.ctx = null;
				this.gain = null;
				this.source = null;
				setTimeout(() => {
					try {
						source?.stop();
					} catch {
						ctx.close().catch(() => {});
						return;
					}
					ctx.close().catch(() => {});
				}, 960);
			}
		};
	})))();
}

function onAir() {
	const all = playlist();
	const on = all.filter((t) => isOn(t.id));
	return on.length ? on : all;
}
function playTrack(id) {
	const track = trackById(id);
	radioNow.value = track.id;
	const off = prefs.value.radioOff;
	setPrefs(off.includes(track.id) ? {
		radioTrack: track.id,
		radioOff: off.filter((x) => x !== track.id)
	} : { radioTrack: track.id });
}
function setTrackOn(id, on) {
	const off = prefs.value.radioOff.filter((x) => x !== id);
	if (on) return setPrefs({ radioOff: off });
	if (!playlist().some((t) => t.id !== id && !off.includes(t.id))) return;
	setPrefs({ radioOff: [...off, id] });
	if (currentTrack().id === id) playTrack(nextTrackId("playlist", id));
}
function nextTrackId(mode, current, step = 1, random = Math.random) {
	const all = playlist();
	const on = onAir();
	if (mode === "shuffle") {
		const others = on.filter((t) => t.id !== current);
		if (others.length) return others[Math.floor(random() * others.length)].id;
	}
	let i = Math.max(0, all.findIndex((t) => t.id === current));
	for (let n = 0; n < all.length; n++) {
		i = (i + step + all.length) % all.length;
		if (on.includes(all[i])) break;
	}
	return all[i].id;
}
function skip(step) {
	const mode = prefs.value.radioMode;
	playTrack(nextTrackId(mode === "repeat" ? "playlist" : mode, currentTrack().id, step));
}
var RADIO_ARTIST, USER_ALBUM, radio, TRACKS, RADIO_MODES, userTracks, playlist, trackById, radioNow, radioClock, currentTrack, isOn, minutes;
function init_radio() {
	return (init_radio = __esmMin((() => {
		init_signals_module();
		init_prefs$1();
		init_backgroundMusic();
		RADIO_ARTIST = "Metal Scar Radio";
		USER_ALBUM = "My music";
		radio = (id, title, album, artists, seconds) => ({
			id,
			title,
			album,
			artists,
			seconds,
			file: `audio/radio/${id}.webm`,
			loop: null
		});
		TRACKS = [
			{
				...DEFAULT_TRACK,
				title: "The Planter's Trace",
				album: "Zeroth Directive OST Vol. 1",
				artists: "Metal Scar Radio, Hybrid",
				seconds: 205
			},
			radio("heart-crumbles", "The Heart Crumbles", "Homecoming OST", "Metal Scar Radio, Ceru_, Christian Wright", 235),
			radio("growth-gaze-crawl", "Growth/Gaze & Crawl", "Meeting You in the World o'Shrooms OST", "Metal Scar Radio, Hybrid", 226),
			radio("day-for-ourselves", "A Day for Ourselves", "Zeroth Directive OST Vol. 2", "Metal Scar Radio, MeLo_綠蘿組", 217),
			radio("verdant-tubes", "Charged by Verdant Tubes", "Zeroth Directive OST Vol. 2", "Metal Scar Radio, Kirara Magic", 191),
			radio("acid-fog", "Fort in the Acid Fog", "Zeroth Directive OST Vol. 1", "Metal Scar Radio, Hybrid", 216),
			radio("joyous-now", "Joyous Now", "Zeroth Directive OST Vol. 1", "Metal Scar Radio, Hybrid", 169),
			radio("initial-process", "Initial Process", "Zeroth Directive OST Vol. 1", "Metal Scar Radio, Gareth Coker", 154),
			radio("like-starlight", "Dispersing Like Starlight", "Meeting You in the World o'Shrooms OST", "Metal Scar Radio, Gareth Coker", 239)
		];
		RADIO_MODES = [
			["repeat", "REPEAT ONE"],
			["playlist", "PLAYLIST"],
			["shuffle", "SHUFFLE"]
		];
		userTracks = y([]);
		playlist = () => [...TRACKS, ...userTracks.value];
		trackById = (id) => playlist().find((t) => t.id === id) ?? TRACKS[0];
		radioNow = y(null);
		radioClock = { read: () => null };
		currentTrack = () => trackById(radioNow.value ?? prefs.value.radioTrack);
		isOn = (id) => !prefs.value.radioOff.includes(id);
		minutes = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
	})))();
}

function cleanTrack(v) {
	if (typeof v !== "object" || v === null) return null;
	const o = v;
	if (typeof o.id !== "string" || !TRACK_ID.test(o.id)) return null;
	if (typeof o.title !== "string" || !o.title.trim()) return null;
	return {
		id: o.id,
		title: o.title.trim().slice(0, TEXT_MAX),
		artists: typeof o.artists === "string" ? o.artists.trim().slice(0, TEXT_MAX) : "",
		seconds: Math.round(amount(o.seconds)),
		added: amount(o.added)
	};
}
function memoryVault() {
	const tracks = new Map();
	const audio = new Map();
	return {
		durable: false,
		list: async () => [...tracks.values()],
		get: async (id) => audio.get(id) ?? null,
		put: async (meta, data) => {
			tracks.set(meta.id, meta);
			audio.set(meta.id, data);
		},
		remove: async (id) => {
			tracks.delete(id);
			audio.delete(id);
		}
	};
}
function frameVault(url = asset(VAULT_PAGE), wait = VAULT_WAIT_MS, doc = document) {
	return new Promise((resolve) => {
		const view = doc.defaultView;
		let origin = "";
		try {
			origin = new URL(url, doc.baseURI).origin;
		} catch {}
		if (!view || !origin || origin === "null") return resolve(null);
		const frame = doc.createElement("iframe");
		frame.hidden = true;
		frame.tabIndex = -1;
		frame.style.display = "none";
		frame.setAttribute("aria-hidden", "true");
		frame.dataset.efVault = "";
		frame.src = url;
		const calls = new Map();
		let seq = 0;
		let live = Promise.resolve(false);
		let answer = null;
		const drop = (why) => {
			for (const c of calls.values()) {
				clearTimeout(c.timer);
				c.reject(new Error(why));
			}
			calls.clear();
		};
		const mount = () => {
			for (const stray of doc.querySelectorAll("iframe[data-ef-vault]")) if (stray !== frame) stray.remove();
			if (frame.isConnected && frame.contentWindow) return live;
			drop(RELOADED);
			live = new Promise((ok) => {
				const done = (v) => {
					clearTimeout(timer);
					if (answer === done) answer = null;
					ok(v);
				};
				const timer = setTimeout(() => done(false), wait);
				answer = done;
			});
			doc.documentElement.append(frame);
			return live;
		};
		const send = (op, args) => new Promise((ok, fail) => {
			const target = frame.contentWindow;
			if (!target) return fail(new Error(CLOSED));
			const id = ++seq;
			const timer = setTimeout(() => {
				calls.delete(id);
				fail(new Error("vault timed out"));
			}, VAULT_CALL_MS);
			calls.set(id, {
				resolve: ok,
				reject: fail,
				timer
			});
			target.postMessage({
				vault: id,
				op,
				args
			}, origin);
		});
		const call = async (op, args = {}) => {
			for (let attempt = 0;; attempt++) {
				if (!await mount()) throw new Error("vault unavailable");
				try {
					return await send(op, args);
				} catch (e) {
					if (!(e instanceof Error && (e.message === CLOSED || e.message === RELOADED)) || attempt > 0) throw e;
				}
			}
		};
		const vault = {
			durable: true,
			list: async () => {
				const rows = await call("list");
				return Array.isArray(rows) ? rows.map(cleanTrack).filter((t) => t !== null) : [];
			},
			get: async (id) => {
				const blob = await call("get", { id });
				return blob instanceof Blob ? blob : null;
			},
			put: async (meta, data) => void await call("put", {
				meta,
				data: await inMemory(data)
			}),
			remove: async (id) => void await call("remove", { id })
		};
		const onMessage = (e) => {
			if (e.source !== frame.contentWindow || e.origin !== origin) return;
			const m = e.data;
			if (typeof m !== "object" || m === null) return;
			if (m.vault === "ready") return answer ? answer(true) : drop(RELOADED);
			if (m.vault === "unavailable") return answer?.(false);
			if (typeof m.vault !== "number") return;
			const hit = calls.get(m.vault);
			if (!hit) return;
			calls.delete(m.vault);
			clearTimeout(hit.timer);
			if (m.ok === true) hit.resolve(m.result);
			else hit.reject(new Error(typeof m.error === "string" ? m.error : "vault error"));
		};
		view.addEventListener("message", onMessage);
		mount().then((ok) => {
			if (!ok) {
				view.removeEventListener("message", onMessage);
				frame.remove();
			}
			resolve(ok ? vault : null);
		});
	});
}
var VAULT_PAGE, VAULT_WAIT_MS, VAULT_CALL_MS, TRACK_ID, TEXT_MAX, amount, CLOSED, RELOADED, inMemory, opened, openVault;
function init_musicVault() {
	return (init_musicVault = __esmMin((() => {
		init_assets();
		VAULT_PAGE = "vault.html";
		VAULT_WAIT_MS = 4e3;
		VAULT_CALL_MS = 3e4;
		TRACK_ID = /^[a-z0-9-]{1,48}$/;
		TEXT_MAX = 80;
		amount = (v) => typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;
		CLOSED = "vault closed";
		RELOADED = "vault reloaded";
		inMemory = async (blob) => new Blob([await blob.arrayBuffer()], { type: blob.type });
		opened = null;
		openVault = () => opened ??= frameVault().then((v) => v ?? memoryVault(), () => memoryVault());
	})))();
}

function nameOf(fileName) {
	const base = fileName.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_+/g, " ").replace(/\s+/g, " ").trim();
	const cut = base.indexOf(" - ");
	const title = (cut > 0 ? base.slice(cut + 3) : base).trim().slice(0, 80);
	const artists = (cut > 0 ? base.slice(0, cut) : "").trim().slice(0, 80);
	return {
		title: title || "Untitled",
		artists
	};
}
function probeSeconds(blob) {
	if (typeof Audio === "undefined" || typeof URL.createObjectURL !== "function") return Promise.resolve(null);
	return new Promise((resolve) => {
		const url = URL.createObjectURL(blob);
		const audio = new Audio();
		let timer = null;
		const done = (seconds) => {
			if (timer) clearTimeout(timer);
			audio.onloadedmetadata = null;
			audio.onerror = null;
			audio.removeAttribute("src");
			URL.revokeObjectURL(url);
			resolve(seconds);
		};
		timer = setTimeout(() => done(null), PROBE_MS);
		audio.preload = "metadata";
		audio.onloadedmetadata = () => done(Number.isFinite(audio.duration) ? audio.duration : 0);
		audio.onerror = () => done(null);
		audio.src = url;
	});
}
function loadLibrary(open = openVault) {
	return loading ??= open().then(async (vault) => {
		libraryDurable.value = vault.durable;
		const rows = await vault.list();
		userTracks.value = rows.sort((a, b) => a.added - b.added).map(toTrack);
	}).catch(() => {}).finally(() => {
		libraryReady.value = true;
	});
}
function newId(now, random) {
	for (;;) {
		const tail = Math.floor(random() * 36 ** 6).toString(36).padStart(6, "0");
		const id = `${USER_ID}${now().toString(36)}-${tail}`;
		if (TRACK_ID.test(id) && !userTracks.value.some((t) => t.id === id)) return id;
	}
}
async function addFiles(files, deps = {}) {
	const { open = openVault, probe = probeSeconds, now = Date.now, random = Math.random } = deps;
	const out = {
		added: 0,
		refused: []
	};
	const refuse = (file, why, error) => void out.refused.push({
		name: file.name,
		why,
		...error instanceof Error && error.message ? { detail: error.message.slice(0, 80) } : {}
	});
	let vault;
	try {
		vault = await open();
	} catch (e) {
		for (const file of files) refuse(file, "save", e);
		return out;
	}
	libraryDurable.value = vault.durable;
	for (const file of files) {
		if (!isAudio(file)) {
			refuse(file, "type");
			continue;
		}
		if (file.size > 41943040) {
			refuse(file, "size");
			continue;
		}
		if (userTracks.value.length >= 50) {
			refuse(file, "full");
			continue;
		}
		const seconds = await probe(file);
		if (seconds === null) {
			refuse(file, "unreadable");
			continue;
		}
		if (seconds > 600) {
			refuse(file, "length");
			continue;
		}
		const meta = {
			id: newId(now, random),
			...nameOf(file.name),
			seconds: Math.round(seconds),
			added: now()
		};
		try {
			await vault.put(meta, file);
		} catch (e) {
			refuse(file, "save", e);
			continue;
		}
		userTracks.value = [...userTracks.value, toTrack(meta)];
		out.added++;
	}
	return out;
}
async function removeTrack(id, open = openVault) {
	if (!userTracks.value.some((t) => t.id === id)) return;
	if (currentTrack().id === id) playTrack(nextTrackId("playlist", id));
	userTracks.value = userTracks.value.filter((t) => t.id !== id);
	if (prefs.value.radioOff.includes(id)) setPrefs({ radioOff: prefs.value.radioOff.filter((x) => x !== id) });
	try {
		await (await open()).remove(id);
	} catch {}
}
function trackData(url, open = openVault) {
	if (!url.startsWith("vault:")) return fetch(url).then((r) => r.arrayBuffer());
	return open().then((vault) => vault.get(url.slice(6))).then((blob) => {
		if (!blob) throw new Error("track not in the vault");
		return blob.arrayBuffer();
	});
}
var VAULT_FILE, USER_ID, MAX_TRACK_BYTES, MAX_TRACK_SECONDS, MAX_USER_TRACKS, PROBE_MS, AUDIO_FILES, AUDIO_NAME, libraryReady, libraryDurable, toTrack, isAudio, loading, trackUrl, libraryPending;
function init_radioLibrary() {
	return (init_radioLibrary = __esmMin((() => {
		init_signals_module();
		init_prefs$1();
		init_assets();
		init_musicVault();
		init_radio();
		VAULT_FILE = "vault:";
		USER_ID = "user-";
		MAX_TRACK_BYTES = 41943040;
		MAX_TRACK_SECONDS = 600;
		MAX_USER_TRACKS = 50;
		PROBE_MS = 8e3;
		AUDIO_FILES = ".mp3,.ogg,.oga,.opus,.wav,.flac,.webm,audio/*";
		AUDIO_NAME = /\.(mp3|ogg|oga|opus|wav|flac|webm|m4a|aac)$/i;
		libraryReady = y(false);
		libraryDurable = y(true);
		toTrack = (v) => ({
			id: v.id,
			file: `${VAULT_FILE}${v.id}`,
			loop: null,
			title: v.title,
			album: USER_ALBUM,
			artists: v.artists || "Local file",
			seconds: v.seconds,
			user: true
		});
		isAudio = (file) => file.type.startsWith("audio/") || AUDIO_NAME.test(file.name);
		loading = null;
		trackUrl = (file) => file.startsWith("vault:") ? file : asset(file);
		libraryPending = () => !libraryReady.value && prefs.value.radioTrack.startsWith("user-");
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
var LOCAL_BANNER, OWN_BANNER_KEY, ME, BANNER_ART, storedOwn, ownBanner, bannerUrl, pool$1, bannerPool;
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
			"op-akekuri": "BBokyo",
			"op-alesh": "叶木森山",
			"op-antal": "黑犬",
			"op-arcane": "Eteru",
			"op-arclight": "Z3zz",
			"op-ardelia": "温泉瓜",
			"op-argentflow": "李吉吉",
			"op-avywenna": "se_eeeee",
			"op-camille": "se_eeeee",
			"op-catcher": "九鸟山",
			"op-chenqianyu": "Kieed",
			"op-dapan": "黑犬",
			"op-ember": "へいろー",
			"op-endministrator": "廻轉",
			"op-estella": "余音RinA",
			"op-fluorite": "Doppel",
			"op-gilberta": "LM7",
			"op-laevatain": "嘴広コウ",
			"op-lastrite": "Cenm0",
			"op-lifeng": "Eteru",
			"op-liino": "수줍",
			"op-mifu": "u介",
			"op-perlica": "大明",
			"op-pogranichnik": "FE",
			"op-purrchena": "黑犬",
			"op-rossi": "Yukuso",
			"op-si": "수줍(Sjoop)",
			"op-tangtang": "Samail",
			"op-typhoeus": "LM7",
			"op-wulfgard": "FE",
			"op-xaihi": "se_eeeee",
			"op-yvonne": "u介",
			"op-zhuangfangyi": "LM7"
		};
		storedOwn = () => {
			const value = readSetting(OWN_BANNER_KEY, LOCAL_BANNER);
			return typeof value === "string" && value ? value : LOCAL_BANNER;
		};
		ownBanner = y(storedOwn());
		bannerUrl = (name) => asset(`img/banners/${name}.jpg`);
		pool$1 = null;
		bannerPool = () => pool$1 ??= getJson(asset("img/banners/lista.json")).then((l) => Array.isArray(l) ? l.filter((n) => typeof n === "string") : []);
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
function pickWall(walls, random = Math.random) {
	const pool = walls.length > 1 ? walls.filter((w) => w.file !== lastPick) : walls;
	const wall = pool[Math.floor(random() * pool.length)] ?? null;
	if (wall) lastPick = wall.file;
	return wall;
}
function backdropTone(luma = .6) {
	const bright = clamp$1((luma - .35) / .45, 0, 1);
	return {
		dim: round(clamp$1(BACKDROP.target / Math.max(luma, .01), BACKDROP.minDim, BACKDROP.maxDim)),
		blur: round(BACKDROP.blur + BACKDROP.extraBlur * bright)
	};
}
function useRandomWall() {
	const walls = useWalls();
	return b(() => pickWall(walls), [walls]);
}
var THEME_LOBBY_WALL, list, lastPick, wallList, wallUrl, wallThumb, clamp$1, round, BACKDROP;
function init_walls() {
	return (init_walls = __esmMin((() => {
		init_hooks();
		init_data$1();
		init_assets();
		THEME_LOBBY_WALL = "endfield-16.jpg";
		list = null;
		lastPick = "";
		wallList = () => list ??= getJson(`${wallsBase()}lista.json`).then((l) => Array.isArray(l) ? l : []);
		wallUrl = (file) => `${wallsBase()}${file}`;
		wallThumb = (file) => `${wallsBase()}thumbs/${file}`;
		clamp$1 = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
		round = (x) => Math.round(x * 100) / 100;
		BACKDROP = {
			target: .15,
			minDim: .16,
			maxDim: .55,
			blur: 10,
			extraBlur: 8
		};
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
function LobbyTools({ canInvite, inviteLabel, onInvite, children }) {
	const walls = useWalls();
	const [open, setOpen] = d(false);
	const [opened, setOpened] = d(false);
	const [busy, setBusy] = d(null);
	const box = T(null);
	const wallButton = T(null);
	const wallPanel = T(null);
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
			const target = e.target;
			if (!wallButton.current?.contains(target) && !wallPanel.current?.contains(target)) setOpen(false);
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
				ref: wallButton,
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
			children,
			u("div", {
				class: "ef-wp-panel",
				ref: wallPanel,
				...DIALOG$2,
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
var WALL_PREFIX, DIALOG$2;
function init_LobbyTools() {
	return (init_LobbyTools = __esmMin((() => {
		init_hooks();
		init_background();
		init_format();
		init_walls();
		init_jsxRuntime();
		WALL_PREFIX = "ef-wall-";
		DIALOG$2 = { role: "dialog" };
	})))();
}

async function readClipboard() {
	try {
		const text = await navigator.clipboard?.readText?.();
		return typeof text === "string" ? text : null;
	} catch {
		return null;
	}
}
function callbackOf(text, redirect = DEFAULT_REDIRECT) {
	const raw = text.trim();
	try {
		const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `http://${raw}`);
		const r = new URL(redirect);
		return u.host === r.host && u.pathname === r.pathname && (u.searchParams.has("code") || u.searchParams.has("error")) ? u.href : null;
	} catch {
		return null;
	}
}
function Setup() {
	const saved = spotifyConfig.value.clientId ?? "";
	const [clientId, setClientId] = d(saved);
	const [step, setStep] = d(CLIENT_ID.test(saved) ? 2 : 0);
	const [pasted, setPasted] = d("");
	const [note, setNote] = d("");
	const [auto, setAuto] = d(true);
	const busy = T(false);
	const waiting = T(false);
	const id = clientId.trim();
	const valid = CLIENT_ID.test(id);
	const takeId = (text, how) => {
		const value = text.trim();
		if (!CLIENT_ID.test(value)) return false;
		if (value === spotifyConfig.peek().clientId) return true;
		setClientId(value);
		setSpotifyClient(value);
		setStep(2);
		setNote(how);
		return true;
	};
	const takeAddress = async (text) => {
		const href = callbackOf(text);
		if (!href || busy.current) return false;
		busy.current = true;
		waiting.current = false;
		const ok = await finishSpotifyLogin(href);
		busy.current = false;
		if (ok) setPasted("");
		else setNote("That address did not work. Press LOG IN WITH SPOTIFY again and copy the new address.");
		return ok;
	};
	const take = T({
		takeId,
		takeAddress
	});
	take.current = {
		takeId,
		takeAddress
	};
	A(() => {
		const offer = (text, how) => {
			if (take.current.takeId(text, how)) return;
			if (waiting.current) take.current.takeAddress(text);
		};
		const onFocus = () => void readClipboard().then((text) => {
			setAuto(text !== null);
			if (text) offer(text, "Client ID picked up from your clipboard.");
		});
		const onPaste = (e) => {
			if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
			waiting.current = true;
			offer(e.clipboardData?.getData("text") ?? "", "");
		};
		onFocus();
		window.addEventListener("focus", onFocus);
		document.addEventListener("paste", onPaste);
		return () => {
			window.removeEventListener("focus", onFocus);
			document.removeEventListener("paste", onPaste);
		};
	}, []);
	const copy = () => void navigator.clipboard?.writeText(DEFAULT_REDIRECT).then(() => setNote("Address copied: paste it under Redirect URIs."), () => setNote("Could not copy: select the address and copy it by hand."));
	const login = () => {
		setSpotifyClient(id);
		waiting.current = true;
		connectSpotifyInBrowser();
		setNote(auto ? "Waiting for you to accept in the browser and copy the address it ends on." : "Accept in the browser, copy the address it ends on and paste it here.");
	};
	const back = auto ? "come back to the client: it is picked up by itself." : "press Ctrl+V on this screen.";
	const body = [
		u(x, { children: [
			u("span", { children: "Press OPEN DASHBOARD, sign in with your Premium account and choose Create app. Name and description: anything you like. Under Redirect URIs paste the address below and press Add. Tick Web API if it asks, accept the terms and press Save." }),
			u("span", {
				class: "ef-sp-line",
				children: [u("code", {
					"data-key": "spotify-redirect",
					children: DEFAULT_REDIRECT
				}), u("button", {
					type: "button",
					class: "ef-deck-link",
					onClick: copy,
					children: "COPY"
				})]
			}),
			u("span", {
				class: "ef-sp-line",
				children: [u("button", {
					type: "button",
					class: "ef-deck-link",
					"data-main": "true",
					onClick: () => openInBrowser(SPOTIFY_DASHBOARD),
					children: "OPEN DASHBOARD"
				}), u("button", {
					type: "button",
					class: "ef-deck-link",
					onClick: () => setStep(1),
					children: "APP CREATED ›"
				})]
			})
		] }),
		u(x, { children: [
			u("span", { children: `On your app's page in the dashboard, copy the Client ID and ${back}` }),
			u("input", {
				class: "rlc-input",
				value: clientId,
				spellcheck: false,
				placeholder: "…or paste the Client ID here",
				"aria-label": "Spotify Client ID",
				onInput: (e) => {
					setClientId(e.currentTarget.value);
					takeId(e.currentTarget.value, "");
				}
			}),
			id && !valid ? u("small", { children: "A Client ID is 32 letters and digits." }) : null
		] }),
		u(x, { children: [
			u("span", { children: `Press the button and accept in your browser. It ends on a page that cannot load: that is expected. Copy that page's address (Ctrl+L, then Ctrl+C) and ${back}` }),
			u("button", {
				type: "button",
				class: "ef-deck-link",
				"data-main": "true",
				disabled: !valid,
				onClick: login,
				children: "LOG IN WITH SPOTIFY"
			}),
			u("input", {
				class: "rlc-input",
				value: pasted,
				spellcheck: false,
				placeholder: "…or paste the address here",
				"aria-label": "Address the browser ended on",
				onInput: (e) => {
					setPasted(e.currentTarget.value);
					takeAddress(e.currentTarget.value);
				}
			})
		] })
	];
	return u(x, { children: [
		u("ol", {
			class: "ef-sp-steps",
			children: STEPS.map((title, i) => u("li", {
				"data-state": i === step ? "current" : i < step ? "done" : "todo",
				children: [u("button", {
					type: "button",
					class: "ef-sp-step",
					"aria-expanded": i === step,
					onClick: () => setStep(i),
					children: title
				}), i === step ? body[i] : null]
			}, title))
		}),
		note ? u("p", {
			class: "ef-ops-note",
			role: "status",
			children: note
		}) : null,
		spotifyError.value ? u("p", {
			class: "ef-ops-note ef-sp-error",
			role: "alert",
			children: `Spotify refused the connection (${spotifyError.value}).`
		}) : null
	] });
}
function SpotifyNow() {
	const tr = spotifyTrack.value;
	const can = spotifyCanControl.value;
	const [note, setNote] = d("");
	const toggle = () => {
		setNote("");
		if (tr?.playing) return void spotifyControl("pause");
		spotifyPlay().then((r) => setNote(PLAY_NOTE[r]));
	};
	return u("div", {
		class: "ef-sp-now",
		"data-live": tr?.playing ? "true" : void 0,
		children: [
			tr?.art ? u("img", {
				src: tr.art,
				alt: ""
			}) : null,
			u("span", {
				class: "ef-sp-song",
				children: tr ? u(x, { children: [
					u("b", {
						title: tr.name,
						children: tr.name
					}),
					u("small", { children: [tr.artists, tr.album].filter(Boolean).join(" · ") }),
					tr.device ? u("small", {
						class: "ef-sp-on",
						children: `ON ${tr.device.toUpperCase()}`
					}) : null
				] }) : u("small", { children: "Nothing is playing. Press PLAY or pick something below; the Spotify app has to be open on this PC, your phone or a speaker." })
			}),
			u("span", {
				class: "ef-sp-keys",
				children: [
					u("button", {
						type: "button",
						class: "ef-deck-link",
						"aria-label": "Previous Spotify track",
						disabled: !tr || !can,
						onClick: () => void spotifyControl("previous"),
						children: "‹ PREV"
					}),
					u("button", {
						type: "button",
						class: "ef-deck-link",
						"data-main": "true",
						"aria-label": tr?.playing ? "Pause Spotify" : "Play Spotify",
						disabled: !can,
						onClick: toggle,
						children: tr?.playing ? "PAUSE" : "PLAY"
					}),
					u("button", {
						type: "button",
						class: "ef-deck-link",
						"aria-label": "Next Spotify track",
						disabled: !tr || !can,
						onClick: () => void spotifyControl("next"),
						children: "NEXT ›"
					})
				]
			}),
			note ? u("small", {
				class: "ef-sp-warn",
				role: "status",
				children: note
			}) : null
		]
	});
}
function SpotifyBrowse() {
	const [q, setQ] = d("");
	const [rows, setRows] = d(void 0);
	const [note, setNote] = d("");
	const query = q.trim();
	const searching = query.length >= 2;
	const wanted = searching ? query : "";
	A(() => {
		let live = true;
		setRows(void 0);
		const id = setTimeout(() => void (wanted ? spotifySearch(wanted) : spotifyPlaylists()).then((r) => live && setRows(r)), wanted ? 400 : 0);
		return () => {
			live = false;
			clearTimeout(id);
		};
	}, [wanted]);
	const play = (pick) => {
		setNote("");
		spotifyPlay(pick.uri).then((r) => setNote(r === "ok" ? `Playing ${pick.name}.` : PLAY_NOTE[r]));
	};
	const empty = rows === void 0 ? "Loading…" : rows === null ? "Spotify did not answer. If it keeps failing, press DISCONNECT and log in again." : rows.length ? "" : searching ? "Nothing found." : "Your account has no playlists yet: search above.";
	return u("div", {
		class: "ef-sp-browse",
		children: [
			u("p", {
				class: "ef-sp-sub",
				children: searching ? "PLAY FROM HERE  //  SEARCH" : "PLAY FROM HERE  //  YOUR PLAYLISTS"
			}),
			u("input", {
				class: "rlc-input",
				type: "search",
				value: q,
				spellcheck: false,
				placeholder: "Search a song, album or playlist",
				"aria-label": "Search Spotify",
				onInput: (e) => setQ(e.currentTarget.value)
			}),
			empty ? u("p", {
				class: "ef-ops-note",
				children: empty
			}) : u("ul", {
				class: "ef-sp-picks",
				children: rows.map((pick) => u("li", { children: u("button", {
					type: "button",
					title: `Play ${pick.name}`,
					onClick: () => play(pick),
					children: [pick.art ? u("img", {
						src: pick.art,
						alt: "",
						loading: "lazy"
					}) : u("i", { "aria-hidden": "true" }), u("span", { children: [u("b", { children: pick.name }), u("small", { children: [KIND[pick.kind], pick.sub].filter(Boolean).join(" · ") })] })]
				}) }, pick.uri))
			}),
			note ? u("p", {
				class: "ef-ops-note",
				role: "status",
				children: note
			}) : null
		]
	});
}
function Remote() {
	const tr = spotifyTrack.value;
	const can = spotifyCanControl.value;
	const status = prefs.value.spotifyStatus;
	const [devices, setDevices] = d(null);
	const showDevices = () => {
		if (devices) return setDevices(null);
		spotifyDevices().then(setDevices);
	};
	const move = (d) => {
		setDevices(null);
		spotifyTransfer(d.id);
	};
	return u(x, { children: [
		u(SpotifyNow, {}),
		u("div", {
			class: "ef-radio-controls",
			children: [
				u("button", {
					type: "button",
					class: "ef-deck-link",
					"data-on": tr?.shuffle ? "true" : void 0,
					"aria-pressed": !!tr?.shuffle,
					disabled: !tr || !can,
					onClick: () => void spotifyControl("shuffle", tr?.shuffle ? 0 : 1),
					children: "SHUFFLE"
				}),
				u("button", {
					type: "button",
					class: "ef-deck-link",
					"aria-expanded": !!devices,
					disabled: !can,
					onClick: showDevices,
					children: "DEVICES"
				}),
				u("button", {
					type: "button",
					class: "ef-deck-link",
					"data-on": status ? "true" : void 0,
					"aria-pressed": status,
					title: "Friends see the current song in your status message",
					onClick: () => setPrefs({ spotifyStatus: !status }),
					children: "SONG AS CHAT STATUS"
				}),
				u("button", {
					type: "button",
					class: "ef-deck-link ef-sp-out",
					onClick: disconnectSpotify,
					children: "DISCONNECT"
				})
			]
		}),
		devices ? u("div", {
			class: "ef-radio-controls ef-sp-devices",
			children: devices.length ? devices.map((d) => u("button", {
				type: "button",
				class: "ef-deck-link",
				"data-on": d.active ? "true" : void 0,
				"aria-pressed": d.active,
				title: `Play on ${d.name}`,
				onClick: () => move(d),
				children: d.name.toUpperCase()
			}, d.id)) : u("p", {
				class: "ef-ops-note",
				children: "Spotify sees no device: open the Spotify app on this PC or your phone."
			})
		}) : null,
		tr && tr.volume !== null ? u(VolumeRow, {
			name: "Spotify",
			desc: tr.device ? `Volume on ${tr.device}` : "Volume of the Spotify device",
			dataKey: "spotify-volume",
			muted: tr.volume === 0,
			value: tr.volume,
			max: 100,
			onMute: (m) => {
				if (m) spotifyControl("volume", 0);
				else if (spotifyTrack.peek()?.volume === 0) spotifyControl("volume", 50);
			},
			onChange: (v) => void spotifyControl("volume", v)
		}) : null,
		can ? u(SpotifyBrowse, {}) : u("p", {
			class: "ef-ops-note",
			children: "Spotify refused the controls: they only work on Premium accounts."
		})
	] });
}
function SpotifyDeck() {
	const on = prefs.value.spotify;
	const connected = !!spotifyConfig.value.refresh;
	const [inClient, setInClient] = d(null);
	A(() => {
		let live = true;
		protectedAudio().then((v) => live && setInClient(v));
		return () => {
			live = false;
		};
	}, []);
	return u("section", {
		class: "ef-deck-card ef-radio-spotify",
		"data-on": on ? "true" : void 0,
		children: [
			u("p", {
				class: "ef-deck-head",
				children: [u("span", { children: `SPOTIFY  //  ${!on ? "OFF" : connected ? "CONNECTED" : "NOT CONNECTED"}` }), u("button", {
					type: "button",
					class: "ef-deck-link",
					"aria-pressed": on,
					"aria-label": "Spotify remote",
					onClick: () => setPrefs({ spotify: !on }),
					children: on ? "TURN OFF" : "CONNECT SPOTIFY"
				})]
			}),
			u("p", {
				class: "ef-ops-note",
				children: ABOUT
			}),
			on ? connected ? u(Remote, {}) : u(Setup, {}) : null,
			on && inClient !== null ? u("p", {
				class: "ef-ops-note ef-sp-probe",
				children: inClient ? MAYBE_IN_CLIENT : NO_IN_CLIENT
			}) : null
		]
	});
}
var SPOTIFY_DASHBOARD, CLIENT_ID, SEARCH_WAIT_MS, PLAY_NOTE, KIND, ABOUT, NO_IN_CLIENT, MAYBE_IN_CLIENT, STEPS, openInBrowser, spotifyLinked;
function init_SpotifyDeck() {
	return (init_SpotifyDeck = __esmMin((() => {
		init_hooks();
		init_request();
		init_spotify();
		init_controls();
		init_prefs$1();
		init_jsxRuntime();
		SPOTIFY_DASHBOARD = "https://developer.spotify.com/dashboard";
		CLIENT_ID = /^[0-9a-f]{32}$/i;
		SEARCH_WAIT_MS = 400;
		PLAY_NOTE = {
			ok: "",
			"no-device": "Spotify has nowhere to play: open the Spotify app on this PC or your phone and try again.",
			premium: "Spotify refused: playing from here needs a Premium account.",
			failed: "Spotify did not start that. Try again in a moment."
		};
		KIND = {
			track: "SONG",
			playlist: "PLAYLIST",
			album: "ALBUM"
		};
		ABOUT = "Pick playlists, search and control your Spotify from the client. The sound comes from the Spotify app (this PC, your phone or a speaker) and the Endfield radio pauses while it plays. Needs Spotify Premium, so there are no ads.";
		NO_IN_CLIENT = "This client cannot play Spotify by itself: it lacks the protected-audio module Spotify requires, so the Spotify app does the playing.";
		MAYBE_IN_CLIENT = "This client reports protected-audio support, but playing Spotify inside it is not built: the Spotify app does the playing.";
		STEPS = [
			"CREATE YOUR SPOTIFY APP",
			"COPY THE CLIENT ID",
			"LOG IN"
		];
		openInBrowser = (url) => void request("POST", "/riotclient/open-url-in-browser", url).catch(() => {});
		spotifyLinked = () => prefs.value.spotify && !!spotifyConfig.value.refresh;
	})))();
}

function musicStatus(a) {
	if (musicMuted(a)) return "MUTED";
	if (a.masterSoundEnabled === false) return "CLIENT MUTED";
	return pct(homeMusicVolume(a));
}
function useClientAudio(doc) {
	A(() => void (pending.value = {}), [doc]);
	const a = {
		...doc?.data,
		...pending.value
	};
	const view = {
		...a,
		...draft.value
	};
	const save = (data) => {
		pending.value = {
			...pending.value,
			...data
		};
		saveClientAudio(doc, data);
	};
	const setMuted = (m) => save(m ? muteMusic(true) : {
		...muteMusic(false),
		...(a.musicVolume ?? 100) <= 0 ? { musicVolume: 50 } : {}
	});
	return {
		a,
		view,
		save,
		setMuted,
		muted: musicMuted(a)
	};
}
function AudioLevels({ doc, prefix = "lobby" }) {
	const { a, view, save, muted } = useClientAudio(doc);
	const level = (key, name, desc, isMuted, mute) => u(VolumeRow, {
		name,
		desc,
		dataKey: `${prefix}-${key}`,
		muted: isMuted,
		value: (view[key] ?? 100) / 100,
		onMute: (m) => save(mute(m)),
		onInput: (v) => draft.value = {
			...draft.value,
			[key]: Math.round(v * 100)
		},
		onChange: (v) => {
			const next = { ...draft.value };
			delete next[key];
			draft.value = next;
			save({ [key]: Math.round(v * 100) });
		}
	});
	return u(x, { children: [level("musicVolume", "Music", "Background music volume", muted, muteMusic), level("masterVolume", "Client", "Master volume of the whole client", a.masterSoundEnabled === false, (m) => ({ masterSoundEnabled: !m }))] });
}
function MusicTool({ doc }) {
	const [open, setOpen] = d(false);
	const box = T(null);
	const { view, setMuted, muted } = useClientAudio(doc);
	const track = currentTrack();
	const yielding = spotifyOnAir();
	const song = spotifyTrack.value;
	const linked = spotifyLinked();
	A(() => {
		if (!open) return;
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
			document.removeEventListener("pointerdown", onDown, true);
			document.removeEventListener("keydown", onKey, true);
		};
	}, [open]);
	return u("div", {
		class: "ef-lobby-music",
		ref: box,
		children: [u("div", {
			class: "ef-tool",
			"data-kind": "music",
			"data-muted": muted ? "true" : void 0,
			"data-open": open ? "true" : void 0,
			children: [u("button", {
				type: "button",
				class: "ef-mu-toggle",
				"aria-pressed": muted,
				"aria-label": muted ? "Play background music" : "Mute background music",
				title: muted ? "Play background music" : "Mute background music",
				onClick: () => setMuted(!muted),
				children: muted ? u("svg", {
					viewBox: "0 0 24 24",
					"aria-hidden": "true",
					children: [u("path", { d: "M4 9h4l5-4v14l-5-4H4z" }), u("path", { d: "M16 9.5l5 5M21 9.5l-5 5" })]
				}) : u("span", {
					class: "ef-mu-eq",
					"aria-hidden": "true",
					children: [
						u("i", {}),
						u("i", {}),
						u("i", {}),
						u("i", {})
					]
				})
			}), u("button", {
				type: "button",
				class: "ef-mu-open",
				"aria-label": "Background music",
				"aria-haspopup": "dialog",
				"aria-expanded": open,
				onClick: () => setOpen((o) => !o),
				children: u("span", {
					class: "ef-tool-text",
					children: ["Music", u("small", { children: yielding && !muted ? "SPOTIFY" : musicStatus(view) })]
				})
			})]
		}), u("div", {
			class: "ef-mu-panel",
			...DIALOG$1,
			"aria-label": "Background music",
			hidden: !open,
			"data-spotify": linked ? "true" : void 0,
			children: [u("div", {
				class: "ef-mu-main",
				children: [
					u("p", {
						class: "ef-wp-head",
						children: "BACKGROUND MUSIC  //  ENDFIELD RADIO"
					}),
					u("div", {
						class: "ef-mu-track",
						children: [
							u("b", { children: track.title }),
							u("small", { children: `${track.album} · ${track.artists}` }),
							u("output", {
								class: "ef-mu-out",
								"data-key": "lobby-output",
								children: yielding ? "PAUSED FOR SPOTIFY" : `OUTPUT ${pct(homeMusicVolume(view))}`
							}),
							u("span", {
								class: "ef-mu-skip",
								children: [u("button", {
									type: "button",
									class: "ef-deck-link",
									"aria-label": "Previous track",
									onClick: () => skip(-1),
									children: "‹ PREV"
								}), u("button", {
									type: "button",
									class: "ef-deck-link",
									"aria-label": "Next track",
									onClick: () => skip(1),
									children: "NEXT ›"
								})]
							})
						]
					}),
					u(AudioLevels, { doc }),
					u("p", {
						class: "ef-mu-note",
						children: "More tracks and play modes in Field Ops › Radio. Drops to 20% while the client is in the background; stops for champ select and games."
					})
				]
			}), linked ? u("div", {
				class: "ef-mu-spotify",
				children: [
					u("p", {
						class: "ef-wp-head",
						children: `SPOTIFY  //  ${song?.playing ? "PLAYING" : song ? "PAUSED" : "IDLE"}`
					}),
					u(SpotifyNow, {}),
					open && spotifyCanControl.value ? u(SpotifyBrowse, {}) : null
				]
			}) : u("div", {
				class: "ef-mu-spotify",
				children: [u("p", {
					class: "ef-wp-head",
					children: "SPOTIFY  //  NOT CONNECTED"
				}), u("div", {
					class: "ef-mu-connect",
					children: [u("small", { children: "Pick your playlists and search songs from here. Needs Spotify Premium." }), u("button", {
						type: "button",
						class: "ef-deck-link",
						onClick: () => {
							setOpen(false);
							setPrefs({ spotify: true });
							opsRequest.value = "radio";
						},
						children: "CONNECT SPOTIFY ›"
					})]
				})]
			})]
		})]
	});
}
var DIALOG$1, pct, pending, draft;
function init_MusicTool() {
	return (init_MusicTool = __esmMin((() => {
		init_signals_module();
		init_hooks();
		init_controls();
		init_sound();
		init_spotify();
		init_SpotifyDeck();
		init_nav();
		init_prefs$1();
		init_radio();
		init_jsxRuntime();
		DIALOG$1 = { role: "dialog" };
		pct = (v) => `${Math.round(v * 100)}%`;
		pending = y({});
		draft = y({});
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
		const box = panel.current;
		const chosen = box?.querySelector(".ef-bn-tile[aria-pressed=\"true\"]");
		if (box && chosen) box.scrollTop = Math.max(0, chosen.offsetTop - (box.clientHeight - chosen.offsetHeight) / 2);
		return () => {
			document.removeEventListener("pointerdown", onDown, true);
			document.removeEventListener("keydown", onKey, true);
		};
	}, [open]);
	const toggle = () => {
		if (open) return setPlace(null);
		const r = localRect(button.current);
		const right = Math.max(8, viewWidth() - r.right);
		const below = viewHeight() - r.bottom - 14;
		const above = r.top - 14;
		const fit = (space) => Math.max(160, Math.min(PANEL_H, space));
		setPlace(below >= PANEL_H || below >= above ? {
			top: r.bottom + 6,
			right,
			max: fit(below)
		} : {
			bottom: Math.max(8, viewHeight() - r.top + 6),
			right,
			max: fit(above)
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
			right: `${place.right}px`,
			maxHeight: `${place.max}px`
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
var PANEL_H, DIALOG;
function init_BannerPicker() {
	return (init_BannerPicker = __esmMin((() => {
		init_preact();
		init_hooks();
		init_format();
		init_banners();
		init_geometry();
		init_jsxRuntime();
		PANEL_H = 430;
		DIALOG = { role: "dialog" };
	})))();
}

function liveLeague(queue, op, client) {
	const tier = client?.tier && client.tier !== "NONE" ? client.tier : null;
	if (!client || !tier) return op && {
		...op,
		rank: "opgg",
		counts: "opgg"
	};
	const own = (client.wins ?? 0) + (client.losses ?? 0) > 0 && !hidesLosses(queue, client);
	if (!own && !op) return null;
	const wins = own ? client.wins ?? 0 : op.wins;
	const losses = own ? client.losses ?? 0 : op.losses;
	const games = wins + losses;
	return {
		tier,
		division: divisionNumber(client.division),
		lp: client.leaguePoints ?? 0,
		wins,
		losses,
		games,
		rate: games ? Math.round(wins / games * 100) : null,
		hot: op?.hot ?? false,
		rank: "client",
		counts: own ? "client" : "opgg"
	};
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
	const [history, mastery, names, op, meta, ranked] = await Promise.all([
		cached("history", puuid, `/lol-match-history/v1/products/lol/${enc}/matches`),
		lite ? null : cached("mastery", puuid, `/lol-champion-mastery/v1/${enc}/champion-mastery`),
		champions(),
		prefs.opgg ? opggProfile(puuid).catch(() => null) : null,
		prefs.opgg && !lite ? opggMeta().catch(() => null) : null,
		prefs.opgg ? getJson(`/lol-ranked/v1/ranked-stats/${enc}`) : null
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
			solo: liveLeague("RANKED_SOLO_5x5", op.solo, ranked?.queueMap?.RANKED_SOLO_5x5),
			flex: liveLeague("RANKED_FLEX_SR", op.flex, ranked?.queueMap?.RANKED_FLEX_SR),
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
		init_opgg$1();
		init_data$1();
		init_opgg();
		init_rankedData();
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

function place(pop, col, lobby) {
	const host = localRect(pop.offsetParent ?? lobby);
	const card = localRect(col);
	const w = pop.offsetWidth;
	const h = pop.offsetHeight;
	const gap = 12;
	const edge = 8;
	let side = "top";
	let x = card.left + card.width / 2 - w / 2;
	let y = card.top - gap - h;
	if (y < host.top + edge) {
		const stage = localRect(col.parentElement);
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
		const id = setTimeout(reposition, SETTLE_MS$1);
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
var HOVER_MS, PLATE_MS, SETTLE_MS$1, COL, plates, peekOf;
function init_PlatePeek() {
	return (init_PlatePeek = __esmMin((() => {
		init_hooks();
		init_data();
		init_Dossier();
		init_prefs();
		init_geometry();
		init_jsxRuntime();
		HOVER_MS = 220;
		PLATE_MS = 18e4;
		SETTLE_MS$1 = 600;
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

var NOTE, hz, CHIME, ReelSound;
function init_reelSound() {
	return (init_reelSound = __esmMin((() => {
		NOTE = {
			C4: 261.63,
			D4: 293.66,
			Eb4: 311.13,
			E4: 329.63,
			G4: 392,
			C5: 523.25,
			E5: 659.25,
			G5: 783.99,
			C6: 1046.5,
			E6: 1318.5,
			G6: 1568,
			C7: 2093
		};
		hz = (name) => NOTE[name] ?? 440;
		CHIME = [
			["C5", "G5"],
			[
				"C5",
				"E5",
				"G5"
			],
			[
				"C5",
				"E5",
				"G5",
				"C6"
			],
			[
				"C5",
				"G5",
				"C6",
				"E6",
				"G6"
			]
		];
		ReelSound = class {
			volume;
			ctx = null;
			out = null;
			lastTick = -1;
			constructor(volume) {
				this.volume = volume;
			}
			ready() {
				if (this.volume <= 0) return null;
				if (this.ctx) return this.ctx;
				const Ctor = globalThis.AudioContext;
				if (!Ctor) return null;
				try {
					const ctx = new Ctor();
					const out = ctx.createGain();
					out.gain.value = Math.min(1, this.volume) * .6;
					out.connect(ctx.destination);
					this.ctx = ctx;
					this.out = out;
					return ctx;
				} catch {
					return null;
				}
			}
			note(n) {
				const ctx = this.ready();
				if (!ctx || !this.out) return;
				try {
					const start = ctx.currentTime + n.at / 1e3;
					const end = start + n.ms / 1e3;
					const osc = ctx.createOscillator();
					const amp = ctx.createGain();
					osc.type = n.wave;
					osc.frequency.setValueAtTime(n.from, start);
					if (n.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, n.to), end);
					amp.gain.setValueAtTime(1e-4, start);
					amp.gain.exponentialRampToValueAtTime(n.gain, start + Math.min(.012, n.ms / 4e3));
					amp.gain.exponentialRampToValueAtTime(1e-4, end);
					osc.connect(amp);
					amp.connect(this.out);
					osc.start(start);
					osc.stop(end + .02);
				} catch {
					return;
				}
			}
			tick(now, slow = 0) {
				if (now - this.lastTick < 46) return;
				this.lastTick = now;
				this.note({
					at: 0,
					from: 1250 - slow * 380,
					to: 760 - slow * 200,
					ms: 26 + slow * 18,
					gain: .1 + slow * .08,
					wave: "square"
				});
			}
			open() {
				this.note({
					at: 0,
					from: 340,
					to: 90,
					ms: 200,
					gain: .26,
					wave: "triangle"
				});
				this.note({
					at: 190,
					from: 120,
					to: 240,
					ms: 120,
					gain: .16,
					wave: "triangle"
				});
			}
			stop() {
				this.note({
					at: 0,
					from: 170,
					to: 62,
					ms: 150,
					gain: .5,
					wave: "sine"
				});
				this.note({
					at: 0,
					from: 1900,
					to: 900,
					ms: 22,
					gain: .14,
					wave: "square"
				});
			}
			reveal(rank) {
				if (rank === null) {
					this.note({
						at: 0,
						from: hz("E4"),
						to: hz("C4"),
						ms: 420,
						gain: .16,
						wave: "triangle"
					});
					return;
				}
				const notes = CHIME[Math.max(0, Math.min(CHIME.length - 1, rank + 1))] ?? [];
				notes.forEach((n, i) => this.note({
					at: i * 95,
					from: hz(n),
					ms: i === notes.length - 1 ? 520 : 180,
					gain: .2,
					wave: "triangle"
				}));
			}
			close() {
				const ctx = this.ctx;
				this.ctx = null;
				this.out = null;
				if (!ctx) return;
				try {
					ctx.close();
				} catch {
					return;
				}
			}
		};
	})))();
}

function rng(seed) {
	let a = seed >>> 0;
	return () => {
		a = a + 1831565813 >>> 0;
		let t = a;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function ranked(prizes) {
	return prizes.map((p, i) => ({
		p,
		i
	})).sort((a, b) => rankOf(b.p) - rankOf(a.p) || a.i - b.i).map((x) => x.p);
}
function rollRank(random) {
	const roll = random();
	return (CASE_ODDS.find(([upTo]) => roll < upTo) ?? [1, -1])[1];
}
function poolOf(decoys, random) {
	const seen = new Map();
	const out = [];
	for (const d of decoys) {
		const art = typeof d === "string" ? d : d.art;
		if (!art) continue;
		const rank = typeof d === "string" ? void 0 : d.rank;
		const cell = seen.get(art) ?? {
			art,
			rank: typeof rank === "number" ? rank : rollRank(random)
		};
		seen.set(art, cell);
		out.push(cell);
	}
	return out;
}
function decoyCells(pool, random, count) {
	const out = [];
	for (let i = 0; i < count; i++) {
		const near = [out[i - 1], out[i - 2]];
		if (random() < .015 && !near.some((c) => c?.hot)) {
			out.push(rareCell());
			continue;
		}
		const far = pool.filter((c) => !near.some((n) => n?.art === c.art));
		const next = pool.filter((c) => out[i - 1]?.art !== c.art);
		out.push(plainCell(far.length ? far : next.length ? next : pool, random));
	}
	return out;
}
function stripOf(final, spin, pool, random, beside, hide = final.art) {
	const others = pool.filter((cell) => cell.art !== hide);
	const from = others.length >= 4 ? others : pool;
	const cells = decoyCells(from, random, 5 + spin.cells + 5 + 2);
	const at = 5 + spin.cells;
	for (let n = -2; n <= 2; n++) if (cells[at + n]?.hot) cells[at + n] = plainCell(from, random);
	cells[at] = final;
	if (beside.lean) cells[at + sideOf(spin)] = beside.lean;
	if (beside.far) cells[at - sideOf(spin)] = beside.far;
	return cells;
}
function restOf(random) {
	const side = random() < .5 ? -1 : 1;
	const edge = random() < EDGE_CHANCE;
	const roll = random();
	return side * (edge ? EDGE_MAX - EDGE_SPREAD * roll * roll : CENTRE_MAX * roll);
}
function reelSpin(random) {
	return {
		cells: 64,
		ms: 16e3,
		power: 3.2,
		rest: restOf(random),
		creep: 1,
		creepMs: 6500,
		creepPower: 2.6
	};
}
function besideOf(top, pool, random) {
	const rank = top ? rankOf(top) : -2;
	const others = pool.filter((c) => c.art !== top?.art);
	const pick = (list, not) => {
		const free = list.filter((c) => c.art !== not?.art);
		const from = free.length ? free : list;
		return from[Math.floor(random() * from.length)] ?? null;
	};
	if (rank >= 1) {
		const floor = Math.min(...others.map((c) => c.rank ?? -1));
		const low = others.filter((c) => (c.rank ?? -1) === floor);
		const lean = pick(low);
		return {
			lean,
			far: pick(low, lean)
		};
	}
	const better = others.filter((c) => (c.rank ?? -1) > rank);
	const peak = Math.max(...better.map((c) => c.rank ?? -1));
	return {
		lean: rareCell(),
		far: pick(better.filter((c) => (c.rank ?? -1) === peak))
	};
}
function reelAt(ms, spin) {
	const goal = spin.cells + spin.rest;
	if (ms <= 0) return 0;
	if (ms >= spin.ms) return goal;
	const mainMs = spin.ms - spin.creepMs;
	const far = goal - spin.creep;
	const speed = spin.creep * spin.creepPower / spin.creepMs;
	if (ms < mainMs) return speed * ms + (far - speed * mainMs) * (1 - Math.pow(1 - ms / mainMs, spin.power));
	return far + spin.creep * (1 - Math.pow(1 - (ms - mainMs) / spin.creepMs, spin.creepPower));
}
var RARE_SYMBOL, RARE_RANK, RARE_CHANCE, BLANK_SYMBOL, MISS_SYMBOL, CASE_ODDS, LEAD, SETTLE_MS, EDGE_CHANCE, EDGE_MAX, EDGE_SPREAD, CENTRE_MAX, rankOf, rareCell, plainCell, prizeCell, mystery, sideOf, spinEnd;
function init_spin() {
	return (init_spin = __esmMin((() => {
		RARE_SYMBOL = "★";
		RARE_RANK = 3;
		RARE_CHANCE = .015;
		BLANK_SYMBOL = "?";
		MISS_SYMBOL = "✕";
		CASE_ODDS = [
			[.74, -1],
			[.93, 0],
			[.985, 1],
			[1, 2]
		];
		LEAD = 5;
		SETTLE_MS = 280;
		EDGE_CHANCE = .9;
		EDGE_MAX = .475;
		EDGE_SPREAD = .08;
		CENTRE_MAX = .25;
		rankOf = (p) => typeof p.rank === "number" ? p.rank : p.chase ? 2 : -1;
		rareCell = () => ({
			symbol: "★",
			hot: true,
			rank: 3
		});
		plainCell = (pool, random) => pool[Math.floor(random() * pool.length)] ?? {
			symbol: "?",
			rank: rollRank(random)
		};
		prizeCell = (p) => p ? p.art ? {
			art: p.art,
			rank: rankOf(p)
		} : {
			symbol: "?",
			rank: rankOf(p)
		} : {
			symbol: "✕",
			rank: -1
		};
		mystery = (p) => !!p && (rankOf(p) >= 2 || !!p.chase);
		sideOf = (spin) => spin.rest < 0 ? -1 : 1;
		spinEnd = (spin) => spin.ms + 280;
	})))();
}

function planOf(prizes, decoys, seed) {
	const random = rng(seed);
	const order = ranked(prizes);
	const pool = poolOf([...decoys, ...prizes.map((p) => ({
		art: p.art ?? "",
		rank: p.rank
	}))], random);
	const top = order[0] ?? null;
	const spin = reelSpin(random);
	return {
		order,
		spin,
		strip: stripOf(mystery(top) ? rareCell() : prizeCell(top), spin, pool, random, besideOf(top, pool, random), top?.art),
		at: 5 + spin.cells
	};
}
function CellView({ cell, won }) {
	return u("span", {
		class: "ef-cs-cell",
		"data-hot": cell.hot ? "" : void 0,
		"data-won": won ? "" : void 0,
		"data-rank": rankAttr(cell.rank),
		children: cell.art ? u("img", {
			src: cell.art,
			alt: "",
			draggable: false
		}) : u("b", { children: cell.symbol })
	});
}
function previewPlay(seed, reroll, real = []) {
	const random = rng(seed);
	const icon = (id) => `/lol-game-data/assets/v1/champion-icons/${id}.png`;
	const pick = () => PREVIEW_ICONS[Math.floor(random() * PREVIEW_ICONS.length)] ?? 1;
	const drawn = real[Math.floor(random() * real.length)];
	const prize = drawn && typeof drawn !== "string" ? drawn : {
		art: icon(pick()),
		rank: PREVIEW_RANKS[Math.floor(random() * PREVIEW_RANKS.length)] ?? -1
	};
	const shard = () => {
		const from = real[Math.floor(random() * real.length)];
		return from ? typeof from === "string" ? from : from.art : icon(pick());
	};
	return {
		prizes: [{
			name: t("csPreviewPrize"),
			art: prize.art,
			rank: prize.rank
		}],
		stake: reroll ? [
			shard(),
			shard(),
			shard()
		] : [],
		decoys: real.length ? real : PREVIEW_ICONS.map(icon),
		chest: reroll ? void 0 : PREVIEW_CHEST
	};
}
function CaseOpening({ title, name, chest, prizes, stake = [], decoys = [], volume = 0, seed, note, onClose }) {
	const plan = b(() => planOf(prizes, decoys, seed ?? Date.now()), []);
	const sound = b(() => new ReelSound(volume), []);
	const [phase, setPhase] = d("open");
	const [stopped, setStopped] = d(false);
	const belt = T(null);
	const button = T(null);
	const shown = phase === "reveal";
	const top = plan.order[0] ?? null;
	const skip = () => {
		if (!shown) setPhase("reveal");
	};
	useEscape(() => shown ? onClose() : skip());
	A(() => () => sound.close(), []);
	A(() => {
		if (phase !== "open") return;
		const id = setTimeout(() => {
			sound.open();
			setPhase("roll");
		}, 800);
		return () => clearTimeout(id);
	}, [phase]);
	A(() => {
		if (phase !== "roll") return;
		const { spin } = plan;
		const halt = setTimeout(() => {
			sound.stop();
			setStopped(true);
		}, spin.ms);
		const end = setTimeout(() => setPhase("reveal"), spinEnd(spin) + 900);
		const timers = () => {
			clearTimeout(halt);
			clearTimeout(end);
		};
		if (typeof requestAnimationFrame !== "function") return timers;
		const t0 = performance.now();
		let last = -1;
		let frame = 0;
		const place = (now) => {
			const ms = Math.max(0, now - t0);
			const p = reelAt(ms, spin);
			const el = belt.current;
			if (el) {
				el.style.setProperty("--ef-cs-p", (5 + p).toFixed(4));
				el.parentElement?.toggleAttribute("data-fast", ms < spin.ms * FAST_UNTIL);
			}
			const cell = Math.floor(p + .5);
			if (cell !== last) {
				if (last >= 0 && ms < spin.ms) sound.tick(now, Math.min(1, ms / spin.ms) ** 2);
				last = cell;
			}
			if (ms < spin.ms) frame = requestAnimationFrame(place);
		};
		frame = requestAnimationFrame(place);
		return () => {
			cancelAnimationFrame(frame);
			timers();
		};
	}, [phase]);
	A(() => {
		if (!shown) return;
		const el = belt.current;
		if (el) {
			el.style.setProperty("--ef-cs-p", String(plan.at));
			el.parentElement?.removeAttribute("data-fast");
		}
		setStopped(true);
		sound.reveal(top ? rankOf(top) : null);
		button.current?.focus();
	}, [shown]);
	const body = u("div", {
		class: "rlc-veil ef-case",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": title,
		"data-phase": phase,
		onClick: shown ? void 0 : skip,
		children: [u("div", {
			class: "ef-cs-box",
			children: [u("header", {
				class: "ef-cs-head",
				children: [u("span", {
					class: "ef-cs-source",
					"aria-hidden": "true",
					children: stake.length ? stake.slice(0, 3).map((art, i) => u("span", {
						class: "ef-cs-shard",
						children: art ? u("img", {
							src: art,
							alt: "",
							draggable: false
						}) : null
					}, i)) : chest ? u("img", {
						class: "ef-cs-crate",
						src: chest,
						alt: "",
						draggable: false
					}) : null
				}), u("span", {
					class: "ef-cs-name",
					children: [u("small", { children: note ?? t(stake.length ? "csRerolling" : "csOpening") }), u("b", { children: name ?? title })]
				})]
			}), u("div", {
				class: "ef-cs-window",
				"aria-hidden": "true",
				children: [u("div", {
					class: "ef-cs-track",
					"data-stopped": stopped ? "" : void 0,
					children: u("div", {
						class: "ef-cs-belt",
						ref: belt,
						style: { "--ef-cs-p": String(5) },
						children: plan.strip.map((cell, n) => {
							const won = n === plan.at;
							return u(CellView, {
								cell: won && shown ? prizeCell(top) : cell,
								won: won && stopped
							}, n);
						})
					})
				}), u("i", { class: "ef-cs-needle" })]
			})]
		}), shown ? u("div", {
			class: "ef-cs-reveal",
			children: [
				u("h2", {
					class: "ef-cs-title",
					children: title
				}),
				plan.order.length ? u("div", {
					class: "ef-cs-tray",
					"data-count": plan.order.length > 4 ? "many" : String(plan.order.length),
					children: plan.order.map((p, i) => u("div", {
						class: "ef-cs-prize",
						"data-rank": rankAttr(rankOf(p)),
						style: { "--ef-cs-n": String(Math.min(i, 12)) },
						children: [p.art ? u("img", {
							src: p.art,
							alt: "",
							draggable: false
						}) : u("span", {
							class: "ef-cs-noart",
							"aria-hidden": "true"
						}), u("span", { children: [p.name, p.count && p.count > 1 ? ` ×${p.count}` : ""] })]
					}, i))
				}) : u("p", {
					class: "ef-cs-empty",
					children: t("lootRevealEmpty")
				}),
				u("button", {
					ref: button,
					type: "button",
					class: "rlc-button",
					"data-variant": "primary",
					onClick: onClose,
					children: t("csContinue")
				})
			]
		}) : u("small", {
			class: "ef-cs-hint",
			children: t("csSkip")
		})]
	});
	const root = document.getElementById("rlc-root");
	return root ? W(body, root) : body;
}
var FAST_UNTIL, rankAttr, PREVIEW_ICONS, PREVIEW_CHEST, PREVIEW_RANKS;
function init_CaseOpening() {
	return (init_CaseOpening = __esmMin((() => {
		init_preact();
		init_hooks();
		init_i18n();
		init_useEscape();
		init_reelSound();
		init_spin();
		init_jsxRuntime();
		FAST_UNTIL = .25;
		rankAttr = (rank) => typeof rank === "number" ? String(Math.max(-1, rank)) : void 0;
		PREVIEW_ICONS = [
			1,
			22,
			51,
			81,
			84,
			99,
			103,
			157,
			202,
			222,
			236,
			412
		];
		PREVIEW_CHEST = "/lol-game-data/assets/ASSETS/Loot/chest_generic.png";
		PREVIEW_RANKS = [
			2,
			1,
			0,
			-1,
			-1,
			-1
		];
	})))();
}

function start(a) {
	try {
		const p = a.play();
		if (p && typeof p.catch === "function") p.catch(() => {});
	} catch {
		return;
	}
}
function fadeOut(a, ms) {
	const from = a.volume;
	const steps = Math.max(1, Math.round(ms / STEP_MS$1));
	let n = 0;
	const id = setInterval(() => {
		n++;
		a.volume = Math.max(0, from * (1 - n / steps));
		if (n < steps) return;
		clearInterval(id);
		try {
			a.pause();
		} catch {
			return;
		}
	}, STEP_MS$1);
}
function useMatchFoundMusic(response, audio) {
	const music = T(null);
	const volume = matchFoundVolume(audio);
	A(() => {
		if (volume <= 0) return;
		const a = new Audio(asset(MATCH_FOUND_MUSIC));
		a.volume = volume;
		music.current = a;
		start(a);
		return () => {
			if (music.current !== a) return;
			music.current = null;
			fadeOut(a, FADE_MS);
		};
	}, []);
	A(() => {
		if (music.current) music.current.volume = volume;
	}, [volume]);
	A(() => {
		const a = music.current;
		if (response !== "Declined" || !a) return;
		music.current = null;
		fadeOut(a, 400);
	}, [response]);
}
var MATCH_FOUND_MUSIC, FADE_MS, DECLINE_FADE_MS, STEP_MS$1, matchFoundVolume;
function init_readyCheckMusic() {
	return (init_readyCheckMusic = __esmMin((() => {
		init_hooks();
		init_sound();
		init_assets();
		MATCH_FOUND_MUSIC = "audio/match-found.ogg";
		FADE_MS = 1200;
		DECLINE_FADE_MS = 400;
		STEP_MS$1 = 50;
		matchFoundVolume = (audio) => Math.max(0, Math.min(1, audio ? sfxVolume(audio) : 1));
	})))();
}

function addReport(r) {
	const lines = r.added ? [`Added ${r.added} ${r.added === 1 ? "track" : "tracks"}.`] : [];
	for (const { name, why, detail } of r.refused.slice(0, SHOWN_REFUSALS)) lines.push(`${name}: ${WHY[why]}${detail ? ` (${detail})` : ""}.`);
	if (r.refused.length > SHOWN_REFUSALS) lines.push(`${r.refused.length - SHOWN_REFUSALS} more not added.`);
	return lines;
}
function Radio({ lcu }) {
	const doc = lcu.audioSettings.value.data;
	const { view, muted, setMuted } = useClientAudio(doc);
	const track = currentTrack();
	const mode = prefs.value.radioMode;
	const [clock, setClock] = d(radioClock.read());
	const list = playlist();
	const on = onAir();
	const picker = T(null);
	const [busy, setBusy] = d(false);
	const [report, setReport] = d([]);
	const durable = libraryDurable.value;
	const onPick = async (input) => {
		const files = [...input.files ?? []];
		input.value = "";
		if (!files.length || busy) return;
		setBusy(true);
		setReport([]);
		try {
			setReport(addReport(await addFiles(files)));
		} finally {
			setBusy(false);
		}
	};
	A(() => {
		setClock(radioClock.read());
		const id = setInterval(() => setClock(radioClock.read()), 500);
		return () => clearInterval(id);
	}, [track.id]);
	const status = musicStatus(view);
	const yielding = spotifyOnAir();
	const live = !!clock && !muted && !yielding;
	const share = clock ? Math.min(1, clock.at / clock.duration) : 0;
	return u("div", {
		class: "ef-ops-radio",
		children: [u("div", {
			class: "ef-radio-side",
			children: [u("section", {
				class: "ef-deck-card ef-radio-now",
				"data-live": live ? "true" : void 0,
				children: [
					u("p", {
						class: "ef-deck-head",
						children: u("span", { children: `NOW PLAYING  //  ${live ? "ON AIR" : muted ? "MUTED" : yielding ? "PAUSED FOR SPOTIFY" : "STANDBY"}` })
					}),
					u("div", {
						class: "ef-radio-title",
						children: [u("span", {
							class: "ef-mu-eq",
							"aria-hidden": "true",
							children: [
								u("i", {}),
								u("i", {}),
								u("i", {}),
								u("i", {})
							]
						}), u("div", { children: [u("b", { children: track.title }), u("small", { children: `${track.album} · ${track.artists}` })] })]
					}),
					u("div", {
						class: "ef-radio-progress",
						children: [u("span", {
							class: "ef-deck-bar",
							"aria-hidden": "true",
							children: u("i", { style: { width: `${Math.round(share * 1e3) / 10}%` } })
						}), u("small", { children: clock ? `${minutes(clock.at)} / ${minutes(clock.duration)}` : `— / ${minutes(track.seconds)}` })]
					}),
					u("div", {
						class: "ef-radio-controls",
						children: [
							u("button", {
								type: "button",
								class: "ef-deck-link",
								"aria-label": "Previous track",
								onClick: () => skip(-1),
								children: "‹ PREV"
							}),
							u("button", {
								type: "button",
								class: "ef-deck-link",
								"data-on": muted ? "true" : void 0,
								"aria-pressed": muted,
								onClick: () => setMuted(!muted),
								children: muted ? "UNMUTE" : "MUTE"
							}),
							u("button", {
								type: "button",
								class: "ef-deck-link",
								"aria-label": "Next track",
								onClick: () => skip(1),
								children: "NEXT ›"
							}),
							u("span", {
								class: "ef-radio-modes",
								role: "group",
								"aria-label": "Play mode",
								children: RADIO_MODES.map(([m, label]) => u("button", {
									type: "button",
									"aria-pressed": m === mode,
									onClick: () => setPrefs({ radioMode: m }),
									children: label
								}, m))
							})
						]
					}),
					u("div", {
						class: "ef-radio-levels",
						children: [u(AudioLevels, {
							doc,
							prefix: "radio"
						}), u("p", {
							class: "ef-ops-note",
							children: `Output ${status === "MUTED" || status === "CLIENT MUTED" ? status.toLowerCase() : status}. Plays on every screen, drops to 20% in the background and stops for champ select and games.`
						})]
					})
				]
			}), u(SpotifyDeck, {})]
		}), u("section", {
			class: "ef-deck-card ef-radio-list",
			children: [
				u("p", {
					class: "ef-deck-head",
					children: [u("span", { children: on.length === list.length ? `TRACKLIST  //  ${list.length} TRACKS` : `TRACKLIST  //  ${on.length} OF ${list.length} ON` }), u("button", {
						type: "button",
						class: "ef-deck-link ef-radio-add",
						disabled: busy,
						onClick: () => picker.current?.click(),
						children: busy ? "ADDING…" : "+ ADD MUSIC"
					})]
				}),
				u("input", {
					ref: picker,
					type: "file",
					accept: AUDIO_FILES,
					multiple: true,
					hidden: true,
					"aria-label": "Add music files",
					onChange: (e) => void onPick(e.currentTarget)
				}),
				u("ol", { children: list.map((t, i) => u("li", {
					"data-user": t.user ? "true" : void 0,
					"data-off": on.includes(t) ? void 0 : "true",
					children: [
						u("input", {
							type: "checkbox",
							class: "ef-radio-mark",
							"aria-label": `Play ${t.title}`,
							title: on.includes(t) ? on.length === 1 ? "At least one track stays on" : "Leave this track out" : "Play this track",
							checked: on.includes(t),
							disabled: on.length === 1 && on.includes(t),
							onChange: (e) => setTrackOn(t.id, e.currentTarget.checked)
						}),
						u("button", {
							type: "button",
							class: "ef-radio-row",
							"aria-current": t.id === track.id ? "true" : void 0,
							onClick: () => playTrack(t.id),
							children: [
								u("small", { children: two(i + 1) }),
								u("span", { children: [u("b", { children: t.title }), u("em", { children: t.user ? `${t.album} · ${t.artists}` : t.album })] }),
								u("time", { children: t.seconds ? minutes(t.seconds) : "—" })
							]
						}),
						t.user ? u("button", {
							type: "button",
							class: "ef-radio-drop",
							"aria-label": `Remove ${t.title}`,
							title: "Remove from the list",
							onClick: () => void removeTrack(t.id),
							children: "×"
						}) : null
					]
				}, t.id)) }),
				u("p", {
					class: "ef-ops-note ef-radio-report",
					role: "status",
					children: report.length ? [...report, ...durable ? [] : [NOT_KEPT]].join("\n") : `Only ticked tracks play. + ADD MUSIC puts your own audio files in the list. ${durable ? KEPT : NOT_KEPT}`
				}),
				u("p", {
					class: "ef-ops-note",
					children: `Arknights: Endfield soundtrack by ${RADIO_ARTIST}.`
				})
			]
		})]
	});
}
var RADIO_TICK_MS, SHOWN_REFUSALS, KEPT, NOT_KEPT, WHY;
function init_Radio() {
	return (init_Radio = __esmMin((() => {
		init_hooks();
		init_prefs$1();
		init_spotify();
		init_format();
		init_MusicTool();
		init_radio();
		init_SpotifyDeck();
		init_radioLibrary();
		init_jsxRuntime();
		RADIO_TICK_MS = 500;
		SHOWN_REFUSALS = 3;
		KEPT = "They are kept on this PC and stay after a restart.";
		NOT_KEPT = "This client can't keep added tracks: they last until it closes.";
		WHY = {
			type: "not an audio file",
			size: `larger than ${Math.round(MAX_TRACK_BYTES / 1024 / 1024)} MB`,
			length: `longer than ${Math.round(600 / 60)} minutes`,
			unreadable: "the client can't play this format (use MP3, OGG, WAV, FLAC or WebM)",
			full: `the list is full (${50} tracks of your own)`,
			save: "could not be saved"
		};
	})))();
}

function Replays({ lcu }) {
	const puuid = lcu.currentSummoner.value.data?.puuid;
	const [games, setGames] = d(null);
	const [folder, setFolder] = d(null);
	const [names, setNames] = d(new Map());
	A(() => {
		let live = true;
		getJson("/lol-replays/v1/rofls/path").then((p) => live && setFolder(typeof p === "string" ? p : null));
		championNames().then((n) => live && setNames(n));
		return () => void (live = false);
	}, []);
	A(() => {
		if (!puuid) return;
		let live = true;
		getJson(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=0&endIndex=19`).then((r) => live && setGames(r?.games?.games ?? []));
		return () => void (live = false);
	}, [puuid]);
	if (!puuid || !games) return u(Scan, { label: "SCANNING" });
	const byId = new Map(games.map((g) => [g.gameId, g]));
	const ops = operations(games, puuid);
	const queueOf = (id) => lcu.queues.value.data?.find((q) => q.id === id);
	return u("div", {
		class: "ef-ops-replays",
		children: [
			u("p", {
				class: "ef-ops-folder",
				children: [u("small", { children: "REPLAY FOLDER" }), u("span", { children: folder ?? "—" })]
			}),
			!ops.length ? u("p", {
				class: "ef-deck-empty",
				children: "NO OPERATIONS ON RECORD"
			}) : u("ol", {
				class: "ef-ops-rows ef-ops-replay-rows",
				children: ops.map((op) => {
					const g = byId.get(op.id);
					const queue = queueOf(op.queueId);
					const result = op.remake ? "remake" : op.win ? "victory" : "defeat";
					return u("li", {
						"data-result": result,
						children: [
							u("time", { children: when(op.at) }),
							u("img", {
								src: champIcon(op.champ),
								alt: ""
							}),
							u("span", {
								class: "ef-ops-name",
								children: [u("b", { children: names.get(op.champ) ?? "" }), u("small", { children: queue ? queueLabel(queue) : "" })]
							}),
							u("span", {
								class: "ef-ops-res",
								children: result.toUpperCase()
							}),
							u("span", {
								class: "ef-ops-num",
								children: `${op.k}/${op.d}/${op.a}`
							}),
							u("span", {
								class: "ef-ops-num",
								children: clock(op.seconds)
							}),
							u(ReplayButton, {
								game: {
									gameId: g.gameId,
									queueId: g.queueId,
									gameType: g.gameType ?? "",
									gameVersion: g.gameVersion,
									gameCreation: g.gameCreation,
									gameDuration: g.gameDuration
								},
								where: "match-history"
							})
						]
					}, op.id);
				})
			}),
			u("p", {
				class: "ef-ops-note",
				children: "Riot keeps replays for the current patch only; older games show as expired or incompatible."
			})
		]
	});
}
var MONTHS$2, when;
function init_Replays() {
	return (init_Replays = __esmMin((() => {
		init_hooks();
		init_queues();
		init_data$1();
		init_ReplayButton();
		init_format();
		init_Dossier();
		init_Deck();
		init_deckData();
		init_jsxRuntime();
		MONTHS$2 = [
			"JAN",
			"FEB",
			"MAR",
			"APR",
			"MAY",
			"JUN",
			"JUL",
			"AUG",
			"SEP",
			"OCT",
			"NOV",
			"DEC"
		];
		when = (ms) => {
			const d = new Date(ms);
			return `${two(d.getDate())} ${MONTHS$2[d.getMonth()]}  ${two(d.getHours())}:${two(d.getMinutes())}`;
		};
	})))();
}

function dayStart(ms) {
	return startOfDay(ms);
}
function addDays(ms, days) {
	const d = new Date(ms);
	d.setDate(d.getDate() + days);
	return startOfDay(d.getTime());
}
function gameLp(log, op, next) {
	const q = RANKED_QUEUE[op.queueId];
	if (!q || op.remake) return null;
	const marks = log.filter((m) => m.q === q);
	const before = lastBefore(marks, op.at);
	const after = firstAfter(marks, op.at + op.seconds * 1e3);
	if (!before || !after) return null;
	if (next && after.t > next.at) return null;
	return after.v - before.v;
}
function dayLp(log, q, start, now = Date.now()) {
	const end = Math.min(addDays(start, 1), now + 1);
	const marks = log.filter((m) => m.q === q);
	const last = lastBefore(marks, end - 1);
	if (!last || last.t < start) return null;
	const base = lastBefore(marks, start - 1) ?? marks.filter((m) => m.t >= start).sort((a, b) => a.t - b.t)[0];
	return last.v - base.v;
}
function week(ops, log, q, now = Date.now(), days = 7) {
	const today = dayStart(now);
	const list = counted(ops);
	return Array.from({ length: days }, (_, i) => {
		const start = addDays(today, -i);
		const end = addDays(start, 1);
		const games = list.filter((o) => o.at >= start && o.at < end);
		const wins = games.filter((o) => o.win).length;
		return {
			start,
			games: games.length,
			wins,
			losses: games.length - wins,
			seconds: games.reduce((t, o) => t + o.seconds, 0),
			lp: q ? dayLp(log, q, start, now) : null
		};
	});
}
function sessionRows(ops, log, now = Date.now()) {
	const from = dayStart(now);
	return ops.map((op, i) => ({
		op,
		lp: gameLp(log, op, i > 0 ? ops[i - 1] : null)
	})).filter((r) => r.op.at >= from);
}
function squadGame(detail, puuid) {
	if (!detail?.participants?.length) return null;
	const pid = detail.participantIdentities?.find((p) => p.player?.puuid === puuid)?.participantId;
	const me = detail.participants.find((p) => p.participantId === pid);
	if (!me) return null;
	const team = me.teamId;
	const mates = detail.participants.filter((p) => p.participantId !== pid && p.teamId === team).map((p) => {
		const who = detail.participantIdentities.find((i) => i.participantId === p.participantId)?.player;
		return {
			puuid: who?.puuid ?? "",
			champ: p.championId,
			name: who?.gameName ?? "",
			tag: who?.tagLine ?? ""
		};
	}).filter((m) => m.puuid);
	const stats = me.stats;
	const n = (key) => Number(stats?.[key] ?? 0);
	return {
		id: detail.gameId,
		at: detail.gameCreation ?? 0,
		win: stats?.win === true,
		remake: (detail.gameDuration ?? 0) < 300,
		queueId: detail.queueId,
		champ: me.championId,
		k: n("kills"),
		d: n("deaths"),
		a: n("assists"),
		mates,
		origin: "client"
	};
}
function readSquadCache() {
	const raw = readSetting(SQUAD_CACHE_KEY, []);
	return Array.isArray(raw) ? raw.filter(isSquadGame) : [];
}
function writeSquadCache(games) {
	const byId = new Map();
	for (const g of games) byId.set(g.id, g);
	const kept = [...byId.values()].sort((a, b) => b.at - a.at).slice(0, 150);
	writeSetting(SQUAD_CACHE_KEY, kept);
	return kept;
}
function friendMatcher(friends) {
	const byPuuid = new Map(friends.filter((f) => f.puuid).map((f) => [f.puuid, f]));
	const byRiot = new Map();
	for (const f of friends) {
		const key = riotKey(f.gameName || f.name, f.gameTag);
		if (key) byRiot.set(key, f);
	}
	return (m) => byPuuid.get(m.puuid) ?? byRiot.get(riotKey(m.name, m.tag)) ?? null;
}
function mergeSquad(opgg, local) {
	if (!opgg?.length) return local;
	const newest = Math.max(...opgg.map((g) => g.at));
	return [...local.filter((g) => g.at > newest + MERGE_SLACK_MS), ...opgg].sort((a, b) => b.at - a.at);
}
function tally(games, who) {
	const rows = new Map();
	for (const g of games) {
		if (g.remake) continue;
		for (const m of g.mates) {
			const w = who(m, g);
			if (!w) continue;
			const row = rows.get(w.key) ?? {
				...w,
				games: 0,
				wins: 0,
				rate: 0,
				last: 0,
				champs: [],
				kda: 0,
				queue: null,
				k: 0,
				d: 0,
				a: 0,
				champCount: new Map(),
				queues: new Map()
			};
			if (!row.name && w.name) Object.assign(row, {
				name: w.name,
				tag: w.tag
			});
			if (!row.lcuPuuid && w.lcuPuuid) row.lcuPuuid = w.lcuPuuid;
			row.games++;
			row.wins += g.win ? 1 : 0;
			row.last = Math.max(row.last, g.at);
			row.k += g.k;
			row.d += g.d;
			row.a += g.a;
			row.champCount.set(m.champ, (row.champCount.get(m.champ) ?? 0) + 1);
			row.queues.set(g.queueId, (row.queues.get(g.queueId) ?? 0) + 1);
			rows.set(w.key, row);
		}
	}
	return [...rows.values()].map(({ k, d, a, champCount, queues, ...r }) => ({
		...r,
		rate: Math.round(r.wins / r.games * 100),
		kda: (k + a) / Math.max(1, d),
		queue: topOf(queues),
		champs: [...champCount.entries()].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([c]) => c)
	})).sort((a, b) => b.games - a.games || b.rate - a.rate || b.last - a.last);
}
function squadOf(games, friends) {
	const match = friendMatcher(friends);
	return tally(games, (m) => {
		const f = match(m);
		return f ? {
			key: f.puuid,
			lcuPuuid: f.puuid,
			name: f.gameName || f.name || "",
			tag: f.gameTag ?? "",
			icon: f.icon ?? null,
			availability: f.availability ?? "offline",
			friend: true
		} : null;
	});
}
function alliesOf(games, friends, self, min = 3) {
	const match = friendMatcher(friends);
	return tally(games, (m, g) => {
		if (m.puuid === self || match(m)) return null;
		const client = g.origin !== "opgg";
		return {
			key: riotKey(m.name, m.tag) || m.puuid,
			lcuPuuid: client ? m.puuid : null,
			name: m.name ?? "",
			tag: m.tag ?? "",
			icon: null,
			availability: "unknown",
			friend: false
		};
	}).filter((r) => r.games >= min);
}
async function pool(items, limit, run) {
	const out = new Array(items.length);
	let next = 0;
	const worker = async () => {
		while (next < items.length) {
			const i = next++;
			out[i] = await run(items[i]);
		}
	};
	await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
	return out;
}
var WEEK_DAYS, SQUAD_CACHE_KEY, ALLY_MIN_GAMES, MERGE_SLACK_MS, SQUAD_CACHE_SIZE, RANKED_QUEUE, lastBefore, firstAfter, isSquadGame, riotKey, topOf, soloRecord;
function init_opsData() {
	return (init_opsData = __esmMin((() => {
		init_deckData();
		WEEK_DAYS = 7;
		SQUAD_CACHE_KEY = "endfield-reimagined.squad-games.v2";
		ALLY_MIN_GAMES = 3;
		MERGE_SLACK_MS = 6e4;
		SQUAD_CACHE_SIZE = 150;
		RANKED_QUEUE = {
			420: "RANKED_SOLO_5x5",
			440: "RANKED_FLEX_SR"
		};
		lastBefore = (marks, t) => {
			let hit = null;
			for (const m of marks) if (m.t <= t && (!hit || m.t >= hit.t)) hit = m;
			return hit;
		};
		firstAfter = (marks, t) => {
			let hit = null;
			for (const m of marks) if (m.t >= t && (!hit || m.t < hit.t)) hit = m;
			return hit;
		};
		isSquadGame = (g) => !!g && (typeof g.id === "number" || typeof g.id === "string") && typeof g.k === "number" && Array.isArray(g.mates);
		riotKey = (name, tag) => name && tag ? `${name}#${tag}`.trim().toLowerCase() : "";
		topOf = (counts) => [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
		soloRecord = (games, friends) => {
			const match = friendMatcher(friends);
			const solo = games.filter((g) => !g.remake && !g.mates.some((m) => match(m)));
			const wins = solo.filter((g) => g.win).length;
			return {
				games: solo.length,
				wins,
				rate: solo.length ? Math.round(wins / solo.length * 100) : null
			};
		};
	})))();
}

function dayName(start, now) {
	const today = dayStart(now);
	if (start === today) return "TODAY";
	if (start === addDays(today, -1)) return "YESTERDAY";
	const d = new Date(start);
	return `${DAYS[d.getDay()]} ${two(d.getDate())} ${MONTHS$1[d.getMonth()]}`;
}
function Session({ lcu, now = Date.now }) {
	const puuid = lcu.currentSummoner.value.data?.puuid;
	const [games, setGames] = d(void 0);
	const [stats, setStats] = d(void 0);
	const [log, setLog] = d(readLpLog);
	const [names, setNames] = d(new Map());
	A(() => {
		let live = true;
		getJson("/lol-ranked/v1/current-ranked-stats").then((s) => {
			if (!live) return;
			setStats(s);
			setLog(recordLp(s, now()));
		});
		championNames().then((n) => live && setNames(n));
		return () => void (live = false);
	}, []);
	A(() => {
		if (!puuid) return;
		let live = true;
		getJson(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=0&endIndex=${50 - 1}`).then((r) => live && setGames(r?.games?.games ?? null));
		return () => void (live = false);
	}, [puuid]);
	if (!puuid || games === void 0) return u(Scan, { label: "SCANNING" });
	const at = now();
	const ops = operations(games, puuid);
	const today = todayOf(ops, at);
	const streak = streakOf(ops);
	const main = DECK_QUEUES.find((q) => stats?.queueMap?.[q]?.tier && stats.queueMap[q].tier !== "NONE") ?? null;
	const lp = main ? lpToday(log, main, at) : null;
	const rows = sessionRows(ops, log, at);
	const counted_ = counted(rows.map((r) => r.op));
	const kda = counted_.length ? kdaOf(counted_.reduce((t, o) => ({
		k: t.k + o.k,
		d: t.d + o.d,
		a: t.a + o.a
	}), {
		k: 0,
		d: 0,
		a: 0
	})) : null;
	const days = week(ops, log, main, at);
	const maxGames = Math.max(1, ...days.map((d) => d.games));
	const champs = recentChamps(rows.map((r) => r.op), 4);
	const queueOf = (id) => lcu.queues.value.data?.find((q) => q.id === id);
	return u("div", {
		class: "ef-ops-session",
		children: [u("section", {
			class: "ef-deck-card ef-ops-summary",
			children: [u("dl", {
				class: "ef-deck-stats",
				children: [
					u("div", { children: [u("dt", { children: "GAMES" }), u("dd", { children: today.games })] }),
					u("div", { children: [u("dt", { children: "RECORD" }), u("dd", { children: `${today.wins}W ${today.losses}L` })] }),
					u("div", { children: [u("dt", { children: "WIN RATE" }), u("dd", { children: today.games ? `${Math.round(today.wins / today.games * 100)}%` : "—" })] }),
					u("div", { children: [u("dt", { children: main ? `LP · ${QUEUE_NAME[main]}` : "LP" }), u("dd", {
						"data-sign": lp ? lp > 0 ? "up" : "down" : void 0,
						children: lp === null ? "—" : signed(lp)
					})] }),
					u("div", { children: [u("dt", { children: "KDA" }), u("dd", { children: kda === null ? "—" : dec(kda, 2) })] }),
					u("div", { children: [u("dt", { children: "TIME" }), u("dd", { children: today.games ? playTime(today.seconds) : "—" })] })
				]
			}), streak && streak.count >= 2 ? u("p", {
				class: "ef-deck-streak",
				"data-win": streak.win ? "true" : "false",
				children: `${streak.count} ${streak.win ? "WINS" : "LOSSES"} IN A ROW${!streak.win && streak.count >= 3 ? "  //  TAKE A BREAK" : ""}`
			}) : null]
		}), u("div", {
			class: "ef-ops-cols",
			children: [u("section", {
				class: "ef-deck-card ef-ops-games",
				children: [
					u("p", {
						class: "ef-deck-head",
						children: u("span", { children: "TODAY  //  OPERATIONS" })
					}),
					!rows.length ? u("p", {
						class: "ef-deck-empty",
						children: "NO OPERATIONS YET TODAY"
					}) : u("ol", {
						class: "ef-ops-rows",
						children: rows.map(({ op, lp: delta }) => {
							const queue = queueOf(op.queueId);
							const result = op.remake ? "remake" : op.win ? "victory" : "defeat";
							return u("li", {
								"data-result": result,
								children: [
									u("time", { children: hhmm(op.at) }),
									u("img", {
										src: champIcon(op.champ),
										alt: ""
									}),
									u("span", {
										class: "ef-ops-name",
										children: [u("b", { children: names.get(op.champ) ?? "" }), u("small", { children: queue ? queueLabel(queue) : "" })]
									}),
									u("span", {
										class: "ef-ops-res",
										children: result.toUpperCase()
									}),
									u("span", {
										class: "ef-ops-num",
										children: `${op.k}/${op.d}/${op.a}`
									}),
									u("span", {
										class: "ef-ops-num",
										children: playTime(op.seconds)
									}),
									u("span", {
										class: "ef-ops-lp",
										"data-sign": delta ? delta > 0 ? "up" : "down" : void 0,
										children: delta === null ? "" : `${signed(delta)} LP`
									})
								]
							}, op.id);
						})
					}),
					champs.length ? u("ul", {
						class: "ef-deck-champs",
						children: champs.map((c) => u("li", { children: [
							u("img", {
								src: champIcon(c.id),
								alt: ""
							}),
							u("b", { children: names.get(c.id) ?? "" }),
							u("span", { children: `${c.games} ${c.games === 1 ? "GAME" : "GAMES"} · ${c.rate}% · KDA ${dec(c.kda, 1)}` })
						] }, c.id))
					}) : null
				]
			}), u("section", {
				class: "ef-deck-card ef-ops-week",
				children: [
					u("p", {
						class: "ef-deck-head",
						children: u("span", { children: "LAST 7 DAYS" })
					}),
					u("ol", {
						class: "ef-ops-days",
						children: days.map((d) => u("li", {
							"data-empty": d.games ? void 0 : "true",
							children: [
								u("span", {
									class: "ef-ops-day",
									children: dayName(d.start, at)
								}),
								u("span", {
									class: "ef-ops-bar",
									"aria-hidden": "true",
									children: [u("i", {
										"data-win": "true",
										style: { width: `${d.wins / maxGames * 100}%` }
									}), u("i", {
										"data-win": "false",
										style: { width: `${d.losses / maxGames * 100}%` }
									})]
								}),
								u("span", {
									class: "ef-ops-num",
									children: d.games ? `${d.wins}W ${d.losses}L` : "—"
								}),
								u("span", {
									class: "ef-ops-lp",
									"data-sign": d.lp ? d.lp > 0 ? "up" : "down" : void 0,
									children: d.lp === null ? "" : `${signed(d.lp)} LP`
								}),
								u("span", {
									class: "ef-ops-num",
									children: d.games ? playTime(d.seconds) : ""
								})
							]
						}, d.start))
					}),
					u("p", {
						class: "ef-ops-note",
						children: "LP per day and per game come from what this client has seen since the Deck started keeping score."
					})
				]
			})]
		})]
	});
}
var QUEUE_NAME, DAYS, MONTHS$1, hhmm;
function init_Session() {
	return (init_Session = __esmMin((() => {
		init_hooks();
		init_queues();
		init_data$1();
		init_format();
		init_Dossier();
		init_Deck();
		init_deckData();
		init_opsData();
		init_jsxRuntime();
		QUEUE_NAME = {
			RANKED_SOLO_5x5: "SOLO/DUO",
			RANKED_FLEX_SR: "FLEX"
		};
		DAYS = [
			"SUN",
			"MON",
			"TUE",
			"WED",
			"THU",
			"FRI",
			"SAT"
		];
		MONTHS$1 = [
			"JAN",
			"FEB",
			"MAR",
			"APR",
			"MAY",
			"JUN",
			"JUL",
			"AUG",
			"SEP",
			"OCT",
			"NOV",
			"DEC"
		];
		hhmm = (ms) => {
			const d = new Date(ms);
			return `${two(d.getHours())}:${two(d.getMinutes())}`;
		};
	})))();
}

async function lookupPuuid(name, tag) {
	if (!name || !tag) return null;
	return (await getJson(`/lol-summoner/v1/alias/lookup?gameName=${encodeURIComponent(name)}&tagLine=${encodeURIComponent(tag)}`))?.puuid || null;
}
function clientLine(c, read) {
	if (c.state === "waiting") return {
		name: "CLIENT",
		state: "loading",
		fill: 0,
		text: "WAITING FOR YOUR ACCOUNT"
	};
	if (c.state === "scanning") return {
		name: "CLIENT",
		state: "loading",
		fill: c.total ? c.done / c.total : 0,
		text: c.total ? `READING ${c.done}/${c.total} GAMES` : "READING MATCH HISTORY"
	};
	if (c.state === "failed") return {
		name: "CLIENT",
		state: "warn",
		fill: 1,
		text: "MATCH HISTORY UNAVAILABLE"
	};
	if (!c.total) return {
		name: "CLIENT",
		state: "warn",
		fill: 1,
		text: "NO GAMES IN THE CLIENT"
	};
	return {
		name: "CLIENT",
		state: c.missed ? "warn" : "done",
		fill: 1,
		text: `LAST ${read} GAMES${c.missed ? ` · ${c.missed} COULD NOT BE READ` : ""}`
	};
}
function opggLine(on, data, load, at) {
	if (!on) return {
		name: "OP.GG",
		state: "off",
		fill: 0,
		text: "OFF · TURN IT ON IN PROFILE"
	};
	if (data === void 0) {
		if (!load?.found) return {
			name: "OP.GG",
			state: "loading",
			fill: 0,
			text: "FINDING YOUR OP.GG PROFILE"
		};
		return {
			name: "OP.GG",
			state: "loading",
			fill: load.pages ? load.page / load.pages : 0,
			text: `PAGE ${load.page}/${load.pages} · ${load.games} GAMES`
		};
	}
	if (!data) return {
		name: "OP.GG",
		state: "warn",
		fill: 1,
		text: "NO DATA · PROFILE NOT FOUND OR OP.GG UNREACHABLE"
	};
	const oldest = data.games.length ? Math.min(...data.games.map((g) => g.at)) : null;
	const head = `${data.games.length} GAMES${oldest ? ` SINCE ${since(oldest)}` : ""}${data.updated ? ` · UPDATED ${ago(data.updated, at)}` : ""}`;
	if (data.end === "cut") return {
		name: "OP.GG",
		state: "warn",
		fill: 1,
		text: `${head} · PAGE ${data.pages + 1} FAILED, OLDER GAMES MISSING`
	};
	return {
		name: "OP.GG",
		state: "done",
		fill: 1,
		text: `${head} · ${data.end === "all" ? "ALL OF THEM" : `LIMIT OF ${data.pages} PAGES · OLDER GAMES NOT LOADED`}`
	};
}
function Sources({ lines }) {
	const loading = lines.some((l) => l.state === "loading");
	return u("section", {
		class: "ef-ops-sources",
		"aria-live": "polite",
		"data-loading": loading ? "true" : void 0,
		children: [lines.map((l) => u("div", {
			class: "ef-ops-src",
			"data-state": l.state,
			children: [
				u("b", { children: l.name }),
				u("span", {
					class: "ef-deck-bar",
					"aria-hidden": "true",
					children: u("i", { style: { width: `${Math.round(Math.min(1, Math.max(0, l.fill)) * 100)}%` } })
				}),
				u("small", { children: l.text })
			]
		}, l.name)), u("p", {
			class: "ef-ops-src-note",
			children: loading ? "MORE DATA LOADING · THE NUMBERS BELOW WILL UPDATE" : "ALL SOURCES LOADED"
		})]
	});
}
function Squad({ lcu, onProfile, now = Date.now }) {
	const puuid = lcu.currentSummoner.value.data?.puuid;
	const useOpgg = profilePrefs().opgg;
	const [local, setLocal] = d(null);
	const [opgg, setOpgg] = d(useOpgg ? void 0 : null);
	const [scan, setScan] = d({
		state: "waiting",
		done: 0,
		total: 0,
		missed: 0
	});
	A(() => {
		if (!puuid) return;
		let live = true;
		setScan({
			state: "scanning",
			done: 0,
			total: 0,
			missed: 0
		});
		(async () => {
			const list = await getJson(`/lol-match-history/v1/products/lol/${encodeURIComponent(puuid)}/matches?begIndex=0&endIndex=${40 - 1}`);
			if (!list) {
				if (live) {
					setScan({
						state: "failed",
						done: 0,
						total: 0,
						missed: 0
					});
					setLocal([]);
				}
				return;
			}
			const ids = (list.games?.games ?? []).map((g) => g.gameId).slice(0, 40);
			const cache = new Map(readSquadCache().map((g) => [g.id, g]));
			const missing = ids.filter((id) => !cache.has(id));
			let done = ids.length - missing.length;
			if (live) setScan({
				state: "scanning",
				done,
				total: ids.length,
				missed: 0
			});
			const fresh = await pool(missing, 4, async (id) => {
				const detail = await getJson(`/lol-match-history/v1/games/${id}`);
				done++;
				if (live) setScan({
					state: "scanning",
					done,
					total: ids.length,
					missed: 0
				});
				return squadGame(detail, puuid);
			});
			const kept = writeSquadCache([...cache.values(), ...fresh.filter((g) => !!g)]);
			const byId = new Map(kept.map((g) => [g.id, g]));
			const games = ids.map((id) => byId.get(id)).filter((g) => !!g);
			if (live) {
				setScan({
					state: "done",
					done: ids.length,
					total: ids.length,
					missed: ids.length - games.length
				});
				setLocal(games);
			}
		})();
		if (useOpgg) opggSquad(puuid).then((s) => live && setOpgg(s));
		return () => void (live = false);
	}, [puuid]);
	const at = now();
	const load = squadLoad.value;
	const lines = [clientLine(scan, local?.length ?? 0), opggLine(useOpgg, opgg, load && load.puuid === puuid ? load : null, at)];
	const loading = lines.some((l) => l.state === "loading");
	if (!local) return u("div", {
		class: "ef-ops-squad",
		children: [u(Sources, { lines }), u(Scan, { label: "BUILDING YOUR SQUAD" })]
	});
	const games = mergeSquad(opgg?.games, local);
	const friends = lcu.friends.value.data ?? [];
	const mates = squadOf(games, friends);
	const allies = puuid ? alliesOf(games, friends, puuid) : [];
	const counted = games.filter((g) => !g.remake);
	const isFriend = friendMatcher(friends);
	const together = counted.filter((g) => g.mates.some((m) => isFriend(m)));
	const withWins = together.filter((g) => g.win).length;
	const solo = soloRecord(games, friends);
	const best = mates.filter((m) => m.games >= BEST_MIN_GAMES).sort((a, b) => b.rate - a.rate || b.games - a.games)[0];
	const oldest = counted.length ? Math.min(...counted.map((g) => g.at)) : null;
	const queueName = (id) => {
		const q = id === null ? void 0 : lcu.queues.value.data?.find((x) => x.id === id);
		return q ? queueLabel(q) : "";
	};
	const range = counted.length ? `${counted.length} GAMES${oldest ? ` SINCE ${since(oldest)}` : ""}` : "";
	const openProfile = async (m) => {
		const puuid = m.lcuPuuid ?? await lookupPuuid(m.name, m.tag);
		if (puuid) onProfile?.(puuid);
		else window.Toast?.error(`${m.name}#${m.tag} was not found`);
	};
	const row = (m, friend) => u("li", {
		class: "ef-deck-card",
		"data-friend": friend ? "true" : void 0,
		children: [
			u("span", {
				class: "ef-ops-avatar",
				children: [m.icon !== null ? u("img", {
					src: profileIcon(m.icon),
					alt: ""
				}) : u("b", {
					"aria-hidden": "true",
					children: (m.name || "?").charAt(0).toUpperCase()
				}), friend ? u("i", {
					"data-status": m.availability,
					title: STATUS[m.availability] ?? m.availability.toUpperCase()
				}) : null]
			}),
			u("span", {
				class: "ef-ops-name",
				children: [u("b", { children: m.name || "Unknown" }), u("small", { children: m.tag ? `#${m.tag}` : "" })]
			}),
			u("span", {
				class: "ef-ops-mate-stats",
				children: [u("b", { children: `${m.games} ${m.games === 1 ? "GAME" : "GAMES"}` }), u("small", { children: `${m.wins}W ${m.games - m.wins}L · LAST ${ago(m.last, at)}` })]
			}),
			u("span", {
				class: "ef-ops-rate",
				"data-good": m.rate >= 50 ? "true" : "false",
				children: [u("b", { children: `${m.rate}%` }), u("span", {
					class: "ef-deck-bar",
					"aria-hidden": "true",
					children: u("i", { style: { width: `${m.rate}%` } })
				})]
			}),
			u("span", {
				class: "ef-ops-mate-stats",
				children: [u("b", { children: `KDA ${dec(m.kda, 2)}` }), u("small", { children: queueName(m.queue) })]
			}),
			u("span", {
				class: "ef-ops-champs",
				"aria-label": "Their champions with you",
				children: m.champs.map((c) => u("img", {
					src: champIcon(c),
					alt: ""
				}, c))
			}),
			onProfile && (m.lcuPuuid || m.name && m.tag) ? u("button", {
				type: "button",
				class: "ef-deck-link",
				onClick: () => void openProfile(m),
				children: "PROFILE ›"
			}) : null
		]
	}, m.key);
	return u("div", {
		class: "ef-ops-squad",
		"data-loading": loading ? "true" : void 0,
		children: [u(Sources, { lines }), !counted.length ? loading ? u(Scan, { label: "WAITING FOR OP.GG" }) : u("p", {
			class: "ef-deck-empty",
			children: "NO GAMES FOUND IN THE CLIENT OR ON OP.GG"
		}) : u(x, { children: [
			u("p", {
				class: "ef-ops-range",
				children: [u("small", { children: "SQUAD FROM" }), u("span", { children: range })]
			}),
			u("section", {
				class: "ef-deck-card ef-ops-summary",
				children: u("dl", {
					class: "ef-deck-stats",
					children: [
						u("div", { children: [u("dt", { children: "GAMES" }), u("dd", { children: counted.length })] }),
						u("div", { children: [u("dt", { children: "WITH FRIENDS" }), u("dd", { children: together.length ? `${together.length} · ${Math.round(withWins / together.length * 100)}%` : "—" })] }),
						u("div", { children: [u("dt", { children: "WITHOUT" }), u("dd", { children: solo.games ? `${solo.games} · ${solo.rate}%` : "—" })] }),
						u("div", { children: [u("dt", { children: `BEST DUO · ${BEST_MIN_GAMES}+ GAMES` }), u("dd", { children: best ? `${best.name} · ${best.rate}%` : "—" })] })
					]
				})
			}),
			u("p", {
				class: "ef-deck-head",
				children: u("span", { children: `FRIENDS  //  ${mates.length}` })
			}),
			mates.length ? u("ol", {
				class: "ef-ops-mates",
				children: mates.map((m) => row(m, true))
			}) : u("p", {
				class: "ef-deck-empty",
				children: `NO GAMES WITH FRIENDS IN THESE ${counted.length}`
			}),
			allies.length ? u(x, { children: [u("p", {
				class: "ef-deck-head",
				children: u("span", { children: `OTHER ALLIES  //  ${allies.length}  ·  3+ GAMES TOGETHER` })
			}), u("ol", {
				class: "ef-ops-mates",
				children: allies.map((m) => row(m, false))
			})] }) : null
		] })]
	});
}
var STATUS, MONTHS, BEST_MIN_GAMES, since;
function init_Squad() {
	return (init_Squad = __esmMin((() => {
		init_hooks();
		init_queues();
		init_data$1();
		init_format();
		init_opgg();
		init_Dossier();
		init_prefs();
		init_opsData();
		init_jsxRuntime();
		STATUS = {
			chat: "ONLINE",
			away: "AWAY",
			dnd: "IN GAME",
			mobile: "MOBILE",
			offline: "OFFLINE"
		};
		MONTHS = [
			"JAN",
			"FEB",
			"MAR",
			"APR",
			"MAY",
			"JUN",
			"JUL",
			"AUG",
			"SEP",
			"OCT",
			"NOV",
			"DEC"
		];
		BEST_MIN_GAMES = 5;
		since = (ms) => {
			const d = new Date(ms);
			return `${two(d.getDate())} ${MONTHS[d.getMonth()]}`;
		};
	})))();
}

function Ops({ lcu, onProfile }) {
	const tab = prefs.value.opsTab;
	const [, title, sub] = OPS_TABS.find(([id]) => id === tab) ?? OPS_TABS[0];
	return u("section", {
		class: "ef-ops",
		"data-tab": tab,
		children: [u("header", {
			class: "ef-ops-head",
			children: [u("div", { children: [
				u("p", {
					class: "ef-deck-kicker",
					children: "FIELD OPS  //  ENDFIELD INDUSTRIES"
				}),
				u("h2", { children: title }),
				u("p", {
					class: "ef-ops-sub",
					children: sub
				})
			] }), u("nav", {
				class: "ef-ops-tabs",
				role: "tablist",
				"aria-label": "Field ops",
				children: OPS_TABS.map(([id, label], i) => u("button", {
					type: "button",
					role: "tab",
					"aria-selected": id === tab,
					onClick: () => setPrefs({ opsTab: id }),
					children: [u("small", { children: String(i + 1).padStart(2, "0") }), label]
				}, id))
			})]
		}), u("div", {
			class: "ef-ops-body",
			role: "tabpanel",
			children: [
				tab === "session" ? u(Session, { lcu }) : null,
				tab === "squad" ? u(Squad, {
					lcu,
					onProfile
				}) : null,
				tab === "replays" ? u(Replays, { lcu }) : null,
				tab === "radio" ? u(Radio, { lcu }) : null
			]
		})]
	});
}
var OPS_TABS;
function init_Ops() {
	return (init_Ops = __esmMin((() => {
		init_prefs$1();
		init_Radio();
		init_Replays();
		init_Session();
		init_Squad();
		init_jsxRuntime();
		OPS_TABS = [
			[
				"session",
				"SESSION",
				"Today and the last 7 days"
			],
			[
				"squad",
				"SQUAD",
				"How you do with each friend"
			],
			[
				"replays",
				"REPLAYS",
				"Download and watch your games"
			],
			[
				"radio",
				"RADIO",
				"The Endfield soundtrack on the client"
			]
		];
	})))();
}

function useLpWatch(phase) {
	A(() => {
		if (!AFTER_GAME.has(phase)) return;
		const timer = setTimeout(() => {
			getJson("/lol-ranked/v1/current-ranked-stats").then((s) => s && recordLp(s));
		}, LP_SETTLE_MS);
		return () => clearTimeout(timer);
	}, [phase]);
}
var LP_SETTLE_MS, AFTER_GAME;
function init_lpWatch() {
	return (init_lpWatch = __esmMin((() => {
		init_hooks();
		init_data$1();
		init_deckData();
		LP_SETTLE_MS = 8e3;
		AFTER_GAME = new Set([
			"EndOfGame",
			"None",
			"Lobby"
		]);
	})))();
}

function point(v) {
	if (v.a !== 1 || !Array.isArray(v.k)) return {
		a: 0,
		k: pad(v.k)
	};
	return {
		a: 1,
		k: v.k.map((frame) => {
			const next = { ...frame };
			for (const key of [
				"s",
				"e",
				"to",
				"ti"
			]) if (key in next) next[key] = pad(next[key]);
			return next;
		})
	};
}
function hasExpression(o) {
	if (Array.isArray(o)) return o.some(hasExpression);
	if (!o || typeof o !== "object") return false;
	const v = o;
	return typeof v.x === "string" || Object.values(v).some(hasExpression);
}
function imagePaths(data) {
	return (data.assets ?? []).filter((a) => !a.layers && typeof a.p === "string").map((a) => `${a.u ?? ""}${a.p}`);
}
function bakeLottie(data, images, flags = {}) {
	for (const a of data.assets ?? []) {
		if (a.layers || typeof a.p !== "string") continue;
		const path = images[a.p.split("?")[0] ?? ""];
		if (typeof path !== "string" || !path) return null;
		a.u = "";
		a.p = path;
		a.e = 0;
	}
	for (const a of data.assets ?? []) for (const l of a.layers ?? []) if (l.nm === "Black Dimming" && l.ks) l.ks.o = {
		a: 0,
		k: 0
	};
	const layers = data.layers ?? [];
	const controls = new Map();
	for (const e of layers.find((l) => l.nm === "Animation Control Layer")?.ef ?? []) {
		const v = e.ef?.[0]?.v;
		if (!e.nm || !v) continue;
		if (e.nm in flags) v.k = flags[e.nm] ? 1 : 0;
		controls.set(e.nm, v);
	}
	for (const layer of layers) for (const [name, value] of Object.entries(layer.ks ?? {})) {
		if (typeof value.x !== "string") continue;
		const m = REFERENCE.exec(value.x);
		const control = m && m[1] === "Animation Control Layer" ? controls.get(m[2] ?? "") : void 0;
		if (!m || !control || !layer.ks) return null;
		layer.ks[name] = m[3] === "Point" ? point(control) : {
			a: 0,
			k: control.k ? 100 : 0
		};
	}
	return hasExpression(data.layers) || hasExpression(data.assets) ? null : data;
}
async function json(url) {
	try {
		const r = await fetch(url);
		return r.ok ? await r.json() : null;
	} catch {
		return null;
	}
}
async function loadOriginal(file, flags = {}) {
	const [mod, data, generic] = await Promise.all([
		import("./lottie_light.js").then((m) => __toESM(m.default, 1)),
		json(originalUrl(file, "json")),
		json(GENERIC_ASSETS)
	]);
	const images = generic?.[IMAGE_MAP];
	if (!data || !images || typeof images !== "object") return null;
	const baked = bakeLottie(data, {
		...images,
		...emeraldImages()
	}, flags);
	if (!baked) return null;
	return (await Promise.all(imagePaths(baked).map(loads))).every(Boolean) ? {
		lottie: mod.default,
		data: baked
	} : null;
}
var GENERIC_ASSETS, IMAGE_MAP, CONTROL_LAYER, DIMMING_LAYER, EMERALD_PARTS, originalUrl, EMERALD_SHAPED, emeraldImages, REFERENCE, pad, loads;
function init_original() {
	return (init_original = __esmMin((() => {
		init_assets();
		GENERIC_ASSETS = "/lol-game-data/assets/v1/generic-assets.json";
		IMAGE_MAP = "regalia-ranked-promotion-images";
		CONTROL_LAYER = "Animation Control Layer";
		DIMMING_LAYER = "Black Dimming";
		EMERALD_PARTS = [
			"Base",
			"Face",
			"Crown_d1",
			"Crown_d2",
			"Crown_d3",
			"Crown_d4",
			"S1",
			"S2",
			"S3"
		];
		originalUrl = (file, ext) => asset(`rankup/${file}.${ext}`);
		EMERALD_SHAPED = ["S1", "S2"];
		emeraldImages = () => Object.fromEntries([...EMERALD_PARTS.flatMap((part) => [part, `${part}_sheenG`]), ...EMERALD_SHAPED.map((part) => `${part}_hotG`)].map((name) => [`Emerald_${name}.png`, asset(`rankup/emerald/${name}.webp`)]));
		REFERENCE = /thisComp\.layer\('([^']+)'\)\.effect\('([^']+)'\)\('(Checkbox|Point)'\)/;
		pad = (v) => Array.isArray(v) && v.length === 2 ? [...v, 0] : v;
		loads = (src) => new Promise((done) => {
			const img = new Image();
			img.onload = () => done(true);
			img.onerror = () => done(false);
			img.src = src;
		});
	})))();
}

function originalOf(c) {
	const at = ORIGINAL_TIERS.indexOf(c.tier);
	const hit = ORIGINAL_HIT_MS[c.tier];
	if (at < 0 || !hit) return null;
	const name = c.tier.toLowerCase();
	const division = ORIGINAL_DIVISIONS.indexOf(c.division) + 1;
	if (c.kind === "placed") {
		if (at > LAST_DIVIDED || !division) return null;
		const file = `unranked_to_${name}`;
		return {
			file,
			media: file,
			hit,
			over: false,
			flags: {
				...SPLIT_REWARDS,
				...oneOf("Display Division ", division)
			}
		};
	}
	if (c.from) {
		if (ORIGINAL_TIERS[at - 1] !== c.from) return null;
		const file = `${c.from.toLowerCase()}_to_${name}`;
		return {
			file,
			media: file,
			hit,
			over: false,
			flags: {
				...SPLIT_REWARDS,
				...oneOf("Display Previous Division ", 1),
				...oneOf("Display Next Division ", at > LAST_DIVIDED ? 1 : 4)
			}
		};
	}
	if (at > LAST_DIVIDED || division < 1 || division > 3) return null;
	return {
		file: `division_up_${name}`,
		media: "division_up",
		hit: DIVISION_HIT_MS,
		over: true,
		flags: {
			...SPLIT_REWARDS,
			"Display Division 2 to 1": division === 1,
			"Display Division 3 to 2": division === 2,
			"Display Division 4 to 3": division === 3
		}
	};
}
function fleckCount(tier) {
	const grade = RANK_TIERS.indexOf(tier);
	return grade >= 7 ? 20 : grade >= 3 ? 15 : 10;
}
function seeded(seed) {
	let s = seed >>> 0;
	return () => {
		s = s + 1831565813 >>> 0;
		let t = Math.imul(s ^ s >>> 15, 1 | s);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function dotRing(seed, count, inner, outer) {
	const next = seeded(seed);
	return Array.from({ length: count }, () => {
		const at = next() * Math.PI * 2;
		const reach = Math.sqrt(inner * inner + next() * (outer * outer - inner * inner));
		const big = next() < .3;
		return `${tenth(Math.cos(at) * reach)}em ${tenth(Math.sin(at) * reach)}em ${big ? 3 : 1}px ${big ? 1 : 0}px`;
	}).join(", ");
}
function dotSheet(seed, count, x, y, unit, repeat = 0) {
	const next = seeded(seed);
	return Array.from({ length: count }, () => {
		const left = tenth(x[0] + next() * (x[1] - x[0]));
		const top = y[0] + next() * (y[1] - y[0]);
		const big = next() < .3;
		const dot = (shift) => `${left}${unit[0]} ${tenth(top + shift)}${unit[1]} ${big ? 3 : 1}px ${big ? 1 : 0}px`;
		return repeat ? `${dot(0)}, ${dot(repeat)}` : dot(0);
	}).join(", ");
}
function ceremonyLines(c) {
	const placed = c.kind === "placed";
	const lp = placed && c.leaguePoints !== null ? `  ·  ${c.leaguePoints} ${t("lp")}` : "";
	return {
		caption: t(placed ? "rkPlaced" : "rkPromoted"),
		title: tierLabel(c.tier, c.division),
		detail: `${queueText(c.queueType)}${lp}`
	};
}
function operatorName(me) {
	const name = me?.gameName;
	return typeof name === "string" && name.trim() ? name.trim() : void 0;
}
function play(url, volume) {
	if (volume <= 0) return null;
	try {
		const a = new Audio(url);
		a.volume = Math.min(1, volume);
		const p = a.play();
		if (p && typeof p.catch === "function") p.catch(() => {});
		return a;
	} catch {
		return null;
	}
}
function RankNotices({ audio, name }) {
	const ceremony = rankCeremonies.value[0];
	const toast = rankToasts.value[0];
	if (ceremony) return u(Ceremony, {
		ceremony,
		audio,
		name
	}, ceremony.key);
	return toast ? u(Toast, {
		toast,
		audio
	}, toast.key) : null;
}
function Ceremony({ ceremony: c, audio, name }) {
	const [leaving, setLeaving] = d(false);
	const [failed, setFailed] = d(false);
	const [rolling, setRolling] = d(false);
	const still = prefs.value.motion === "off";
	const [open, setOpen] = d(still);
	const volume = sfxVolume(audio);
	const live = T([]);
	const song = T(null);
	const button = T(null);
	const body = T(null);
	const [lift, setLift] = d(0);
	const old = c.kind === "placed" ? null : c.from ?? c.tier;
	const original = still || failed ? null : originalOf(c);
	const started = open && (!original || rolling);
	const keep = (a) => a && live.current.push(a);
	A(() => {
		keep(play(RANK_SOUNDS.open, volume));
		const music = play(asset(CEREMONY_MUSIC), homeMusicVolume(audio));
		if (music) music.loop = true;
		song.current = music;
		button.current?.focus();
		return () => {
			for (const a of live.current) if (!a.paused && !a.ended) fadeOut(a, 400);
			live.current = [];
			if (song.current && !song.current.paused) fadeOut(song.current, 400);
			song.current = null;
		};
	}, []);
	A(() => {
		if (still) return;
		const measure = () => {
			const b = body.current;
			const stage = b?.querySelector(".ef-rankup-stage");
			if (b && stage) setLift(Math.max(0, Math.round(b.offsetHeight / 2 - stage.offsetTop - stage.offsetHeight * STAGE_CENTER)));
		};
		measure();
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}, []);
	A(() => {
		if (open) return;
		const timer = setTimeout(() => setOpen(true), SETUP_MS);
		return () => clearTimeout(timer);
	}, []);
	A(() => {
		if (!open || !original || rolling) return;
		const timer = setTimeout(() => setFailed(true), ORIGINAL_WAIT_MS);
		return () => clearTimeout(timer);
	}, [
		open,
		!!original,
		rolling
	]);
	A(() => {
		if (!started) return;
		if (original) {
			const timer = setTimeout(() => keep(play(originalUrl(original.media, "ogg"), volume)), 165);
			return () => clearTimeout(timer);
		}
		if (!still) keep(play(RANK_SOUNDS.from(old), volume));
		const timer = setTimeout(() => keep(play(RANK_SOUNDS.to(c.tier), volume)), still ? 300 : soundMs(c.tier));
		return () => clearTimeout(timer);
	}, [started]);
	const close = () => {
		if (leaving) return;
		if (body.current && lift) body.current.style.translate = getComputedStyle(body.current).translate;
		setLeaving(true);
		play(RANK_SOUNDS.close, volume);
		if (song.current) fadeOut(song.current, still ? 400 : 900);
		song.current = null;
		setTimeout(() => closeCeremony(c.key), still ? 0 : 900);
	};
	A(() => {
		const onKey = (e) => {
			if (e.key !== "Escape" && e.key !== "Enter" && e.key !== " ") return;
			e.preventDefault();
			e.stopPropagation();
			close();
		};
		document.addEventListener("keydown", onKey, true);
		return () => document.removeEventListener("keydown", onKey, true);
	}, [leaving]);
	const lines = ceremonyLines(c);
	return u("div", {
		class: "ef-rankup",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `${lines.caption}: ${lines.title}`,
		"data-kind": c.kind,
		"data-tier": c.tier.toLowerCase(),
		"data-original": original ? rolling ? "on" : "wait" : void 0,
		"data-setup": open ? void 0 : "",
		"data-leaving": leaving ? "" : void 0,
		style: original ? {
			"--ef-rk-t": `${original.hit + 300}ms`,
			"--ef-rk-hit": `${original.hit}ms`
		} : { "--ef-rk-step": `${stepMs(c.tier)}ms` },
		children: [
			u("div", {
				class: "ef-rankup-fx",
				"aria-hidden": "true"
			}),
			still ? null : u("i", {
				class: "ef-rankup-drift ef-rk-live",
				"aria-hidden": "true",
				style: { "--ef-rk-dots": DRIFT }
			}),
			u("i", {
				class: "ef-rankup-side",
				"data-at": "l",
				"aria-hidden": "true",
				children: u("b", { class: "ef-rk-live" })
			}),
			u("i", {
				class: "ef-rankup-side",
				"data-at": "r",
				"aria-hidden": "true",
				children: u("b", { class: "ef-rk-live" })
			}),
			u("div", {
				ref: body,
				class: "ef-rankup-body",
				style: lift ? { "--ef-rk-lift": `${lift}px` } : void 0,
				children: [
					original ? u(Original, {
						original,
						tier: c.tier,
						go: open,
						started,
						onStart: () => setRolling(true),
						onFail: () => setFailed(true)
					}, original.file) : u(Forge, {
						tier: c.tier,
						old,
						started
					}),
					u("p", {
						class: "ef-rankup-cap",
						children: lines.caption
					}),
					u("h2", { children: lines.title }),
					u("p", {
						class: "ef-rankup-queue",
						children: lines.detail
					}),
					name ? u("p", {
						class: "ef-rankup-name",
						children: [u("span", { children: "OPERATOR" }), u("b", { children: name })]
					}) : null,
					u("button", {
						ref: button,
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						onClick: close,
						children: t("confirm")
					})
				]
			}),
			still ? null : u("i", {
				class: "ef-rankup-hush ef-rk-live",
				"aria-hidden": "true"
			}),
			still ? null : u("i", {
				class: "ef-rankup-impact ef-rk-live",
				"data-of": "flash",
				"aria-hidden": "true"
			}),
			still ? null : u("i", {
				class: "ef-rankup-impact ef-rk-live",
				"data-of": "invert",
				"aria-hidden": "true"
			}),
			u("div", {
				class: "ef-rankup-bar",
				"data-at": "top",
				children: [
					u("span", {
						class: "ef-rankup-tag",
						"data-at": "tl",
						"aria-hidden": "true",
						children: ["RANK CLEARANCE  //  ", lines.detail.toUpperCase()]
					}),
					u("span", {
						class: "ef-rankup-tag ef-rankup-sync",
						"aria-hidden": "true",
						children: [
							"SYNC RATE  //  ",
							u("i", { class: "ef-rk-live" }),
							"%"
						]
					}),
					c.preview ? u("span", {
						class: "ef-rankup-tag",
						"data-at": "tr",
						children: u("b", { children: t("stReadyPreview") })
					}) : null,
					u("i", {
						class: "ef-rk-live",
						"aria-hidden": "true"
					})
				]
			}),
			u("div", {
				class: "ef-rankup-bar",
				"data-at": "bottom",
				"aria-hidden": "true",
				children: [
					u("span", {
						class: "ef-rankup-tag",
						"data-at": "bl",
						children: "OPERATOR RECORD  //  UPDATED"
					}),
					u("span", {
						class: "ef-rankup-tag",
						"data-at": "br",
						children: "TALOS-II  //  0118  //  ENDFIELD INDUSTRIES"
					}),
					u("i", { class: "ef-rk-live" })
				]
			}),
			still ? null : u("i", {
				class: "ef-rankup-scan",
				"aria-hidden": "true"
			}),
			still ? null : u("i", {
				class: "ef-rankup-seam",
				"aria-hidden": "true"
			}),
			still ? null : u("p", {
				class: "ef-rankup-lock",
				"aria-hidden": "true",
				children: [
					u("span", { children: "VERIFYING OPERATOR RECORD" }),
					u("b", { children: "CLEARANCE GRANTED" }),
					u("i", {})
				]
			})
		]
	});
}
function Ambient({ tier }) {
	return u(x, { children: [
		u("i", { class: "ef-rankup-rays" }),
		u("i", { class: "ef-rankup-aura" }),
		u("i", { class: "ef-rankup-ring" }),
		u("i", {
			class: "ef-rankup-ring",
			"data-of": "arc"
		}),
		u("i", { class: "ef-rankup-echo" }),
		PULLS.map((a, n) => u("i", {
			class: "ef-rankup-pull",
			"data-odd": n % 2 ? "" : void 0,
			style: { "--ef-rk-a": `${a}deg` }
		}, `pull${a}`)),
		u("i", { class: "ef-rankup-mist" }),
		SMOKES.slice(0, smokeCount(tier)).map((a, n) => u("i", {
			class: "ef-rankup-smoke",
			style: {
				"--ef-rk-a": `${a}deg`,
				"--ef-rk-d": .8 + n % 3 * .2,
				"--ef-rk-w": `${n * .04}s`
			}
		}, `smoke${a}`)),
		WISPS.map((x, n) => u("i", {
			class: "ef-rankup-wisp",
			style: {
				"--ef-rk-x": x,
				"--ef-rk-w": `${n * 1.6}s`
			}
		}, `wisp${n}`)),
		SWARMS.map((dots, n) => u("i", {
			class: "ef-rankup-swarm",
			"data-odd": n % 2 ? "" : void 0,
			style: { "--ef-rk-dots": dots }
		}, `swarm${n}`)),
		DUSTS.map((dots, n) => u("i", {
			class: "ef-rankup-dust",
			"data-odd": n % 2 ? "" : void 0,
			style: { "--ef-rk-dots": dots }
		}, `dust${n}`)),
		GLINTS.map((dots, n) => u("i", {
			class: "ef-rankup-glint",
			"data-odd": n % 2 ? "" : void 0,
			style: { "--ef-rk-dots": dots }
		}, `glint${n}`)),
		BURSTS.slice(0, burstCount(tier)).map((dots, n) => u("i", {
			class: "ef-rankup-burst",
			"data-n": n + 1,
			style: { "--ef-rk-dots": dots }
		}, `burst${n}`)),
		u("i", {
			class: "ef-rankup-ash",
			style: { "--ef-rk-dots": ashOf(tier) }
		}),
		u("i", { class: "ef-rankup-pillar" }),
		u("i", { class: "ef-rankup-flare" }),
		APEX_TIERS$1.includes(tier) ? FLARES.map((a) => u("i", {
			class: "ef-rankup-flare",
			"data-x": "",
			style: { "--ef-rk-a": `${a}deg` }
		}, `flare${a}`)) : null,
		u("i", { class: "ef-rankup-lines" }),
		u("i", { class: "ef-rankup-wave" }),
		u("i", { class: "ef-rankup-wave" }),
		CHIPS.map((a) => u("i", {
			class: "ef-rankup-chip",
			style: { "--ef-rk-a": `${a}deg` }
		}, a)),
		trailsOf(tier).map((f, n) => u("i", {
			class: "ef-rankup-trail",
			style: {
				"--ef-rk-a": `${f.a}deg`,
				"--ef-rk-d": f.d,
				"--ef-rk-w": `${f.w}s`
			}
		}, `trail${n}`)),
		flecksOf(tier).map((f, n) => u("i", {
			class: "ef-rankup-fleck",
			style: {
				"--ef-rk-a": `${f.a}deg`,
				"--ef-rk-d": f.d,
				"--ef-rk-w": `${f.w}s`
			}
		}, `fleck${n}`)),
		MOTES.map((n) => u("i", {
			class: "ef-rankup-mote",
			"data-n": n
		}, n))
	] });
}
function Vfx({ of, src, at, until, started, loop }) {
	const video = T(null);
	const [state, setState] = d("idle");
	A(() => {
		if (!started) return;
		const roll = setTimeout(() => {
			try {
				const p = video.current?.play();
				if (p && typeof p.catch === "function") p.catch(() => setState("gone"));
				setState("on");
			} catch {
				setState("gone");
			}
		}, at);
		const stop = until ? setTimeout(() => setState("gone"), until) : void 0;
		return () => {
			clearTimeout(roll);
			clearTimeout(stop);
		};
	}, [started]);
	if (state === "gone") return null;
	return u("video", {
		ref: video,
		class: "ef-rankup-vfx",
		"data-of": of,
		"data-on": state === "on" ? "" : void 0,
		src,
		muted: true,
		playsInline: true,
		loop,
		preload: "auto",
		onError: () => setState("gone"),
		onEnded: () => setState("gone")
	});
}
function Effects({ tier, hit, started, front }) {
	if (prefs.value.motion !== "full") return null;
	if (front) return u(Vfx, {
		of: "blast",
		src: VFX.blast,
		at: Math.max(0, hit - 450),
		started
	});
	return u(x, { children: [
		u(Vfx, {
			of: "ring",
			src: VFX.ring,
			at: 0,
			until: hit + 600,
			started,
			loop: true
		}),
		u(Vfx, {
			of: "flame",
			src: VFX.flame,
			at: hit,
			started
		}),
		WING_TIERS.includes(tier) ? u(Vfx, {
			of: "wings",
			src: VFX.wings(tier),
			at: hit + 700,
			started,
			loop: true
		}) : null
	] });
}
function Original({ original, tier, go, started, onStart, onFail }) {
	const video = T(null);
	const layer = T(null);
	const cue = T(go);
	const armed = T(null);
	cue.current = go;
	A(() => {
		if (!go) return;
		armed.current?.();
		armed.current = null;
	}, [go]);
	A(() => {
		let dead = false;
		let animation = null;
		const fail = () => {
			if (!dead) onFail();
		};
		loadOriginal(original.file, original.flags).then((ready) => {
			const v = video.current;
			const box = layer.current;
			if (dead) return;
			if (!ready || !v || !box) return fail();
			try {
				const item = ready.lottie.loadAnimation({
					container: box,
					renderer: "svg",
					loop: false,
					autoplay: false,
					animationData: ready.data
				});
				animation = item;
				v.addEventListener("playing", () => {
					if (dead) return;
					item.goToAndPlay(0, true);
					onStart();
				}, { once: true });
				const roll = () => {
					if (dead) return;
					v.muted = true;
					const p = v.play();
					if (p && typeof p.catch === "function") p.catch(fail);
				};
				const arm = () => {
					if (cue.current) roll();
					else armed.current = roll;
				};
				const whenShown = () => v.readyState >= 3 ? arm() : v.addEventListener("canplay", arm, { once: true });
				if (item.isLoaded) whenShown();
				else item.addEventListener("DOMLoaded", whenShown);
			} catch {
				fail();
			}
		}, fail);
		return () => {
			dead = true;
			animation?.destroy();
		};
	}, []);
	return u("div", {
		class: "ef-rankup-stage",
		"aria-hidden": "true",
		children: [
			u(Ambient, { tier }),
			u(Effects, {
				tier,
				hit: original.hit,
				started
			}),
			u("b", {
				class: "ef-rankup-word",
				children: tierLabel(tier, "NA")
			}),
			u("i", { class: "ef-rankup-frame" }),
			u("div", {
				class: "ef-rankup-orig",
				"data-over": original.over ? "" : void 0,
				children: [u("video", {
					ref: video,
					src: originalUrl(original.media, "webm"),
					muted: true,
					playsInline: true,
					preload: "auto",
					onError: onFail
				}), u("div", {
					ref: layer,
					class: "ef-rankup-lottie"
				})]
			}),
			u(Effects, {
				tier,
				hit: original.hit,
				started,
				front: true
			})
		]
	});
}
function Forge({ tier, old, started }) {
	return u("div", {
		class: "ef-rankup-stage",
		"aria-hidden": "true",
		children: [
			u(Ambient, { tier }),
			u(Effects, {
				tier,
				hit: impactMs(tier),
				started
			}),
			u("span", {
				class: "ef-rankup-ghost",
				"data-of": "old",
				children: old ? tierLabel(old, "NA") : t("unranked")
			}),
			u("span", {
				class: "ef-rankup-ghost",
				"data-of": "new",
				children: tierLabel(tier, "NA")
			}),
			u("i", { class: "ef-rankup-rail" }),
			u("i", { class: "ef-rankup-frame" }),
			u("i", { class: "ef-rankup-shock" }),
			u("i", {
				class: "ef-rankup-shock",
				"data-at": "gem"
			}),
			u("i", { class: "ef-rankup-streaks" }),
			u("i", { class: "ef-rankup-pulse" }),
			u("i", { class: "ef-rankup-pulse" }),
			u("i", { class: "ef-rankup-bloom" }),
			u("i", { class: "ef-rankup-sparks" }),
			old ? u("div", {
				class: "ef-rankup-old",
				style: { "--ef-rk-img": `url("${crestUrl(old)}")` },
				children: [u("img", {
					class: "ef-rankup-deco",
					src: crestUrl(old),
					alt: "",
					draggable: false
				}), u("div", {
					class: "ef-rankup-lit",
					"data-of": "heat",
					children: u("i", {})
				})]
			}) : null,
			u("div", {
				class: "ef-rankup-new",
				style: { "--ef-rk-img": `url("${crestUrl(tier)}")` },
				children: [u("img", {
					class: "ef-rankup-deco",
					src: crestUrl(tier),
					alt: "",
					draggable: false
				}), u("div", {
					class: "ef-rankup-lit",
					"data-of": "forge",
					children: u("i", {})
				})]
			}),
			u("div", {
				class: "ef-rankup-heart",
				style: { "--ef-rk-img": `url("${crestUrl(tier)}")` },
				children: [
					old ? u("img", {
						class: "ef-rankup-core",
						"data-of": "old",
						src: crestUrl(old),
						alt: "",
						draggable: false
					}) : u("span", {
						class: "ef-rankup-core ef-rankup-blank",
						"data-of": "old",
						children: t("unranked")
					}),
					u("div", {
						class: "ef-rankup-plates",
						children: PLATES.map((plate) => SIDES.map((side) => u("i", {
							"data-plate": plate,
							"data-side": side
						}, plate + side)))
					}),
					u("img", {
						class: "ef-rankup-core",
						"data-of": "new",
						src: crestUrl(tier),
						alt: "",
						draggable: false
					}),
					u("img", {
						class: "ef-rankup-core",
						"data-of": "flash",
						src: crestUrl(tier),
						alt: "",
						draggable: false
					}),
					u("i", { class: "ef-rankup-halo" }),
					u("i", { class: "ef-rankup-flame" })
				]
			}),
			u("i", { class: "ef-rankup-beam" }),
			u("svg", {
				class: "ef-rankup-arcs",
				"data-at": "frame",
				viewBox: "0 0 320 320",
				children: [u("path", { d: "M40 150 L66 128 L52 110 L84 84" }), u("path", { d: "M280 150 L254 128 L268 110 L236 84" })]
			}),
			u("svg", {
				class: "ef-rankup-arcs",
				viewBox: "0 0 320 320",
				children: [
					u("path", { d: "M34 196 L60 158 L44 138 L76 98" }),
					u("path", { d: "M288 204 L264 170 L280 142 L250 106" }),
					u("path", { d: "M92 292 L118 264 L102 250 L124 232" })
				]
			}),
			EMBERS.map((n) => SIDES.map((side) => u("i", {
				class: "ef-rankup-ember",
				"data-n": n,
				"data-side": side
			}, n + side))),
			u(Effects, {
				tier,
				hit: impactMs(tier),
				started,
				front: true
			})
		]
	});
}
function Toast({ toast, audio }) {
	const [leaving, setLeaving] = d(false);
	const still = prefs.value.motion === "off";
	const [broken, setBroken] = d(false);
	const ms = toast.hold ? TOAST_HOLD_MS : TOAST_MS;
	const close = (clicked = false) => {
		if (leaving) return;
		setLeaving(true);
		setTimeout(() => closeToast(toast.key, clicked), still ? 0 : 260);
	};
	A(() => {
		if (!toast.muted) play(RANK_SOUNDS.toast, sfxVolume(audio));
		const id = setTimeout(close, ms);
		return () => clearTimeout(id);
	}, []);
	const plain = !toast.tier;
	return u("button", {
		type: "button",
		class: "ef-ranktoast",
		"aria-live": "polite",
		"data-tone": toast.muted && !plain ? "down" : "up",
		"data-of": plain ? "notice" : void 0,
		"data-leaving": leaving ? "" : void 0,
		style: { "--ef-rk-toast": `${ms}ms` },
		onClick: () => close(true),
		children: [
			plain ? toast.icon && !broken ? u("img", {
				src: toast.icon,
				alt: "",
				draggable: false,
				onError: () => setBroken(true)
			}) : u("i", {
				class: "ef-ranktoast-glyph",
				"aria-hidden": "true"
			}) : u("img", {
				src: crestUrl(toast.tier),
				alt: "",
				draggable: false
			}),
			u("span", {
				class: "ef-ranktoast-text",
				children: [
					u("span", {
						class: "ef-ranktoast-cap",
						children: t(plain ? "ceNotice" : "rkUpdate")
					}),
					u("strong", { children: toast.title }),
					toast.details ? u("span", {
						class: "ef-ranktoast-sub",
						children: toast.details
					}) : null
				]
			}),
			u("i", {
				class: "ef-ranktoast-timer",
				"aria-hidden": "true"
			})
		]
	});
}
var RANK_SOUNDS, STEP_MS, HIT_MS, stepMs, beamMs, impactMs, soundMs, ORIGINAL_TIERS, ORIGINAL_HIT_MS, DIVISION_HIT_MS, DATA_AFTER_MS, STAGE_CENTER, ORIGINAL_DIVISIONS, LAST_DIVIDED, SPLIT_REWARDS, oneOf, ORIGINAL_WAIT_MS, ORIGINAL_SOUND_MS, BEAM_STILL_MS, SETUP_MS, LEAVE_MS, CEREMONY_MUSIC, VFX, WING_TIERS, BLAST_LEAD_MS, WINGS_AFTER_MS, PLATES, SIDES, EMBERS, MOTES, CHIPS, PULLS, FLARES, flecksOf, tenth, gradeOf, burstCount, ashCount, smokeCount, trailCount, trailsOf, SMOKES, WISPS, SWARMS, BURSTS, GLINTS, DUSTS, DRIFT, ashOf, queueText;
function init_RankNotices() {
	return (init_RankNotices = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_data$1();
		init_prefs$1();
		init_rankNotices();
		init_sound();
		init_Rank();
		init_assets();
		init_readyCheckMusic();
		init_original();
		init_jsxRuntime();
		RANK_SOUNDS = {
			open: "/fe/lol-uikit/sfx-vignette-celebration-intro.ogg",
			close: "/fe/lol-uikit/sfx-vignette-celebration-outro.ogg",
			toast: "/fe/lol-uikit/sfx-uikit-reward-toast.ogg",
			from: (tier) => `/fe/lol-static-assets/sounds/ranked/sfx-tier-wings-promotion-from-${tier ? tier.toLowerCase() : "unranked"}.ogg`,
			to: (tier) => `/fe/lol-static-assets/sounds/ranked/sfx-tier-wings-promotion-to-${tier.toLowerCase()}.ogg`
		};
		STEP_MS = {
			IRON: 300,
			BRONZE: 340,
			SILVER: 340,
			GOLD: 340,
			PLATINUM: 360,
			EMERALD: 360,
			DIAMOND: 380,
			MASTER: 500,
			GRANDMASTER: 580,
			CHALLENGER: 650
		};
		HIT_MS = {
			IRON: 1500,
			BRONZE: 1700,
			SILVER: 2300,
			GOLD: 2650,
			PLATINUM: 2550,
			EMERALD: 1600,
			DIAMOND: 1450,
			MASTER: 3400,
			GRANDMASTER: 3250,
			CHALLENGER: 3400
		};
		stepMs = (tier) => STEP_MS[tier] ?? 340;
		beamMs = (tier) => 2550 + stepMs(tier) * 5;
		impactMs = (tier) => beamMs(tier) + 230;
		soundMs = (tier) => Math.max(0, impactMs(tier) - (HIT_MS[tier] ?? 0));
		ORIGINAL_TIERS = [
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
		ORIGINAL_HIT_MS = {
			IRON: 3900,
			BRONZE: 5100,
			SILVER: 4300,
			GOLD: 4300,
			PLATINUM: 4300,
			EMERALD: 4300,
			DIAMOND: 4650,
			MASTER: 5900,
			GRANDMASTER: 6100,
			CHALLENGER: 7e3
		};
		DIVISION_HIT_MS = 2800;
		DATA_AFTER_MS = 300;
		STAGE_CENTER = .53;
		ORIGINAL_DIVISIONS = [
			"I",
			"II",
			"III",
			"IV"
		];
		LAST_DIVIDED = 6;
		SPLIT_REWARDS = {
			"Display Split Reward 1": true,
			"Display Split Reward 2": true,
			"Display Split Reward 3": true
		};
		oneOf = (prefix, shown) => Object.fromEntries([
			1,
			2,
			3,
			4
		].map((n) => [`${prefix}${n}`, n === shown]));
		ORIGINAL_WAIT_MS = 4e3;
		ORIGINAL_SOUND_MS = 165;
		BEAM_STILL_MS = 300;
		SETUP_MS = 1900;
		LEAVE_MS = 900;
		CEREMONY_MUSIC = "audio/rank-ceremony.ogg";
		VFX = {
			ring: "/fe/lol-parties/lottie/llupgradeceremony_02bgparticles/videos/llupgradeceremony_particlesbg_loop.webm",
			blast: "/fe/lol-navigation/levelupexplosion_xlarge.webm",
			flame: "/fe/lol-shared-components/video/rekindled-unique-bolt.webm",
			wings: (tier) => `/fe/lol-static-assets/videos/ranked/emblem-wings-magic-${tier.toLowerCase()}.webm`
		};
		WING_TIERS = [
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
		BLAST_LEAD_MS = 450;
		WINGS_AFTER_MS = 700;
		PLATES = [
			"temple",
			"jaw",
			"cheek",
			"ridge",
			"visor",
			"gem"
		];
		SIDES = ["l", "r"];
		EMBERS = [
			"1",
			"2",
			"3",
			"4",
			"5"
		];
		MOTES = [
			"1",
			"2",
			"3",
			"4",
			"5",
			"6",
			"7",
			"8"
		];
		CHIPS = [
			8,
			41,
			77,
			118,
			149,
			187,
			222,
			263,
			301,
			338
		];
		PULLS = [
			22,
			58,
			97,
			131,
			166,
			204,
			241,
			279,
			318,
			351
		];
		FLARES = [28, -28];
		flecksOf = (tier) => Array.from({ length: fleckCount(tier) }, (_, n) => ({
			a: Math.round((n * 137.5 + 20) % 360),
			d: .7 + n * 53 % 60 / 100,
			w: n % 5 * .03
		}));
		tenth = (n) => Math.round(n * 10) / 10;
		gradeOf = (tier) => RANK_TIERS.indexOf(tier);
		burstCount = (tier) => gradeOf(tier) >= 7 ? 4 : gradeOf(tier) >= 3 ? 3 : 2;
		ashCount = (tier) => gradeOf(tier) >= 7 ? 56 : gradeOf(tier) >= 3 ? 42 : 30;
		smokeCount = (tier) => gradeOf(tier) >= 7 ? 10 : gradeOf(tier) >= 3 ? 8 : 6;
		trailCount = (tier) => gradeOf(tier) >= 7 ? 24 : gradeOf(tier) >= 3 ? 18 : 12;
		trailsOf = (tier) => Array.from({ length: trailCount(tier) }, (_, n) => ({
			a: Math.round((n * 137.5 + 75) % 360),
			d: .6 + n * 37 % 70 / 100,
			w: n % 7 * .03
		}));
		SMOKES = [
			205,
			335,
			160,
			20,
			250,
			290,
			120,
			60,
			185,
			355
		];
		WISPS = [
			-.5,
			.35,
			-.15,
			.6
		];
		SWARMS = [dotRing(11, 26, 60, 190), dotRing(12, 26, 70, 210)];
		BURSTS = [
			dotRing(21, 34, 30, 110),
			dotRing(22, 34, 26, 100),
			dotRing(23, 38, 34, 120),
			dotRing(24, 38, 30, 115)
		];
		GLINTS = [dotRing(31, 14, 50, 135), dotRing(32, 14, 55, 150)];
		DUSTS = [dotSheet(41, 34, [-200, 200], [0, 220], ["em", "em"], 220), dotSheet(42, 40, [-205, 205], [0, 220], ["em", "em"], 220)];
		DRIFT = dotSheet(51, 46, [-50, 50], [0, 100], ["cqw", "cqh"], 100);
		ashOf = (tier) => dotSheet(61, ashCount(tier), [-170, 170], [-110, 40], ["em", "em"]);
		queueText = (queueType) => t("rkRanked").replace("{queue}", t(queueType === "RANKED_FLEX_SR" ? "rankedFlex" : "rankedSolo"));
	})))();
}

function showpieceOf(c) {
	if (c.kind === "mastery") {
		const level = Math.max(2, c.level);
		const from = clamp(level - 1, 1, 10);
		const hit = MASTERY_HIT_MS[from] ?? 2400;
		return {
			of: "mastery",
			video: `${STATIC}/videos/champion-mastery/cm-celebration-level-${from}.webm`,
			loop: null,
			under: null,
			image: `/fe/lol-shared-components/mastery-${Math.min(level, 10)}.png`,
			sound: `${STATIC}/sounds/champion-mastery/sfx-championmastery-levelup-${from}.ogg`,
			music: null,
			hit,
			data: Math.max(hit + 300, MASTERY_DATA_MS[from] ?? 0),
			grade: level >= 10 ? "MASTER" : level >= 5 ? "GOLD" : "SILVER",
			tone: MASTERY_TONES[Math.min(level, 10)] ?? GOLD,
			tier: null,
			scale: 1
		};
	}
	if (c.kind === "challenge") {
		const rank = c.rank.toLowerCase();
		return {
			of: "crystal",
			video: null,
			loop: null,
			under: null,
			image: `${STATIC}/images/challenges-shared/crystal_${rank}.png`,
			sound: RANK_SOUNDS.to(c.rank),
			music: null,
			hit: STILL_HIT_MS,
			data: STILL_HIT_MS + 300,
			grade: c.rank,
			tone: null,
			tier: rank,
			scale: 1
		};
	}
	const level = clamp(c.level, 0, 5);
	const base = {
		under: null,
		music: level >= 2 ? `${HONOR_SOUND}/music-honor-level-${Math.min(level, 4)}-ambience-loop.ogg` : null,
		grade: level >= 5 ? "MASTER" : level >= 3 ? "GOLD" : "SILVER",
		tone: HONOR_TONES[level] ?? GOLD,
		tier: null,
		scale: level <= 1 ? 1.35 : 1
	};
	const emblem = `${HONOR_IMAGE}/${level}_Levelup_Low_Spec_Shadowless.png`;
	const idle = level >= 1 ? `${HONOR_VIDEO}/${level}_Levelup_Loop.webm` : null;
	if (c.action === "checkpoint") {
		if (level >= 2 && level <= 4 && c.checkpoint >= 1) {
			const name = `${level}-${clamp(c.checkpoint, 1, 3)}_Checkpoint`;
			return {
				...base,
				under: idle,
				of: "checkpoint",
				video: `${HONOR_VIDEO}/${name}_Intro.webm`,
				loop: `${HONOR_VIDEO}/${name}_Loop.webm`,
				image: `${HONOR_IMAGE}/${name}_Low_Spec.png`,
				sound: `${HONOR_SOUND}/sfx-honor-level-${level}-checkpoint.ogg`,
				hit: CHECKPOINT_HIT_MS,
				data: CHECKPOINT_HIT_MS + 300
			};
		}
		return {
			...base,
			of: "honor",
			video: null,
			loop: idle,
			image: emblem,
			sound: `${HONOR_SOUND}/sfx-honor-level-up-unlock.ogg`,
			hit: UNLOCK_HIT_MS,
			data: UNLOCK_HIT_MS + 300
		};
	}
	if (c.action === "unlock" || level < 1) return {
		...base,
		of: "honor",
		video: `${HONOR_VIDEO}/${Math.min(level, 1)}_Unlock.webm`,
		loop: level >= 1 ? idle : null,
		image: emblem,
		sound: `${HONOR_SOUND}/sfx-honor-level-up-unlock.ogg`,
		hit: UNLOCK_HIT_MS,
		data: UNLOCK_HIT_MS + 300
	};
	const hit = HONOR_HIT_MS[level] ?? 1700;
	return {
		...base,
		of: "honor",
		video: `${HONOR_VIDEO}/${level}_Levelup_Intro.webm`,
		loop: idle,
		image: emblem,
		sound: `${HONOR_SOUND}/sfx-honor-level-up-${level}.ogg`,
		hit,
		data: hit + 300
	};
}
function championOf(payload) {
	const c = payload;
	if (typeof c?.name !== "string" || !c.name.trim()) return null;
	const skin = Array.isArray(c.skins) ? c.skins[0] : void 0;
	const splash = [skin?.uncenteredSplashPath, skin?.splashPath].find((p) => typeof p === "string" && p !== "") ?? null;
	return {
		name: c.name.trim(),
		title: typeof c.title === "string" ? c.title.trim() : "",
		splash
	};
}
function wordingOf(c, champion) {
	if (c.kind === "mastery") {
		const who = champion ? champion.title ? `${champion.name}  ·  ${champion.title}` : champion.name : c.detail;
		return {
			caption: t("ceMastery"),
			title: t("ceMasteryTitle").replace("{level}", String(c.level)),
			detail: who,
			word: champion?.name ?? t("ceMasteryWord"),
			tag: `MASTERY RECORD  //  ${(champion?.name ?? "CHAMPION").toUpperCase()}`,
			lock: "MASTERY CONFIRMED",
			filled: Math.min(c.level, 10),
			slots: 10
		};
	}
	if (c.kind === "challenge") {
		const rank = tierLabel(c.rank, "NA");
		return {
			caption: t("ceChallenge"),
			title: rank,
			detail: c.title || t("ceChallengeDetail"),
			word: rank,
			tag: "CHALLENGE INDEX  //  CRYSTAL",
			lock: "PROGRESS LOGGED",
			filled: 0,
			slots: 0
		};
	}
	const checkpoint = c.action === "checkpoint";
	const unlock = c.action === "unlock";
	const step = checkpoint && c.level < 5 ? t("ceCheckpointOf").replace("{n}", String(c.checkpoint)) : "";
	const level = t("ceHonorTitle").replace("{level}", String(c.level));
	const caption = unlock ? level : t(checkpoint ? "ceHonorCheckpoint" : "ceHonorUp");
	const title = unlock ? t("ceHonorUnlock") : level;
	const said = [
		caption,
		title,
		t("ceHonorUp")
	].map((line) => line.toLowerCase());
	return {
		caption,
		title,
		detail: [
			c.detail,
			step,
			c.title
		].find((line) => line && !said.includes(line.toLowerCase())) ?? "",
		word: t("ceHonorWord"),
		tag: `CONDUCT RECORD  //  HONOR ${c.level}`,
		lock: "CONDUCT COMMENDED",
		filled: checkpoint && c.level < 5 ? c.checkpoint : c.level,
		slots: checkpoint && c.level < 5 ? 3 : 5
	};
}
function Notices({ audio, name }) {
	const celebration = celebrations.value[0];
	if (rankCeremonies.value[0] || !celebration) return u(RankNotices, {
		audio,
		name
	});
	return u(Celebrate, {
		celebration,
		audio,
		name
	}, celebration.key);
}
function useChampion(id) {
	const [champion, setChampion] = d(null);
	A(() => {
		if (id === null) return;
		let live = true;
		fetch(`/lol-game-data/assets/v1/champions/${id}.json`).then((r) => r.ok ? r.json() : null).then((data) => live && setChampion(championOf(data))).catch(() => {});
		return () => {
			live = false;
		};
	}, [id]);
	return champion;
}
function Celebrate({ celebration: c, audio, name }) {
	const [leaving, setLeaving] = d(false);
	const [failed, setFailed] = d(false);
	const [rolling, setRolling] = d(false);
	const still = prefs.value.motion === "off";
	const [open, setOpen] = d(still);
	const [lift, setLift] = d(0);
	const volume = sfxVolume(audio);
	const live = T([]);
	const song = T(null);
	const button = T(null);
	const body = T(null);
	const piece = showpieceOf(c);
	const champion = useChampion(c.kind === "mastery" ? c.championId : null);
	const media = still || failed ? null : piece.video ?? piece.loop;
	const started = open && (!media || rolling);
	const hit = media ? piece.hit : STILL_HIT_MS;
	const data = media ? piece.data : STILL_HIT_MS + 300;
	const keep = (a) => a && live.current.push(a);
	A(() => {
		keep(play(RANK_SOUNDS.open, volume));
		button.current?.focus();
		return () => {
			for (const a of live.current) if (!a.paused && !a.ended) fadeOut(a, 400);
			live.current = [];
			if (song.current && !song.current.paused) fadeOut(song.current, 400);
			song.current = null;
		};
	}, []);
	A(() => {
		if (still) return;
		const measure = () => {
			const b = body.current;
			const stage = b?.querySelector(".ef-rankup-stage");
			if (b && stage) setLift(Math.max(0, Math.round(b.offsetHeight / 2 - stage.offsetTop - stage.offsetHeight * STAGE_CENTER)));
		};
		measure();
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}, [champion]);
	A(() => {
		if (open) return;
		const timer = setTimeout(() => setOpen(true), SETUP_MS);
		return () => clearTimeout(timer);
	}, []);
	A(() => {
		if (!open || !media || rolling) return;
		const timer = setTimeout(() => setFailed(true), ORIGINAL_WAIT_MS);
		return () => clearTimeout(timer);
	}, [
		open,
		!!media,
		rolling
	]);
	A(() => {
		if (!started) return;
		const early = piece.of === "crystal" ? null : piece.sound;
		if (early) keep(play(early, volume));
		const timer = setTimeout(() => {
			if (!early && piece.sound) keep(play(piece.sound, volume));
			if (!piece.music || song.current) return;
			const music = play(piece.music, homeMusicVolume(audio) * .8);
			if (music) music.loop = true;
			song.current = music;
		}, still ? 300 : hit);
		return () => clearTimeout(timer);
	}, [started]);
	const close = () => {
		if (leaving) return;
		if (body.current && lift) body.current.style.translate = getComputedStyle(body.current).translate;
		setLeaving(true);
		play(RANK_SOUNDS.close, volume);
		if (song.current) fadeOut(song.current, still ? 400 : 900);
		song.current = null;
		setTimeout(() => closeCelebration(c.key), still ? 0 : 900);
	};
	A(() => {
		const onKey = (e) => {
			if (e.key !== "Escape" && e.key !== "Enter" && e.key !== " ") return;
			e.preventDefault();
			e.stopPropagation();
			close();
		};
		document.addEventListener("keydown", onKey, true);
		return () => document.removeEventListener("keydown", onKey, true);
	}, [leaving]);
	const lines = wordingOf(c, champion);
	const tone = piece.tone;
	const style = {
		"--ef-rk-t": `${data}ms`,
		"--ef-rk-hit": `${hit}ms`
	};
	if (tone) {
		style["--ef-rk-tint"] = tone.tint;
		style["--ef-rk-hue"] = `${tone.hue}deg`;
		style["--ef-rk-fire"] = `${tone.fire ?? tone.hue}deg`;
		style["--ef-rk-sat"] = String(tone.sat);
	}
	return u("div", {
		class: "ef-rankup ef-cele",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `${lines.caption}: ${lines.title}`,
		"data-kind": c.kind,
		"data-of": piece.of,
		"data-tier": piece.tier ?? void 0,
		"data-original": media ? rolling ? "on" : "wait" : void 0,
		"data-setup": open ? void 0 : "",
		"data-leaving": leaving ? "" : void 0,
		style,
		children: [
			u("div", {
				class: "ef-rankup-fx",
				"aria-hidden": "true"
			}),
			champion?.splash ? u("i", {
				class: "ef-cele-splash ef-rk-live",
				"aria-hidden": "true",
				style: { "--ef-ce-img": `url("${champion.splash}")` }
			}) : null,
			still ? null : u("i", {
				class: "ef-rankup-drift ef-rk-live",
				"aria-hidden": "true",
				style: { "--ef-rk-dots": DRIFT }
			}),
			u("i", {
				class: "ef-rankup-side",
				"data-at": "l",
				"aria-hidden": "true",
				children: u("b", { class: "ef-rk-live" })
			}),
			u("i", {
				class: "ef-rankup-side",
				"data-at": "r",
				"aria-hidden": "true",
				children: u("b", { class: "ef-rk-live" })
			}),
			u("div", {
				ref: body,
				class: "ef-rankup-body",
				style: lift ? { "--ef-rk-lift": `${lift}px` } : void 0,
				children: [
					u(Stage, {
						piece,
						media,
						word: lines.word,
						level: c.kind === "mastery" ? c.level : 0,
						go: open,
						started,
						onStart: () => setRolling(true),
						onFail: () => setFailed(true)
					}, media ?? "still"),
					u("p", {
						class: "ef-rankup-cap",
						children: lines.caption
					}),
					u("h2", { children: lines.title }),
					lines.slots ? u("p", {
						class: "ef-cele-pips",
						role: "img",
						"aria-label": `${lines.filled} / ${lines.slots}`,
						children: Array.from({ length: lines.slots }, (_, n) => u("i", {
							"data-on": n < lines.filled ? "" : void 0,
							style: { "--ef-ce-n": n }
						}, n))
					}) : null,
					lines.detail ? u("p", {
						class: "ef-rankup-queue ef-cele-detail",
						children: lines.detail
					}) : null,
					name ? u("p", {
						class: "ef-rankup-name",
						children: [u("span", { children: "OPERATOR" }), u("b", { children: name })]
					}) : null,
					u("button", {
						ref: button,
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						onClick: close,
						children: t("confirm")
					})
				]
			}),
			still ? null : u("i", {
				class: "ef-rankup-hush ef-rk-live",
				"aria-hidden": "true"
			}),
			still ? null : u("i", {
				class: "ef-rankup-impact ef-rk-live",
				"data-of": "flash",
				"aria-hidden": "true"
			}),
			still ? null : u("i", {
				class: "ef-rankup-impact ef-rk-live",
				"data-of": "invert",
				"aria-hidden": "true"
			}),
			u("div", {
				class: "ef-rankup-bar",
				"data-at": "top",
				children: [
					u("span", {
						class: "ef-rankup-tag",
						"data-at": "tl",
						"aria-hidden": "true",
						children: lines.tag
					}),
					u("span", {
						class: "ef-rankup-tag ef-rankup-sync",
						"aria-hidden": "true",
						children: [
							"SYNC RATE  //  ",
							u("i", { class: "ef-rk-live" }),
							"%"
						]
					}),
					c.preview ? u("span", {
						class: "ef-rankup-tag",
						"data-at": "tr",
						children: u("b", { children: t("stReadyPreview") })
					}) : null,
					u("i", {
						class: "ef-rk-live",
						"aria-hidden": "true"
					})
				]
			}),
			u("div", {
				class: "ef-rankup-bar",
				"data-at": "bottom",
				"aria-hidden": "true",
				children: [
					u("span", {
						class: "ef-rankup-tag",
						"data-at": "bl",
						children: "OPERATOR RECORD  //  UPDATED"
					}),
					u("span", {
						class: "ef-rankup-tag",
						"data-at": "br",
						children: "TALOS-II  //  0118  //  ENDFIELD INDUSTRIES"
					}),
					u("i", { class: "ef-rk-live" })
				]
			}),
			still ? null : u("i", {
				class: "ef-rankup-scan",
				"aria-hidden": "true"
			}),
			still ? null : u("i", {
				class: "ef-rankup-seam",
				"aria-hidden": "true"
			}),
			still ? null : u("p", {
				class: "ef-rankup-lock",
				"aria-hidden": "true",
				children: [
					u("span", { children: "VERIFYING OPERATOR RECORD" }),
					u("b", { children: lines.lock }),
					u("i", {})
				]
			})
		]
	});
}
function Stage({ piece, media, word, level, go, started, onStart, onFail }) {
	const first = T(null);
	const next = T(null);
	const under = T(null);
	const fit = piece.of === "mastery" ? "crest" : piece.of === "checkpoint" ? "checkpoint" : "emblem";
	const [looping, setLooping] = d(false);
	const [imageBroken, setImageBroken] = d(false);
	const chained = !!media && !!piece.video && !!piece.loop;
	A(() => {
		const v = first.current;
		if (!media || !v || !go) return;
		let dead = false;
		const fail = () => {
			if (!dead) onFail();
		};
		const roll = () => {
			if (dead) return;
			v.muted = true;
			try {
				const p = v.play();
				if (p && typeof p.catch === "function") p.catch(fail);
			} catch {
				fail();
			}
		};
		const playing = () => {
			if (dead) return;
			const base = under.current;
			if (base) try {
				base.muted = true;
				const p = base.play();
				if (p && typeof p.catch === "function") p.catch(() => {});
			} catch {
				base.removeAttribute("src");
			}
			onStart();
		};
		v.addEventListener("playing", playing, { once: true });
		if (v.readyState >= 3) roll();
		else v.addEventListener("canplay", roll, { once: true });
		return () => {
			dead = true;
			v.removeEventListener("playing", playing);
			v.removeEventListener("canplay", roll);
		};
	}, [go, media]);
	const handOver = () => {
		const v = next.current;
		if (!chained || !v) return;
		try {
			v.muted = true;
			const p = v.play();
			if (p && typeof p.catch === "function") p.catch(() => {});
			setLooping(true);
		} catch {
			setLooping(false);
		}
	};
	const plate = piece.of === "mastery" && level >= 10;
	return u("div", {
		class: "ef-rankup-stage",
		"aria-hidden": "true",
		children: [
			u(Ambient, { tier: piece.grade }),
			u(Effects, {
				tier: "IRON",
				hit: media ? piece.hit : STILL_HIT_MS,
				started
			}),
			u("b", {
				class: "ef-rankup-word",
				children: word
			}),
			u("i", { class: "ef-rankup-frame" }),
			media ? u("div", {
				class: "ef-cele-media",
				"data-of": piece.of,
				"data-looping": looping ? "" : void 0,
				"data-reveal": piece.video ? void 0 : "",
				style: { "--ef-ce-scale": String(piece.scale) },
				children: [
					piece.under ? u("video", {
						ref: under,
						"data-part": "under",
						"data-fit": "emblem",
						src: piece.under,
						muted: true,
						playsInline: true,
						preload: "auto",
						loop: true
					}) : null,
					u("video", {
						ref: first,
						"data-part": "intro",
						"data-fit": fit,
						src: media,
						muted: true,
						playsInline: true,
						preload: "auto",
						loop: !chained && !piece.video,
						onError: onFail,
						onEnded: handOver
					}),
					chained ? u("video", {
						ref: next,
						"data-part": "loop",
						"data-fit": fit,
						src: piece.loop ?? void 0,
						muted: true,
						playsInline: true,
						preload: "auto",
						loop: true
					}) : null,
					plate ? u(x, { children: [level - 1 >= 10 ? u("b", {
						class: "ef-cele-plate",
						"data-at": "before",
						children: level - 1
					}) : null, u("b", {
						class: "ef-cele-plate",
						"data-at": "after",
						style: { "--ef-ce-plate": `${MASTERY_PLATE_MS[Math.min(level - 1, 10)] ?? 6250}ms` },
						children: level
					})] }) : null
				]
			}) : imageBroken ? null : u("div", {
				class: "ef-cele-emblem",
				"data-of": piece.of,
				children: u("img", {
					src: piece.image,
					alt: "",
					draggable: false,
					onError: () => setImageBroken(true)
				})
			}),
			u(Effects, {
				tier: "IRON",
				hit: media ? piece.hit : STILL_HIT_MS,
				started,
				front: true
			})
		]
	});
}
var STATIC, HONOR_VIDEO, HONOR_IMAGE, HONOR_SOUND, STILL_HIT_MS, MASTERY_HIT_MS, MASTERY_DATA_MS, MASTERY_PLATE_MS, HONOR_HIT_MS, UNLOCK_HIT_MS, CHECKPOINT_HIT_MS, GOLD, MASTERY_TONES, HONOR_TONES, clamp;
function init_Celebrations() {
	return (init_Celebrations = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_data$1();
		init_celebrations();
		init_prefs$1();
		init_rankNotices();
		init_sound();
		init_readyCheckMusic();
		init_RankNotices();
		init_jsxRuntime();
		STATIC = "/fe/lol-static-assets";
		HONOR_VIDEO = `${STATIC}/videos/honor/celebration`;
		HONOR_IMAGE = `${STATIC}/images/honor/celebration`;
		HONOR_SOUND = `${STATIC}/sounds/honor`;
		STILL_HIT_MS = 2400;
		MASTERY_HIT_MS = {
			1: 3200,
			2: 2800,
			3: 2400,
			4: 3700,
			5: 2800,
			6: 4600,
			7: 6e3,
			8: 8200,
			9: 7400,
			10: 4200
		};
		MASTERY_DATA_MS = {
			1: 5400,
			2: 4800,
			3: 4e3,
			4: 6e3,
			5: 5200,
			6: 6400,
			7: 6800,
			8: 9e3,
			9: 9800,
			10: 4700
		};
		MASTERY_PLATE_MS = {
			9: 9400,
			10: 3200
		};
		HONOR_HIT_MS = {
			1: 700,
			2: 1900,
			3: 1200,
			4: 1200,
			5: 1600
		};
		UNLOCK_HIT_MS = 1700;
		CHECKPOINT_HIT_MS = 1300;
		GOLD = {
			tint: "#d9ae79",
			hue: 32,
			sat: .7
		};
		MASTERY_TONES = {
			6: {
				tint: "#4fd67a",
				hue: 135,
				sat: 1
			},
			7: {
				tint: "#45c3f2",
				hue: 195,
				sat: 1
			},
			8: {
				tint: "#dc62ec",
				hue: 295,
				sat: 1
			},
			9: {
				tint: "#f7c84d",
				hue: 42,
				sat: 1,
				fire: 22
			},
			10: {
				tint: "#f08af7",
				hue: 300,
				sat: 1,
				fire: 40
			}
		};
		HONOR_TONES = {
			0: {
				tint: "#c4b767",
				hue: 48,
				sat: .45
			},
			1: {
				tint: "#c4b767",
				hue: 48,
				sat: .55
			},
			2: {
				tint: "#d2b45c",
				hue: 44,
				sat: .7
			},
			3: {
				tint: "#52bce2",
				hue: 195,
				sat: 1
			},
			4: {
				tint: "#b467ea",
				hue: 275,
				sat: 1
			},
			5: {
				tint: "#f58434",
				hue: 22,
				sat: 1,
				fire: 12
			}
		};
		clamp = (n, low, high) => Math.min(high, Math.max(low, n));
	})))();
}

var _00_base_default;
function init__00_base() {
	return (init__00_base = __esmMin((() => {
		_00_base_default = "\n@font-face {\n  font-family: 'Urbanist Variable';\n  font-style: normal;\n  font-weight: 100 900;\n  font-display: swap;\n  src: url('fonts/urbanist-latin-wght-normal.woff2') format('woff2-variations'),\n       url('fonts/urbanist-latin-wght-normal.woff2') format('woff2');\n  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;\n}\n@font-face {\n  font-family: 'Urbanist Variable';\n  font-style: normal;\n  font-weight: 100 900;\n  font-display: swap;\n  src: url('fonts/urbanist-latin-ext-wght-normal.woff2') format('woff2-variations'),\n       url('fonts/urbanist-latin-ext-wght-normal.woff2') format('woff2');\n  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;\n}\n@font-face {\n  font-family: 'Archivo Variable';\n  font-style: normal;\n  font-weight: 100 900;\n  font-stretch: 62% 125%;\n  font-display: swap;\n  src: url('fonts/archivo-latin-wdth-normal.woff2') format('woff2-variations'),\n       url('fonts/archivo-latin-wdth-normal.woff2') format('woff2');\n  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;\n}\n@font-face {\n  font-family: 'Archivo Variable';\n  font-style: normal;\n  font-weight: 100 900;\n  font-stretch: 62% 125%;\n  font-display: swap;\n  src: url('fonts/archivo-latin-ext-wdth-normal.woff2') format('woff2-variations'),\n       url('fonts/archivo-latin-ext-wdth-normal.woff2') format('woff2');\n  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;\n}\n\n$R {\n  --ef-ink:            #0a0a1a;\n  --ef-night:          #0b1426;\n  --ef-panel:          rgba(11, 20, 38, .94);\n  --ef-panel-soft:     rgba(11, 20, 38, .72);\n  --ef-surface-1:      rgba(19, 33, 59, .86);\n  --ef-surface-2:      rgba(27, 43, 72, .92);\n  --ef-surface-hover:  rgba(39, 55, 88, .94);\n\n  --ef-fg:             #efe1d6;\n  --ef-fg-muted:       #b59ca2;\n  --ef-fg-subtle:      #9a92a8;\n\n  --ef-border:         rgba(239, 225, 214, .11);\n  --ef-border-strong:  rgba(239, 225, 214, .27);\n\n  --ef-signal:         #b8296a;\n  --ef-signal-hi:      #c9367a;\n  --ef-signal-soft:    rgba(184, 41, 106, .22);\n  --ef-accent:         #e0709a;\n  --ef-accent-text:    #e88aa9;\n  --ef-slate:          #314e6c;\n  --ef-slate-lt:       #6f9cc4;\n  --ef-gold:           #d8b26a;\n  --ef-peri:           #8f8de0;\n\n  --ef-grid:           rgba(111, 156, 196, .06);\n  --ef-tick:           rgba(239, 225, 214, .27);\n  --ef-mark:           rgba(239, 225, 214, .42);\n  --ef-hatch-dark:     repeating-linear-gradient(-45deg, rgba(10, 10, 26, .18) 0 1px, transparent 1px 5px);\n  --ef-hatch-light:    repeating-linear-gradient(-45deg, rgba(239, 225, 214, .07) 0 1px, transparent 1px 6px);\n  --ef-hatch-signal:   repeating-linear-gradient(-45deg, rgba(224, 112, 154, .30) 0 1px, transparent 1px 6px);\n  --ef-chroma:         linear-gradient(90deg, var(--ef-signal) 0 33.3%, var(--ef-peri) 33.3% 66.6%, var(--ef-gold) 66.6% 100%);\n  --ef-mask-arrow:     url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 46 24'%3E%3Cpath fill-rule='evenodd' d='M0 0h46v24H0z M27.6 5 39 16.4V8h2v12H29v-2h8.6L26.2 6.4z'/%3E%3C/svg%3E\");\n  --ef-crop-mark:\n    linear-gradient(var(--ef-mark), var(--ef-mark)) left top / 10px 1px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) left top / 1px 10px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) right top / 10px 1px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) right top / 1px 10px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) left bottom / 10px 1px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) left bottom / 1px 10px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) right bottom / 10px 1px no-repeat,\n    linear-gradient(var(--ef-mark), var(--ef-mark)) right bottom / 1px 10px no-repeat;\n  --ef-crop-accent:\n    linear-gradient(var(--ef-accent), var(--ef-accent)) left top / 14px 2px no-repeat,\n    linear-gradient(var(--ef-accent), var(--ef-accent)) left top / 2px 14px no-repeat,\n    linear-gradient(var(--ef-accent), var(--ef-accent)) right bottom / 14px 2px no-repeat,\n    linear-gradient(var(--ef-accent), var(--ef-accent)) right bottom / 2px 14px no-repeat;\n  --ef-ruler:\n    repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 40px) left bottom / 100% 7px no-repeat,\n    repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 8px) left bottom / 100% 3px no-repeat;\n\n  --ef-wide:           'Archivo Variable', 'Segoe UI', sans-serif;\n  --ef-sweep:          .28s cubic-bezier(.16, 1, .3, 1);\n\n  --rlc-color-sheen:          transparent;\n  --rlc-color-fade:           rgba(11, 20, 38, .12);\n  --rlc-color-hover:          rgba(39, 55, 88, .7);\n  --rlc-color-menu:           rgba(11, 20, 38, .98);\n  --rlc-color-mask:           rgba(10, 10, 26, .7);\n  --rlc-color-ring:           #e0709a;\n  --rlc-color-track:          rgba(239, 225, 214, .12);\n  --rlc-color-mobile:         #9a92a8;\n  --rlc-color-modeGlow:       rgba(184, 41, 106, .26);\n  --rlc-color-runeGlow:       rgba(184, 41, 106, .3);\n  --rlc-color-dangerText:     #f08a9a;\n  --rlc-color-dangerBorder:   rgba(226, 85, 107, .55);\n  --rlc-color-premiumText:    #e9cf98;\n  --rlc-color-teamBlueLine:   #6f9cc4;\n  --rlc-color-teamRedLine:    #e0709a;\n  --rlc-color-letterbox:      #0a0a1a;\n  --rlc-color-flash:          #efe1d6;\n  --rlc-color-on:             #efe1d6;\n  --rlc-color-surfaceLite:         rgba(11, 20, 38, .95);\n  --rlc-color-glassTopLite:        rgba(11, 20, 38, .96);\n  --rlc-color-glassBottomLite:     rgba(10, 10, 26, .97);\n  --rlc-color-glassCardLite:       rgba(19, 33, 59, .9);\n  --rlc-color-glassCardHoverLite:  rgba(39, 55, 88, .95);\n  --rlc-color-barLite:             rgba(11, 20, 38, .97);\n  --rlc-color-sheetTopLite:        rgba(11, 20, 38, .98);\n  --rlc-color-sheetBottomLite:     rgba(10, 10, 26, .99);\n\n  letter-spacing: .005em;\n  font-feature-settings: \"tnum\" 0;\n}\n\n$R ::selection { background: var(--ef-signal); color: var(--ef-fg); }\n\n$R ::-webkit-scrollbar { width: 6px; height: 6px; }\n$R ::-webkit-scrollbar-thumb { background: var(--ef-slate); border-radius: 0; }\n$R ::-webkit-scrollbar-thumb:hover { background: var(--ef-accent); }\n$R ::-webkit-scrollbar-track { background: transparent; }\n\n$R .rlc-cv-sec, $R .rlc-rc-group-title, $R .rlc-lt-section h3, $R .rlc-sto-sec, $R .rlc-st-group h3,\n$R .rlc-st-card h3, $R .rlc-ev-missions h3, $R .rlc-ev-clash h3, $R .rlc-ev-rows, $R .rlc-clash h3,\n$R .rlc-honor-team h3, $R .rlc-cs-team-title, $R .rlc-cs-bench-label, $R .rlc-cs-rounds-title,\n$R .rlc-cs-stage-sub, $R .rlc-invite-title,\n$R .rlc-rp-section legend, $R .rlc-tabs-text button, $R .rlc-vt-kicker, $R .rlc-cn-kicker, $R .rlc-ctx-toggle,\n$R .rlc-voice-pop-title, $R .rlc-st-bg h3, $R .rlc-arena-head, $R .rlc-lt-rarity {\n  font-family: var(--ef-wide);\n  font-stretch: 118%;\n  font-weight: 700;\n  letter-spacing: .14em;\n}\n\n$R .rlc-button {\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-panel-soft);\n  box-shadow: none;\n  color: var(--ef-fg);\n  font-weight: 650;\n  transition: border-color var(--ef-sweep), background-color var(--ef-sweep), color var(--ef-sweep), outline-offset var(--ef-sweep), opacity .16s;\n}\n$R .rlc-button:not([data-variant=primary]):hover:not(:disabled) {\n  border-color: var(--ef-accent);\n  background-color: var(--ef-surface-1);\n  color: var(--ef-fg);\n}\n$R .rlc-button:active:not(:disabled) { box-shadow: none; transform: translateY(1px); }\n$R .rlc-button:focus-visible, $R .rlc-rail-item:focus-visible {\n  outline: 1px solid var(--ef-accent);\n  outline-offset: 3px;\n}\n\n$R .rlc-button[data-variant=primary] {\n  position: relative;\n  border: 0;\n  border-radius: 0;\n  background: var(--ef-hatch-dark), var(--ef-signal);\n  box-shadow: none;\n  color: var(--ef-fg);\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 800;\n  letter-spacing: .14em;\n  text-transform: uppercase;\n  padding-right: 52px;\n  outline: 1px solid transparent;\n  outline-offset: 2px;\n}\n$R .rlc-button[data-variant=primary]::after {\n  content: \"\";\n  position: absolute;\n  right: 12px;\n  top: 50%;\n  width: 26px;\n  height: 14px;\n  transform: translateY(-50%);\n  background: var(--ef-fg);\n  -webkit-mask: var(--ef-mask-arrow) center / contain no-repeat;\n  transition: transform var(--ef-sweep);\n}\n$R .rlc-button[data-variant=primary]:hover:not(:disabled) {\n  background: var(--ef-hatch-dark), var(--ef-signal-hi);\n  outline-color: var(--ef-accent);\n  outline-offset: 3px;\n}\n$R .rlc-button[data-variant=primary]:hover:not(:disabled)::after { transform: translate(3px, -50%); }\n$R .rlc-button[data-variant=primary]:active:not(:disabled) { box-shadow: none; transform: translateY(1px); outline-offset: 1px; }\n$R .rlc-button[data-variant=primary]:disabled {\n  background: var(--ef-hatch-light), var(--ef-surface-1);\n  color: var(--ef-fg-muted);\n  outline-color: transparent;\n}\n$R .rlc-button[data-variant=primary]:disabled::after { background: var(--ef-fg-muted); }\n\n$R .rlc-button[data-variant=pill] {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: rgba(10, 10, 26, .55);\n  color: var(--ef-fg-muted);\n}\n$R .rlc-button[data-variant=pill]:hover:not(:disabled) { color: var(--ef-fg); }\n$R .rlc-button[data-variant=pill] strong { color: var(--ef-fg); }\n\n$R .rlc-button[data-variant=danger] { border-radius: 0; background: rgba(10, 10, 26, .55); }\n\n$R .rlc-input, $R select, $R textarea {\n  border-radius: 0;\n}\n$R .rlc-input {\n  border: 1px solid var(--ef-border);\n  border-bottom-color: var(--ef-border-strong);\n  background: rgba(10, 10, 26, .62);\n  color: var(--ef-fg);\n}\n$R .rlc-input::placeholder { color: var(--ef-fg-subtle); }\n$R .rlc-input:focus { outline: none; border-color: var(--ef-border-strong); border-bottom-color: var(--ef-accent); }\n\n$R .rlc-panel {\n  border-radius: 0;\n  border-color: var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(var(--ef-panel-soft), var(--ef-panel-soft));\n}\n$R .rlc-dialog {\n  position: relative;\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  border-top: 0;\n  background: var(--ef-crop-mark), linear-gradient(var(--ef-panel), var(--ef-panel));\n  box-shadow: 0 24px 60px rgba(10, 10, 26, .6);\n}\n$R .rlc-dialog::before {\n  content: \"\";\n  position: absolute;\n  left: -1px;\n  right: -1px;\n  top: 0;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .rlc-menu {\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--rlc-color-menu);\n  box-shadow: 0 14px 32px rgba(10, 10, 26, .6);\n}\n$R .rlc-menu button { border-radius: 0; position: relative; }\n$R .rlc-menu button:hover { background: var(--ef-signal-soft); box-shadow: inset 2px 0 0 var(--ef-accent); }\n";
	})))();
}

var _10_shell_default;
function init__10_shell() {
	return (init__10_shell = __esmMin((() => {
		_10_shell_default = "\n$R .rlc-screen::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  pointer-events: none;\n  background-image:\n    url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='380' height='10'%3E%3Ctext x='190' y='8' xml:space='preserve' text-anchor='middle' font-family='Segoe UI,Arial,sans-serif' font-size='8' font-weight='700' letter-spacing='1.4' fill='%23efe1d6' fill-opacity='.34'%3EENDFIELD INDUSTRIES  //  FIELD TERMINAL  //  TALOS-II  %C2%B7  0118%3C/text%3E%3C/svg%3E\"),\n    linear-gradient(var(--ef-border-strong), var(--ef-border-strong)),\n    linear-gradient(var(--ef-mark), var(--ef-mark)), linear-gradient(var(--ef-mark), var(--ef-mark)),\n    linear-gradient(var(--ef-mark), var(--ef-mark)), linear-gradient(var(--ef-mark), var(--ef-mark)),\n    linear-gradient(var(--ef-mark), var(--ef-mark)), linear-gradient(var(--ef-mark), var(--ef-mark)),\n    linear-gradient(var(--ef-accent), var(--ef-accent)), linear-gradient(var(--ef-accent), var(--ef-accent)),\n    repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 40px),\n    repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 8px),\n    linear-gradient(to right, var(--ef-grid) 1px, transparent 1px),\n    linear-gradient(to bottom, var(--ef-grid) 1px, transparent 1px),\n    linear-gradient(135deg, transparent calc(50% - .6px), var(--ef-grid) calc(50% - .6px), var(--ef-grid) calc(50% + .6px), transparent calc(50% + .6px)),\n    linear-gradient(0deg, rgba(10, 10, 26, .55), transparent 34%);\n  background-repeat:\n    no-repeat, no-repeat,\n    no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat, no-repeat,\n    no-repeat, no-repeat,\n    repeat, repeat, repeat,\n    no-repeat;\n  background-position:\n    center top 12px,\n    center top 26px,\n    left 12px top 12px, left 12px top 12px,\n    right 12px top 12px, right 12px top 12px,\n    right 12px bottom 10px, right 12px bottom 10px,\n    left 12px bottom 10px, left 12px bottom 10px,\n    left 0 top 0, left 0 top 0,\n    0 0, 0 0, 0 0,\n    0 0;\n  background-size:\n    380px 10px,\n    300px 1px,\n    14px 1px, 1px 14px,\n    14px 1px, 1px 14px,\n    14px 1px, 1px 14px,\n    16px 2px, 2px 16px,\n    100% 6px, 100% 3px,\n    48px 48px, 48px 48px, 48px 48px,\n    100% 100%;\n}\n\n$R .rlc-rail {\n  gap: 8px;\n  padding: 12px 0 14px;\n  border-right: 1px solid var(--ef-border-strong);\n  background:\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 40px) right 0 top 0 / 7px 100% no-repeat,\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 8px) right 0 top 0 / 3px 100% no-repeat,\n    linear-gradient(180deg, rgba(10, 10, 26, .95), rgba(11, 20, 38, .9));\n}\n$R .rlc-rail::before {\n  content: \"\";\n  flex: none;\n  width: 44px;\n  height: 44px;\n  margin-bottom: 4px;\n  background: url('img/endfield-logo.png') center / contain no-repeat;\n  opacity: .9;\n}\n$R .rlc-rail::after {\n  content: \"\";\n  position: absolute;\n  top: 62px;\n  left: 14px;\n  width: 36px;\n  height: 2px;\n  background: var(--ef-chroma);\n}\n$R .rlc-rail-item {\n  border-radius: 0;\n  width: 40px;\n  height: 40px;\n  color: var(--ef-fg-muted);\n  transition: color var(--ef-sweep), border-color var(--ef-sweep), background-color var(--ef-sweep);\n}\n$R .rlc-rail-item:hover { border-color: var(--ef-border-strong); color: var(--ef-fg); background: rgba(239, 225, 214, .04); }\n$R .rlc-rail-item[aria-current=page] {\n  border-color: transparent;\n  background: var(--ef-hatch-dark), var(--ef-signal);\n  color: var(--ef-fg);\n}\n$R .rlc-rail-item[aria-current=page]::before {\n  content: \"\";\n  position: absolute;\n  left: -12px;\n  top: 8px;\n  bottom: 8px;\n  width: 3px;\n  background: var(--ef-fg);\n}\n$R .rlc-rail-item[aria-current=page]::after {\n  content: \"\";\n  position: absolute;\n  right: 3px;\n  top: 3px;\n  width: 6px;\n  height: 4px;\n  background: var(--ef-fg);\n  clip-path: polygon(0 0, 100% 0, 50% 100%);\n}\n$R .rlc-rail-dot {\n  border-radius: 0;\n  width: 6px;\n  height: 6px;\n  top: 4px;\n  right: 4px;\n  background: var(--ef-gold);\n  box-shadow: 0 0 0 2px var(--ef-ink);\n}\n\n$R .rlc-rc-drawer {\n  border-left: 1px solid var(--ef-border-strong);\n  background:\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 40px) left 0 top 0 / 7px 100% no-repeat,\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 8px) left 0 top 0 / 3px 100% no-repeat,\n    linear-gradient(180deg, rgba(10, 10, 26, .95), rgba(11, 20, 38, .9));\n}\n$R .rlc-rc[data-open=true] .rlc-rc-drawer {\n  background:\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 40px) left 0 top 0 / 7px 100% no-repeat,\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 8px) left 0 top 0 / 3px 100% no-repeat,\n    linear-gradient(180deg, rgba(10, 10, 26, .97), rgba(11, 20, 38, .95));\n  backdrop-filter: none;\n  box-shadow: -28px 0 48px -28px rgba(10, 10, 26, .8);\n}\n$R .rlc-rc-me-row::before, $R .rlc-rc-me-row::after { background: var(--ef-border-strong); }\n\n$R .rlc-rc-me, $R .rlc-rc-avatar { border-radius: 0; }\n$R .rlc-rc-me img, $R .rlc-rc-avatar img { border-radius: 0; }\n$R .rlc-rc-me { border: 1px solid var(--ef-gold); padding: 2px; background: var(--ef-ink); }\n$R .rlc-rc-me:hover { border-color: var(--ef-fg); }\n$R .rlc-rc-avatar { box-shadow: 0 0 0 1px var(--ef-border-strong); }\n$R .rlc-rc-avatar:hover { box-shadow: 0 0 0 1px var(--ef-accent); }\n$R .rlc-rc-avatar::before, $R .rlc-rc-me::before { border-radius: 0; background: var(--ef-ink); }\n$R .rlc-rc-tool, $R .rlc-rc-chatbtn { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .6); }\n$R .rlc-rc-tool:hover, $R .rlc-rc-chatbtn:hover { border-color: var(--ef-accent); color: var(--ef-fg); }\n$R .rlc-rc-tool[aria-pressed=true], $R .rlc-rc-chatbtn[aria-pressed=true] { background: var(--ef-hatch-dark), var(--ef-signal); color: var(--ef-fg); }\n$R .rlc-rc-badge { border-radius: 0; background: var(--ef-signal); color: var(--ef-fg); }\n$R .rlc-rc-friend:hover { background: var(--ef-signal-soft); box-shadow: inset 2px 0 0 var(--ef-accent); }\n$R .rlc-rc-watch { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .8); color: var(--ef-accent); }\n$R .rlc-rc-watch:hover { border-color: var(--ef-accent); background: rgba(10, 10, 26, .8); color: var(--ef-fg); }\n$R .rlc-rc-name { letter-spacing: -.01em; }\n$R .rlc-rc-search { background: rgba(10, 10, 26, .7); }\n\n$R .rlc-winbtns .rlc-winbtn, $R .rlc-windowbar .rlc-winbtn { border-radius: 0; }\n$R .rlc-winbtns .rlc-winbtn:hover { background: var(--ef-surface-hover); }\n$R .rlc-winbtns .rlc-winbtn[data-kind=close]:hover { background: var(--ef-signal); color: var(--ef-fg); }\n\n$R .rlc-watch {\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: linear-gradient(var(--ef-signal), var(--ef-signal)) left top / 3px 100% no-repeat, rgba(11, 20, 38, .96);\n  backdrop-filter: none;\n}\n$R .rlc-watch-icon { color: var(--ef-accent); }\n$R .rlc-watch[data-step='ended'] .rlc-watch-icon, $R .rlc-watch[data-step='busy'] .rlc-watch-icon, $R .rlc-watch[data-step='closed'] .rlc-watch-icon, $R .rlc-watch[data-step='failed'] .rlc-watch-icon { color: var(--ef-fg-subtle); }\n$R .rlc-watch-text b {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-size: 11px;\n  font-weight: 800;\n  letter-spacing: .08em;\n  text-transform: uppercase;\n  color: var(--ef-fg);\n}\n$R .rlc-watch-text small { color: var(--ef-fg-muted); }\n$R .rlc-watch-x { border-radius: 0; border-color: var(--ef-border-strong); }\n$R .rlc-watch-x:hover { background: var(--ef-signal); color: var(--ef-fg); }\n$R .rlc-watch-act { border-radius: 0; border-color: var(--ef-signal); font-family: var(--ef-wide); font-stretch: 112%; letter-spacing: .08em; }\n$R .rlc-watch-act:hover { background: var(--ef-signal); color: var(--ef-fg); }\n\n$R .rlc-health {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: linear-gradient(var(--ef-gold), var(--ef-gold)) left top / 3px 100% no-repeat, rgba(11, 20, 38, .97);\n}\n$R .rlc-health[data-level=stuck] { background: linear-gradient(var(--ef-signal), var(--ef-signal)) left top / 3px 100% no-repeat, rgba(11, 20, 38, .97); }\n$R .rlc-health[data-level=ok] { background: linear-gradient(var(--ef-slate-lt), var(--ef-slate-lt)) left top / 3px 100% no-repeat, rgba(11, 20, 38, .97); }\n$R .rlc-health b { font-family: var(--ef-wide); font-stretch: 112%; font-weight: 800; letter-spacing: .08em; color: var(--ef-fg); }\n$R .rlc-health[data-level=stuck] b { color: var(--ef-accent); }\n$R .rlc-health-parts li { border-radius: 0; border-color: var(--ef-border); background: rgba(10, 10, 26, .55); }\n$R .rlc-health-parts li[data-ok=false] { border-color: var(--ef-gold); }\n$R .rlc-health-parts small { font-family: var(--ef-wide); color: var(--ef-fg-subtle); }\n$R .rlc-health-parts li[data-ok=true] span { color: var(--ef-slate-lt); }\n$R .rlc-health-parts li[data-ok=false] span { color: var(--ef-gold); }\n$R .rlc-health-text, $R .rlc-health-head time, $R .rlc-health > small { color: var(--ef-fg-muted); }\n$R .rlc-health-btn, $R .rlc-health-x { border-radius: 0; border-color: var(--ef-border-strong); font-family: var(--ef-wide); font-stretch: 112%; letter-spacing: .06em; }\n$R .rlc-health-btn[data-danger=true]:hover { background: var(--ef-signal); color: var(--ef-fg); }\n";
	})))();
}

var _20_home_default;
function init__20_home() {
	return (init__20_home = __esmMin((() => {
		_20_home_default = "\n$R .rlc-feat-tabs {\n  counter-reset: ef-feat;\n  gap: 0;\n  max-width: 300px;\n  padding: 26px 10px 0 0;\n  position: relative;\n}\n$R .rlc-feat-tabs::before {\n  content: \"FIELD BULLETIN\";\n  position: absolute;\n  top: 0;\n  left: 0;\n  padding-left: 14px;\n  color: var(--ef-fg-muted);\n  font: 700 10px/16px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n  background: linear-gradient(var(--ef-signal), var(--ef-signal)) left 4px / 8px 8px no-repeat;\n}\n$R .rlc-feat-tabs button {\n  counter-increment: ef-feat;\n  display: flex;\n  align-items: baseline;\n  gap: 10px;\n  width: 100%;\n  padding: 6px 0 6px 2px;\n  border-bottom: 1px solid var(--ef-border);\n  font-size: 14px;\n  color: var(--ef-fg-muted);\n  transition: color var(--ef-sweep), padding var(--ef-sweep), box-shadow var(--ef-sweep);\n}\n$R .rlc-feat-tabs button::before {\n  content: counter(ef-feat, decimal-leading-zero);\n  flex: none;\n  min-width: 20px;\n  color: var(--ef-fg-subtle);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .08em;\n}\n$R .rlc-feat-tabs button:hover { color: var(--ef-fg); padding-left: 6px; }\n$R .rlc-feat-tabs button[aria-current=true] {\n  color: var(--ef-fg);\n  font-weight: 700;\n  padding-left: 10px;\n  box-shadow: inset 3px 0 0 var(--ef-signal);\n}\n$R .rlc-feat-tabs button[aria-current=true]::before { color: var(--ef-accent-text); }\n\n$R .rlc-feat-side { bottom: 182px; }\n\n$R .rlc-feat-bg::after {\n  background:\n    linear-gradient(90deg, rgba(10, 10, 26, .9) 0%, rgba(10, 10, 26, .35) 38%, transparent 55%),\n    linear-gradient(0deg, rgba(10, 10, 26, .92) 0%, transparent 42%);\n}\n$R .rlc-feat-info { gap: 12px; }\n$R .rlc-feat-super {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--ef-fg);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n}\n$R .rlc-feat-super::before {\n  content: \"\";\n  width: 22px;\n  height: 10px;\n  background: var(--ef-hatch-dark), var(--ef-signal);\n}\n$R .rlc-feat-title { letter-spacing: -.02em; line-height: 1.02; text-shadow: 0 2px 18px rgba(10, 10, 26, .8); }\n$R .rlc-feat-desc { color: var(--ef-fg-muted); }\n$R .rlc-feat-thumb { border-radius: 0; border-width: 1px; border-color: var(--ef-border-strong); position: relative; }\n$R .rlc-feat-thumb[aria-pressed=true] { border-color: var(--ef-accent); box-shadow: 0 0 0 1px var(--ef-accent); }\n$R .rlc-feat-arrow { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .7); }\n$R .rlc-feat-arrow:hover { border-color: var(--ef-accent); }\n$R .rlc-feat-frame { border-radius: 0; }\n\n$R .rlc-home-play { bottom: 52px; left: 48px; }\n$R .rlc-home-play::before {\n  content: \"DEPLOY  //  0118\";\n  display: block;\n  margin-bottom: 10px;\n  padding-bottom: 8px;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n  white-space: pre;\n  background: var(--ef-chroma) left bottom / 72px 2px no-repeat;\n}\n$R .rlc-home-play .rlc-button[data-variant=primary] {\n  min-width: 220px;\n  justify-content: flex-start;\n  padding: 18px 64px 18px 22px;\n  font-size: 20px;\n  letter-spacing: .2em;\n}\n$R .rlc-home-play .rlc-button[data-variant=primary]::after { width: 34px; height: 18px; right: 16px; }\n\n$R .rlc-home-bare {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: rgba(10, 10, 26, .7);\n  backdrop-filter: none;\n}\n$R .rlc-home-bare:hover { border-color: var(--ef-accent); }\n$R .rlc-home-patch .rlc-button[data-variant=pill] {\n  font-size: 12px;\n  background: rgba(10, 10, 26, .7);\n}\n$R .rlc-home-patch .rlc-button[data-variant=pill] strong {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .1em;\n  text-transform: uppercase;\n}\n";
	})))();
}

var _21_home_deck_default;
function init__21_home_deck() {
	return (init__21_home_deck = __esmMin((() => {
		_21_home_deck_default = "\n$R .rlc-home-views { display: flex; height: 38px; border: 1px solid var(--ef-border-strong); background: rgba(10, 10, 26, .7); }\n$R .rlc-home-views button {\n  padding: 0 14px;\n  border: 0;\n  background: none;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n  text-transform: uppercase;\n  cursor: pointer;\n  transition: color var(--ef-sweep), background-color var(--ef-sweep);\n}\n$R .rlc-home-views button + button { border-left: 1px solid var(--ef-border-strong); }\n$R .rlc-home-views button:hover { color: var(--ef-fg); }\n$R .rlc-home-views button[aria-pressed=true] { color: var(--ef-fg); background: var(--ef-hatch-signal), var(--ef-signal-soft); box-shadow: inset 0 -2px 0 var(--ef-signal); }\n$R .rlc-home-views button:focus-visible { outline: 1px solid var(--ef-accent); outline-offset: -3px; }\n$R .rlc-home[data-view=deck] .rlc-home-patch { top: 58px; }\n\n$R .ef-deck { position: absolute; inset: 0; pointer-events: none; }\n$R .ef-deck::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  background:\n    linear-gradient(90deg, rgba(10, 10, 26, .8) 0%, rgba(10, 10, 26, .3) 34%, transparent 46%),\n    linear-gradient(270deg, rgba(10, 10, 26, .76) 0%, rgba(10, 10, 26, .28) 32%, transparent 44%);\n}\n$R .ef-deck-left, $R .ef-deck-right { position: absolute; display: flex; flex-direction: column; gap: 10px; pointer-events: auto; }\n$R .ef-deck-left { top: 30px; left: 48px; width: 380px; }\n$R .ef-deck-right { top: 108px; right: 40px; width: 400px; }\n\n$R .ef-deck-kicker, $R .ef-deck-head {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  margin: 0;\n  color: var(--ef-fg-muted);\n  font: 700 9px/12px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n  white-space: pre;\n}\n$R .ef-deck-kicker::before, $R .ef-deck-head::before { content: \"\"; flex: none; width: 6px; height: 6px; background: var(--ef-signal); }\n$R .ef-deck-head > span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-deck-link {\n  flex: none;\n  padding: 3px 7px;\n  border: 1px solid var(--ef-border-strong);\n  background: none;\n  color: var(--ef-fg-muted);\n  font: inherit;\n  letter-spacing: .14em;\n  cursor: pointer;\n  transition: color var(--ef-sweep), border-color var(--ef-sweep);\n}\n$R .ef-deck-link:hover { color: var(--ef-fg); border-color: var(--ef-accent); }\n\n$R .ef-deck-id { display: flex; flex-direction: column; gap: 8px; padding-bottom: 2px; }\n$R .ef-deck-id h1 {\n  margin: 0;\n  color: var(--ef-fg);\n  font: 800 30px/1.05 var(--ef-wide);\n  font-stretch: 110%;\n  text-shadow: 0 2px 14px rgba(10, 10, 26, .8);\n  overflow-wrap: break-word;\n}\n$R .ef-deck-id h1 small { margin-left: 8px; color: var(--ef-fg-subtle); font-size: 14px; font-weight: 600; letter-spacing: .04em; white-space: nowrap; }\n$R .ef-deck-level { display: flex; align-items: center; gap: 10px; }\n$R .ef-deck-level b { color: var(--ef-accent-text); font: 700 10px var(--ef-wide); font-stretch: 118%; letter-spacing: .16em; }\n$R .ef-deck-level .ef-deck-bar { width: 120px; }\n$R .ef-deck-level small { color: var(--ef-fg-subtle); font-size: 10px; font-variant-numeric: tabular-nums; }\n\n$R .ef-deck-bar { position: relative; display: block; height: 3px; background: rgba(239, 225, 214, .12); overflow: hidden; }\n$R .ef-deck-bar > i { position: absolute; inset: 0 auto 0 0; background: var(--ef-chroma); }\n\n$R .ef-deck-card {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  margin: 0;\n  padding: 11px 14px 12px;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .8), rgba(10, 10, 26, .8));\n  color: var(--ef-fg);\n  text-align: left;\n  font: inherit;\n}\n$R .ef-deck-card .ef-dos-scan { align-self: flex-start; }\n$R .ef-deck-empty { margin: 0; color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n\n$R .ef-deck-rank-main { display: flex; align-items: center; gap: 14px; }\n$R .ef-deck-crest { flex: none; width: 68px; height: 68px; background: center / contain no-repeat; filter: drop-shadow(0 4px 10px rgba(10, 10, 26, .7)); }\n$R .ef-deck-rank-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }\n$R .ef-deck-rank-text > b { font: 800 16px var(--ef-wide); font-stretch: 112%; letter-spacing: .08em; text-transform: uppercase; }\n$R .ef-deck-rank-text > span:not(.ef-deck-bar) { display: flex; align-items: baseline; gap: 8px; }\n$R .ef-deck-rank-text strong { font-size: 13px; font-variant-numeric: tabular-nums; }\n$R .ef-deck-rank-text em { font: 700 9px var(--ef-wide); font-style: normal; font-stretch: 112%; letter-spacing: .12em; }\n$R .ef-deck-rank-text em[data-sign=up], $R .ef-deck-stats dd[data-sign=up] { color: var(--ef-pg-blue, #6f9cc4); }\n$R .ef-deck-rank-text em[data-sign=down], $R .ef-deck-stats dd[data-sign=down] { color: var(--ef-pg-red, #e0709a); }\n$R .ef-deck-rank-text small { color: var(--ef-fg-muted); font-size: 11px; font-variant-numeric: tabular-nums; }\n$R .ef-deck-lp { height: 5px; background: repeating-linear-gradient(90deg, transparent 0 calc(25% - 1px), rgba(10, 10, 26, .9) calc(25% - 1px) 25%), rgba(239, 225, 214, .12); }\n$R .ef-deck-lp > i { background: var(--ef-accent); }\n$R .ef-deck-other { display: flex; gap: 8px; margin: 0; padding-top: 8px; border-top: 1px solid var(--ef-border); color: var(--ef-fg-muted); font-size: 12px; }\n$R .ef-deck-other span { color: var(--ef-fg-subtle); font: 700 9px/16px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; }\n$R .ef-deck-decay {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  margin: 0;\n  padding: 5px 8px;\n  border: 1px solid rgba(226, 85, 107, .65);\n  background: var(--ef-hatch-signal), rgba(184, 41, 106, .24);\n  font: 800 9px var(--ef-wide);\n  font-stretch: 108%;\n  letter-spacing: .08em;\n}\n$R .ef-deck-decay[data-level=watch] { border-color: rgba(216, 178, 106, .6); background: rgba(216, 178, 106, .12); }\n$R .ef-deck-decay > i { flex: none; display: inline-grid; place-items: end center; width: 12px; height: 11px; background: #e2556b; color: var(--ef-ink); font: 900 8px/1 var(--ef-wide); font-style: normal; clip-path: polygon(50% 0, 100% 100%, 0 100%); }\n$R .ef-deck-decay[data-level=watch] > i { background: var(--ef-gold); }\n\n$R .ef-deck-stats { display: grid; grid-template-columns: repeat(4, auto); justify-content: start; margin: 0; }\n$R .ef-deck-stats > div { display: flex; flex-direction: column; gap: 3px; padding: 0 14px; border-left: 1px solid var(--ef-border); }\n$R .ef-deck-stats > div:first-child { padding-left: 0; border-left: 0; }\n$R .ef-deck-stats dt { color: var(--ef-fg-subtle); font: 700 8px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; white-space: nowrap; }\n$R .ef-deck-stats dd { margin: 0; font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }\n$R .ef-deck-pips { display: flex; flex-wrap: wrap; gap: 3px; }\n$R .ef-deck-pips i { width: 10px; height: 10px; border: 1px solid transparent; }\n$R .ef-deck-pips i[data-win=true] { background: var(--ef-pg-blue, #6f9cc4); }\n$R .ef-deck-pips i[data-win=false] { border-color: var(--ef-pg-red, #e0709a); background: var(--ef-hatch-signal); }\n$R .ef-deck-streak { margin: 0; font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; white-space: pre; }\n$R .ef-deck-streak[data-win=true] { color: var(--ef-pg-blue, #6f9cc4); }\n$R .ef-deck-streak[data-win=false] { color: #ff8fa0; }\n\n$R .ef-deck-last { min-height: 146px; justify-content: flex-end; overflow: hidden; cursor: pointer; transition: border-color var(--ef-sweep); }\n$R .ef-deck-last:hover { border-color: var(--ef-accent); }\n$R .ef-deck-last:focus-visible { outline: 1px solid var(--ef-accent); outline-offset: 3px; }\n$R .ef-deck-splash { position: absolute; inset: 0; z-index: 0; background: #0b1426 70% 20% / cover no-repeat; transition: transform .6s cubic-bezier(.16, 1, .3, 1); }\n$R .ef-deck-splash::after { content: \"\"; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(10, 10, 26, .94) 0%, rgba(10, 10, 26, .72) 45%, rgba(10, 10, 26, .2) 100%), linear-gradient(0deg, rgba(10, 10, 26, .6) 0%, transparent 50%); }\n$R .ef-deck-last:hover .ef-deck-splash { transform: scale(1.03); }\n$R .ef-deck-last > :not(.ef-deck-splash) { position: relative; z-index: 1; }\n$R .ef-deck-last > .ef-deck-head { position: absolute; top: 11px; left: 14px; right: 14px; }\n$R .ef-deck-result { font: 800 24px/1 var(--ef-wide); font-stretch: 118%; letter-spacing: .1em; }\n$R .ef-deck-last[data-result=victory] .ef-deck-result { color: var(--ef-pg-blue, #6f9cc4); }\n$R .ef-deck-last[data-result=defeat] .ef-deck-result { color: var(--ef-pg-red, #e0709a); }\n$R .ef-deck-last[data-result=remake] .ef-deck-result { color: var(--ef-fg-muted); }\n$R .ef-deck-last[data-result=victory] { box-shadow: inset 3px 0 0 var(--ef-pg-blue, #6f9cc4); }\n$R .ef-deck-last[data-result=defeat] { box-shadow: inset 3px 0 0 var(--ef-pg-red, #e0709a); }\n$R .ef-deck-champ { display: flex; align-items: baseline; gap: 10px; font-size: 14px; font-weight: 700; }\n$R .ef-deck-champ small { color: var(--ef-fg-muted); font-size: 11px; font-weight: 500; }\n$R .ef-deck-line { display: flex; }\n$R .ef-deck-line > span { display: flex; flex-direction: column; gap: 2px; padding: 0 11px; border-left: 1px solid var(--ef-border); font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap; }\n$R .ef-deck-line > span:first-child { padding-left: 0; border-left: 0; }\n$R .ef-deck-line small { color: var(--ef-fg-subtle); font: 700 8px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n\n$R .ef-deck-form { display: flex; flex-direction: column; gap: 6px; }\n$R .ef-deck-form > span { color: var(--ef-fg-muted); font-size: 11px; font-variant-numeric: tabular-nums; }\n$R .ef-deck-champs { display: flex; flex-direction: column; gap: 5px; margin: 0; padding: 8px 0 0; border-top: 1px solid var(--ef-border); list-style: none; }\n$R .ef-deck-champs li { display: grid; grid-template-columns: 24px 1fr auto; align-items: center; gap: 10px; }\n$R .ef-deck-champs img { width: 24px; height: 24px; border: 1px solid var(--ef-border-strong); }\n$R .ef-deck-champs b { font-size: 12px; }\n$R .ef-deck-champs span { color: var(--ef-fg-muted); font-size: 11px; font-variant-numeric: tabular-nums; }\n\n$R .ef-deck-order-list { display: flex; flex-direction: column; gap: 9px; margin: 0; padding: 0; list-style: none; }\n$R .ef-deck-order-list li { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 3px 10px; }\n$R .ef-deck-tag { grid-column: 1 / -1; color: var(--ef-accent-text); font: 700 8px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-deck-order-list li[data-kind=weekly] .ef-deck-tag { color: var(--ef-peri); }\n$R .ef-deck-order-list b { grid-column: 1 / -1; font-size: 12px; font-weight: 600; }\n$R .ef-deck-order-list .ef-deck-bar { grid-column: 1; }\n$R .ef-deck-order-list small { grid-column: 2; color: var(--ef-fg-muted); font-size: 10px; font-variant-numeric: tabular-nums; white-space: nowrap; }\n\n$R[data-motion=off] .ef-deck-splash, $R[data-motion=reduced] .ef-deck-splash { transition: none; }\n";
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
		_40_lobby_default = "\n$R .rlc-stage {\n  counter-reset: ef-op;\n  align-items: flex-end;\n  justify-content: center;\n  gap: 12px;\n  padding: 0 32px 132px 24px;\n}\n$R .rlc-lobby[data-ef-tools]:not([data-custom=true]) .rlc-stage > .rlc-col[data-empty=true] { display: none; }\n\n$R .rlc-stage > .rlc-col {\n  counter-increment: ef-op;\n  flex: 0 1 176px;\n  height: 300px;\n  min-width: 0;\n  padding: 0 6px 10px !important;\n  justify-content: flex-end;\n  border: 1px solid var(--ef-border-strong);\n  box-shadow: 0 14px 30px rgba(10, 10, 26, .45);\n  animation-name: ef-op-in;\n  animation-duration: .6s;\n  animation-timing-function: cubic-bezier(.16, 1, .3, 1);\n  animation-fill-mode: both;\n}\n@keyframes ef-op-in {\n  from { opacity: 0; transform: translateY(28px) scale(.96); }\n}\n$R .rlc-stage > .rlc-col:not([data-empty=true]) {\n  background: var(--ef-crop-mark), var(--ef-banner, linear-gradient(170deg, #142440, #0a0a1a));\n}\n$R .rlc-stage > .rlc-col > .rlc-col-splash { display: none; }\n$R .rlc-stage > .rlc-col::after {\n  inset: 0;\n  -webkit-mask-image: none;\n  background: linear-gradient(180deg, rgba(10, 10, 26, .2) 0%, transparent 26%, rgba(10, 10, 26, .5) 52%, rgba(10, 10, 26, .94) 78%);\n}\n$R .rlc-stage > .rlc-col[data-empty=true]::after { display: none; }\n$R .rlc-stage > .rlc-col::before {\n  content: counter(ef-op, decimal-leading-zero);\n  position: absolute;\n  z-index: 2;\n  top: 10px;\n  left: 11px;\n  color: transparent;\n  -webkit-text-stroke: 1px rgba(239, 225, 214, .55);\n  font: 800 26px/1 var(--ef-wide);\n  font-stretch: 125%;\n  letter-spacing: -.02em;\n  pointer-events: none;\n}\n$R .rlc-stage > .rlc-col[data-empty=true]::before { -webkit-text-stroke-color: rgba(239, 225, 214, .22); }\n\n$R .rlc-stage > .rlc-col[data-local=true] {\n  border-color: var(--ef-signal);\n  box-shadow: inset 0 -3px 0 var(--ef-signal), 0 14px 30px rgba(10, 10, 26, .45);\n  background:\n    url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 8'%3E%3Cpath fill='%23b8296a' d='M0 0h14L7 8z'/%3E%3C/svg%3E\") 50% 0 / 14px 8px no-repeat,\n    var(--ef-crop-mark), var(--ef-banner, linear-gradient(170deg, #142440, #0a0a1a));\n}\n\n$R .rlc-stage > .rlc-col .rlc-col-info::after {\n  color: var(--ef-fg-muted);\n  font: 600 10px/1.2 'Urbanist Variable', 'Microsoft YaHei', 'Segoe UI', sans-serif;\n  letter-spacing: .08em;\n  white-space: pre;\n  max-width: 100%;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  margin-top: 1px;\n}\n\n$R .rlc-col-info { border-radius: 0; text-shadow: 0 1px 6px rgba(10, 10, 26, .9); }\n$R .rlc-stage > .rlc-col .rlc-col-info, $R .rlc-stage > .rlc-col .rlc-col-main { gap: 5px; padding: 4px 2px; width: 100%; }\n$R .rlc-col-info::before {\n  content: \"OPERATOR  //  \" counter(ef-op, decimal-leading-zero);\n  white-space: pre;\n  color: var(--ef-fg-muted);\n  font: 700 8px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n  padding: 0 0 5px;\n  background: var(--ef-chroma) center bottom / 40px 2px no-repeat;\n}\n$R .rlc-col-name { letter-spacing: -.015em; }\n$R .rlc-stage > .rlc-col .rlc-col-name { font-size: 15px; gap: 5px; }\n$R .rlc-col-leader { color: var(--ef-gold); }\n$R .rlc-stage > .rlc-col .rlc-pos { gap: 5px; }\n$R .rlc-stage > .rlc-col .rlc-pos-slot { width: 28px; height: 28px; }\n$R .rlc-stage > .rlc-col .rlc-pos-slot .rlc-role, $R .rlc-stage > .rlc-col .rlc-pos-slot img { width: 17px; height: 17px; }\n$R .rlc-stage > .rlc-col .rlc-rank { font-size: 11px; gap: 4px; }\n$R .rlc-stage > .rlc-col .rlc-rank img { width: 16px; height: 16px; }\n$R .rlc-stage > .rlc-col .rlc-col-menu { top: 6px; right: 6px; width: 24px; height: 24px; font-size: 12px; }\n$R .rlc-stage > .rlc-col .ef-bn-button {\n  position: absolute;\n  top: 6px;\n  right: 6px;\n  z-index: 2;\n  display: grid;\n  place-items: center;\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .8);\n  color: var(--ef-fg-muted);\n  cursor: pointer;\n  opacity: .8;\n  transition: opacity var(--ef-sweep), border-color var(--ef-sweep), color var(--ef-sweep);\n}\n$R .rlc-stage > .rlc-col:hover .ef-bn-button, $R .rlc-stage > .rlc-col .ef-bn-button[aria-expanded=true] { opacity: 1; }\n$R .rlc-stage > .rlc-col .ef-bn-button:hover, $R .rlc-stage > .rlc-col .ef-bn-button[aria-expanded=true] { border-color: var(--ef-accent); color: var(--ef-fg); }\n$R .rlc-stage > .rlc-col .ef-bn-button:focus-visible { outline: 1px solid var(--ef-accent); outline-offset: 2px; }\n$R .ef-bn-button svg { width: 12px; height: 12px; fill: none; stroke: currentColor; stroke-width: 1.4; }\n$R .ef-bn-panel {\n  position: fixed;\n  z-index: 60;\n  width: 330px;\n  max-height: 430px;\n  overflow-y: auto;\n  padding: 12px;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .96), rgba(10, 10, 26, .96));\n  box-shadow: 0 18px 44px rgba(10, 10, 26, .6);\n  animation: ef-wp-in .28s cubic-bezier(.16, 1, .3, 1) both;\n}\n$R .ef-bn-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }\n$R .ef-bn-tile {\n  position: relative;\n  aspect-ratio: 3 / 4;\n  padding: 0;\n  border: 1px solid var(--ef-border);\n  background: #0b1426 50% 30% / cover no-repeat;\n  cursor: pointer;\n  transition: border-color var(--ef-sweep);\n}\n$R .ef-bn-tile:hover { border-color: var(--ef-border-strong); }\n$R .ef-bn-tile[aria-pressed=true] { border-color: var(--ef-accent); box-shadow: 0 0 0 1px var(--ef-accent); }\n$R .ef-bn-tile span {\n  position: absolute;\n  left: 0;\n  bottom: 0;\n  padding: 2px 6px;\n  background: rgba(10, 10, 26, .82);\n  color: var(--ef-fg);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .12em;\n}\n\n$R .rlc-stage > .rlc-col[data-empty=true] {\n  justify-content: center;\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .26), rgba(10, 10, 26, .26));\n  border-color: var(--ef-border);\n  box-shadow: none;\n}\n$R .rlc-col-invite, $R .rlc-col-empty > button {\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .72);\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n  padding: 9px 12px;\n}\n$R .rlc-col-invite:hover, $R .rlc-col-empty > button:hover { border-color: var(--ef-accent); color: var(--ef-fg); }\n$R .rlc-col-wait { border-radius: 0; background: rgba(10, 10, 26, .85); }\n$R .rlc-col-wait i { border-radius: 0; }\n\n$R .rlc-lobby[data-custom=true] .rlc-stage { padding-top: 10px; padding-bottom: 6px; }\n$R .rlc-lobby[data-custom=true] .rlc-stage[data-band=blue] { align-items: flex-end; border-bottom: 0; }\n$R .rlc-lobby[data-custom=true] .rlc-stage[data-band=red] { align-items: flex-start; padding-top: 6px; padding-bottom: 132px; }\n$R .rlc-lobby[data-custom=true] .rlc-stage > .rlc-col { height: 214px; }\n$R .rlc-stage[data-band=blue] > .rlc-col { border-color: rgba(111, 156, 196, .6); }\n$R .rlc-stage[data-band=red] > .rlc-col { border-color: rgba(226, 85, 107, .55); }\n$R .rlc-stage[data-band=blue] > .rlc-col[data-empty=true] { background: var(--ef-crop-mark), linear-gradient(rgba(49, 78, 108, .26), rgba(49, 78, 108, .26)); }\n$R .rlc-stage[data-band=red] > .rlc-col[data-empty=true] { background: var(--ef-crop-mark), linear-gradient(rgba(184, 41, 106, .16), rgba(184, 41, 106, .16)); }\n\n$R .rlc-pos-slot {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: rgba(10, 10, 26, .75);\n}\n$R button.rlc-pos-slot:hover, $R button.rlc-pos-slot[aria-expanded=true] { border-color: var(--ef-accent); }\n$R .rlc-pos-picker {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(rgba(11, 20, 38, .97), rgba(11, 20, 38, .97));\n  backdrop-filter: none;\n}\n$R .rlc-pos-option { border-radius: 0; }\n$R .rlc-pos-option[aria-pressed=true] { border-color: var(--ef-accent); background: var(--ef-signal-soft); }\n$R .rlc-pos-option[data-scarce=true]::after, $R .rlc-pos-slot[data-scarce=true]::after { border-radius: 0; }\n\n$R .rlc-bar {\n  position: relative;\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-ruler), var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .6), rgba(10, 10, 26, .6));\n  backdrop-filter: none;\n  padding: 12px 14px 14px;\n}\n$R .rlc-bar::before {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  left: -1px;\n  width: 96px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .rlc-bar-mode { border-radius: 0; }\n$R .rlc-bar-mode .rlc-emblem { color: var(--ef-accent); }\n$R button.rlc-bar-mode:hover { border-color: var(--ef-border-strong); background: var(--ef-surface-1); }\n$R .rlc-bar-queue { letter-spacing: -.01em; }\n$R .rlc-bar-title small, $R .rlc-bar-end small {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 700;\n  font-size: 10px;\n  letter-spacing: .16em;\n  text-transform: uppercase;\n}\n$R .rlc-bar-clock {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 800;\n  font-variant-numeric: tabular-nums;\n  letter-spacing: .04em;\n  color: var(--ef-fg);\n}\n$R .rlc-bar-error { border-radius: 0; }\n\n$R .rlc-qpill {\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: linear-gradient(var(--ef-signal), var(--ef-signal)) left top / 3px 100% no-repeat, rgba(11, 20, 38, .96);\n  backdrop-filter: none;\n}\n$R .rlc-qpill-open { border-radius: 0; }\n$R .rlc-qpill-open:hover { background: var(--ef-surface-1); }\n$R .rlc-qpill-clock {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 800;\n  font-variant-numeric: tabular-nums;\n}\n$R .rlc-qpill-cancel { border-radius: 0; }\n$R .rlc-qpill-cancel:hover { background: var(--ef-signal); color: var(--ef-fg); }\n\n$R .rlc-invites > * { border-radius: 0; }\n\n$R .rlc-voice { font-family: var(--ef-wide); font-stretch: 112%; font-weight: 700; font-size: 11px; letter-spacing: .14em; text-transform: uppercase; }\n$R .rlc-voice[data-live=true] { border-color: var(--ef-accent); box-shadow: inset 3px 0 0 var(--ef-accent); }\n$R .rlc-voice-count { color: var(--ef-fg-muted); }\n$R .rlc-voice-count[data-speaking=true], $R .rlc-voice-sec[data-channel=on] .rlc-voice-sec-state { color: var(--ef-accent-text); }\n$R .rlc-voice-self[data-muted=true], $R .rlc-voice-mic[data-muted=true], $R .rlc-voice-mark[data-state=muted] { color: #ff8fa0; }\n$R .rlc-voice-pop {\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(rgb(12, 12, 30), rgb(12, 12, 30));\n  box-shadow: 0 18px 44px rgba(10, 10, 26, .6);\n  text-transform: none;\n  letter-spacing: normal;\n}\n$R .rlc-voice-pop-title { font-size: 10px; letter-spacing: .18em; color: var(--ef-accent-text); }\n$R .rlc-voice-sec, $R .rlc-voice-me { border-top-color: var(--ef-border); }\n$R .rlc-voice-sec-head h3, $R .rlc-voice-sec-state, $R .rlc-voice-key {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 700;\n  text-transform: uppercase;\n}\n$R .rlc-voice-sec-head h3 { font-size: 12px; letter-spacing: .16em; color: var(--ef-fg); }\n$R .rlc-voice-sec-state { font-size: 9px; letter-spacing: .16em; color: var(--ef-fg-subtle); }\n$R .rlc-voice-key { border-color: var(--ef-border-strong); font-size: 9px; letter-spacing: .1em; color: var(--ef-fg-muted); }\n$R .rlc-voice-note, $R .rlc-voice-shared { color: var(--ef-fg-muted); }\n$R .rlc-voice-dot { border-radius: 0; background: var(--ef-fg-subtle); }\n$R .rlc-voice-person[data-speaking=true] .rlc-voice-dot { background: var(--ef-accent); box-shadow: 0 0 8px var(--ef-accent); }\n$R .rlc-voice-mic { border-color: var(--ef-border-strong); }\n$R .rlc-voice-mic:hover:not(:disabled) { border-color: var(--ef-accent); background: var(--ef-surface-1); }\n$R .rlc-voice-level input { accent-color: var(--ef-accent); }\n$R .rlc-voice-level output { font-family: var(--ef-wide); font-stretch: 112%; font-size: 10px; color: var(--ef-fg-muted); }\n$R .rlc-voice-mark { color: var(--ef-fg-subtle); }\n$R .rlc-voice-mark[data-state=speaking] { color: var(--ef-accent); }\n\n$R .rlc-lobby[data-ef-tools] .rlc-bar > .rlc-col-invite { display: none; }\n$R .ef-lobby-tools {\n  position: absolute;\n  z-index: 7;\n  top: 24px;\n  left: 24px;\n  display: flex;\n  gap: 8px;\n}\n$R .ef-tool {\n  height: 42px;\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  padding: 0 16px 0 14px;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .74);\n  color: var(--ef-fg);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n  cursor: pointer;\n  transition: border-color var(--ef-sweep), background-color var(--ef-sweep);\n}\n$R .ef-tool:hover:not(:disabled), $R .ef-tool[aria-expanded=true] { border-color: var(--ef-accent); background-color: rgba(19, 33, 59, .9); }\n$R .ef-tool:focus-visible { outline: 1px solid var(--ef-accent); outline-offset: 3px; }\n$R .ef-tool:disabled { opacity: .4; cursor: default; }\n$R .ef-tool[data-kind=invite] { box-shadow: inset 3px 0 0 var(--ef-signal); }\n$R .ef-tool[data-kind=invite] b { color: var(--ef-accent-text); font-size: 15px; letter-spacing: 0; }\n$R .ef-tool-thumb {\n  width: 46px;\n  height: 26px;\n  border: 1px solid var(--ef-border-strong);\n  background: #0b1426 center / cover no-repeat;\n}\n$R .ef-tool-text { display: flex; flex-direction: column; align-items: flex-start; gap: 3px; line-height: 1; }\n$R .ef-tool-text small { color: var(--ef-fg-muted); font-size: 9px; letter-spacing: .16em; }\n\n$R .ef-lobby-music { position: relative; }\n$R .ef-tool[data-kind=music] { padding: 0; gap: 0; cursor: default; box-shadow: inset 3px 0 0 var(--ef-accent); }\n$R .ef-tool[data-open=true] { border-color: var(--ef-accent); background-color: rgba(19, 33, 59, .9); }\n$R .ef-mu-toggle, $R .ef-mu-open {\n  height: 100%;\n  display: inline-flex;\n  align-items: center;\n  border: 0;\n  background: none;\n  color: inherit;\n  font: inherit;\n  letter-spacing: inherit;\n  text-transform: inherit;\n  cursor: pointer;\n}\n$R .ef-mu-toggle { justify-content: center; width: 46px; border-right: 1px solid var(--ef-border-strong); }\n$R .ef-mu-toggle:hover { background: var(--ef-surface-hover, rgba(255, 255, 255, .06)); }\n$R .ef-mu-open { padding: 0 16px 0 12px; }\n$R .ef-mu-toggle:focus-visible, $R .ef-mu-open:focus-visible { outline: 1px solid var(--ef-accent); outline-offset: -4px; }\n$R .ef-mu-toggle svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }\n$R .ef-tool[data-kind=music][data-muted=true] { box-shadow: inset 3px 0 0 #e2556b; }\n$R .ef-tool[data-muted=true] .ef-mu-toggle, $R .ef-tool[data-muted=true] .ef-tool-text small { color: #ff8fa0; }\n$R .ef-mu-eq { display: flex; align-items: flex-end; gap: 2px; height: 14px; }\n$R .ef-mu-eq i { width: 3px; height: 100%; background: var(--ef-accent); transform-origin: bottom; animation: ef-mu-eq 1.1s ease-in-out infinite alternate; }\n$R .ef-mu-eq i:nth-child(2) { animation-duration: .9s; animation-delay: -.4s; }\n$R .ef-mu-eq i:nth-child(3) { animation-duration: 1.3s; animation-delay: -.7s; }\n$R .ef-mu-eq i:nth-child(4) { animation-duration: 1s; animation-delay: -.2s; }\n@keyframes ef-mu-eq { from { transform: scaleY(.25); } to { transform: scaleY(1); } }\n$R[data-motion=off] .ef-mu-eq i, $R[data-motion=reduced] .ef-mu-eq i { animation: none; transform: scaleY(.6); }\n$R .ef-mu-panel {\n  position: absolute;\n  top: 52px;\n  left: 0;\n  width: 460px;\n  padding: 14px;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .96), rgba(10, 10, 26, .96));\n  box-shadow: 0 18px 44px rgba(10, 10, 26, .6);\n  animation: ef-wp-in .28s cubic-bezier(.16, 1, .3, 1) both;\n}\n$R .ef-mu-panel[hidden] { display: none; }\n$R .ef-mu-track {\n  display: grid;\n  grid-template-columns: 1fr auto;\n  align-items: end;\n  gap: 4px 12px;\n  margin: 0 0 4px;\n  padding: 0 10px 12px;\n  border-bottom: 1px solid var(--ef-border);\n}\n$R .ef-mu-track b { grid-column: 1; color: var(--ef-fg); font-size: 16px; }\n$R .ef-mu-track small { grid-column: 1; color: var(--ef-fg-muted); font-size: 11px; }\n$R .ef-mu-out {\n  grid-column: 2;\n  grid-row: 1 / span 2;\n  padding: 4px 8px;\n  border: 1px solid var(--ef-border-strong);\n  color: var(--ef-accent-text);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .16em;\n}\n$R .ef-mu-panel .rlc-st-line { padding: 10px; }\n$R .ef-mu-panel .rlc-st-range input { width: 150px; }\n$R .ef-mu-note { margin: 8px 10px 0; color: var(--ef-fg-muted); font-size: 11px; line-height: 1.4; }\n\n$R .ef-wp-panel {\n  position: absolute;\n  top: 52px;\n  left: 0;\n  width: 588px;\n  max-height: 452px;\n  overflow-y: auto;\n  padding: 14px;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .96), rgba(10, 10, 26, .96));\n  box-shadow: 0 18px 44px rgba(10, 10, 26, .6);\n  animation: ef-wp-in .28s cubic-bezier(.16, 1, .3, 1) both;\n}\n$R .ef-wp-panel[hidden] { display: none; }\n@keyframes ef-wp-in { from { opacity: 0; transform: translateY(-8px); } }\n$R .ef-wp-head {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  margin: 0 0 12px;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n}\n$R .ef-wp-head::before { content: \"\"; width: 8px; height: 8px; background: var(--ef-signal); }\n$R .ef-wp-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }\n$R .ef-wp-tile {\n  position: relative;\n  aspect-ratio: 16 / 9;\n  padding: 0;\n  border: 1px solid var(--ef-border);\n  background: #0b1426 center / cover no-repeat;\n  cursor: pointer;\n  transition: border-color var(--ef-sweep);\n}\n$R .ef-wp-tile:hover { border-color: var(--ef-border-strong); }\n$R .ef-wp-tile[aria-pressed=true] { border-color: var(--ef-accent); box-shadow: 0 0 0 1px var(--ef-accent); }\n$R .ef-wp-tile[aria-pressed=true]::after {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  left: 50%;\n  width: 12px;\n  height: 7px;\n  transform: translateX(-50%);\n  background: var(--ef-accent);\n  clip-path: polygon(0 0, 100% 0, 50% 100%);\n}\n$R .ef-wp-tile span {\n  position: absolute;\n  left: 0;\n  bottom: 0;\n  padding: 2px 6px;\n  background: rgba(10, 10, 26, .82);\n  color: var(--ef-fg);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .12em;\n}\n$R .ef-wp-tile[data-default] { background-image: none; background-color: rgba(19, 33, 59, .7); }\n$R .ef-wp-tile[data-default] span { position: static; display: grid; place-items: center; height: 100%; background: none; color: var(--ef-fg-muted); }\n\n$R .rlc-app[data-screen=lobby] .rlc-bar-wrap { left: 24px; right: 32px; }\n$R .rlc-app[data-screen=lobby] .rlc-ctx {\n  top: 78px;\n  bottom: auto;\n  left: 88px;\n  width: clamp(300px, 26cqw, 460px);\n}\n$R .rlc-app[data-screen=lobby] .rlc-ctx[data-open=true] { height: clamp(200px, calc(100cqh - 522px), 640px); max-height: none; }\n$R .rlc-app[data-screen=lobby][data-lobby=custom] .rlc-ctx[data-open=true] { height: clamp(200px, calc(100cqh - 600px), 640px); }\n$R[data-ef-gallery] .rlc-app[data-screen=lobby] .rlc-ctx { visibility: hidden; }\n\n$R .rlc-inv-label, $R .rlc-inv-available, $R .rlc-inv-head { font-family: var(--ef-wide); font-stretch: 112%; }\n$R .rlc-inv-label { color: var(--ef-fg-muted); font-weight: 700; letter-spacing: .18em; }\n$R .rlc-inv-search { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .62); }\n$R .rlc-inv-search:focus-within { border-bottom-color: var(--ef-accent); }\n$R .rlc-inv-search .rlc-input { border: 0; background: transparent; }\n$R .rlc-inv-available { font-weight: 800; letter-spacing: .14em; }\n$R .rlc-inv-head { border-radius: 0; background: var(--ef-surface-1); font-weight: 700; letter-spacing: .14em; }\n$R .rlc-inv-head:hover { box-shadow: inset 2px 0 0 var(--ef-accent); }\n$R .rlc-inv-player { border-radius: 0; }\n$R .rlc-inv-player:hover { background: var(--ef-signal-soft); }\n$R .rlc-inv-check { border-color: var(--ef-border-strong); }\n";
	})))();
}

var _41_lobby_banners_default;
function init__41_lobby_banners() {
	return (init__41_lobby_banners = __esmMin((() => {
		_41_lobby_banners_default = "$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-xaihi\"] { --ef-banner: url(\"img/banners/ef-xaihi.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-xaihi\"] .rlc-col-info::after { content: \"ART  原野香久山\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-argentflow\"] { --ef-banner: url(\"img/banners/ef-argentflow.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-argentflow\"] .rlc-col-info::after { content: \"ART  ALZiMi\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-camille\"] { --ef-banner: url(\"img/banners/ef-camille.jpg\") 83% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-camille\"] .rlc-col-info::after { content: \"ART  起ID无能\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-ember\"] { --ef-banner: url(\"img/banners/ef-ember.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-ember\"] .rlc-col-info::after { content: \"ART  STAR影法师\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-perlica\"] { --ef-banner: url(\"img/banners/ef-perlica.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-perlica\"] .rlc-col-info::after { content: \"ART  STAR影法师\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-si\"] { --ef-banner: url(\"img/banners/ef-si.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"ef-si\"] .rlc-col-info::after { content: \"ART  Maeka\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"faker_1\"] { --ef-banner: url(\"img/banners/faker_1.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"faker_1\"] .rlc-col-info::after { content: \"ART  zizizi自闭人\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"lny2023\"] { --ef-banner: url(\"img/banners/lny2023.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"lny2023\"] .rlc-col-info::after { content: \"ART  科学\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-akekuri\"] { --ef-banner: url(\"img/banners/op-akekuri.jpg\") 50% 23% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-akekuri\"] .rlc-col-info::after { content: \"ART  BBokyo\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-alesh\"] { --ef-banner: url(\"img/banners/op-alesh.jpg\") 50% 22% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-alesh\"] .rlc-col-info::after { content: \"ART  叶木森山\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-antal\"] { --ef-banner: url(\"img/banners/op-antal.jpg\") 50% 31% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-antal\"] .rlc-col-info::after { content: \"ART  黑犬\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-arcane\"] { --ef-banner: url(\"img/banners/op-arcane.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-arcane\"] .rlc-col-info::after { content: \"ART  Eteru\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-arclight\"] { --ef-banner: url(\"img/banners/op-arclight.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-arclight\"] .rlc-col-info::after { content: \"ART  Z3zz\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-ardelia\"] { --ef-banner: url(\"img/banners/op-ardelia.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-ardelia\"] .rlc-col-info::after { content: \"ART  温泉瓜\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-argentflow\"] { --ef-banner: url(\"img/banners/op-argentflow.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-argentflow\"] .rlc-col-info::after { content: \"ART  李吉吉\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-avywenna\"] { --ef-banner: url(\"img/banners/op-avywenna.jpg\") 50% 31% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-avywenna\"] .rlc-col-info::after { content: \"ART  se_eeeee\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-camille\"] { --ef-banner: url(\"img/banners/op-camille.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-camille\"] .rlc-col-info::after { content: \"ART  se_eeeee\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-catcher\"] { --ef-banner: url(\"img/banners/op-catcher.jpg\") 50% 35% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-catcher\"] .rlc-col-info::after { content: \"ART  九鸟山\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-chenqianyu\"] { --ef-banner: url(\"img/banners/op-chenqianyu.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-chenqianyu\"] .rlc-col-info::after { content: \"ART  Kieed\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-dapan\"] { --ef-banner: url(\"img/banners/op-dapan.jpg\") 50% 31% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-dapan\"] .rlc-col-info::after { content: \"ART  黑犬\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-ember\"] { --ef-banner: url(\"img/banners/op-ember.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-ember\"] .rlc-col-info::after { content: \"ART  へいろー\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-endministrator\"] { --ef-banner: url(\"img/banners/op-endministrator.jpg\") 50% 32% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-endministrator\"] .rlc-col-info::after { content: \"ART  廻轉\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-estella\"] { --ef-banner: url(\"img/banners/op-estella.jpg\") 50% 38% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-estella\"] .rlc-col-info::after { content: \"ART  余音RinA\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-fluorite\"] { --ef-banner: url(\"img/banners/op-fluorite.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-fluorite\"] .rlc-col-info::after { content: \"ART  Doppel\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-gilberta\"] { --ef-banner: url(\"img/banners/op-gilberta.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-gilberta\"] .rlc-col-info::after { content: \"ART  LM7\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-laevatain\"] { --ef-banner: url(\"img/banners/op-laevatain.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-laevatain\"] .rlc-col-info::after { content: \"ART  嘴広コウ\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-lastrite\"] { --ef-banner: url(\"img/banners/op-lastrite.jpg\") 50% 32% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-lastrite\"] .rlc-col-info::after { content: \"ART  Cenm0\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-lifeng\"] { --ef-banner: url(\"img/banners/op-lifeng.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-lifeng\"] .rlc-col-info::after { content: \"ART  Eteru\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-liino\"] { --ef-banner: url(\"img/banners/op-liino.jpg\") 50% 31% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-liino\"] .rlc-col-info::after { content: \"ART  수줍\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-mifu\"] { --ef-banner: url(\"img/banners/op-mifu.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-mifu\"] .rlc-col-info::after { content: \"ART  u介\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-perlica\"] { --ef-banner: url(\"img/banners/op-perlica.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-perlica\"] .rlc-col-info::after { content: \"ART  大明\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-pogranichnik\"] { --ef-banner: url(\"img/banners/op-pogranichnik.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-pogranichnik\"] .rlc-col-info::after { content: \"ART  FE\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-purrchena\"] { --ef-banner: url(\"img/banners/op-purrchena.jpg\") 50% 35% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-purrchena\"] .rlc-col-info::after { content: \"ART  黑犬\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-rossi\"] { --ef-banner: url(\"img/banners/op-rossi.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-rossi\"] .rlc-col-info::after { content: \"ART  Yukuso\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-si\"] { --ef-banner: url(\"img/banners/op-si.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-si\"] .rlc-col-info::after { content: \"ART  수줍(Sjoop)\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-tangtang\"] { --ef-banner: url(\"img/banners/op-tangtang.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-tangtang\"] .rlc-col-info::after { content: \"ART  Samail\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-typhoeus\"] { --ef-banner: url(\"img/banners/op-typhoeus.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-typhoeus\"] .rlc-col-info::after { content: \"ART  LM7\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-wulfgard\"] { --ef-banner: url(\"img/banners/op-wulfgard.jpg\") 50% 21% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-wulfgard\"] .rlc-col-info::after { content: \"ART  FE\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-xaihi\"] { --ef-banner: url(\"img/banners/op-xaihi.jpg\") 50% 28% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-xaihi\"] .rlc-col-info::after { content: \"ART  se_eeeee\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-yvonne\"] { --ef-banner: url(\"img/banners/op-yvonne.jpg\") 50% 36% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-yvonne\"] .rlc-col-info::after { content: \"ART  u介\"; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-zhuangfangyi\"] { --ef-banner: url(\"img/banners/op-zhuangfangyi.jpg\") 50% 35% / cover no-repeat; }\n$R .rlc-stage > .rlc-col[data-ef-banner=\"op-zhuangfangyi\"] .rlc-col-info::after { content: \"ART  LM7\"; }\n";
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

var _52_ranknotice_default;
function init__52_ranknotice() {
	return (init__52_ranknotice = __esmMin((() => {
		_52_ranknotice_default = "\n$R .ef-rankup {\n  --ef-rk-tint: var(--ef-accent);\n  --ef-rk-step: .34s;\n  --ef-rk-beam: calc(2.55s + var(--ef-rk-step) * 5);\n  --ef-rk-drop: calc(var(--ef-rk-beam) + .02s);\n  --ef-rk-t: calc(var(--ef-rk-beam) + .23s);\n  --ef-rk-hit: var(--ef-rk-t);\n  --ef-rk-bar: clamp(46px, 10.5cqh, 84px);\n  position: absolute;\n  inset: 0;\n  z-index: 31;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  overflow: hidden;\n  color: var(--ef-fg);\n}\n$R .ef-rankup[data-tier=iron] { --ef-rk-tint: #9a96a3; }\n$R .ef-rankup[data-tier=bronze] { --ef-rk-tint: #c58d62; }\n$R .ef-rankup[data-tier=silver] { --ef-rk-tint: #adbfce; }\n$R .ef-rankup[data-tier=gold] { --ef-rk-tint: #d8b26a; }\n$R .ef-rankup[data-tier=platinum] { --ef-rk-tint: #5cc4b6; }\n$R .ef-rankup[data-tier=emerald] { --ef-rk-tint: #52cf90; }\n$R .ef-rankup[data-tier=diamond] { --ef-rk-tint: #88aaff; }\n$R .ef-rankup[data-tier=master] { --ef-rk-tint: #c480f5; }\n$R .ef-rankup[data-tier=grandmaster] { --ef-rk-tint: #ee6d65; }\n$R .ef-rankup[data-tier=challenger] { --ef-rk-tint: #f2d68c; }\n$R .ef-rankup { --ef-rk-hue: 42deg; --ef-rk-fire: var(--ef-rk-hue); --ef-rk-sat: 1; --ef-rk-wing: -54%; }\n$R .ef-rankup[data-tier=iron] { --ef-rk-hue: 28deg; --ef-rk-sat: .2; }\n$R .ef-rankup[data-tier=bronze] { --ef-rk-hue: 20deg; --ef-rk-sat: .75; --ef-rk-wing: -56%; }\n$R .ef-rankup[data-tier=silver] { --ef-rk-hue: 210deg; --ef-rk-sat: .25; --ef-rk-wing: -55%; }\n$R .ef-rankup[data-tier=platinum] { --ef-rk-hue: 172deg; --ef-rk-wing: -53%; }\n$R .ef-rankup[data-tier=emerald] { --ef-rk-hue: 145deg; --ef-rk-wing: -53%; }\n$R .ef-rankup[data-tier=diamond] { --ef-rk-hue: 222deg; --ef-rk-wing: -48%; }\n$R .ef-rankup[data-tier=master] { --ef-rk-hue: 285deg; --ef-rk-wing: -50%; }\n$R .ef-rankup[data-tier=grandmaster] { --ef-rk-hue: 2deg; --ef-rk-wing: -50%; }\n$R .ef-rankup[data-tier=challenger] { --ef-rk-hue: 200deg; --ef-rk-fire: 40deg; --ef-rk-wing: -51%; }\n\n$R .ef-rankup-fx {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background:\n    linear-gradient(90deg, transparent, rgba(27, 43, 72, .5) 50%, transparent) center / 620px 100% no-repeat,\n    rgba(8, 9, 22, .965);\n  animation: ef-rk-fade .35s ease both;\n}\n$R .ef-rankup-fx::after {\n  content: \"\";\n  position: absolute;\n  inset: calc(var(--ef-rk-bar) + 14px) 22px;\n  background: var(--ef-crop-mark);\n  animation: ef-rk-fade .4s ease 1.55s both;\n}\n\n$R .ef-rankup-bar {\n  position: absolute;\n  left: 0;\n  right: 0;\n  z-index: 3;\n  height: 50%;\n  background: var(--ef-hatch-light), #04050c;\n  pointer-events: none;\n  animation: ef-rk-letterbox 1.75s both, ef-rk-kick .45s cubic-bezier(.2, .8, .2, 1) var(--ef-rk-hit);\n}\n$R .ef-rankup-bar[data-at=top] { --ef-rk-kick: -12px; top: 0; transform: translateY(calc(-100% + var(--ef-rk-bar))); }\n$R .ef-rankup-bar[data-at=bottom] { --ef-rk-kick: 12px; bottom: 0; transform: translateY(calc(100% - var(--ef-rk-bar))); }\n$R .ef-rankup:not([data-leaving]):is([data-setup], [data-original=wait]) .ef-rankup-bar { animation-play-state: running, paused; }\n$R .ef-rankup-hush {\n  position: absolute;\n  inset: 0;\n  z-index: 2;\n  background: radial-gradient(ellipse at 50% 50%, transparent 12%, rgba(0, 0, 0, .8) 62%);\n  opacity: 0;\n  pointer-events: none;\n  animation: ef-rk-hush .7s ease-in calc(var(--ef-rk-hit) - .7s);\n}\n$R .ef-rankup-impact {\n  position: absolute;\n  inset: 0;\n  z-index: 2;\n  background: #fff;\n  opacity: 0;\n  pointer-events: none;\n}\n$R .ef-rankup-impact[data-of=flash] { animation: ef-rk-impact-a .28s steps(1) var(--ef-rk-hit); }\n$R .ef-rankup-impact[data-of=invert] { mix-blend-mode: difference; animation: ef-rk-impact-b .28s steps(1) var(--ef-rk-hit); }\n$R .ef-rankup-bar::before {\n  content: \"\";\n  position: absolute;\n  left: 40px;\n  right: 40px;\n  height: 5px;\n  background: repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 12px);\n}\n$R .ef-rankup-bar::after {\n  content: \"\";\n  position: absolute;\n  width: 64px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .ef-rankup-bar[data-at=top]::before { bottom: 7px; }\n$R .ef-rankup-bar[data-at=bottom]::before { top: 7px; }\n$R .ef-rankup-bar[data-at=top]::after { left: 40px; bottom: -1px; }\n$R .ef-rankup-bar[data-at=bottom]::after { right: 40px; top: -1px; }\n$R .ef-rankup-bar > i {\n  position: absolute;\n  left: 0;\n  right: 0;\n  height: 1px;\n  background: linear-gradient(90deg, transparent, var(--ef-rk-tint) 8% 92%, transparent);\n  box-shadow: 0 0 12px var(--ef-rk-tint);\n  opacity: .5;\n  animation: ef-rk-edge 1s ease-out var(--ef-rk-hit);\n}\n$R .ef-rankup-bar[data-at=top] > i { bottom: 0; }\n$R .ef-rankup-bar[data-at=bottom] > i { top: 0; }\n\n$R .ef-rankup-tag {\n  position: absolute;\n  z-index: 1;\n  color: var(--ef-fg-muted);\n  font: 700 10px / 1 var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .3em;\n  white-space: pre;\n  pointer-events: none;\n  animation: ef-rk-type .45s steps(16) 1.5s both;\n}\n$R .ef-rankup-tag[data-at=tl] { left: 40px; bottom: calc(var(--ef-rk-bar) / 2 - 3px); }\n$R .ef-rankup-tag[data-at=tr] { right: 40px; bottom: calc(var(--ef-rk-bar) / 2 - 7px); animation-delay: 1.6s; }\n$R .ef-rankup-tag[data-at=bl] { left: 40px; top: calc(var(--ef-rk-bar) / 2 - 3px); animation-delay: 1.65s; }\n$R .ef-rankup-tag[data-at=br] { right: 40px; top: calc(var(--ef-rk-bar) / 2 - 3px); animation-delay: 1.75s; }\n$R .ef-rankup-sync { left: 50%; bottom: calc(var(--ef-rk-bar) / 2 - 3px); translate: -50% 0; animation-delay: 1.7s; }\n$R .ef-rankup-sync i {\n  display: inline-block;\n  min-width: 3ch;\n  color: var(--ef-rk-tint);\n  font-style: normal;\n  font-variant-numeric: tabular-nums;\n  text-align: right;\n  counter-reset: ef-rk-pct var(--ef-rk-pct);\n  animation: ef-rk-sync var(--ef-rk-hit) cubic-bezier(.5, 0, .9, .6) both, ef-rk-charged 1.2s ease-out var(--ef-rk-hit);\n}\n$R .ef-rankup-sync i::after { content: counter(ef-rk-pct, decimal-leading-zero); }\n\n$R .ef-rankup-seam {\n  position: absolute;\n  left: 0;\n  right: 0;\n  top: 50%;\n  z-index: 4;\n  height: 2px;\n  margin-top: -1px;\n  background: linear-gradient(90deg, transparent, var(--ef-rk-tint) 12% 88%, transparent);\n  box-shadow: 0 0 16px var(--ef-rk-tint);\n  opacity: 0;\n  pointer-events: none;\n  animation: ef-rk-seam 1.45s linear both;\n}\n$R .ef-rankup-lock {\n  position: absolute;\n  left: 50%;\n  top: 50%;\n  z-index: 4;\n  width: 360px;\n  height: 62px;\n  margin: -31px 0 0 -180px;\n  color: var(--ef-fg-muted);\n  font: 700 10px / 1 var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .34em;\n  text-align: center;\n  white-space: nowrap;\n  opacity: 0;\n  pointer-events: none;\n  animation: ef-rk-lock 1.3s linear both;\n}\n$R .ef-rankup-lock span,\n$R .ef-rankup-lock b {\n  position: absolute;\n  left: 0;\n  right: 0;\n  top: 6px;\n}\n$R .ef-rankup-lock span { animation: ef-rk-lock-a 1.3s linear both; }\n$R .ef-rankup-lock b { color: var(--ef-rk-tint); font-weight: 800; animation: ef-rk-lock-b 1.3s linear both; }\n$R .ef-rankup-lock i {\n  position: absolute;\n  left: 50%;\n  bottom: 8px;\n  width: 164px;\n  height: 4px;\n  margin-left: -82px;\n  background: repeating-linear-gradient(90deg, var(--ef-rk-tint) 0 8px, transparent 8px 12px);\n  animation: ef-rk-lock-c 1.3s linear both;\n}\n$R .ef-rankup-scan {\n  position: absolute;\n  left: 0;\n  right: 0;\n  top: 0;\n  z-index: 1;\n  height: 64px;\n  margin-top: -64px;\n  border-bottom: 1px solid var(--ef-rk-tint);\n  background: linear-gradient(to bottom, transparent, var(--ef-rk-tint));\n  opacity: 0;\n  pointer-events: none;\n  animation: ef-rk-scan .9s cubic-bezier(.45, 0, .55, 1) 1.3s;\n}\n$R .ef-rankup-side {\n  position: absolute;\n  top: calc(var(--ef-rk-bar) + 34px);\n  bottom: calc(var(--ef-rk-bar) + 34px);\n  z-index: 1;\n  width: 9px;\n  background: repeating-linear-gradient(to bottom, var(--ef-tick) 0 1px, transparent 1px 9px);\n  pointer-events: none;\n  animation: ef-rk-side .5s cubic-bezier(.2, .8, .2, 1) 1.45s both;\n}\n$R .ef-rankup-side[data-at=l] { left: 40px; }\n$R .ef-rankup-side[data-at=r] { right: 40px; }\n$R .ef-rankup-side b {\n  position: absolute;\n  top: 0;\n  bottom: 0;\n  left: 4px;\n  width: 2px;\n  background: var(--ef-rk-tint);\n  opacity: .6;\n  transform-origin: 50% 100%;\n  animation: ef-rk-charge var(--ef-rk-hit) linear both, ef-rk-charged 1.2s ease-out var(--ef-rk-hit);\n}\n$R .ef-rankup:not([data-leaving]):is([data-setup], [data-original=wait]) :is(.ef-rankup-body, .ef-rankup-body *, .ef-rk-live) { animation-play-state: paused; }\n$R .ef-rankup[data-original=wait] .ef-rankup-orig { opacity: 0; }\n$R .ef-rankup-tag b {\n  display: inline-block;\n  padding: 4px 9px 4px 12px;\n  color: var(--ef-ink);\n  background: var(--ef-gold);\n  font-weight: 800;\n  text-transform: uppercase;\n}\n\n$R .ef-rankup-body {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 10px;\n  text-align: center;\n  translate: 0 var(--ef-rk-lift, 0px);\n  animation: ef-rk-shake .5s linear var(--ef-rk-hit), ef-rk-lift .6s cubic-bezier(.4, 0, .2, 1) calc(var(--ef-rk-t) + .25s) forwards;\n}\n\n$R .ef-rankup-stage {\n  --ef-rk-h: clamp(190px, 36cqh, 300px);\n  --ef-rk-core: calc(var(--ef-rk-h) * .27);\n  position: relative;\n  width: 320px;\n  height: var(--ef-rk-h);\n  margin-bottom: 18px;\n}\n$R .ef-rankup-body > :not(.ef-rankup-stage) { position: relative; z-index: 1; }\n$R .ef-rankup-orig {\n  position: absolute;\n  left: 50%;\n  top: 50%;\n  width: calc(var(--ef-rk-h) * 4.129);\n  height: calc(var(--ef-rk-h) * 2.3226);\n  transform: translate(-50%, -50%);\n  pointer-events: none;\n  -webkit-mask-image: linear-gradient(to right, transparent 4%, #000 29%, #000 71%, transparent 96%), linear-gradient(to bottom, rgba(0, 0, 0, 0) 14.6%, rgba(0, 0, 0, .03) 16%, rgba(0, 0, 0, .16) 18.2%, rgba(0, 0, 0, .35) 20.4%, rgba(0, 0, 0, .58) 22.5%, rgba(0, 0, 0, .78) 24.7%, rgba(0, 0, 0, .94) 26.8%, rgba(0, 0, 0, 1) 29%, rgba(0, 0, 0, 1) var(--ef-rk-soft), rgba(0, 0, 0, .94) calc(var(--ef-rk-soft) + (85.4% - var(--ef-rk-soft)) * .153), rgba(0, 0, 0, .78) calc(var(--ef-rk-soft) + (85.4% - var(--ef-rk-soft)) * .299), rgba(0, 0, 0, .58) calc(var(--ef-rk-soft) + (85.4% - var(--ef-rk-soft)) * .451), rgba(0, 0, 0, .35) calc(var(--ef-rk-soft) + (85.4% - var(--ef-rk-soft)) * .597), rgba(0, 0, 0, .16) calc(var(--ef-rk-soft) + (85.4% - var(--ef-rk-soft)) * .75), rgba(0, 0, 0, .03) calc(var(--ef-rk-soft) + (85.4% - var(--ef-rk-soft)) * .903), rgba(0, 0, 0, 0) 85.4%);\n  -webkit-mask-composite: source-in;\n}\n$R .ef-rankup-orig:not([data-over]) { animation: ef-rk-soften 1.5s linear both; }\n$R .ef-rankup-orig video {\n  position: absolute;\n  left: 0;\n  top: 50%;\n  width: 100%;\n  max-width: none;\n  height: 70.833%;\n  transform: translateY(-50%);\n}\n$R .ef-rankup-orig[data-over] video { z-index: 1; height: 100%; }\n$R .ef-rankup-lottie {\n  position: absolute;\n  left: 0;\n  top: 50%;\n  width: 100%;\n  height: 71.111%;\n  transform: translateY(-50%);\n  overflow: hidden;\n}\n$R .ef-rankup-orig[data-over] .ef-rankup-lottie { animation: ef-rk-dim 4s linear; }\n$R .ef-rankup-lottie svg {\n  position: absolute;\n  left: 0;\n  top: 50%;\n  width: 100% !important;\n  height: 140.625% !important;\n  transform: translateY(-50%) !important;\n}\n$R .ef-rankup-stage > .ef-rankup-vfx {\n  position: absolute;\n  left: 50%;\n  top: 53%;\n  width: auto;\n  max-width: none;\n  pointer-events: none;\n  opacity: 0;\n  translate: -50% -50%;\n}\n$R .ef-rankup-vfx[data-of=ring] {\n  height: calc(var(--ef-rk-h) * 2.3);\n  filter: hue-rotate(calc(var(--ef-rk-hue) - 225deg)) saturate(var(--ef-rk-sat));\n  animation: ef-rk-vfx-ring calc(var(--ef-rk-hit) + .5s) linear both;\n}\n$R .ef-rankup-vfx[data-of=flame] {\n  height: calc(var(--ef-rk-h) * 2.9);\n  translate: -50% -61%;\n  filter: hue-rotate(var(--ef-rk-fire)) saturate(var(--ef-rk-sat)) brightness(1.2);\n}\n$R .ef-rankup-vfx[data-of=wings] {\n  height: calc(var(--ef-rk-h) * 1.5);\n  translate: -50% var(--ef-rk-wing);\n  transition: opacity 1.2s ease;\n}\n$R .ef-rankup-vfx[data-of=blast] {\n  height: calc(var(--ef-rk-h) * 3);\n  filter: hue-rotate(calc(var(--ef-rk-hue) - 195deg)) saturate(var(--ef-rk-sat));\n}\n$R .ef-rankup-vfx:is([data-of=flame], [data-of=blast])[data-on] { opacity: 1; }\n$R .ef-rankup-vfx[data-of=wings][data-on] { opacity: .9; }\n@keyframes ef-rk-vfx-ring {\n  0% { opacity: 0; scale: 1.5; }\n  35% { opacity: .55; }\n  86% { opacity: .95; scale: .82; }\n  90% { opacity: 1; scale: .7; }\n  100% { opacity: 0; scale: 2.1; }\n}\n$R .ef-rankup-stage > i,\n$R .ef-rankup-ghost,\n$R .ef-rankup-arcs {\n  position: absolute;\n  left: 50%;\n  top: 53%;\n  pointer-events: none;\n}\n\n$R .ef-rankup-stage > .ef-rankup-aura {\n  width: calc(var(--ef-rk-h) * 2.4);\n  height: calc(var(--ef-rk-h) * 2.4);\n  margin: calc(var(--ef-rk-h) * -1.2) 0 0 calc(var(--ef-rk-h) * -1.2);\n  border-radius: 50%;\n  background: radial-gradient(circle, var(--ef-rk-tint) 0, transparent 62%);\n  mix-blend-mode: screen;\n  opacity: 0;\n  animation: ef-rk-aura-in 1.2s ease-out var(--ef-rk-hit) forwards, ef-rk-aura 4.2s ease-in-out calc(var(--ef-rk-hit) + 1.2s) infinite alternate;\n}\n$R .ef-rankup-stage > .ef-rankup-rays {\n  width: calc(var(--ef-rk-h) * 3.4);\n  height: calc(var(--ef-rk-h) * 3.4);\n  margin: calc(var(--ef-rk-h) * -1.7) 0 0 calc(var(--ef-rk-h) * -1.7);\n  border-radius: 50%;\n  background: repeating-conic-gradient(from 0deg, var(--ef-rk-tint) 0 3deg, transparent 3deg 17deg, var(--ef-rk-tint) 17deg 18.5deg, transparent 18.5deg 30deg);\n  -webkit-mask: radial-gradient(circle, #000 8%, transparent 66%);\n  opacity: 0;\n  animation: ef-rk-rays-in 1.6s ease-out var(--ef-rk-hit) forwards, ef-rk-spin 80s linear var(--ef-rk-hit) infinite;\n}\n$R .ef-rankup-stage > .ef-rankup-lines {\n  width: calc(var(--ef-rk-h) * 6);\n  height: calc(var(--ef-rk-h) * 6);\n  margin: calc(var(--ef-rk-h) * -3) 0 0 calc(var(--ef-rk-h) * -3);\n  border-radius: 50%;\n  background: repeating-conic-gradient(from 2deg, #fff 0 .5deg, transparent .5deg 4deg, #fff 4deg 4.25deg, transparent 4.25deg 9deg);\n  -webkit-mask: radial-gradient(circle, transparent 0 15%, #000 30%, #000 69%, transparent 70%);\n  opacity: 0;\n  animation: ef-rk-lines .32s linear var(--ef-rk-hit);\n}\n$R .ef-rankup-stage > .ef-rankup-wave {\n  width: calc(var(--ef-rk-h) * .9);\n  height: calc(var(--ef-rk-h) * .9);\n  margin: calc(var(--ef-rk-h) * -.45) 0 0 calc(var(--ef-rk-h) * -.45);\n  border: 2px solid var(--ef-rk-tint);\n  border-radius: 50%;\n  opacity: 0;\n  animation: ef-rk-wave .8s cubic-bezier(.1, .7, .3, 1) var(--ef-rk-hit);\n}\n$R .ef-rankup-wave + .ef-rankup-wave { border-color: #fff; animation-delay: calc(var(--ef-rk-hit) + .14s); }\n$R .ef-rankup-stage > .ef-rankup-chip {\n  --ef-rk-a: 0deg;\n  width: 28px;\n  height: 2px;\n  margin: -1px 0 0 -14px;\n  background: linear-gradient(90deg, transparent, var(--ef-rk-tint), #fff);\n  opacity: 0;\n  animation: ef-rk-chip .75s cubic-bezier(.1, .7, .3, 1) var(--ef-rk-hit);\n}\n$R .ef-rankup-stage > .ef-rankup-mote {\n  --ef-rk-mx: 0px;\n  --ef-rk-md: 0s;\n  width: 2px;\n  height: 2px;\n  margin: calc(var(--ef-rk-h) * .45) 0 0 var(--ef-rk-mx);\n  border-radius: 50%;\n  background: var(--ef-rk-tint);\n  box-shadow: 0 0 6px var(--ef-rk-tint);\n  opacity: 0;\n  animation: ef-rk-mote 5.6s linear calc(var(--ef-rk-hit) + var(--ef-rk-md)) infinite;\n}\n$R .ef-rankup-mote[data-n=\"1\"] { --ef-rk-mx: -150px; }\n$R .ef-rankup-mote[data-n=\"2\"] { --ef-rk-mx: -96px; --ef-rk-md: 1.3s; }\n$R .ef-rankup-mote[data-n=\"3\"] { --ef-rk-mx: -52px; --ef-rk-md: 2.6s; }\n$R .ef-rankup-mote[data-n=\"4\"] { --ef-rk-mx: 38px; --ef-rk-md: .7s; }\n$R .ef-rankup-mote[data-n=\"5\"] { --ef-rk-mx: 84px; --ef-rk-md: 3.4s; }\n$R .ef-rankup-mote[data-n=\"6\"] { --ef-rk-mx: 132px; --ef-rk-md: 1.9s; }\n$R .ef-rankup-mote[data-n=\"7\"] { --ef-rk-mx: -120px; --ef-rk-md: 4.2s; }\n$R .ef-rankup-mote[data-n=\"8\"] { --ef-rk-mx: 110px; --ef-rk-md: 4.8s; }\n\n$R .ef-rankup-stage > .ef-rankup-ring {\n  width: calc(var(--ef-rk-h) * 1.34);\n  height: calc(var(--ef-rk-h) * 1.34);\n  margin: calc(var(--ef-rk-h) * -.67) 0 0 calc(var(--ef-rk-h) * -.67);\n  border: 1px dashed var(--ef-rk-tint);\n  border-radius: 50%;\n  opacity: 0;\n  animation: ef-rk-ring-in var(--ef-rk-hit) cubic-bezier(.6, 0, .9, .5) both, ef-rk-ring-hit .9s cubic-bezier(.1, .7, .3, 1) var(--ef-rk-hit) forwards, ef-rk-spin 26s linear infinite;\n}\n$R .ef-rankup-stage > .ef-rankup-ring[data-of=arc] {\n  width: calc(var(--ef-rk-h) * 1.62);\n  height: calc(var(--ef-rk-h) * 1.62);\n  margin: calc(var(--ef-rk-h) * -.81) 0 0 calc(var(--ef-rk-h) * -.81);\n  border: 0;\n  background: conic-gradient(var(--ef-rk-tint) 0 44deg, transparent 44deg 120deg, var(--ef-rk-tint) 120deg 164deg, transparent 164deg 240deg, var(--ef-rk-tint) 240deg 284deg, transparent 284deg);\n  -webkit-mask: radial-gradient(circle closest-side, transparent calc(100% - 3px), #000 calc(100% - 2px));\n  animation-duration: var(--ef-rk-hit), .9s, 40s;\n  animation-direction: normal, normal, reverse;\n}\n$R .ef-rankup-stage > .ef-rankup-echo {\n  width: var(--ef-rk-h);\n  height: var(--ef-rk-h);\n  margin: calc(var(--ef-rk-h) * -.5) 0 0 calc(var(--ef-rk-h) * -.5);\n  border: 1px solid var(--ef-rk-tint);\n  border-radius: 50%;\n  opacity: 0;\n  animation: ef-rk-echo 3.8s cubic-bezier(.2, .6, .3, 1) calc(var(--ef-rk-hit) + 1.6s) infinite;\n}\n$R .ef-rankup-stage > .ef-rankup-pull {\n  --ef-rk-a: 0deg;\n  width: calc(var(--ef-rk-h) * .34);\n  height: 1px;\n  margin: 0 0 0 calc(var(--ef-rk-h) * -.17);\n  background: linear-gradient(90deg, var(--ef-rk-tint), transparent);\n  opacity: 0;\n  animation: ef-rk-pull-a var(--ef-rk-hit) linear both;\n}\n$R .ef-rankup-stage > .ef-rankup-pull[data-odd] { animation-name: ef-rk-pull-b; }\n$R .ef-rankup-stage > .ef-rankup-pillar {\n  width: calc(var(--ef-rk-h) * .5);\n  height: calc(var(--ef-rk-h) * 4.4);\n  margin: calc(var(--ef-rk-h) * -2.2) 0 0 calc(var(--ef-rk-h) * -.25);\n  background: linear-gradient(90deg, transparent, var(--ef-rk-tint) 38%, #fff 50%, var(--ef-rk-tint) 62%, transparent);\n  -webkit-mask: linear-gradient(to bottom, transparent, #000 30% 70%, transparent);\n  mix-blend-mode: screen;\n  opacity: 0;\n  animation: ef-rk-pillar .6s cubic-bezier(.1, .7, .3, 1) var(--ef-rk-hit);\n}\n$R .ef-rankup-stage > .ef-rankup-flare {\n  --ef-rk-a: 0deg;\n  width: calc(var(--ef-rk-h) * 7);\n  height: 10px;\n  margin: -5px 0 0 calc(var(--ef-rk-h) * -3.5);\n  background: radial-gradient(ellipse closest-side, #fff, var(--ef-rk-tint) 30%, transparent);\n  mix-blend-mode: screen;\n  opacity: 0;\n  animation: ef-rk-flare .7s cubic-bezier(.1, .7, .3, 1) var(--ef-rk-hit);\n}\n$R .ef-rankup-stage > .ef-rankup-flare[data-x] {\n  width: calc(var(--ef-rk-h) * 4.4);\n  height: 6px;\n  margin: -3px 0 0 calc(var(--ef-rk-h) * -2.2);\n  animation-delay: calc(var(--ef-rk-hit) + .07s);\n}\n$R .ef-rankup-stage > .ef-rankup-fleck {\n  --ef-rk-a: 0deg;\n  --ef-rk-d: 1;\n  --ef-rk-w: 0s;\n  width: 3px;\n  height: 3px;\n  margin: -1.5px 0 0 -1.5px;\n  border-radius: 50%;\n  background: #fff;\n  box-shadow: 0 0 6px 1px var(--ef-rk-tint);\n  opacity: 0;\n  animation: ef-rk-fleck 1.5s cubic-bezier(.1, .7, .3, 1) calc(var(--ef-rk-hit) + var(--ef-rk-w)), ef-rk-fall 1.5s cubic-bezier(.6, 0, 1, .7) calc(var(--ef-rk-hit) + var(--ef-rk-w));\n}\n$R .ef-rankup-word {\n  position: absolute;\n  left: 50%;\n  top: 53%;\n  color: transparent;\n  font: 800 clamp(110px, 27cqh, 210px) / 1 var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .04em;\n  text-transform: uppercase;\n  white-space: nowrap;\n  -webkit-text-stroke: 1px var(--ef-rk-tint);\n  translate: -50% -50%;\n  opacity: 0;\n  pointer-events: none;\n  -webkit-user-select: none;\n  animation: ef-rk-word 1.1s cubic-bezier(.1, .7, .2, 1) var(--ef-rk-hit) forwards;\n}\n\n$R .ef-rankup-stage > :is(.ef-rankup-swarm, .ef-rankup-burst, .ef-rankup-ash, .ef-rankup-glint) {\n  width: 2px;\n  height: 2px;\n  margin: -1px 0 0 -1px;\n  border-radius: 50%;\n  color: var(--ef-rk-tint);\n  font-size: calc(var(--ef-rk-h) / 100);\n  box-shadow: var(--ef-rk-dots);\n  opacity: 0;\n}\n$R .ef-rankup-stage > .ef-rankup-swarm { animation: ef-rk-swarm-a var(--ef-rk-hit) linear both; }\n$R .ef-rankup-stage > .ef-rankup-swarm[data-odd] { color: #fff; animation-name: ef-rk-swarm-b; }\n$R .ef-rankup-stage > .ef-rankup-burst {\n  --ef-rk-s: 2;\n  --ef-rk-w: 0s;\n  animation: ef-rk-burst 1.3s cubic-bezier(.08, .7, .2, 1) calc(var(--ef-rk-hit) + var(--ef-rk-w));\n}\n$R .ef-rankup-stage > .ef-rankup-burst[data-n=\"2\"] { --ef-rk-s: 2.5; --ef-rk-w: .05s; color: #fff; animation-duration: 1.6s; }\n$R .ef-rankup-stage > .ef-rankup-burst[data-n=\"3\"] { --ef-rk-s: 3; --ef-rk-w: .1s; animation-duration: 1.9s; }\n$R .ef-rankup-stage > .ef-rankup-burst[data-n=\"4\"] { --ef-rk-s: 3.5; --ef-rk-w: .16s; color: #fff; animation-duration: 2.2s; }\n$R .ef-rankup-stage > .ef-rankup-ash { animation: ef-rk-ash 3.4s cubic-bezier(.3, 0, .8, .6) calc(var(--ef-rk-hit) + .2s); }\n$R .ef-rankup-stage > .ef-rankup-glint { color: #fff; animation: ef-rk-glint 1.9s ease-in-out calc(var(--ef-rk-hit) + .6s) infinite alternate; }\n$R .ef-rankup-stage > .ef-rankup-glint[data-odd] { color: var(--ef-rk-tint); animation-duration: 2.7s; animation-delay: calc(var(--ef-rk-hit) + 1.4s); }\n$R .ef-rankup-stage > .ef-rankup-dust {\n  --ef-rk-o: .75;\n  width: calc(var(--ef-rk-h) * 4.2);\n  height: calc(var(--ef-rk-h) * 2.2);\n  margin: calc(var(--ef-rk-h) * -1.1) 0 0 calc(var(--ef-rk-h) * -2.1);\n  overflow: hidden;\n  -webkit-mask: linear-gradient(to bottom, transparent, #000 22% 70%, transparent);\n  color: var(--ef-rk-tint);\n  font-size: calc(var(--ef-rk-h) / 100);\n  opacity: 0;\n  animation: ef-rk-dust-in 1.4s ease-out var(--ef-rk-hit) forwards;\n}\n$R .ef-rankup-stage > .ef-rankup-dust[data-odd] { --ef-rk-o: .45; color: #fff; }\n$R .ef-rankup-dust::before,\n$R .ef-rankup-drift::before {\n  content: \"\";\n  position: absolute;\n  left: 50%;\n  top: 0;\n  width: 2px;\n  height: 2px;\n  border-radius: 50%;\n  box-shadow: var(--ef-rk-dots);\n  animation: ef-rk-dust 11s linear infinite;\n}\n$R .ef-rankup-dust[data-odd]::before { width: 1px; height: 1px; animation-duration: 17s; }\n$R .ef-rankup-drift {\n  position: absolute;\n  inset: 0;\n  overflow: hidden;\n  color: var(--ef-rk-tint);\n  opacity: 0;\n  pointer-events: none;\n  animation: ef-rk-drift-in 2s ease-out var(--ef-rk-hit) forwards;\n}\n$R .ef-rankup-drift::before { animation: ef-rk-drift 28s linear infinite; }\n\n$R .ef-rankup-stage > .ef-rankup-mist {\n  width: calc(var(--ef-rk-h) * 2.4);\n  height: calc(var(--ef-rk-h) * 1.5);\n  margin: calc(var(--ef-rk-h) * -.75) 0 0 calc(var(--ef-rk-h) * -1.2);\n  border-radius: 50%;\n  background:\n    radial-gradient(closest-side, rgba(190, 205, 235, .5), transparent),\n    radial-gradient(closest-side at 35% 60%, var(--ef-rk-tint), transparent 70%);\n  opacity: 0;\n  animation: ef-rk-mist var(--ef-rk-hit) cubic-bezier(.5, 0, .9, .5) both;\n}\n$R .ef-rankup-stage > .ef-rankup-smoke {\n  --ef-rk-a: 0deg;\n  --ef-rk-d: 1;\n  --ef-rk-w: 0s;\n  width: calc(var(--ef-rk-h) * .9);\n  height: calc(var(--ef-rk-h) * .9);\n  margin: calc(var(--ef-rk-h) * -.45) 0 0 calc(var(--ef-rk-h) * -.45);\n  border-radius: 50%;\n  background:\n    radial-gradient(closest-side at 38% 44%, rgba(255, 255, 255, .55), transparent 70%),\n    radial-gradient(closest-side at 64% 58%, var(--ef-rk-tint), transparent 75%),\n    radial-gradient(closest-side at 46% 66%, rgba(170, 182, 205, .7), transparent 80%);\n  opacity: 0;\n  animation: ef-rk-smoke 2.8s cubic-bezier(.1, .6, .3, 1) calc(var(--ef-rk-hit) + var(--ef-rk-w));\n}\n$R .ef-rankup-stage > .ef-rankup-wisp {\n  --ef-rk-x: 0;\n  --ef-rk-w: 0s;\n  width: calc(var(--ef-rk-h) * .6);\n  height: calc(var(--ef-rk-h) * .85);\n  margin: calc(var(--ef-rk-h) * -.42) 0 0 calc(var(--ef-rk-h) * -.3);\n  border-radius: 50%;\n  background:\n    radial-gradient(closest-side, rgba(200, 210, 232, .6), transparent),\n    radial-gradient(closest-side at 60% 40%, var(--ef-rk-tint), transparent 70%);\n  opacity: 0;\n  animation: ef-rk-wisp 6.4s ease-in-out calc(var(--ef-rk-hit) + .5s + var(--ef-rk-w)) infinite;\n}\n$R .ef-rankup-stage > .ef-rankup-trail {\n  --ef-rk-a: 0deg;\n  --ef-rk-d: 1;\n  --ef-rk-w: 0s;\n  width: 14px;\n  height: 2px;\n  margin: -1px 0 0 -7px;\n  border-radius: 1px;\n  background: linear-gradient(90deg, transparent, var(--ef-rk-tint), #fff);\n  opacity: 0;\n  animation: ef-rk-trail .75s cubic-bezier(.1, .7, .3, 1) calc(var(--ef-rk-hit) + var(--ef-rk-w)), ef-rk-sag .75s cubic-bezier(.6, 0, 1, .7) calc(var(--ef-rk-hit) + var(--ef-rk-w));\n}\n\n$R .ef-rankup-ghost {\n  color: transparent;\n  font: 800 clamp(120px, 30cqh, 230px) / 1 var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .04em;\n  text-transform: uppercase;\n  white-space: nowrap;\n  -webkit-text-stroke: 1px rgba(239, 225, 214, .1);\n  transform: translate(-50%, -50%);\n  -webkit-user-select: none;\n}\n$R .ef-rankup-ghost[data-of=old] { opacity: 0; animation: ef-rk-ghost-out 1.4s linear both; }\n$R .ef-rankup-ghost[data-of=new] { -webkit-text-stroke-color: var(--ef-rk-tint); opacity: .22; animation: ef-rk-ghost-in .9s cubic-bezier(.2, .8, .2, 1) var(--ef-rk-t) both; }\n\n$R .ef-rankup-rail {\n  width: 1px;\n  height: 200cqh;\n  margin: -100cqh 0 0 0;\n  background: repeating-linear-gradient(to bottom, var(--ef-tick) 0 6px, transparent 6px 14px);\n  opacity: .5;\n}\n$R .ef-rankup-frame {\n  width: calc(var(--ef-rk-h) + 150px);\n  height: calc(var(--ef-rk-h) + 44px);\n  margin: calc(var(--ef-rk-h) * -.5 - 22px) 0 0 calc(var(--ef-rk-h) * -.5 - 75px);\n  background: var(--ef-crop-mark);\n  animation: ef-rk-frame .5s cubic-bezier(.2, .8, .2, 1) var(--ef-rk-t) both;\n}\n$R .ef-rankup-shock {\n  width: 100cqw;\n  height: 1px;\n  margin-left: -50cqw;\n  background: linear-gradient(90deg, transparent, var(--ef-rk-tint) 30% 70%, transparent);\n  opacity: 0;\n  animation: ef-rk-shock .8s cubic-bezier(.1, .7, .3, 1) var(--ef-rk-t);\n}\n$R .ef-rankup-shock[data-at=gem] {\n  top: calc(53% - var(--ef-rk-core) * .55);\n  width: 520px;\n  margin-left: -260px;\n  background: linear-gradient(90deg, transparent, #fff3c4 40% 60%, transparent);\n  animation: ef-rk-shock .6s ease-out calc(1.62s + var(--ef-rk-step) * 5);\n}\n$R .ef-rankup-pulse {\n  width: 190px;\n  height: 190px;\n  margin: -95px 0 0 -95px;\n  border: 1px solid var(--ef-rk-tint);\n  opacity: 0;\n  transform: rotate(45deg);\n  animation: ef-rk-pulse 1.4s cubic-bezier(.1, .7, .3, 1) var(--ef-rk-t);\n}\n$R .ef-rankup-pulse + .ef-rankup-pulse { animation-delay: calc(var(--ef-rk-t) + .18s); }\n$R .ef-rankup-bloom {\n  width: 560px;\n  height: 560px;\n  margin: -280px 0 0 -280px;\n  border-radius: 50%;\n  background: radial-gradient(circle, rgba(255, 244, 214, .95) 0, rgba(255, 190, 90, .5) 22%, transparent 62%);\n  mix-blend-mode: screen;\n  opacity: 0;\n  animation: ef-rk-bloom .9s ease-out var(--ef-rk-t) both;\n}\n$R .ef-rankup-sparks {\n  width: 760px;\n  height: 760px;\n  margin: -380px 0 0 -380px;\n  border-radius: 50%;\n  background: repeating-conic-gradient(from 3deg, rgba(255, 214, 150, .85) 0 .35deg, transparent .35deg 5deg);\n  -webkit-mask: radial-gradient(circle, transparent 0 24%, #000 30%, transparent 62%);\n  opacity: 0;\n  animation: ef-rk-sparks .9s cubic-bezier(.1, .7, .3, 1) var(--ef-rk-t);\n}\n$R .ef-rankup-streaks {\n  width: 420px;\n  height: 120cqh;\n  margin: -60cqh 0 0 -210px;\n  background: repeating-linear-gradient(90deg, transparent 0 27px, rgba(255, 236, 190, .55) 27px 28px, transparent 28px 61px);\n  -webkit-mask: linear-gradient(90deg, transparent, #000 30% 70%, transparent);\n  opacity: 0;\n  animation: ef-rk-streaks .75s ease-out var(--ef-rk-beam);\n}\n\n$R .ef-rankup-old,\n$R .ef-rankup-new,\n$R .ef-rankup-heart,\n$R .ef-rankup-lit,\n$R .ef-rankup-lit i {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n}\n$R .ef-rankup-core,\n$R .ef-rankup-deco {\n  position: absolute;\n  inset: 0;\n  margin: auto;\n  width: auto;\n  max-width: none;\n  height: 100%;\n  -webkit-user-select: none;\n}\n$R .ef-rankup-core { -webkit-mask-image: radial-gradient(circle var(--ef-rk-core) at 50% 53%, #000 calc(100% - 1.5px), transparent 100%); }\n$R .ef-rankup-deco { -webkit-mask-image: radial-gradient(circle var(--ef-rk-core) at 50% 53%, transparent calc(100% - 4px), #000 calc(100% - 2.5px)); }\n$R .ef-rankup-lit i { -webkit-mask: var(--ef-rk-img) center / contain no-repeat; }\n$R .ef-rankup-lit[data-of=heat] { filter: drop-shadow(0 0 10px #ff6a1a); }\n$R .ef-rankup-lit[data-of=heat] i {\n  background: linear-gradient(to top, #fff3c4 0, #ffb347 33%, #ff6a1a 50%, rgba(255, 106, 26, 0) 66%) 0 100% / 100% 300% no-repeat;\n  animation: ef-rk-heat .55s ease-in .45s both;\n}\n$R .ef-rankup-lit[data-of=forge] {\n  filter: drop-shadow(0 0 14px var(--ef-rk-tint));\n  opacity: 0;\n  animation: ef-rk-hot 1.3s linear var(--ef-rk-drop) both;\n}\n$R .ef-rankup-lit[data-of=forge] i { background: linear-gradient(#fff, #fff3c4); }\n\n$R .ef-rankup-old {\n  opacity: 0;\n  transform-origin: 50% 53%;\n  animation: ef-rk-old 1.4s linear both;\n}\n\n$R .ef-rankup-heart { transform-origin: 50% 53%; animation: ef-rk-bump .6s ease-out var(--ef-rk-t); }\n$R .ef-rankup-core[data-of=old] { opacity: 0; animation: ef-rk-core-out calc(var(--ef-rk-beam) - .25s) linear both; }\n$R .ef-rankup-core[data-of=new] { animation: ef-rk-fade .25s linear calc(var(--ef-rk-beam) - .3s) both; }\n$R .ef-rankup-core[data-of=flash] {\n  opacity: 0;\n  filter: brightness(0) invert(1);\n  animation: ef-rk-flash .9s ease-out var(--ef-rk-t);\n}\n$R .ef-rankup-blank {\n  top: calc(53% - var(--ef-rk-core));\n  bottom: auto;\n  display: grid;\n  place-items: center;\n  width: calc(var(--ef-rk-core) * 2);\n  height: calc(var(--ef-rk-core) * 2);\n  margin: 0 auto;\n  border: 1px dashed var(--ef-mark);\n  border-radius: 50%;\n  color: var(--ef-fg-muted);\n  background: rgba(11, 20, 38, .92);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .26em;\n  text-transform: uppercase;\n  -webkit-mask-image: none;\n}\n\n$R .ef-rankup-plates {\n  position: absolute;\n  left: 50%;\n  top: 53%;\n  width: calc(var(--ef-rk-core) * 2);\n  height: calc(var(--ef-rk-core) * 2);\n  margin: calc(var(--ef-rk-core) * -1) 0 0 calc(var(--ef-rk-core) * -1);\n  border-radius: 50%;\n  overflow: hidden;\n}\n$R .ef-rankup-plates i {\n  --ef-rk-sx: -9px;\n  --ef-rk-sy: 0px;\n  --ef-rk-n: 0;\n  position: absolute;\n  inset: 0;\n  background: var(--ef-rk-img) 50% calc(var(--ef-rk-core) - var(--ef-rk-h) * .53) / auto var(--ef-rk-h) no-repeat;\n  animation: ef-rk-plate .8s cubic-bezier(.2, .8, .2, 1) calc(1.5s + var(--ef-rk-step) * var(--ef-rk-n)) both;\n}\n$R .ef-rankup-plates i[data-side=r] { --ef-rk-sx: 9px; }\n$R .ef-rankup-plates i[data-plate=temple] { --ef-rk-n: 0; --ef-rk-sx: 0px; --ef-rk-sy: -9px; }\n$R .ef-rankup-plates i[data-plate=jaw] { --ef-rk-n: 1; --ef-rk-sx: 0px; --ef-rk-sy: 9px; }\n$R .ef-rankup-plates i[data-plate=cheek] { --ef-rk-n: 2; }\n$R .ef-rankup-plates i[data-plate=ridge] { --ef-rk-n: 3; --ef-rk-sx: 0px; --ef-rk-sy: 9px; }\n$R .ef-rankup-plates i[data-plate=visor] { --ef-rk-n: 4; }\n$R .ef-rankup-plates i[data-plate=gem] { --ef-rk-n: 5; --ef-rk-sx: 0px; --ef-rk-sy: -9px; }\n$R .ef-rankup-plates i[data-plate=temple][data-side=l] { clip-path: polygon(0 28%, 0 0, 50% 0, 50% 6%, 36% 12%, 32% 34%); }\n$R .ef-rankup-plates i[data-plate=temple][data-side=r] { clip-path: polygon(100% 28%, 100% 0, 50% 0, 50% 6%, 64% 12%, 68% 34%); }\n$R .ef-rankup-plates i[data-plate=jaw][data-side=l] { clip-path: polygon(0 100%, 0 74%, 30% 66%, 50% 80%, 50% 100%); }\n$R .ef-rankup-plates i[data-plate=jaw][data-side=r] { clip-path: polygon(100% 100%, 100% 74%, 70% 66%, 50% 80%, 50% 100%); }\n$R .ef-rankup-plates i[data-plate=cheek][data-side=l] { clip-path: polygon(0 74%, 0 46%, 30% 50%, 30% 66%); }\n$R .ef-rankup-plates i[data-plate=cheek][data-side=r] { clip-path: polygon(100% 74%, 100% 46%, 70% 50%, 70% 66%); }\n$R .ef-rankup-plates i[data-plate=ridge][data-side=l] { clip-path: polygon(30% 50%, 50% 40%, 50% 80%, 30% 66%); }\n$R .ef-rankup-plates i[data-plate=ridge][data-side=r] { clip-path: polygon(70% 50%, 50% 40%, 50% 80%, 70% 66%); }\n$R .ef-rankup-plates i[data-plate=visor][data-side=l] { clip-path: polygon(0 46%, 0 28%, 32% 34%, 50% 40%, 30% 50%); }\n$R .ef-rankup-plates i[data-plate=visor][data-side=r] { clip-path: polygon(100% 46%, 100% 28%, 68% 34%, 50% 40%, 70% 50%); }\n$R .ef-rankup-plates i[data-plate=gem][data-side=l] { clip-path: polygon(32% 34%, 36% 12%, 50% 6%, 50% 40%); }\n$R .ef-rankup-plates i[data-plate=gem][data-side=r] { clip-path: polygon(68% 34%, 64% 12%, 50% 6%, 50% 40%); }\n\n$R .ef-rankup-halo {\n  position: absolute;\n  left: 50%;\n  top: 53%;\n  width: calc(var(--ef-rk-core) * 2 + 8px);\n  height: calc(var(--ef-rk-core) * 2 + 8px);\n  margin: calc(var(--ef-rk-core) * -1 - 4px) 0 0 calc(var(--ef-rk-core) * -1 - 4px);\n  border: 2px solid currentColor;\n  border-radius: 50%;\n  box-shadow: 0 0 18px currentColor, inset 0 0 14px currentColor;\n  color: var(--ef-rk-tint);\n  opacity: 0;\n  animation: ef-rk-halo calc(var(--ef-rk-t) - .45s) linear 1.05s both;\n}\n$R .ef-rankup-flame {\n  position: absolute;\n  left: 50%;\n  top: calc(53% - var(--ef-rk-core) * 1.25);\n  width: 110px;\n  height: 80px;\n  margin: -40px 0 0 -55px;\n  border-radius: 50%;\n  background: radial-gradient(ellipse at 50% 70%, #fff3c4 0, #ffb347 26%, rgba(255, 90, 20, .7) 48%, transparent 70%);\n  opacity: 0;\n  animation: ef-rk-flame .55s ease-out 1s;\n}\n\n$R .ef-rankup-new {\n  transform-origin: 50% 53%;\n  animation: ef-rk-new 1s linear var(--ef-rk-drop) both;\n}\n\n$R .ef-rankup-stage > .ef-rankup-beam {\n  top: auto;\n  bottom: 47%;\n  width: 6px;\n  height: 80cqh;\n  margin-left: -3px;\n  background: linear-gradient(to bottom, transparent, var(--ef-rk-tint) 35%, #fff);\n  box-shadow: 0 0 18px var(--ef-rk-tint);\n  transform-origin: 50% 0;\n  opacity: 0;\n  animation: ef-rk-beam .52s linear var(--ef-rk-beam) both;\n}\n$R .ef-rankup-arcs {\n  width: 360px;\n  height: 360px;\n  margin: -180px 0 0 -180px;\n  fill: none;\n  stroke: var(--ef-peri);\n  stroke-width: 2;\n  stroke-linejoin: bevel;\n  filter: drop-shadow(0 0 6px var(--ef-peri));\n  opacity: 0;\n  animation: ef-rk-arcs .7s steps(1) calc(var(--ef-rk-t) + .08s);\n}\n$R .ef-rankup-arcs[data-at=frame] { width: 250px; height: 250px; margin: -125px 0 0 -125px; stroke: var(--ef-rk-tint); filter: drop-shadow(0 0 6px var(--ef-rk-tint)); animation-delay: 1.3s; }\n$R .ef-rankup-ember {\n  --ef-rk-dx: -26px;\n  --ef-rk-n: 0;\n  width: 3px;\n  height: 3px;\n  margin: -46px 0 0 calc(var(--ef-rk-core) * -1 - 6px);\n  background: #ffb347;\n  box-shadow: 0 0 8px #ff6a1a;\n  opacity: 0;\n  animation: ef-rk-ember 1.3s ease-out calc(1.6s + var(--ef-rk-step) * var(--ef-rk-n)) both;\n}\n$R .ef-rankup-ember[data-side=r] { --ef-rk-dx: 26px; margin-left: calc(var(--ef-rk-core) + 3px); }\n$R .ef-rankup-ember[data-n=\"2\"] { --ef-rk-n: 1; margin-top: 44px; }\n$R .ef-rankup-ember[data-n=\"3\"] { --ef-rk-n: 2; margin-top: 14px; }\n$R .ef-rankup-ember[data-n=\"4\"] { --ef-rk-n: 4; margin-top: -10px; }\n$R .ef-rankup-ember[data-n=\"5\"] { margin-top: 52px; animation-delay: calc(var(--ef-rk-t) + .1s); }\n\n$R .ef-rankup-cap {\n  display: inline-flex;\n  align-items: center;\n  gap: 10px;\n  margin: 0;\n  color: var(--ef-rk-tint);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .34em;\n  text-transform: uppercase;\n  animation: ef-rk-rise .45s ease calc(var(--ef-rk-t) + .7s) both;\n}\n$R .ef-rankup-cap::before { content: \"\"; width: 7px; height: 7px; background: var(--ef-rk-tint); }\n$R .ef-rankup h2 {\n  margin: 0;\n  font-family: var(--ef-wide);\n  font-stretch: 118%;\n  font-weight: 800;\n  font-size: 46px;\n  line-height: 1.05;\n  letter-spacing: .06em;\n  text-transform: uppercase;\n  animation: ef-rk-slam .5s cubic-bezier(.2, .8, .2, 1) calc(var(--ef-rk-t) + .75s) both;\n}\n$R .ef-rankup h2::before {\n  content: \"\";\n  position: absolute;\n  left: 0;\n  top: 0;\n  bottom: 17px;\n  width: 30%;\n  background: linear-gradient(100deg, transparent, rgba(255, 255, 255, .7), transparent);\n  mix-blend-mode: overlay;\n  opacity: 0;\n  animation: ef-rk-sheen .9s ease-in-out calc(var(--ef-rk-t) + 1.5s);\n}\n$R .ef-rankup h2::after {\n  content: \"\";\n  display: block;\n  width: 96px;\n  height: 3px;\n  margin: 14px auto 0;\n  background: var(--ef-chroma);\n  animation: ef-rk-draw .5s cubic-bezier(.2, .8, .2, 1) calc(var(--ef-rk-t) + 1.15s) both;\n}\n$R .ef-rankup-queue {\n  margin: 4px 0 0;\n  color: var(--ef-fg-muted);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .24em;\n  text-transform: uppercase;\n  white-space: pre;\n  animation: ef-rk-rise .45s ease calc(var(--ef-rk-t) + .9s) both;\n}\n\n$R .ef-rankup-name {\n  display: flex;\n  align-items: stretch;\n  margin: 10px 0 0;\n  border: 1px solid var(--ef-rk-tint);\n  background: rgba(11, 20, 38, .72);\n  animation: ef-rk-rise .45s ease calc(var(--ef-rk-t) + 1.05s) both, ef-rk-now 1.1s ease-out calc(var(--ef-rk-t) + 1.5s) backwards;\n}\n$R .ef-rankup-name span {\n  display: flex;\n  align-items: center;\n  padding: 0 10px 0 12px;\n  color: var(--ef-ink);\n  background: var(--ef-rk-tint);\n  font: 800 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .24em;\n}\n$R .ef-rankup-name b {\n  padding: 7px 18px 7px 16px;\n  color: var(--ef-fg);\n  font: 700 15px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .14em;\n  white-space: nowrap;\n}\n\n$R .ef-rankup .rlc-button[data-variant=primary] {\n  margin-top: 16px;\n  animation: ef-rk-rise .45s ease calc(var(--ef-rk-t) + 1.3s) both;\n}\n\n$R .ef-rankup[data-leaving] { animation: ef-rk-out .3s ease .6s both; pointer-events: none; }\n$R .ef-rankup[data-leaving] :is(.ef-rankup-body, .ef-rankup-side, .ef-rankup-tag),\n$R .ef-rankup[data-leaving] .ef-rankup-fx::after { animation: ef-rk-out .22s ease both; }\n$R .ef-rankup[data-leaving] .ef-rankup-bar { animation: ef-rk-shut .5s cubic-bezier(.76, 0, .18, 1) .12s both; }\n$R .ef-rankup[data-leaving] .ef-rankup-seam { animation: ef-rk-seam-out .4s ease-in .5s forwards; }\n$R:is([data-motion=off], [data-motion=reduced]) .ef-rankup :is(.ef-rankup-impact, .ef-rankup-lines, .ef-rankup-hush, .ef-rankup-pull, .ef-rankup-pillar, .ef-rankup-flare, .ef-rankup-fleck, .ef-rankup-swarm, .ef-rankup-burst, .ef-rankup-ash, .ef-rankup-mist, .ef-rankup-smoke, .ef-rankup-trail, .ef-rankup-vfx) { display: none; }\n$R[data-motion=off] .ef-rankup :is(.ef-rankup-sync, .ef-rankup-ring, .ef-rankup-echo, .ef-rankup-word, .ef-rankup-glint, .ef-rankup-dust, .ef-rankup-drift, .ef-rankup-wisp) { display: none; }\n$R[data-motion=off] .ef-rankup :is(.ef-rankup-bar, .ef-rankup-tag, .ef-rankup-side, .ef-rankup-side b, .ef-rankup-body, .ef-rankup-mote),\n$R[data-motion=off] .ef-rankup-fx::after { animation: none; }\n\n$R .ef-ranktoast {\n  position: absolute;\n  left: 0;\n  right: 0;\n  top: 46px;\n  z-index: 19;\n  display: flex;\n  align-items: center;\n  gap: 14px;\n  width: fit-content;\n  min-width: 320px;\n  max-width: min(520px, calc(100% - 48px));\n  margin: 0 auto;\n  padding: 10px 20px 12px 14px;\n  border: 1px solid var(--ef-border-strong);\n  border-radius: 0;\n  color: var(--ef-fg);\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n  overflow: hidden;\n  background:\n    linear-gradient(var(--ef-accent), var(--ef-accent)) left top / 3px 100% no-repeat,\n    var(--ef-hatch-light),\n    rgba(11, 20, 38, .97);\n  box-shadow: 0 14px 34px rgba(0, 0, 0, .5);\n  animation: ef-rk-toast-in .4s cubic-bezier(.2, .8, .2, 1) both;\n}\n$R .ef-ranktoast[data-tone=down] {\n  background:\n    linear-gradient(var(--rlc-color-danger), var(--rlc-color-danger)) left top / 3px 100% no-repeat,\n    var(--ef-hatch-light),\n    rgba(11, 20, 38, .97);\n}\n$R .ef-ranktoast[data-leaving] { animation: ef-rk-toast-out .26s ease both; pointer-events: none; }\n$R .ef-ranktoast img { height: 54px; width: auto; flex: none; filter: drop-shadow(0 4px 8px rgba(0, 0, 0, .5)); }\n$R .ef-ranktoast[data-tone=down] img { filter: grayscale(.45) drop-shadow(0 4px 8px rgba(0, 0, 0, .5)); }\n$R .ef-ranktoast-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }\n$R .ef-ranktoast-cap {\n  color: var(--ef-accent-text);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .34em;\n  text-transform: uppercase;\n}\n$R .ef-ranktoast[data-tone=down] .ef-ranktoast-cap { color: var(--rlc-color-dangerText); }\n$R .ef-ranktoast strong {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 800;\n  font-size: 15px;\n  letter-spacing: .08em;\n  text-transform: uppercase;\n}\n$R .ef-ranktoast-sub { color: var(--ef-fg-muted); font-size: 12px; }\n$R .ef-ranktoast-timer {\n  position: absolute;\n  left: 0;\n  right: 0;\n  bottom: 0;\n  height: 2px;\n  background: var(--ef-accent);\n  transform: scaleX(0);\n  transform-origin: left;\n  animation: ef-rk-toast-timer var(--ef-rk-toast, 7000ms) linear both;\n}\n$R .ef-ranktoast[data-tone=down] .ef-ranktoast-timer { background: var(--rlc-color-danger); }\n\n@property --ef-rk-soft { syntax: '<percentage>'; inherits: false; initial-value: 71%; }\n@property --ef-rk-pct { syntax: '<integer>'; inherits: false; initial-value: 0; }\n@keyframes ef-rk-fade { from { opacity: 0; } }\n@keyframes ef-rk-out { to { opacity: 0; } }\n@keyframes ef-rk-letterbox {\n  0% { opacity: 0; transform: none; }\n  14% { opacity: 1; transform: none; }\n  60% { opacity: 1; transform: none; animation-timing-function: cubic-bezier(.76, 0, .18, 1); }\n}\n@keyframes ef-rk-shut { to { transform: none; } }\n@keyframes ef-rk-edge { from { opacity: 1; transform: scaleY(6); } }\n@keyframes ef-rk-type { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }\n@keyframes ef-rk-seam {\n  0%, 12% { opacity: 0; transform: scale(0, 1); animation-timing-function: cubic-bezier(.1, .8, .2, 1); }\n  13% { opacity: 1; transform: scale(0, 1); animation-timing-function: cubic-bezier(.1, .8, .2, 1); }\n  50%, 64% { opacity: 1; transform: scale(1, 1); }\n  70% { opacity: 1; transform: scale(1, 7); }\n  78% { opacity: .9; transform: scale(1, 1); }\n  100% { opacity: 0; transform: scale(1, 1); }\n}\n@keyframes ef-rk-seam-out { from { opacity: 1; transform: scale(1, 1); } to { opacity: 0; transform: scale(0, 1); } }\n@keyframes ef-rk-lock {\n  0%, 16% { opacity: 0; }\n  20%, 86% { opacity: 1; }\n  100% { opacity: 0; }\n}\n@keyframes ef-rk-lock-a {\n  0%, 20% { opacity: 1; clip-path: inset(0 100% 0 0); animation-timing-function: steps(20); }\n  52%, 72% { opacity: 1; clip-path: inset(0 0 0 0); animation-timing-function: steps(1); }\n  73%, 100% { opacity: 0; clip-path: inset(0 0 0 0); }\n}\n@keyframes ef-rk-lock-b {\n  0%, 72% { opacity: 0; animation-timing-function: steps(1); }\n  73% { opacity: 1; animation-timing-function: steps(1); }\n  77% { opacity: .15; animation-timing-function: steps(1); }\n  81%, 100% { opacity: 1; }\n}\n@keyframes ef-rk-lock-c {\n  0%, 22% { clip-path: inset(0 100% 0 0); animation-timing-function: steps(14); }\n  71%, 100% { clip-path: inset(0 0 0 0); }\n}\n@keyframes ef-rk-scan {\n  0% { opacity: 0; transform: translateY(var(--ef-rk-bar)); }\n  12% { opacity: .3; }\n  80% { opacity: .3; }\n  100% { opacity: 0; transform: translateY(calc(100cqh - var(--ef-rk-bar))); }\n}\n@keyframes ef-rk-side { from { opacity: 0; transform: scaleY(0); } }\n@keyframes ef-rk-charge { from { transform: scaleY(0); } }\n@keyframes ef-rk-charged { from { opacity: 1; filter: brightness(2.6); box-shadow: 0 0 16px var(--ef-rk-tint); } }\n@keyframes ef-rk-shake {\n  0% { transform: translate(0, 8px) scale(1.08); }\n  16% { transform: translate(-5px, -4px) scale(1.06); }\n  32% { transform: translate(5px, 3px) scale(1.035); }\n  50% { transform: translate(-3px, -2px) scale(1.015); }\n  70% { transform: translate(2px, 1px); }\n  86% { transform: translate(-1px, 0); }\n}\n@keyframes ef-rk-aura-in { from { opacity: .5; } to { opacity: .14; } }\n@keyframes ef-rk-aura { from { opacity: .14; } to { opacity: .26; } }\n@keyframes ef-rk-mote {\n  0% { opacity: 0; transform: none; }\n  12% { opacity: .9; }\n  80% { opacity: .45; }\n  100% { opacity: 0; transform: translateY(calc(var(--ef-rk-h) * -1.25)); }\n}\n@keyframes ef-rk-sheen {\n  0% { opacity: 1; transform: translateX(-110%); }\n  100% { opacity: 1; transform: translateX(440%); }\n}\n@keyframes ef-rk-draw { from { transform: scaleX(0); } }\n@keyframes ef-rk-soften {\n  0%, 35% { --ef-rk-soft: 62%; }\n  100% { --ef-rk-soft: 71%; }\n}\n@keyframes ef-rk-dim {\n  0%, 25% { filter: brightness(1); }\n  39%, 75% { filter: brightness(.4); }\n  100% { filter: brightness(1); }\n}\n@keyframes ef-rk-now { from { filter: brightness(2.2); box-shadow: 0 0 22px var(--ef-rk-tint); } }\n@keyframes ef-rk-rise { from { opacity: 0; transform: translateY(12px); } }\n@keyframes ef-rk-slam {\n  0% { opacity: 0; transform: scale(1.7); filter: brightness(3); clip-path: inset(-40% -4% -40% 0); }\n  25% { opacity: 1; }\n  60% { transform: scale(.985); filter: brightness(1.4); }\n  100% { opacity: 1; transform: none; filter: brightness(1); clip-path: inset(0 -4% 0 0); }\n}\n@keyframes ef-rk-kick { from { translate: 0 var(--ef-rk-kick); } }\n@keyframes ef-rk-hush { to { opacity: 1; } }\n@keyframes ef-rk-lift { to { translate: 0 0; } }\n@keyframes ef-rk-impact-a { 0% { opacity: 1; } 20% { opacity: 0; } }\n@keyframes ef-rk-impact-b {\n  0% { opacity: 0; }\n  20% { opacity: 1; }\n  46% { opacity: 0; }\n  64% { opacity: 1; }\n  86% { opacity: 0; }\n}\n@keyframes ef-rk-rays-in { from { opacity: .5; } to { opacity: .12; } }\n@keyframes ef-rk-spin { to { rotate: 360deg; } }\n@keyframes ef-rk-lines {\n  0% { opacity: 0; transform: scale(.8); }\n  18% { opacity: .95; transform: scale(.9); }\n  85% { opacity: .8; transform: scale(1.12); }\n  100% { opacity: 0; transform: scale(1.14); }\n}\n@keyframes ef-rk-wave {\n  0% { opacity: 1; transform: scale(.35); }\n  100% { opacity: 0; transform: scale(3); }\n}\n@keyframes ef-rk-chip {\n  0% { opacity: 1; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .3)); }\n  100% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 1.5)) scaleX(.4); }\n}\n@keyframes ef-rk-ring-in {\n  0% { opacity: 0; scale: 1.9; }\n  70% { opacity: .35; }\n  100% { opacity: .8; scale: 1; }\n}\n@keyframes ef-rk-ring-hit {\n  0% { opacity: 1; scale: 1; }\n  45% { opacity: .7; scale: 1.5; }\n  100% { opacity: .22; scale: 1.16; }\n}\n@keyframes ef-rk-echo {\n  0% { opacity: .5; transform: scale(.7); }\n  60%, 100% { opacity: 0; transform: scale(2.1); }\n}\n@keyframes ef-rk-pull-a {\n  0% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  9% { opacity: .9; }\n  29.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  30% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  37.2% { opacity: .9; }\n  53.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  54% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  59.4% { opacity: .9; }\n  71.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  72% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  76.2% { opacity: .9; }\n  85.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  86% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  88.7% { opacity: .9; }\n  94.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  95% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  96.5% { opacity: .9; }\n  99.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  100% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); }\n}\n@keyframes ef-rk-pull-b {\n  0% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); }\n  16% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  24.1% { opacity: .9; }\n  42.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  43% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  49.3% { opacity: .9; }\n  63.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  64% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  68.8% { opacity: .9; }\n  79.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  80% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  83.3% { opacity: .9; }\n  90.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  91% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  93.1% { opacity: .9; }\n  97.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 2.3)); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  98.6% { opacity: .9; }\n  99.98% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); animation-timing-function: steps(1); }\n  100% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .55)); }\n}\n@keyframes ef-rk-pillar {\n  0% { opacity: 1; transform: scaleX(1.8); }\n  30% { opacity: .9; transform: scaleX(.5); }\n  100% { opacity: 0; transform: scaleX(.03); }\n}\n@keyframes ef-rk-flare {\n  0% { opacity: 1; transform: rotate(var(--ef-rk-a)) scale(.15, 2.4); }\n  25% { opacity: 1; transform: rotate(var(--ef-rk-a)) scale(1, 1); }\n  100% { opacity: 0; transform: rotate(var(--ef-rk-a)) scale(1.1, .2); }\n}\n@keyframes ef-rk-fleck {\n  0% { opacity: 1; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .25)); }\n  70% { opacity: 1; }\n  100% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 1.25 * var(--ef-rk-d))) scale(.4); }\n}\n@keyframes ef-rk-fall { to { translate: 0 calc(var(--ef-rk-h) * .7); } }\n@keyframes ef-rk-word {\n  0% { opacity: .7; letter-spacing: .5em; filter: brightness(2); }\n  100% { opacity: .16; letter-spacing: .04em; filter: brightness(1); }\n}\n@keyframes ef-rk-sync { from { --ef-rk-pct: 0; } to { --ef-rk-pct: 100; } }\n@keyframes ef-rk-swarm-a {\n  0% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  9% { opacity: .9; }\n  29.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  30% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  37.2% { opacity: .9; }\n  53.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  54% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  59.4% { opacity: .9; }\n  71.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  72% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  76.2% { opacity: .9; }\n  85.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  86% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  88.7% { opacity: .9; }\n  94.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  95% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  96.5% { opacity: .9; }\n  99.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  100% { opacity: 0; transform: scale(.1) rotate(80deg); }\n}\n@keyframes ef-rk-swarm-b {\n  0% { opacity: 0; transform: scale(1.35); }\n  12% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  20.4% { opacity: .9; }\n  39.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  40% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  46.6% { opacity: .9; }\n  61.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  62% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  66.8% { opacity: .9; }\n  77.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  78% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  81.6% { opacity: .9; }\n  89.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  90% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  92.1% { opacity: .9; }\n  96.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  97% { opacity: 0; transform: scale(1.35); animation-timing-function: cubic-bezier(.5, 0, 1, .6); }\n  97.9% { opacity: .9; }\n  99.98% { opacity: 0; transform: scale(.1) rotate(80deg); animation-timing-function: steps(1); }\n  100% { opacity: 0; transform: scale(.1) rotate(80deg); }\n}\n@keyframes ef-rk-burst {\n  0% { opacity: 1; transform: scale(.12); }\n  60% { opacity: .9; }\n  100% { opacity: 0; transform: scale(var(--ef-rk-s)) rotate(14deg); }\n}\n@keyframes ef-rk-ash {\n  0% { opacity: 0; transform: translateY(calc(var(--ef-rk-h) * -.25)); }\n  12% { opacity: .95; }\n  70% { opacity: .6; }\n  100% { opacity: 0; transform: translateY(calc(var(--ef-rk-h) * .85)); }\n}\n@keyframes ef-rk-glint { from { opacity: 0; } to { opacity: .9; } }\n@keyframes ef-rk-dust { to { transform: translateY(-220em); } }\n@keyframes ef-rk-dust-in { to { opacity: var(--ef-rk-o); } }\n@keyframes ef-rk-drift { to { transform: translateY(-100cqh); } }\n@keyframes ef-rk-drift-in {\n  30% { opacity: .9; }\n  100% { opacity: .4; }\n}\n@keyframes ef-rk-mist {\n  0% { opacity: 0; transform: scale(1.5); }\n  85% { opacity: .3; }\n  100% { opacity: 0; transform: scale(.55); }\n}\n@keyframes ef-rk-smoke {\n  0% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .1)) scale(.3); }\n  12% { opacity: .42; }\n  100% { opacity: 0; transform: rotate(calc(var(--ef-rk-a) + 40deg)) translateX(calc(var(--ef-rk-h) * .95 * var(--ef-rk-d))) scale(1.7); }\n}\n@keyframes ef-rk-wisp {\n  0% { opacity: 0; transform: translate(calc(var(--ef-rk-h) * var(--ef-rk-x)), calc(var(--ef-rk-h) * .4)) scale(.5); }\n  30% { opacity: .26; }\n  100% { opacity: 0; transform: translate(calc(var(--ef-rk-h) * var(--ef-rk-x) * 1.5), calc(var(--ef-rk-h) * -.8)) scale(1.5) rotate(60deg); }\n}\n@keyframes ef-rk-trail {\n  0% { opacity: 1; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * .3)) scaleX(1.8); }\n  100% { opacity: 0; transform: rotate(var(--ef-rk-a)) translateX(calc(var(--ef-rk-h) * 1.7 * var(--ef-rk-d))) scaleX(.3); }\n}\n@keyframes ef-rk-sag { to { translate: 0 calc(var(--ef-rk-h) * .25); } }\n@keyframes ef-rk-ghost-out {\n  0% { opacity: 0; transform: translate(-50%, -50%); }\n  14% { opacity: 1; transform: translate(-50%, -50%); }\n  70% { opacity: 1; transform: translate(-50%, -50%); }\n  100% { opacity: 0; transform: translate(-60%, -50%); }\n}\n@keyframes ef-rk-ghost-in { from { opacity: 0; transform: translate(-40%, -50%); } }\n@keyframes ef-rk-frame { from { opacity: .35; transform: scale(1.14); } }\n@keyframes ef-rk-shock {\n  0% { opacity: 1; transform: scaleX(0); }\n  100% { opacity: 0; transform: scaleX(1); }\n}\n@keyframes ef-rk-pulse {\n  0% { opacity: .9; transform: rotate(45deg) scale(.5); }\n  100% { opacity: 0; transform: rotate(45deg) scale(3.6); }\n}\n@keyframes ef-rk-bloom {\n  0% { opacity: 0; transform: scale(.3); }\n  10% { opacity: 1; transform: scale(.8); }\n  100% { opacity: 0; transform: scale(1.35); }\n}\n@keyframes ef-rk-sparks {\n  0% { opacity: .9; transform: scale(.35); }\n  100% { opacity: 0; transform: scale(1.15); }\n}\n@keyframes ef-rk-old {\n  0% { opacity: 0; transform: scale(.96); }\n  14% { opacity: 1; transform: none; }\n  32% { opacity: 1; transform: none; }\n  71% { opacity: 1; transform: scale(.93); filter: brightness(1.4); animation-timing-function: cubic-bezier(.5, 0, .9, .4); }\n  96% { opacity: .9; transform: scale(.6); filter: brightness(2.6); }\n  100% { opacity: 0; transform: scale(.56); filter: brightness(3); }\n}\n@keyframes ef-rk-heat { from { background-position: 0 0; } }\n@keyframes ef-rk-core-out {\n  0% { opacity: 0; }\n  3.5%, 95% { opacity: 1; }\n  100% { opacity: 0; }\n}\n@keyframes ef-rk-plate {\n  0% { opacity: 0; transform: translate(var(--ef-rk-sx), var(--ef-rk-sy)); filter: brightness(3.6) saturate(.2); }\n  35% { opacity: 1; transform: none; filter: brightness(3) saturate(.3); }\n  100% { opacity: 1; transform: none; filter: brightness(1) saturate(1); }\n}\n@keyframes ef-rk-halo {\n  0% { opacity: 0; transform: scale(1.25); color: #fff3c4; }\n  5% { opacity: 1; transform: scale(1.04); color: #ffb347; }\n  12% { opacity: 1; transform: none; color: #ff7a1f; }\n  30% { opacity: 1; color: var(--ef-rk-tint); }\n  90% { opacity: .8; transform: none; color: var(--ef-rk-tint); }\n  100% { opacity: 0; transform: scale(1.5); color: var(--ef-rk-tint); }\n}\n@keyframes ef-rk-flame {\n  0% { opacity: 0; transform: scale(.4); }\n  25% { opacity: 1; transform: scale(1.1); }\n  100% { opacity: 0; transform: translateY(-34px) scale(.5); }\n}\n@keyframes ef-rk-bump { 25% { transform: scale(1.1); } }\n@keyframes ef-rk-flash { from { opacity: .95; } }\n@keyframes ef-rk-new {\n  0% { opacity: 0; transform: translateY(-170%) scaleX(.2) scaleY(1.18); animation-timing-function: cubic-bezier(.6, 0, 1, .5); }\n  2% { opacity: 1; }\n  21% { opacity: 1; transform: translateY(0) scaleX(.2) scaleY(1.18); animation-timing-function: ease-out; }\n  27% { opacity: 1; transform: translateY(2%) scaleX(.3) scaleY(.94); animation-timing-function: cubic-bezier(.3, 0, .2, 1); }\n  52% { opacity: 1; transform: scaleX(1.04) scaleY(1); animation-timing-function: ease-out; }\n  100% { opacity: 1; transform: none; }\n}\n@keyframes ef-rk-hot {\n  0%, 35% { opacity: 1; }\n  70% { opacity: .45; }\n  100% { opacity: 0; }\n}\n@keyframes ef-rk-beam {\n  0% { opacity: 1; transform: scaleY(0); }\n  35% { opacity: 1; transform: scaleY(1); }\n  55% { opacity: 1; transform: scaleX(2.4); }\n  100% { opacity: 0; transform: scaleX(.2); }\n}\n@keyframes ef-rk-arcs {\n  0% { opacity: 1; }\n  15% { opacity: .2; }\n  30% { opacity: 1; }\n  50% { opacity: .3; }\n  65% { opacity: .9; }\n  100% { opacity: 0; }\n}\n@keyframes ef-rk-streaks {\n  0% { opacity: 0; }\n  30% { opacity: 1; }\n  100% { opacity: 0; }\n}\n@keyframes ef-rk-ember {\n  0% { opacity: 0; transform: none; }\n  12% { opacity: 1; }\n  100% { opacity: 0; transform: translate(var(--ef-rk-dx), -70px); }\n}\n@keyframes ef-rk-toast-in { from { opacity: 0; transform: translateY(-14px); } }\n@keyframes ef-rk-toast-out { to { opacity: 0; transform: translateY(-10px); } }\n@keyframes ef-rk-toast-timer { from { transform: scaleX(1); } }\n";
	})))();
}

var _53_celebrations_default;
function init__53_celebrations() {
	return (init__53_celebrations = __esmMin((() => {
		_53_celebrations_default = "$R .ef-cele-splash {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background: var(--ef-ce-img) center 24% / cover no-repeat;\n  opacity: 0;\n  filter: saturate(.7) brightness(.78);\n  -webkit-mask-image: radial-gradient(ellipse 60% 66% at 50% 47%, #000 0%, rgba(0, 0, 0, .55) 48%, rgba(0, 0, 0, .16) 78%, transparent 100%);\n  animation: ef-ce-splash 2.2s cubic-bezier(.2, .7, .2, 1) var(--ef-rk-hit) forwards;\n}\n$R .ef-cele[data-leaving] .ef-cele-splash { transition: opacity .25s ease; opacity: 0 !important; }\n@keyframes ef-ce-splash {\n  0% { opacity: 0; scale: 1.14; }\n  12% { opacity: .5; }\n  100% { opacity: .2; scale: 1; }\n}\n\n$R .ef-cele-media {\n  position: absolute;\n  left: 50%;\n  top: 53%;\n  width: 0;\n  height: 0;\n  pointer-events: none;\n}\n$R .ef-rankup[data-original=wait] .ef-cele-media { opacity: 0; }\n$R .ef-cele-media[data-of=checkpoint] { top: 45%; }\n$R .ef-cele[data-of=checkpoint] .ef-rankup-stage { margin-bottom: 34px; }\n$R .ef-cele-media[data-reveal] { animation: ef-ce-pop .7s cubic-bezier(.2, .8, .2, 1) var(--ef-rk-hit) both; }\n$R .ef-cele-media video {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: auto;\n  max-width: none;\n}\n$R .ef-cele-media video[data-fit=crest] {\n  height: calc(var(--ef-rk-h) * 2.62);\n  translate: -50% -47%;\n  -webkit-mask-image: radial-gradient(ellipse 33% 46% at 50% 47%, #000 52%, rgba(0, 0, 0, .7) 70%, rgba(0, 0, 0, .25) 87%, transparent 100%);\n}\n$R .ef-cele-media video[data-fit=emblem] {\n  height: calc(var(--ef-rk-h) * 1.6 * var(--ef-ce-scale, 1));\n  translate: -50% -50%;\n  -webkit-mask-image: radial-gradient(closest-side, #000 74%, rgba(0, 0, 0, .5) 88%, transparent 100%);\n}\n$R .ef-cele-media video[data-fit=checkpoint] {\n  height: calc(var(--ef-rk-h) * 2.482);\n  translate: -50% calc(-50% + var(--ef-rk-h) * .122);\n  -webkit-mask-image: radial-gradient(closest-side, #000 76%, rgba(0, 0, 0, .5) 89%, transparent 100%);\n}\n$R .ef-cele-media video[data-part=loop] { opacity: 0; }\n$R .ef-cele-media[data-looping] video[data-part=loop] { opacity: 1; }\n$R .ef-cele-media[data-looping] video[data-part=intro] { opacity: 0; }\n$R .ef-cele-media video[data-part=under] { animation: ef-rk-fade .5s ease both; }\n\n$R .ef-cele-plate {\n  position: absolute;\n  left: 0;\n  top: 0;\n  width: 4em;\n  color: #fff;\n  font: 800 calc(var(--ef-rk-h) * .15) / 1 var(--ef-wide);\n  font-stretch: 112%;\n  text-align: center;\n  text-shadow: 0 2px 18px rgba(247, 126, 255, .95);\n  translate: -50% calc(var(--ef-rk-h) * -.325 - 50%);\n}\n$R .ef-cele-plate[data-at=before] { animation: ef-rk-out .5s ease 2.9s forwards; }\n$R .ef-cele-plate[data-at=after] { opacity: 0; animation: ef-ce-plate .5s ease var(--ef-ce-plate, 6.25s) forwards; }\n@keyframes ef-ce-plate { to { opacity: 1; } }\n\n$R .ef-cele-emblem {\n  position: absolute;\n  left: 50%;\n  top: 53%;\n  height: calc(var(--ef-rk-h) * .98);\n  translate: -50% -50%;\n  pointer-events: none;\n  animation: ef-ce-pop .75s cubic-bezier(.2, .8, .2, 1) var(--ef-rk-hit) both;\n}\n$R .ef-cele-emblem[data-of=crystal] { height: calc(var(--ef-rk-h) * 1.12); }\n$R .ef-cele-emblem[data-of=checkpoint] { height: calc(var(--ef-rk-h) * 1.3); }\n$R .ef-cele-emblem::before {\n  content: \"\";\n  position: absolute;\n  inset: -22%;\n  background: radial-gradient(closest-side, var(--ef-rk-tint), transparent 72%);\n  opacity: .34;\n  animation: ef-ce-glow 3.2s ease-in-out calc(var(--ef-rk-hit) + .7s) infinite;\n}\n$R .ef-cele-emblem img {\n  position: relative;\n  display: block;\n  width: auto;\n  max-width: none;\n  height: 100%;\n  filter: drop-shadow(0 10px 22px rgba(0, 0, 0, .55));\n}\n@keyframes ef-ce-pop {\n  0% { opacity: 0; scale: 2.1; filter: brightness(4) blur(6px); }\n  38% { opacity: 1; scale: .94; filter: brightness(1.9) blur(0); }\n  62% { scale: 1.03; filter: brightness(1.25); }\n  100% { opacity: 1; scale: 1; filter: none; }\n}\n@keyframes ef-ce-glow {\n  0%, 100% { opacity: .26; scale: .96; }\n  50% { opacity: .44; scale: 1.05; }\n}\n\n$R .ef-cele-pips {\n  display: flex;\n  gap: 7px;\n  margin: 2px 0 0;\n  animation: ef-rk-rise .45s ease calc(var(--ef-rk-t) + .82s) both;\n}\n$R .ef-cele-pips i {\n  width: 20px;\n  height: 6px;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(8, 12, 26, .7);\n  transform: skewX(-26deg);\n}\n$R .ef-cele-pips i[data-on] {\n  border-color: var(--ef-rk-tint);\n  background: var(--ef-rk-tint);\n  box-shadow: 0 0 10px var(--ef-rk-tint);\n  animation: ef-ce-pip .4s cubic-bezier(.2, .8, .2, 1) calc(var(--ef-rk-t) + .95s + var(--ef-ce-n) * 70ms) backwards;\n}\n@keyframes ef-ce-pip {\n  0% { background: transparent; box-shadow: none; border-color: var(--ef-border-strong); transform: skewX(-26deg) scaleY(.2); }\n  60% { background: #fff; box-shadow: 0 0 16px #fff; transform: skewX(-26deg) scaleY(1.8); }\n}\n$R .ef-cele-detail {\n  max-width: min(560px, 62cqw);\n  white-space: normal;\n  line-height: 1.45;\n}\n\n$R .ef-ranktoast[data-of=notice] img { width: 54px; height: 54px; object-fit: contain; }\n$R .ef-ranktoast-glyph {\n  flex: none;\n  width: 40px;\n  height: 40px;\n  margin: 7px;\n  border: 1px solid var(--ef-accent);\n  background:\n    linear-gradient(var(--ef-accent), var(--ef-accent)) center / 12px 12px no-repeat,\n    var(--ef-hatch-light);\n  transform: rotate(45deg);\n}\n\n$R[data-motion=off] .ef-cele :is(.ef-cele-splash, .ef-cele-emblem, .ef-cele-emblem::before, .ef-cele-pips, .ef-cele-pips i) { animation: none; }\n$R[data-motion=off] .ef-cele .ef-cele-splash { opacity: .2; }\n";
	})))();
}

var _54_case_opening_default;
function init__54_case_opening() {
	return (init__54_case_opening = __esmMin((() => {
		_54_case_opening_default = "$R .ef-case {\n  --ef-cs-gold: #f3c969;\n  --ef-cs-hot: #ffdf8a;\n  --ef-cs-deep: #05070f;\n  --ef-cs-cell: clamp(104px, 17cqh, 176px);\n  z-index: 60;\n  flex-direction: column;\n  gap: 18px;\n  overflow: hidden;\n  cursor: pointer;\n  background: rgba(5, 7, 16, .955);\n  animation: ef-cs-in .3s ease both;\n}\n$R .ef-case[data-phase=reveal] { cursor: default; }\n@keyframes ef-cs-in { from { opacity: 0; } to { opacity: 1; } }\n\n$R .ef-cs-box {\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  width: min(calc(var(--ef-cs-cell) * 7.2), 92cqw);\n  cursor: default;\n}\n$R .ef-cs-head { display: flex; align-items: center; justify-content: center; gap: 14px; min-height: clamp(44px, 7cqh, 72px); }\n$R .ef-cs-source { display: flex; align-items: center; }\n$R .ef-cs-crate { width: auto; height: clamp(44px, 7cqh, 72px); object-fit: contain; }\n$R .ef-cs-shard {\n  width: clamp(38px, 6cqh, 60px);\n  height: clamp(38px, 6cqh, 60px);\n  margin-left: -10px;\n  overflow: hidden;\n  border: 1px solid var(--ef-border-strong);\n  background: var(--ef-cs-deep);\n  transition: opacity .5s ease, filter .5s ease;\n}\n$R .ef-cs-shard:first-child { margin-left: 0; }\n$R .ef-cs-shard img { width: 100%; height: 100%; object-fit: cover; }\n$R .ef-case:not([data-phase=open]) .ef-cs-shard { opacity: .45; filter: grayscale(1); }\n$R .ef-cs-name { display: flex; flex-direction: column; gap: 3px; white-space: nowrap; }\n$R .ef-cs-name small { font: 600 9px var(--ef-wide); letter-spacing: .3em; text-transform: uppercase; color: var(--ef-fg-subtle); }\n$R .ef-cs-name b { font: 700 clamp(15px, 2.4cqh, 22px) var(--ef-wide); letter-spacing: .14em; text-transform: uppercase; color: var(--ef-fg); }\n\n$R .ef-cs-window { position: relative; }\n$R .ef-cs-track {\n  position: relative;\n  height: calc(var(--ef-cs-cell) * 1.08 + 20px);\n  overflow: hidden;\n  border-top: 1px solid var(--ef-border);\n  border-bottom: 1px solid var(--ef-border);\n  background: var(--ef-cs-deep);\n  -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);\n}\n$R .ef-cs-track[data-fast] { filter: blur(1.6px); }\n$R .ef-cs-belt {\n  position: absolute;\n  left: 50%;\n  top: 10px;\n  display: flex;\n  margin-left: calc(var(--ef-cs-cell) / -2);\n  transform: translate3d(calc(var(--ef-cs-cell) * var(--ef-cs-p) * -1), 0, 0);\n  will-change: transform;\n}\n$R .ef-case[data-phase=reveal] .ef-cs-belt { transition: transform .55s cubic-bezier(.2, .8, .2, 1); }\n$R .ef-cs-cell {\n  --ef-cs-tone: #5f7fb6;\n  position: relative;\n  display: flex;\n  flex: 0 0 var(--ef-cs-cell);\n  align-items: center;\n  justify-content: center;\n  width: var(--ef-cs-cell);\n  height: calc(var(--ef-cs-cell) * 1.08);\n  transition: opacity .4s ease;\n}\n$R .ef-cs-cell::before {\n  content: \"\";\n  position: absolute;\n  inset: 0 3px;\n  background: linear-gradient(180deg, #1a2340, #0a0e1b 64%);\n  box-shadow: inset 0 -4px 0 var(--ef-cs-tone), inset 0 0 0 1px rgba(255, 255, 255, .05);\n}\n$R .ef-cs-cell::after {\n  content: \"\";\n  position: absolute;\n  left: 3px;\n  right: 3px;\n  bottom: 0;\n  height: 48%;\n  background: linear-gradient(180deg, transparent, var(--ef-cs-tone));\n  opacity: .4;\n}\n$R .ef-cs-cell img, $R .ef-cs-cell b { position: relative; z-index: 1; }\n$R .ef-cs-cell img { width: 74%; height: auto; aspect-ratio: 1; object-fit: contain; }\n$R .ef-cs-cell b { font: 800 calc(var(--ef-cs-cell) * .4) var(--ef-wide); line-height: 1; color: var(--ef-fg-subtle); }\n$R .ef-cs-cell[data-hot] b { font-size: calc(var(--ef-cs-cell) * .5); color: var(--ef-cs-hot); text-shadow: 0 0 18px rgba(243, 201, 105, .85); }\n$R .ef-cs-cell[data-hot]::before { background: linear-gradient(180deg, #4a3812, #171106 64%); box-shadow: inset 0 -4px 0 var(--ef-cs-tone), inset 0 0 0 1px rgba(243, 201, 105, .18); }\n$R .ef-cs-cell[data-hot]::after { opacity: .6; }\n$R .ef-cs-cell[data-won]::before { box-shadow: inset 0 -4px 0 var(--ef-cs-tone), inset 0 0 0 2px var(--ef-cs-tone); }\n$R .ef-cs-track[data-stopped] .ef-cs-cell:not([data-won]) { opacity: .3; }\n$R .ef-cs-needle {\n  position: absolute;\n  left: 50%;\n  top: 0;\n  bottom: 0;\n  width: 2px;\n  margin-left: -1px;\n  background: var(--ef-cs-gold);\n  box-shadow: 0 0 10px rgba(243, 201, 105, .7);\n}\n$R .ef-cs-needle::before, $R .ef-cs-needle::after {\n  content: \"\";\n  position: absolute;\n  left: -6px;\n  border: 7px solid transparent;\n}\n$R .ef-cs-needle::before { top: 0; border-top-color: var(--ef-cs-gold); }\n$R .ef-cs-needle::after { bottom: 0; border-bottom-color: var(--ef-cs-gold); }\n\n$R .ef-cs-reveal {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 12px;\n  max-width: 88cqw;\n  cursor: default;\n}\n$R .ef-cs-title {\n  margin: 0;\n  font: 700 clamp(13px, 2cqh, 18px) var(--ef-wide);\n  letter-spacing: .32em;\n  text-transform: uppercase;\n  color: var(--ef-fg-muted);\n  animation: ef-cs-deal .35s ease both;\n}\n$R .ef-cs-tray {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: center;\n  gap: 10px;\n  max-height: 40cqh;\n  padding: 6px;\n  overflow-y: auto;\n}\n$R .ef-cs-prize {\n  --ef-cs-tone: #5f7fb6;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 6px;\n  width: clamp(124px, 19cqh, 190px);\n  padding: 8px 8px 10px;\n  border: 1px solid var(--ef-border);\n  border-bottom: 4px solid var(--ef-cs-tone);\n  background: linear-gradient(180deg, #1a2340, #0a0e1b 70%);\n  font: 600 11px var(--ef-wide);\n  line-height: 1.25;\n  text-align: center;\n  color: var(--ef-fg);\n  box-shadow: 0 14px 30px -18px var(--ef-cs-tone);\n  animation: ef-cs-deal .45s cubic-bezier(.2, .8, .2, 1) calc(.12s + var(--ef-cs-n) * .09s) both;\n}\n$R .ef-cs-prize img, $R .ef-cs-noart { width: 100%; height: auto; aspect-ratio: 1; object-fit: contain; background: #0b1020; }\n$R .ef-cs-tray[data-count=\"1\"] .ef-cs-prize { width: clamp(176px, 27cqh, 270px); font-size: 14px; }\n$R .ef-cs-tray[data-count=many] .ef-cs-prize { width: clamp(96px, 13.5cqh, 140px); font-size: 10px; }\n$R .ef-cs-prize[data-rank=\"0\"], $R .ef-cs-cell[data-rank=\"0\"] { --ef-cs-tone: #3fd0c9; }\n$R .ef-cs-prize[data-rank=\"1\"], $R .ef-cs-cell[data-rank=\"1\"] { --ef-cs-tone: #ff6b6b; }\n$R .ef-cs-prize[data-rank=\"2\"], $R .ef-cs-cell[data-rank=\"2\"] { --ef-cs-tone: #c77dff; }\n$R .ef-cs-prize[data-rank=\"3\"], $R .ef-cs-prize[data-rank=\"4\"], $R .ef-cs-prize[data-rank=\"5\"], $R .ef-cs-cell[data-rank=\"3\"], $R .ef-cs-cell[data-rank=\"4\"], $R .ef-cs-cell[data-rank=\"5\"] { --ef-cs-tone: var(--ef-cs-gold); }\n@keyframes ef-cs-deal {\n  from { opacity: 0; translate: 0 18px; }\n  to { opacity: 1; translate: 0 0; }\n}\n$R .ef-cs-empty { margin: 0; color: var(--ef-fg-muted); }\n$R .ef-cs-hint {\n  font: 600 8px var(--ef-wide);\n  letter-spacing: .3em;\n  text-transform: uppercase;\n  color: var(--ef-fg-subtle);\n  opacity: .75;\n  animation: ef-cs-deal .4s ease .8s both;\n}\n";
	})))();
}

var _60_views_default;
function init__60_views() {
	return (init__60_views = __esmMin((() => {
		_60_views_default = "\n$R .rlc-cv-side, $R .rlc-vt-drawer, $R .rlc-lt-rail, $R .rlc-lt-stage, $R .rlc-lt-tray, $R .rlc-lt-note, $R .rlc-lt-wallet,\n$R .rlc-ev-missions, $R .rlc-ev-stats > div, $R .rlc-clash-hero, $R .rlc-st-panels .rlc-st-card,\n$R .rlc-profile[data-tab] > .rlc-pf-sheet, $R .rlc-pf-menu, $R .rlc-chat-dock, $R .rlc-ctx {\n  backdrop-filter: none;\n}\n$R .rlc-lt-rail, $R .rlc-lt-stage, $R .rlc-lt-tray, $R .rlc-lt-note, $R .rlc-lt-wallet,\n$R .rlc-ev-missions, $R .rlc-ev-stats > div, $R .rlc-clash-hero, $R .rlc-st-panels .rlc-st-card {\n  border-radius: 0;\n  border-color: var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(180deg, rgba(11, 20, 38, .9), rgba(10, 10, 26, .92));\n}\n$R .rlc-cv-side {\n  border-right-color: var(--ef-border-strong);\n  background: linear-gradient(180deg, rgba(11, 20, 38, .94), rgba(10, 10, 26, .95));\n}\n$R .rlc-profile[data-tab] > .rlc-pf-sheet {\n  border-radius: 0;\n  background: linear-gradient(180deg, rgba(11, 20, 38, .9), rgba(10, 10, 26, .93));\n}\n\n$R .rlc-tabs-text { gap: 26px; }\n$R .rlc-tabs-text button {\n  position: relative;\n  font-size: 11px;\n  letter-spacing: .18em;\n  padding-bottom: 7px;\n  transition: color var(--ef-sweep), border-color var(--ef-sweep);\n}\n$R .rlc-tabs-text button:hover { color: var(--ef-fg); border-bottom-color: var(--ef-border-strong); }\n$R .rlc-tabs-text button[aria-current=page] { color: var(--ef-fg); border-bottom-color: var(--ef-signal); }\n$R .rlc-tabs-text button[aria-current=page]::after {\n  content: \"\";\n  position: absolute;\n  left: 50%;\n  bottom: -9px;\n  width: 8px;\n  height: 5px;\n  transform: translateX(-50%);\n  background: var(--ef-signal);\n  clip-path: polygon(0 0, 100% 0, 50% 100%);\n}\n$R .rlc-sheet-tabs button[aria-selected=true] { border-bottom-color: var(--ef-signal); }\n\n$R .rlc-cv-nav button { border-radius: 0; }\n$R .rlc-cv-mark {\n  border-radius: 0;\n  border: 0;\n  background: linear-gradient(var(--ef-signal), var(--ef-signal)) left top / 3px 100% no-repeat, var(--ef-signal-soft);\n}\n$R .rlc-cv-stats div { border-radius: 0; border-color: var(--ef-border); background: var(--ef-crop-mark); }\n$R .rlc-cv-stats b { font-family: var(--ef-wide); font-stretch: 112%; font-weight: 800; letter-spacing: .02em; }\n$R .rlc-cv-hero::after { background: linear-gradient(180deg, rgba(11, 20, 38, .1), rgba(10, 10, 26, .95)); }\n\n$R .rlc-pf-menu { border-radius: 0; }\n$R .rlc-pf-menu-pill { border-radius: 0; background: var(--ef-hatch-dark), var(--ef-signal); }\n$R .rlc-pf-menu button { border-radius: 0; }\n$R .rlc-pf-menu button[data-pill=true] { color: var(--ef-fg); }\n\n$R .rlc-lt-tabs button, $R .rlc-lt-subtabs button, $R .rlc-lt-rail button, $R .rlc-lt-kinds button { border-radius: 0; }\n$R .rlc-lt-tabs button[aria-pressed=true], $R .rlc-lt-subtabs button[aria-pressed=true], $R .rlc-lt-rail button[aria-pressed=true] {\n  background: var(--ef-hatch-dark), var(--ef-signal);\n  color: var(--ef-fg);\n}\n$R .rlc-lt-tile { border-radius: 0; }\n$R .rlc-lt-tile[aria-pressed=true] {\n  border-color: var(--ef-gold);\n  box-shadow: 0 0 0 1px var(--ef-gold);\n}\n\n$R .rlc-ev-claimbar, $R .rlc-ev-state, $R .rlc-ev-lvl i, $R .rlc-ev-rw, $R .rlc-ev-tag, $R .rlc-ev-option, $R .rlc-ev-page, $R .rlc-ev-xp, $R .rlc-ev-mission { border-radius: 0; }\n$R .rlc-ev-lvl[data-current=true] i { background: var(--ef-signal); color: var(--ef-fg); }\n$R .rlc-ev-xp i { background: var(--ef-accent); }\n$R .rlc-ev-rw[aria-pressed=true] { outline: 1px solid var(--ef-accent); outline-offset: 2px; }\n$R .rlc-ev-bg::after {\n  background: linear-gradient(90deg, rgba(10, 10, 26, .9), rgba(10, 10, 26, .2) 70%), linear-gradient(0deg, rgba(10, 10, 26, .92), transparent 55%);\n}\n$R .rlc-ev-check { border-radius: 0; }\n\n$R .rlc-sto-top .rlc-wallet { border-radius: 0; background: rgba(11, 20, 38, .94); backdrop-filter: none; }\n$R .rlc-sto-hero { border-radius: 0; }\n$R .rlc-sto-hero::before {\n  content: \"\";\n  position: absolute;\n  inset: 10px;\n  z-index: 2;\n  pointer-events: none;\n  background: var(--ef-crop-mark);\n}\n$R .rlc-sto-tile, $R .rlc-sto-offer { border-radius: 0; }\n$R .rlc-sto-tile:hover, $R .rlc-sto-offer:hover { border-color: var(--ef-accent); }\n\n$R .rlc-st-seg { border-radius: 0; }\n\n$R .rlc-chat-dock {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: var(--ef-chroma) left top / 96px 3px no-repeat, linear-gradient(180deg, rgba(11, 20, 38, .96), rgba(10, 10, 26, .97));\n}\n$R .rlc-ctx { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .7); }\n$R .rlc-app[data-screen=postgame] .rlc-ctx { left: 88px; background: rgba(10, 10, 26, .82); }\n$R .rlc-chat-body[data-compact=true] .rlc-chat-msg { border-radius: 0; }\n$R .rlc-chat-body[data-compact=true] .rlc-chat-msg:hover { background: var(--ef-signal-soft); }\n$R .rlc-chat-body[data-compact=true] .rlc-chat-author { color: var(--ef-slate-lt); }\n$R .rlc-chat-body[data-compact=true] .rlc-chat-msg[data-mine=true] .rlc-chat-author { color: var(--ef-accent); }\n$R .rlc-chat-body[data-compact=true] .rlc-chat-msg small { border-radius: 0; background: rgba(11, 20, 38, .96); color: var(--ef-fg-muted); }\n$R .rlc-chat-unseen { border-radius: 0; border-color: var(--ef-signal); background: rgba(11, 20, 38, .96); font-family: var(--ef-wide); letter-spacing: .06em; }\n$R .rlc-chat-unseen:hover { background: var(--ef-signal); color: var(--ef-fg); }\n$R .rlc-col-menu { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .8); }\n$R .rlc-col-menu:hover { border-color: var(--ef-accent); }\n\n$R .rlc-screen h2 { letter-spacing: -.02em; }\n\n$R .rlc-st-switch { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .6); }\n$R .rlc-st-switch::before { font-family: var(--ef-wide); font-stretch: 112%; font-size: 9px; letter-spacing: .16em; color: var(--ef-fg-subtle); }\n$R .rlc-st-switch::after { border-radius: 0; background: var(--ef-fg-subtle); }\n$R .rlc-st-switch:checked { border-color: var(--ef-signal-hi); background: var(--ef-hatch-dark), var(--ef-signal); }\n$R .rlc-st-switch:checked::before { color: var(--ef-fg); }\n$R .rlc-st-switch:checked::after { background: var(--ef-fg); }\n\n$R .rlc-settings.rlc-st-layout { padding-top: 26px; }\n$R .rlc-st-title { font-family: var(--ef-wide); font-weight: 800; letter-spacing: -.01em; }\n$R .rlc-st-title::after { content: \"\"; display: block; width: 96px; height: 3px; margin-top: 10px; background: var(--ef-chroma); }\n$R .rlc-st-find { border-radius: 0; border-color: var(--ef-border-strong); background: var(--ef-crop-mark), rgba(10, 10, 26, .82); }\n$R .rlc-st-find:focus-within { border-color: var(--ef-signal-hi); box-shadow: inset 3px 0 0 var(--ef-signal); }\n$R .rlc-st-find .rlc-st-icon { color: var(--ef-fg-muted); }\n$R .rlc-st-find kbd { border-radius: 0; font-family: var(--ef-wide); font-stretch: 112%; letter-spacing: .1em; color: var(--ef-fg-subtle); }\n$R .rlc-st-navgroup > p { display: flex; align-items: center; gap: 8px; margin-left: 0; color: var(--ef-fg-subtle); font-family: var(--ef-wide); font-stretch: 118%; font-size: 9.5px; letter-spacing: .24em; }\n$R .rlc-st-navgroup > p::before { content: \"\"; width: 7px; height: 7px; background: var(--ef-signal); }\n$R .rlc-st-navgroup[data-group=game] > p::before { background: var(--ef-gold); }\n$R .rlc-st-navitem { border-left-width: 3px; font-size: 13.5px; }\n$R .rlc-st-navitem[aria-current=true] { border-left-color: var(--ef-signal); background: linear-gradient(90deg, rgba(184, 41, 106, .22), rgba(10, 10, 26, .5)); color: var(--ef-fg); }\n$R .rlc-st-navgroup[data-group=game] .rlc-st-navitem[aria-current=true] { border-left-color: var(--ef-gold); background: linear-gradient(90deg, rgba(216, 178, 106, .18), rgba(10, 10, 26, .5)); }\n$R .rlc-st-areahead { border-bottom: 0; padding-bottom: 12px; background: var(--ef-ruler); background-position: left bottom; }\n$R .rlc-st-areahead h2 { font-family: var(--ef-wide); font-weight: 800; font-size: 19px; letter-spacing: .01em; text-transform: uppercase; }\n$R .rlc-st-areahead .rlc-st-icon { color: var(--ef-accent-text); }\n$R .rlc-st-area[data-group=game] .rlc-st-areahead .rlc-st-icon { color: var(--ef-gold); }\n$R .rlc-st-areahead small { font-family: var(--ef-wide); font-stretch: 118%; letter-spacing: .22em; color: var(--ef-fg-subtle); }\n$R .rlc-st-results { font-family: var(--ef-wide); font-stretch: 112%; font-size: 11px; letter-spacing: .16em; text-transform: uppercase; color: var(--ef-accent-text); }\n$R .rlc-st-line mark { background: var(--ef-signal); color: var(--ef-fg); }\n$R .rlc-st-mute { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .6); color: var(--ef-fg); }\n$R .rlc-st-mute:hover { border-color: var(--ef-fg); }\n$R .rlc-st-mute[aria-pressed=true] { border-color: #e2556b; background: var(--ef-hatch-signal), rgba(226, 85, 107, .16); color: #ff8fa0; }\n$R .rlc-st-range[data-muted] output { color: #ff8fa0; font-family: var(--ef-wide); font-stretch: 112%; font-size: 10px; }\n$R .rlc-st-side { margin: -26px 0 0 -14px; padding: 26px 14px 24px; background: linear-gradient(90deg, rgba(10, 10, 26, .9), rgba(10, 10, 26, .72)); box-shadow: 1px 0 0 var(--ef-border); }\n$R .rlc-st-main { padding-top: 34px; }\n";
	})))();
}

var _62_ops_default;
function init__62_ops() {
	return (init__62_ops = __esmMin((() => {
		_62_ops_default = "\n$R .ef-ops { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 12px; padding: 30px 40px 22px 48px; background: linear-gradient(90deg, rgba(10, 10, 26, .9), rgba(10, 10, 26, .72) 60%, rgba(10, 10, 26, .55)); }\n$R .ef-ops-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; flex-wrap: wrap; }\n$R .ef-ops-head h2 { margin: 6px 0 2px; color: var(--ef-fg); font: 800 28px/1 var(--ef-wide); font-stretch: 118%; letter-spacing: .12em; }\n$R .ef-ops-sub { margin: 0; color: var(--ef-fg-muted); font-size: 12px; }\n$R .ef-ops-tabs { display: flex; border: 1px solid var(--ef-border-strong); background: rgba(10, 10, 26, .7); }\n$R .ef-ops-tabs button {\n  display: flex;\n  align-items: baseline;\n  gap: 6px;\n  padding: 9px 14px;\n  border: 0;\n  background: none;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .18em;\n  cursor: pointer;\n  transition: color var(--ef-sweep), background-color var(--ef-sweep);\n}\n$R .ef-ops-tabs button + button { border-left: 1px solid var(--ef-border-strong); }\n$R .ef-ops-tabs button small { color: var(--ef-fg-subtle); font-size: 8px; letter-spacing: .08em; }\n$R .ef-ops-tabs button:hover { color: var(--ef-fg); }\n$R .ef-ops-tabs button[aria-selected=true] { color: var(--ef-fg); background: var(--ef-hatch-signal), var(--ef-signal-soft); box-shadow: inset 0 -2px 0 var(--ef-signal); }\n$R .ef-ops-tabs button[aria-selected=true] small { color: var(--ef-accent-text); }\n$R .ef-ops-tabs button:focus-visible { outline: 1px solid var(--ef-accent); outline-offset: -3px; }\n$R .ef-ops-body { flex: 1; min-height: 0; overflow-y: auto; padding-right: 6px; }\n$R .ef-ops-body > .ef-dos-scan { margin-top: 12px; }\n$R .ef-ops-note { margin: 0; color: var(--ef-fg-subtle); font-size: 10px; line-height: 1.4; }\n$R .ef-ops-summary .ef-deck-stats { grid-template-columns: repeat(6, auto); }\n\n$R .ef-ops-session, $R .ef-ops-squad, $R .ef-ops-replays { display: flex; flex-direction: column; gap: 10px; }\n$R .ef-ops-cols { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: 10px; align-items: start; }\n\n$R .ef-ops-rows { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }\n$R .ef-ops-rows li {\n  display: grid;\n  grid-template-columns: 44px 24px minmax(0, 1fr) 64px 58px 50px 64px;\n  align-items: center;\n  gap: 10px;\n  padding: 6px 0 6px 8px;\n  border-top: 1px solid var(--ef-border);\n  box-shadow: inset 2px 0 0 transparent;\n}\n$R .ef-ops-rows li:first-child { border-top: 0; }\n$R .ef-ops-rows li[data-result=victory] { box-shadow: inset 2px 0 0 var(--ef-pg-blue, #6f9cc4); }\n$R .ef-ops-rows li[data-result=defeat] { box-shadow: inset 2px 0 0 var(--ef-pg-red, #e0709a); }\n$R .ef-ops-rows time { color: var(--ef-fg-subtle); font-size: 11px; font-variant-numeric: tabular-nums; white-space: pre; }\n$R .ef-ops-rows img { width: 24px; height: 24px; border: 1px solid var(--ef-border-strong); }\n$R .ef-ops-name { display: flex; flex-direction: column; gap: 1px; min-width: 0; }\n$R .ef-ops-name b { overflow: hidden; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }\n$R .ef-ops-name small { overflow: hidden; color: var(--ef-fg-muted); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }\n$R .ef-ops-res { font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .12em; }\n$R li[data-result=victory] .ef-ops-res { color: var(--ef-pg-blue, #6f9cc4); }\n$R li[data-result=defeat] .ef-ops-res { color: var(--ef-pg-red, #e0709a); }\n$R li[data-result=remake] .ef-ops-res { color: var(--ef-fg-subtle); }\n$R .ef-ops-num { font-size: 11px; font-variant-numeric: tabular-nums; white-space: nowrap; }\n$R .ef-ops-lp { font: 700 10px var(--ef-wide); font-stretch: 108%; letter-spacing: .06em; text-align: right; white-space: nowrap; }\n$R .ef-ops-lp[data-sign=up], $R .ef-ops-summary dd[data-sign=up] { color: var(--ef-pg-blue, #6f9cc4); }\n$R .ef-ops-lp[data-sign=down], $R .ef-ops-summary dd[data-sign=down] { color: var(--ef-pg-red, #e0709a); }\n\n$R .ef-ops-days { display: flex; flex-direction: column; gap: 7px; margin: 0; padding: 0; list-style: none; }\n$R .ef-ops-days li { display: grid; grid-template-columns: 86px minmax(0, 1fr) 50px 56px 52px; align-items: center; gap: 8px; }\n$R .ef-ops-days li[data-empty] { opacity: .5; }\n$R .ef-ops-day { color: var(--ef-fg-muted); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .12em; white-space: nowrap; }\n$R .ef-ops-bar { display: flex; height: 8px; background: rgba(239, 225, 214, .08); }\n$R .ef-ops-bar i[data-win=true] { background: var(--ef-pg-blue, #6f9cc4); }\n$R .ef-ops-bar i[data-win=false] { background: var(--ef-hatch-signal), rgba(224, 112, 154, .55); }\n\n$R .ef-ops-mates { display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; list-style: none; }\n$R .ef-ops-mates > li { display: grid; grid-template-columns: 36px minmax(0, 1fr) 140px 110px 120px 90px auto; flex-direction: row; align-items: center; gap: 14px; padding: 9px 14px; }\n$R .ef-ops-avatar > b { display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid var(--ef-border-strong); background: rgba(19, 33, 59, .8); color: var(--ef-fg-muted); font: 800 14px var(--ef-wide); }\n$R .ef-ops-squad > .ef-deck-head { margin-top: 4px; }\n$R .ef-ops-avatar { position: relative; width: 36px; height: 36px; }\n$R .ef-ops-avatar img { width: 36px; height: 36px; border: 1px solid var(--ef-border-strong); }\n$R .ef-ops-avatar i { position: absolute; right: -3px; bottom: -3px; width: 9px; height: 9px; border: 2px solid var(--ef-ink); background: var(--ef-fg-subtle); }\n$R .ef-ops-avatar i[data-status=chat] { background: #5fc98a; }\n$R .ef-ops-avatar i[data-status=dnd] { background: var(--ef-slate-lt); }\n$R .ef-ops-avatar i[data-status=away] { background: var(--ef-gold); }\n$R .ef-ops-mates .ef-ops-name b { font-size: 14px; }\n$R .ef-ops-mate-stats { display: flex; flex-direction: column; gap: 2px; }\n$R .ef-ops-mate-stats b { font: 700 11px var(--ef-wide); font-stretch: 112%; letter-spacing: .1em; }\n$R .ef-ops-mate-stats small { color: var(--ef-fg-muted); font-size: 10px; white-space: nowrap; }\n$R .ef-ops-rate { display: flex; flex-direction: column; gap: 4px; }\n$R .ef-ops-rate b { font-size: 16px; font-variant-numeric: tabular-nums; }\n$R .ef-ops-rate[data-good=true] b { color: var(--ef-pg-blue, #6f9cc4); }\n$R .ef-ops-rate[data-good=false] b { color: var(--ef-pg-red, #e0709a); }\n$R .ef-ops-champs { display: flex; gap: 4px; }\n$R .ef-ops-champs img { width: 24px; height: 24px; border: 1px solid var(--ef-border-strong); }\n\n$R .ef-ops-folder { display: flex; align-items: baseline; gap: 10px; margin: 0; }\n$R .ef-ops-folder small { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; white-space: nowrap; }\n$R .ef-ops-folder span { overflow: hidden; color: var(--ef-fg-muted); font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }\n$R .ef-ops-range { display: flex; align-items: baseline; gap: 10px; margin: 0; }\n$R .ef-ops-range small { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; white-space: nowrap; }\n$R .ef-ops-range span { overflow: hidden; color: var(--ef-fg-muted); font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }\n\n$R .ef-ops-sources {\n  display: grid;\n  gap: 7px;\n  margin: 0;\n  padding: 10px 14px;\n  border: 1px solid var(--ef-border);\n  background: linear-gradient(var(--ef-slate-lt), var(--ef-slate-lt)) left top / 2px 100% no-repeat, rgba(11, 20, 38, .72);\n}\n$R .ef-ops-sources[data-loading=true] { background: linear-gradient(var(--ef-signal), var(--ef-signal)) left top / 2px 100% no-repeat, rgba(11, 20, 38, .72); }\n$R .ef-ops-src { display: grid; grid-template-columns: 56px 140px minmax(0, 1fr); align-items: center; gap: 12px; }\n$R .ef-ops-src > b { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-ops-src > small { overflow: hidden; color: var(--ef-fg-muted); font-size: 11px; text-overflow: ellipsis; white-space: nowrap; }\n$R .ef-ops-src .ef-deck-bar > i { transition: width .3s ease; }\n$R .ef-ops-src[data-state=loading] .ef-deck-bar > i { background: var(--ef-signal); }\n$R .ef-ops-src[data-state=loading] .ef-deck-bar::after {\n  content: \"\";\n  position: absolute;\n  inset: 0 auto 0 0;\n  width: 30%;\n  background: linear-gradient(90deg, transparent, rgba(239, 225, 214, .45), transparent);\n  animation: ef-ops-sweep 1.2s linear infinite;\n}\n$R .ef-ops-src[data-state=loading] > small { color: var(--ef-fg); }\n$R .ef-ops-src[data-state=warn] .ef-deck-bar > i { background: var(--ef-gold); }\n$R .ef-ops-src[data-state=warn] > small { color: var(--ef-gold); }\n$R .ef-ops-src[data-state=off] > small { color: var(--ef-fg-subtle); }\n$R .ef-ops-src-note { margin: 2px 0 0; color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-ops-sources[data-loading=true] .ef-ops-src-note { color: var(--ef-accent); animation: ef-ops-pulse 1.6s ease-in-out infinite; }\n@keyframes ef-ops-sweep { from { transform: translateX(-100%); } to { transform: translateX(340%); } }\n@keyframes ef-ops-pulse { 50% { opacity: .45; } }\n$R[data-motion=off] .ef-ops-src .ef-deck-bar::after, $R[data-motion=off] .ef-ops-src-note, $R[data-motion=reduced] .ef-ops-src .ef-deck-bar::after { animation: none; }\n@media (prefers-reduced-motion: reduce) { $R .ef-ops-src .ef-deck-bar::after, $R .ef-ops-src-note { animation: none; } }\n$R .ef-ops-replay-rows { padding: 4px 14px; border: 1px solid var(--ef-border-strong); background: rgba(10, 10, 26, .8); }\n$R .ef-ops-replay-rows li { grid-template-columns: 96px 24px minmax(0, 1fr) 64px 58px 44px 150px; }\n$R .ef-ops-replay-rows .rlc-replay { justify-self: end; border-radius: 0; font-size: 11px; }\n\n$R .ef-ops-radio { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; align-items: start; }\n$R .ef-radio-title { display: flex; align-items: center; gap: 14px; }\n$R .ef-radio-title .ef-mu-eq { height: 26px; gap: 3px; }\n$R .ef-radio-title .ef-mu-eq i { width: 5px; }\n$R .ef-radio-now:not([data-live]) .ef-mu-eq i { animation: none; transform: scaleY(.3); opacity: .5; }\n$R .ef-radio-title > div { display: flex; flex-direction: column; gap: 4px; min-width: 0; }\n$R .ef-radio-title b { font: 800 20px/1.1 var(--ef-wide); font-stretch: 108%; }\n$R .ef-radio-title small { color: var(--ef-fg-muted); font-size: 11px; }\n$R .ef-radio-progress { display: flex; align-items: center; gap: 10px; }\n$R .ef-radio-progress .ef-deck-bar { flex: 1; height: 4px; }\n$R .ef-radio-progress small { color: var(--ef-fg-muted); font-size: 11px; font-variant-numeric: tabular-nums; white-space: nowrap; }\n$R .ef-radio-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }\n$R .ef-radio-controls .ef-deck-link { font: 700 9px var(--ef-wide); font-stretch: 112%; padding: 6px 10px; }\n$R .ef-radio-controls .ef-deck-link[data-on] { border-color: #e2556b; color: #ff8fa0; }\n$R .ef-radio-modes { display: flex; margin-left: auto; border: 1px solid var(--ef-border-strong); }\n$R .ef-radio-modes button { padding: 6px 9px; border: 0; background: none; color: var(--ef-fg-muted); font: 700 8px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; cursor: pointer; }\n$R .ef-radio-modes button + button { border-left: 1px solid var(--ef-border-strong); }\n$R .ef-radio-modes button[aria-pressed=true] { color: var(--ef-fg); background: var(--ef-signal-soft); box-shadow: inset 0 -2px 0 var(--ef-signal); }\n$R .ef-radio-levels { display: flex; flex-direction: column; gap: 4px; border-top: 1px solid var(--ef-border); padding-top: 6px; }\n$R .ef-radio-levels .rlc-st-line { padding: 6px 0; }\n$R .ef-radio-levels .rlc-st-line-text b { font-size: 12px; }\n$R .ef-radio-levels .rlc-st-line-text span { font-size: 10px; }\n$R .ef-radio-levels .rlc-st-range input { width: 120px; }\n$R .ef-radio-list ol { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }\n$R .ef-radio-list li button {\n  display: grid;\n  grid-template-columns: 22px minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 10px;\n  width: 100%;\n  padding: 6px 8px;\n  border: 0;\n  border-top: 1px solid var(--ef-border);\n  background: none;\n  color: var(--ef-fg);\n  text-align: left;\n  font: inherit;\n  cursor: pointer;\n  transition: background-color var(--ef-sweep);\n}\n$R .ef-radio-list li:first-child button { border-top: 0; }\n$R .ef-radio-list li button:hover { background: rgba(239, 225, 214, .05); }\n$R .ef-radio-list li button[aria-current=true] { background: var(--ef-hatch-signal), var(--ef-signal-soft); box-shadow: inset 2px 0 0 var(--ef-signal); }\n$R .ef-radio-list small { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; }\n$R .ef-radio-list li button[aria-current=true] small { color: var(--ef-accent-text); }\n$R .ef-radio-list span { display: flex; flex-direction: column; gap: 1px; min-width: 0; }\n$R .ef-radio-list b { overflow: hidden; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }\n$R .ef-radio-list em { overflow: hidden; color: var(--ef-fg-muted); font-size: 10px; font-style: normal; text-overflow: ellipsis; white-space: nowrap; }\n$R .ef-radio-list time { color: var(--ef-fg-muted); font-size: 11px; font-variant-numeric: tabular-nums; }\n$R .ef-radio-add:disabled { opacity: .55; cursor: default; }\n$R .ef-radio-list li { display: flex; align-items: stretch; border-top: 1px solid var(--ef-border); }\n$R .ef-radio-list li:first-child { border-top: 0; }\n$R .ef-radio-list li .ef-radio-row { flex: 1; width: auto; min-width: 0; border-top: 0; }\n$R .ef-radio-list li[data-off] .ef-radio-row { opacity: .42; }\n$R .ef-radio-mark {\n  appearance: none;\n  flex: none;\n  align-self: center;\n  width: 14px;\n  height: 14px;\n  margin: 0 2px 0 8px;\n  border: 1px solid var(--ef-border-strong);\n  background: none;\n  cursor: pointer;\n  transition: border-color var(--ef-sweep), background-color var(--ef-sweep);\n}\n$R .ef-radio-mark:hover { border-color: var(--ef-accent); }\n$R .ef-radio-mark:checked { border-color: var(--ef-signal); background: var(--ef-signal) linear-gradient(45deg, transparent 44%, rgba(10, 10, 26, .9) 44% 56%, transparent 56%) center / 8px 8px no-repeat; }\n$R .ef-radio-mark:disabled { opacity: .55; cursor: default; }\n$R .ef-radio-mark:focus-visible { outline: 1px solid var(--ef-accent); outline-offset: 2px; }\n$R .ef-radio-list li .ef-radio-drop { display: block; flex: none; width: 30px; padding: 0; border-top: 0; color: var(--ef-fg-subtle); font-size: 15px; line-height: 1; text-align: center; }\n$R .ef-radio-list li .ef-radio-drop:hover { color: #ff8fa0; }\n$R .ef-radio-report { white-space: pre-line; overflow-wrap: anywhere; }\n$R .ef-radio-side { display: flex; flex-direction: column; gap: 10px; min-width: 0; }\n$R .ef-radio-spotify .ef-deck-link:disabled { opacity: .5; cursor: default; }\n$R .ef-sp-steps { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; counter-reset: ef-sp; border: 1px solid var(--ef-border); }\n$R .ef-sp-steps li { display: flex; flex-direction: column; align-items: flex-start; gap: 7px; padding: 0 10px 0 34px; position: relative; color: var(--ef-fg); font-size: 11px; line-height: 1.45; counter-increment: ef-sp; }\n$R .ef-sp-steps li + li { border-top: 1px solid var(--ef-border); }\n$R .ef-sp-steps li[data-state=current] { padding-bottom: 10px; background: var(--ef-signal-soft); box-shadow: inset 2px 0 0 var(--ef-signal); }\n$R .ef-sp-steps li::before { content: counter(ef-sp, decimal-leading-zero); position: absolute; left: 10px; top: 9px; color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; }\n$R .ef-sp-steps li[data-state=current]::before { color: var(--ef-accent-text); }\n$R .ef-sp-steps li[data-state=done]::before { content: \"OK\"; color: var(--ef-accent-text); }\n$R .ef-sp-step { align-self: stretch; margin-left: -34px; padding: 8px 10px 8px 34px; border: 0; background: none; color: var(--ef-fg-muted); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; text-align: left; cursor: pointer; }\n$R .ef-sp-steps li[data-state=current] .ef-sp-step { color: var(--ef-fg); padding-bottom: 0; }\n$R .ef-sp-steps small { color: var(--ef-gold); font-size: 10px; }\n$R .ef-sp-steps .rlc-input { width: 100%; min-width: 0; font-size: 11px; }\n$R .ef-sp-steps .ef-deck-link[data-main] { border-color: var(--ef-signal); color: var(--ef-fg); }\n$R .ef-sp-line { display: flex; align-items: center; gap: 6px; width: 100%; min-width: 0; }\n$R .ef-sp-line code { flex: 1; min-width: 0; padding: 4px 7px; border: 1px solid var(--ef-border-strong); background: rgba(10, 10, 26, .6); color: var(--ef-fg); font-size: 11px; overflow-wrap: anywhere; user-select: all; }\n$R .ef-sp-line .rlc-input { flex: 1; }\n$R .ef-sp-now { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; min-width: 0; }\n$R .ef-sp-now img { flex: none; width: 46px; height: 46px; object-fit: cover; border: 1px solid var(--ef-border-strong); }\n$R .ef-sp-song { display: flex; flex: 1; flex-direction: column; gap: 3px; min-width: 0; }\n$R .ef-sp-song b { overflow: hidden; color: var(--ef-fg); font: 800 15px/1.15 var(--ef-wide); font-stretch: 108%; text-overflow: ellipsis; white-space: nowrap; }\n$R .ef-sp-song small { color: var(--ef-fg-muted); font-size: 11px; line-height: 1.35; }\n$R .ef-sp-song .ef-sp-on { color: var(--ef-accent-text); font: 700 8px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sp-keys { display: flex; flex-basis: 100%; gap: 6px; }\n$R .ef-sp-keys .ef-deck-link { font: 700 9px var(--ef-wide); font-stretch: 112%; padding: 6px 10px; }\n$R .ef-sp-keys .ef-deck-link:disabled { opacity: .5; cursor: default; }\n$R .ef-sp-keys .ef-deck-link[data-main] { border-color: var(--ef-signal); color: var(--ef-fg); }\n$R .ef-sp-warn { flex-basis: 100%; color: var(--ef-gold); font-size: 10px; line-height: 1.4; }\n$R .ef-sp-devices { padding: 6px 0 0; border-top: 1px solid var(--ef-border); }\n$R .ef-radio-spotify .rlc-st-line { padding: 4px 0; }\n$R .ef-sp-browse { display: flex; flex-direction: column; gap: 7px; min-width: 0; padding-top: 8px; border-top: 1px solid var(--ef-border); }\n$R .ef-sp-sub { margin: 0; color: var(--ef-fg-muted); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sp-browse .rlc-input { width: 100%; min-width: 0; font-size: 11px; }\n$R .ef-sp-picks { display: flex; flex-direction: column; max-height: 236px; margin: 0; padding: 0; overflow-y: auto; list-style: none; border: 1px solid var(--ef-border); }\n$R .ef-sp-picks li + li { border-top: 1px solid var(--ef-border); }\n$R .ef-sp-picks button { display: flex; align-items: center; gap: 9px; width: 100%; padding: 5px 8px; border: 0; background: none; color: var(--ef-fg); text-align: left; cursor: pointer; }\n$R .ef-sp-picks button:hover { background: var(--ef-signal-soft); box-shadow: inset 2px 0 0 var(--ef-signal); }\n$R .ef-sp-picks img, $R .ef-sp-picks i { flex: none; width: 30px; height: 30px; object-fit: cover; border: 1px solid var(--ef-border-strong); }\n$R .ef-sp-picks span { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n$R .ef-sp-picks b { overflow: hidden; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }\n$R .ef-sp-picks small { overflow: hidden; color: var(--ef-fg-subtle); font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }\n$R .ef-mu-spotify { margin-top: 8px; padding-top: 10px; border-top: 1px solid var(--ef-border); }\n$R .ef-mu-spotify .ef-sp-now { padding: 0 10px; }\n$R .ef-mu-spotify .ef-sp-browse { margin: 10px 10px 0; }\n$R .ef-mu-connect { display: flex; align-items: center; gap: 12px; padding: 0 10px; }\n$R .ef-mu-connect small { flex: 1; color: var(--ef-fg-muted); font-size: 11px; line-height: 1.4; }\n$R .ef-mu-connect .ef-deck-link { flex: none; border-color: var(--ef-signal); color: var(--ef-fg); font: 700 9px var(--ef-wide); font-stretch: 112%; padding: 6px 10px; }\n$R .ef-mu-spotify .ef-sp-picks { max-height: 200px; }\n$R .ef-mu-panel[data-spotify]:not([hidden]) { display: grid; grid-template-columns: 432px 300px; gap: 0 14px; align-items: start; left: -210px; width: auto; }\n$R .ef-mu-panel[data-spotify] .ef-mu-spotify { align-self: stretch; margin-top: 0; padding: 0 0 0 14px; border-top: 0; border-left: 1px solid var(--ef-border); }\n$R .ef-mu-panel[data-spotify] .ef-mu-spotify .ef-sp-now { padding: 0; }\n$R .ef-mu-panel[data-spotify] .ef-mu-spotify .ef-sp-browse { margin: 10px 0 0; }\n$R .ef-sp-out { margin-left: auto; }\n$R .ef-sp-error { color: #ff8fa0; }\n\n$R .ef-mu-skip { grid-column: 1 / -1; display: flex; gap: 6px; margin-top: 6px; }\n";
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
		_68_profile_soloq_default = "$R .rlc-profile > .ef-sq {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  grid-auto-rows: 300px;\n  gap: 14px;\n  padding: 4px 0 8px;\n  animation: ef-pf-in .7s cubic-bezier(.25, .8, .25, 1) .14s both;\n}\n$R .ef-sq-panel { min-height: 0; overflow-y: auto; overscroll-behavior: contain; }\n$R .ef-sq-panel > * { flex-shrink: 0; }\n$R .ef-sq-panel[data-kind=wait] { grid-column: 2 / -1; justify-content: center; }\n$R .ef-sq-panel .ef-dos-scan { align-self: flex-start; }\n\n$R .ef-sq-rank { display: flex; align-items: center; gap: 14px; }\n$R .ef-sq-crest { flex: none; width: 72px; height: 72px; background: center / contain no-repeat; }\n$R .ef-sq-rank[data-tier=UNRANKED] .ef-sq-crest { border: 1px dashed var(--ef-border-strong); }\n$R .ef-sq-rank > div { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }\n$R .ef-sq-rank b { color: var(--ef-fg); font: 800 24px/1 var(--ef-wide); font-stretch: 112%; text-transform: uppercase; letter-spacing: .02em; }\n$R .ef-sq-rank small { color: var(--ef-accent-text); font: 700 11px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-lp { display: block; height: 4px; margin-top: 2px; background: var(--ef-border-strong); }\n$R .ef-sq-lp i { display: block; height: 100%; background: var(--ef-gold); }\n\n$R .ef-sq-panel .ef-dos-stats dt { white-space: nowrap; letter-spacing: .12em; }\n$R .ef-sq-panel .ef-dos-stats dd { font-size: 14px; text-transform: uppercase; }\n$R .ef-sq-recent { display: flex; flex-direction: column; gap: 6px; margin-top: auto; }\n$R .ef-sq-recent p { margin: 0; display: flex; align-items: baseline; gap: 10px; }\n$R .ef-sq-recent small { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-recent small:last-child { margin-left: auto; }\n$R .ef-sq-recent b { color: var(--ef-fg); font: 800 15px var(--ef-wide); font-stretch: 108%; }\n$R .ef-sq-recent em { font: 700 9px var(--ef-wide); font-style: normal; font-stretch: 112%; letter-spacing: .16em; color: rgba(226, 85, 107, .95); }\n$R .ef-sq-recent em[data-win=true] { color: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-recent .ef-dos-form { margin-top: 0; }\n\n$R .ef-sq-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 14px; margin: 0; }\n$R .ef-sq-grid div { padding-left: 8px; border-left: 2px solid var(--ef-border-strong); }\n$R .ef-sq-grid div:first-child { border-left-color: var(--ef-gold); }\n$R .ef-sq-grid dt { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-grid dd { margin: 2px 0 0; color: var(--ef-fg); font: 800 17px var(--ef-wide); font-stretch: 108%; white-space: nowrap; }\n\n$R .ef-sq-legend { margin: 0; display: flex; justify-content: space-between; font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-legend [data-side=win] { color: var(--ef-gold); }\n$R .ef-sq-legend [data-side=loss] { color: var(--ef-accent-text); }\n$R .ef-sq-vs { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }\n$R .ef-sq-vs li { display: grid; grid-template-columns: 56px minmax(0, 1fr) 56px; align-items: center; column-gap: 10px; row-gap: 4px; }\n$R .ef-sq-vs li > b { grid-row: 1 / 3; color: var(--ef-fg-muted); font: 800 12.5px var(--ef-wide); font-stretch: 106%; }\n$R .ef-sq-vs li > b:last-of-type { grid-column: 3; text-align: right; }\n$R .ef-sq-vs li[data-better=win] > b:first-of-type { color: var(--ef-gold); }\n$R .ef-sq-vs li[data-better=loss] > b:last-of-type { color: var(--ef-fg); }\n$R .ef-sq-vs li > small { grid-column: 2; grid-row: 1; text-align: center; color: var(--ef-fg-subtle); font: 700 8.5px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-tug { grid-column: 2; grid-row: 2; position: relative; height: 6px; background: rgba(224, 112, 154, .55); }\n$R .ef-sq-tug i { position: absolute; inset: 0 auto 0 0; width: var(--a); background: var(--ef-gold); box-shadow: 2px 0 0 rgba(10, 10, 26, .95); }\n$R .ef-sq-tug::after { content: \"\"; position: absolute; left: 50%; top: -2px; bottom: -2px; width: 1px; background: var(--ef-fg); }\n\n$R .ef-sq-rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }\n$R .ef-sq-rows li { display: grid; grid-template-columns: minmax(0, 1fr) auto 44px; grid-template-rows: auto 3px; align-items: center; column-gap: 10px; row-gap: 4px; }\n$R .ef-sq-rows li > span { color: var(--ef-fg); font: 700 11px var(--ef-wide); font-stretch: 112%; letter-spacing: .12em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-sq-rows li > small { color: var(--ef-fg-muted); font: 700 10px var(--ef-wide); font-stretch: 108%; letter-spacing: .06em; white-space: nowrap; }\n$R .ef-sq-rows li > b { grid-column: 3; grid-row: 1; text-align: right; font: 800 13px var(--ef-wide); font-stretch: 108%; color: var(--ef-accent-text); }\n$R .ef-sq-rows li[data-good=true] > b { color: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-rows li > i { grid-column: 1 / -1; grid-row: 2; display: block; height: 3px; background: linear-gradient(90deg, var(--ef-accent) var(--w), var(--ef-border-strong) 0); }\n$R .ef-sq-rows li[data-good=true] > i { background: linear-gradient(90deg, var(--rlc-color-win, #5fc79a) var(--w), var(--ef-border-strong) 0); }\n\n$R .ef-sq-noicon { width: 34px; height: 34px; border: 1px solid var(--ef-border-strong); }\n\n$R .ef-sq-panel .ef-dos-big[data-sign=up] b { color: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-panel .ef-dos-big[data-sign=down] b { color: var(--ef-accent-text); }\n$R .ef-sq-lpbars { position: relative; display: flex; gap: 2px; height: 52px; margin-top: auto; }\n$R .ef-sq-lpbars::after { content: \"\"; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: var(--ef-border-strong); }\n$R .ef-sq-lpbars i { position: relative; flex: 1; }\n$R .ef-sq-lpbars i::before { content: \"\"; position: absolute; left: 0; right: 0; height: max(2px, calc(var(--h) / 2)); }\n$R .ef-sq-lpbars i[data-up=true]::before { bottom: 50%; background: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-lpbars i[data-up=false]::before { top: 50%; background: rgba(226, 85, 107, .85); }\n\n$R .ef-sq-grid[data-cols=\"3\"] { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n$R .ef-sq-grid dt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-sq-grid[data-cols=\"3\"] dt { letter-spacing: .1em; }\n$R .ef-sq-tags { margin: auto 0 0; display: flex; flex-wrap: wrap; gap: 6px; }\n$R .ef-sq-tags span { padding: 3px 7px; border: 1px solid var(--ef-border-strong); color: var(--ef-fg-muted); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; }\n$R .ef-sq-tags span[data-tone=up] { border-color: rgba(95, 199, 154, .55); color: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-tags span[data-tone=down] { border-color: rgba(224, 112, 154, .5); color: var(--ef-accent-text); }\n\n\n$R .ef-sq-panel [data-t=phys] { --ef-t: var(--ef-gold); }\n$R .ef-sq-panel [data-t=magic] { --ef-t: var(--ef-peri); }\n$R .ef-sq-panel [data-t=true] { --ef-t: var(--ef-fg); }\n$R .ef-sq-panel [data-t=all] { --ef-t: var(--ef-accent); }\n$R .ef-sq-panel .ef-pgr-bar { grid-template-columns: 48px minmax(0, 1fr) 46px; }\n\n$R .ef-sq-chart { position: relative; flex-shrink: 0; height: 92px; margin: auto 0 6px 72px; }\n$R .ef-sq-chart-line { position: absolute; left: 0; right: 0; height: 0; border-top: 1px dashed rgba(239, 225, 214, .14); }\n$R .ef-sq-chart-line small { position: absolute; right: calc(100% + 8px); top: -6px; white-space: nowrap; color: var(--ef-fg-subtle); font: 700 8px var(--ef-wide); font-stretch: 108%; letter-spacing: .1em; }\n$R .ef-sq-chart svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }\n$R .ef-sq-chart polyline { fill: none; stroke: var(--ef-gold); stroke-width: 2; stroke-linejoin: round; }\n$R .ef-sq-chart i { position: absolute; width: 6px; height: 6px; margin: -3px 0 0 -3px; background: var(--ef-gold); }\n$R .ef-sq-chart i[data-win=true] { background: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-chart i[data-win=false] { background: rgba(226, 85, 107, .95); }\n$R .ef-sq-chart[data-kind=seasons] i { width: 8px; height: 8px; margin: -4px 0 0 -4px; transform: rotate(45deg); }\n$R .ef-sq-chart-x { position: absolute; left: 0; right: 0; top: calc(100% + 6px); margin: 0; display: flex; justify-content: space-between; color: var(--ef-fg-subtle); font: 700 8px var(--ef-wide); font-stretch: 108%; letter-spacing: .1em; }\n\n$R .ef-sq > .ef-sq-panel:last-child:nth-child(3n+1) { grid-column: 1 / -1; align-self: start; max-height: 100%; }\n$R .ef-sq > .ef-sq-panel:last-child:nth-child(3n+1) .ef-sq-rows { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px 32px; }\n\n$R .ef-sq-panel[data-src=rofl] h4::before { background: var(--ef-gold); transform: rotate(45deg) scale(.8); }\n$R .ef-sq-panel[data-src=rofl] h4 small { color: var(--ef-gold); opacity: .8; }\n$R .ef-sq-panel [data-t=self] { --ef-t: var(--ef-gold); }\n$R .ef-sq-panel [data-t=ally] { --ef-t: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-panel [data-t=shield] { --ef-t: var(--ef-peri); }\n$R .ef-sq-vs li[data-better=even] > b { color: var(--ef-fg-muted); }\n\n$R .ef-sq-bars { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }\n$R .ef-sq-bars li { display: grid; grid-template-columns: minmax(0, 92px) minmax(0, 1fr) 40px auto; align-items: center; column-gap: 10px; }\n$R .ef-sq-bars li > span { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-sq-bars li > i { height: 6px; background: linear-gradient(90deg, var(--ef-gold) var(--w), rgba(239, 225, 214, .08) 0); }\n$R .ef-sq-bars li > b { text-align: right; color: var(--ef-fg); font: 800 12px var(--ef-wide); font-stretch: 106%; font-variant-numeric: tabular-nums; }\n$R .ef-sq-bars li > small { color: var(--ef-fg-muted); font: 700 8.5px var(--ef-wide); font-stretch: 108%; letter-spacing: .08em; white-space: nowrap; }\n\n$R .ef-sq-duel { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }\n$R .ef-sq-duel li { display: grid; grid-template-columns: minmax(0, 1fr) 62px 62px; align-items: baseline; column-gap: 10px; padding: 4px 0; border-bottom: 1px solid var(--ef-border); }\n$R .ef-sq-duel li > small { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-sq-duel li > b { text-align: right; color: var(--ef-fg); font: 800 13px var(--ef-wide); font-stretch: 106%; font-variant-numeric: tabular-nums; }\n$R .ef-sq-duel li > b + b { color: var(--ef-fg-muted); }\n$R .ef-sq-duel li[data-head] { padding-top: 0; border-bottom-color: var(--ef-border-strong); }\n$R .ef-sq-duel li[data-head] > b { color: var(--ef-fg-subtle); font: 700 8.5px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-duel li[data-better=me] > b:first-of-type { color: var(--ef-gold); }\n$R .ef-sq-duel li[data-better=opp] > b + b { color: var(--ef-accent-text); }\n$R .ef-sq-duel + .ef-sq-rows { margin-top: 4px; }\n\n$R .ef-sq-action { align-self: flex-start; display: inline-flex; flex-direction: column; gap: 3px; padding: 8px 14px; border: 1px solid var(--ef-gold); background: transparent; color: var(--ef-gold); font: 800 11px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; text-align: left; cursor: pointer; }\n$R .ef-sq-action:hover { background: var(--ef-gold); color: var(--ef-ink); }\n$R .ef-sq-action small { font-size: 8.5px; letter-spacing: .14em; opacity: .8; }\n$R .ef-sq-job { display: flex; flex-direction: column; gap: 5px; }\n$R .ef-sq-job span { color: var(--ef-gold); font: 700 9.5px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-sq-job i { height: 4px; background: linear-gradient(90deg, var(--ef-gold) var(--w), var(--ef-border-strong) 0); transition: background-size .3s; }\n$R .ef-sq-note { margin: auto 0 0; color: var(--ef-fg-subtle); font-size: 10.5px; line-height: 1.4; }\n$R .ef-sq-note + .ef-sq-note { margin-top: 0; }\n$R .ef-sq-note[data-tone=warn] { color: var(--ef-accent-text); }\n$R .ef-sq-note code { display: block; margin: 6px 0; padding: 6px 8px; background: rgba(239, 225, 214, .06); color: var(--ef-fg); font: 10px/1.4 Consolas, monospace; word-break: break-all; user-select: text; }\n$R .ef-sq-note button { padding: 4px 10px; border: 1px solid var(--ef-border-strong); background: transparent; color: var(--ef-fg-muted); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; cursor: pointer; }\n$R .ef-sq-note button:hover { border-color: var(--ef-fg); color: var(--ef-fg); }\n\n$R .ef-sq-keys { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }\n$R .ef-sq-keys li { display: grid; grid-template-columns: 26px minmax(0, 1fr) auto; align-items: center; gap: 10px; }\n$R .ef-sq-keys img, $R .ef-sq-keys li > i { width: 26px; height: 26px; }\n$R .ef-sq-keys span { min-width: 0; display: flex; flex-direction: column; gap: 2px; }\n$R .ef-sq-keys b { color: var(--ef-fg); font: 800 11px var(--ef-wide); font-stretch: 108%; letter-spacing: .1em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-sq-keys small { color: var(--ef-fg-muted); font: 700 9px var(--ef-wide); font-stretch: 108%; letter-spacing: .06em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-sq-keys em { font: 800 11px var(--ef-wide); font-stretch: 106%; font-style: normal; color: var(--ef-accent-text); white-space: nowrap; }\n$R .ef-sq-keys li[data-good=true] em { color: var(--rlc-color-win, #5fc79a); }\n$R .ef-sq-panel[data-kind=runes] .ef-ry-yield { padding-bottom: 6px; border-bottom: 1px solid var(--ef-border); }\n";
	})))();
}

var _69_profile_ranked_default;
function init__69_profile_ranked() {
	return (init__69_profile_ranked = __esmMin((() => {
		_69_profile_ranked_default = "$R .rlc-profile[data-tab=ranked] > .rlc-pf-bg::after {\n  background:\n    linear-gradient(to right, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    linear-gradient(to bottom, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    linear-gradient(90deg, rgba(10, 10, 26, .92) 0%, rgba(10, 10, 26, .62) 45%, rgba(10, 10, 26, .4) 100%);\n}\n$R .rlc-profile[data-tab=ranked] > .rlc-pf-showcase::after {\n  content: \"RANKED\";\n  position: absolute;\n  z-index: -1;\n  right: 0;\n  top: -6px;\n  color: transparent;\n  -webkit-text-stroke: 1px rgba(239, 225, 214, .12);\n  font: 800 104px/1 var(--ef-wide);\n  font-stretch: 125%;\n  letter-spacing: -.02em;\n  pointer-events: none;\n}\n$R .rlc-profile[data-tab=ranked] > .rlc-pf-sheet { padding: 16px 20px 0; }\n$R .rlc-profile[data-tab=ranked] > .rlc-pf-sheet::before {\n  content: \"\";\n  position: absolute;\n  z-index: 1;\n  top: -1px;\n  left: -1px;\n  width: 140px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .rlc-profile[data-tab=ranked] > .rlc-pf-sheet::after {\n  content: \"RANKED REGISTRY  //  SERVER LADDER  //  SEASON ARCHIVE\";\n  position: absolute;\n  right: 0;\n  top: -19px;\n  padding-left: 14px;\n  color: var(--ef-fg-subtle);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .24em;\n  white-space: pre;\n  pointer-events: none;\n  background: linear-gradient(var(--ef-signal), var(--ef-signal)) left 1px / 7px 7px no-repeat;\n}\n\n$R .rlc-pf-sheet > .ef-rk {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.28fr);\n  grid-template-rows: minmax(250px, 1.08fr) minmax(220px, 1fr);\n  grid-auto-rows: max-content;\n  gap: 12px;\n  padding-bottom: 14px;\n}\n$R .ef-rk > .ef-dos-panel {\n  min-height: 0;\n  overflow: hidden;\n  animation: ef-rk-in .6s cubic-bezier(.16, 1, .3, 1) both;\n  animation-delay: calc(.34s + var(--i, 0) * .07s);\n}\n$R .ef-rk > .ef-dos-panel::before { animation: ef-rk-bar .7s cubic-bezier(.16, 1, .3, 1) both; animation-delay: calc(.5s + var(--i, 0) * .07s); }\n@keyframes ef-rk-in {\n  from { opacity: 0; transform: translateY(16px); }\n  to   { opacity: 1; transform: none; }\n}\n@keyframes ef-rk-bar {\n  from { width: 0; }\n  to   { width: 64px; }\n}\n$R[data-motion=off] .ef-rk > .ef-dos-panel, $R[data-motion=off] .ef-rk > .ef-dos-panel::before,\n$R[data-motion=reduced] .ef-rk > .ef-dos-panel, $R[data-motion=reduced] .ef-rk > .ef-dos-panel::before { animation: none; }\n$R .ef-rk > .ef-dos-panel::after {\n  content: attr(data-code);\n  position: absolute;\n  right: 3px;\n  top: 50%;\n  writing-mode: vertical-rl;\n  transform: translateY(-50%) rotate(180deg);\n  color: rgba(239, 225, 214, .2);\n  font: 700 7.5px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .26em;\n  white-space: nowrap;\n  pointer-events: none;\n}\n$R .ef-rk .ef-dos-scan { align-self: flex-start; }\n\n$R .ef-rk [data-tier=UNRANKED] { --ef-tier: var(--ef-border-strong); }\n$R .ef-rk [data-tier=IRON], $R .ef-rk [data-tier=BRONZE] { --ef-tier: #a5704c; }\n$R .ef-rk [data-tier=SILVER] { --ef-tier: #a9b6c2; }\n$R .ef-rk [data-tier=GOLD] { --ef-tier: #d8b26a; }\n$R .ef-rk [data-tier=PLATINUM] { --ef-tier: #4fb7a6; }\n$R .ef-rk [data-tier=EMERALD] { --ef-tier: #5fc79a; }\n$R .ef-rk [data-tier=DIAMOND] { --ef-tier: #6f9cc4; }\n$R .ef-rk [data-tier=MASTER] { --ef-tier: #8f8de0; }\n$R .ef-rk [data-tier=GRANDMASTER] { --ef-tier: #e2556b; }\n$R .ef-rk [data-tier=CHALLENGER] { --ef-tier: #e9cf98; }\n\n$R .ef-rk-plate { grid-row: 1; box-shadow: inset 3px 0 0 var(--ef-tier, var(--ef-border-strong)); }\n$R .ef-rk-plate[data-queue=RANKED_SOLO_5x5] { grid-column: 1; }\n$R .ef-rk-plate[data-queue=RANKED_FLEX_SR] { grid-column: 2; }\n$R .ef-rk-plate > :not(.ef-rk-mark) { position: relative; }\n$R .ef-rk-mark {\n  position: absolute;\n  right: -44px;\n  bottom: -52px;\n  width: 210px;\n  height: 210px;\n  background: center / contain no-repeat;\n  opacity: .08;\n  pointer-events: none;\n}\n$R .ef-rk-head { display: flex; align-items: center; gap: 14px; }\n$R .ef-rk-crest { flex: none; position: relative; width: 62px; height: 62px; background: center / contain no-repeat; }\n$R .ef-rk-crest::before { content: \"\"; position: absolute; inset: -5px; background: var(--ef-crop-mark); pointer-events: none; }\n$R .ef-rk-plate[data-tier=UNRANKED] .ef-rk-crest { width: 54px; height: 54px; margin: 6px; border: 1px dashed var(--ef-border-strong); }\n$R .ef-rk-head > div { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }\n$R .ef-rk-head b {\n  color: var(--ef-tier, var(--ef-fg));\n  font: 800 22px/1 var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .02em;\n  text-transform: uppercase;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n$R .ef-rk-plate[data-tier=UNRANKED] .ef-rk-head b { color: var(--ef-fg-muted); }\n$R .ef-rk-head small { color: var(--ef-fg); font: 700 12px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; }\n$R .ef-rk-plate[data-tier=UNRANKED] .ef-rk-head small { color: var(--ef-fg-subtle); font-size: 10px; }\n$R .ef-rk-lpbar { display: block; height: 4px; background: var(--ef-border-strong); }\n$R .ef-rk-lpbar i { display: block; height: 100%; background: var(--ef-tier, var(--ef-gold)); }\n$R .ef-rk-wl {\n  margin: 0;\n  display: flex;\n  align-items: baseline;\n  gap: 14px;\n  padding: 6px 0;\n  border-top: 1px solid var(--ef-border);\n  border-bottom: 1px solid var(--ef-border);\n  color: var(--ef-fg-subtle);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .14em;\n}\n$R .ef-rk-wl b { margin-right: 3px; color: var(--ef-fg); font: 800 17px var(--ef-wide); font-stretch: 108%; letter-spacing: 0; font-variant-numeric: tabular-nums; }\n$R .ef-rk-wl span:last-child { margin-left: auto; }\n$R .ef-rk-wl span[data-good=true] b { color: var(--rlc-color-win, #5fc79a); }\n$R .ef-rk-wl span[data-good=false] b { color: var(--ef-accent-text); }\n$R .ef-rk-plate .ef-dos-stats div { min-width: 0; }\n$R .ef-rk-plate .ef-dos-stats { gap: 6px; }\n$R .ef-rk-plate .ef-dos-stats div { padding-left: 7px; }\n$R .ef-rk-plate .ef-dos-stats dt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-stretch: 96%; letter-spacing: .08em; }\n$R .ef-rk-plate .ef-dos-stats dd { font-size: 12px; font-stretch: 90%; letter-spacing: .02em; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n\n$R .ef-rk-decay {\n  --ef-decay: var(--rlc-color-win, #5fc79a);\n  margin-top: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  padding: 6px 8px 7px;\n  border: 1px solid var(--ef-border);\n  background: rgba(19, 33, 59, .55);\n}\n$R .ef-rk-decay[data-level=watch] { --ef-decay: var(--ef-gold); border-color: rgba(216, 178, 106, .4); }\n$R .ef-rk-decay[data-level=danger], $R .ef-rk-decay[data-level=decaying] {\n  --ef-decay: #e2556b;\n  border-color: rgba(226, 85, 107, .6);\n  background: var(--ef-hatch-signal), rgba(184, 41, 106, .16);\n}\n$R .ef-rk-decay[data-level=decaying] { animation: ef-rk-alarm 1.6s steps(1) infinite; }\n@keyframes ef-rk-alarm { 50% { border-color: transparent; } }\n$R .ef-rk-decay p { margin: 0; min-width: 0; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 8px; row-gap: 2px; }\n$R .ef-rk-decay p > small { color: var(--ef-fg-subtle); font: 700 8.5px var(--ef-wide); font-stretch: 112%; letter-spacing: .18em; }\n$R .ef-rk-decay p > b { color: var(--ef-decay); font: 800 12px var(--ef-wide); font-stretch: 108%; letter-spacing: .06em; white-space: nowrap; }\n$R .ef-rk-decay p > span { margin-left: auto; color: var(--ef-fg-muted); font: 700 8.5px var(--ef-wide); font-stretch: 94%; letter-spacing: .06em; white-space: nowrap; }\n$R .ef-rk-decay[data-level=danger] p > span, $R .ef-rk-decay[data-level=decaying] p > span { color: var(--ef-fg); }\n$R .ef-rk-bank { display: flex; gap: 2px; height: 5px; }\n$R .ef-rk-bank[data-max=\"28\"] { gap: 1px; }\n$R .ef-rk-bank i { flex: 1; background: rgba(239, 225, 214, .12); }\n$R .ef-rk-bank i[data-on=true] { background: var(--ef-decay); }\n$R[data-motion=off] .ef-rk-decay, $R[data-motion=off] .ef-pf-decay { animation: none; }\n\n$R .rlc-profile .rlc-pf-line > .ef-pf-decay {\n  gap: 8px;\n  border-color: rgba(226, 85, 107, .65);\n  background: var(--ef-hatch-signal), rgba(184, 41, 106, .24);\n  color: var(--ef-fg);\n  font: 800 11px var(--ef-wide);\n  font-stretch: 108%;\n  letter-spacing: .12em;\n  cursor: pointer;\n}\n$R .rlc-profile .rlc-pf-line > .ef-pf-decay[data-level=watch] { border-color: rgba(216, 178, 106, .6); background: rgba(216, 178, 106, .12); }\n$R .rlc-profile .rlc-pf-line > .ef-pf-decay[data-level=decaying] { animation: ef-rk-alarm 1.6s steps(1) infinite; }\n$R .rlc-profile .rlc-pf-line > .ef-pf-decay:hover { border-color: var(--ef-fg); }\n$R .ef-pf-decay > i {\n  display: inline-grid;\n  place-items: end center;\n  width: 16px;\n  height: 15px;\n  padding-bottom: 1px;\n  background: #e2556b;\n  color: var(--ef-ink);\n  font: 900 10px/1 var(--ef-wide);\n  font-style: normal;\n  clip-path: polygon(50% 0, 100% 100%, 0 100%);\n}\n$R .ef-pf-decay[data-level=watch] > i { background: var(--ef-gold); }\n$R .rlc-profile[data-tab=ranked][data-decay] > .rlc-pf-sheet::after { display: none; }\n\n$R .ef-rk-ladder { grid-column: 3; grid-row: 1 / span 2; gap: 9px; box-shadow: inset 3px 0 0 var(--ef-tier, var(--ef-border-strong)); }\n$R .ef-rk-ladder[data-state] { justify-content: flex-start; }\n$R .ef-rk-switch { position: absolute; z-index: 1; top: 36px; right: 18px; display: flex; border: 1px solid var(--ef-border-strong); }\n$R .ef-rk-switch button {\n  padding: 4px 9px;\n  border: 0;\n  border-radius: 0;\n  background: transparent;\n  color: var(--ef-fg-muted);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .16em;\n  cursor: pointer;\n}\n$R .ef-rk-switch button + button { border-left: 1px solid var(--ef-border-strong); }\n$R .ef-rk-switch button:hover { color: var(--ef-fg); }\n$R .ef-rk-switch button[aria-pressed=true] { background: var(--ef-hatch-dark), var(--ef-signal); color: var(--ef-fg); }\n\n$R .ef-rk-pos { display: grid; grid-template-columns: auto 1fr; align-items: end; column-gap: 10px; row-gap: 3px; }\n$R .ef-rk-pos > b { grid-row: 1; color: var(--ef-fg); font: 800 46px/.9 var(--ef-wide); font-stretch: 116%; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }\n$R .ef-rk-pos > b i { margin-right: 3px; color: var(--ef-signal-hi); font-size: 26px; font-style: normal; vertical-align: top; }\n$R .ef-rk-pos > em {\n  grid-row: 1;\n  justify-self: start;\n  margin-bottom: 3px;\n  padding: 2px 6px;\n  border: 1px solid;\n  font: 800 11px var(--ef-wide);\n  font-style: normal;\n  font-stretch: 108%;\n  letter-spacing: .06em;\n}\n$R .ef-rk-pos > em[data-dir=up] { color: var(--rlc-color-win, #5fc79a); border-color: rgba(95, 199, 154, .5); }\n$R .ef-rk-pos > em[data-dir=down] { color: var(--ef-accent-text); border-color: rgba(224, 112, 154, .5); }\n$R .ef-rk-pos > span, $R .ef-rk-pos > small { grid-column: 1 / -1; }\n$R .ef-rk-pos > span { margin-top: 4px; color: var(--ef-fg); font: 700 11px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; }\n$R .ef-rk-pos > small { color: var(--ef-tier, var(--ef-accent-text)); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n\n$R .ef-rk-bands { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 3px; }\n$R .ef-rk-bands li {\n  position: relative;\n  min-width: 0;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  padding: 5px 7px 7px;\n  border: 1px solid var(--ef-border);\n  background: rgba(19, 33, 59, .5);\n}\n$R .ef-rk-bands li::after { content: \"\"; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--ef-tier); opacity: .55; }\n$R .ef-rk-bands li[data-me=true] { border-color: var(--ef-tier); background: var(--ef-hatch-light), rgba(19, 33, 59, .85); }\n$R .ef-rk-bands li[data-me=true]::after { opacity: 1; }\n$R .ef-rk-bands img { flex: none; width: 20px; height: 20px; object-fit: contain; }\n$R .ef-rk-bands span { min-width: 0; display: flex; flex-direction: column; }\n$R .ef-rk-bands b { color: var(--ef-tier); font: 800 9px var(--ef-wide); font-stretch: 80%; letter-spacing: .06em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-rk-bands small { color: var(--ef-fg-muted); font: 700 9px var(--ef-wide); font-stretch: 106%; letter-spacing: .04em; white-space: nowrap; }\n$R .ef-rk-bands li > i { position: absolute; z-index: 1; bottom: -4px; width: 8px; height: 8px; margin-left: -4px; background: var(--ef-fg); transform: rotate(45deg); box-shadow: 0 0 0 2px var(--ef-ink); }\n\n$R .ef-rk-dist { margin: 6px 0 0; }\n$R .ef-rk-bars {\n  position: relative;\n  height: 66px;\n  display: flex;\n  align-items: flex-end;\n  gap: 1px;\n  border-bottom: 1px solid var(--ef-border-strong);\n  background: repeating-linear-gradient(0deg, rgba(239, 225, 214, .05) 0 1px, transparent 1px 16.5px);\n}\n$R .ef-rk-bars > i {\n  flex: 1;\n  min-width: 1px;\n  height: var(--h);\n  background: var(--ef-tier, var(--ef-slate-lt));\n  opacity: .5;\n  transform-origin: bottom;\n  animation: ef-rk-grow .7s cubic-bezier(.16, 1, .3, 1) both;\n  animation-delay: calc(.62s + var(--n, 0) * 9ms);\n}\n@keyframes ef-rk-grow { from { transform: scaleY(0); } }\n$R[data-motion=off] .ef-rk-bars > i, $R[data-motion=reduced] .ef-rk-bars > i { animation: none; }\n$R .ef-rk-bars > i[data-me=true] { background: var(--ef-fg); opacity: 1; }\n$R .ef-rk-you, $R .ef-rk-cut { position: absolute; top: -6px; bottom: -3px; width: 0; border-left: 1px dashed var(--ef-fg); pointer-events: none; }\n$R .ef-rk-cut { top: 10px; border-left-color: var(--ef-tier); }\n$R .ef-rk-you small, $R .ef-rk-cut small { position: absolute; left: 4px; white-space: nowrap; font: 800 8px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; }\n$R .ef-rk-you small { top: -4px; padding: 1px 4px; background: var(--ef-signal); color: var(--ef-fg); }\n$R .ef-rk-you[data-flip=true] small { left: auto; right: 4px; }\n$R .ef-rk-cut small { top: 0; color: var(--ef-tier); }\n$R .ef-rk-axis {\n  margin-top: 4px;\n  padding-top: 6px;\n  display: flex;\n  justify-content: space-between;\n  color: var(--ef-fg-subtle);\n  font: 700 8px var(--ef-wide);\n  font-stretch: 108%;\n  letter-spacing: .12em;\n  background: repeating-linear-gradient(90deg, var(--ef-tick) 0 1px, transparent 1px 10%) left top / 100% 4px no-repeat;\n}\n\n$R .ef-rk-goals { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 0; }\n$R .ef-rk-goals[data-cols=\"2\"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n$R .ef-rk-goals div { min-width: 0; padding-left: 8px; border-left: 2px solid var(--ef-tier); }\n$R .ef-rk-goals div:not([data-tier]) { border-left-color: var(--ef-border-strong); }\n$R .ef-rk-goals dt { color: var(--ef-tier); font: 700 8.5px var(--ef-wide); font-stretch: 90%; letter-spacing: .08em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-rk-goals div:not([data-tier]) dt { color: var(--ef-fg-subtle); }\n$R .ef-rk-goals dd { margin: 2px 0 0; color: var(--ef-fg); font: 800 14px var(--ef-wide); font-stretch: 108%; white-space: nowrap; font-variant-numeric: tabular-nums; }\n\n$R .ef-rk-near { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }\n$R .ef-rk-near li {\n  display: grid;\n  grid-template-columns: 58px 64px minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 8px;\n  padding: 4px 8px;\n  border-bottom: 1px solid var(--ef-border);\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 108%;\n  letter-spacing: .06em;\n  font-variant-numeric: tabular-nums;\n}\n$R .ef-rk-near li:last-child { border-bottom: 0; }\n$R .ef-rk-near li > b { color: var(--ef-fg-subtle); font-weight: 700; }\n$R .ef-rk-near li > small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n$R .ef-rk-near li > em { color: var(--ef-fg); font-style: normal; font-weight: 800; }\n$R .ef-rk-near li[data-me=true] { background: var(--ef-hatch-signal), rgba(184, 41, 106, .16); box-shadow: inset 2px 0 0 var(--ef-signal); color: var(--ef-fg); }\n$R .ef-rk-near li[data-me=true] > b { color: var(--ef-accent-text); letter-spacing: .22em; }\n$R .ef-rk-foot {\n  margin: auto 0 0;\n  padding-top: 8px;\n  display: flex;\n  justify-content: space-between;\n  gap: 10px;\n  border-top: 1px solid var(--ef-border);\n  color: var(--ef-fg-subtle);\n  font: 700 8.5px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n}\n$R .ef-rk-note { margin: 0; color: var(--ef-fg-muted); font-size: 12px; }\n\n$R .ef-rk-history { grid-column: 1 / 3; grid-row: 2; }\n$R .ef-rk-hist { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) 168px; gap: 16px; }\n$R .ef-rk-hist-main { min-width: 0; display: flex; flex-direction: column; gap: 8px; }\n$R .ef-rk-history .ef-sq-chart { flex: 1; height: auto; min-height: 56px; margin: 10px 0 20px 72px; }\n$R .ef-rk-history .ef-sq-chart polyline { stroke: var(--ef-peri); }\n$R .ef-rk-hist-main .ef-dos-empty { margin: 18px 0; }\n$R .ef-rk-strip { list-style: none; margin: auto 0 0; padding: 0 0 4px; display: flex; gap: 4px; overflow-x: auto; scrollbar-width: thin; }\n$R .ef-rk-strip li {\n  flex: 0 0 58px;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 1px;\n  padding: 5px 2px 4px;\n  border: 1px solid var(--ef-border);\n  border-top: 2px solid var(--ef-tier, var(--ef-border-strong));\n  background: rgba(19, 33, 59, .45);\n}\n$R .ef-rk-strip li[data-now=true] { border-color: var(--ef-gold); background: var(--ef-hatch-light), rgba(216, 178, 106, .12); }\n$R .ef-rk-strip img { width: 24px; height: 24px; object-fit: contain; }\n$R .ef-rk-strip small { color: var(--ef-fg-subtle); font: 700 8px var(--ef-wide); font-stretch: 108%; letter-spacing: .08em; white-space: nowrap; }\n$R .ef-rk-strip li[data-now=true] small { color: var(--ef-gold); }\n$R .ef-rk-strip b { color: var(--ef-tier, var(--ef-fg)); font: 800 11px var(--ef-wide); font-stretch: 108%; }\n$R .ef-rk-strip em { color: var(--ef-fg-muted); font: 700 8px var(--ef-wide); font-style: normal; white-space: nowrap; }\n$R .ef-rk-record { margin: 0; padding-left: 14px; display: flex; flex-direction: column; gap: 9px; border-left: 1px solid var(--ef-border); }\n$R .ef-rk-record div { padding-left: 8px; border-left: 2px solid var(--ef-tier, var(--ef-border-strong)); }\n$R .ef-rk-record div:first-child { border-left-color: var(--ef-gold); }\n$R .ef-rk-record dt { color: var(--ef-fg-subtle); font: 700 8.5px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; }\n$R .ef-rk-record div[data-tier] dt { color: var(--ef-tier); }\n$R .ef-rk-record dd { margin: 2px 0 0; display: flex; align-items: baseline; gap: 6px; color: var(--ef-fg); font: 800 15px var(--ef-wide); font-stretch: 108%; text-transform: uppercase; white-space: nowrap; }\n$R .ef-rk-record dd small { color: var(--ef-fg-muted); font-size: 9px; letter-spacing: .1em; }\n\n$R .ef-rk-others { grid-column: 1 / -1; overflow: visible; }\n$R .ef-rk-others ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 10px 16px; }\n$R .ef-rk-other { display: grid; grid-template-columns: 30px minmax(0, 1fr) auto; grid-template-rows: auto auto; align-items: center; column-gap: 10px; }\n$R .ef-rk-other img { grid-row: 1 / 3; width: 30px; height: 30px; object-fit: contain; }\n$R .ef-rk-other span { color: var(--ef-fg-muted); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; text-transform: uppercase; }\n$R .ef-rk-other b { grid-column: 3; grid-row: 1; color: var(--ef-tier); font: 800 13px var(--ef-wide); font-stretch: 108%; text-transform: uppercase; }\n$R .ef-rk-other small { grid-column: 2 / -1; color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 108%; letter-spacing: .06em; }\n";
	})))();
}

var _70_champselect_default;
function init__70_champselect() {
	return (init__70_champselect = __esmMin((() => {
		_70_champselect_default = "\n$R .rlc-champselect { --cs-ease: cubic-bezier(.16, 1, .3, 1); }\n\n$R .rlc-cs-cell { border-radius: 0; border-color: var(--ef-border); }\n$R .rlc-cs-cell::before {\n  content: \"\";\n  position: absolute;\n  inset: 3px;\n  z-index: 1;\n  pointer-events: none;\n  background: var(--ef-crop-mark);\n  opacity: .8;\n}\n$R .rlc-cs-cell::after {\n  border-width: 1px;\n  border-radius: 0;\n  box-shadow: none;\n  background: linear-gradient(var(--cs-accent), var(--cs-accent)) left top / 16px 3px no-repeat,\n              linear-gradient(var(--cs-accent), var(--cs-accent)) right bottom / 16px 3px no-repeat;\n}\n$R .rlc-cs-cell > .rlc-cs-pos { border-radius: 0; background: rgba(10, 10, 26, .82); border-color: var(--ef-border-strong); }\n$R .rlc-cs-you {\n  border-radius: 0;\n  background: var(--ef-signal);\n  color: var(--ef-fg);\n  font-family: var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .16em;\n}\n$R .rlc-cs-cell > .rlc-cs-intent { border-radius: 0; }\n$R .rlc-cs-spell, $R .rlc-cs-cell > .rlc-cs-sub img { border-radius: 0; }\n$R .rlc-cs-team-title {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 10px;\n  letter-spacing: .22em;\n}\n$R .rlc-cs-team-title::before {\n  content: \"\";\n  width: 8px;\n  height: 8px;\n  background: var(--cs-blue);\n}\n$R .rlc-cs-side[data-side=theirs] .rlc-cs-team-title { justify-content: flex-end; padding-right: 84px; }\n$R .rlc-cs-side[data-side=theirs] .rlc-cs-team-title::before { order: 2; background: var(--cs-red); }\n\n$R .rlc-cs-clock {\n  font-family: var(--ef-wide);\n  font-stretch: 118%;\n  font-weight: 700;\n  font-size: 10px;\n  letter-spacing: .24em;\n}\n$R .rlc-cs-timer { color: var(--ef-fg); }\n$R .rlc-cs-title { font-weight: 800; letter-spacing: -.015em; }\n$R .rlc-cs-timebar { border-radius: 0; height: 3px; background: var(--ef-border-strong); }\n$R .rlc-champselect[data-turn=true] .rlc-cs-timebar { height: 4px; }\n$R .rlc-champselect[data-turn=true] .rlc-cs-timebar i { background: var(--ef-signal); }\n\n$R .rlc-cs-ban { border-radius: 0; }\n$R .rlc-cs-ban img { border-radius: 0; }\n$R .rlc-cs-side .rlc-cs-bans img, $R .rlc-cs-ban-empty { border-radius: 0; }\n$R .rlc-cs-ban[data-state=hidden]::before { border-radius: 0; }\n\n$R .rlc-cs-stage-sub {\n  font-size: 10px;\n  letter-spacing: .24em;\n}\n$R .rlc-cs-champ-name { letter-spacing: .1em; }\n$R .rlc-cs-stage-line { background: var(--ef-chroma); opacity: .9; height: 3px; }\n$R .rlc-champselect[data-stage=full] .rlc-cs-stage-line { background: var(--ef-chroma); }\n\n$R .rlc-cs-drawer {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .9), rgba(10, 10, 26, .9));\n}\n$R .rlc-cs-drawer-head h2 {\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n  text-transform: uppercase;\n  color: var(--ef-fg-muted);\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n$R .rlc-cs-drawer-head h2::before { content: \"\"; width: 8px; height: 8px; background: var(--ef-signal); }\n$R .rlc-cs-drawer-close { border-radius: 0; }\n$R .rlc-cs-drawer-tools .rlc-cs-search { height: 34px; }\n$R .rlc-cs-sort .rlc-queue-chip { height: 34px; font-size: 12px; }\n$R .rlc-cs-sort-dir { color: var(--ef-accent-text); font-weight: 800; }\n$R .rlc-cs-sort .rlc-queue-chip[aria-pressed=true] .rlc-cs-sort-dir { color: var(--ef-fg); }\n\n$R .rlc-cs-wave {\n  --ef-pulse: 224, 112, 154;\n  --ef-pulse-hi: 239, 160, 190;\n  position: absolute;\n  inset: 0;\n  z-index: 0;\n  overflow: hidden;\n  pointer-events: none;\n}\n$R .rlc-cs-wave[data-urgent] { --ef-pulse: 226, 85, 107; --ef-pulse-hi: 255, 150, 165; }\n$R .rlc-cs-wave-edge, $R .rlc-cs-wave-ring { position: absolute; inset: 0; }\n$R .rlc-cs-wave-edge {\n  box-shadow: inset 0 0 120px 10px rgba(var(--ef-pulse), .3), inset 0 0 34px 2px rgba(var(--ef-pulse), .4);\n  animation: ef-cs-pulse-edge 1s ease-out both;\n}\n$R .rlc-cs-wave-ring {\n  box-shadow:\n    inset 0 0 0 1.5px rgba(var(--ef-pulse-hi), .85),\n    inset 0 0 30px 8px rgba(var(--ef-pulse), .42),\n    0 0 34px 10px rgba(var(--ef-pulse), .38);\n  animation: ef-cs-pulse-in 1s cubic-bezier(.22, .6, .3, 1) both;\n}\n$R .rlc-cs-wave-ring[data-trail] {\n  box-shadow: inset 0 0 0 1px rgba(var(--ef-pulse-hi), .45), inset 0 0 46px 14px rgba(var(--ef-pulse), .22), 0 0 46px 14px rgba(var(--ef-pulse), .2);\n  animation-delay: .16s;\n}\n@keyframes ef-cs-pulse-edge { 0% { opacity: .35; } 12% { opacity: 1; } 70%, 100% { opacity: 0; } }\n@keyframes ef-cs-pulse-in {\n  0% { opacity: 0; transform: scale(1.02); }\n  12% { opacity: 1; }\n  70% { opacity: .55; }\n  100% { opacity: 0; transform: scale(.84); }\n}\n$R[data-motion=reduced] .rlc-cs-wave-ring[data-trail] { display: none; }\n$R[data-motion=off] .rlc-cs-wave-ring { display: none; }\n$R[data-motion=off] .rlc-cs-wave-edge { animation: none; opacity: .55; }\n$R .rlc-cs-champ { border-radius: 0; border-width: 1px; border-color: var(--ef-border); }\n$R .rlc-cs-champ:hover { border-color: var(--ef-border-strong); }\n$R .rlc-cs-champ[aria-pressed=true] { border-color: var(--ef-accent); box-shadow: 0 0 0 1px var(--ef-accent); }\n$R .rlc-cs-tile[data-wanted=true] .rlc-cs-champ { border-color: var(--ef-gold); }\n$R .rlc-cs-tile-name { font-size: 11px; }\n$R .rlc-cs-bench .rlc-cs-champ { border-radius: 0; }\n\n$R .rlc-cs-bar {\n  position: relative;\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: var(--ef-ruler), var(--ef-crop-mark), linear-gradient(rgba(11, 20, 38, .95), rgba(11, 20, 38, .95));\n}\n$R .rlc-cs-bar::before {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  left: -1px;\n  width: 96px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .rlc-cs-spell-slot, $R .rlc-cs-spell-slot img { border-radius: 0; }\n$R .rlc-cs-page-name { font-size: 12px; color: var(--ef-fg-muted); }\n\n$R .rlc-cs-view { top: 2px; filter: drop-shadow(0 6px 14px rgba(10, 10, 26, .5)); }\n$R .rlc-cs-view button {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  padding: 5px 12px;\n  border-radius: 0;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .72);\n  color: var(--ef-fg-muted);\n  font: 800 9.5px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n  transition: color var(--ef-sweep), background-color var(--ef-sweep), border-color var(--ef-sweep);\n}\n$R .rlc-cs-view button::before { content: \"\"; width: 6px; height: 6px; background: var(--ef-border-strong); }\n$R .rlc-cs-view button:hover { color: var(--ef-fg); border-color: var(--ef-accent); }\n$R .rlc-cs-view button[aria-pressed=true] { background: var(--ef-hatch-dark), var(--ef-signal); border-color: var(--ef-signal); color: var(--ef-fg); }\n$R .rlc-cs-view button[aria-pressed=true]::before { background: var(--ef-fg); }\n\n$R .rlc-spec-card {\n  border-radius: 0;\n  border-color: var(--ef-border-strong);\n  background: linear-gradient(var(--ef-signal), var(--ef-signal)) left top / 3px 100% no-repeat, rgba(11, 20, 38, .96);\n  backdrop-filter: none;\n}\n$R .rlc-spec-mark { display: block; flex: none; width: 84px; height: 84px; background: url('img/endfield-logo.png') center / contain no-repeat; opacity: .92; }\n$R .rlc-spec-kicker { color: var(--ef-accent); font-family: var(--ef-wide); font-stretch: 112%; }\n$R .rlc-spec-card h2 {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-weight: 800;\n  letter-spacing: .04em;\n  text-transform: uppercase;\n  color: var(--ef-fg);\n}\n$R .rlc-spec-text { color: var(--ef-fg-muted); }\n$R .rlc-spec-clock small { color: var(--ef-fg-subtle); font-family: var(--ef-wide); }\n$R .rlc-spec-clock time { font-family: var(--ef-wide); font-stretch: 112%; font-weight: 800; color: var(--ef-fg); }\n$R .rlc-spec-progress { background: rgba(239, 225, 214, .12); }\n$R .rlc-spec-progress > i { background: var(--ef-chroma); }\n$R .rlc-spec-sides { font-family: var(--ef-wide); font-stretch: 112%; }\n$R .rlc-spec-sides [data-side='blue'] { color: var(--ef-slate-lt); }\n$R .rlc-spec-sides [data-side='red'] { color: var(--ef-accent); }\n$R .rlc-spec-seat { border-radius: 0; border-color: var(--ef-border); background: rgba(10, 10, 26, .6); }\n$R .rlc-spec-seat[data-side='blue'] { box-shadow: inset 3px 0 0 var(--ef-slate-lt); }\n$R .rlc-spec-seat[data-side='red'] { box-shadow: inset -3px 0 0 var(--ef-signal); }\n$R .rlc-spec-seat[data-friend='true'] { border-color: var(--ef-accent); background: var(--ef-signal-soft); }\n$R .rlc-spec-champ, $R .rlc-spec-spells img, $R .rlc-spec-spells i { border-radius: 0; background: var(--ef-ink); }\n$R .rlc-spec-who b { color: var(--ef-fg); }\n$R .rlc-spec-friend { color: var(--ef-accent); font-family: var(--ef-wide); }\n$R .rlc-spec-lane { color: var(--ef-fg-subtle); }\n$R .rlc-spec-lane small { font-family: var(--ef-wide); font-stretch: 112%; }\n$R .rlc-spec-note { color: var(--ef-gold); }\n$R .rlc-spec-leave { border-radius: 0; border-color: var(--ef-border-strong); font-family: var(--ef-wide); font-stretch: 112%; }\n$R .rlc-spec-leave:hover { background: var(--ef-signal); color: var(--ef-fg); }\n\n$R .rlc-cs-swaps .rlc-cs-swap { border-radius: 0; border-color: var(--ef-border-strong); border-left: 3px solid var(--ef-signal); background: var(--ef-panel); }\n$R .rlc-cs-swap-kind, $R .rlc-cs-swap-table > small, $R .rlc-cs-swap-who[data-you] { font-family: var(--ef-wide); font-stretch: 118%; }\n$R .rlc-cs-swap-kind { color: var(--ef-accent); }\n$R .rlc-cs-swap-item { border-radius: 0; background: rgba(10, 10, 26, .6); }\n$R .rlc-cs-swap-who[data-you] + .rlc-cs-swap-item + .rlc-cs-swap-arrow + .rlc-cs-swap-item { background: rgba(216, 178, 106, .1); }\n$R .rlc-cs-swap-num { border-radius: 0; }\n$R .rlc-cs-act { border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .82); }\n$R .rlc-cs-act[data-tip]::after { font-family: var(--ef-wide); font-stretch: 118%; text-transform: uppercase; background: var(--ef-panel); border-color: var(--ef-border-strong); }\n$R .rlc-menu-head { font-family: var(--ef-wide); font-stretch: 118%; }\n";
	})))();
}

var _80_postgame_default;
function init__80_postgame() {
	return (init__80_postgame = __esmMin((() => {
		_80_postgame_default = "\n$R .rlc-postgame[data-result=win]  { --rlc-pg-tone: var(--ef-gold); }\n$R .rlc-postgame[data-result=loss] { --rlc-pg-tone: #e2556b; }\n$R .rlc-postgame, $R .rlc-md {\n  --ef-pg-blue: var(--rlc-color-teamBlueLine, #6f9cc4);\n  --ef-pg-red:  var(--rlc-color-teamRedLine, #e0709a);\n}\n\n$R .rlc-postgame::before {\n  width: 12px;\n  background:\n    linear-gradient(var(--rlc-pg-tone), var(--rlc-pg-tone)) left top / 3px 100% no-repeat,\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 24px) 6px 0 / 6px 100% no-repeat,\n    repeating-linear-gradient(180deg, var(--ef-tick) 0 1px, transparent 1px 6px) 6px 0 / 3px 100% no-repeat;\n}\n$R .rlc-pg-bg::after {\n  background:\n    linear-gradient(to right, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    linear-gradient(to bottom, var(--ef-grid) 1px, transparent 1px) 0 0 / 48px 48px,\n    linear-gradient(90deg, rgba(10, 10, 26, .9) 0%, rgba(10, 10, 26, .5) 48%, rgba(10, 10, 26, .2) 80%),\n    linear-gradient(0deg, rgba(10, 10, 26, .92) 0%, transparent 52%);\n}\n\n$R .rlc-pg-scroll { display: flex; flex-direction: column; }\n$R .rlc-pg-scroll > * { flex-shrink: 0; }\n$R .rlc-pg-head { order: 0; position: relative; min-height: 46cqh; }\n$R .rlc-pg-scroll > .ef-pg-report { order: 1; margin-bottom: 26px; }\n$R .rlc-pg-detail { order: 2; }\n\n$R .rlc-pg-head::before {\n  content: \"DEBRIEF\";\n  position: absolute;\n  z-index: -1;\n  right: 340px;\n  top: -6cqh;\n  color: transparent;\n  -webkit-text-stroke: 1px rgba(239, 225, 214, .07);\n  font: 900 150px/1 var(--ef-wide);\n  font-stretch: 125%;\n  letter-spacing: -.02em;\n  pointer-events: none;\n}\n\n$R .rlc-pg-result {\n  font-family: var(--ef-wide);\n  font-stretch: 116%;\n  font-weight: 800;\n  letter-spacing: -.01em;\n  font-size: clamp(64px, 9cqw, 132px);\n  line-height: .9;\n  margin: 0 0 -4px -3px;\n  text-shadow: 0 6px 32px rgba(10, 10, 26, .7);\n}\n$R .rlc-pg-result::before {\n  content: \"OPERATION REPORT\";\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  margin: 0 0 14px 3px;\n  color: var(--rlc-pg-tone);\n  font: 700 11px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .32em;\n  text-shadow: none;\n}\n$R .rlc-postgame[data-result=win]  .rlc-pg-result::before { content: \"■  OPERATION COMPLETE\"; }\n$R .rlc-postgame[data-result=loss] .rlc-pg-result::before { content: \"■  OPERATION FAILED\"; }\n$R .rlc-pg-result::after {\n  width: min(100%, 560px);\n  height: 11px;\n  margin-top: 14px;\n  margin-left: 3px;\n  border-radius: 0;\n  background:\n    linear-gradient(var(--rlc-pg-tone), var(--rlc-pg-tone)) left top / 128px 4px no-repeat,\n    var(--ef-ruler);\n}\n\n$R .rlc-pg-portrait {\n  border-radius: 0;\n  border: 1px solid var(--rlc-pg-tone);\n  box-shadow: 0 0 0 3px rgba(10, 10, 26, .85), 0 0 0 4px var(--ef-border-strong);\n  width: 54px;\n  height: 54px;\n}\n$R .rlc-pg-who b { font-size: 24px; font-weight: 800; letter-spacing: .01em; }\n$R .rlc-pg-who span {\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .18em;\n  text-transform: uppercase;\n}\n$R .rlc-pg-who span + span::before { content: \"//\"; margin-right: 12px; color: var(--ef-fg-subtle); }\n\n$R .rlc-pg-numbers div {\n  border-right: 0;\n  border-left: 2px solid var(--ef-border-strong);\n  margin-right: 22px;\n  padding: 0 0 0 12px;\n  min-width: 104px;\n}\n$R .rlc-pg-numbers div:first-child { border-left-color: var(--rlc-pg-tone); }\n$R .rlc-pg-numbers dt {\n  color: var(--ef-fg-subtle);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n  text-transform: uppercase;\n}\n$R .rlc-pg-numbers dd { font: 800 28px/1.15 var(--ef-wide); font-stretch: 108%; letter-spacing: .01em; }\n$R .rlc-pg-numbers small {\n  align-self: flex-start;\n  margin-top: 3px;\n  padding: 1px 6px;\n  border: 1px solid var(--ef-border-strong);\n  color: var(--ef-fg-muted);\n  font: 800 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .12em;\n  text-transform: uppercase;\n}\n$R .rlc-pg-numbers small[data-place=\"1\"] { border-color: var(--ef-gold); background: var(--ef-gold); color: var(--ef-ink); }\n\n$R .rlc-pg-marks { gap: 8px; }\n$R .rlc-pg-marks li {\n  gap: 8px;\n  padding: 4px 12px 4px 4px;\n  border: 1px solid var(--ef-border);\n  background: rgba(10, 10, 26, .62);\n}\n$R .rlc-pg-marks li[data-me=true] { border-color: var(--ef-gold); box-shadow: inset 2px 0 0 var(--ef-gold); }\n$R .rlc-pg-marks small {\n  opacity: 1;\n  color: var(--ef-fg-subtle);\n  font: 700 8.5px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .16em;\n  text-transform: uppercase;\n}\n$R .rlc-pg-marks li[data-me=true] small { color: var(--ef-gold); }\n$R .rlc-pg-marks .rlc-md-mini { border-radius: 0; box-shadow: 0 0 0 1px var(--ef-pg-blue); }\n$R .rlc-pg-marks li[data-team=\"200\"] .rlc-md-mini { box-shadow: 0 0 0 1px var(--ef-pg-red); }\n\n$R .rlc-pg-progress {\n  position: relative;\n  border-radius: 0;\n  border: 1px solid var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .86), rgba(10, 10, 26, .86));\n  backdrop-filter: none;\n  gap: 16px;\n  padding: 18px 20px 16px;\n}\n$R .rlc-pg-progress::before {\n  content: \"PROGRESS\";\n  position: absolute;\n  left: -1px;\n  top: -1px;\n  padding: 3px 10px 3px 8px;\n  background: var(--ef-hatch-dark), var(--ef-signal);\n  color: var(--ef-fg);\n  font: 800 8.5px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .24em;\n}\n$R .rlc-pg-progress > li:first-child { margin-top: 10px; }\n$R .rlc-pg-progress small {\n  color: var(--ef-fg-subtle);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .2em;\n  text-transform: uppercase;\n}\n$R .rlc-pg-progress b { font-weight: 800; text-transform: capitalize; }\n$R .rlc-pg-delta { font: 800 13px var(--ef-wide); font-stretch: 108%; letter-spacing: .04em; }\n$R .rlc-pg-meter {\n  height: 5px;\n  border-radius: 0;\n  background: repeating-linear-gradient(90deg, rgba(239, 225, 214, .16) 0 1px, transparent 1px 10%), rgba(239, 225, 214, .08);\n}\n$R .rlc-pg-meter i { border-radius: 0; }\n$R .rlc-pg-progress em { font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; text-transform: uppercase; }\n$R .rlc-pg-honors .rlc-md-mini { border-radius: 0; }\n\n$R .rlc-pg-detail {\n  position: relative;\n  border-radius: 0;\n  border: 1px solid var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .88), rgba(10, 10, 26, .88));\n  backdrop-filter: none;\n}\n$R .rlc-pg-detail::before {\n  content: \"\";\n  position: absolute;\n  left: -1px;\n  top: -1px;\n  width: 64px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .rlc-pg-board .rlc-md-board tr[data-me=true] td:first-child { box-shadow: inset 3px 0 0 var(--rlc-pg-tone); }\n";
	})))();
}

var _81_postgame_report_default;
function init__81_postgame_report() {
	return (init__81_postgame_report = __esmMin((() => {
		_81_postgame_report_default = "$R .ef-pg-report { position: relative; display: flex; flex-direction: column; gap: 12px; }\n$R .ef-pg-report[data-state=loading], $R .ef-pg-report[data-state=empty] { padding: 14px 0; }\n$R .ef-pgr-empty {\n  margin: 0;\n  color: var(--ef-fg-subtle);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .24em;\n}\n\n$R .ef-pgr-head {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 10px 16px;\n  padding-bottom: 12px;\n  background: var(--ef-ruler);\n}\n$R .ef-pgr-head h3 {\n  margin: 0;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  color: var(--ef-fg);\n  font: 800 15px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .24em;\n}\n$R .ef-pgr-head h3::before { content: \"\"; width: 10px; height: 10px; background: var(--ef-signal); }\n$R .ef-pgr-head h3 small { color: var(--ef-fg-subtle); font-size: 9px; letter-spacing: .22em; }\n$R .ef-pgr-tags { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }\n$R .ef-pgr-tags li {\n  padding: 3px 8px;\n  border: 1px solid var(--ef-border-strong);\n  background: rgba(10, 10, 26, .6);\n  color: var(--ef-fg-muted);\n  font: 800 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .14em;\n}\n$R .ef-pgr-tags li[data-tone=gold] { border-color: var(--ef-gold); color: var(--ef-gold); }\n$R .ef-pgr-tags li[data-tone=accent] { border-color: var(--ef-accent); color: var(--ef-fg); background: var(--ef-hatch-signal), rgba(184, 41, 106, .3); }\n$R .ef-pgr-src {\n  margin: 0 0 0 auto;\n  color: var(--ef-fg-subtle);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .18em;\n}\n$R .ef-pg-report[data-source=eog] .ef-pgr-src { color: var(--ef-gold); }\n\n$R .ef-pgr-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 12px; }\n$R .ef-pgr-panel { grid-column: span 4; }\n$R .ef-pgr-panel[data-kind=spread] { grid-column: span 7; }\n$R .ef-pgr-panel[data-kind=share] { grid-column: span 5; }\n$R .ef-pgr-panel[data-kind=spread]:last-child { grid-column: 1 / -1; }\n\n$R .ef-pgr-panel {\n  position: relative;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 14px 16px;\n  border: 1px solid var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(rgba(10, 10, 26, .86), rgba(10, 10, 26, .86));\n}\n$R .ef-pgr-panel::before {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  left: -1px;\n  width: 64px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .ef-pgr-panel h4 {\n  margin: 0;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n}\n$R .ef-pgr-panel h4::before { content: \"\"; flex: none; width: 8px; height: 8px; background: var(--ef-signal); }\n$R .ef-pgr-panel h4 small { margin-left: auto; color: var(--ef-fg-subtle); font-size: 8.5px; letter-spacing: .16em; text-align: right; }\n\n$R .ef-pgr-big { display: flex; align-items: flex-end; gap: 12px; }\n$R .ef-pgr-big > b { color: var(--ef-fg); font: 800 40px/1 var(--ef-wide); font-stretch: 112%; letter-spacing: -.01em; }\n$R .ef-pgr-big > b i { font-style: normal; font-size: 22px; color: var(--ef-fg-muted); margin-left: 2px; }\n$R .ef-pgr-big > span { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding-bottom: 2px; }\n$R .ef-pgr-big > span > small { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; }\n$R .ef-pgr-rank {\n  display: inline-flex;\n  align-items: baseline;\n  gap: 1px;\n  padding: 1px 6px;\n  border: 1px solid var(--ef-border-strong);\n  color: var(--ef-fg-muted);\n  font: 800 11px var(--ef-wide);\n  font-stretch: 108%;\n  font-style: normal;\n  letter-spacing: .04em;\n  white-space: nowrap;\n}\n$R .ef-pgr-rank small { font-size: 8.5px; color: inherit; opacity: .7; letter-spacing: 0; }\n$R .ef-pgr-rank[data-rank=\"1\"] { background: var(--ef-gold); border-color: var(--ef-gold); color: var(--ef-ink); }\n$R .ef-pgr-rank[data-rank=\"2\"], $R .ef-pgr-rank[data-rank=\"3\"] { border-color: var(--ef-gold); color: var(--ef-gold); }\n$R .ef-pgr-gap {\n  margin-left: auto;\n  display: flex;\n  align-items: baseline;\n  gap: 3px;\n  font: 800 22px/1 var(--ef-wide);\n  font-stretch: 108%;\n  font-style: normal;\n}\n$R .ef-pgr-gap small { font-size: 9px; letter-spacing: .16em; color: var(--ef-fg-subtle); }\n$R .ef-pgr-gap[data-sign=up] { color: var(--ef-gold); }\n$R .ef-pgr-gap[data-sign=down] { color: #e2556b; }\n$R .ef-pgr-gap[data-sign=even] { color: var(--ef-fg-muted); }\n\n$R .ef-pgr-say { margin: 0; color: var(--ef-fg-muted); font-size: 12.5px; line-height: 1.35; }\n$R .ef-pgr-say b { color: var(--ef-fg); font-weight: 800; }\n$R .ef-pgr-note { margin: -4px 0 0; color: var(--ef-fg-subtle); font-size: 10.5px; }\n\n$R .ef-pgr-bars { display: flex; flex-direction: column; gap: 8px; }\n$R .ef-pgr-bar { display: grid; grid-template-columns: 64px minmax(0, 1fr) 52px; align-items: center; column-gap: 10px; row-gap: 3px; }\n$R .ef-pgr-bar > span, $R .ef-pgr-spread li > span, $R .ef-pgr-shares li > span {\n  color: var(--ef-fg-subtle);\n  font: 700 9px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .14em;\n  white-space: nowrap;\n}\n$R .ef-pgr-bar > b { text-align: right; color: var(--ef-fg); font: 800 13px var(--ef-wide); font-stretch: 106%; }\n$R .ef-pgr-bars[data-kind=share] .ef-pgr-bar { grid-template-columns: 78px minmax(0, 1fr) 52px; }\n$R .ef-pgr-bars[data-kind=share] .ef-pgr-track { height: 10px; }\n$R .ef-pgr-track {\n  position: relative;\n  height: 12px;\n  display: flex;\n  overflow: hidden;\n  background:\n    repeating-linear-gradient(90deg, rgba(239, 225, 214, .12) 0 1px, transparent 1px 10%),\n    rgba(239, 225, 214, .05);\n}\n$R .ef-pgr-track > i { flex: none; height: 100%; transform-origin: left; animation: ef-pgr-grow .9s cubic-bezier(.2, .8, .2, 1) .25s both; }\n$R .ef-pgr-track > i + i { box-shadow: inset 1px 0 0 rgba(10, 10, 26, .9); }\n$R .ef-pgr-panel [data-t=phys]  { --ef-t: var(--ef-gold); }\n$R .ef-pgr-panel [data-t=magic] { --ef-t: var(--ef-peri); }\n$R .ef-pgr-panel [data-t=true]  { --ef-t: var(--ef-fg); }\n$R .ef-pgr-panel [data-t=all], $R .ef-pgr-panel [data-t=share] { --ef-t: var(--ef-accent); }\n$R .ef-pgr-track > i[data-t] { background: var(--ef-t); }\n$R .ef-pgr-track > i[data-t=mitig] { background: var(--ef-hatch-light), rgba(239, 225, 214, .08); box-shadow: inset 0 0 0 1px rgba(239, 225, 214, .3); }\n$R .ef-pgr-track[style*=\"--even\"]::after {\n  content: \"\";\n  position: absolute;\n  top: -2px;\n  bottom: -2px;\n  left: var(--even);\n  width: 2px;\n  background: var(--ef-fg);\n  box-shadow: 0 0 0 1px rgba(10, 10, 26, .9);\n}\n$R .ef-pgr-mix { grid-column: 2; display: flex; gap: 10px; font: 700 9px var(--ef-wide); font-stretch: 108%; letter-spacing: .06em; color: var(--ef-fg-muted); }\n$R .ef-pgr-mix span { display: inline-flex; align-items: center; gap: 4px; }\n$R .ef-pgr-mix span::before { content: \"\"; width: 6px; height: 6px; background: var(--ef-t); }\n\n$R .ef-pgr-legend { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 14px; }\n$R .ef-pgr-legend li {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--ef-fg-subtle);\n  font: 700 8.5px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .14em;\n}\n$R .ef-pgr-legend li b { color: var(--ef-fg-muted); }\n$R .ef-pgr-legend li::before { content: \"\"; width: 8px; height: 8px; background: var(--ef-t, var(--ef-fg-muted)); }\n$R .ef-pgr-legend li[data-t=mitig]::before { background: var(--ef-hatch-light), rgba(239, 225, 214, .08); box-shadow: inset 0 0 0 1px rgba(239, 225, 214, .4); }\n\n$R .ef-pgr-mini { margin: auto 0 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }\n$R .ef-pgr-mini div { padding-left: 8px; border-left: 2px solid var(--ef-border-strong); min-width: 0; }\n$R .ef-pgr-mini dt { color: var(--ef-fg-subtle); font: 700 8.5px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-pgr-mini dd { margin: 2px 0 0; color: var(--ef-fg); font: 800 15px var(--ef-wide); font-stretch: 106%; }\n\n$R .ef-pgr-vs { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 10px; }\n$R .ef-pgr-vs figure { margin: 0; min-width: 0; display: flex; align-items: center; gap: 8px; }\n$R .ef-pgr-vs figure[data-side=opp] { flex-direction: row-reverse; text-align: right; }\n$R .ef-pgr-vs img { flex: none; width: 34px; height: 34px; object-fit: cover; border: 1px solid var(--ef-gold); }\n$R .ef-pgr-vs figure[data-side=opp] img { border-color: var(--ef-opp, var(--ef-pg-red)); }\n$R .ef-pgr-vs figcaption { display: flex; flex-direction: column; min-width: 0; }\n$R .ef-pgr-vs figcaption b { font-size: 13px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-pgr-vs figcaption small { color: var(--ef-fg-subtle); font-size: 10.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-pgr-vs em { color: var(--ef-accent-text); font: 800 11px var(--ef-wide); font-stretch: 118%; font-style: normal; letter-spacing: .2em; }\n\n$R .ef-pgr-duel { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }\n$R .ef-pgr-duel li { display: grid; grid-template-columns: 52px minmax(0, 1fr) 52px; align-items: center; column-gap: 10px; row-gap: 4px; }\n$R .ef-pgr-duel li > b { grid-row: 1 / 3; color: var(--ef-fg-muted); font: 800 12.5px var(--ef-wide); font-stretch: 106%; }\n$R .ef-pgr-duel li > b:last-of-type { grid-column: 3; text-align: right; }\n$R .ef-pgr-duel li[data-lead=me] > b:first-of-type { color: var(--ef-gold); }\n$R .ef-pgr-duel li[data-lead=opp] > b:last-of-type { color: var(--ef-fg); }\n$R .ef-pgr-duel li > small {\n  grid-column: 2;\n  grid-row: 1;\n  text-align: center;\n  color: var(--ef-fg-subtle);\n  font: 700 8.5px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .16em;\n}\n$R .ef-pgr-tug {\n  grid-column: 2;\n  grid-row: 2;\n  position: relative;\n  height: 6px;\n  background: var(--ef-opp, var(--ef-pg-red));\n  opacity: .9;\n}\n$R .ef-pgr-tug i {\n  position: absolute;\n  inset: 0 auto 0 0;\n  width: var(--a);\n  background: var(--ef-gold);\n  box-shadow: 2px 0 0 rgba(10, 10, 26, .95);\n  transform-origin: left;\n  animation: ef-pgr-grow .9s cubic-bezier(.2, .8, .2, 1) .3s both;\n}\n$R .ef-pgr-tug::after { content: \"\"; position: absolute; left: 50%; top: -2px; bottom: -2px; width: 1px; background: var(--ef-fg); }\n$R .ef-pgr-at { margin: auto 0 0; display: flex; align-items: center; flex-wrap: wrap; gap: 6px; padding-top: 8px; border-top: 1px solid var(--ef-border); }\n$R .ef-pgr-at > b { margin-right: 4px; color: var(--ef-fg-muted); font: 800 10px var(--ef-wide); font-stretch: 112%; letter-spacing: .12em; }\n$R .ef-pgr-at span {\n  display: inline-flex;\n  align-items: baseline;\n  gap: 5px;\n  padding: 2px 7px;\n  border: 1px solid var(--ef-border-strong);\n  font: 800 11px var(--ef-wide);\n  font-stretch: 106%;\n}\n$R .ef-pgr-at span small { color: var(--ef-fg-subtle); font-size: 8.5px; letter-spacing: .14em; }\n$R .ef-pgr-at span[data-sign=up] { border-color: var(--ef-gold); color: var(--ef-gold); }\n$R .ef-pgr-at span[data-sign=down] { border-color: #e2556b; color: #f08a9a; }\n\n$R .ef-pgr-list { margin: 0; display: flex; flex-direction: column; }\n$R .ef-pgr-list div { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 7px 0; border-bottom: 1px solid var(--ef-border); }\n$R .ef-pgr-list div:last-child { border-bottom: 0; }\n$R .ef-pgr-list dt { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; }\n$R .ef-pgr-list dd { margin: 0; display: flex; align-items: center; gap: 8px; color: var(--ef-fg); font: 800 14px var(--ef-wide); font-stretch: 106%; }\n\n$R .ef-pgr-spread { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }\n$R .ef-pgr-spread li { display: grid; grid-template-columns: 84px minmax(0, 1fr) 52px 46px; align-items: center; column-gap: 12px; height: 22px; }\n$R .ef-pgr-spread li[data-low] > span, $R .ef-pgr-spread li[data-champs] > span { display: flex; flex-direction: column; gap: 1px; line-height: 1; }\n$R .ef-pgr-spread li[data-low][data-champs] { height: 28px; }\n$R .ef-pgr-spread li > span small { color: var(--ef-gold); font: 700 6.5px var(--ef-wide); letter-spacing: .12em; opacity: .85; }\n$R .ef-pgr-spread li > b { text-align: right; color: var(--ef-fg); font: 800 12.5px var(--ef-wide); font-stretch: 106%; }\n$R .ef-pgr-spread .ef-pgr-rank { justify-self: start; font-size: 10px; }\n$R .ef-pgr-strip {\n  position: relative;\n  height: 100%;\n  background:\n    linear-gradient(rgba(239, 225, 214, .16), rgba(239, 225, 214, .16)) 0 50% / 100% 1px no-repeat,\n    repeating-linear-gradient(90deg, rgba(239, 225, 214, .14) 0 1px, transparent 1px 25%) 0 50% / calc(100% + 1px) 7px no-repeat;\n}\n$R .ef-pgr-strip i {\n  position: absolute;\n  top: 50%;\n  width: 7px;\n  height: 7px;\n  transform: translate(-50%, -50%);\n  background: var(--ef-pg-blue);\n  opacity: .85;\n  animation: ef-pgr-dot .6s cubic-bezier(.2, .8, .2, 1) .3s both;\n}\n$R .ef-pgr-strip i[data-team=\"200\"] { background: var(--ef-pg-red); }\n$R .ef-pgr-strip i[data-opp] {\n  z-index: 1;\n  width: 9px;\n  height: 9px;\n  opacity: 1;\n  outline: 1px solid var(--ef-fg);\n  outline-offset: 2px;\n}\n$R .ef-pgr-strip i[data-me] {\n  z-index: 2;\n  width: 11px;\n  height: 11px;\n  opacity: 1;\n  background: var(--ef-gold);\n  transform: translate(-50%, -50%) rotate(45deg);\n  box-shadow: 0 0 0 2px rgba(10, 10, 26, .95);\n  animation-name: ef-pgr-dot-me;\n}\n$R .ef-pgr-legend[data-kind=dots] li::before { width: 7px; height: 7px; }\n$R .ef-pgr-legend li[data-dot=me]::before { width: 8px; height: 8px; background: var(--ef-gold); transform: rotate(45deg); }\n$R .ef-pgr-legend li[data-dot=opp]::before { background: transparent; outline: 1px solid var(--ef-fg); outline-offset: 1px; }\n$R .ef-pgr-legend li[data-dot=\"100\"]::before { background: var(--ef-pg-blue); }\n$R .ef-pgr-legend li[data-dot=\"200\"]::before { background: var(--ef-pg-red); }\n\n$R .ef-pgr-seg { display: inline-flex; margin-left: 10px; }\n$R .ef-pgr-seg button {\n  padding: 3px 9px;\n  border: 1px solid var(--ef-border-strong);\n  background: transparent;\n  color: var(--ef-fg-subtle);\n  font: 800 8.5px var(--ef-wide);\n  font-stretch: 112%;\n  letter-spacing: .16em;\n  text-transform: uppercase;\n  cursor: pointer;\n}\n$R .ef-pgr-seg button + button { border-left: 0; }\n$R .ef-pgr-seg button:hover { color: var(--ef-fg); }\n$R .ef-pgr-seg button[aria-pressed=true] { background: var(--ef-hatch-dark), var(--ef-signal); border-color: var(--ef-signal); color: var(--ef-fg); }\n\n$R .ef-pgr-shares { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }\n$R .ef-pgr-panel[data-kind=share] .ef-pgr-note { margin: auto 0 0; }\n$R .ef-pgr-shares[hidden] { display: none; }\n$R .ef-pgr-shares li { display: grid; grid-template-columns: 74px minmax(0, 1fr); align-items: center; column-gap: 12px; }\n$R .ef-pgr-stack { display: flex; gap: 2px; height: 24px; }\n$R .ef-pgr-stack i {\n  flex: 0 1 0;\n  min-width: 3px;\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  padding: 0 4px 0 3px;\n  overflow: hidden;\n  background: rgba(111, 156, 196, .5);\n  transform-origin: left;\n  animation: ef-pgr-grow .9s cubic-bezier(.2, .8, .2, 1) .3s both;\n}\n$R .ef-pgr-stack i[data-n=\"1\"] { background: rgba(111, 156, 196, .3); }\n$R .ef-pgr-shares[data-side=\"200\"] .ef-pgr-stack i { background: rgba(224, 112, 154, .5); }\n$R .ef-pgr-shares[data-side=\"200\"] .ef-pgr-stack i[data-n=\"1\"] { background: rgba(224, 112, 154, .3); }\n$R .ef-pgr-stack i[data-me] { background: var(--ef-gold) !important; }\n$R .ef-pgr-stack img { flex: none; width: 18px; height: 18px; object-fit: cover; box-shadow: 0 0 0 1px rgba(10, 10, 26, .7); }\n$R .ef-pgr-stack b { color: var(--ef-fg); font: 800 10px var(--ef-wide); font-stretch: 106%; white-space: nowrap; }\n$R .ef-pgr-stack i[data-me] b { color: var(--ef-ink); }\n\n$R .ef-pgr-head { animation: ef-pgr-in .5s cubic-bezier(.2, .8, .2, 1) both; }\n$R .ef-pgr-panel { animation: ef-pgr-in .6s cubic-bezier(.2, .8, .2, 1) both; }\n$R .ef-pgr-panel:nth-child(2) { animation-delay: .06s; }\n$R .ef-pgr-panel:nth-child(3) { animation-delay: .12s; }\n$R .ef-pgr-panel:nth-child(4) { animation-delay: .18s; }\n$R .ef-pgr-panel:nth-child(5) { animation-delay: .24s; }\n@keyframes ef-pgr-in { from { opacity: 0; transform: translateY(18px); } }\n@keyframes ef-pgr-grow { from { transform: scaleX(0); } }\n@keyframes ef-pgr-dot { from { opacity: 0; transform: translate(-50%, -50%) scale(0); } }\n@keyframes ef-pgr-dot-me { from { opacity: 0; transform: translate(-50%, -50%) rotate(45deg) scale(0); } }\n$R[data-motion=off] .ef-pgr-head, $R[data-motion=off] .ef-pgr-panel, $R[data-motion=off] .ef-pgr-track > i,\n$R[data-motion=off] .ef-pgr-tug i, $R[data-motion=off] .ef-pgr-strip i, $R[data-motion=off] .ef-pgr-stack i { animation: none; }\n";
	})))();
}

var _82_postgame_macro_default;
function init__82_postgame_macro() {
	return (init__82_postgame_macro = __esmMin((() => {
		_82_postgame_macro_default = "\n$R .ef-pgr-grid[data-macro] .ef-pgr-panel[data-kind=objectives] { grid-column: span 5; }\n$R .ef-pgr-grid[data-macro] .ef-pgr-panel[data-kind=fights] { grid-column: span 7; }\n$R .ef-pgr-grid[data-macro] .ef-pgr-panel[data-kind=map] { grid-column: span 5; }\n$R .ef-pgr-grid[data-macro]:not([data-role=support]) .ef-pgr-panel[data-kind=share] { grid-column: span 7; }\n$R .ef-pgr-grid[data-role=support][data-macro] .ef-pgr-panel[data-kind=objectives] { grid-column: span 4; }\n\n$R .ef-pgr-objs { display: flex; flex-direction: column; gap: 5px; margin: 0; padding: 0; list-style: none; }\n$R .ef-pgr-objs li { display: grid; grid-template-columns: 84px 64px minmax(0, 1fr); align-items: baseline; gap: 10px; padding-bottom: 4px; border-bottom: 1px solid var(--ef-border); }\n$R .ef-pgr-objs span { color: var(--ef-fg-subtle); font: 700 8.5px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; }\n$R .ef-pgr-objs b { font: 800 14px var(--ef-wide); font-stretch: 106%; font-variant-numeric: tabular-nums; }\n$R .ef-pgr-objs b[data-lead=me] { color: var(--ef-ally); }\n$R .ef-pgr-objs b[data-lead=opp] { color: var(--ef-foe); }\n$R .ef-pgr-objs small { justify-self: end; color: var(--ef-gold); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .12em; }\n$R .ef-pgr-when { position: relative; height: 18px; margin: 4px 4px 0; border-bottom: 1px solid var(--ef-border-strong); background: repeating-linear-gradient(90deg, transparent 0 calc(10% - 1px), rgba(239, 225, 214, .08) calc(10% - 1px) 10%); }\n$R .ef-pgr-when i { position: absolute; bottom: 3px; width: 7px; height: 7px; transform: translateX(-50%); background: var(--ef-pg-blue); opacity: .85; }\n$R .ef-pgr-when i[data-team=\"200\"] { background: var(--ef-pg-red); }\n$R .ef-pgr-when i[data-kind=BARON], $R .ef-pgr-when i[data-kind=ELDER], $R .ef-pgr-when i[data-kind=ATAKHAN] { bottom: 2px; width: 9px; height: 9px; }\n$R .ef-pgr-when i[data-kind=TOWER], $R .ef-pgr-when i[data-kind=INHIBITOR] { bottom: 10px; width: 5px; height: 5px; }\n$R .ef-pgr-when i[data-me] { background: var(--ef-gold); opacity: 1; box-shadow: 0 0 0 2px rgba(10, 10, 26, .95); }\n\n$R .ef-pgr-big > span > small + small { color: var(--ef-fg-muted); }\n$R .ef-pgr-fights { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }\n$R .ef-pgr-fights li {\n  display: grid;\n  grid-template-columns: 40px 36px 44px 78px minmax(0, 1fr);\n  align-items: center;\n  gap: 10px;\n  padding: 5px 0 5px 8px;\n  border-top: 1px solid var(--ef-border);\n  box-shadow: inset 2px 0 0 transparent;\n  opacity: .55;\n}\n$R .ef-pgr-fights li[data-in] { opacity: 1; }\n$R .ef-pgr-fights li[data-result=won] { box-shadow: inset 2px 0 0 var(--ef-ally); }\n$R .ef-pgr-fights li[data-result=lost] { box-shadow: inset 2px 0 0 var(--ef-foe); }\n$R .ef-pgr-fights time { color: var(--ef-fg-subtle); font-size: 11px; font-variant-numeric: tabular-nums; }\n$R .ef-pgr-fights b { font: 800 13px var(--ef-wide); font-stretch: 106%; font-variant-numeric: tabular-nums; }\n$R .ef-pgr-fight-res { font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .12em; color: var(--ef-fg-muted); }\n$R li[data-result=won] .ef-pgr-fight-res { color: var(--ef-ally); }\n$R li[data-result=lost] .ef-pgr-fight-res { color: var(--ef-foe); }\n$R .ef-pgr-fight-me { color: var(--ef-fg); font: 700 9.5px var(--ef-wide); font-stretch: 108%; letter-spacing: .08em; white-space: nowrap; }\n$R li:not([data-in]) .ef-pgr-fight-me { color: var(--ef-fg-subtle); }\n$R .ef-pgr-fight-obj { overflow: hidden; color: var(--ef-fg-subtle); font: 700 9.5px var(--ef-wide); font-stretch: 108%; letter-spacing: .08em; text-overflow: ellipsis; white-space: nowrap; }\n$R .ef-pgr-fight-obj[data-side=ally] { color: var(--ef-gold); }\n$R .ef-pgr-fight-obj[data-side=enemy] { color: var(--ef-foe); }\n\n$R .ef-pgr-mapbox { display: grid; grid-template-columns: 150px minmax(0, 1fr); align-items: start; gap: 14px; }\n$R .ef-pgr-map { width: 150px; height: 150px; }\n$R .ef-pgr-ground { fill: rgba(19, 33, 59, .55); stroke: var(--ef-border-strong); stroke-width: 1; }\n$R .ef-pgr-river { fill: none; stroke: rgba(111, 156, 196, .22); stroke-width: 18; stroke-linecap: round; }\n$R .ef-pgr-lane { fill: none; stroke: rgba(239, 225, 214, .16); stroke-width: 7; stroke-linecap: square; stroke-linejoin: miter; }\n$R .ef-pgr-base { fill: rgba(111, 156, 196, .18); }\n$R .ef-pgr-base[data-team=\"200\"] { fill: rgba(224, 112, 154, .18); }\n$R .ef-pgr-step { fill: var(--ef-fg-muted); opacity: .6; }\n$R .ef-pgr-step[data-early] { fill: var(--ef-gold); opacity: .85; }\n$R .ef-pgr-kill { fill: var(--ef-pg-blue); stroke: var(--ef-ink); stroke-width: .8; }\n$R .ef-pgr-death { stroke: #ff5d6c; stroke-width: 1.8; stroke-linecap: round; }\n$R .ef-pgr-mapbox .ef-pgr-list { margin: 0; }\n$R .ef-pgr-mapbox .ef-pgr-list div { display: grid; grid-template-columns: minmax(0, 1fr) auto; row-gap: 3px; padding: 6px 0; }\n$R .ef-pgr-mapbox .ef-pgr-list dt { line-height: 1.3; }\n$R .ef-pgr-mapbox .ef-pgr-list dd { justify-content: flex-end; }\n$R .ef-pgr-mapbox .ef-pgr-list dd.ef-pgr-sub { grid-column: 1 / -1; justify-content: flex-start; color: var(--ef-fg-subtle); font: 700 8.5px var(--ef-wide); font-stretch: 108%; letter-spacing: .1em; }\n$R .ef-pgr-legend[data-kind=map] li[data-m=early]::before { border-radius: 50%; background: var(--ef-gold); }\n$R .ef-pgr-legend[data-kind=map] li[data-m=late]::before { border-radius: 50%; background: var(--ef-fg-muted); }\n$R .ef-pgr-legend[data-kind=map] li[data-m=kill]::before { background: var(--ef-pg-blue); transform: rotate(45deg) scale(.8); }\n$R .ef-pgr-legend[data-kind=map] li[data-m=death]::before { background: linear-gradient(45deg, transparent 42%, #ff5d6c 42% 58%, transparent 58%), linear-gradient(-45deg, transparent 42%, #ff5d6c 42% 58%, transparent 58%); }\n";
	})))();
}

var _83_runes_default;
function init__83_runes() {
	return (init__83_runes = __esmMin((() => {
		_83_runes_default = "$R .ef-ry-yield { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }\n$R .ef-ry-yield li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; column-gap: 10px; row-gap: 3px; }\n$R .ef-ry-yield span { color: var(--ef-fg-subtle); font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; white-space: nowrap; }\n$R .ef-ry-yield b { color: var(--ef-fg); font: 800 13px var(--ef-wide); font-stretch: 106%; white-space: nowrap; font-variant-numeric: tabular-nums; }\n$R .ef-ry-yield small { grid-column: 1 / -1; color: var(--ef-fg-muted); font: 700 8.5px var(--ef-wide); font-stretch: 108%; letter-spacing: .1em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n$R .ef-ry-yield i { grid-column: 1 / -1; height: 3px; background: linear-gradient(90deg, var(--ef-ry, var(--ef-gold)) var(--w), var(--ef-border-strong) 0); }\n$R .ef-ry-yield [data-kind=damage], $R .ef-ry-cards [data-kind=damage] { --ef-ry: var(--ef-gold); }\n$R .ef-ry-yield [data-kind=structure], $R .ef-ry-cards [data-kind=structure] { --ef-ry: var(--ef-gold); }\n$R .ef-ry-yield [data-kind=heal], $R .ef-ry-cards [data-kind=heal] { --ef-ry: var(--rlc-color-win, #5fc79a); }\n$R .ef-ry-yield [data-kind=allyHeal], $R .ef-ry-cards [data-kind=allyHeal] { --ef-ry: var(--rlc-color-win, #5fc79a); }\n$R .ef-ry-yield [data-kind=shield], $R .ef-ry-cards [data-kind=shield] { --ef-ry: var(--ef-peri); }\n$R .ef-ry-yield [data-kind=mana], $R .ef-ry-cards [data-kind=mana] { --ef-ry: var(--ef-peri); }\n$R .ef-ry-yield [data-kind=mitigation], $R .ef-ry-cards [data-kind=mitigation] { --ef-ry: var(--ef-fg); }\n$R .ef-ry-yield [data-kind=gold], $R .ef-ry-cards [data-kind=gold] { --ef-ry: var(--ef-gold); }\n\n$R .ef-ry-cards { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; }\n$R .ef-ry-cards li { min-width: 0; display: flex; flex-direction: column; gap: 5px; padding: 8px; border: 1px solid var(--ef-border); background: rgba(239, 225, 214, .03); }\n$R .ef-ry-cards li[data-slot=\"0\"] { border-color: var(--ef-gold); }\n$R .ef-ry-cards img, $R .ef-ry-cards li > i { width: 28px; height: 28px; }\n$R .ef-ry-cards li[data-slot=\"0\"] img { width: 36px; height: 36px; margin: -4px 0; }\n$R .ef-ry-cards b { color: var(--ef-fg); font: 800 9px var(--ef-wide); font-stretch: 100%; letter-spacing: .04em; line-height: 1.25; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow-wrap: break-word; }\n$R .ef-ry-cards small { color: var(--ef-fg-subtle); font: 700 8px var(--ef-wide); font-stretch: 108%; letter-spacing: .1em; line-height: 1.3; }\n$R .ef-ry-cards small em { display: block; color: var(--ef-ry, var(--ef-fg)); font: 800 13px var(--ef-wide); font-stretch: 106%; font-style: normal; letter-spacing: 0; }\n\n$R .ef-pgr-panel[data-kind=runes] { grid-column: 1 / -1; }\n$R .ef-ry-report { display: grid; grid-template-columns: minmax(240px, 1fr) minmax(0, 2.4fr); gap: 18px; align-items: start; }\n";
	})))();
}

var _84_rune_editor_default;
function init__84_rune_editor() {
	return (init__84_rune_editor = __esmMin((() => {
		_84_rune_editor_default = "\r\n$R .rlc-re { border-radius: 0; border: 1px solid var(--ef-border-strong); }\r\n$R .rlc-re::after {\r\n  content: \"\";\r\n  position: absolute;\r\n  inset: 3px;\r\n  z-index: 2;\r\n  pointer-events: none;\r\n  background: var(--ef-crop-mark);\r\n  opacity: .7;\r\n}\r\n$R .rlc-re-name, $R .rlc-re-list, $R .rlc-re-list-item, $R .rlc-re-gcard, $R .rlc-re-tip { border-radius: 0; }\r\n$R .rlc-re-name { border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .55); }\r\n$R .rlc-re-list { border-color: var(--ef-border-strong); background: var(--ef-panel); }\r\n$R .rlc-re-list-item[aria-checked=true] { box-shadow: inset 2px 0 var(--ef-signal); }\r\n$R .rlc-re-icon, $R .rlc-re-close { border-color: var(--ef-border-strong); }\r\n\r\n$R .rlc-re-tabs button {\r\n  font: 700 9.5px var(--ef-wide);\r\n  font-stretch: 118%;\r\n  letter-spacing: .2em;\r\n}\r\n$R .rlc-re-tabs button[aria-selected=true] { border-bottom-color: var(--ef-signal); color: var(--ef-fg); }\r\n\r\n$R .rlc-re-views { border-radius: 0; border-color: var(--ef-border-strong); }\r\n$R .rlc-re-views button {\r\n  padding: 6px 12px;\r\n  font: 700 9.5px var(--ef-wide);\r\n  font-stretch: 118%;\r\n  letter-spacing: .16em;\r\n  text-transform: uppercase;\r\n}\r\n$R .rlc-re-views button[aria-pressed=true] { background: var(--ef-fg); color: var(--ef-ink); }\r\n\r\n$R .rlc-re-label {\r\n  font: 700 8.5px var(--ef-wide);\r\n  font-stretch: 118%;\r\n  letter-spacing: .22em;\r\n}\r\n$R .rlc-re-line-text b {\r\n  font: 800 10px var(--ef-wide);\r\n  font-stretch: 112%;\r\n  letter-spacing: .1em;\r\n}\r\n$R .rlc-re-line-text span { color: var(--ef-fg-muted); }\r\n$R .rlc-re[data-mode=overlay] .rlc-re-line-text b { font-size: calc(10 * var(--re-px)); }\r\n$R .rlc-re-line[data-kind=shard] .rlc-re-line-text span { color: var(--ef-fg); }\r\n\r\n$R .rlc-re-tip { border-color: var(--ef-border-strong); background: var(--ef-panel); box-shadow: 0 10px 28px rgba(10, 10, 26, .7); }\r\n$R .rlc-re-tip b {\r\n  font: 800 10.5px var(--ef-wide);\r\n  font-stretch: 112%;\r\n  letter-spacing: .12em;\r\n}\r\n$R .rlc-re-tip span { color: var(--ef-fg-muted); }\r\n\r\n$R .rlc-re-gcard { border-color: var(--ef-border); background: rgba(10, 10, 26, .58); }\r\n$R .rlc-re-gcard:hover, $R .rlc-re-gcard:focus-visible { border-color: var(--c); background: rgba(239, 225, 214, .05); }\r\n$R .rlc-re-gcard b { font-weight: 800; letter-spacing: .01em; }\r\n\r\n$R .rlc-re-foot { padding-top: 8px; border-top: 1px solid var(--ef-border); }\r\n$R .rlc-re-quick { border-right-color: var(--ef-border); }\r\n$R .rlc-re-hint { color: var(--ef-fg-subtle); }\r\n$R .rlc-re-credit { color: var(--ef-fg-subtle); font: 600 9px var(--ef-wide); letter-spacing: .12em; }\r\n\r\n$R .rlc-re-flabel {\r\n  color: var(--ef-fg-subtle);\r\n  font: 700 8.5px var(--ef-wide);\r\n  font-stretch: 118%;\r\n  letter-spacing: .22em;\r\n}\r\n$R .rlc-re-lane { color: var(--ef-fg); }\r\n$R .rlc-re-lane .rlc-role { color: var(--ef-gold); }\r\n$R .rlc-re-lane small { color: var(--ef-fg-subtle); }\r\n$R .rlc-re-vs-all {\r\n  border-radius: 0;\r\n  border-color: var(--ef-border-strong);\r\n  font: 700 9px var(--ef-wide);\r\n  font-stretch: 118%;\r\n  letter-spacing: .16em;\r\n  text-transform: uppercase;\r\n}\r\n$R .rlc-re-vs-all[aria-pressed=true] { background: var(--ef-fg); color: var(--ef-ink); }\r\n$R .rlc-re-vs-champ[aria-pressed=true] { outline-color: var(--ef-signal); }\r\n$R .rlc-re-gcard-stats em { color: var(--rlc-color-win, #5fc79a); }\r\n$R .rlc-re-recicon { color: var(--ef-accent); }\r\n\r\n$R .rlc-cs-rune-btn {\r\n  border-radius: 0;\r\n  border-color: var(--ef-border-strong);\r\n  background: rgba(10, 10, 26, .6);\r\n  font: 700 9px var(--ef-wide);\r\n  font-stretch: 118%;\r\n  letter-spacing: .18em;\r\n}\r\n$R .rlc-cs-rune-btn:hover, $R .rlc-cs-rune-btn:focus-visible { border-color: var(--ef-signal); background: rgba(184, 41, 106, .14); }\r\n";
	})))();
}

var _85_match_detail_default;
function init__85_match_detail() {
	return (init__85_match_detail = __esmMin((() => {
		_85_match_detail_default = "$R {\n  --rlc-color-dmgPhysical: #d8b26a;\n  --rlc-color-dmgMagic: #8f8de0;\n  --rlc-color-dmgTrue: #efe1d6;\n}\n$R .rlc-md-board thead th, $R .rlc-md-board th {\n  font-family: var(--ef-wide);\n  font-stretch: 112%;\n  font-size: 9.5px;\n  font-weight: 700;\n  letter-spacing: .16em;\n  text-transform: uppercase;\n}\n$R .rlc-md-side { font-size: 11px; letter-spacing: .2em; }\n$R .rlc-md-side::before { border-radius: 0; width: 8px; height: 8px; }\n$R .rlc-md-dmg .rlc-md-fill, $R .rlc-md-track .rlc-md-fill { border-radius: 0; }\n$R .rlc-md-mini { border-radius: 0; }\n$R .rlc-md-chart {\n  position: relative;\n  border-radius: 0;\n  border: 1px solid var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(rgba(19, 33, 59, .42), rgba(19, 33, 59, .42));\n}\n$R .rlc-md-chart figcaption b {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  color: var(--ef-fg-muted);\n  font: 700 10px var(--ef-wide);\n  font-stretch: 118%;\n  letter-spacing: .22em;\n  text-transform: uppercase;\n}\n$R .rlc-md-chart figcaption b::before { content: \"\"; width: 8px; height: 8px; background: var(--ef-signal); }\n$R .rlc-md-legend::before { border-radius: 0; }\n$R .rlc-md-chart text { font-family: var(--ef-wide); font-size: 10px; letter-spacing: .04em; }\n$R .rlc-mc-tip { border-radius: 0; border-color: var(--ef-border-strong); background: rgba(10, 10, 26, .96); }\n$R .rlc-mc-tip span[data-team]::before { border-radius: 0; }\n$R .rlc-mc-who button { border-radius: 0; border-width: 1px; }\n$R .rlc-mc-pills button { border-radius: 0; font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .14em; text-transform: uppercase; }\n$R .rlc-mc-pills button[aria-pressed=true] { border-color: var(--ef-signal); background: var(--ef-signal-soft); }\n$R .rlc-mc-tile { border-radius: 0; border-left: 2px solid var(--ef-border-strong); background: rgba(10, 10, 26, .5); }\n$R .rlc-mc-tile[data-sign=up] { border-left-color: var(--ef-gold); }\n$R .rlc-mc-tile[data-sign=down] { border-left-color: #e2556b; }\n$R .rlc-mc-tile small { font: 700 9px var(--ef-wide); font-stretch: 112%; letter-spacing: .16em; text-transform: uppercase; }\n$R .rlc-mc-tile b { font: 800 20px var(--ef-wide); font-stretch: 108%; }\n$R .rlc-mc-tile[data-sign=up] b::after { color: var(--ef-gold); }\n$R .rlc-mc-map svg { border-radius: 0; }\n$R .rlc-mc-seg:first-child, $R .rlc-mc-seg:last-child, $R .rlc-mc-seg:only-child { border-radius: 0; }\n$R .rlc-mc-swatch::before { border-radius: 0; }\n$R .rlc-mc-objs th, $R .rlc-mc-objs td { border-bottom-color: var(--ef-border); }\n\n$R .rlc-md-top > .rlc-md-tabs {\n  position: relative;\n  gap: 24px;\n  padding: 10px 18px 3px;\n  border: 1px solid var(--ef-border);\n  background: var(--ef-crop-mark), linear-gradient(#0b1020, #0b1020);\n  box-shadow: 0 6px 18px rgba(0, 0, 0, .45);\n}\n$R .rlc-md-top > .rlc-md-tabs::before {\n  content: \"\";\n  position: absolute;\n  top: -1px;\n  right: -1px;\n  width: 64px;\n  height: 3px;\n  background: var(--ef-chroma);\n}\n$R .rlc-md-top > .rlc-md-back { border-radius: 0; background: #0b1020; backdrop-filter: none; }\n";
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
		init__21_home_deck();
		init__30_modes();
		init__40_lobby();
		init__41_lobby_banners();
		init__42_lobby_peek();
		init__50_readycheck();
		init__52_ranknotice();
		init__53_celebrations();
		init__54_case_opening();
		init__60_views();
		init__62_ops();
		init__65_profile();
		init__66_profile_dossier();
		init__67_profile_customize();
		init__68_profile_soloq();
		init__69_profile_ranked();
		init__70_champselect();
		init__80_postgame();
		init__81_postgame_report();
		init__82_postgame_macro();
		init__83_runes();
		init__84_rune_editor();
		init__85_match_detail();
		init_assets();
		parts = Object.assign({
			"./css/00-base.css": _00_base_default,
			"./css/10-shell.css": _10_shell_default,
			"./css/20-home.css": _20_home_default,
			"./css/21-home-deck.css": _21_home_deck_default,
			"./css/30-modes.css": _30_modes_default,
			"./css/40-lobby.css": _40_lobby_default,
			"./css/41-lobby-banners.css": _41_lobby_banners_default,
			"./css/42-lobby-peek.css": _42_lobby_peek_default,
			"./css/50-readycheck.css": _50_readycheck_default,
			"./css/52-ranknotice.css": _52_ranknotice_default,
			"./css/53-celebrations.css": _53_celebrations_default,
			"./css/54-case-opening.css": _54_case_opening_default,
			"./css/60-views.css": _60_views_default,
			"./css/62-ops.css": _62_ops_default,
			"./css/65-profile.css": _65_profile_default,
			"./css/66-profile-dossier.css": _66_profile_dossier_default,
			"./css/67-profile-customize.css": _67_profile_customize_default,
			"./css/68-profile-soloq.css": _68_profile_soloq_default,
			"./css/69-profile-ranked.css": _69_profile_ranked_default,
			"./css/70-champselect.css": _70_champselect_default,
			"./css/80-postgame.css": _80_postgame_default,
			"./css/81-postgame-report.css": _81_postgame_report_default,
			"./css/82-postgame-macro.css": _82_postgame_macro_default,
			"./css/83-runes.css": _83_runes_default,
			"./css/84-rune-editor.css": _84_rune_editor_default,
			"./css/85-match-detail.css": _85_match_detail_default
		});
		SKIN_SCOPE = "#rlc-root[data-theme=\"endfield-nocturno\"]";
		LOCAL_URL = /url\((['"]?)((?:fonts|img)\/[^'")]+)\1\)/g;
	})))();
}

export { init_Deck as $, init_walls as A, setProfilePrefs as At, loadLibrary as B, int as Bt, BannerPicker as C, init_RuneYield as Ct, LobbyTools as D, runeYields as Dt, init_MusicTool as E, kindTotals as Et, init_banners as F, big as Ft, nextTrackId as G, two as Gt, trackUrl as H, pct$1 as Ht, useBanners as I, champIcon as It, LoopMusic as J, setAssetBase as Jt, playTrack as K, asset as Kt, useNames as L, clock as Lt, useWalls as M, Empty as Mt, wallThumb as N, Scan as Nt, init_LobbyTools as O, init_prefs as Ot, wallUrl as P, init_Dossier as Pt, Deck as Q, init_radioLibrary as R, dec as Rt, init_data as S, YieldList as St, MusicTool as T, init_runes as Tt, currentTrack as U, profileIcon as Ut, trackData as V, isNum as Vt, init_radio as W, signed as Wt, musicLevel as X, init_backgroundMusic as Y, musicState as Z, init_useFlip as _, init_model as _t, init_RankNotices as a, init_SoloQ as at, init_PlatePeek as b, rank as bt, init_lpWatch as c, POS_LABEL as ct, init_Ops as d, avg as dt, DecayAlert as et, init_readyCheckMusic as f, csAt as ft, previewPlay as g, fromRofl as gt, init_CaseOpening as h, fromGame as ht, init_Celebrations as i, SoloQ as it, useRandomWall as j, DossierPanels as jt, backdropTone as k, profilePrefs as kt, useLpWatch as l, S as lt, CaseOpening as m, fromEog as mt, mountSkin as n, decayAlerts as nt, operatorName as o, init_rofl as ot, useMatchFoundMusic as p, derive as pt, radioClock as q, init_assets as qt, Notices as r, init_Ranked as rt, queueText as s, readRoflGame as st, init_skin as t, RankedFile as tt, Ops as u, assignPositions as ut, useFlip as v, lessIsBetterTaken as vt, init_BannerPicker as w, useRuneInfo as wt, dossier as x, RuneCards as xt, PlatePeek as y, merge as yt, libraryPending as z, init_format as zt };