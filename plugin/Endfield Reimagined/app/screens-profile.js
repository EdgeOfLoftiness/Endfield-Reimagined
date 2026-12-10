import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { h as init_hooks, l as A, m as d, n as u, t as init_jsxRuntime } from "./vendor.js";
import { d as request, u as init_request } from "./lcu.js";

function laneOf(g, p) {
	if (g.mapId !== 11) return null;
	const lane = LANES[p?.timeline?.lane ?? ""];
	if (lane === "posBOTTOM" && p?.timeline?.role?.includes("SUPPORT")) return "posUTILITY";
	return lane ?? null;
}
function byDay(games, now = Date.now()) {
	const out = new Map();
	for (const g of games) {
		const key = new Date(g.gameCreation).toDateString();
		let d = out.get(key);
		if (!d) out.set(key, d = {
			label: relativeDay(g.gameCreation, now),
			games: []
		});
		d.games.push(g);
	}
	return [...out.values()];
}
function relativeDay(ts, now = Date.now()) {
	const day = (x) => new Date(x).toDateString();
	if (day(ts) === day(now)) return t("today");
	if (day(ts) === day(now - 864e5)) return t("yesterday");
	return new Date(ts).toLocaleDateString(locale(), {
		day: "2-digit",
		month: "short"
	});
}
function niceStep(max, count = 4) {
	const raw = Math.max(1, max) / count;
	const pow = 10 ** Math.floor(Math.log10(raw));
	return ([
		1,
		2,
		5,
		10
	].find((m) => m * pow >= raw) ?? 10) * pow;
}
function tierLabel(tier, division) {
	const key = TIERS[tier ?? ""];
	if (!key) return "";
	return [
		"MASTER",
		"GRANDMASTER",
		"CHALLENGER"
	].includes(tier) || !division || division === "NA" ? t(key) : `${t(key)} ${division}`;
}
var getJson, num, kda, playerName, mine, GROUPS, inFilter, LANES, kdaRatio, ordinal, perkMap, perks, TIERS;
function init_data() {
	return (init_data = __esmMin((() => {
		init_i18n();
		getJson = async (url) => {
			try {
				const r = await fetch(url);
				return r.ok ? await r.json() : null;
			} catch {
				return null;
			}
		};
		num = (p, key) => Number(p?.stats?.[key] ?? 0);
		kda = (p) => `${num(p, "kills")}/${num(p, "deaths")}/${num(p, "assists")}`;
		playerName = (g, participantId) => {
			const p = g.participantIdentities.find((i) => i.participantId === participantId)?.player;
			return p?.gameName || p?.summonerName || "—";
		};
		mine = (g, puuid) => {
			const id = g.participantIdentities.find((i) => i.player.puuid === puuid)?.participantId ?? g.participants[0]?.participantId;
			return g.participants.find((p) => p.participantId === id) ?? g.participants[0];
		};
		GROUPS = {
			ranked: [420, 440],
			normal: [
				400,
				430,
				480,
				490
			],
			aram: [450, 2400]
		};
		inFilter = (queueId, f) => f === "all" || GROUPS[f].includes(queueId);
		LANES = {
			TOP: "posTOP",
			JUNGLE: "posJUNGLE",
			MIDDLE: "posMIDDLE",
			MID: "posMIDDLE",
			BOTTOM: "posBOTTOM"
		};
		kdaRatio = (p) => (num(p, "kills") + num(p, "assists")) / Math.max(1, num(p, "deaths"));
		ordinal = (n) => `#${n}`;
		perkMap = null;
		perks = () => perkMap ??= Promise.all([getJson("/lol-game-data/assets/v1/perks.json"), getJson("/lol-game-data/assets/v1/perkstyles.json")]).then(([list, styles]) => {
			const map = new Map();
			for (const p of [...Array.isArray(list) ? list : [], ...styles?.styles ?? []]) if (p.iconPath) map.set(p.id, {
				name: p.name ?? "",
				icon: p.iconPath
			});
			return map;
		});
		TIERS = {
			IRON: "tierIron",
			BRONZE: "tierBronze",
			SILVER: "tierSilver",
			GOLD: "tierGold",
			PLATINUM: "tierPlatinum",
			EMERALD: "tierEmerald",
			DIAMOND: "tierDiamond",
			MASTER: "tierMaster",
			GRANDMASTER: "tierGrandmaster",
			CHALLENGER: "tierChallenger"
		};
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

export { inFilter as a, kdaRatio as c, niceStep as d, num as f, tierLabel as g, playerName as h, getJson as i, laneOf as l, perks as m, init_ReplayButton as n, init_data as o, ordinal as p, byDay as r, kda as s, ReplayButton as t, mine as u };