import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { h as init_hooks, l as A, m as d, n as u, t as init_jsxRuntime } from "./vendor.js";
import { d as request, u as init_request } from "./lcu.js";
import { A as Rank, F as init_useAction, I as useAction, L as Loader, M as init_Rank, N as rankedQueueOf, R as init_Loader, j as crestUrl } from "./ui.js";
import { f as num, g as tierLabel, h as playerName, n as init_ReplayButton, o as init_data, p as ordinal, s as kda, t as ReplayButton, u as mine } from "./screens-profile.js";
import { B as Safe, V as init_Boundary } from "./shell.js";
import { _ as init_format, g as formatClock } from "./screens-lobby.js";
import { a as useFetched, c as init_MatchCharts, d as PlayerMenu, f as ReportDialog, i as init_Profile, l as FieldReport, m as useReported, o as useIcons, p as init_Report, r as icon, s as MatchCharts, t as Board, u as init_FieldReport } from "./Profile.js";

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
					u(Safe, { children: u(FieldReport, {}) })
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
		["pgTopDamage", top(all, (p) => num(p, "totalDamageDealtToChampions"))],
		["pgTopGold", top(all, (p) => num(p, "goldEarned"))],
		["pgTopVision", top(all, (p) => num(p, "visionScore"))]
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
		init_Boundary();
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
		cs = (p) => num(p, "totalMinionsKilled") + num(p, "neutralMinionsKilled");
		ratio = (p) => (num(p, "kills") + num(p, "assists")) / Math.max(1, num(p, "deaths"));
		METRICS = [
			["kda", ratio],
			["farm", cs],
			["damage", (p) => num(p, "totalDamageDealtToChampions")],
			["vision", (p) => num(p, "visionScore")]
		];
		placeOf = (all, p, f) => all.filter((o) => f(o) > f(p)).length + 1;
		GIVE_UP_MS = 8e3;
	})))();
}

init_PostGame();
export { PostGame };