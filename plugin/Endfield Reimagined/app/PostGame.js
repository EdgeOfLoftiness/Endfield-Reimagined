import { t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { c as A, m as init_hooks, n as u, p as d, t as init_jsxRuntime, x, y as init_preact } from "./vendor.js";
import { l as init_request, u as request } from "./lcu.js";
import { D as Loader, E as useAction, O as init_Loader, T as init_useAction, _ as rankedQueueOf, g as init_Rank, h as crestUrl, m as Rank } from "./ui.js";
import { a as kda, c as mine, d as ordinal, i as init_data, m as tierLabel, n as getJson, p as playerName, u as num$1 } from "./screens-profile.js";
import { c as formatClock, l as init_format } from "./screens-lobby.js";
import { A as int, D as clock, E as champIcon, M as pct, O as dec, P as signed, T as big, f as Scan, j as isNum, k as init_format$1, m as init_Dossier } from "./endfield.js";
import { a as useFetched, c as init_MatchCharts, d as PlayerMenu, f as ReportDialog, i as init_Profile, l as ReplayButton, m as useReported, o as useIcons, p as init_Report, r as icon, s as MatchCharts, t as Board, u as init_ReplayButton } from "./Profile.js";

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
		p.squad = squadOf(p);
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
			dpm: ratio$1(dmg, min),
			tpm: ratio$1(taken, min),
			gpm: ratio$1(gold, min),
			cspm: cs / min,
			vspm: ratio$1(S(p, "visionScore"), min),
			conv: ratio$1(dmg, taken),
			dpg: ratio$1(dmg, gold),
			perLife: ratio$1(dmg, d + 1),
			kp: t.kills ? (k + a) / t.kills : void 0,
			killShare: t.kills ? k / t.kills : void 0,
			dmgShare: ratio$1(dmg, t.dmg),
			goldShare: ratio$1(gold, t.gold),
			takenShare: ratio$1(taken, t.taken),
			deathShare: t.deaths ? d / t.deaths : void 0,
			visionShare: ratio$1(S(p, "visionScore"), t.vision),
			cc: S(p, "timeCCingOthers"),
			obj: S(p, "damageDealtToObjectives")
		};
	}
}
function csAt(timeline, p, minute) {
	const f = timeline?.frames?.[minute]?.participantFrames?.[String(p.pid)];
	return f && p.pid ? (f.minionsKilled ?? 0) + (f.jungleMinionsKilled ?? 0) : void 0;
}
var EOG, num, POSITIONS, POS_ALIAS, validPos, POS_LABEL, empty, S, ratio$1, squadOf, finite, rank, avg;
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
		ratio$1 = (a, b) => typeof a === "number" && Number.isFinite(a) && typeof b === "number" && Number.isFinite(b) && b > 0 ? a / b : void 0;
		squadOf = (p) => p.sub > 0 ? `s${p.sub}` : p.team;
		finite = (v) => typeof v === "number" && Number.isFinite(v);
		rank = (players, f, me) => {
			const v = f(me);
			return finite(v) ? 1 + players.filter((p) => finite(f(p)) && f(p) > v).length : null;
		};
		avg = (players, f) => {
			const vs = players.map(f).filter(finite);
			return vs.length ? vs.reduce((t, v) => t + v, 0) / vs.length : void 0;
		};
	})))();
}

function Place({ all, me, f }) {
	const r = rank(all, f, me);
	return r ? u("em", {
		class: "ef-pgr-rank",
		"data-rank": r <= 3 ? String(r) : "n",
		children: [`#${r}`, u("small", { children: `/${all.length}` })]
	}) : null;
}
function Mini({ rows }) {
	return u("dl", {
		class: "ef-pgr-mini",
		children: rows.map(([k, v, f]) => u("div", { children: [u("dt", { children: k }), u("dd", { children: f(v) })] }, k))
	});
}
function ConvPanel({ me, all }) {
	const dealt = S(me, "totalDamageDealtToChampions");
	const taken = S(me, "totalDamageTaken");
	if (!isNum(dealt) || !isNum(taken)) return null;
	const mit = S(me, "damageSelfMitigated");
	const parts = (keys, total) => {
		const vals = keys.map((k) => S(me, k));
		if (vals.some((v) => !isNum(v)) || !total) return [["all", total]];
		return [
			["phys", vals[0]],
			["magic", vals[1]],
			["true", vals[2]]
		];
	};
	const dealtParts = parts([
		"physicalDamageDealtToChampions",
		"magicDamageDealtToChampions",
		"trueDamageDealtToChampions"
	], dealt);
	const takenParts = parts([
		"physicalDamageTaken",
		"magicalDamageTaken",
		"trueDamageTaken"
	], taken);
	const scale = Math.max(1, dealt, taken + (mit ?? 0));
	const seg = ([t, v], total) => v && v > 0 ? u("i", {
		"data-t": t,
		style: { width: `${(v / scale * 100).toFixed(2)}%` },
		title: t === "all" ? "" : `${t.toUpperCase()} ${int.format(v)} · ${pct(v / Math.max(1, total))}`
	}, t) : null;
	const conv = me.m.conv;
	const lobby = avg(all, (p) => p.m.conv);
	const mix = (list, total) => list.length > 1 ? u("small", {
		class: "ef-pgr-mix",
		children: list.filter(([, v]) => (v ?? 0) > 0).map(([t, v]) => u("span", {
			"data-t": t,
			children: pct(v / Math.max(1, total))
		}, t))
	}) : null;
	const mitigated = isNum(mit) && mit > 0;
	const extra = withValue([
		[
			"DMG / MIN",
			me.m.dpm,
			(v) => int.format(Math.round(v))
		],
		[
			"DMG / LIFE",
			me.m.perLife,
			big
		],
		[
			"HEALED",
			S(me, "totalHeal"),
			big
		],
		[
			"TIME DEAD",
			S(me, "totalTimeSpentDead"),
			clock
		]
	]).slice(0, 3);
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "conv",
		children: [
			u("h4", { children: ["DAMAGE CONVERSION ", u("small", { children: "DEALT ÷ TAKEN" })] }),
			u("div", {
				class: "ef-pgr-big",
				children: [u("b", { children: [dec(conv, 2), u("i", { children: "×" })] }), u("span", { children: [u(Place, {
					all,
					me,
					f: (p) => p.m.conv
				}), u("small", { children: `LOBBY AVG ${dec(lobby, 2)}×` })] })]
			}),
			u("p", {
				class: "ef-pgr-say",
				children: isNum(conv) ? conv >= 1 ? u(x, { children: [
					"You dealt ",
					u("b", { children: dec(conv, 2) }),
					" damage to champions for every 1 you took."
				] }) : u(x, { children: [
					"You took ",
					u("b", { children: dec(1 / conv, 2) }),
					" damage for every 1 you dealt to champions."
				] }) : null
			}),
			u("div", {
				class: "ef-pgr-bars",
				children: [u("div", {
					class: "ef-pgr-bar",
					children: [
						u("span", { children: "DEALT" }),
						u("div", {
							class: "ef-pgr-track",
							children: dealtParts.map((x) => seg(x, dealt))
						}),
						u("b", { children: big(dealt) }),
						mix(dealtParts, dealt)
					]
				}), u("div", {
					class: "ef-pgr-bar",
					children: [
						u("span", { children: "TAKEN" }),
						u("div", {
							class: "ef-pgr-track",
							children: [takenParts.map((x) => seg(x, taken)), mitigated ? u("i", {
								"data-t": "mitig",
								style: { width: `${(mit / scale * 100).toFixed(2)}%` },
								title: `SELF-MITIGATED ${int.format(mit)}`
							}) : null]
						}),
						u("b", { children: big(taken) }),
						mix(takenParts, taken)
					]
				})]
			}),
			u("ul", {
				class: "ef-pgr-legend",
				children: [dealtParts.length > 1 || takenParts.length > 1 ? u(x, { children: [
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
					})
				] }) : null, mitigated ? u("li", {
					"data-t": "mitig",
					children: ["MITIGATED ", u("b", { children: big(mit) })]
				}) : null]
			}),
			u(Mini, { rows: extra })
		]
	});
}
function GoldPanel({ me, all, timeline }) {
	const dpg = me.m.dpg;
	if (!isNum(dpg)) return null;
	const ds = me.m.dmgShare;
	const gs = me.m.goldShare;
	const ks = me.m.killShare;
	const gap = isNum(ds) && isNum(gs) ? (ds - gs) * 100 : void 0;
	const even = 1 / (all.filter((p) => p.squad === me.squad).length || 5);
	const share = (label, v) => isNum(v) ? u("div", {
		class: "ef-pgr-bar",
		children: [
			u("span", { children: label }),
			u("div", {
				class: "ef-pgr-track",
				style: { "--even": `${(even * 100).toFixed(2)}%` },
				children: u("i", {
					"data-t": "share",
					style: { width: `${Math.min(100, v * 100).toFixed(2)}%` }
				})
			}),
			u("b", { children: pct(v, 1) })
		]
	}, label) : null;
	const extra = withValue([
		[
			"GOLD / MIN",
			me.m.gpm,
			(v) => int.format(Math.round(v))
		],
		[
			"CS / MIN",
			me.m.cspm,
			(v) => dec(v, 1)
		],
		[
			"CS @10",
			(timeline?.frames?.length ?? 0) > 10 ? csAt(timeline, me, 10) : void 0,
			(v) => int.format(v)
		]
	]);
	const sign = !isNum(gap) ? "" : Math.abs(gap) < 2 ? "even" : gap > 0 ? "up" : "down";
	const gapText = isNum(gap) ? Math.abs(gap) < .05 ? "±0.0" : `${gap > 0 ? "+" : "−"}${dec(Math.abs(gap), 1)}` : "";
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "gold",
		children: [
			u("h4", { children: ["GOLD CONVERSION ", u("small", { children: "DAMAGE PER GOLD" })] }),
			u("div", {
				class: "ef-pgr-big",
				children: [
					u("b", { children: dec(dpg, 2) }),
					u("span", { children: [u(Place, {
						all,
						me,
						f: (p) => p.m.dpg
					}), u("small", { children: `LOBBY AVG ${dec(avg(all, (p) => p.m.dpg), 2)}` })] }),
					gapText ? u("em", {
						class: "ef-pgr-gap",
						"data-sign": sign,
						title: "Damage share minus gold share",
						children: [gapText, u("small", { children: "PTS" })]
					}) : null
				]
			}),
			u("p", {
				class: "ef-pgr-say",
				children: isNum(gap) ? Math.abs(gap) < 2 ? "Your share of team damage matched your share of team gold." : u(x, { children: [
					"Your share of team damage ran ",
					u("b", { children: `${dec(Math.abs(gap), 1)} pts ${gap > 0 ? "above" : "below"}` }),
					" your share of team gold."
				] }) : null
			}),
			u("div", {
				class: "ef-pgr-bars",
				"data-kind": "share",
				children: [
					share("GOLD SHARE", gs),
					share("DMG SHARE", ds),
					share("KILL SHARE", ks)
				]
			}),
			u("p", {
				class: "ef-pgr-note",
				children: `Share of your team's total · tick = even split (${pct(even)}).`
			}),
			u(Mini, { rows: extra })
		]
	});
}
function Face({ p, side }) {
	return u("figure", {
		"data-side": side,
		children: [u("img", {
			src: champIcon(p.champ),
			alt: ""
		}), u("figcaption", { children: [u("b", { children: p.champName || p.name }), u("small", { children: p.name })] })]
	});
}
function DuelPanel({ me, opp, timeline }) {
	const rows = [
		[
			"DAMAGE",
			(p) => S(p, "totalDamageDealtToChampions"),
			big
		],
		[
			"DMG TAKEN",
			(p) => S(p, "totalDamageTaken"),
			big
		],
		[
			"GOLD",
			(p) => S(p, "goldEarned"),
			big
		],
		[
			"CS",
			(p) => p.m.cs,
			(v) => int.format(v)
		],
		[
			"VISION",
			(p) => S(p, "visionScore"),
			(v) => int.format(v)
		],
		[
			"KDA",
			(p) => p.m.kda,
			(v) => dec(v, 2)
		]
	].map(([label, f, fmt]) => {
		const a = f(me);
		const b = f(opp);
		if (!isNum(a) || !isNum(b) || a + b <= 0) return null;
		const share = a / (a + b);
		return u("li", {
			"data-lead": a > b ? "me" : b > a ? "opp" : "even",
			children: [
				u("b", { children: fmt(a) }),
				u("span", {
					class: "ef-pgr-tug",
					style: { "--a": `${(share * 100).toFixed(2)}%` },
					children: u("i", {})
				}),
				u("b", { children: fmt(b) }),
				u("small", { children: label })
			]
		}, label);
	});
	const frames = timeline?.frames ?? [];
	const minute = frames.length > 15 ? 15 : frames.length > 10 ? 10 : 0;
	let at = null;
	if (minute && me.pid && opp.pid) {
		const frame = (p) => frames[minute].participantFrames?.[String(p.pid)];
		const a = frame(me);
		const b = frame(opp);
		if (a && b) {
			const chip = (label, v) => u("span", {
				"data-sign": v > 0 ? "up" : v < 0 ? "down" : "even",
				children: [u("small", { children: label }), signed(v)]
			});
			at = u("p", {
				class: "ef-pgr-at",
				children: [
					u("b", { children: `@${minute}:00` }),
					chip("GOLD", (a.totalGold ?? 0) - (b.totalGold ?? 0)),
					chip("CS", (a.minionsKilled ?? 0) + (a.jungleMinionsKilled ?? 0) - ((b.minionsKilled ?? 0) + (b.jungleMinionsKilled ?? 0))),
					chip("XP", (a.xp ?? 0) - (b.xp ?? 0))
				]
			});
		}
	}
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "duel",
		style: { "--ef-opp": `var(--ef-pg-${opp.team === 100 ? "blue" : "red"})` },
		children: [
			u("h4", { children: ["LANE DUEL ", u("small", { children: `${(me.pos && POS_LABEL[me.pos]) ?? ""} · YOU ◆ VS ${(opp.champName || "OPPONENT").toUpperCase()}` })] }),
			u("div", {
				class: "ef-pgr-vs",
				children: [
					u(Face, {
						p: me,
						side: "me"
					}),
					u("em", { children: "VS" }),
					u(Face, {
						p: opp,
						side: "opp"
					})
				]
			}),
			u("ul", {
				class: "ef-pgr-duel",
				children: rows
			}),
			at
		]
	});
}
function ImpactPanel({ me, all, why }) {
	const rows = withValue([
		[
			"KILL PARTICIPATION",
			me.m.kp,
			(v) => pct(v),
			(p) => p.m.kp
		],
		[
			"SHARE OF TEAM DEATHS",
			me.m.deathShare,
			(v) => pct(v),
			null
		],
		[
			"OBJECTIVE DAMAGE",
			me.m.obj,
			big,
			(p) => p.m.obj
		],
		[
			"SELF-MITIGATED",
			S(me, "damageSelfMitigated"),
			big,
			(p) => S(p, "damageSelfMitigated")
		],
		[
			"CC SCORE",
			me.m.cc,
			(v) => int.format(v),
			(p) => p.m.cc
		],
		[
			"TIME DEAD",
			S(me, "totalTimeSpentDead"),
			clock,
			null
		]
	]);
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "impact",
		children: [u("h4", { children: ["IMPACT ", u("small", { children: why })] }), u("dl", {
			class: "ef-pgr-list",
			children: rows.map(([k, v, f, by]) => u("div", { children: [u("dt", { children: k }), u("dd", { children: [f(v), by ? u(Place, {
				all,
				me,
				f: by
			}) : null] })] }, k))
		})]
	});
}
function SpreadPanel({ me, opp, all }) {
	const order = [...all].sort((a, b) => Number(a === me) - Number(b === me) || Number(a === opp) - Number(b === opp));
	const rows = [
		[
			"DMG / MIN",
			(p) => p.m.dpm,
			(v) => int.format(Math.round(v))
		],
		[
			"TAKEN / MIN",
			(p) => p.m.tpm,
			(v) => int.format(Math.round(v))
		],
		[
			"GOLD / MIN",
			(p) => p.m.gpm,
			(v) => int.format(Math.round(v))
		],
		[
			"CS / MIN",
			(p) => p.m.cspm,
			(v) => dec(v, 1)
		],
		[
			"KILL PART.",
			(p) => p.m.kp,
			(v) => pct(v)
		],
		[
			"VISION / MIN",
			(p) => p.m.vspm,
			(v) => dec(v, 2)
		],
		[
			"DMG / GOLD",
			(p) => p.m.dpg,
			(v) => dec(v, 2)
		],
		[
			"CC SCORE",
			(p) => p.m.cc,
			(v) => int.format(v)
		],
		[
			"OBJ. DAMAGE",
			(p) => p.m.obj,
			big
		]
	].map(([label, f, fmt]) => {
		const vals = all.map(f);
		if (!vals.some((v) => isNum(v) && v > 0)) return null;
		const max = Math.max(...vals.filter(isNum));
		const mine = f(me);
		return u("li", { children: [
			u("span", { children: label }),
			u("div", {
				class: "ef-pgr-strip",
				children: order.map((p, i) => {
					const v = f(p);
					if (!isNum(v)) return null;
					const side = p.sub > 0 ? p.squad === me.squad ? 100 : 200 : p.team;
					return u("i", {
						"data-team": String(side),
						"data-me": p === me ? "" : void 0,
						"data-opp": p !== me && p === opp ? "" : void 0,
						style: { left: `${(v / max * 100).toFixed(2)}%` },
						title: `${who(p)}: ${fmt(v)}`
					}, i);
				})
			}),
			u("b", { children: isNum(mine) ? fmt(mine) : "—" }),
			u(Place, {
				all,
				me,
				f
			})
		] }, label);
	});
	const arena = me.sub > 0;
	const allyDot = arena ? 100 : me.team;
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "spread",
		children: [
			u("h4", { children: ["LOBBY SPREAD ", u("small", { children: "EVERY PLAYER ON ONE SCALE · RIGHT = HIGHEST" })] }),
			u("ul", {
				class: "ef-pgr-spread",
				children: rows
			}),
			u("ul", {
				class: "ef-pgr-legend",
				"data-kind": "dots",
				children: [
					u("li", {
						"data-dot": "me",
						children: "YOU"
					}),
					opp ? u("li", {
						"data-dot": "opp",
						children: (opp.champName || "LANE OPPONENT").toUpperCase()
					}) : null,
					u("li", {
						"data-dot": String(allyDot),
						children: arena ? "DUO" : "ALLIES"
					}),
					u("li", {
						"data-dot": String(allyDot === 100 ? 200 : 100),
						children: arena ? "OTHERS" : "ENEMIES"
					})
				]
			})
		]
	});
}
function ShareBlock({ me, squad }) {
	return u(x, { children: SHARE_ROWS.map(([label, f]) => {
		const total = squad.reduce((t, p) => t + (f(p) ?? 0), 0);
		if (!total) return null;
		return u("li", { children: [u("span", { children: label }), u("div", {
			class: "ef-pgr-stack",
			children: squad.map((p, i) => {
				const share = (f(p) ?? 0) / total;
				if (share <= 0) return null;
				return u("i", {
					"data-n": String(i % 2),
					"data-me": p === me ? "" : void 0,
					style: { flexGrow: share.toFixed(4) },
					title: `${who(p)}: ${pct(share, 1)}`,
					children: [share >= .07 ? u("img", {
						src: champIcon(p.champ),
						alt: ""
					}) : null, share >= .15 ? u("b", { children: pct(share) }) : null]
				}, i);
			})
		})] }, label);
	}) });
}
function SharePanel({ me, all }) {
	const [view, setView] = d("ally");
	const teams = [me.team, ...new Set(all.map((p) => p.team).filter((t) => t !== me.team))].slice(0, 2);
	if (teams.length < 2) return null;
	return u("section", {
		class: "ef-pgr-panel",
		"data-kind": "share",
		"data-view": view,
		children: [
			u("h4", { children: [
				"SQUAD SHARE ",
				u("small", { children: "WHO CARRIED" }),
				u("span", {
					class: "ef-pgr-seg",
					role: "group",
					"aria-label": "Team",
					children: [u("button", {
						type: "button",
						"data-v": "ally",
						"aria-pressed": view === "ally",
						onClick: () => setView("ally"),
						children: "Allies"
					}), u("button", {
						type: "button",
						"data-v": "enemy",
						"aria-pressed": view === "enemy",
						onClick: () => setView("enemy"),
						children: "Enemies"
					})]
				})
			] }),
			u("ul", {
				class: "ef-pgr-shares",
				"data-team": "ally",
				"data-side": String(teams[0]),
				hidden: view !== "ally",
				children: u(ShareBlock, {
					me,
					squad: all.filter((p) => p.team === teams[0])
				})
			}),
			u("ul", {
				class: "ef-pgr-shares",
				"data-team": "enemy",
				"data-side": String(teams[1]),
				hidden: view !== "enemy",
				children: u(ShareBlock, {
					me,
					squad: all.filter((p) => p.team === teams[1])
				})
			}),
			u("p", {
				class: "ef-pgr-note",
				children: `Each bar is 100% of the team, in scoreboard order${me.team === teams[0] ? " · gold = you" : ""}. Hover a segment for the exact share.`
			})
		]
	});
}
function tagsOf(me) {
	const out = [];
	const multi = S(me, "largestMultiKill") ?? 0;
	if (S(me, "firstBloodKill")) out.push(["gold", "FIRST BLOOD"]);
	if (multi >= 2) {
		const count = S(me, MULTI_KEY[Math.min(5, multi)]) ?? 0;
		out.push([multi >= 4 ? "gold" : "accent", `${MULTI[Math.min(5, multi)]}${count > 1 ? ` ×${count}` : ""}`]);
	}
	if ((S(me, "largestKillingSpree") ?? 0) >= 3) out.push(["accent", `SPREE ${S(me, "largestKillingSpree")}`]);
	if (S(me, "deaths") === 0) out.push(["gold", "DEATHLESS"]);
	if ((S(me, "turretKills") ?? 0) > 0) out.push(["plain", `TURRETS ${S(me, "turretKills")}`]);
	if ((S(me, "longestTimeSpentLiving") ?? 0) > 0) out.push(["plain", `LONGEST LIFE ${clock(S(me, "longestTimeSpentLiving"))}`]);
	if ((S(me, "visionWardsBoughtInGame") ?? 0) > 0) out.push(["plain", `CONTROL WARDS ${S(me, "visionWardsBoughtInGame")}`]);
	return out;
}
var who, withValue, SHARE_ROWS, MULTI, MULTI_KEY;
function init_panels() {
	return (init_panels = __esmMin((() => {
		init_hooks();
		init_format$1();
		init_model();
		init_jsxRuntime();
		who = (p) => `${p.name || "Player"} · ${p.champName || `#${p.champ}`}`;
		withValue = (rows) => rows.filter((r) => isNum(r[1]));
		SHARE_ROWS = [
			["DAMAGE", (p) => S(p, "totalDamageDealtToChampions")],
			["GOLD", (p) => S(p, "goldEarned")],
			["KILLS", (p) => S(p, "kills")],
			["DMG TAKEN", (p) => S(p, "totalDamageTaken")],
			["DEATHS", (p) => S(p, "deaths")],
			["VISION", (p) => S(p, "visionScore")]
		];
		MULTI = {
			2: "DOUBLE KILL",
			3: "TRIPLE KILL",
			4: "QUADRA KILL",
			5: "PENTAKILL"
		};
		MULTI_KEY = [
			"",
			"",
			"doubleKills",
			"tripleKills",
			"quadraKills",
			"pentaKills"
		];
	})))();
}

function buildReport(model, timeline, localPuuid) {
	const all = model.players;
	const me = all.find((p) => p.puuid && p.puuid === localPuuid);
	if (!me || all.length < 2) return {
		kind: "empty",
		message: "NO FIELD REPORT FOR THIS GAME"
	};
	if (model.duration < REMAKE_SECONDS) return {
		kind: "empty",
		message: "REMAKE · NO FIELD REPORT"
	};
	derive(model);
	const twoTeams = all.every((p) => !(p.sub > 0)) && new Set(all.map((p) => p.team)).size === 2 && all.every((p) => p.team === 100 || p.team === 200);
	const rift = model.map === 11 || model.map == null && /^(CLASSIC|SWIFTPLAY)$/.test(model.mode);
	const laned = twoTeams && rift && /^(CLASSIC|SWIFTPLAY)$/.test(model.mode || "CLASSIC");
	let opp = null;
	if (laned) {
		assignPositions(model, timeline);
		const foes = me.pos ? all.filter((p) => p.team !== me.team && p.pos === me.pos) : [];
		opp = foes.length === 1 ? foes[0] : null;
	}
	return {
		kind: "ready",
		report: {
			model,
			timeline,
			me,
			opp,
			twoTeams,
			why: laned ? "NO LANE OPPONENT FOUND" : "TEAM CONTRIBUTION"
		}
	};
}
async function loadReport(onState, alive, retryMs = RETRY_MS) {
	const eog = await getJson("/lol-end-of-game/v1/eog-stats-block");
	const gameId = eog?.gameId || (await getJson("/lol-gameflow/v1/session"))?.gameData?.gameId;
	const localPuuid = eog?.localPlayer?.puuid || (await getJson("/lol-summoner/v1/current-summoner"))?.puuid;
	const base = fromEog(eog);
	let shown = false;
	if (base && alive()) {
		onState(buildReport(base, null, localPuuid));
		shown = true;
	}
	if (!gameId) {
		if (!shown && alive()) onState({
			kind: "empty",
			message: "NO SIGNAL"
		});
		return;
	}
	for (let i = 0; i <= 8 && alive(); i++) {
		const [game, timeline] = await Promise.all([getJson(`/lol-match-history/v1/games/${gameId}`), getJson(`/lol-match-history/v1/game-timelines/${gameId}`)]);
		const model = merge(fromGame(game), fromEog(eog));
		if (model?.source === "game") {
			if (alive()) onState(buildReport(model, timeline?.frames?.length ? timeline : null, localPuuid));
			return;
		}
		if (i < 8) await wait(retryMs);
	}
	if (!shown && alive()) onState({
		kind: "empty",
		message: "NO SIGNAL"
	});
}
function ReportBody({ report }) {
	const { model, timeline, me, opp, twoTeams, why } = report;
	const all = model.players;
	return u(x, { children: [u("header", {
		class: "ef-pgr-head",
		children: [
			u("h3", { children: ["FIELD REPORT ", u("small", { children: "COMBAT ANALYSIS" })] }),
			u("ul", {
				class: "ef-pgr-tags",
				children: tagsOf(me).map(([tone, text]) => u("li", {
					"data-tone": tone,
					children: text
				}, text))
			}),
			u("p", {
				class: "ef-pgr-src",
				children: `${model.source === "game" ? "MATCH DATA" : "END-OF-GAME DATA · PARTIAL"} · ${all.length} PLAYERS · ${clock(model.duration)}`
			})
		]
	}), u("div", {
		class: "ef-pgr-grid",
		children: [
			u(ConvPanel, {
				me,
				all
			}),
			u(GoldPanel, {
				me,
				all,
				timeline
			}),
			opp ? u(DuelPanel, {
				me,
				opp,
				timeline
			}) : u(ImpactPanel, {
				me,
				all,
				why
			}),
			u(SpreadPanel, {
				me,
				opp,
				all
			}),
			twoTeams ? u(SharePanel, {
				me,
				all
			}) : null
		]
	})] });
}
function FieldReport() {
	const [state, setState] = d({ kind: "loading" });
	const [source, setSource] = d(void 0);
	A(() => {
		let live = true;
		const show = (s) => {
			setState(s);
			if (s.kind === "ready") setSource(s.report.model.source);
		};
		loadReport(show, () => live).catch((err) => {
			console.warn("[endfield] post-game report", err);
			if (live) setState({
				kind: "empty",
				message: "NO SIGNAL"
			});
		});
		return () => void (live = false);
	}, []);
	return u("section", {
		class: "ef-pg-report",
		"data-state": state.kind,
		"data-source": source,
		"aria-label": "Field report",
		children: state.kind === "loading" ? u(Scan, { label: "COMPILING FIELD REPORT" }) : state.kind === "empty" ? u("p", {
			class: "ef-pgr-empty",
			children: state.message
		}) : u(ReportBody, { report: state.report })
	});
}
var RETRIES, RETRY_MS, REMAKE_SECONDS, wait;
function init_FieldReport() {
	return (init_FieldReport = __esmMin((() => {
		init_hooks();
		init_data();
		init_format$1();
		init_Dossier();
		init_model();
		init_panels();
		init_jsxRuntime();
		RETRIES = 8;
		RETRY_MS = 4e3;
		REMAKE_SECONDS = 300;
		wait = (ms) => new Promise((r) => setTimeout(r, ms));
	})))();
}

function eogToGame(eog) {
	const participants = [];
	const participantIdentities = [];
	(eog.teams ?? []).forEach((tm, ti) => (tm.players ?? []).forEach((p) => {
		const raw = p.stats ?? {};
		const stats = { win: !!tm.isWinningTeam };
		for (const [k, src] of Object.entries(KEYS)) stats[k] = Number(raw[src] ?? 0);
		(p.items ?? []).forEach((it, s) => stats[`item${s}`] = it);
		const participantId = participants.length + 1;
		participants.push({
			participantId,
			teamId: p.teamId || tm.teamId || (ti ? 200 : 100),
			championId: p.championId,
			spell1Id: p.spell1Id,
			spell2Id: p.spell2Id,
			stats
		});
		participantIdentities.push({
			participantId,
			player: {
				gameName: p.riotIdGameName || p.summonerName,
				tagLine: p.riotIdTagLine,
				puuid: p.puuid,
				summonerId: p.summonerId,
				profileIcon: p.profileIconId
			}
		});
	}));
	return {
		gameId: eog.gameId ?? 0,
		queueId: 0,
		gameDuration: eog.gameLength ?? 0,
		gameCreation: 0,
		participants,
		participantIdentities
	};
}
function PostGame({ lcu }) {
	const eog = lcu.endOfGame.value.data;
	const queue = lcu.gameflowSession.value.data?.gameData?.queue;
	const gameId = eog?.gameId || lcu.gameflowSession.value.data?.gameData?.gameId || 0;
	const lastLp = useFetched(gameId ? "/lol-ranked/v1/current-lp-change-notification" : null);
	const lp = lastLp && (!lastLp.gameId || lastLp.gameId === gameId) ? lastLp : null;
	const mastery = useFetched(gameId ? "/lol-end-of-game/v1/champion-mastery-updates" : null);
	const history = useFetched(gameId ? `/lol-match-history/v1/games/${gameId}` : null);
	const icons = useIcons(lcu);
	const [tab, setTab] = d("board");
	const timeline = useFetched(history && tab === "charts" ? `/lol-match-history/v1/game-timelines/${gameId}` : null);
	const again = useAction(() => request("POST", "/lol-lobby/v2/play-again"));
	const leave = useAction(() => Promise.allSettled([request("POST", "/lol-end-of-game/v1/state/dismiss-stats"), request("POST", "/lol-lobby/v2/play-again-decline")]));
	const n = new Intl.NumberFormat(locale());
	const game = history?.participants?.length ? history : eog ? eogToGame(eog) : null;
	const me = game && eog?.localPlayer ? mine(game, eog.localPlayer.puuid) : void 0;
	const myTeam = eog?.teams?.find((tm) => tm.isPlayerTeam);
	const result = myTeam ? myTeam.isWinningTeam ? "win" : "loss" : void 0;
	const title = result === "win" ? t("victory") : result === "loss" ? t("defeat") : "—";
	const champ = icons.champions.get(eog?.localPlayer?.championId ?? 0);
	const length = eog?.gameLength;
	const bg = eog?.localPlayer?.skinSplashPath ? `url("${eog.localPlayer.skinSplashPath}")` : "";
	const where = [queue?.description || lcu.queues.value.data?.find((q) => q.type === eog?.queueType)?.name, typeof length === "number" ? formatClock(length) : ""].filter(Boolean);
	const [gaveUp, setGaveUp] = d(false);
	const [reporting, setReporting] = d(null);
	const [reported, markReported] = useReported(eog?.gameId);
	A(() => {
		const id = setTimeout(() => setGaveUp(true), GIVE_UP_MS);
		return () => clearTimeout(id);
	}, []);
	const targets = new Map([...(eog?.teams ?? []).flatMap((tm) => tm.players ?? []).filter((p) => !p.isLocalPlayer && !p.botPlayer && p.puuid).map((p) => [p.puuid, {
		puuid: p.puuid,
		summonerId: p.summonerId,
		name: p.riotIdGameName || p.summonerName || ""
	}])]);
	const menuForPuuid = (puuid) => {
		const target = puuid ? targets.get(puuid) : void 0;
		return target ? u(PlayerMenu, {
			lcu,
			target,
			invite: "endOfGame",
			onReport: reported.has(target.puuid) ? void 0 : () => setReporting(target)
		}) : null;
	};
	const menuFor = (p) => menuForPuuid(game?.participantIdentities.find((x) => x.participantId === p.participantId)?.player.puuid);
	if (lcu.endOfGame.value.status === "loading" && !gaveUp) return u("section", {
		class: "rlc-ingame",
		children: u(Loader, { label: t("gameWaitingStats") })
	});
	return u("section", {
		class: "rlc-postgame",
		"data-result": result,
		children: [
			u("div", {
				class: "rlc-pg-bg",
				style: bg ? { backgroundImage: bg } : void 0
			}),
			u("div", {
				class: "rlc-pg-scroll",
				children: [
					u("header", {
						class: "rlc-pg-head",
						children: [u("div", {
							class: "rlc-pg-hero",
							children: [
								u("h1", {
									class: "rlc-pg-result",
									children: title
								}),
								u("div", {
									class: "rlc-pg-who",
									children: [eog?.localPlayer ? icon(eog.localPlayer.championSquarePortraitPath || champ?.icon, "rlc-pg-portrait", champ?.name) : null, u("div", { children: [u("b", { children: eog?.localPlayer?.championName || champ?.name || "" }), where.map((w) => u("span", { children: w }, w))] })]
								}),
								me && game ? u("dl", {
									class: "rlc-pg-numbers",
									children: METRICS.map(([label, f]) => {
										const at = placeOf(game.participants, me, f);
										return u("div", { children: [
											u("dt", { children: t(label) }),
											u("dd", { children: label === "kda" ? kda(me) : n.format(f(me)) }),
											at <= 3 && game.participants.length > 3 ? u("small", {
												"data-place": at,
												children: `${ordinal(at)} ${t("pgInGame")}`
											}) : null
										] }, label);
									})
								}) : null,
								game ? u(Highlights, {
									game,
									me,
									icons
								}) : null
							]
						}), u(Progress, {
							eog,
							lp,
							mastery,
							queueId: queue?.id,
							puuid: eog?.localPlayer?.puuid,
							honors: honorsFrom(lcu.honorRecognition.value.data ?? [], game, me, icons)
						})]
					}),
					game ? u("div", {
						class: "rlc-pg-detail",
						children: [u("nav", {
							class: "rlc-tabs-text",
							children: [["board", "mdBoard"], ["charts", "mdCharts"]].map(([k, label]) => u("button", {
								type: "button",
								"aria-current": tab === k ? "page" : void 0,
								onClick: () => setTab(k),
								children: t(label)
							}, k))
						}), tab === "board" ? u("div", {
							class: "rlc-pg-board",
							children: u(Board, {
								game,
								me,
								icons,
								menuFor,
								lcu
							})
						}) : u(MatchCharts, {
							game,
							timeline,
							me,
							icons
						})]
					}) : null,
					u(FieldReport, {})
				]
			}),
			reporting && eog?.gameId ? u(ReportDialog, {
				gameId: eog.gameId,
				target: reporting,
				onSent: () => {
					markReported(reporting.puuid);
					setReporting(null);
				},
				onClose: () => setReporting(null)
			}) : null,
			u("div", {
				class: "rlc-pg-actions",
				children: [
					u(PartyBack, { lcu }),
					u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "danger",
						disabled: leave.pending,
						onClick: () => leave.run(),
						children: t("leave")
					}),
					eog?.gameId ? u(ReplayButton, {
						game: {
							gameId: eog.gameId,
							queueId: queue?.id ?? 0,
							gameType: eog.gameType || "MATCHED_GAME"
						},
						where: "end-of-game"
					}) : null,
					u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: again.pending,
						onClick: () => again.run(),
						children: t("playAgain")
					})
				]
			})
		]
	});
}
function PartyBack({ lcu }) {
	const party = lcu.eogParty.value.data;
	const back = useNames(lcu, party?.readyPlayers);
	const left = useNames(lcu, party?.leftPlayers);
	if (!back.length && !left.length) return null;
	return u("div", {
		class: "rlc-pg-party",
		role: "status",
		children: [back.length ? u("span", {
			"data-state": "back",
			children: [u("small", { children: t("pgPartyBack") }), back.join(", ")]
		}) : null, left.length ? u("span", {
			"data-state": "left",
			children: [u("small", { children: t("pgPartyLeft") }), left.join(", ")]
		}) : null]
	});
}
function useNames(lcu, puuids) {
	const key = (puuids ?? []).join(",");
	const [names, setNames] = d([]);
	A(() => {
		if (!key) return setNames([]);
		let live = true;
		Promise.all(key.split(",").map((p) => lcu.name(p))).then((n) => live && setNames(n.filter((x) => !!x)));
		return () => void (live = false);
	}, [key, lcu]);
	return names;
}
function Highlights({ game, me, icons }) {
	const all = game.participants;
	if (all.length < 2) return null;
	const top = (list, f) => list.reduce((a, b) => f(b) > f(a) ? b : a);
	const winners = all.filter((p) => p.stats.win);
	const marks = [
		["pgMvp", top(winners.length ? winners : all, ratio)],
		["pgTopDamage", top(all, (p) => num$1(p, "totalDamageDealtToChampions"))],
		["pgTopGold", top(all, (p) => num$1(p, "goldEarned"))],
		["pgTopVision", top(all, (p) => num$1(p, "visionScore"))]
	];
	return u("ul", {
		class: "rlc-pg-marks",
		children: marks.map(([label, p]) => {
			const ch = icons.champions.get(p.championId);
			return u("li", {
				"data-me": p === me ? "true" : void 0,
				"data-team": p.teamId,
				children: [icon(ch?.icon, "rlc-md-mini", ch?.name), u("span", { children: [u("small", { children: t(label) }), playerName(game, p.participantId)] })]
			}, label);
		})
	});
}
function honorsFrom(list, game, me, icons) {
	return list.map((h, i) => {
		const id = game?.participantIdentities.find((x) => !!h.senderPuuid && x.player.puuid === h.senderPuuid)?.participantId;
		const p = game?.participants.find((x) => x.participantId === id);
		const ch = p ? icons.champions.get(p.championId) : void 0;
		return {
			key: `${h.senderPuuid ?? ""}${i}`,
			name: game && id ? playerName(game, id) : t("pgHonorAnon"),
			icon: ch?.icon,
			enemy: !!p && !!me && p.teamId !== me.teamId
		};
	});
}
function Progress({ eog, lp, mastery, queueId, puuid, honors }) {
	const n = new Intl.NumberFormat(locale(), { signDisplay: "exceptZero" });
	const plain = new Intl.NumberFormat(locale());
	const pct = (a, b) => `${Math.min(100, Math.max(0, a / Math.max(1, b) * 100))}%`;
	const delta = lp?.leaguePointsDelta ?? 0;
	const tier = tierLabel(lp?.tier, lp?.division);
	const gained = mastery?.pointsGained ?? mastery?.championPointsGained ?? 0;
	const before = mastery?.pointsSinceLastLevelBeforeGame ?? 0;
	const rows = [
		eog?.currentLevel ? u("li", { children: [
			u("small", { children: t("pgAccount") }),
			u("b", { children: `${t("level")} ${eog.currentLevel}` }),
			u("span", {
				class: "rlc-pg-delta",
				children: `+${plain.format(eog.experienceEarned ?? 0)} XP`
			}),
			u("span", {
				class: "rlc-pg-meter",
				children: u("i", { style: { width: pct(eog.experienceTotal ?? 0, eog.nextLevelXp ?? 0) } })
			}),
			eog.leveledUp ? u("em", { children: t("pgLevelUp") }) : eog.missionsXpEarned ? u("em", { children: `${plain.format(eog.missionsXpEarned)} ${t("pgMissionsXp")}` }) : null
		] }, "xp") : null,
		tier ? u("li", { children: [
			u("small", { children: t("pgRanked") }),
			u("b", {
				class: "rlc-rank",
				children: [u("img", {
					src: crestUrl(lp.tier),
					alt: ""
				}), `${tier} ${lp.leaguePoints ?? 0} ${t("lp")}`]
			}),
			u("span", {
				class: "rlc-pg-delta",
				"data-sign": delta < 0 ? "down" : "up",
				children: `${n.format(delta)} ${t("lp")}`
			}),
			u("span", {
				class: "rlc-pg-meter",
				children: u("i", { style: { width: pct(lp.leaguePoints ?? 0, 100) } })
			})
		] }, "lp") : rankedQueueOf(queueId) ? u("li", { children: [u("small", { children: t("pgRanked") }), u(Rank, {
			puuid,
			queue: rankedQueueOf(queueId)
		})] }, "lp") : null,
		mastery?.level ? u("li", { children: [
			u("small", { children: t("pgMastery") }),
			u("b", { children: `${t("level")} ${mastery.level}${mastery.grade ? ` · ${mastery.grade}` : ""}` }),
			u("span", {
				class: "rlc-pg-delta",
				children: `+${plain.format(gained)} ${t("pgPoints")}`
			}),
			mastery.hasLeveledUp ? u("em", { children: t("pgLevelUp") }) : u("span", {
				class: "rlc-pg-meter",
				children: u("i", { style: { width: pct(before + gained, before + gained + (mastery.pointsUntilNextLevelAfterGame ?? 0)) } })
			})
		] }, "mastery") : null,
		honors.length ? u("li", {
			class: "rlc-pg-honors",
			children: [u("small", { children: t("pgHonoredBy").replace("{n}", String(honors.length)) }), u("ul", { children: honors.map((h) => u("li", {
				"data-team": h.enemy ? "enemy" : "ally",
				children: [
					icon(h.icon, "rlc-md-mini", h.name),
					u("span", { children: h.name }),
					h.enemy ? u("em", { children: t("pgHonorEnemy") }) : null
				]
			}, h.key)) })]
		}, "honor") : null
	].filter(Boolean);
	return rows.length ? u("ol", {
		class: "rlc-pg-progress",
		children: rows
	}) : null;
}
var KEYS, cs, ratio, METRICS, placeOf, GIVE_UP_MS;
function init_PostGame() {
	return (init_PostGame = __esmMin((() => {
		init_Report();
		init_ReplayButton();
		init_hooks();
		init_i18n();
		init_request();
		init_Rank();
		init_useAction();
		init_format();
		init_data();
		init_Profile();
		init_MatchCharts();
		init_Loader();
		init_FieldReport();
		init_jsxRuntime();
		KEYS = {
			kills: "CHAMPIONS_KILLED",
			deaths: "NUM_DEATHS",
			assists: "ASSISTS",
			totalMinionsKilled: "MINIONS_KILLED",
			neutralMinionsKilled: "NEUTRAL_MINIONS_KILLED",
			goldEarned: "GOLD_EARNED",
			totalDamageDealtToChampions: "TOTAL_DAMAGE_DEALT_TO_CHAMPIONS",
			visionScore: "VISION_SCORE",
			champLevel: "LEVEL",
			perk0: "PERK0",
			perkSubStyle: "PERK_SUB_STYLE"
		};
		cs = (p) => num$1(p, "totalMinionsKilled") + num$1(p, "neutralMinionsKilled");
		ratio = (p) => (num$1(p, "kills") + num$1(p, "assists")) / Math.max(1, num$1(p, "deaths"));
		METRICS = [
			["kda", ratio],
			["farm", cs],
			["damage", (p) => num$1(p, "totalDamageDealtToChampions")],
			["vision", (p) => num$1(p, "visionScore")]
		];
		placeOf = (all, p, f) => all.filter((o) => f(o) > f(p)).length + 1;
		GIVE_UP_MS = 8e3;
	})))();
}

init_PostGame();
export { PostGame };