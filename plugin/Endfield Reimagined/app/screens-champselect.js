import { t as __esmMin } from "./rolldown-runtime.js";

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

export { selectPhase as _, arenaPickOrder as a, banIntents as c, displayedChampion as d, flatActions as f, remainingSeconds as g, myTurn as h, arenaBanCells as i, banPhase as l, laneOpponent as m, actingCells as n, arenaSubteams as o, init_logic as p, allyWants as r, arenaTeamSize as s, NO_BAN_ICON as t, banSlots as u, unavailable as v, watching as y };