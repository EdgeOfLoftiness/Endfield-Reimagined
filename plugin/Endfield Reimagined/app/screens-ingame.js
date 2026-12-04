import { t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { n as u, t as init_jsxRuntime } from "./vendor.js";
import { l as init_request, u as request } from "./lcu.js";
import { F as init_useAction, I as useAction, L as Loader, R as init_Loader } from "./ui.js";
import { _ as init_spectate, g as cancelWatch } from "./screens-social.js";

function isSpectating(lcu) {
	if (lcu.spectating.value.data === true) return true;
	const client = lcu.gameflowSession.value.data?.gameClient;
	return !!client?.observerServerIp && !client.serverIp;
}
function InGame({ lcu }) {
	const phase = lcu.gameflowPhase.value.data ?? "";
	const session = lcu.gameflowSession.value.data;
	const watching = phase !== "FailedToLaunch" && isSpectating(lcu);
	const reconnect = useAction(() => request("POST", "/lol-gameflow/v1/reconnect"));
	const quit = useAction(() => {
		cancelWatch();
		return request("POST", "/lol-gameflow/v1/spectate/quit");
	});
	const back = useAction(() => request("POST", "/lol-gameflow/v1/ack-failed-to-launch"));
	const where = [session?.map?.name, session?.gameData?.queue?.description].filter(Boolean).join(" · ");
	const key = (watching ? WATCH_TEXT[phase] : TEXT[phase]) ?? (watching ? "specInProgress" : "gameInProgress");
	return u("section", {
		class: "rlc-ingame",
		"data-spectating": watching ? "true" : void 0,
		children: [
			LOADING.has(phase) ? u(Loader, { label: t(key) }) : u("h2", { children: t(key) }),
			where ? u("p", {
				class: "rlc-muted",
				children: where
			}) : null,
			phase === "FailedToLaunch" ? u("p", {
				class: "rlc-muted",
				children: t("gameFailedLaunchHint")
			}) : null,
			phase === "Reconnect" || watching || phase === "FailedToLaunch" ? u("div", {
				class: "rlc-ingame-actions",
				children: [
					phase === "Reconnect" ? u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: reconnect.pending,
						onClick: () => reconnect.run(),
						children: t("reconnect")
					}) : null,
					watching ? u("button", {
						type: "button",
						class: "rlc-button",
						disabled: quit.pending,
						onClick: () => quit.run(),
						children: t("specQuit")
					}) : null,
					phase === "FailedToLaunch" ? u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "primary",
						disabled: back.pending,
						onClick: () => back.run(),
						children: t("back")
					}) : null
				]
			}) : null
		]
	});
}
var TEXT, WATCH_TEXT, LOADING;
function init_InGame() {
	return (init_InGame = __esmMin((() => {
		init_i18n();
		init_request();
		init_Loader();
		init_useAction();
		init_spectate();
		init_jsxRuntime();
		TEXT = {
			GameStart: "gameStarting",
			InProgress: "gameInProgress",
			Reconnect: "gameReconnect",
			WaitingForStats: "gameWaitingStats",
			FailedToLaunch: "gameFailedLaunch"
		};
		WATCH_TEXT = {
			GameStart: "specLoadingGame",
			InProgress: "specInProgress",
			Reconnect: "specReconnect",
			WaitingForStats: "gameWaitingStats"
		};
		LOADING = new Set(["GameStart", "WaitingForStats"]);
	})))();
}

export { init_InGame as n, InGame as t };