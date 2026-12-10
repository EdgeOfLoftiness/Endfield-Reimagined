import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { h as init_hooks, l as A, m as d, n as u, t as init_jsxRuntime } from "./vendor.js";
import { d as request, u as init_request } from "./lcu.js";
import { F as init_useAction, I as useAction, L as Loader, R as init_Loader } from "./ui.js";

function Honor({ lcu }) {
	const ballot = lcu.honorBallot.value.data;
	const [done, setDone] = d(false);
	const [voted, setVoted] = d([]);
	const allies = ballot?.eligibleAllies ?? [];
	const opponents = ballot?.eligibleOpponents ?? [];
	const given = [...new Set([...(ballot?.honoredPlayers ?? []).map((h) => h.recipientPuuid), ...voted])];
	const left = Math.max(0, (ballot?.votePool?.votes ?? 1) - given.length);
	const honor = useAction(async (p) => {
		await request("POST", "/lol-honor/v1/honor", {
			recipientPuuid: p.puuid,
			honorType: "HEART"
		});
		setVoted((v) => [...v, p.puuid]);
	});
	A(() => {
		if (!ballot || done || !given.length || left > 0) return;
		const id = setTimeout(() => {
			setDone(true);
			submit();
		}, 800);
		return () => clearTimeout(id);
	}, [
		!!ballot,
		done,
		given.length,
		left
	]);
	const [noBallot, setNoBallot] = d(false);
	A(() => {
		if (ballot) return;
		const id = setTimeout(() => setNoBallot(true), NO_BALLOT_MS);
		return () => clearTimeout(id);
	}, [!!ballot]);
	const nobody = ballot ? !allies.length && !opponents.length : noBallot;
	A(() => {
		if (nobody) completeStep("honor-vote");
	}, [nobody]);
	useStuckSteps(nobody || done);
	const row = (title, players, side) => players.length ? u("div", {
		class: "rlc-honor-team",
		"data-side": side,
		children: [u("h3", { children: t(title) }), u("div", {
			class: "rlc-honor-cards",
			children: players.map((p) => u(HonorCard, {
				player: p,
				name: lcu.name,
				voted: given.includes(p.puuid),
				disabled: honor.pending || !given.includes(p.puuid) && left === 0,
				onHonor: () => honor.run(p)
			}, p.puuid))
		})]
	}) : null;
	if (!ballot || done || nobody) return u("section", {
		class: "rlc-honor",
		children: u(Loader, { label: t("honorWaiting") })
	});
	return u("section", {
		class: "rlc-honor",
		children: [
			u("h2", { children: t("honorTitle") }),
			u("p", {
				class: "rlc-honor-votes",
				children: t("honorVotesLeft").replace("{n}", String(left))
			}),
			row("honorAllies", allies, "ally"),
			row("honorEnemies", opponents, "enemy"),
			u("button", {
				type: "button",
				class: "rlc-button",
				onClick: () => {
					setDone(true);
					submit();
				},
				children: t(given.length ? "honorDone" : "skip")
			})
		]
	});
}
function HonorCard({ player, name, voted, disabled, onHonor }) {
	const [found, setFound] = d(null);
	A(() => {
		if (player.summonerName || !player.puuid) return;
		let live = true;
		name(player.puuid).then((n) => live && setFound(n));
		return () => void (live = false);
	}, [
		player.puuid,
		player.summonerName,
		name
	]);
	return u("button", {
		type: "button",
		class: "rlc-honor-card",
		"data-voted": voted ? "true" : void 0,
		disabled: disabled || voted,
		style: player.skinSplashPath ? { backgroundImage: `url("${player.skinSplashPath}")` } : void 0,
		onClick: onHonor,
		children: [u("strong", { children: player.summonerName || found || "" }), u("span", { children: player.championName })]
	});
}
function useStuckSteps(honorDone) {
	A(() => {
		let last = "";
		let since = Date.now();
		const tick = async () => {
			const r = await fetch("/lol-pre-end-of-game/v1/currentSequenceEvent").catch(() => null);
			const name = (r?.ok ? await r.json().catch(() => null) : null)?.name ?? "";
			if (name !== last) {
				last = name;
				since = Date.now();
				return;
			}
			if (name && (name !== "honor-vote" || honorDone) && Date.now() - since >= 3e3) {
				since = Date.now();
				await completeStep(name);
			}
		};
		tick();
		const id = setInterval(() => void tick(), 1e3);
		return () => clearInterval(id);
	}, [honorDone]);
}
var completeStep, STUCK_MS, NO_BALLOT_MS, AFTER_VOTE_MS, submit;
function init_Honor() {
	return (init_Honor = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_Loader();
		init_useAction();
		init_jsxRuntime();
		completeStep = (name) => fetch(`/lol-pre-end-of-game/v1/complete/${encodeURIComponent(name)}`, { method: "POST" }).catch(() => void 0);
		STUCK_MS = 3e3;
		NO_BALLOT_MS = 2e3;
		AFTER_VOTE_MS = 800;
		submit = () => request("POST", "/lol-honor/v1/ballot").catch(() => void 0).then(() => completeStep("honor-vote"));
	})))();
}

export { init_Honor as n, Honor as t };