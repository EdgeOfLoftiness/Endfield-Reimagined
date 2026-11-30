import { t as __esmMin } from "./rolldown-runtime.js";

function once(load) {
	let entry = null;
	return () => entry ??= load();
}
function createGameData(fetcher = (u) => fetch(u)) {
	const champions = once(async () => {
		const list = await getJson(fetcher, "/lol-game-data/assets/v1/champion-summary.json").catch(() => null);
		const map = new Map();
		for (const c of Array.isArray(list) ? list : []) {
			const id = Number(c.id);
			if (id > 0) map.set(id, {
				id,
				name: String(c.name ?? id),
				icon: String(c.squarePortraitPath ?? ""),
				roles: Array.isArray(c.roles) ? c.roles : []
			});
		}
		return map;
	});
	const spells = once(async () => {
		const list = await getJson(fetcher, "/lol-game-data/assets/v1/summoner-spells.json").catch(() => null);
		const map = new Map();
		for (const s of Array.isArray(list) ? list : []) {
			const id = Number(s.id);
			if (id > 0) map.set(id, {
				id,
				name: String(s.name ?? id),
				icon: String(s.iconPath ?? ""),
				gameModes: Array.isArray(s.gameModes) ? s.gameModes : []
			});
		}
		return map;
	});
	const items = once(async () => {
		const list = await getJson(fetcher, "/lol-game-data/assets/v1/items.json").catch(() => null);
		return new Map((Array.isArray(list) ? list : []).filter((i) => i.iconPath).map((i) => [Number(i.id), String(i.iconPath)]));
	});
	const skinsByChampion = new Map();
	const splash = async (skinId) => {
		if (!skinId) return null;
		const champion = Math.floor(skinId / 1e3);
		let skins = skinsByChampion.get(champion);
		if (!skins) {
			skins = getJson(fetcher, `/lol-game-data/assets/v1/champions/${champion}.json`).then((c) => {
				const out = new Map();
				for (const s of c?.skins ?? []) {
					if (!s.splashPath) continue;
					out.set(s.id, s.splashPath);
					for (const x of s.chromas ?? []) out.set(x.id, s.splashPath);
					for (const x of s.questSkinInfo?.tiers ?? []) out.set(x.id, x.splashPath || s.splashPath);
				}
				return out;
			}).catch(() => new Map());
			skinsByChampion.set(champion, skins);
		}
		const map = await skins;
		return map.get(skinId) ?? map.get(champion * 1e3) ?? null;
	};
	return {
		champions,
		spells,
		splash,
		items
	};
}
var getJson;
function init_gamedata() {
	return (init_gamedata = __esmMin((() => {
		getJson = (fetcher, url) => fetcher(url).then((r) => r.ok ? r.json() : null);
	})))();
}

export { init_gamedata as n, createGameData as t };