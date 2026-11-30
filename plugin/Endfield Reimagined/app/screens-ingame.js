import { t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { n as u, t as init_jsxRuntime } from "./vendor.js";
import { l as init_request, u as request } from "./lcu.js";
import { D as Loader, E as useAction, O as init_Loader, T as init_useAction } from "./ui.js";

function InGame({ lcu }) {
	const phase = lcu.gameflowPhase.value.data ?? "";
	const session = lcu.gameflowSession.value.data;
	const reconnect = useAction(() => request("POST", "/lol-gameflow/v1/reconnect"));
	const where = [session?.map?.name, session?.gameData?.queue?.description].filter(Boolean).join(" · ");
	return u("section", {
		class: "rlc-ingame",
		children: [
			LOADING.has(phase) ? u(Loader, { label: t(TEXT[phase]) }) : u("h2", { children: t(TEXT[phase] ?? "gameInProgress") }),
			where ? u("p", {
				class: "rlc-muted",
				children: where
			}) : null,
			phase === "Reconnect" ? u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "primary",
				disabled: reconnect.pending,
				onClick: () => reconnect.run(),
				children: t("reconnect")
			}) : null
		]
	});
}
var TEXT, LOADING;
function init_InGame() {
	return (init_InGame = __esmMin((() => {
		init_i18n();
		init_request();
		init_Loader();
		init_useAction();
		init_jsxRuntime();
		TEXT = {
			GameStart: "gameStarting",
			InProgress: "gameInProgress",
			Reconnect: "gameReconnect",
			WaitingForStats: "gameWaitingStats"
		};
		LOADING = new Set(["GameStart", "WaitingForStats"]);
	})))();
}

export { init_InGame as n, InGame as t };