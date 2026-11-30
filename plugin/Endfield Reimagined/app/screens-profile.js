import { t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";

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

export { kda as a, mine as c, ordinal as d, perks as f, init_data as i, niceStep as l, tierLabel as m, getJson as n, kdaRatio as o, playerName as p, inFilter as r, laneOf as s, byDay as t, num as u };