import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { c as y, h as init_hooks, i as useComputed, l as A, m as d, o as init_signals_core_module, p as b, r as init_signals_module } from "./vendor.js";
import { d as request, u as init_request } from "./lcu.js";
import { _ as init_format, v as positionKey } from "./screens-lobby.js";

function myTurn(session) {
	if (session.timer?.phase === "PLANNING") {
		const pick = flatActions(session).find((a) => a.actorCellId === session.localPlayerCellId && !a.completed && a.type === "pick");
		return pick ? {
			action: pick,
			kind: "intent"
		} : null;
	}
	const action = flatActions(session).find((a) => a.actorCellId === session.localPlayerCellId && a.isInProgress && !a.completed && (a.type === "ban" || a.type === "pick"));
	return action ? {
		action,
		kind: action.type
	} : null;
}
function pickIntent(session) {
	const phase = session.timer?.phase;
	if (phase !== "PLANNING" && phase !== "BAN_PICK") return null;
	const mine = flatActions(session).filter((a) => a.actorCellId === session.localPlayerCellId);
	const pick = mine.find((a) => a.type === "pick" && !a.completed);
	if (!pick) return null;
	if (phase === "BAN_PICK" && mine.some((a) => a.isInProgress && !a.completed && (a.type === "ban" || a.type === "pick"))) return null;
	return {
		action: pick,
		kind: "intent"
	};
}
function selectPhase(session) {
	switch (session.timer?.phase) {
		case "FINALIZATION": return "finalization";
		case "PLANNING": return "planning";
		case "BAN_PICK": {
			const kind = myTurn(session)?.kind;
			return kind === "ban" || kind === "pick" ? kind : "waiting";
		}
		default: return "none";
	}
}
function bansByTeam(session) {
	const mine = [];
	const theirs = [];
	const add = (list, id) => id <= 0 ? list.push(0) : !list.includes(id) && list.push(id);
	for (const a of flatActions(session)) if (a.type === "ban" && a.completed) add(a.isAllyAction ? mine : theirs, a.championId);
	for (const id of session.bans?.myTeamBans ?? []) if (id > 0) add(mine, id);
	for (const id of session.bans?.theirTeamBans ?? []) if (id > 0) add(theirs, id);
	return {
		mine,
		theirs
	};
}
function unavailable(session) {
	const out = new Map();
	const bans = bansByTeam(session);
	for (const id of [...bans.mine, ...bans.theirs]) if (id > 0) out.set(id, "banned");
	if (session.allowDuplicatePicks) return out;
	for (const a of flatActions(session)) if (a.type === "pick" && a.completed && a.championId > 0 && a.actorCellId !== session.localPlayerCellId && !out.has(a.championId)) out.set(a.championId, "picked");
	return out;
}
function allyWants(session) {
	const out = new Set();
	for (const c of session.myTeam) if (c.cellId !== session.localPlayerCellId && c.championPickIntent > 0) out.add(c.championPickIntent);
	for (const a of flatActions(session)) if (a.type === "pick" && a.isAllyAction && !a.completed && a.championId > 0 && a.actorCellId !== session.localPlayerCellId) out.add(a.championId);
	return out;
}
function remainingSeconds(timeLeftMs, anchoredAt, now) {
	return Math.max(0, Math.ceil((timeLeftMs - (now - anchoredAt)) / 1e3));
}
function displayedChampion(cell) {
	if (cell.championId > 0) return {
		championId: cell.championId,
		locked: true
	};
	if (cell.championPickIntent > 0) return {
		championId: cell.championPickIntent,
		locked: false
	};
	return null;
}
function actingCells(session) {
	const acting = new Map();
	if (session.timer?.phase === "PLANNING") return acting;
	for (const a of flatActions(session)) if (a.isInProgress && !a.completed && (a.type === "ban" || a.type === "pick")) acting.set(a.actorCellId, a.type);
	return acting;
}
function laneOpponent(enemies, position, lanes) {
	const pos = position.toUpperCase();
	if (!pos) return 0;
	const placed = enemies.find((c) => (c.assignedPosition ?? "").toUpperCase() === pos);
	if (placed) return placed.championId > 0 ? placed.championId : 0;
	const guess = enemies.filter((c) => c.championId > 0 && !c.assignedPosition && lanes[String(c.championId)]?.recommendedPositions?.[0] === pos);
	return guess.length === 1 ? guess[0].championId : 0;
}
function arenaSubteams(session, size) {
	const byCell = new Map();
	for (const c of [...session.myTeam, ...session.theirTeam]) if (!byCell.has(c.cellId)) byCell.set(c.cellId, c);
	const groups = new Map();
	for (const c of [...byCell.values()].sort((a, b) => a.cellId - b.cellId)) {
		const g = Math.floor(c.cellId / size);
		groups.set(g, [...groups.get(g) ?? [], c]);
	}
	const mine = Math.floor(session.localPlayerCellId / size);
	return [...groups].map(([index, cells]) => ({
		index,
		cells,
		mine: index === mine
	}));
}
function arenaPickOrder(session, size) {
	const out = [];
	for (const group of session.actions ?? []) {
		const picks = group.filter((a) => a.type === "pick");
		if (!picks.length) continue;
		const teams = [...new Set(picks.map((a) => Math.floor(a.actorCellId / size)))].sort((a, b) => a - b);
		const state = picks.every((a) => a.completed) ? "done" : picks.some((a) => a.isInProgress) ? "now" : "next";
		const last = out[out.length - 1];
		if (last && last.teams.join() === teams.join()) last.state = last.state === state ? state : "now";
		else out.push({
			teams,
			state
		});
	}
	return out;
}
function arenaBanCells(session, size, revealing = false) {
	const out = new Map();
	const team = Math.floor(session.localPlayerCellId / size);
	const hide = revealing || banPhase(session);
	for (const a of flatActions(session)) {
		if (a.type !== "ban") continue;
		const mine = Math.floor(a.actorCellId / size) === team;
		if (!a.completed) {
			if (mine && a.isInProgress && a.championId > 0) out.set(a.actorCellId, {
				id: a.championId,
				state: "intent"
			});
		} else if (!mine && hide) out.set(a.actorCellId, {
			id: 0,
			state: "hidden"
		});
		else out.set(a.actorCellId, a.championId > 0 ? {
			id: a.championId,
			state: "done"
		} : {
			id: 0,
			state: "none"
		});
	}
	return out;
}
function banPhase(session) {
	return session.timer?.phase === "BAN_PICK" && flatActions(session).some((a) => a.type === "ban" && a.isInProgress && !a.completed);
}
function banSlots(session) {
	const actions = flatActions(session).filter((a) => a.type === "ban");
	const banning = actions.some((a) => a.isInProgress && !a.completed);
	const side = (ally, extra) => {
		const out = actions.filter((a) => a.isAllyAction === ally).map((a) => !a.completed ? {
			key: a.id,
			id: 0,
			state: "empty"
		} : a.championId > 0 ? {
			key: a.id,
			id: a.championId,
			state: "done"
		} : {
			key: a.id,
			id: 0,
			state: !ally && banning && a.championId === 0 ? "hidden" : "none"
		});
		for (const id of extra) {
			if (id <= 0 || out.some((s) => s.id === id)) continue;
			const free = out.find((s) => s.state !== "done");
			if (free) Object.assign(free, {
				id,
				state: "done"
			});
			else out.push({
				key: -1,
				id,
				state: "done"
			});
		}
		return out;
	};
	return {
		mine: side(true, session.bans?.myTeamBans ?? []),
		theirs: side(false, session.bans?.theirTeamBans ?? [])
	};
}
function banIntents(session) {
	const out = new Map();
	if (!banPhase(session)) return out;
	for (const a of flatActions(session)) if (a.type === "ban" && a.isAllyAction && a.championId > 0 && (a.completed || a.isInProgress)) out.set(a.actorCellId, {
		championId: a.championId,
		done: a.completed
	});
	return out;
}
function watching(session) {
	if (session.timer?.phase !== "BAN_PICK") return null;
	const acting = flatActions(session).filter((a) => a.type === "pick" && a.isInProgress && !a.completed && a.actorCellId !== session.localPlayerCellId);
	for (const a of acting) {
		const cell = session.myTeam.find((c) => c.cellId === a.actorCellId);
		if (cell) return {
			cell,
			foe: false,
			championId: a.championId > 0 ? a.championId : Math.max(0, cell.championPickIntent)
		};
	}
	for (const a of acting) {
		const cell = session.theirTeam.find((c) => c.cellId === a.actorCellId);
		if (cell) return {
			cell,
			foe: true,
			championId: 0
		};
	}
	return null;
}
var flatActions, NO_BAN_ICON, ARENA_TRIO_QUEUES, arenaTeamSize;
function init_logic() {
	return (init_logic = __esmMin((() => {
		flatActions = (session) => (session.actions ?? []).flat();
		NO_BAN_ICON = "/lol-game-data/assets/v1/champion-icons/-1.png";
		ARENA_TRIO_QUEUES = [
			1740,
			1750,
			1751,
			1753,
			1756,
			1759,
			1762,
			1765
		];
		arenaTeamSize = (queueId) => ARENA_TRIO_QUEUES.includes(queueId ?? 0) ? 3 : 2;
	})))();
}

function chatSeats(team) {
	return (team ?? []).map((c) => {
		const role = (c.assignedPosition ?? "").toUpperCase();
		return {
			ids: idsOf$1(c.puuid, c.obfuscatedPuuid, c.summonerId, c.obfuscatedSummonerId),
			role,
			champion: laneKey(role) ? 0 : c.championId || c.championPickIntent || 0,
			name: c.gameName ? c.tagLine ? `${c.gameName}#${c.tagLine}` : c.gameName : ""
		};
	}).filter((s) => s.ids.length > 0);
}
function speakerOf(seats, m, champions) {
	const from = new Set(idsOf$1(m.fromPuuid, m.fromObfuscatedPuuid, m.fromSummonerId, m.fromObfuscatedSummonerId));
	if (!from.size) return null;
	const seat = seats.find((s) => s.ids.some((id) => from.has(id)));
	if (!seat) return null;
	const lane = laneKey(seat.role);
	const label = lane ? t(lane) : champions.get(seat.champion)?.name ?? "";
	if (!label) return null;
	return {
		label,
		role: lane ? seat.role : void 0,
		title: seat.name || void 0
	};
}
function useSpeakers(lcu, on) {
	const key = useComputed(() => JSON.stringify(chatSeats(lcu.champSelect.value.data?.myTeam)));
	const seats = b(() => on ? JSON.parse(key.value) : [], [on, key.value]);
	const [champions, setChampions] = d(NO_CHAMPIONS);
	const needChampions = seats.some((s) => s.champion > 0);
	A(() => {
		if (!needChampions || champions.size) return;
		let live = true;
		lcu.game.champions().then((map) => live && setChampions(map)).catch(() => {});
		return () => void (live = false);
	}, [needChampions]);
	return b(() => seats.length ? (m) => speakerOf(seats, m, champions) : void 0, [seats, champions]);
}
var idsOf$1, laneKey, NO_CHAMPIONS;
function init_chatSeats() {
	return (init_chatSeats = __esmMin((() => {
		init_signals_module();
		init_hooks();
		init_i18n();
		init_format();
		idsOf$1 = (...values) => values.filter((v) => v !== void 0 && v !== null && v !== "" && v !== 0).map(String);
		laneKey = (role) => role === "FILL" ? null : positionKey(role);
		NO_CHAMPIONS = new Map();
	})))();
}

async function load() {
	try {
		const r = await fetch(MUTED_PLAYERS);
		const list = r.ok ? await r.json() : null;
		if (Array.isArray(list)) mutedPlayers.value = list;
	} catch {
		return;
	}
}
function watchMuted(lcu) {
	load();
	const off = lcu.events.onPrefix(MUTED_PLAYERS, (_uri, eventType, data) => {
		if (eventType === "Delete") mutedPlayers.value = [];
		else if (Array.isArray(data)) mutedPlayers.value = data;
	});
	return () => {
		off();
		mutedPlayers.value = [];
		since.clear();
	};
}
async function toggleMuted(who) {
	const was = isMuted(who, mutedPlayers.peek());
	await request("POST", TOGGLE_MUTED, {
		summonerId: who.summonerId ?? 0,
		puuid: who.puuid ?? "",
		obfuscatedSummonerId: who.obfuscatedSummonerId ?? 0,
		obfuscatedPuuid: who.obfuscatedPuuid ?? ""
	});
	const rest = mutedPlayers.peek().filter((p) => !same(p, who));
	mutedPlayers.value = was ? rest : [...rest, {
		puuid: who.puuid,
		summonerId: who.summonerId,
		obfuscatedPuuid: who.obfuscatedPuuid,
		obfuscatedSummonerId: who.obfuscatedSummonerId
	}];
	for (const id of idsOf(who)) if (was) since.delete(id);
	else since.set(id, Date.now());
	load();
	return !was;
}
function mutedMessage(m) {
	const from = {
		puuid: m.fromPuuid,
		obfuscatedPuuid: m.fromObfuscatedPuuid,
		summonerId: m.fromSummonerId,
		obfuscatedSummonerId: m.fromObfuscatedSummonerId
	};
	if (!isMuted(from)) return false;
	const at = idsOf(from).map((id) => since.get(id)).find((v) => v !== void 0);
	const sent = m.timestamp ? new Date(m.timestamp).getTime() : NaN;
	return at === void 0 || Number.isNaN(sent) || sent >= at;
}
var MUTED_PLAYERS, TOGGLE_MUTED, idsOf, same, mutedPlayers, since, isMuted;
function init_muted() {
	return (init_muted = __esmMin((() => {
		init_signals_module();
		init_request();
		MUTED_PLAYERS = "/lol-champ-select/v1/muted-players";
		TOGGLE_MUTED = "/lol-champ-select/v1/toggle-player-muted";
		idsOf = (p) => [
			p.puuid,
			p.obfuscatedPuuid,
			p.summonerId,
			p.obfuscatedSummonerId
		].filter((v) => v !== void 0 && v !== null && v !== "" && v !== 0).map(String);
		same = (a, b) => {
			const ids = new Set(idsOf(a));
			return idsOf(b).some((id) => ids.has(id));
		};
		mutedPlayers = y([]);
		since = new Map();
		isMuted = (who, list = mutedPlayers.value) => idsOf(who).length > 0 && list.some((p) => same(p, who));
	})))();
}

export { myTurn as C, unavailable as D, selectPhase as E, watching as O, laneOpponent as S, remainingSeconds as T, banPhase as _, toggleMuted as a, flatActions as b, useSpeakers as c, allyWants as d, arenaBanCells as f, banIntents as g, arenaTeamSize as h, mutedPlayers as i, NO_BAN_ICON as l, arenaSubteams as m, isMuted as n, watchMuted as o, arenaPickOrder as p, mutedMessage as r, init_chatSeats as s, init_muted as t, actingCells as u, banSlots as v, pickIntent as w, init_logic as x, displayedChampion as y };