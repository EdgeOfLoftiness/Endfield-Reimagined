import { n as __esmMin } from "./rolldown-runtime.js";
import { c as y, o as init_signals_core_module, r as init_signals_module } from "./vendor.js";

function entriesOf(kind, data, key) {
	const list = Array.isArray(data) ? data : data && typeof data === "object" ? Object.values(data) : [];
	const out = [];
	for (const raw of list) {
		const item = raw;
		const art = String(item?.[key] ?? "");
		if (!art.startsWith("/") || art.includes("/-1.")) continue;
		if (kind !== "skin") {
			out.push({
				art,
				rank: -1
			});
			continue;
		}
		const rank = skinRank(item?.rarity);
		if (item?.isBase || NOT_IN_CHESTS.includes(rank)) continue;
		out.push({
			art,
			rank
		});
	}
	return out;
}
function loadCaseContents() {
	if (asked || typeof fetch !== "function") return;
	asked = true;
	for (const { kind, url, key } of SOURCES) fetch(url).then((r) => r.ok ? r.json() : null).then((data) => {
		const entries = entriesOf(kind, data, key);
		if (entries.length) caseCatalog.value = {
			...caseCatalog.value,
			[kind]: entries
		};
	}).catch(() => {});
}
function sampleContents(odds, random = Math.random, count = 44) {
	const catalog = caseCatalog.value;
	const kinds = KINDS.filter((k) => odds[k] > 0 && catalog[k].length);
	const total = kinds.reduce((sum, k) => sum + odds[k], 0);
	if (!kinds.some((k) => catalog[k].length > 1) || total <= 0) return [];
	const out = [];
	for (let i = 0; i < count; i++) {
		let roll = random() * total;
		const list = catalog[kinds.find((k) => (roll -= odds[k]) < 0) ?? kinds[kinds.length - 1]];
		const pick = list[Math.floor(random() * list.length)];
		if (pick) out.push(pick);
	}
	return out;
}
function kindOf(node) {
	for (const text of [`${node.lootId ?? ""} ${node.query ?? ""}`, node.label ?? ""]) {
		const upper = text.toUpperCase();
		const hit = KIND_WORDS.find(([words]) => words.test(upper));
		if (hit) return hit[1];
	}
	return null;
}
function addOdds(node, share, out) {
	const kind = kindOf(node);
	if (kind) {
		out[kind] += share;
		return;
	}
	const kids = (node.children ?? []).filter((k) => (k.dropRate ?? 0) > 0);
	const total = kids.reduce((sum, k) => sum + (k.dropRate ?? 0), 0);
	for (const k of kids) addOdds(k, share * (k.dropRate ?? 0) / total, out);
}
function oddsOf(response) {
	const nodes = response?.chanceToContain;
	if (!Array.isArray(nodes)) return null;
	const out = { ...NO_ODDS };
	for (const node of nodes) if ((node?.dropRate ?? 0) > 0) addOdds(node, node.dropRate ?? 0, out);
	return KINDS.some((k) => out[k] > 0) ? out : null;
}
function caseOdds(recipe, wait = ODDS_WAIT_MS) {
	if (typeof fetch !== "function") return Promise.resolve(null);
	let asking = oddsAsked.get(recipe);
	if (!asking) {
		asking = fetch(`/lol-loot/v1/loot-odds/${encodeURIComponent(recipe)}`).then((r) => r.ok ? r.json() : null).then(oddsOf).catch(() => null);
		oddsAsked.set(recipe, asking);
	}
	return Promise.race([asking, new Promise((done) => setTimeout(() => done(null), wait))]);
}
var KINDS, NO_ODDS, HEXTECH_ODDS, SKIN_ODDS, SKIN_RANKS, NOT_IN_CHESTS, SAMPLE, ODDS_WAIT_MS, essence, emptyCatalog, SOURCES, caseCatalog, asked, skinRank, KIND_WORDS, oddsAsked;
function init_contents() {
	return (init_contents = __esmMin((() => {
		init_signals_module();
		KINDS = [
			"skin",
			"champion",
			"ward",
			"emote",
			"icon",
			"orange",
			"blue"
		];
		NO_ODDS = {
			skin: 0,
			champion: 0,
			ward: 0,
			emote: 0,
			icon: 0,
			orange: 0,
			blue: 0
		};
		HEXTECH_ODDS = {
			...NO_ODDS,
			skin: 50,
			champion: 25,
			ward: 11.5,
			emote: 10,
			icon: 3.5
		};
		SKIN_ODDS = {
			...NO_ODDS,
			skin: 1
		};
		SKIN_RANKS = [
			"EPIC",
			"LEGENDARY",
			"MYTHIC",
			"ULTIMATE",
			"TRANSCENDENT",
			"EXALTED"
		];
		NOT_IN_CHESTS = [
			2,
			4,
			5
		];
		SAMPLE = 44;
		ODDS_WAIT_MS = 1500;
		essence = (file) => [{
			art: `/lol-game-data/assets/ASSETS/Loot/${file}.png`,
			rank: -1
		}];
		emptyCatalog = () => ({
			skin: [],
			champion: [],
			ward: [],
			emote: [],
			icon: [],
			orange: essence("currency_cosmetic"),
			blue: essence("currency_champion")
		});
		SOURCES = [
			{
				kind: "skin",
				url: "/lol-game-data/assets/v1/skins.json",
				key: "tilePath"
			},
			{
				kind: "champion",
				url: "/lol-game-data/assets/v1/champion-summary.json",
				key: "squarePortraitPath"
			},
			{
				kind: "ward",
				url: "/lol-game-data/assets/v1/ward-skins.json",
				key: "wardImagePath"
			},
			{
				kind: "emote",
				url: "/lol-game-data/assets/v1/summoner-emotes.json",
				key: "inventoryIcon"
			},
			{
				kind: "icon",
				url: "/lol-game-data/assets/v1/summoner-icons.json",
				key: "imagePath"
			}
		];
		caseCatalog = y(emptyCatalog());
		asked = false;
		skinRank = (rarity) => SKIN_RANKS.indexOf(String(rarity ?? "").toUpperCase().replace(/^K(?=[A-Z])/, ""));
		KIND_WORDS = [
			[/WARD/, "ward"],
			[/SKIN/, "skin"],
			[/EMOTE/, "emote"],
			[/ICON/, "icon"],
			[/CURRENCY_COSMETIC|ORANGE/, "orange"],
			[/CURRENCY_CHAMPION|BLUE/, "blue"],
			[/CHAMPION/, "champion"]
		];
		oddsAsked = new Map();
	})))();
}

export { loadCaseContents as a, init_contents as i, SKIN_ODDS as n, sampleContents as o, caseOdds as r, HEXTECH_ODDS as t };