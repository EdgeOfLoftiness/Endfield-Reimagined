import { t as __esmMin } from "./rolldown-runtime.js";
import { l as init_request, u as request } from "./lcu.js";
import { A as init_Rewards, k as choiceOf } from "./shell.js";

function pendingChoices(grants) {
	const map = new Map();
	for (const g of grants) {
		const c = choiceOf(g);
		if (c) map.set(c.rewardGroupId, c);
	}
	return map;
}
function eventPass(e, items, progress, background, choices = new Map(), extra = {}) {
	const purchased = e.eventInfo.isPassPurchased;
	const levels = items.map((it) => {
		const level = { level: Number(it.threshold) };
		for (const o of it.rewardOptions) {
			if (!o.rewardName || /DO NOT TRANSLATE/i.test(o.rewardName)) continue;
			const premium = o.headerType === "PREMIUM";
			const row = premium ? "premium" : "free";
			if (level[row]) continue;
			const kind = o.rewardInventoryTypes?.map((k) => KINDS[k]).find(Boolean);
			level[row] = {
				name: o.rewardName,
				description: o.rewardDescription.trim(),
				icon: o.thumbIconPath,
				kind,
				premium,
				claimed: o.state === "Selected",
				locked: premium && !purchased,
				ready: o.state === "Unselected",
				choice: o.state === "Unselected" && o.rewardGroupId ? choices.get(o.rewardGroupId) : void 0
			};
		}
		return level;
	});
	return {
		id: e.eventId,
		name: e.eventInfo.localizedShortName || e.eventInfo.eventName,
		endsAt: Date.parse(e.eventInfo.progressEndDate || e.eventInfo.endDate) || null,
		background,
		level: progress?.level ?? 0,
		xp: progress?.currentLevelXP ?? 0,
		xpTotal: progress?.totalLevelXP ?? 0,
		levels,
		purchased,
		buyable: !purchased && !!e.eventInfo.eventPassBundles?.length,
		unclaimed: extra.unclaimed ?? e.eventInfo.unclaimedRewardCount,
		xpIcon: extra.xpIcon || void 0
	};
}
function openPassPurchase(eventId) {
	return false;
}
async function pendingClaims(lcu) {
	return (await loadMenuEvents()).reduce((n, e) => n + (e.eventInfo.unclaimedRewardCount || 0), 0);
}
function missionCards(categories, eventId, now = Date.now(), eventName = "") {
	const cat = categories.find((c) => c.id === eventId);
	const named = (m) => !!eventName && `${m.title} ${m.description ?? ""}`.includes(eventName);
	const borrowed = categories.filter((c) => c !== cat).flatMap((c) => c.objectives.map((g) => ({
		localizedTitle: [eventName],
		missions: g.missions.filter(named)
	}))).filter((g) => g.missions.length);
	return [...cat?.objectives ?? [], ...borrowed].flatMap((g) => g.missions.filter((m) => m.startTime <= now && (m.endTime <= 0 || now < m.endTime)).map((m) => {
		const lines = m.objectives.map((o) => ({
			text: clean(o.description),
			current: o.progress.currentProgress,
			total: o.progress.totalCount
		}));
		return {
			group: g.localizedTitle?.[0] ?? "",
			title: clean(m.title),
			lines,
			reward: m.rewards.map((r) => r.description).filter(Boolean).join(" · "),
			done: m.status === "COMPLETED"
		};
	})).sort((a, b) => Number(a.done) - Number(b.done));
}
var getJson, rewardState, KINDS, activeEvents, menuEvents, isKiwiHub, loadMenuEvents, claimAll, clean, clashDates, daysLeft;
function init_data() {
	return (init_data = __esmMin((() => {
		init_request();
		init_Rewards();
		getJson = async (url) => {
			try {
				const r = await fetch(url);
				return r.ok ? await r.json() : null;
			} catch {
				return null;
			}
		};
		rewardState = (r) => r.claimed ? "claimed" : r.ready ? "ready" : r.locked ? "pass" : "level";
		KINDS = {
			SUMMONER_ICON: "evKindIcon",
			EMOTE: "evKindEmote",
			CURRENCY: "evKindCurrency",
			HEXTECH_CRAFTING: "evKindLoot",
			CHAMPION_PERMANENT: "evKindChampion",
			CHAMPION_SKIN: "evKindSkin",
			REGALIA_BANNER: "evKindBanner",
			ACHIEVEMENT_TITLE: "evKindTitle",
			TFT_COMPANION: "evKindTactician"
		};
		activeEvents = (events, now = Date.now()) => events.filter((e) => !["kActivityCenterMilestones", "kDemaciaPass"].includes(e.eventInfo.eventType) && Date.parse(e.eventInfo.startDate) <= now && now < Date.parse(e.eventInfo.endDate));
		menuEvents = (events, nav) => Array.isArray(nav) ? nav.map((b) => events.find((e) => e.eventId === b.activeEventId)).filter((e) => !!e) : activeEvents(events);
		isKiwiHub = (e) => e.eventInfo.eventType === "kSeasonPass" && e.eventInfo.seasonPassSubType === "MayhemCustomHub";
		loadMenuEvents = async () => {
			const [events, nav] = await Promise.all([getJson("/lol-event-hub/v1/events"), getJson("/lol-event-hub/v1/navigation-button-data")]);
			return menuEvents(events ?? [], nav);
		};
		claimAll = (p) => request("POST", `/lol-event-hub/v1/events/${encodeURIComponent(p.id)}/reward-track/claim-all`);
		clean = (s) => s.replace(/<[^>]*>/g, "").replace(/\(DNT\)\s*/g, "").trim();
		clashDates = (list, now = Date.now()) => list.flatMap((t) => (t.phases ?? []).filter((p) => !p.cancelled && (p.lockinStartTime ?? 0) > now).map((p) => p.lockinStartTime)).sort((a, b) => a - b);
		daysLeft = (end, now = Date.now()) => Math.max(0, Math.ceil((end - now) / 864e5));
	})))();
}

function setKiwiHubApi(api) {
	kiwi = api ?? null;
}
function mountKiwiHub(el, onError) {
	if (typeof kiwi?.show !== "function") return null;
	const api = kiwi;
	el.id ||= `rlc-kiwi-${++seq}`;
	const fail = (e) => {
		console.error("[rlc]", e);
		onError();
	};
	try {
		Promise.resolve(api.show({ targetDivId: el.id })).catch(fail);
	} catch (e) {
		console.error("[rlc]", e);
		return null;
	}
	return () => {
		try {
			Promise.resolve(api.hide()).catch((e) => console.error("[rlc]", e));
		} catch (e) {
			console.error("[rlc]", e);
		}
	};
}
var kiwi, seq;
function init_kiwiHub() {
	return (init_kiwiHub = __esmMin((() => {
		kiwi = null;
		seq = 0;
	})))();
}

export { clashDates as a, getJson as c, loadMenuEvents as d, missionCards as f, rewardState as g, pendingClaims as h, claimAll as i, init_data as l, pendingChoices as m, mountKiwiHub as n, daysLeft as o, openPassPurchase as p, setKiwiHubApi as r, eventPass as s, init_kiwiHub as t, isKiwiHub as u };