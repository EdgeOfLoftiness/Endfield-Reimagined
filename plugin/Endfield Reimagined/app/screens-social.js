import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { S as init_preact, c as y, f as T, h as init_hooks, l as A, m as d, n as u, o as init_signals_core_module, r as init_signals_module, t as init_jsxRuntime, w as x } from "./vendor.js";
import { d as request, u as init_request } from "./lcu.js";
import { A as Rank, F as init_useAction, I as useAction, M as init_Rank, N as rankedQueueOf, d as init_RoleIcon, j as crestUrl, m as useDecoded, p as init_useDecoded, u as RoleIcon } from "./ui.js";
import { g as tierLabel, i as getJson, o as init_data } from "./screens-profile.js";
import { Ct as writeSetting, St as readSetting, X as playChatSound, q as init_sound, xt as init_storage } from "./shell.js";
import { _ as chooseAvailability, v as init_appearOffline } from "./plugins.js";
import { _ as init_format, g as formatClock, h as leaveLobby, m as init_leave } from "./screens-lobby.js";
import { c as useSpeakers, i as mutedPlayers, r as mutedMessage, s as init_chatSeats, t as init_muted } from "./screens-champselect.js";

function presenceOf(f) {
	if (f.availability === "dnd") return "playing";
	if (f.availability === "chat") return "online";
	if (f.availability === "away") return "away";
	if (f.availability === "mobile") return "mobile";
	if (f.discordOnlineStatus === "online") return "discord";
	return "offline";
}
function queueName(lcu, lol) {
	const id = Number(lol?.queueId);
	return (id > 0 ? lcu.queues.value.data?.find((x) => x.id === id) : void 0)?.name || (lol?.gameMode ? t(`colMode_${lol.gameMode}`) || "" : "");
}
function openParty(f, mine) {
	let pty;
	try {
		pty = JSON.parse(f.lol?.pty ?? "");
	} catch {
		return null;
	}
	const full = (pty.summonerPuuids?.length ?? 0) >= (pty.maxPlayers ?? Infinity);
	return pty.isPartyOpen && pty.partyId && pty.partyId !== mine && !full ? pty.partyId : null;
}
function activityKey(f) {
	const s = f.lol?.gameStatus ?? "";
	if (s === "inGame") return "inGame";
	if (s === "championSelect") return "socChampSelect";
	if (s === "inQueue") return "socInQueue";
	if (s === "spectating") return "socSpectating";
	if (s.startsWith("hosting_")) return "socInLobby";
	return null;
}
function activityLine(lcu, f) {
	const p = presenceOf(f);
	const key = p === "playing" || p === "online" ? activityKey(f) : null;
	if (key) {
		const q = queueName(lcu, f.lol);
		return q ? `${t(key)} · ${q}` : t(key);
	}
	if (p === "online" || p === "away") return f.statusMessage || t(PRESENCE_KEY[p]);
	return t(PRESENCE_KEY[p]);
}
function sinceText(ms, now = Date.now()) {
	const s = Math.round((ms - now) / 1e3);
	const rtf = new Intl.RelativeTimeFormat(locale(), { numeric: "auto" });
	for (const [unit, size] of [
		["day", 86400],
		["hour", 3600],
		["minute", 60]
	]) if (Math.abs(s) >= size) return rtf.format(Math.round(s / size), unit);
	return rtf.format(0, "minute");
}
function useChampion(lcu, id) {
	const [c, setC] = d(null);
	A(() => {
		setC(null);
		if (!id) return;
		let live = true;
		lcu.game.champions().then((m) => live && setC(m.get(id) ?? null));
		return () => {
			live = false;
		};
	}, [id]);
	return c;
}
function useBanner(lcu, puuid) {
	const [url, setUrl] = d(null);
	A(() => {
		setUrl(null);
		if (!puuid) return;
		let live = true;
		lcu.profile(puuid).then((pr) => pr?.backgroundSkinId ? lcu.game.splash(pr.backgroundSkinId) : null).then((u) => live && setUrl(u)).catch(() => {});
		return () => void (live = false);
	}, [puuid]);
	return useDecoded(url);
}
function useElapsed(start) {
	const [now, setNow] = d(Date.now());
	A(() => {
		if (!start) return;
		const id = setInterval(() => setNow(Date.now()), 1e3);
		return () => clearInterval(id);
	}, [start]);
	return start ? formatClock((now - start) / 1e3) : "";
}
function FriendCard({ lcu, friend: f, top }) {
	const p = presenceOf(f);
	const lol = f.lol ?? {};
	const key = p === "playing" || p === "online" ? activityKey(f) : null;
	const inGame = lol.gameStatus === "inGame";
	const champ = useChampion(lcu, inGame ? Number(lol.championId) : 0);
	const elapsed = useElapsed(inGame ? Number(lol.timeStamp) || 0 : 0);
	const queue = key ? queueName(lcu, lol) : "";
	const ranked = rankedQueueOf(Number(lol.queueId));
	const soloLabel = tierLabel(lol.rankedLeagueTier, lol.rankedLeagueDivision);
	const lastSeen = p === "offline" ? Number(f.lastSeenOnlineTimestamp) : 0;
	const banner = useBanner(lcu, f.puuid);
	return u("div", {
		class: "rlc-fcard",
		role: "tooltip",
		style: { top: `${top}px` },
		"data-group": p,
		children: [
			banner ? u("div", {
				class: "rlc-fcard-banner",
				"aria-hidden": "true",
				style: { backgroundImage: `url("${banner}")` }
			}) : null,
			u("div", {
				class: "rlc-fcard-head",
				children: [u("span", {
					class: "rlc-fcard-icon",
					children: f.icon ? u("img", {
						src: profileIcon(f.icon),
						alt: ""
					}) : null
				}), u("span", {
					class: "rlc-fcard-id",
					children: [u("strong", { children: [friendName(f), f.gameTag ? u("small", { children: ["#", f.gameTag] }) : null] }), lol.level ? u("small", { children: `${t("level")} ${lol.level}` }) : null]
				})]
			}),
			f.statusMessage ? u("p", {
				class: "rlc-fcard-msg",
				children: f.statusMessage
			}) : null,
			u("div", {
				class: "rlc-fcard-state",
				children: [
					u("i", { class: "rlc-fcard-dot" }),
					u("span", { children: key ? t(key) : t(PRESENCE_KEY[p]) }),
					queue ? u("span", {
						class: "rlc-fcard-queue",
						children: queue
					}) : null
				]
			}),
			inGame && (champ || elapsed) ? u("div", {
				class: "rlc-fcard-game",
				children: [
					champ?.icon ? u("img", {
						src: champ.icon,
						alt: ""
					}) : null,
					u("span", { children: champ?.name ?? "" }),
					elapsed ? u("time", { children: elapsed }) : null
				]
			}) : null,
			lastSeen > 0 ? u("p", {
				class: "rlc-fcard-seen",
				children: `${t("socLastSeen")} ${sinceText(lastSeen)}`
			}) : null,
			ranked ? u(Rank, {
				puuid: f.puuid,
				queue: ranked
			}) : soloLabel ? u("span", {
				class: "rlc-rank",
				children: [u("img", {
					src: crestUrl(lol.rankedLeagueTier),
					alt: ""
				}), u("span", { children: `${t("rankedSolo")} • ${soloLabel}` })]
			}) : null
		]
	});
}
var profileIcon, PRESENCE_ORDER, PRESENCE_KEY, isActive, friendName;
function init_FriendCard() {
	return (init_FriendCard = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_Rank();
		init_format();
		init_data();
		init_useDecoded();
		init_jsxRuntime();
		profileIcon = (id) => id ? `/lol-game-data/assets/v1/profile-icons/${id}.jpg` : "";
		PRESENCE_ORDER = [
			"playing",
			"online",
			"away",
			"mobile",
			"discord",
			"offline"
		];
		PRESENCE_KEY = {
			playing: "groupPlaying",
			online: "statusOnline",
			away: "statusAway",
			mobile: "statusMobile",
			discord: "statusDiscord",
			offline: "groupOffline"
		};
		isActive = (p) => p === "playing" || p === "online" || p === "away";
		friendName = (f) => f.gameName || f.name || "";
	})))();
}

function spectateBody(f) {
	const lol = f.lol ?? {};
	const status = lol.gameStatus;
	if (status !== "inGame" && status !== "spectating") return null;
	const key = lol.spectatorKey ?? "";
	if (!key || lol.isObservable === "NONE") return null;
	const relay = status === "spectating";
	const puuid = (relay ? lol.spectatingTargetPuuid : lol.puuid || f.puuid) ?? "";
	if (!puuid) return null;
	return {
		dropInSpectateGameId: (relay ? lol.dropInSpectateGameId : f.name) ?? "",
		gameQueueType: lol.gameQueueType ?? "",
		allowObserveMode: lol.isObservable || "ALL",
		puuid,
		spectatorKey: key
	};
}
async function call(fetcher, method, path, body) {
	const attempt = (async () => {
		try {
			const r = await fetcher(path, body === void 0 ? { method } : {
				method,
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body)
			});
			const text = await r.text().catch(() => "");
			let data = null;
			try {
				data = text ? JSON.parse(text) : null;
			} catch {
				data = null;
			}
			return {
				ok: r.ok,
				data,
				lost: false
			};
		} catch {
			return {
				ok: false,
				data: null,
				lost: false
			};
		}
	})();
	let timer;
	const timeout = new Promise((resolve) => {
		timer = setTimeout(() => resolve({
			ok: false,
			data: null,
			lost: true
		}), SPECTATE.requestMs);
	});
	const reply = await Promise.race([attempt, timeout]);
	clearTimeout(timer);
	return reply;
}
function untilPhase(lcu, ms, stop, decide) {
	return new Promise((resolve) => {
		let settled = false;
		let unsubscribe = null;
		const finish = (r) => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			stop.removeEventListener("abort", aborted);
			unsubscribe?.();
			resolve(r);
		};
		const aborted = () => finish("timeout");
		const timer = setTimeout(() => finish("timeout"), ms);
		stop.addEventListener("abort", aborted);
		unsubscribe = lcu.gameflowPhase.subscribe((s) => {
			const r = decide(s.data ?? "");
			if (r) finish(r);
		});
		if (settled) unsubscribe();
	});
}
function watchSpectateEntry(lcu) {
	let prev = lcu.gameflowPhase.peek().data ?? "";
	return lcu.gameflowPhase.subscribe((state) => {
		const phase = state.data ?? "";
		if (!phase || phase === prev) return;
		if (phase === "ChampSelect") spectateEntry.value = prev === "None";
		else spectateEntry.value = false;
		prev = phase;
	});
}
function spectatorSession(lcu, session) {
	if (session.isSpectating === true) return true;
	const step = watchJob.value?.step;
	if (step === "loading" || step === "delay" || spectateEntry.value) return true;
	return !session.myTeam.some((c) => c.cellId === session.localPlayerCellId) && session.myTeam.length + session.theirTeam.length > 0 && phaseOf(lcu) === "ChampSelect";
}
function cancelWatch() {
	current?.abort();
	current = null;
	last = null;
	clearTimeout(clearTimer);
	watchJob.value = null;
}
async function watchFriend(lcu, f, fetcher = (u, i) => fetch(u, i)) {
	const running = watchJob.value;
	if (current && running && IN_FLIGHT.has(running.step)) return running.step;
	cancelWatch();
	const ctl = new AbortController();
	current = ctl;
	const stop = ctl.signal;
	last = {
		lcu,
		friend: f,
		fetcher
	};
	const job = {
		id: f.id,
		name: friendName(f),
		puuid: f.puuid,
		step: "checking",
		tries: 0
	};
	const set = (step) => {
		if (stop.aborted) return step;
		job.step = step;
		watchJob.value = { ...job };
		if (FINAL.has(step)) {
			current = null;
			if (!STICKY.has(step)) clearTimer = setTimeout(() => {
				if (watchJob.value?.id === job.id && watchJob.value.step === step) watchJob.value = null;
			}, SPECTATE.doneMs);
		}
		return step;
	};
	set("checking");
	const deadline = Date.now() + SPECTATE.giveUpMs;
	let friend = f;
	let refused = 0;
	let odd = 0;
	while (!stop.aborted) {
		if (spectatingNow(lcu)) return set("already");
		if (phaseOf(lcu) === "Lobby") return set("lobby");
		if (BUSY.has(phaseOf(lcu))) return set("busy");
		const fresh = await call(fetcher, "GET", `/lol-chat/v1/friends/${encodeURIComponent(f.id)}`);
		if (stop.aborted) break;
		if (fresh.ok && fresh.data) friend = fresh.data;
		const body = spectateBody(friend);
		if (!body) return set("ended");
		const open = await call(fetcher, "GET", `/lol-spectator/v3/buddy/can-spectate/${encodeURIComponent(friend.puuid)}/${encodeURIComponent(body.spectatorKey)}`);
		if (stop.aborted) break;
		if (open.ok && open.data?.availableForWatching === false) {
			refused += 1;
			if (refused >= SPECTATE.closedTries) return set("closed");
		} else {
			set("launching");
			const launch = await call(fetcher, "POST", "/lol-spectator/v1/spectate/launch", body);
			if (stop.aborted) break;
			const said = launch.data?.message ?? "";
			if (!launch.ok && IN_FLOW.test(said)) return set(phaseOf(lcu) === "Lobby" ? "lobby" : "busy");
			if (!launch.ok && !launch.lost && !NOT_FOUND.test(said) && ++odd >= SPECTATE.oddTries) return set("failed");
			if (launch.ok || launch.lost) {
				set("loading");
				let result = await untilPhase(lcu, SPECTATE.loadMs, stop, afterLaunch);
				if (stop.aborted) break;
				const delayed = result === "delayed";
				if (delayed) {
					set("delay");
					result = await untilPhase(lcu, SPECTATE.delayMs, stop, afterDelay);
					if (stop.aborted) break;
				}
				if (result === "started") return set("watching");
				if (result === "failed") {
					if (phaseOf(lcu) === "FailedToLaunch") await call(fetcher, "POST", "/lol-gameflow/v1/ack-failed-to-launch");
					return set("failed");
				}
				if (delayed) return set("failed");
			}
		}
		if (Date.now() + SPECTATE.retryMs > deadline) return set("failed");
		job.tries += 1;
		set("waiting");
		await pause(SPECTATE.retryMs, stop);
	}
	return job.step;
}
async function leaveLobbyAndWatch() {
	const run = last;
	if (!run) return null;
	cancelWatch();
	await leaveLobby(run.lcu, run.fetcher);
	return watchFriend(run.lcu, run.friend, run.fetcher);
}
async function leaveSpectate(lcu, fetcher = (u, i) => fetch(u, i)) {
	cancelWatch();
	const stop = new AbortController().signal;
	for (const path of EXITS) {
		if (lcu.gameflowPhase.value.data !== "ChampSelect") return true;
		await call(fetcher, "POST", path);
		if (await untilPhase(lcu, SPECTATE.leaveMs, stop, (p) => p === "ChampSelect" || p === "" ? null : "left") === "left") return true;
	}
	return false;
}
var SPECTATE, watchJob, BUSY, STARTED, BROKEN, FINAL, STICKY, IN_FLOW, NOT_FOUND, IN_FLIGHT, canWatch, pause, afterLaunch, afterDelay, phaseOf, spectateEntry, spectatingNow, current, last, clearTimer, EXITS;
function init_spectate() {
	return (init_spectate = __esmMin((() => {
		init_signals_module();
		init_FriendCard();
		init_leave();
		SPECTATE = {
			retryMs: 8e3,
			giveUpMs: 3e5,
			loadMs: 4e4,
			delayMs: 42e4,
			requestMs: 1e4,
			closedTries: 3,
			oddTries: 3,
			doneMs: 6e3,
			leaveMs: 2500
		};
		watchJob = y(null);
		BUSY = new Set([
			"Matchmaking",
			"ReadyCheck",
			"ChampSelect",
			"GameStart",
			"InProgress",
			"Reconnect",
			"WaitingForStats",
			"PreEndOfGame",
			"CheckedIntoTournament"
		]);
		STARTED = new Set(["GameStart", "InProgress"]);
		BROKEN = new Set(["FailedToLaunch", "TerminatedInError"]);
		FINAL = new Set([
			"watching",
			"ended",
			"busy",
			"lobby",
			"already",
			"closed",
			"failed"
		]);
		STICKY = new Set(["lobby"]);
		IN_FLOW = /already in gameflow/i;
		NOT_FOUND = /not ?found|404/i;
		IN_FLIGHT = new Set([
			"launching",
			"loading",
			"delay"
		]);
		canWatch = (f) => spectateBody(f) !== null;
		pause = (ms, stop) => new Promise((resolve) => {
			if (stop.aborted) return resolve();
			const done = () => {
				clearTimeout(timer);
				stop.removeEventListener("abort", done);
				resolve();
			};
			const timer = setTimeout(done, ms);
			stop.addEventListener("abort", done);
		});
		afterLaunch = (p) => STARTED.has(p) ? "started" : BROKEN.has(p) ? "failed" : p === "ChampSelect" ? "delayed" : null;
		afterDelay = (p) => STARTED.has(p) ? "started" : BROKEN.has(p) ? "failed" : p === "ChampSelect" || p === "" ? null : "left";
		phaseOf = (lcu) => lcu.gameflowPhase.value.data ?? "";
		spectateEntry = y(false);
		spectatingNow = (lcu) => lcu.spectating.value.data === true || lcu.gameflowPhase.value.data === "ChampSelect" && lcu.champSelect.value.data?.isSpectating === true;
		current = null;
		last = null;
		;
		EXITS = ["/lol-gameflow/v1/spectate/quit", "/lol-lobby/v1/lobby/custom/cancel-champ-select"];
	})))();
}

function useConversation(lcu, id) {
	const [messages, setMessages] = d([]);
	A(() => {
		setMessages([]);
		if (!id) return;
		let live = true;
		const add = (m) => setMessages((prev) => prev.some((x) => x.id === m.id) ? prev : [...prev, m]);
		getJson(base(id)).then((list) => live && setMessages((prev) => [...list ?? [], ...prev.filter((p) => !(list ?? []).some((l) => l.id === p.id))]));
		const prefixes = [`/lol-chat/v1/conversations/${id}/messages/`, `${base(id)}/`];
		const offs = [...new Set(prefixes)].map((p) => lcu.events.onPrefix(p, (_uri, eventType, data) => {
			if (live && eventType === "Create" && data && typeof data === "object") add(data);
		}));
		return () => {
			live = false;
			offs.forEach((off) => off());
		};
	}, [id, lcu]);
	return messages;
}
function messageTime(iso, now = new Date()) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	const hour = d.toLocaleTimeString(locale(), {
		hour: "2-digit",
		minute: "2-digit"
	});
	return d.toDateString() === now.toDateString() ? hour : `${d.toLocaleDateString(locale(), {
		day: "2-digit",
		month: "2-digit"
	})} ${hour}`;
}
function useAuthors(lcu, conversationId, messages) {
	const [names, setNames] = d({});
	const asked = T(new Set());
	const put = (k, n) => k && n && setNames((prev) => prev[k] ? prev : {
		...prev,
		[k]: n
	});
	A(() => {
		let live = true;
		getJson(`/lol-chat/v1/conversations/${encodeURIComponent(conversationId)}/participants`).then((list) => {
			if (!live) return;
			for (const p of list ?? []) {
				put(p.puuid, p.gameName);
				put(p.id, p.gameName);
			}
		});
		return () => void (live = false);
	}, [conversationId]);
	const friends = lcu.friends.value.data ?? [];
	const known = (m) => friends.find((f) => m.fromPuuid && f.puuid === m.fromPuuid || m.fromId && f.id === m.fromId)?.gameName || names[authorKey(m)] || (m.fromId ? names[m.fromId] : "") || "";
	A(() => {
		for (const m of messages) {
			const puuid = m.fromPuuid;
			if (!puuid || asked.current.has(puuid) || known(m)) continue;
			asked.current.add(puuid);
			lcu.name(puuid).then((n) => put(puuid, n));
		}
	}, [messages, names]);
	return (m) => known(m) || t("socPlayer");
}
function useChatSound(lcu, visibleId) {
	const visible = T(visibleId);
	visible.current = visibleId;
	A(() => {
		const prefix = "/lol-chat/v1/conversations/";
		const heard = new Set();
		return lcu.events.onPrefix(prefix, (uri, eventType, data) => {
			const [rawId, msgId] = uri.slice(27).split("/messages/");
			if (eventType !== "Create" || !rawId || !msgId || !data || typeof data !== "object") return;
			const m = data;
			const id = decodeURIComponent(rawId);
			if (heard.has(`${id}/${m.id ?? msgId}`)) return;
			heard.add(`${id}/${m.id ?? msgId}`);
			if (m.type !== "chat" && m.type !== "groupchat" || m.isHistorical) return;
			const me = lcu.chatMe.peek().data;
			if (me && (m.fromPuuid && m.fromPuuid === me.puuid || m.fromId && m.fromId === me.id || m.fromPid && m.fromPid === me.pid)) return;
			const echo = sent.get(id);
			if (echo && echo.body === m.body && Date.now() - echo.at < SENT_ECHO_MS) return;
			if (id === visible.current && document.hasFocus()) return;
			playChatSound(lcu.audioSettings.peek().data?.data);
		});
	}, [lcu]);
}
function useActiveConversation(id) {
	A(() => {
		opened.push(id);
		setActive(id);
		return () => {
			opened.splice(opened.lastIndexOf(id), 1);
			setActive(opened[opened.length - 1]);
		};
	}, [id]);
}
function roomNotice(lcu, roomId, body) {
	const room = roomId ? lcu.conversations.peek().data?.find((c) => c.id.startsWith(roomId)) : void 0;
	if (!room) return false;
	fetch(base(room.id), {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			body,
			type: "celebration"
		})
	}).catch(() => {});
	return true;
}
function ChatBody({ lcu, conversationId, compact = false, speaker, hide }) {
	const messages = useConversation(lcu, conversationId);
	useActiveConversation(conversationId);
	const me = lcu.chatMe.value.data?.puuid;
	const author = useAuthors(lcu, conversationId, messages);
	const isChat = (m) => m?.type === "chat" || m?.type === "groupchat";
	const ownEntry = (m) => m.type === "system" && m.body === "joined_room" && !!me && m.fromPuuid === me;
	const shown = messages.filter((m) => !ownEntry(m) && !(hide && isChat(m) && m.fromPuuid !== me && hide(m)));
	const [draft, setDraft] = d("");
	const list = T(null);
	const stick = T(true);
	const seen = T(0);
	const [unseen, setUnseen] = d(0);
	const send = useAction(async (body) => {
		sent.set(conversationId, {
			body,
			at: Date.now()
		});
		await request("POST", base(conversationId), {
			body,
			type: "chat"
		});
		setDraft("");
	});
	const toBottom = () => {
		const el = list.current;
		if (el) el.scrollTop = el.scrollHeight;
		stick.current = true;
		setUnseen(0);
	};
	const onScroll = () => {
		const el = list.current;
		if (!el) return;
		stick.current = el.scrollHeight - el.scrollTop - el.clientHeight <= 32;
		if (stick.current) setUnseen(0);
	};
	A(() => {
		stick.current = true;
		seen.current = 0;
		setUnseen(0);
	}, [conversationId]);
	A(() => {
		const added = shown.slice(seen.current);
		seen.current = shown.length;
		if (!added.length) return;
		const mineLast = !!me && added[added.length - 1]?.fromPuuid === me;
		if (stick.current || mineLast) toBottom();
		else setUnseen((n) => n + added.filter(isChat).length);
	}, [shown.length]);
	return u("div", {
		class: "rlc-chat-body",
		"data-compact": compact ? "true" : void 0,
		children: [
			u("div", {
				class: "rlc-chat-msgs",
				ref: list,
				onScroll,
				children: shown.map((m, i) => {
					const mine = !!me && m.fromPuuid === me;
					const first = isChat(m) && (compact || !(isChat(shown[i - 1]) && authorKey(shown[i - 1]) === authorKey(m)));
					const seat = first && !mine && speaker ? speaker(m) : null;
					return u("div", {
						class: "rlc-chat-msg",
						"data-mine": mine ? "true" : void 0,
						"data-system": isChat(m) ? void 0 : "true",
						"data-event": m.type === "system" ? m.body : void 0,
						"data-first": first ? "true" : void 0,
						children: [
							first ? u("span", {
								class: "rlc-chat-author",
								"data-seat": seat ? "true" : void 0,
								title: seat?.title,
								children: mine ? t("socYou") : seat ? u(x, { children: [seat.role ? u(RoleIcon, { role: seat.role }) : null, seat.label] }) : author(m)
							}) : null,
							u("span", {
								class: "rlc-chat-text",
								children: m.type === "system" ? systemText(m.body, (speaker && !mine ? speaker(m)?.label : "") || author(m)) : m.body
							}),
							u("small", { children: messageTime(m.timestamp) })
						]
					}, m.id);
				})
			}),
			unseen > 0 ? u("button", {
				type: "button",
				class: "rlc-chat-unseen",
				onClick: toBottom,
				children: `${unseen} ${t(unseen === 1 ? "chatNewOne" : "chatNewMany")} ↓`
			}) : null,
			u("input", {
				class: "rlc-input rlc-chat-input",
				placeholder: t("typeMessage"),
				"aria-label": t("typeMessage"),
				value: draft,
				maxLength: 500,
				onInput: (e) => setDraft(e.currentTarget.value),
				onKeyDown: (e) => {
					if (e.key === "Enter" && draft.trim() && !send.pending) send.run(draft.trim());
					if (e.key === "Escape") e.currentTarget.blur();
				}
			})
		]
	});
}
function ChatWindow({ lcu, conversationId, title, onClose }) {
	return u("section", {
		class: "rlc-chat-window",
		"aria-label": title,
		children: [u("header", { children: [u("strong", { children: title }), u("button", {
			type: "button",
			class: "rlc-winbtn",
			"aria-label": t("closeChat"),
			onClick: onClose,
			children: "✕"
		})] }), u(ChatBody, {
			lcu,
			conversationId
		})]
	});
}
function recentConversations(lcu) {
	const friends = lcu.friends.value.data ?? [];
	return (lcu.conversations.value.data ?? []).filter((c) => c.type === "chat").sort((a, b) => (b.lastMessage?.timestamp ?? "").localeCompare(a.lastMessage?.timestamp ?? "")).map((c) => ({
		id: c.id,
		title: conversationTitle(lcu, c.id),
		preview: c.lastMessage?.body ?? "",
		unread: c.unreadMessageCount ?? 0,
		muted: c.isMuted,
		icon: friends.find((f) => f.id === c.id)?.icon
	}));
}
function ChatDock({ lcu, open, active, onActivate, onClose }) {
	const list = recentConversations(lcu);
	useChatSound(lcu, open ? active : null);
	if (active && !list.some((c) => c.id === active)) list.unshift({
		id: active,
		title: conversationTitle(lcu, active),
		preview: "",
		unread: 0
	});
	const dock = T(null);
	const close = T(onClose);
	close.current = onClose;
	A(() => {
		if (!open) return;
		const outside = (e) => {
			const el = e.target;
			if (el && !dock.current?.contains(el) && !el.closest?.(".rlc-rc")) close.current();
		};
		document.addEventListener("pointerdown", outside, true);
		return () => document.removeEventListener("pointerdown", outside, true);
	}, [open]);
	return u("section", {
		ref: dock,
		class: "rlc-chat-dock",
		"data-open": open ? "true" : void 0,
		"aria-hidden": open ? void 0 : "true",
		"aria-label": t("chatRecent"),
		children: [u("div", {
			class: "rlc-chat-list",
			children: [u("header", { children: u("strong", { children: t("chatRecent") }) }), u("div", {
				class: "rlc-chat-items",
				children: list.length ? list.map((c) => u("div", {
					class: "rlc-chat-row",
					children: [u("button", {
						type: "button",
						class: "rlc-chat-item",
						"aria-pressed": c.id === active,
						"data-unread": c.unread > 0 && c.id !== active ? "true" : void 0,
						onClick: () => onActivate(c.id === active ? null : c.id),
						children: [u("span", {
							class: "rlc-rc-avatar",
							"data-group": "none",
							children: c.icon ? u("img", {
								src: profileIcon(c.icon),
								alt: ""
							}) : null
						}), u("span", {
							class: "rlc-chat-item-text",
							children: [u("b", { children: c.title }), u("small", { children: c.preview })]
						})]
					}), c.muted || !c.unread ? u("button", {
						type: "button",
						class: "rlc-chat-remove",
						"aria-label": `${t("chatRemove")}: ${c.title}`,
						title: t("chatRemove"),
						onClick: () => {
							if (c.id === active) onActivate(null);
							removeConversation(c.id).catch((e) => console.error("[rlc]", e));
						},
						children: "×"
					}) : null]
				}, c.id)) : u("p", {
					class: "rlc-muted rlc-chat-empty",
					children: t("chatNoConversations")
				})
			})]
		}), open && active ? u(ChatWindow, {
			lcu,
			conversationId: active,
			title: conversationTitle(lcu, active),
			onClose
		}, active) : u("section", {
			class: "rlc-chat-window",
			"aria-label": t("chatPick"),
			children: [u("header", { children: [u("strong", {}), u("button", {
				type: "button",
				class: "rlc-winbtn",
				"aria-label": t("closeChat"),
				onClick: onClose,
				children: "✕"
			})] }), u("p", {
				class: "rlc-muted rlc-chat-pick",
				children: t("chatPick")
			})]
		})]
	});
}
var base, authorKey, sent, SENT_ECHO_MS, opened, ACTIVE, setActive, SYSTEM_TEXT, systemText, STICK_PX, conversationTitle, removeConversation;
function init_Chat() {
	return (init_Chat = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_sound();
		init_RoleIcon();
		init_useAction();
		init_data();
		init_FriendCard();
		init_jsxRuntime();
		base = (id) => `/lol-chat/v1/conversations/${encodeURIComponent(id)}/messages`;
		authorKey = (m) => m.fromPuuid || m.fromObfuscatedPuuid || m.fromId || "";
		sent = new Map();
		SENT_ECHO_MS = 5e3;
		opened = [];
		ACTIVE = "/lol-chat/v1/conversations/active";
		setActive = (id) => void fetch(ACTIVE, id ? {
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ id })
		} : { method: "DELETE" }).catch(() => {});
		SYSTEM_TEXT = {
			joined_room: "sysJoined",
			left_room: "sysLeft",
			is_blocked: "sysBlocked",
			dropped_message: "sysDropped",
			chat_restriction_muted: "sysRestricted",
			connecting: "sysConnecting",
			disconnected: "sysDisconnected",
			rich_content_replaced: "sysRichContent",
			in_session_voice_voice_chat_muted_offender: "sysVoiceOffender",
			in_session_voice_voice_chat_muted_participant: "sysVoiceParticipant"
		};
		systemText = (body, actor) => SYSTEM_TEXT[body] ? t(SYSTEM_TEXT[body]).replace("{actor}", actor) : body;
		STICK_PX = 32;
		conversationTitle = (lcu, id) => {
			const c = lcu.conversations.value.data?.find((x) => x.id === id);
			const f = lcu.friends.value.data?.find((x) => x.id === id);
			return c?.gameName || f?.gameName || c?.name || id.split("@")[0] || "";
		};
		removeConversation = (id) => request("DELETE", `/lol-chat/v1/conversations/${encodeURIComponent(id)}`);
	})))();
}

function ContextChat({ lcu, roomId, join, kind, hidden = false }) {
	const [open, setOpen] = d(() => !roomId || !collapsed.has(roomId));
	const [closing, setClosing] = d(false);
	A(() => {
		if (!closing) return;
		const id = setTimeout(() => setClosing(false), CLOSE_MS);
		return () => clearTimeout(id);
	}, [closing]);
	const toggle = () => {
		if (roomId && open) collapsed.add(roomId);
		else if (roomId) collapsed.delete(roomId);
		setClosing(open);
		setOpen(!open);
	};
	const conversation = roomId ? lcu.conversations.value.data?.find((c) => c.id.startsWith(roomId)) : void 0;
	const missing = !!roomId && !!join?.password && lcu.conversations.value.status === "ready" && !conversation;
	A(() => {
		if (!missing) return;
		request("POST", "/lol-chat/v1/conversations", {
			id: roomId,
			type: join.type,
			password: join.password,
			mucJwtDto: join.mucJwtDto,
			targetRegion: join.mucJwtDto.targetRegion
		}).then(() => lcu.conversations.refresh()).catch(() => {});
	}, [missing, roomId]);
	const inSelect = (kind ?? join?.type) === "championSelect";
	const speaker = useSpeakers(lcu, inSelect);
	const muted = inSelect && mutedPlayers.value.length > 0;
	const shown = !!conversation && open && !hidden;
	A(() => {
		roomChatOpen.value = shown;
		return () => void (roomChatOpen.value = false);
	}, [shown]);
	if (!conversation) return null;
	const unread = conversation.unreadMessageCount ?? 0;
	return u("section", {
		class: "rlc-ctx",
		"data-open": open ? "true" : void 0,
		"data-hidden": hidden ? "true" : void 0,
		"aria-hidden": hidden ? "true" : void 0,
		children: [u("button", {
			type: "button",
			class: "rlc-ctx-toggle",
			"aria-expanded": open,
			onClick: toggle,
			children: [
				t("roomChat"),
				!open && unread > 0 ? u("span", {
					class: "rlc-ctx-count",
					children: unread
				}) : null,
				u("span", {
					class: "rlc-ctx-caret",
					"aria-hidden": "true"
				})
			]
		}), open || closing ? u(ChatBody, {
			lcu,
			conversationId: conversation.id,
			compact: true,
			speaker,
			hide: muted ? mutedMessage : void 0
		}) : null]
	});
}
var collapsed, roomChatOpen, CLOSE_MS;
function init_ContextChat() {
	return (init_ContextChat = __esmMin((() => {
		init_signals_module();
		init_hooks();
		init_i18n();
		init_request();
		init_chatSeats();
		init_muted();
		init_Chat();
		init_jsxRuntime();
		collapsed = new Set();
		roomChatOpen = y(false);
		CLOSE_MS = 340;
	})))();
}

function EyeIcon() {
	return u("svg", {
		viewBox: "0 0 24 24",
		width: "14",
		height: "14",
		"aria-hidden": "true",
		children: [u("path", {
			d: "M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "1.8",
			"stroke-linejoin": "round"
		}), u("circle", {
			cx: "12",
			cy: "12",
			r: "3.2",
			fill: "currentColor"
		})]
	});
}
function SpectateNotice() {
	const job = watchJob.value;
	if (!job || job.step === "delay") return null;
	const done = FINAL.has(job.step);
	const line = t(LINE[job.step]);
	return u("div", {
		class: "rlc-watch",
		role: "status",
		"aria-live": "polite",
		"data-step": job.step,
		children: [
			u("span", {
				class: "rlc-watch-icon",
				children: u(EyeIcon, {})
			}),
			u("span", {
				class: "rlc-watch-text",
				children: [u("b", { children: [
					t("spectate"),
					" · ",
					job.name
				] }), u("small", { children: job.step === "waiting" && job.tries > 1 ? `${line} (${job.tries})` : line })]
			}),
			job.step === "lobby" ? u("button", {
				type: "button",
				class: "rlc-watch-act",
				onClick: () => void leaveLobbyAndWatch(),
				children: t("watchLeaveLobby")
			}) : null,
			u("button", {
				type: "button",
				class: "rlc-watch-x",
				"aria-label": done ? t("close") : t("cancel"),
				title: done ? t("close") : t("cancel"),
				onClick: cancelWatch,
				children: "✕"
			})
		]
	});
}
var LINE;
function init_SpectateNotice() {
	return (init_SpectateNotice = __esmMin((() => {
		init_i18n();
		init_spectate();
		init_jsxRuntime();
		LINE = {
			checking: "watchChecking",
			waiting: "watchWaiting",
			launching: "watchLaunching",
			loading: "watchLoading",
			delay: "watchDelay",
			watching: "watchWatching",
			ended: "watchEnded",
			busy: "watchBusy",
			lobby: "watchLobby",
			already: "watchAlready",
			closed: "watchClosed",
			failed: "watchFailed"
		};
	})))();
}

function Folder({ id, title, count, auto, forceOpen = false, menu, children }) {
	const [saved, setSaved] = d(() => savedFolders()[id]);
	const open = forceOpen || (saved ?? auto);
	const toggle = () => {
		setSaved(!open);
		writeSetting(FOLDERS, {
			...savedFolders(),
			[id]: !open
		});
	};
	return u("section", {
		class: "rlc-rc-group",
		"data-open": open ? "true" : void 0,
		children: [u("div", {
			class: "rlc-rc-group-head",
			onContextMenu: (e) => {
				const more = e.currentTarget.querySelector(".rlc-col-menu");
				if (!more) return;
				e.preventDefault();
				more.click();
			},
			children: [menu, u("button", {
				type: "button",
				class: "rlc-rc-row rlc-rc-group-title",
				"aria-expanded": open,
				onClick: toggle,
				children: [u("span", {
					class: "rlc-rc-label",
					children: [
						title,
						" ",
						u("span", {
							class: "rlc-rc-count",
							children: count
						})
					]
				}), u("span", {
					class: "rlc-rc-cell",
					"aria-hidden": "true",
					children: u("svg", {
						viewBox: "0 0 12 12",
						width: "10",
						height: "10",
						children: u("path", {
							d: "M3 4.5 6 7.5 9 4.5",
							fill: "none",
							stroke: "currentColor",
							"stroke-width": "1.6",
							"stroke-linecap": "round",
							"stroke-linejoin": "round"
						})
					})
				})]
			})]
		}), open ? children() : null]
	});
}
function FriendRequests({ lcu }) {
	const list = lcu.friendRequests.value.data ?? [];
	if (!list.length) return null;
	return u(Folder, {
		id: "requests",
		title: t("friendRequests"),
		count: String(list.length),
		auto: true,
		children: () => list.map((r) => u(RequestRow, { request: r }, r.puuid))
	});
}
function RequestRow({ request: r }) {
	const url = `${REQUESTS}/${encodeURIComponent(r.puuid)}`;
	const accept = useAction(() => request("PUT", url, { direction: "both" }));
	const remove = useAction(() => request("DELETE", url));
	const busy = accept.pending || remove.pending;
	return u("div", {
		class: "rlc-req",
		children: [u("span", {
			class: "rlc-rc-fname",
			children: [r.gameName, r.tagLine ? u("small", { children: [" #", r.tagLine] }) : null]
		}), String(r.direction) === "in" ? u(x, { children: [u("button", {
			type: "button",
			class: "rlc-button",
			"data-variant": "pill",
			disabled: busy,
			onClick: () => accept.run(),
			children: t("accept")
		}), u("button", {
			type: "button",
			class: "rlc-button",
			"data-variant": "pill",
			disabled: busy,
			onClick: () => remove.run(),
			children: t("decline")
		})] }) : u("button", {
			type: "button",
			class: "rlc-button",
			"data-variant": "pill",
			disabled: busy,
			onClick: () => remove.run(),
			children: t("cancel")
		})]
	});
}
function parseRiotId(text) {
	const m = /^(.+)#([^#]+)$/.exec(text.trim());
	if (!m) return null;
	const gameName = m[1].trim();
	const tagLine = m[2].trim();
	return gameName && tagLine ? {
		gameName,
		tagLine
	} : null;
}
function AddFriend({ onDone }) {
	const [value, setValue] = d("");
	const id = parseRiotId(value);
	const input = T(null);
	A(() => void (onDone && input.current?.focus()), []);
	const send = useAction(async () => {
		await request("POST", REQUESTS, {
			...id,
			direction: "out"
		});
		setValue("");
		onDone?.();
	});
	return u("div", {
		class: "rlc-add-friend",
		children: [u("input", {
			class: "rlc-input",
			placeholder: t("addFriendHint"),
			"aria-label": t("addFriendHint"),
			value,
			maxLength: 40,
			ref: input,
			onInput: (e) => setValue(e.currentTarget.value),
			onKeyDown: (e) => {
				if (e.key === "Enter" && id && !send.pending) send.run();
				if (e.key === "Escape") onDone?.();
			}
		}), u("button", {
			type: "button",
			class: "rlc-button",
			"data-variant": "pill",
			disabled: !id || send.pending,
			onClick: () => send.run(),
			children: t("addFriend")
		})]
	});
}
function StatusEditor({ lcu }) {
	const me = lcu.chatMe.value.data;
	const [message, setMessage] = d(me?.statusMessage ?? "");
	const sent = T(null);
	A(() => {
		setMessage(me?.statusMessage ?? "");
		sent.current = null;
	}, [me?.statusMessage]);
	const put = (body) => request("PUT", "/lol-chat/v1/me", body);
	const saveAvailability = useAction((body) => chooseAvailability(body.availability));
	const saveMessage = useAction(put);
	const availability = AVAILABILITY.some(([a]) => a === me?.availability) ? me.availability : "chat";
	const commit = () => {
		const text = message.trim();
		if (text === (sent.current ?? me?.statusMessage ?? "")) return;
		sent.current = text;
		saveMessage.run({ statusMessage: text });
	};
	return u("div", {
		class: "rlc-status",
		children: [u("label", {
			class: "rlc-status-avail",
			"data-avail": availability,
			children: [u("i", { "aria-hidden": "true" }), u("select", {
				"aria-label": t("statusOnline"),
				value: availability,
				onChange: (e) => saveAvailability.run({ availability: e.currentTarget.value }),
				children: AVAILABILITY.map(([value, label]) => u("option", {
					value,
					children: t(label)
				}, value))
			})]
		}), u("input", {
			class: "rlc-status-msg",
			"aria-label": t("statusMessage"),
			placeholder: t("statusMessage"),
			value: message,
			maxLength: 100,
			onInput: (e) => setMessage(e.currentTarget.value),
			onBlur: commit,
			onKeyDown: (e) => {
				if (e.key === "Enter") {
					commit();
					e.currentTarget.blur();
				}
				if (e.key === "Escape") {
					sent.current = message.trim();
					setMessage(me?.statusMessage ?? "");
					e.currentTarget.blur();
				}
			}
		})]
	});
}
var REQUESTS, FOLDERS, savedFolders, AVAILABILITY;
function init_FriendTools() {
	return (init_FriendTools = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_appearOffline();
		init_useAction();
		init_jsxRuntime();
		REQUESTS = "/lol-chat/v2/friend-requests";
		FOLDERS = "rlc.friendFolders";
		savedFolders = () => {
			const v = readSetting(FOLDERS, {});
			return typeof v === "object" && v !== null ? v : {};
		};
		AVAILABILITY = [
			["chat", "statusOnline"],
			["away", "statusAway"],
			["dnd", "statusDnd"],
			["mobile", "statusMobile"],
			["offline", "statusInvisible"]
		];
	})))();
}

export { openParty as A, watchSpectateEntry as C, friendName as D, activityLine as E, profileIcon as M, useBanner as N, init_FriendCard as O, watchJob as S, PRESENCE_ORDER as T, cancelWatch as _, init_FriendTools as a, spectatorSession as b, init_SpectateNotice as c, roomChatOpen as d, ChatDock as f, canWatch as g, SPECTATE as h, StatusEditor as i, presenceOf as j, isActive as k, ContextChat as l, roomNotice as m, Folder as n, EyeIcon as o, init_Chat as p, FriendRequests as r, SpectateNotice as s, AddFriend as t, init_ContextChat as u, init_spectate as v, FriendCard as w, watchFriend as x, leaveSpectate as y };