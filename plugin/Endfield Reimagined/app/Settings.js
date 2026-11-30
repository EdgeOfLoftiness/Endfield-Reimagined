import { t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { c as A, d as T, m as init_hooks, n as u, p as d, t as init_jsxRuntime, x, y as init_preact } from "./vendor.js";
import { B as init_report, H as init_prefs, U as prefs, V as lastError, W as setPrefs, _ as writePotato, b as readyCheckPreview, g as readPotato, h as liteAuto, m as isLite, p as init_perf, v as READY_STYLES, y as init_ReadyCheck, z as errorReport } from "./shell.js";
import { l as init_request, u as request } from "./lcu.js";
import { i as init_data, n as getJson } from "./screens-profile.js";
import { A as roseStatus, M as startRose, N as useRose, a as installed, c as loadCatalog, d as saveInstalled, g as init_SpotifyWidget, i as init_market, m as SpotifySettings, n as changed, o as key, r as folderPlugins, s as latestSha, t as EntryNotFound, u as resolveInstall, w as init_rose } from "./plugins.js";
import { _ as putMedia, c as MAX_MEDIA_BYTES, d as background, f as deleteMedia, l as MEDIA, m as init_background, o as BG_SCREENS, v as setBackground } from "./theme.js";
import { a as init_controls, i as Switch, n as Row, o as pct$1, r as Seg, t as Range } from "./screens-settings.js";
import { n as init_extensions, t as extensions } from "./extensions.js";
import { n as dodgeAvailable, r as init_dodge } from "./dodge.js";

async function copyText(text, done) {
	let ok = false;
	try {
		await navigator.clipboard.writeText(text);
		ok = true;
	} catch {
		const area = document.createElement("textarea");
		area.value = text;
		area.style.position = "fixed";
		area.style.opacity = "0";
		document.body.append(area);
		area.select();
		try {
			ok = document.execCommand("copy");
		} catch {
			ok = false;
		}
		area.remove();
	}
	if (ok) window.Toast?.success(done);
	return ok;
}
function init_clipboard() {
	return (init_clipboard = __esmMin((() => {})))();
}

function BuiltIns() {
	const p = prefs.value;
	return u(x, { children: [
		u(Row, {
			name: t("mkAutoAccept"),
			desc: t("mkAutoAcceptDesc"),
			children: u(Switch, {
				label: t("mkAutoAccept"),
				checked: p.autoAccept,
				onChange: (autoAccept) => setPrefs({ autoAccept })
			})
		}),
		p.autoAccept ? u(Row, {
			name: t("mkAcceptDelay"),
			children: u(Range, {
				label: t("mkAcceptDelay"),
				value: p.acceptDelay,
				min: 0,
				max: 10,
				step: 1,
				text: `${p.acceptDelay} s`,
				onInput: (acceptDelay) => setPrefs({ acceptDelay })
			})
		}) : null,
		u(Row, {
			name: t("mkOffline"),
			desc: t("mkOfflineDesc"),
			children: u(Switch, {
				label: t("mkOffline"),
				checked: p.appearOffline,
				onChange: (appearOffline) => setPrefs({ appearOffline })
			})
		})
	] });
}
function Marketplace() {
	const [tab, setTab] = d("browse");
	const [catalog, setCatalog] = d({ status: "loading" });
	const [query, setQuery] = d("");
	const [busy, setBusy] = d(null);
	const [updates, setUpdates] = d(new Set());
	const fetchCatalog = () => {
		setCatalog({ status: "loading" });
		loadCatalog().then((list) => setCatalog({
			status: "ready",
			list
		}), () => setCatalog({ status: "error" }));
	};
	A(fetchCatalog, []);
	A(() => {
		if (tab !== "installed") return;
		let alive = true;
		for (const p of installed.value) latestSha(p).then((sha) => alive && sha !== p.sha && setUpdates((u) => new Set(u).add(key(p))), () => {});
		return () => void (alive = false);
	}, [tab]);
	const mine = installed.value;
	const isInstalled = (l) => mine.some((p) => key(p) === key(l));
	const install = async (l) => {
		setBusy(key(l));
		try {
			const rec = await resolveInstall(l);
			saveInstalled([...installed.value.filter((p) => key(p) !== key(l)), rec]);
			setUpdates((u) => {
				const next = new Set(u);
				next.delete(key(l));
				return next;
			});
			window.Toast?.success(t("mkInstalled"));
		} catch (e) {
			window.Toast?.error(t(e instanceof EntryNotFound ? "mkNoEntry" : "mkNetError"));
		} finally {
			setBusy(null);
		}
	};
	const remove = (p) => saveInstalled(installed.value.filter((x) => key(x) !== key(p)));
	return u("section", {
		class: "rlc-st-card rlc-mk",
		children: [
			u("h3", { children: t("mkTitle") }),
			u("p", {
				class: "rlc-mk-warn",
				children: t("mkWarn")
			}),
			changed.value ? u("div", {
				class: "rlc-mk-reload",
				role: "status",
				children: [u("span", { children: t("mkReloadHint") }), u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "primary",
					onClick: () => window.location.reload(),
					children: t("mkReload")
				})]
			}) : null,
			u("nav", {
				class: "rlc-tabs-text rlc-mk-tabs",
				"aria-label": t("mkTitle"),
				children: [u("button", {
					type: "button",
					"aria-current": tab === "browse" ? "page" : void 0,
					onClick: () => setTab("browse"),
					children: t("mkBrowse")
				}), u("button", {
					type: "button",
					"aria-current": tab === "installed" ? "page" : void 0,
					onClick: () => setTab("installed"),
					children: `${t("mkInstalledTab")} (${mine.length})`
				})]
			}),
			tab === "browse" ? u(x, { children: [
				u("input", {
					class: "rlc-input rlc-mk-search",
					type: "search",
					placeholder: t("mkSearch"),
					"aria-label": t("mkSearch"),
					value: query,
					onInput: (e) => setQuery(e.currentTarget.value)
				}),
				catalog.status === "loading" ? u("p", {
					class: "rlc-mk-empty",
					children: t("mkLoading")
				}) : null,
				catalog.status === "error" ? u("div", {
					class: "rlc-mk-empty",
					children: [u("p", { children: t("mkCatalogError") }), u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "pill",
						onClick: fetchCatalog,
						children: t("mkRetry")
					})]
				}) : null,
				catalog.status === "ready" ? u(Browse, {
					list: catalog.list,
					query,
					busy,
					isInstalled,
					onInstall: install,
					onRemove: remove
				}) : null
			] }) : u(x, { children: [mine.length ? u("ul", {
				class: "rlc-mk-list",
				children: mine.map((p) => u("li", {
					class: "rlc-mk-item",
					children: [u("div", {
						class: "rlc-mk-text",
						children: [u("b", { children: p.name }), u("span", {
							class: "rlc-mk-meta",
							children: `${t("mkVersion")} ${p.sha.slice(0, 7)}`
						})]
					}), u("div", {
						class: "rlc-mk-ctl",
						children: [
							u("button", {
								type: "button",
								class: "rlc-mk-link",
								onClick: () => openCode(`https://github.com/${p.repo}/tree/${p.sha}${p.path ? `/${p.path}` : ""}`),
								children: t("mkCode")
							}),
							updates.has(key(p)) ? u("button", {
								type: "button",
								class: "rlc-button",
								"data-variant": "primary",
								disabled: busy === key(p),
								onClick: () => void install(p),
								children: t("mkUpdate")
							}) : null,
							u("button", {
								type: "button",
								class: "rlc-button",
								"data-variant": "pill",
								disabled: busy === key(p),
								onClick: () => remove(p),
								children: t("mkRemove")
							})
						]
					})]
				}, key(p)))
			}) : u("p", {
				class: "rlc-mk-empty",
				children: t("mkNoneInstalled")
			}), u(Folder, {})] }),
			u("p", {
				class: "rlc-mk-note",
				children: t("mkNote")
			})
		]
	});
}
function Browse({ list, query, busy, isInstalled, onInstall, onRemove }) {
	const q = fold$1(query.trim());
	const shown = q ? list.filter((l) => fold$1(`${l.name} ${l.author} ${l.description}`).includes(q)) : list;
	if (!list.length) return u("p", {
		class: "rlc-mk-empty",
		children: t("mkCatalogEmpty")
	});
	if (!shown.length) return u("p", {
		class: "rlc-mk-empty",
		children: t("mkNoMatch")
	});
	return u("ul", {
		class: "rlc-mk-list",
		children: shown.map((l) => {
			const on = isInstalled(l);
			return u("li", {
				class: "rlc-mk-item",
				children: [u("div", {
					class: "rlc-mk-text",
					children: [
						u("b", { children: l.name }),
						u("span", {
							class: "rlc-mk-meta",
							children: [u("span", { children: `${t("mkBy")} ${l.author}` }), l.stars !== null ? u("span", {
								"aria-label": `${l.stars} ${t("mkStars")}`,
								children: `★ ${l.stars}`
							}) : null]
						}),
						l.description ? u("p", { children: l.description }) : null
					]
				}), u("div", {
					class: "rlc-mk-ctl",
					children: [u("button", {
						type: "button",
						class: "rlc-mk-link",
						onClick: () => openCode(l.path ? `${l.url}/tree/${l.branch ?? "HEAD"}/${l.path}` : l.url),
						children: t("mkCode")
					}), u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": on ? "pill" : "primary",
						disabled: busy === key(l),
						onClick: () => on ? onRemove(l) : onInstall(l),
						children: busy === key(l) ? t("mkInstalling") : t(on ? "mkRemove" : "mkInstall")
					})]
				})]
			}, key(l));
		})
	});
}
function Folder() {
	const list = folderPlugins();
	if (!list.length) return null;
	return u("div", {
		class: "rlc-mk-folder",
		children: [
			u("h4", { children: t("mkFolder") }),
			u("p", {
				class: "rlc-mk-meta",
				children: t("mkFolderDesc")
			}),
			u("ul", { children: list.map((n) => u("li", { children: n }, n)) })
		]
	});
}
var fold$1, openCode;
function init_Marketplace() {
	return (init_Marketplace = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_prefs();
		init_controls();
		init_market();
		init_jsxRuntime();
		fold$1 = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
		openCode = (url) => void request("POST", "/riotclient/open-url-in-browser", url).catch(() => {});
	})))();
}

var pct, per100, unit, mousePct, DEFS, gameSettingInfo;
function init_gameSettings() {
	return (init_gameSettings = __esmMin((() => {
		pct = (v) => `${Math.round(v * 100)}%`;
		per100 = (v) => String(Math.round(v * 100));
		unit = (text) => ({
			min: 0,
			max: (v) => Math.max(1, Math.ceil(v * 100 - 1e-6) / 100),
			step: .01,
			text
		});
		mousePct = (v) => {
			let n = Math.max(0, Math.floor((v - 1) / 19 * 99 + 1));
			while (n % 5) n++;
			return `${Math.min(100, n)}%`;
		};
		DEFS = {
			AutoAcquireTarget: { desc: "Your champion attacks enemies that come into range while you stand still." },
			ClampCastTargetLocationWithinMaxRange: { desc: "Aiming a ground-targeted spell past its range casts it at max range instead of walking you closer." },
			CursorOverride: {
				name: "Legacy cursor",
				desc: "Uses the old League cursor; it ignores Cursor size."
			},
			CursorScale: { desc: "Size of the mouse cursor in game." },
			EnableAudio: { desc: "Turning it off silences the game completely (may improve performance)." },
			EnableTargetedAttackMove: {
				name: "Attack move on cursor",
				desc: "Attack move picks the target closest to your cursor instead of the closest to your champion."
			},
			GameMouseSpeed: {
				desc: "Pointer speed inside the game only; Windows is not affected.",
				slider: {
					min: 1,
					max: () => 20,
					step: 1,
					text: mousePct
				}
			},
			HideEyeCandy: { desc: "Hides purely decorative map details to reduce clutter." },
			OSXMouseAcceleration: { desc: "Only has an effect on macOS." },
			PredictMovement: {
				name: "Movement prediction",
				desc: "Smooths your champion's movement when the connection is unstable."
			},
			RecommendJunglePaths: { desc: "Suggests a jungle route on the minimap at the start of the game." },
			RelativeTeamColors: { desc: "Your team is always blue and the enemy always red, whatever side you play on." },
			ShowCursorLocator: { desc: "Highlights the cursor so it is easier to find on screen." },
			ShowGodray: {
				name: "Highlight on camera center",
				desc: "Your champion glows briefly when you center the camera on it."
			},
			ShowTurretRangeIndicators: { desc: "Draws enemy turret range when you get close to one." },
			SnapCameraOnRespawn: { desc: "Centers the camera on your champion when you respawn." },
			TargetChampionsOnlyAsToggle: { desc: "The «target champions only» key switches on and off instead of being held." },
			ThemeMusic: {
				name: "Summoner's Rift music",
				desc: "Soundtrack on Summoner's Rift: the current one or the classic from before 2015.",
				options: [[0, "Updated"], [1, "Classic"]]
			},
			WaitForVerticalSync: { desc: "Matches frames to the monitor to avoid tearing; adds a little input delay." },
			WindowMode: { desc: "Borderless lets you switch to other windows quickly." },
			AutoDisplayTarget: {
				name: "Target frame on attack",
				desc: "Shows the portrait and stats of whatever you attack at the top of the screen."
			},
			CameraLockMode: {
				name: "Locked camera position",
				desc: "Per-side: shifted toward the enemy. Fixed: champion dead center. Semi-locked: the camera can drift while you stay on screen.",
				options: [
					[0, "Per-side"],
					[1, "Fixed"],
					[2, "Semi-locked"]
				]
			},
			ChatChannelVisibility: {
				desc: "Premade: only your party. Team: party and allies. Everyone: also the enemy (/all).",
				options: [
					[0, "Premade"],
					[1, "Team"],
					[2, "Everyone"]
				]
			},
			ChatScale: { desc: "Size of the in-game chat box." },
			DisableHudSpellClick: { desc: "Clicking ability icons on the HUD no longer casts them." },
			DrawHealthBars: { desc: "Health bars above champions and units." },
			EmotePopupUIDisplayMode: {
				name: "Emote bubble",
				desc: "Bubble at the top left when someone plays an emote.",
				options: [
					[0, "On"],
					[1, "Mute sound"],
					[2, "Off"]
				]
			},
			EmoteSize: {
				desc: "Size of emotes above champions and in the bubble.",
				options: [[0, "Normal"], [1, "Small"]]
			},
			EnableLineMissileVis: {
				name: "Line missile display",
				desc: "Outlines straight-line skillshots while they fly."
			},
			EternalsMilestoneDisplayMode: {
				name: "Eternals milestones",
				desc: "Whose Eternals milestone announcements appear.",
				options: [
					[0, "All"],
					[1, "Self + team"],
					[2, "None"]
				]
			},
			FlashScreenWhenDamaged: { desc: "The edges of the screen flash when you take damage." },
			FlashScreenWhenStunned: { desc: "The screen flashes when you are stunned, rooted or otherwise lose control." },
			FlipMiniMap: {
				name: "Minimap on the left",
				desc: "Moves the minimap to the bottom left corner."
			},
			GlobalScale: {
				desc: "Size of the whole in-game interface.",
				slider: unit(per100)
			},
			HideEnemySummonerEmotes: { desc: "Enemy emotes are not shown or heard." },
			HidePlayerNames: { desc: "Hides other players' names in game." },
			HideReciprocityFist: { desc: "Hides the fist-bump reactions other players send." },
			KeyboardScrollSpeed: {
				desc: "How fast the camera moves with the arrow keys.",
				slider: unit(pct)
			},
			MapScrollSpeed: {
				desc: "How fast the camera moves when the mouse touches the screen edge.",
				slider: unit(pct)
			},
			MiddleClickDragScrollEnabled: { desc: "Hold the mouse wheel and drag to move the camera." },
			MinimapEnableAllTimers: { desc: "Shows every available timer on the minimap." },
			MinimapMoveSelf: { desc: "Clicking the minimap walks your champion there." },
			MinimapScale: {
				desc: "Size of the minimap.",
				slider: unit(per100)
			},
			MirroredScoreboard: { desc: "Mirrors the scoreboard layout so both teams face each other." },
			"Movement Mode": {
				name: "Movement controls",
				desc: "Right-click to move (classic) or WASD keys. WASD only works in the modes where Riot enables it.",
				options: [[0, "Point & click"], [1, "Keyboard (WASD)"]]
			},
			NumericCooldownFormat: {
				name: "Ability cooldown display",
				desc: "How cooldowns are written on abilities and spells. None: only the radial timer. Seconds: 87. Min + sec: 1:27. Minutes: whole minutes only.",
				options: [
					[0, "None"],
					[1, "Seconds"],
					[2, "Min + sec"],
					[3, "Minutes"]
				]
			},
			ObjectiveVoteScale: {
				desc: "Size of the objective planning panel.",
				slider: unit(per100)
			},
			ScrollSmoothingEnabled: { desc: "The camera glides instead of moving in steps." },
			ShowAllChannelChat: { desc: "Shows /all messages from the enemy team." },
			ShowAlliedChat: { desc: "Shows messages from your team." },
			ShowAttackRadius: { desc: "Draws your basic attack range while you aim an attack." },
			ShowNeutralCamps: { desc: "Marks jungle camps on the minimap." },
			ShowOffScreenPointsOfInterest: { desc: "Arrows at the screen edge point to pings and events out of view." },
			ShowSpellCosts: { desc: "Mana or energy cost under each ability." },
			ShowSpellRecommendations: { desc: "Highlights which ability to level up next." },
			ShowSummonerNames: {
				name: "Names above health bars",
				desc: "Text shown above every champion's health bar.",
				options: [
					[0, "None"],
					[1, "Player name"],
					[2, "Champion"]
				]
			},
			ShowSummonerNamesInScoreboard: {
				name: "Player names on scoreboard",
				desc: "Shows player names on the scoreboard next to the champions."
			},
			ShowTeamFramesOnLeft: { desc: "Teammate portraits on the left side of the screen." },
			ShowTimestamps: { desc: "Adds the game time to each chat message." },
			SmartCastOnKeyRelease: { desc: "Quick cast fires when you release the key, so you can aim while holding it." },
			SmartCastWithIndicator_CastWhenNewSpellSelected: { desc: "While aiming one ability, pressing another casts the first one." },
			LossOfControlEnabled: { desc: "Shows the crowd control you are under and how long it lasts." },
			ShowSlows: { desc: "Slows also appear in the loss of control alert." },
			EnableHUDAnimations: { desc: "Animated interface effects; turning them off saves a little performance." },
			ShowVoiceChatHalos: { desc: "Marks teammates who are talking in voice chat." },
			ShowVoicePanelWithScoreboard: { desc: "Shows the voice chat panel when you open the scoreboard." },
			MasterVolume: { desc: "Overall game volume." },
			MusicVolume: { desc: "Map and event music." },
			AnnouncerVolume: { desc: "The voice that announces kills and objectives." },
			SfxVolume: { desc: "Abilities, attacks, items and other effects." },
			VoiceVolume: { desc: "Champion voice lines." },
			PingsVolume: { desc: "Ping sounds from you and your team." },
			NotificationsVolume: { desc: "Interface alerts and notifications." },
			AmbienceVolume: { desc: "Ambient sounds of the map." },
			PlayerVoiceVolume: { desc: "Teammates in voice chat." },
			Damage_Enabled: { desc: "Numbers for the damage you deal." },
			EnemyDamage_Enabled: { desc: "Numbers for the damage you take." },
			Heal_Enabled: { desc: "Health you recover." },
			Gold_Enabled: { desc: "Gold you earn." },
			Experience_Enabled: { desc: "Experience you earn." },
			ManaDamage_Enabled: { desc: "Mana you lose to enemy effects." },
			Dodge_Enabled: { desc: "Attacks that miss or are dodged." },
			Invulnerable_Enabled: { desc: "Status text such as Invulnerable or Immune." },
			Level_Enabled: { desc: "Level up announcements." },
			QuestReceived_Enabled: { desc: "Quest progress from champions and items that have one." },
			Score_Enabled: { desc: "Points in modes with a score." }
		};
		gameSettingInfo = (key) => DEFS[key];
	})))();
}

function useGameData() {
	const [data, setData] = d({
		schema: null,
		values: {},
		chat: null,
		input: null
	});
	A(() => {
		getJson("/lol-game-settings/v1/game-settings-schema").then((schema) => isRecord(schema) && setData((d) => ({
			...d,
			schema
		})));
		getJson("/lol-game-settings/v1/game-settings").then((values) => isRecord(values) && setData((d) => ({
			...d,
			values
		})));
		getJson("/lol-chat/v1/settings").then((chat) => isRecord(chat) && setData((d) => ({
			...d,
			chat
		})));
		getJson("/lol-game-settings/v1/input-settings").then((input) => isRecord(input) && setData((d) => ({
			...d,
			input
		})));
	}, []);
	return [data, setData];
}
function humanize(key) {
	const s = key.replace(/^evt/, "").replace(/_?Enabled$/, "").replace(/^(Enable|Show|Is|Use)(?=[A-Z])/, "").replace(/_/g, " ").replace(/([a-z\d])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").replace(/\s+/g, " ").trim().toLowerCase();
	return s.charAt(0).toUpperCase() + s.slice(1);
}
function areaOf(cat, key) {
	if (cat === "Volume") return "sound";
	if (cat === "FloatingText" || cat === "LossOfControl") return "notif";
	if (cat === "Voice" || CHAT_HUD.has(key)) return "chat";
	return "game";
}
function formatBind(raw) {
	if (typeof raw !== "string") return t("stUnbound");
	const alts = raw.split(",").map((alt) => [...alt.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]).filter((k) => k !== "<Unbound>")).filter((keys) => keys.length).map((keys) => keys.map((k) => k.length === 1 ? k.toUpperCase() : k.replace(/^Button (\d)$/, "Mouse $1")).join(" + "));
	return alts.length ? alts.join(" / ") : t("stUnbound");
}
function fieldsOf(data, area) {
	if (!data.schema) return [];
	return Object.entries(data.schema).map(([cat, fields]) => [cat, Object.entries(fields ?? {}).filter(([key]) => areaOf(cat, key) === area).map(([key, def]) => [key, def?.default])]).filter(([, list]) => list.length);
}
function searchNames(data) {
	const out = [];
	for (const area of [
		"sound",
		"notif",
		"chat",
		"game"
	]) for (const [, list] of fieldsOf(data, area)) for (const [key] of list) out.push([area, fieldLabel(key)]);
	for (const area of ["notif", "chat"]) for (const r of CHAT_ROWS[area]) out.push([area, t(r.name)]);
	for (const evt of BINDS) out.push(["keys", bindLabel(evt)]);
	return out;
}
function gamePeeks(data, area) {
	if (area === "keys") {
		const q = Object.values(data.input?.Quickbinds ?? {});
		return data.input ? [`${t("stQuickcast")} ${q.filter((v) => v === true).length}/${q.length}`] : [t("stPeekLoading")];
	}
	if (!data.schema) return [t("stPeekLoading")];
	const peeks = [];
	if (area === "game") {
		const mode = data.values.General?.WindowMode ?? data.schema.General?.WindowMode?.default;
		const label = ENUMS.WindowMode[Number(mode)];
		if (label) peeks.push(t(label));
	}
	let on = 0;
	let total = 0;
	for (const [cat, list] of fieldsOf(data, area)) for (const [key, def] of list) if (typeof def === "boolean") {
		total++;
		if ((data.values[cat]?.[key] ?? def) === true) on++;
	}
	if (area === "notif" || area === "chat") {
		for (const r of CHAT_ROWS[area]) if (data.chat && typeof data.chat[r.key] === "boolean") {
			total++;
			if (data.chat[r.key] === true !== !!r.invert) on++;
		}
	}
	if (total) peeks.push(`${on}/${total} ${t("stPeekOn")}`);
	else if (area === "sound") peeks.push(sectionLabel("Volume"));
	return peeks;
}
function revert(el, previous) {
	if (el.type === "checkbox") el.checked = previous === true;
	else el.value = String(previous);
}
function GameFields({ data, setData, area }) {
	const { schema, values } = data;
	if (!schema) return u("p", {
		class: "rlc-muted",
		children: t("stPeekLoading")
	});
	const save = async (cat, key, value, el) => {
		const previous = values[cat]?.[key] ?? schema[cat]?.[key]?.default;
		try {
			await request("PATCH", "/lol-game-settings/v1/game-settings", { [cat]: { [key]: value } });
			await request("POST", "/lol-game-settings/v1/save");
			setData((d) => ({
				...d,
				values: {
					...d.values,
					[cat]: {
						...d.values[cat] ?? {},
						[key]: value
					}
				}
			}));
		} catch {
			if (el) revert(el, previous);
		}
	};
	return u(x, { children: fieldsOf(data, area).map(([cat, list]) => u("section", {
		class: "rlc-st-card",
		children: [u("h3", { children: sectionLabel(cat) }), list.map(([key, def]) => {
			const name = fieldLabel(key);
			const info = settingInfo(key);
			const current = values[cat]?.[key] ?? def;
			const dataKey = `${cat}.${key}`;
			if (typeof def === "boolean") return u(Row, {
				name,
				desc: info?.desc,
				children: u(Switch, {
					label: name,
					dataKey,
					checked: current === true,
					onChange: (on, el) => void save(cat, key, on, el)
				})
			}, key);
			if (typeof def !== "number") return null;
			const options = info?.options ?? ENUMS[key]?.map((k, i) => [i, t(k)]);
			if (options) return u(Row, {
				name,
				desc: info?.desc,
				children: u(Seg, {
					label: name,
					dataKey,
					value: Number(current),
					options,
					onPick: (v) => void save(cat, key, v)
				})
			}, key);
			if (info?.slider || !Number.isInteger(def) || /(Volume|Scale)$/.test(key)) {
				const n = Number(current);
				const s = info?.slider;
				const max = s ? s.max(n) : def > 1 || n > 1 ? 100 : 1;
				return u(Row, {
					name,
					desc: info?.desc,
					children: u(Range, {
						label: name,
						dataKey,
						value: n,
						min: s ? s.min : 0,
						max,
						step: s ? s.step : max === 1 ? .01 : 1,
						text: s ? s.text(n) : max === 1 ? pct$1(n) : String(Math.round(n)),
						onChange: (v, el) => void save(cat, key, v, el)
					})
				}, key);
			}
			return u(Row, {
				name,
				desc: info?.desc,
				children: u("input", {
					type: "number",
					class: "rlc-st-number",
					"aria-label": name,
					"data-key": dataKey,
					value: Number(current),
					step: 1,
					onChange: (e) => {
						const raw = e.currentTarget.value.trim();
						const n = Number(raw);
						if (raw === "" || !Number.isFinite(n)) return void (e.currentTarget.value = String(current));
						save(cat, key, Math.round(n), e.currentTarget);
					}
				})
			}, key);
		})]
	}, cat)) });
}
function ChatRows({ data, setData, area }) {
	const chat = data.chat;
	const rows = CHAT_ROWS[area].filter((r) => chat && typeof chat[r.key] === "boolean");
	if (!chat || !rows.length) return null;
	const save = async (key, value, el, invert) => {
		const previous = chat[key];
		try {
			await request("PUT", "/lol-chat/v1/settings", {
				...chat,
				[key]: value
			});
			setData((d) => ({
				...d,
				chat: {
					...d.chat ?? {},
					[key]: value
				}
			}));
		} catch {
			el.checked = previous === true !== invert;
		}
	};
	return u("section", {
		class: "rlc-st-card",
		children: [u("h3", { children: t("stInClient") }), rows.map((r) => u(Row, {
			name: t(r.name),
			desc: r.desc ? t(r.desc) : void 0,
			children: u("input", {
				type: "checkbox",
				role: "switch",
				class: "rlc-st-switch",
				"aria-label": t(r.name),
				"data-key": `chat.${r.key}`,
				checked: chat[r.key] === true !== !!r.invert,
				onChange: (e) => void save(r.key, e.currentTarget.checked !== !!r.invert, e.currentTarget, !!r.invert)
			})
		}, r.key))]
	});
}
function KeysArea({ data, setData }) {
	const input = data.input;
	if (!input) return u("p", {
		class: "rlc-muted",
		children: t("stPeekLoading")
	});
	const quick = Object.entries(input.Quickbinds ?? {}).filter(([, v]) => typeof v === "boolean");
	const save = async (key, value, el) => {
		try {
			await request("PATCH", "/lol-game-settings/v1/input-settings", { Quickbinds: { [key]: value } });
			await request("POST", "/lol-game-settings/v1/save");
			setData((d) => ({
				...d,
				input: {
					...d.input ?? {},
					Quickbinds: {
						...d.input?.Quickbinds ?? {},
						[key]: value
					}
				}
			}));
		} catch {
			el.checked = !value;
		}
	};
	const bind = (evt) => input.GameEvents?.[evt] ?? input.HUDEvents?.[evt];
	return u(x, { children: [quick.length ? u("section", {
		class: "rlc-st-card",
		children: [
			u("h3", { children: t("stQuickcast") }),
			u("p", {
				class: "rlc-muted",
				children: t("stQuickcastDesc")
			}),
			quick.map(([key, on]) => {
				const evt = key.replace(/smart$/, "");
				const name = bindLabel(evt);
				return u(Row, {
					name,
					children: [u("span", {
						class: "rlc-st-key",
						children: formatBind(bind(evt))
					}), u(Switch, {
						label: `${t("stQuickcast")}: ${name}`,
						dataKey: `Quickbinds.${key}`,
						checked: on === true,
						onChange: (v, el) => void save(key, v, el)
					})]
				}, key);
			})
		]
	}) : null, u("section", {
		class: "rlc-st-card",
		children: [
			u("h3", { children: t("stBinds") }),
			u("p", {
				class: "rlc-muted",
				children: t("stBindsNote")
			}),
			BINDS.filter((evt) => bind(evt) !== void 0).map((evt) => u(Row, {
				name: bindLabel(evt),
				children: u("span", {
					class: "rlc-st-key",
					children: formatBind(bind(evt))
				})
			}, evt))
		]
	})] });
}
var isRecord, named, settingInfo, fieldLabel, sectionLabel, CHAT_HUD, ENUMS, CHAT_ROWS, BINDS, bindLabel;
function init_game() {
	return (init_game = __esmMin((() => {
		init_hooks();
		init_gameSettings();
		init_i18n();
		init_request();
		init_data();
		init_controls();
		init_jsxRuntime();
		isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
		named = (prefix, key) => t(`${prefix}${key}`) || humanize(key);
		settingInfo = gameSettingInfo;
		fieldLabel = (key) => settingInfo(key)?.name || named("stGk_", key);
		sectionLabel = (cat) => named("stGs_", cat);
		CHAT_HUD = new Set([
			"ShowAlliedChat",
			"ShowAllChannelChat",
			"ShowTimestamps",
			"ChatScale",
			"ChatChannelVisibility",
			"HideEnemySummonerEmotes",
			"HideReciprocityFist",
			"EmotePopupUIDisplayMode",
			"EmoteSize"
		]);
		ENUMS = { WindowMode: [
			"stWin0",
			"stWin1",
			"stWin2"
		] };
		CHAT_ROWS = {
			notif: [{
				key: "friendRequestToastsDisabled",
				name: "stChatFriendToasts",
				desc: "stChatFriendToastsDesc",
				invert: true
			}, {
				key: "messageNotificationsEnabled",
				name: "stChatMsgToasts",
				desc: "stChatMsgToastsDesc"
			}],
			chat: [
				{
					key: "chatGroupOffline",
					name: "stChatOffline",
					desc: "stChatOfflineDesc"
				},
				{
					key: "showWhenTypingEnabled",
					name: "stChatTyping"
				},
				{
					key: "linkClickWarningEnabled",
					name: "stChatLinks"
				},
				{
					key: "chatFilterDisabled",
					name: "stChatFilter",
					desc: "stChatFilterDesc",
					invert: true
				}
			]
		};
		BINDS = [
			"evtCastSpell1",
			"evtCastSpell2",
			"evtCastSpell3",
			"evtCastSpell4",
			"evtCastAvatarSpell1",
			"evtCastAvatarSpell2",
			"evtCastRoleBound",
			"evtUseItem1",
			"evtUseItem2",
			"evtUseItem3",
			"evtUseItem4",
			"evtUseItem5",
			"evtUseItem6",
			"evtUseVisionItem",
			"evtUseItem7",
			"evtOpenShop",
			"evtHoldShowScoreBoard",
			"evtCameraLockToggle",
			"evtPlayerAttackMove",
			"evtPlayerStopPosition",
			"evtPlayerHoldPosition",
			"evtPlayerPingCursor",
			"evtSelectSelf",
			"evtShowCharacterMenu",
			"evtChatHistory",
			"evtSysMenu"
		];
		bindLabel = (evt) => named("stKb_", evt);
	})))();
}

function peeks(area, themes, data) {
	const p = prefs.value;
	const b = background.value;
	switch (area) {
		case "look": {
			const src = b.global.kind === "splash" ? t("stBgSplash") : b.global.kind === "file" ? t("stPeekCustomBg") : null;
			return [
				themes.forGame.lol.value.label,
				...src ? [src] : [],
				...b.dim > 0 ? [`${t("stBgDim")} ${pct$1(b.dim)}`] : []
			];
		}
		case "anim": return [t(MOTIONS.find(([m]) => m === p.motion)?.[1] ?? "stMotionFull"), t(p.video ? "stPeekVideoOn" : "stPeekVideoOff")];
		case "sound": return [p.clicks ? `${t("stPeekClicks")} ${pct$1(p.clickVolume)}` : t("stPeekNoClicks"), ...gamePeeks(data, "sound")];
		case "plug": {
			const on = [
				p.runesAuto && t("stPeekRunes"),
				p.runesAuto && p.runesMatchup && t("stPeekMatchup"),
				p.allSplashes && t("stPeekSplashes"),
				p.autoAccept && t("stPeekAccept"),
				p.appearOffline && t("stPeekOffline")
			].filter((x) => !!x);
			return on.length ? on : [t("stPeekPlugOff")];
		}
		case "general": return [t(OPEN.find(([o]) => o === openKey(p.openOnStart))[1]), ...p.allModes ? [t("stPeekAllModes")] : []];
		default: return gamePeeks(data, area);
	}
}
function Settings({ lcu, themes, initialArea = null }) {
	const [area, setArea] = d(initialArea);
	const [focus, setFocus] = d(null);
	const [query, setQuery] = d("");
	const [data, setData] = useGameData();
	const detail = T(null);
	const extra = extensions().settingsTabs;
	A(() => {
		if (!focus || !detail.current) return;
		for (const row of detail.current.querySelectorAll("[data-name]")) {
			const hit = row.dataset.name === focus;
			if (hit && row.dataset.hit !== "true") row.scrollIntoView?.({ block: "center" });
			row.dataset.hit = hit ? "true" : "false";
		}
	});
	const open = (a, f = null) => {
		setArea(a);
		setFocus(f);
	};
	if (area) {
		const own = AREAS.find(([a]) => a === area);
		const ext = extra.find((x) => x.id === area);
		return u("section", {
			class: "rlc-settings rlc-st-panels",
			"data-area": area,
			onScroll: markScrolled,
			children: [u("header", {
				class: "rlc-st-head",
				children: [u("button", {
					type: "button",
					class: "rlc-st-back",
					"aria-label": t("back"),
					onClick: () => open(null),
					children: `‹ ${t("stTitle")}`
				}), u("h2", { children: [own ? u(Icon, { area: own[0] }) : null, own ? t(own[1]) : ext?.label()] })]
			}), u("div", {
				class: "rlc-st-detail",
				ref: detail,
				children: [
					area === "look" ? u(Appearance, { lcu }) : null,
					area === "anim" ? u(Animations, {}) : null,
					area === "sound" ? u(x, { children: [u(Sound, {}), u(GameFields, {
						data,
						setData,
						area: "sound"
					})] }) : null,
					area === "plug" ? u(Plugins, {}) : null,
					area === "general" ? u(General, {
						lcu,
						themes
					}) : null,
					area === "chat" ? u("section", {
						class: "rlc-st-card",
						children: u(Row, {
							name: t("socialPinned"),
							desc: t("socialPinnedDesc"),
							children: u(Switch, {
								label: t("socialPinned"),
								checked: prefs.value.socialPinned,
								onChange: (socialPinned) => setPrefs({ socialPinned })
							})
						})
					}) : null,
					area === "notif" || area === "chat" ? u(x, { children: [u(ChatRows, {
						data,
						setData,
						area
					}), u(GameFields, {
						data,
						setData,
						area
					})] }) : null,
					area === "game" ? u(GameFields, {
						data,
						setData,
						area: "game"
					}) : null,
					area === "keys" ? u(KeysArea, {
						data,
						setData
					}) : null,
					ext ? u(ext.render, { lcu }) : null
				]
			})]
		});
	}
	const q = fold(query.trim());
	const names = [...Object.entries(OWN_ROWS).flatMap(([a, keys]) => keys.map((k) => [a, t(k)])), ...searchNames(data)];
	const hits = q ? names.filter(([, n]) => fold(n).includes(q)) : [];
	const shown = q ? AREAS.filter(([a, name, purpose]) => fold(t(name)).includes(q) || fold(t(purpose)).includes(q) || hits.some(([h]) => h === a)) : AREAS;
	return u("section", {
		class: "rlc-settings rlc-st-panels",
		onScroll: markScrolled,
		children: [
			u("header", {
				class: "rlc-st-head",
				children: [u("h2", { children: t("stTitle") }), u("input", {
					class: "rlc-input rlc-st-search",
					type: "search",
					placeholder: t("stSearch"),
					"aria-label": t("stSearch"),
					value: query,
					onInput: (e) => setQuery(e.currentTarget.value)
				})]
			}),
			hits.length ? u("div", {
				class: "rlc-st-hits",
				role: "group",
				"aria-label": t("stFound"),
				children: hits.slice(0, 12).map(([a, n]) => u("button", {
					type: "button",
					class: "rlc-st-hit",
					onClick: () => open(a, n),
					children: [u("b", { children: n }), u("span", { children: t(AREAS.find(([x]) => x === a)[1]) })]
				}, `${a}:${n}`))
			}) : null,
			shown.length ? u("div", {
				class: "rlc-st-grid",
				children: shown.map(([a, name, purpose]) => u("button", {
					type: "button",
					class: "rlc-st-tile",
					"data-area": a,
					onClick: () => open(a),
					children: [
						u("b", {
							class: "rlc-st-tile-name",
							children: [u(Icon, { area: a }), t(name)]
						}),
						u("span", {
							class: "rlc-st-purpose",
							children: t(purpose)
						}),
						u("span", {
							class: "rlc-st-peek",
							children: peeks(a, themes, data).map((p) => u("span", {
								class: "rlc-st-tag",
								children: p
							}, p))
						})
					]
				}, a))
			}) : u("p", {
				class: "rlc-muted",
				children: t("stNothing")
			}),
			extra.length ? u("nav", {
				class: "rlc-tabs-text rlc-st-ext",
				"aria-label": t("stExtensions"),
				children: extra.map((x) => u("button", {
					type: "button",
					onClick: () => open(x.id),
					children: x.label()
				}, x.id))
			}) : null
		]
	});
}
function Animations() {
	const p = prefs.value;
	return u("section", {
		class: "rlc-st-card",
		children: [
			u(Row, {
				name: t("stMotion"),
				desc: t("stMotionDesc"),
				children: u(Seg, {
					label: t("stMotion"),
					value: p.motion,
					options: MOTIONS.map(([m, k]) => [m, t(k)]),
					onPick: (motion) => setPrefs({ motion })
				})
			}),
			u(Row, {
				name: t("stVideo"),
				desc: t("stVideoDesc"),
				children: u(Switch, {
					label: t("stVideo"),
					checked: p.video,
					onChange: (video) => setPrefs({ video })
				})
			}),
			u(Row, {
				name: t("stReadyAnim"),
				desc: t("stReadyAnimDesc"),
				children: u(Switch, {
					label: t("stReadyAnim"),
					checked: p.readyCheckAnim,
					onChange: (readyCheckAnim) => setPrefs({ readyCheckAnim })
				})
			}),
			u(Row, {
				name: t("stReadyStyle"),
				desc: t("stReadyStyleDesc"),
				children: [u("select", {
					class: "rlc-input",
					"aria-label": t("stReadyStyle"),
					value: p.readyCheckStyle,
					onChange: (e) => setPrefs({ readyCheckStyle: e.currentTarget.value }),
					children: READY_STYLES.map((s) => u("option", {
						value: s,
						children: t(READY_STYLE_NAME[s])
					}, s))
				}), u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					onClick: () => readyCheckPreview.value = true,
					children: t("stReadyPreview")
				})]
			}),
			u(Row, {
				name: t("stLobbyAnim"),
				desc: t("stLobbyAnimDesc"),
				children: u(Switch, {
					label: t("stLobbyAnim"),
					checked: p.lobbyAnim,
					onChange: (lobbyAnim) => setPrefs({ lobbyAnim })
				})
			})
		]
	});
}
function Sound() {
	const p = prefs.value;
	return u("section", {
		class: "rlc-st-card",
		children: [
			u("h3", { children: t("stInClient") }),
			u(Row, {
				name: t("stClicks"),
				desc: t("stClicksDesc"),
				children: u(Switch, {
					label: t("stClicks"),
					checked: p.clicks,
					onChange: (clicks) => setPrefs({ clicks })
				})
			}),
			u(Row, {
				name: t("stClickVol"),
				children: u(Range, {
					label: t("stClickVol"),
					value: p.clickVolume,
					min: 0,
					max: 1,
					step: .05,
					text: pct$1(p.clickVolume),
					onInput: (clickVolume) => setPrefs({ clickVolume })
				})
			}),
			u(Row, {
				name: t("socChatSound"),
				desc: t("socChatSoundDesc"),
				children: u(Switch, {
					label: t("socChatSound"),
					checked: p.chatSound,
					onChange: (chatSound) => setPrefs({ chatSound })
				})
			})
		]
	});
}
function Plugins() {
	const p = prefs.value;
	return u(x, { children: [u("section", {
		class: "rlc-st-card",
		children: [
			PLUGINS.map(([key, name, desc]) => u(Row, {
				name: t(name),
				desc: key === "dodge" && !dodgeAvailable() ? `${t(desc)} ${t("stDodgeMissing")}` : t(desc),
				children: u(Switch, {
					label: t(name),
					checked: p[key],
					onChange: (on) => setPrefs({ [key]: on })
				})
			}, key)),
			u(BuiltIns, {}),
			u(RoseRow, {}),
			u(SpotifySettings, {})
		]
	}), u(Marketplace, {})] });
}
function RoseRow() {
	useRose(true);
	const on = prefs.value.rose;
	const status = roseStatus.value;
	const state = status === "connected" ? t("roseConnected") : status === "searching" || status === "off" ? t("roseSearching") : t("roseAbsent");
	return u(Row, {
		name: t("roseName"),
		desc: t("roseDesc"),
		children: [u("span", {
			class: "rlc-st-rose",
			"data-status": status,
			children: [u("span", {
				role: "status",
				children: state
			}), u("button", {
				type: "button",
				class: "rlc-mk-link",
				onClick: () => void request("POST", "/riotclient/open-url-in-browser", ROSE_URL).catch(() => {}),
				children: t("roseLink")
			})]
		}), u("input", {
			type: "checkbox",
			role: "switch",
			class: "rlc-st-switch",
			"aria-label": t("roseName"),
			checked: on,
			disabled: !on && status !== "connected",
			onChange: (e) => {
				const rose = e.currentTarget.checked;
				setPrefs({ rose });
				if (rose) startRose();
			}
		})]
	});
}
function Appearance({ lcu }) {
	return u("div", {
		class: "rlc-st-appearance",
		children: [u("section", {
			class: "rlc-st-card",
			children: [u(Row, {
				name: t("homeBareSetting"),
				desc: t("homeBareDesc"),
				children: u(Switch, {
					label: t("homeBareSetting"),
					checked: prefs.value.homeBare,
					onChange: (homeBare) => setPrefs({ homeBare })
				})
			}), u(Row, {
				name: t("riftMapSetting"),
				desc: t("riftMapDesc"),
				children: u(Switch, {
					label: t("riftMapSetting"),
					checked: prefs.value.riftMap,
					onChange: (riftMap) => setPrefs({ riftMap })
				})
			})]
		}), u(BackgroundSection, { lcu })]
	});
}
function BackgroundSection({ lcu }) {
	const b = background.value;
	const [screen, setScreen] = d("global");
	const [picking, setPicking] = d(false);
	const current = screen === "global" ? b.global : b.screens[screen] ?? { kind: "none" };
	const setSource = (src) => setBackground(screen === "global" ? {
		...b,
		global: src
	} : {
		...b,
		scope: "screens",
		screens: {
			...b.screens,
			[screen]: src
		}
	});
	const onFile = async (file) => {
		if (!file) return;
		if (!MEDIA.test(file.type)) return void window.Toast?.error(t("stFileType"));
		if (file.size > 157286400) return void window.Toast?.error(t("stFileTooBig"));
		const key = `bg-${Date.now()}`;
		const saved = await putMedia(key, file);
		if (!saved) return void window.Toast?.error(t("stFileFailed"));
		if (saved === "session") window.Toast?.error(t("stFileSession"));
		const previous = current.kind === "file" ? current.key : null;
		setSource({
			kind: "file",
			key,
			mime: file.type
		});
		const latest = background.value;
		const inUse = [latest.global, ...Object.values(latest.screens)].some((s) => s?.kind === "file" && s.key === previous);
		if (previous && !inUse) deleteMedia(previous);
	};
	const slider = (label, desc, key, max, step, text) => {
		const value = Math.min(max, b[key]);
		return u(Row, {
			name: t(label),
			desc: t(desc),
			children: u(Range, {
				label: t(label),
				dataKey: key,
				value,
				min: 0,
				max,
				step,
				text: text(value),
				onInput: (v) => setBackground({
					...b,
					[key]: Math.min(max, Math.max(0, v))
				})
			})
		});
	};
	return u("section", {
		class: "rlc-st-bg rlc-st-card",
		"data-name": t("stBackground"),
		children: [
			u("h3", { children: t("stBackground") }),
			u(Row, {
				name: t("stBgScreen"),
				desc: t("stBgScreenDesc"),
				children: u("div", {
					class: "rlc-chip-row",
					children: ["global", ...BG_SCREENS].map((s) => u("button", {
						type: "button",
						class: "rlc-queue-chip",
						"aria-pressed": screen === s,
						onClick: () => setScreen(s),
						children: s === "global" ? t("stBgAll") : t(SCREEN_LABEL[s])
					}, s))
				})
			}),
			u(Row, {
				name: t("stBgSource"),
				desc: t("stBgSourceDesc"),
				children: u("div", {
					class: "rlc-chip-row",
					children: [
						u("button", {
							type: "button",
							class: "rlc-queue-chip",
							"aria-pressed": current.kind === "none",
							onClick: () => setSource({ kind: "none" }),
							children: t("stBgNone")
						}),
						u("button", {
							type: "button",
							class: "rlc-queue-chip",
							"aria-pressed": current.kind === "splash",
							onClick: () => setPicking(!picking),
							children: t("stBgSplash")
						}),
						u("label", {
							class: "rlc-queue-chip",
							"aria-pressed": current.kind === "file",
							children: [t("stBgFile"), u("input", {
								type: "file",
								accept: "image/png,image/jpeg,image/webp,image/gif,video/webm,video/mp4",
								hidden: true,
								onChange: (e) => void onFile(e.currentTarget.files?.[0])
							})]
						})
					]
				})
			}),
			picking ? u(SplashPicker, {
				lcu,
				onPick: (skinId) => (setSource({
					kind: "splash",
					skinId
				}), setPicking(false))
			}) : null,
			screen === "global" ? u(Row, {
				name: t("stBgRandom"),
				desc: t("stBgRandomDesc"),
				children: u(Switch, {
					label: t("stBgRandom"),
					checked: b.random,
					onChange: (random) => setBackground({
						...b,
						random
					})
				})
			}) : null,
			slider("stBgDim", "stBgDimDesc", "dim", DIM_MAX, .05, pct$1),
			slider("stBgBlur", "stBgBlurDesc", "blur", 20, 1, (v) => `${v}px`)
		]
	});
}
function SplashPicker({ lcu, onPick }) {
	const [champions, setChampions] = d([]);
	const [query, setQuery] = d("");
	const [champion, setChampion] = d(null);
	const [skins, setSkins] = d([]);
	A(() => {
		lcu.game.champions().then((m) => setChampions([...m.values()].sort((a, b) => a.name.localeCompare(b.name))));
	}, [lcu]);
	A(() => {
		setSkins([]);
		if (!champion) return;
		let live = true;
		getJson(`/lol-game-data/assets/v1/champions/${champion}.json`).then((c) => live && setSkins(c?.skins ?? []));
		return () => void (live = false);
	}, [champion]);
	const q = query.trim().toLowerCase();
	return u("div", {
		class: "rlc-st-picker",
		children: [
			u("input", {
				class: "rlc-input",
				placeholder: t("searchChampion"),
				"aria-label": t("searchChampion"),
				value: query,
				onInput: (e) => setQuery(e.currentTarget.value)
			}),
			u("div", {
				class: "rlc-chip-row",
				children: champions.filter((c) => q && c.name.toLowerCase().includes(q)).slice(0, 12).map((c) => u("button", {
					type: "button",
					class: "rlc-queue-chip",
					"aria-pressed": champion === c.id,
					onClick: () => setChampion(c.id),
					children: c.name
				}, c.id))
			}),
			u("div", {
				class: "rlc-cn-strip",
				children: skins.map((s) => u("button", {
					type: "button",
					class: "rlc-cn-card",
					"aria-label": s.name,
					title: s.name,
					"data-owned": "true",
					style: s.tilePath ? { backgroundImage: `url("${s.tilePath}")` } : void 0,
					onClick: () => onPick(s.id),
					children: u("span", { children: s.name })
				}, s.id))
			})
		]
	});
}
function PotatoRow() {
	const [on, setOn] = d(null);
	A(() => {
		let live = true;
		readPotato().then((v) => live && setOn(v));
		return () => void (live = false);
	}, []);
	if (on === null) return null;
	return u(Row, {
		name: t("perfPotato"),
		desc: t("perfPotatoDesc"),
		children: u(Switch, {
			label: t("perfPotato"),
			checked: on,
			onChange: (v, el) => void writePotato(v).then(() => setOn(v), () => el.checked = on)
		})
	});
}
function General({ lcu, themes }) {
	const p = prefs.value;
	const report = () => errorReport({
		phase: lcu.gameflowPhase.value.data ?? null,
		theme: themes.forGame.lol.value.name
	});
	return u("section", {
		class: "rlc-st-card rlc-st-general",
		children: [
			u(Row, {
				name: t("stOpenOnStart"),
				desc: t("stOpenOnStartDesc"),
				children: u(Seg, {
					label: t("stOpenOnStart"),
					value: openKey(p.openOnStart),
					options: OPEN.map(([o, k]) => [o, t(k)]),
					onPick: (v) => setPrefs({ openOnStart: v === "last" ? null : v === "true" })
				})
			}),
			u(Row, {
				name: t("stAllModes"),
				desc: t("stAllModesDesc"),
				children: u(Switch, {
					label: t("stAllModes"),
					checked: p.allModes,
					onChange: (allModes) => setPrefs({ allModes })
				})
			}),
			u(Row, {
				name: t("stFullscreen"),
				desc: t("stFullscreenDesc"),
				children: u(Switch, {
					label: t("stFullscreen"),
					checked: p.fullscreen,
					onChange: (fullscreen) => setPrefs({ fullscreen })
				})
			}),
			u(Row, {
				name: t("perfLite"),
				desc: t(p.lite === "auto" ? isLite("auto", liteAuto.value) ? "perfLiteDescAutoOn" : "perfLiteDescAutoOff" : "perfLiteDesc"),
				children: u(Seg, {
					label: t("perfLite"),
					value: p.lite,
					options: LITE.map(([v, k]) => [v, t(k)]),
					onPick: (lite) => setPrefs({ lite })
				})
			}),
			u(PotatoRow, {}),
			u(Row, {
				name: t("stShortcut"),
				desc: t("stShortcutDesc"),
				children: u("span", {
					class: "rlc-st-key",
					children: "Ctrl + Shift + F12"
				})
			}),
			u(Row, {
				name: t("versionLabel"),
				desc: t("versionDesc"),
				children: u("span", {
					class: "rlc-muted",
					children: `Endfield Reimagined · ReimaginedLC 0.2.37`
				})
			}),
			u(Row, {
				name: t("stReport"),
				desc: t(lastError() ? "stReportDescErr" : "stReportDesc"),
				children: u("button", {
					type: "button",
					class: "rlc-button",
					"data-report": "copy",
					onClick: () => void copyText(report(), t("stAiCopied")),
					children: t("stReportCopy")
				})
			})
		]
	});
}
var ICONS, Icon, AREAS, OWN_ROWS, fold, OPEN, READY_STYLE_NAME, MOTIONS, openKey, markScrolled, PLUGINS, ROSE_URL, SCREEN_LABEL, DIM_MAX, LITE;
function init_Settings() {
	return (init_Settings = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_prefs();
		init_ReadyCheck();
		init_perf();
		init_background();
		init_report();
		init_extensions();
		init_Marketplace();
		init_rose();
		init_dodge();
		init_SpotifyWidget();
		init_request();
		init_data();
		init_controls();
		init_game();
		init_jsxRuntime();
		ICONS = {
			look: "M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M12 4a8 8 0 0 0 0 16z",
			anim: "M4 12c4-8 12 8 16 0",
			sound: "M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6",
			plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4",
			general: "M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 3v3M12 18v3M3 12h3M18 12h3",
			notif: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20h4",
			chat: "M4 5h16v11H9l-5 4z",
			game: "M6 9h12a3 3 0 0 1 3 3v2a3 3 0 0 1-5 2l-1-1H9l-1 1a3 3 0 0 1-5-2v-2a3 3 0 0 1 3-3z",
			keys: "M5 8h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM7 12h.01M11 12h.01M15 12h2"
		};
		Icon = ({ area }) => u("svg", {
			class: "rlc-st-icon",
			viewBox: "0 0 24 24",
			"aria-hidden": "true",
			children: u("path", { d: ICONS[area] })
		});
		AREAS = [
			[
				"look",
				"stAppearance",
				"stPurLook"
			],
			[
				"anim",
				"stAreaAnim",
				"stPurAnim"
			],
			[
				"sound",
				"stAreaSound",
				"stPurSound"
			],
			[
				"plug",
				"stAreaPlug",
				"stPurPlug"
			],
			[
				"general",
				"stGeneral",
				"stPurGeneral"
			],
			[
				"notif",
				"stAreaNotif",
				"stPurNotif"
			],
			[
				"chat",
				"stAreaChat",
				"stPurChat"
			],
			[
				"game",
				"stGame",
				"stPurGame"
			],
			[
				"keys",
				"stAreaKeys",
				"stPurKeys"
			]
		];
		OWN_ROWS = {
			look: [
				"stBackground",
				"stBgScreen",
				"stBgSource",
				"stBgRandom",
				"stBgDim",
				"stBgBlur"
			],
			anim: [
				"stMotion",
				"stVideo",
				"stReadyAnim",
				"stReadyStyle",
				"stLobbyAnim"
			],
			sound: ["stClicks", "stClickVol"],
			plug: [
				"stRunesAuto",
				"stRunesMatchup",
				"stRunesLock",
				"stAllSplashes",
				"mkAutoAccept",
				"mkAcceptDelay",
				"mkOffline",
				"roseName",
				"spName",
				"spStatus",
				"mkTitle"
			],
			general: [
				"stOpenOnStart",
				"perfLite",
				"perfPotato",
				"stShortcut",
				"versionLabel",
				"stReport"
			],
			chat: ["socialPinned"]
		};
		fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
		OPEN = [
			["last", "stOpenLast"],
			["true", "stOpenOn"],
			["false", "stOpenOff"]
		];
		READY_STYLE_NAME = {
			iris: "rcIris",
			curtain: "rcCurtain",
			wave: "rcWave",
			band: "rcBand",
			card: "rcCard",
			cinema: "rcCinema"
		};
		MOTIONS = [
			["full", "stMotionFull"],
			["reduced", "stMotionReduced"],
			["off", "stMotionOff"]
		];
		openKey = (v) => v === null ? "last" : v ? "true" : "false";
		markScrolled = (e) => {
			const el = e.currentTarget;
			if (el.scrollTop > 4) el.dataset.scrolled = "";
			else delete el.dataset.scrolled;
		};
		PLUGINS = [
			[
				"runesAuto",
				"stRunesAuto",
				"stRunesAutoDesc"
			],
			[
				"runesMatchup",
				"stRunesMatchup",
				"stRunesMatchupDesc"
			],
			[
				"runesApplyOnLock",
				"stRunesLock",
				"stRunesLockDesc"
			],
			[
				"allSplashes",
				"stAllSplashes",
				"stAllSplashesDesc"
			],
			[
				"dodge",
				"stDodge",
				"stDodgeDesc"
			]
		];
		ROSE_URL = "https://github.com/Alban1911/Rose";
		SCREEN_LABEL = {
			home: "home",
			lobby: "lobby",
			profile: "navProfile",
			collection: "navCollection",
			postgame: "railPostGame"
		};
		DIM_MAX = .85;
		LITE = [
			["auto", "perfLiteAuto"],
			["on", "perfLiteOn"],
			["off", "perfLiteOff"]
		];
	})))();
}

init_Settings();
export { Settings };