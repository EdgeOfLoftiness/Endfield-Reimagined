import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { S as init_preact, f as T, h as init_hooks, l as A, m as d, n as u, p as b, t as init_jsxRuntime, u as F, w as x } from "./vendor.js";
import { d as request, u as init_request } from "./lcu.js";
import { g as tierLabel, i as getJson, o as init_data } from "./screens-profile.js";
import { a as init_RankNotices, g as previewPlay, h as init_CaseOpening, m as CaseOpening, s as queueText } from "./endfield.js";
import { C as readPotato, D as readyCheckPreview, E as init_ReadyCheck, H as errorReport, J as musicMuted, Q as sfxVolume, S as liteAuto, T as READY_STYLES, U as init_report, W as lastError, Y as muteMusic, Z as saveClientAudio, _t as previewCelebration, at as init_rankNotices, b as init_perf, bt as setPrefs, gt as init_celebrations, ot as previewRankNotice, q as init_sound, r as windowSizes, t as init_riotWindow, vt as init_prefs, w as writePotato, x as isLite, yt as prefs } from "./shell.js";
import { A as startRose, O as roseStatus, S as init_rose, a as installed, c as loadCatalog, d as saveInstalled, g as init_SpotifyWidget, i as init_market, j as useRose, m as SpotifySettings, n as changed, o as key, r as folderPlugins, s as latestSha, t as EntryNotFound, u as resolveInstall } from "./plugins.js";
import { _ as putMedia, c as MAX_MEDIA_BYTES, d as background, f as deleteMedia, l as MEDIA, m as init_background, o as BG_SCREENS, v as setBackground } from "./theme.js";
import { a as Seg, c as fold$1, i as SearchContext, l as init_controls, n as Range, o as Switch, r as Row, s as VolumeRow, t as Card, u as pct$1 } from "./screens-settings.js";
import { n as init_extensions, t as extensions } from "./extensions.js";
import { n as dodgeAvailable, r as init_dodge } from "./dodge.js";
import { a as loadCaseContents, i as init_contents, n as SKIN_ODDS, o as sampleContents, t as HEXTECH_ODDS } from "./contents.js";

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
	const q = fold(query.trim());
	const shown = q ? list.filter((l) => fold(`${l.name} ${l.author} ${l.description}`).includes(q)) : list;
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
var fold, openCode;
function init_Marketplace() {
	return (init_Marketplace = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_prefs();
		init_controls();
		init_market();
		init_jsxRuntime();
		fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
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
function placeOf(cat, key) {
	const group = GROUPS$1.find(([, , keys]) => keys.includes(key));
	return group ? [group[0], group[1]] : BY_CATEGORY[cat] ?? ["controls", "stGg_other"];
}
function formatBind(raw) {
	if (typeof raw !== "string") return t("stUnbound");
	const alts = raw.split(",").map((alt) => [...alt.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]).filter((k) => k !== "<Unbound>")).filter((keys) => keys.length).map((keys) => keys.map((k) => k.length === 1 ? k.toUpperCase() : k.replace(/^Button (\d)$/, "Mouse $1")).join(" + "));
	return alts.length ? alts.join(" / ") : t("stUnbound");
}
function sectionsOf(data, area) {
	if (!data.schema) return [];
	const out = new Map();
	for (const [g, section] of GROUPS$1) if (g === area && !out.has(section)) out.set(section, []);
	for (const [cat, fields] of Object.entries(data.schema)) for (const [key, def] of Object.entries(fields ?? {})) {
		const [a, section] = placeOf(cat, key);
		if (a === area) out.get(section)?.push([
			cat,
			key,
			def?.default
		]);
	}
	const rank = (key) => {
		const group = GROUPS$1.find(([, , keys]) => keys.includes(key));
		return group ? group[2].indexOf(key) : 999;
	};
	return [...out.entries()].filter(([, list]) => list.length).map(([section, list]) => [section, list.map((f, i) => [f, i]).sort((x, y) => rank(x[0][1]) - rank(y[0][1]) || x[1] - y[1]).map(([f]) => f)]);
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
	return u(x, { children: sectionsOf(data, area).map(([section, list]) => u(Card, {
		title: t(section),
		"data-card": section,
		children: list.map(([cat, key, def]) => {
			const name = fieldLabel(key);
			const info = settingInfo(key);
			const current = values[cat]?.[key] ?? def;
			const dataKey = `${cat}.${key}`;
			const muteKey = key.endsWith("Volume") ? `${key.slice(0, -6)}Mute` : null;
			if (key.endsWith("Mute") && typeof schema[cat]?.[`${key.slice(0, -4)}Volume`]?.default === "number") return null;
			if (muteKey && typeof def === "number" && typeof schema[cat]?.[muteKey]?.default === "boolean") {
				const muted = (values[cat]?.[muteKey] ?? schema[cat][muteKey].default) === true;
				return u(VolumeRow, {
					name,
					desc: info?.desc,
					dataKey,
					muted,
					value: Number(current),
					max: def > 1 || Number(current) > 1 ? 100 : 1,
					onMute: (m) => void save(cat, muteKey, m),
					onChange: (v, el) => void save(cat, key, v, el)
				}, key);
			}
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
		})
	}, section)) });
}
function ChatRows({ data, setData, area, title, children }) {
	const chat = data.chat;
	const rows = CHAT_ROWS[area].filter((r) => chat && typeof chat[r.key] === "boolean");
	if (!chat || !rows.length) return children ? u(Card, {
		title,
		children
	}) : null;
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
	return u(Card, {
		title,
		children: [rows.map((r) => u(Row, {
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
		}, r.key)), children]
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
	return u(x, { children: [quick.length ? u(Card, {
		title: t("stQuickcast"),
		children: [u("p", {
			class: "rlc-muted",
			children: t("stQuickcastDesc")
		}), quick.map(([key, on]) => {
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
		})]
	}) : null, u(Card, {
		title: t("stBinds"),
		children: [u("p", {
			class: "rlc-muted",
			children: t("stBindsNote")
		}), BINDS.filter((evt) => bind(evt) !== void 0).map((evt) => u(Row, {
			name: bindLabel(evt),
			children: u("span", {
				class: "rlc-st-key",
				children: formatBind(bind(evt))
			})
		}, evt))]
	})] });
}
var isRecord, named, settingInfo, fieldLabel, GROUPS$1, BY_CATEGORY, ENUMS, CHAT_ROWS, BINDS, bindLabel;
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
		GROUPS$1 = [
			[
				"gaudio",
				"stGg_audio",
				["EnableAudio", "ThemeMusic"]
			],
			[
				"gaudio",
				"stGg_volume",
				[
					"MasterVolume",
					"MasterMute",
					"MusicVolume",
					"MusicMute",
					"SfxVolume",
					"SfxMute",
					"AnnouncerVolume",
					"AnnouncerMute",
					"VoiceVolume",
					"VoiceMute",
					"PlayerVoiceVolume",
					"PlayerVoiceMute",
					"PingsVolume",
					"PingsMute",
					"NotificationsVolume",
					"NotificationsMute",
					"AmbienceVolume",
					"AmbienceMute"
				]
			],
			[
				"controls",
				"stGg_mouse",
				[
					"GameMouseSpeed",
					"CursorScale",
					"CursorOverride",
					"ShowCursorLocator",
					"OSXMouseAcceleration",
					"BindSysKeys"
				]
			],
			[
				"controls",
				"stGg_camera",
				[
					"CameraLockMode",
					"MapScrollSpeed",
					"KeyboardScrollSpeed",
					"MiddleClickDragScrollEnabled",
					"ScrollSmoothingEnabled",
					"SnapCameraOnRespawn"
				]
			],
			[
				"controls",
				"stGg_attack",
				[
					"Movement Mode",
					"AutoAcquireTarget",
					"EnableTargetedAttackMove",
					"TargetChampionsOnlyAsToggle",
					"PredictMovement"
				]
			],
			[
				"controls",
				"stGg_cast",
				[
					"SmartCastOnKeyRelease",
					"SmartCastWithIndicator_CastWhenNewSpellSelected",
					"ClampCastTargetLocationWithinMaxRange",
					"DisableHudSpellClick"
				]
			],
			[
				"hud",
				"stGg_layout",
				[
					"GlobalScale",
					"ShowTeamFramesOnLeft",
					"MirroredScoreboard",
					"AutoDisplayTarget",
					"ObjectiveVoteScale",
					"EternalsMilestoneDisplayMode"
				]
			],
			[
				"hud",
				"stGg_minimap",
				[
					"MinimapScale",
					"FlipMiniMap",
					"MinimapMoveSelf",
					"MinimapEnableAllTimers",
					"ShowNeutralCamps",
					"ShowOffScreenPointsOfInterest",
					"RecommendJunglePaths"
				]
			],
			[
				"hud",
				"stGg_names",
				[
					"DrawHealthBars",
					"ShowSummonerNames",
					"ShowSummonerNamesInScoreboard",
					"HidePlayerNames",
					"RelativeTeamColors"
				]
			],
			[
				"hud",
				"stGg_spells",
				[
					"NumericCooldownFormat",
					"ShowSpellCosts",
					"ShowSpellRecommendations",
					"ShowAttackRadius",
					"ShowTurretRangeIndicators",
					"EnableLineMissileVis"
				]
			],
			[
				"hud",
				"stGg_combat",
				[]
			],
			[
				"hud",
				"stGg_alerts",
				[
					"FlashScreenWhenDamaged",
					"FlashScreenWhenStunned",
					"LossOfControlEnabled",
					"ShowSlows"
				]
			],
			[
				"gchat",
				"stGg_chat",
				[
					"ChatChannelVisibility",
					"ChatScale",
					"ShowAlliedChat",
					"ShowAllChannelChat",
					"ShowTimestamps"
				]
			],
			[
				"gchat",
				"stGg_emotes",
				[
					"EmotePopupUIDisplayMode",
					"EmoteSize",
					"HideEnemySummonerEmotes",
					"HideReciprocityFist"
				]
			],
			[
				"gchat",
				"stGg_voice",
				["ShowVoiceChatHalos", "ShowVoicePanelWithScoreboard"]
			],
			[
				"graphics",
				"stGg_window",
				["WindowMode", "WaitForVerticalSync"]
			],
			[
				"graphics",
				"stGg_effects",
				[
					"HideEyeCandy",
					"ShowGodray",
					"EnableHUDAnimations"
				]
			],
			[
				"hud",
				"stGg_other",
				[]
			],
			[
				"controls",
				"stGg_other",
				[]
			]
		];
		BY_CATEGORY = {
			Volume: ["gaudio", "stGg_volume"],
			FloatingText: ["hud", "stGg_combat"],
			LossOfControl: ["hud", "stGg_alerts"],
			Voice: ["gchat", "stGg_voice"],
			Performance: ["graphics", "stGg_effects"],
			HUD: ["hud", "stGg_other"]
		};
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

function useClientDoc(path, schemaVersion) {
	const [doc, setDoc] = d(void 0);
	A(() => {
		let live = true;
		getJson(path).then((d) => live && setDoc(d?.data ?? {}));
		return () => void (live = false);
	}, [path]);
	const save = (patch) => {
		setDoc((d) => ({
			...d ?? {},
			...patch
		}));
		request("PATCH", path, {
			schemaVersion,
			data: patch
		}).catch(() => {});
	};
	return [doc, save];
}
function WindowSizeRow() {
	const [video, saveVideo] = useClientDoc(localPath("video"), 1);
	const [sizes, setSizes] = d([]);
	const [fallback, setFallback] = d(null);
	A(() => {
		let live = true;
		windowSizes().then((s) => live && setSizes(s));
		getJson("/riotclient/zoom-scale").then((z) => live && typeof z === "number" && setFallback(z));
		return () => void (live = false);
	}, []);
	if (!sizes.length) return null;
	const current = num(video, "ZoomScale", fallback ?? 1);
	return u(Row, {
		name: t("stWindowSize"),
		desc: t("stWindowSizeDesc"),
		children: u(Seg, {
			label: t("stWindowSize"),
			dataKey: "video.ZoomScale",
			value: current,
			options: sizes.map((s) => [s.scale, `${s.width} × ${s.height}`]),
			onPick: (ZoomScale) => saveVideo({ ZoomScale })
		})
	});
}
function UiScaleRow() {
	return u(Row, {
		name: t("stUiScale"),
		desc: t("stUiScaleDesc"),
		children: u(Seg, {
			label: t("stUiScale"),
			dataKey: "uiScale",
			value: prefs.value.uiScale,
			options: UI_SCALES.map(([v, k]) => [v, t(k)]),
			onPick: (uiScale) => setPrefs({ uiScale })
		})
	});
}
function ClientGeneralRows() {
	const [ux, saveUx] = useClientDoc(localPath("lol-user-experience"), 3);
	const [general, saveGeneral] = useClientDoc(accountPath("lol-general"), 1);
	return u(x, { children: [
		u(WindowSizeRow, {}),
		u(UiScaleRow, {}),
		u(Row, {
			name: t("stCloseInGame"),
			desc: t("stCloseInGameDesc"),
			children: u(Switch, {
				label: t("stCloseInGame"),
				dataKey: "ux.closeLeagueClientDuringGame",
				checked: flag(ux, "closeLeagueClientDuringGame", false),
				onChange: (v) => saveUx({ closeLeagueClientDuringGame: v })
			})
		}),
		u(Row, {
			name: t("stAbilityPreviews"),
			desc: t("stAbilityPreviewsDesc"),
			children: u(Switch, {
				label: t("stAbilityPreviews"),
				dataKey: "ux.abilityPreviewsDisabled",
				checked: !flag(ux, "abilityPreviewsDisabled", false),
				onChange: (v) => saveUx({ abilityPreviewsDisabled: !v })
			})
		}),
		u(Row, {
			name: t("stCrashReports"),
			desc: t("stCrashReportsDesc"),
			children: u(Switch, {
				label: t("stCrashReports"),
				dataKey: "general.uploadCrashReports",
				checked: flag(general, "uploadCrashReports", true),
				onChange: (v) => saveGeneral({ uploadCrashReports: v })
			})
		})
	] });
}
function NotificationRows() {
	const [notif, save] = useClientDoc(accountPath("lol-notifications"), 1);
	return u(x, { children: [
		u(Row, {
			name: t("stBlockInvites"),
			desc: t("stBlockInvitesDesc"),
			children: u(Switch, {
				label: t("stBlockInvites"),
				dataKey: "notif.blockNonFriendGameInvites",
				checked: flag(notif, "blockNonFriendGameInvites", false),
				onChange: (v) => save({ blockNonFriendGameInvites: v })
			})
		}),
		u(Row, {
			name: t("stCollectionNotifs"),
			desc: t("stCollectionNotifsDesc"),
			children: u(Switch, {
				label: t("stCollectionNotifs"),
				dataKey: "notif.disableCollectionsNotifications",
				checked: !flag(notif, "disableCollectionsNotifications", false),
				onChange: (v) => save({ disableCollectionsNotifications: !v })
			})
		}),
		u(Row, {
			name: t("stEsportsNotifs"),
			desc: t("stEsportsNotifsDesc"),
			children: u(Switch, {
				label: t("stEsportsNotifs"),
				dataKey: "notif.disableEsportsNotifications",
				checked: !flag(notif, "disableEsportsNotifications", false),
				onChange: (v) => save({ disableEsportsNotifications: !v })
			})
		})
	] });
}
function MoreUnreadsRow() {
	const [chat, save] = useClientDoc(accountPath("lol-chat"), 1);
	return u(Row, {
		name: t("stMoreUnreads"),
		desc: t("stMoreUnreadsDesc"),
		children: u(Switch, {
			label: t("stMoreUnreads"),
			dataKey: "chat.moreUnreadsEnabled",
			checked: flag(chat, "moreUnreadsEnabled", true),
			onChange: (v) => save({ moreUnreadsEnabled: v })
		})
	});
}
function ChampionVoiceRows() {
	const [audio, save] = useClientDoc(localPath("lol-audio"), 5);
	return u(Card, {
		title: t("stCardChampSounds"),
		children: [
			u(Row, {
				name: t("stPickQuote"),
				desc: t("stPickQuoteDesc"),
				children: u(Switch, {
					label: t("stPickQuote"),
					dataKey: "audio.pickChampVoEnabled",
					checked: flag(audio, "pickChampVoEnabled", true),
					onChange: (v) => save({ pickChampVoEnabled: v })
				})
			}),
			u(Row, {
				name: t("stBanQuote"),
				desc: t("stBanQuoteDesc"),
				children: u(Switch, {
					label: t("stBanQuote"),
					dataKey: "audio.banChampVoEnabled",
					checked: flag(audio, "banChampVoEnabled", true),
					onChange: (v) => save({ banChampVoEnabled: v })
				})
			}),
			u(Row, {
				name: t("stAmbientSfx"),
				desc: t("stAmbientSfxDesc"),
				children: u(Switch, {
					label: t("stAmbientSfx"),
					dataKey: "audio.ambientSfxEnabled",
					checked: flag(audio, "ambientSfxEnabled", true),
					onChange: (v) => save({ ambientSfxEnabled: v })
				})
			})
		]
	});
}
function anonymityFromGame(g) {
	const anon = !!g?.anonymityEnabled;
	const nameOnly = !!g?.nameOnlyAnonymityEnabled;
	return {
		everything: !nameOnly && anon,
		mine: nameOnly || anon
	};
}
function anonymityToGame(current, key, value) {
	const client = {
		anonymityEnabled: current.everything,
		nameOnlyAnonymityEnabled: !(key === "everything" && !value) && current.mine
	};
	if (key === "everything") client.anonymityEnabled = value;
	else client.nameOnlyAnonymityEnabled = value;
	return {
		anonymityEnabled: client.nameOnlyAnonymityEnabled || client.anonymityEnabled,
		nameOnlyAnonymityEnabled: client.nameOnlyAnonymityEnabled && !client.anonymityEnabled
	};
}
function PrivacyArea() {
	const [view, setView] = d(void 0);
	const [privacy, setPrivacy] = d(void 0);
	const [hud, setHud] = d(null);
	A(() => {
		let live = true;
		getJson("/lol-summoner-profiles/v1/get-privacy-view").then((v) => live && setView(v));
		getJson("/lol-summoner/v1/current-summoner/profile-privacy").then((p) => live && setPrivacy(p));
		getJson("/lol-game-settings/v1/game-settings").then((g) => live && setHud(g?.HUD?.HidePlayerNames === true));
		return () => void (live = false);
	}, []);
	const state = anonymityFromGame(view);
	const setAnon = (key, value) => {
		const next = anonymityToGame(state, key, value);
		setView(next);
		request("POST", "/lol-summoner-profiles/v1/pco/privacy", next).catch(() => {});
	};
	const setHidden = (value) => {
		setHud(value);
		request("PATCH", "/lol-game-settings/v1/game-settings", { HUD: { HidePlayerNames: value } }).then(() => request("POST", "/lol-game-settings/v1/save")).catch(() => {});
	};
	const canPrivate = privacy?.enabledState === "ENABLED";
	const setProfile = (value) => {
		const setting = value ? "PRIVATE" : "PUBLIC";
		setPrivacy((p) => ({
			...p ?? {},
			setting
		}));
		request("PUT", "/lol-summoner/v1/current-summoner/profile-privacy", setting).catch(() => {});
	};
	return u(x, { children: [u(Card, {
		title: t("stCardAnonymous"),
		children: [
			u(Row, {
				name: t("stHideMyName"),
				desc: t("stHideMyNameDesc"),
				children: u(Switch, {
					label: t("stHideMyName"),
					dataKey: "privacy.mine",
					checked: state.mine,
					onChange: (v) => setAnon("mine", v)
				})
			}),
			u(Row, {
				name: t("stHideOthers"),
				desc: t("stHideOthersDesc"),
				children: u(Switch, {
					label: t("stHideOthers"),
					dataKey: "privacy.others",
					checked: !!hud,
					onChange: setHidden
				})
			}),
			u(Row, {
				name: t("stHideEverything"),
				desc: t("stHideEverythingDesc"),
				children: u(Switch, {
					label: t("stHideEverything"),
					dataKey: "privacy.everything",
					checked: state.everything,
					onChange: (v) => setAnon("everything", v)
				})
			})
		]
	}), u(Card, {
		title: t("stCardProfile"),
		children: u(Row, {
			name: t("stPrivateProfile"),
			desc: t(canPrivate ? "stPrivateProfileDesc" : "stPrivateProfileOff"),
			children: canPrivate ? u(Switch, {
				label: t("stPrivateProfile"),
				dataKey: "privacy.profile",
				checked: privacy?.setting === "PRIVATE",
				onChange: setProfile
			}) : u("span", {
				class: "rlc-st-value",
				children: t("stUnavailable")
			})
		})
	})] });
}
function KeyCapture({ label, value, dataKey, onSet }) {
	const [listening, setListening] = d(false);
	A(() => {
		if (!listening) return;
		const onKey = (e) => {
			e.preventDefault();
			e.stopPropagation();
			setListening(false);
			if (e.code === "Escape") return;
			const mapped = PTT_KEYS[e.code];
			if (mapped) onSet(mapped);
		};
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	}, [listening]);
	return u("span", {
		class: "rlc-st-keycap",
		children: [u("button", {
			type: "button",
			class: "rlc-button",
			"data-variant": "pill",
			"data-key": dataKey,
			"aria-label": label,
			"aria-pressed": listening,
			onClick: () => setListening((l) => !l),
			children: listening ? t("stPressKey") : keyLabel(value)
		}), value && value !== "[<Unbound>]" ? u("button", {
			type: "button",
			class: "rlc-button",
			"data-variant": "pill",
			"aria-label": `${t("stClearKey")}: ${label}`,
			onClick: () => onSet(UNBOUND),
			children: "×"
		}) : null]
	});
}
function VoiceArea() {
	const [account, saveAccount] = useClientDoc(accountPath("lol-premade-voice"), 1);
	const [local, saveLocal] = useClientDoc(localPath("lol-premade-voice"), 1);
	const [devices, setDevices] = d(null);
	A(() => {
		let live = true;
		getJson("/lol-premade-voice/v1/capturedevices").then((d) => live && setDevices(Array.isArray(d) ? d : null));
		return () => void (live = false);
	}, []);
	const mode = text(account, "inputMode", "voiceActivity");
	const ptt = mode === "pushToTalk";
	const device = text(local, "currentCaptureDeviceHandle", "Default System Device");
	return u(x, { children: [u(Card, {
		title: t("stCardVoiceJoin"),
		children: [
			u(Row, {
				name: t("stVoiceAutoJoin"),
				desc: t("stVoiceAutoJoinDesc"),
				children: u(Switch, {
					label: t("stVoiceAutoJoin"),
					dataKey: "voice.autoJoin",
					checked: flag(account, "autoJoin", true),
					onChange: (v) => saveAccount({ autoJoin: v })
				})
			}),
			u(Row, {
				name: t("stVoiceAutoJoinTeam"),
				desc: t("stVoiceAutoJoinTeamDesc"),
				children: u(Switch, {
					label: t("stVoiceAutoJoinTeam"),
					dataKey: "voice.autoJoinTeamVoice",
					checked: flag(account, "autoJoinTeamVoice", true),
					onChange: (v) => saveAccount({ autoJoinTeamVoice: v })
				})
			}),
			u(Row, {
				name: t("stVoiceMuteOnJoin"),
				desc: t("stVoiceMuteOnJoinDesc"),
				children: u(Switch, {
					label: t("stVoiceMuteOnJoin"),
					dataKey: "voice.muteOnConnect",
					checked: flag(account, "muteOnConnect", true),
					onChange: (v) => saveAccount({ muteOnConnect: v })
				})
			})
		]
	}), u(Card, {
		title: t("stCardVoiceMic"),
		children: [
			u(Row, {
				name: t("stVoiceMode"),
				desc: t("stVoiceModeDesc"),
				children: u(Seg, {
					label: t("stVoiceMode"),
					dataKey: "voice.inputMode",
					value: mode,
					options: [["voiceActivity", t("stVoiceActivity")], ["pushToTalk", t("stPushToTalk")]],
					onPick: (inputMode) => saveAccount({ inputMode })
				})
			}),
			ptt ? u(Row, {
				name: t("stPttKey"),
				desc: t("stPttKeyDesc"),
				children: u(KeyCapture, {
					label: t("stPttKey"),
					dataKey: "voice.pushToTalkKey",
					value: text(account, "pushToTalkKey", UNBOUND),
					onSet: (pushToTalkKey) => saveAccount({ pushToTalkKey })
				})
			}) : null,
			u(Row, {
				name: t("stPttTeamKey"),
				desc: t("stPttTeamKeyDesc"),
				children: u(KeyCapture, {
					label: t("stPttTeamKey"),
					dataKey: "voice.pushToTalkTeamKey",
					value: text(account, "pushToTalkTeamKey", UNBOUND),
					onSet: (pushToTalkTeamKey) => saveAccount({ pushToTalkTeamKey })
				})
			}),
			devices?.length ? u(Row, {
				name: t("stVoiceDevice"),
				desc: t("stVoiceDeviceDesc"),
				children: u("select", {
					class: "rlc-input",
					"aria-label": t("stVoiceDevice"),
					"data-key": "voice.currentCaptureDeviceHandle",
					value: device,
					onChange: (e) => saveLocal({ currentCaptureDeviceHandle: e.currentTarget.value }),
					children: devices.map((d) => u("option", {
						value: d.handle,
						children: d.name || d.handle
					}, d.handle))
				})
			}) : null,
			u(Row, {
				name: t("stVoiceInput"),
				desc: t("stVoiceInputDesc"),
				children: u(Range, {
					label: t("stVoiceInput"),
					dataKey: "voice.inputVolume",
					value: num(local, "inputVolume", 50),
					min: 0,
					max: 100,
					step: 1,
					text: `${num(local, "inputVolume", 50)}%`,
					onChange: (inputVolume) => saveLocal({ inputVolume })
				})
			}),
			ptt ? null : u(x, { children: [u(Row, {
				name: t("stVoiceAutoSensitivity"),
				desc: t("stVoiceAutoSensitivityDesc"),
				children: u(Switch, {
					label: t("stVoiceAutoSensitivity"),
					dataKey: "voice.vadAuto",
					checked: flag(local, "vadAuto", false),
					onChange: (v) => saveLocal({ vadAuto: v })
				})
			}), flag(local, "vadAuto", false) ? null : u(Row, {
				name: t("stVoiceSensitivity"),
				desc: t("stVoiceSensitivityDesc"),
				children: u(Range, {
					label: t("stVoiceSensitivity"),
					dataKey: "voice.vadSensitivity",
					value: num(local, "vadSensitivity", 65),
					min: 0,
					max: 100,
					step: 1,
					text: String(num(local, "vadSensitivity", 65)),
					onChange: (vadSensitivity) => saveLocal({ vadSensitivity })
				})
			})] }),
			u(Row, {
				name: t("stNoiseSuppression"),
				desc: t("stNoiseSuppressionDesc"),
				children: u(Switch, {
					label: t("stNoiseSuppression"),
					dataKey: "voice.noiseSuppressionEnabled",
					checked: flag(local, "noiseSuppressionEnabled", true),
					onChange: (v) => saveLocal({ noiseSuppressionEnabled: v })
				})
			})
		]
	})] });
}
function BlockListArea() {
	const [list, setList] = d(null);
	const load = () => void getJson("/lol-chat/v1/blocked-players").then((l) => setList(Array.isArray(l) ? l : []));
	A(load, []);
	const unblock = (p) => {
		setList((l) => (l ?? []).filter((x) => x.id !== p.id));
		request("DELETE", `/lol-chat/v1/blocked-players/${p.id}`).catch(load);
	};
	return u(Card, {
		title: t("stCardBlocked"),
		children: list === null ? null : !list.length ? u(Row, {
			name: t("stBlockedNone"),
			desc: t("stBlockedNoneDesc"),
			children: u("span", {})
		}) : list.map((p) => {
			const name = p.gameName ? `${p.gameName}${p.gameTag ? ` #${p.gameTag}` : ""}` : p.name || p.id;
			return u(Row, {
				name,
				desc: t("stBlockedDesc"),
				children: u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					onClick: () => unblock(p),
					children: t("stUnblock")
				})
			}, p.id);
		})
	});
}
function FolderRow({ name, desc, dataKey, value, fallback, onSave }) {
	const [draft, setDraft] = d(value);
	A(() => setDraft(value), [value]);
	return u(Row, {
		name,
		desc,
		children: u("input", {
			class: "rlc-input rlc-st-path",
			"aria-label": name,
			"data-key": dataKey,
			value: draft,
			placeholder: fallback,
			onInput: (e) => setDraft(e.currentTarget.value),
			onChange: (e) => onSave(e.currentTarget.value.trim())
		})
	});
}
function ReplaysArea() {
	const [replays, save] = useClientDoc(localPath("lol-replays"), 1);
	const [defaults, setDefaults] = d({
		replays: "",
		highlights: ""
	});
	A(() => {
		let live = true;
		Promise.all([getJson("/lol-replays/v1/rofls/path/default"), getJson("/lol-highlights/v1/highlights-folder-path/default")]).then(([r, h]) => live && setDefaults({
			replays: typeof r === "string" ? r : "",
			highlights: typeof h === "string" ? h : ""
		}));
		return () => void (live = false);
	}, []);
	return u(Card, {
		title: t("stCardFolders"),
		children: [u(FolderRow, {
			name: t("stReplaysFolder"),
			desc: t("stReplaysFolderDesc"),
			dataKey: "replays.replays-folder-path",
			value: text(replays, "replays-folder-path"),
			fallback: defaults.replays,
			onSave: (v) => save({ "replays-folder-path": v })
		}), u(FolderRow, {
			name: t("stHighlightsFolder"),
			desc: t("stHighlightsFolderDesc"),
			dataKey: "replays.highlights-folder-path",
			value: text(replays, "highlights-folder-path"),
			fallback: defaults.highlights,
			onSave: (v) => save({ "highlights-folder-path": v })
		})]
	});
}
function AboutRows() {
	const [client, setClient] = d(null);
	const [game, setGame] = d(null);
	const [asked, setAsked] = d(false);
	const [sent, setSent] = d(false);
	A(() => {
		let live = true;
		getJson("/system/v1/builds").then((b) => live && setClient(b?.version ?? null));
		getJson("/lol-patch/v1/game-version").then((v) => live && setGame(typeof v === "string" ? v.split("+")[0] : null));
		return () => void (live = false);
	}, []);
	const repair = () => {
		setAsked(false);
		setSent(true);
		request("POST", "/lol-patch/v1/products/league_of_legends/partial-repair-request").catch(() => setSent(false));
	};
	return u(x, { children: [u(Row, {
		name: t("stClientVersion"),
		desc: t("stClientVersionDesc"),
		children: u("span", {
			class: "rlc-st-value",
			children: client ? `${t("stLeagueClient")} ${client}${game ? ` · ${t("stGameVersion")} ${game}` : ""}` : "—"
		})
	}), u(Row, {
		name: t("stRepair"),
		desc: t("stRepairDesc"),
		children: sent ? u("span", {
			class: "rlc-st-value",
			children: t("stRepairStarted")
		}) : asked ? u("span", {
			class: "rlc-st-confirm",
			children: [u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "danger",
				onClick: repair,
				children: t("stRepairConfirm")
			}), u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "pill",
				onClick: () => setAsked(false),
				children: t("cancel")
			})]
		}) : u("button", {
			type: "button",
			class: "rlc-button",
			"data-variant": "pill",
			onClick: () => setAsked(true),
			children: t("stRepairStart")
		})
	})] });
}
var localPath, accountPath, flag, num, text, UI_SCALES, PTT_KEYS, UNBOUND, keyLabel;
function init_client() {
	return (init_client = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_prefs();
		init_riotWindow();
		init_data();
		init_controls();
		init_jsxRuntime();
		localPath = (ns) => `/lol-settings/v1/local/${ns}`;
		accountPath = (ns) => `/lol-settings/v2/account/LCUPreferences/${ns}`;
		flag = (doc, key, def) => typeof doc?.[key] === "boolean" ? doc[key] : def;
		num = (doc, key, def) => typeof doc?.[key] === "number" ? doc[key] : def;
		text = (doc, key, def = "") => typeof doc?.[key] === "string" ? doc[key] : def;
		UI_SCALES = [
			["room", "stUiRoom"],
			["balanced", "stUiBalanced"],
			["client", "stUiClient"]
		];
		PTT_KEYS = {
			Escape: "[Esc]",
			Digit1: "[1]",
			Digit2: "[2]",
			Digit3: "[3]",
			Digit4: "[4]",
			Digit5: "[5]",
			Digit6: "[6]",
			Digit7: "[7]",
			Digit8: "[8]",
			Digit9: "[9]",
			Digit0: "[0]",
			Minus: "[-]",
			Equal: "[=]",
			Backspace: "[Back]",
			Tab: "[Tab]",
			KeyQ: "[q]",
			KeyW: "[w]",
			KeyE: "[e]",
			KeyR: "[r]",
			KeyT: "[t]",
			KeyY: "[y]",
			KeyU: "[u]",
			KeyI: "[i]",
			KeyO: "[o]",
			KeyP: "[p]",
			BracketLeft: "[[]",
			BracketRight: "[]]",
			Enter: "[Return]",
			KeyA: "[a]",
			KeyS: "[s]",
			KeyD: "[d]",
			KeyF: "[f]",
			KeyG: "[g]",
			KeyH: "[h]",
			KeyJ: "[j]",
			KeyK: "[k]",
			KeyL: "[l]",
			Semicolon: "[Semicolon]",
			Quote: "[']",
			Backquote: "[`]",
			Backslash: "[Backslash]",
			KeyZ: "[z]",
			KeyX: "[x]",
			KeyC: "[c]",
			KeyV: "[v]",
			KeyB: "[b]",
			KeyN: "[n]",
			KeyM: "[m]",
			Comma: "[,]",
			Period: "[.]",
			Slash: "[/]",
			NumpadMultiply: "[*]",
			Space: "[Space]",
			CapsLock: "[CapsLock]",
			F1: "[F1]",
			F2: "[F2]",
			F3: "[F3]",
			F4: "[F4]",
			F5: "[F5]",
			F6: "[F6]",
			F7: "[F7]",
			F8: "[F8]",
			F9: "[F9]",
			F10: "[F10]",
			F11: "[F11]",
			F12: "[F12]",
			NumLock: "[NumLock]",
			Numpad7: "[Num7]",
			Numpad8: "[Num8]",
			Numpad9: "[Num9]",
			NumpadSubtract: "[Num-]",
			Numpad4: "[Num4]",
			Numpad5: "[Num5]",
			Numpad6: "[Num6]",
			NumpadAdd: "[Num+]",
			Numpad1: "[Num1]",
			Numpad2: "[Num2]",
			Numpad3: "[Num3]",
			Numpad0: "[Num0]",
			NumpadDecimal: "[Num.]",
			IntlYen: "[jYen]",
			NumpadEqual: "[Num=]",
			NumpadEnter: "[NumEnter]",
			AudioVolumeMute: "[Mute]",
			AudioVolumeDown: "[Vol-]",
			AudioVolumeUp: "[Vol+]",
			NumpadComma: "[Num,]",
			NumpadDivide: "[Num/]",
			Home: "[Home]",
			ArrowUp: "[Up Arrow]",
			PageUp: "[PgUp]",
			ArrowLeft: "[Left Arrow]",
			ArrowRight: "[Right Arrow]",
			End: "[End]",
			ArrowDown: "[Down Arrow]",
			PageDown: "[PgDn]",
			Delete: "[Del]"
		};
		UNBOUND = "[<Unbound>]";
		keyLabel = (v) => !v || v === "[<Unbound>]" ? t("stUnbound") : v.replace(/^\[|\]$/g, "").toUpperCase();
	})))();
}

function AreaBody({ area, lcu, themes, data, setData }) {
	switch (area) {
		case "sound": return u(x, { children: [
			u(ClientAudio, { lcu }),
			u(Sound, {}),
			u(ChampionVoiceRows, {})
		] });
		case "look": return u(Appearance, { lcu });
		case "anim": return u(Animations, { lcu });
		case "notif": return u(x, { children: [u(ChatRows, {
			data,
			setData,
			area: "notif",
			title: t("stCardNotif"),
			children: u(NotificationRows, {})
		}), u(ChatRows, {
			data,
			setData,
			area: "chat",
			title: t("stCardChat"),
			children: [u(MoreUnreadsRow, {}), u(Row, {
				name: t("socialPinned"),
				desc: t("socialPinnedDesc"),
				children: u(Switch, {
					label: t("socialPinned"),
					checked: prefs.value.socialPinned,
					onChange: (socialPinned) => setPrefs({ socialPinned })
				})
			})]
		})] });
		case "voice": return u(VoiceArea, {});
		case "privacy": return u(PrivacyArea, {});
		case "blocked": return u(BlockListArea, {});
		case "replays": return u(ReplaysArea, {});
		case "plug": return u(Plugins, {});
		case "general": return u(General, {
			lcu,
			themes
		});
		case "keys": return u(KeysArea, {
			data,
			setData
		});
		default: return u(GameFields, {
			data,
			setData,
			area
		});
	}
}
function Settings({ lcu, themes, initialArea = null }) {
	const [query, setQuery] = d("");
	const [data, setData] = useGameData();
	const extra = extensions().settingsTabs;
	const start = initialArea ? LEGACY[initialArea] ?? initialArea : null;
	const [active, setActive] = d(start ?? AREAS[0][0]);
	const [found, setFound] = d(0);
	const main = T(null);
	const search = T(null);
	const q = fold$1(query.trim());
	const pending = T(null);
	const jumping = T(0);
	const jump = (id, smooth = true) => {
		setActive(id);
		pending.current = {
			id,
			at: Date.now()
		};
		jumping.current = Date.now();
		const box = main.current;
		const el = box?.querySelector(`.rlc-st-area[data-area="${id}"]`);
		if (el && box) box.scrollTo?.({
			top: areaTop(box, el),
			behavior: smooth ? "smooth" : "auto"
		});
	};
	F(() => {
		if (start) jump(start, false);
	}, []);
	F(() => {
		const p = pending.current;
		if (p && Date.now() - p.at < 4e3) jump(p.id, false);
	}, [
		data.schema,
		data.input,
		data.chat
	]);
	A(() => {
		const box = main.current;
		if (!box) return;
		const count = () => {
			setFound(box.querySelectorAll(".rlc-st-line").length);
			for (const el of box.querySelectorAll(".rlc-st-area, .rlc-st-card")) el.toggleAttribute("data-empty", !el.querySelector(".rlc-st-line"));
		};
		const watch = new MutationObserver(count);
		watch.observe(box, {
			childList: true,
			subtree: true
		});
		count();
		return () => watch.disconnect();
	}, []);
	A(() => {
		const onKey = (e) => {
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
				e.preventDefault();
				search.current?.focus();
				search.current?.select();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, []);
	const onScroll = () => {
		const box = main.current;
		if (!box || q || Date.now() - jumping.current < JUMP_MS) return;
		let current = active;
		for (const el of box.querySelectorAll(".rlc-st-area")) if (areaTop(box, el) - box.scrollTop <= 60) current = el.dataset.area ?? current;
		if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) current = box.querySelector(".rlc-st-area:last-of-type")?.dataset.area ?? current;
		if (current !== active) setActive(current);
	};
	const sections = [...AREAS.map(([a, name, purpose, group]) => ({
		id: a,
		name: t(name),
		purpose: t(purpose),
		group,
		icon: a,
		body: () => u(AreaBody, {
			area: a,
			lcu,
			themes,
			data,
			setData
		})
	})), ...extra.map((x) => ({
		id: x.id,
		name: x.label(),
		purpose: "",
		group: "ext",
		icon: null,
		body: () => u(x.render, { lcu })
	}))];
	const groups = [...GROUPS.map(([g, k]) => [g, t(k)]), ...extra.length ? [["ext", t("stExtensions")]] : []];
	return u("section", {
		class: "rlc-settings rlc-st-panels rlc-st-layout",
		"data-searching": q ? "true" : void 0,
		children: [u("aside", {
			class: "rlc-st-side",
			children: [
				u("h2", {
					class: "rlc-st-title",
					children: t("stTitle")
				}),
				u("label", {
					class: "rlc-st-find",
					children: [
						u("svg", {
							class: "rlc-st-icon",
							viewBox: "0 0 24 24",
							"aria-hidden": "true",
							children: u("path", { d: "M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16l5 5" })
						}),
						u("input", {
							ref: search,
							class: "rlc-st-search",
							type: "search",
							placeholder: t("stSearch"),
							"aria-label": t("stSearch"),
							value: query,
							onInput: (e) => setQuery(e.currentTarget.value),
							onKeyDown: (e) => {
								if (e.key === "Escape" && query) {
									e.stopPropagation();
									setQuery("");
								}
							}
						}),
						query ? u("button", {
							type: "button",
							class: "rlc-st-clear",
							"aria-label": t("stClearSearch"),
							onClick: () => (setQuery(""), search.current?.focus()),
							children: "×"
						}) : u("kbd", { children: t("stSearchKey") })
					]
				}),
				u("nav", {
					class: "rlc-st-nav",
					"aria-label": t("stTitle"),
					children: groups.map(([g, label]) => u("div", {
						class: "rlc-st-navgroup",
						"data-group": g,
						children: [u("p", { children: label }), sections.filter((s) => s.group === g).map((s) => u("button", {
							type: "button",
							class: "rlc-st-navitem",
							"data-area": s.id,
							"aria-current": !q && active === s.id ? "true" : void 0,
							onClick: () => (setQuery(""), jump(s.id)),
							children: [s.icon ? u(Icon, { area: s.icon }) : u("span", { class: "rlc-st-icon" }), u("span", { children: s.name })]
						}, s.id))]
					}, g))
				})
			]
		}), u("div", {
			class: "rlc-st-main",
			ref: main,
			onScroll,
			children: [q ? u("p", {
				class: "rlc-st-results",
				role: "status",
				children: found ? t("stResults").replace("{n}", String(found)) : t("stNothing")
			}) : null, sections.map((s, i) => u(SearchContext.Provider, {
				value: {
					q,
					scope: `${s.name} ${s.purpose}`
				},
				children: u("section", {
					class: "rlc-st-area",
					"data-area": s.id,
					"data-group": s.group,
					"aria-label": s.name,
					children: [u("header", {
						class: "rlc-st-areahead",
						children: [
							s.icon ? u(Icon, { area: s.icon }) : null,
							u("h2", { children: s.name }),
							s.purpose ? u("p", { children: s.purpose }) : null,
							u("small", { children: `${groups.find(([g]) => g === s.group)?.[1] ?? ""} · ${String(i + 1).padStart(2, "0")}` })
						]
					}), s.body()]
				})
			}, s.id))]
		})]
	});
}
function Animations({ lcu }) {
	const p = prefs.value;
	const [roll, setRoll] = d(null);
	A(loadCaseContents, []);
	const play = b(() => roll ? previewPlay(roll.seed, roll.reroll, sampleContents(roll.reroll ? SKIN_ODDS : HEXTECH_ODDS)) : null, [roll]);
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
				name: t("stRankNotice"),
				desc: t("stRankNoticeDesc"),
				children: [u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					onClick: () => void previewRank("ceremony"),
					children: t("stRankCeremony")
				}), u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					onClick: () => void previewRank("toast"),
					children: t("stRankToast")
				})]
			}),
			u(Row, {
				name: t("stCeremonies"),
				desc: t("stCeremoniesDesc"),
				children: [
					u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "pill",
						onClick: () => void previewCelebration("mastery"),
						children: t("stCeMastery")
					}),
					u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "pill",
						onClick: () => void previewCelebration("honor"),
						children: t("stCeHonor")
					}),
					u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "pill",
						onClick: () => void previewCelebration("challenge"),
						children: t("stCeChallenge")
					})
				]
			}),
			u(Row, {
				name: t("stCase"),
				desc: t("stCaseDesc"),
				children: [u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					onClick: () => setRoll({
						reroll: false,
						seed: Date.now()
					}),
					children: t("stCaseChest")
				}), u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					onClick: () => setRoll({
						reroll: true,
						seed: Date.now()
					}),
					children: t("stCaseReroll")
				})]
			}),
			roll && play ? u(CaseOpening, {
				title: t("lootReceived"),
				name: t(roll.reroll ? "csReroll" : "stCaseChest"),
				note: t("csPreview"),
				...play,
				volume: sfxVolume(lcu.audioSettings.value.data?.data),
				seed: roll.seed,
				onClose: () => setRoll(null)
			}, roll.seed) : null,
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
function ClientAudio({ lcu }) {
	const stored = lcu.audioSettings.value.data;
	const a = stored?.data ?? {};
	const [draft, setDraft] = d({});
	const save = (data) => void saveClientAudio(stored, data);
	const channel = (key, name, desc, muted, mute) => u(VolumeRow, {
		name: t(name),
		desc: t(desc),
		dataKey: key,
		muted,
		value: (draft[key] ?? a[key] ?? 100) / 100,
		onMute: (m) => save(mute(m)),
		onInput: (v) => setDraft((d) => ({
			...d,
			[key]: Math.round(v * 100)
		})),
		onChange: (v) => {
			setDraft((d) => ({
				...d,
				[key]: void 0
			}));
			save({ [key]: Math.round(v * 100) });
		}
	});
	const musicOff = musicMuted(a);
	return u(Card, {
		title: t("stClientAudio"),
		"data-card": "client-audio",
		children: [
			channel("masterVolume", "stMasterVolume", "stMasterSoundDesc", a.masterSoundEnabled === false, (m) => ({ masterSoundEnabled: !m })),
			channel("musicVolume", "stMusic", "stMusicDesc", musicOff, muteMusic),
			channel("sfxVolume", "stSfx", "stSfxDesc", a.sfxEnabled === false, (m) => ({ sfxEnabled: !m }))
		]
	});
}
function Sound() {
	const p = prefs.value;
	return u(Card, {
		title: t("stInClient"),
		children: [u(VolumeRow, {
			name: t("stClicks"),
			desc: t("stClicksDesc"),
			dataKey: "clickVolume",
			muted: !p.clicks,
			value: p.clickVolume,
			step: .05,
			onMute: (m) => setPrefs({ clicks: !m }),
			onInput: (clickVolume) => setPrefs({ clickVolume }),
			onChange: (clickVolume) => setPrefs({ clickVolume })
		}), u(Row, {
			name: t("socChatSound"),
			desc: t("socChatSoundDesc"),
			children: u(Switch, {
				label: t("socChatSound"),
				checked: p.chatSound,
				onChange: (chatSound) => setPrefs({ chatSound })
			})
		})]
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
	}), u(StoreToggle, {})] });
}
function StoreToggle() {
	const [open, setOpen] = d(false);
	return u(x, { children: [u(Card, { children: u(Row, {
		name: t("mkTitle"),
		desc: t("stStoreDesc"),
		children: u("button", {
			type: "button",
			class: "rlc-button",
			"data-store": open ? "open" : "closed",
			"aria-expanded": open,
			onClick: () => setOpen(!open),
			children: t(open ? "stStoreHide" : "stStoreShow")
		})
	}) }), open ? u(Marketplace, {}) : null] });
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
		children: [u(Card, {
			title: t("stCardHome"),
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
	return u(Card, {
		class: "rlc-st-bg",
		title: t("stBackground"),
		"data-name": t("stBackground"),
		children: [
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
			u(ClientGeneralRows, {}),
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
					checked: p.showAllModes,
					onChange: (showAllModes) => setPrefs({ showAllModes })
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
					children: "Ctrl + Shift + L"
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
			u(AboutRows, {}),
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
var ICONS, Icon, AREAS, GROUPS, LEGACY, OPEN, READY_STYLE_NAME, MOTIONS, openKey, JUMP_MS, areaTop, previewRank, PLUGINS, ROSE_URL, SCREEN_LABEL, DIM_MAX, LITE;
function init_Settings() {
	return (init_Settings = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_prefs();
		init_ReadyCheck();
		init_CaseOpening();
		init_contents();
		init_celebrations();
		init_rankNotices();
		init_RankNotices();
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
		init_sound();
		init_controls();
		init_game();
		init_client();
		init_jsxRuntime();
		ICONS = {
			sound: "M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6",
			look: "M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M12 4a8 8 0 0 0 0 16z",
			anim: "M4 12c4-8 12 8 16 0",
			notif: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20h4",
			voice: "M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
			privacy: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4",
			blocked: "M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M6.5 6.5l11 11",
			replays: "M4 5h16v14H4zM10 9v6l5-3z",
			plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4",
			general: "M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 3v3M12 18v3M3 12h3M18 12h3",
			gaudio: "M4 15v-3a8 8 0 0 1 16 0v3M4 15h3v5H4zM17 15h3v5h-3z",
			controls: "M12 3a5 5 0 0 1 5 5v8a5 5 0 0 1-10 0V8a5 5 0 0 1 5-5zM12 7v3",
			hud: "M4 5h16v14H4zM4 15h16M14 5v10",
			gchat: "M4 5h16v11H9l-5 4z",
			graphics: "M3 5h18v11H3zM8 20h8M12 16v4",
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
				"sound",
				"stAreaSound",
				"stPurSound",
				"client"
			],
			[
				"look",
				"stAppearance",
				"stPurLook",
				"client"
			],
			[
				"anim",
				"stAreaAnim",
				"stPurAnim",
				"client"
			],
			[
				"notif",
				"stAreaNotif",
				"stPurNotif",
				"client"
			],
			[
				"voice",
				"stAreaVoice",
				"stPurVoice",
				"client"
			],
			[
				"privacy",
				"stAreaPrivacy",
				"stPurPrivacy",
				"client"
			],
			[
				"blocked",
				"stAreaBlocked",
				"stPurBlocked",
				"client"
			],
			[
				"plug",
				"stAreaPlug",
				"stPurPlug",
				"client"
			],
			[
				"general",
				"stGeneral",
				"stPurGeneral",
				"client"
			],
			[
				"gaudio",
				"stAreaGameAudio",
				"stPurGameAudio",
				"game"
			],
			[
				"controls",
				"stAreaControls",
				"stPurControls",
				"game"
			],
			[
				"hud",
				"stAreaHud",
				"stPurHud",
				"game"
			],
			[
				"gchat",
				"stAreaGameChat",
				"stPurGameChat",
				"game"
			],
			[
				"graphics",
				"stAreaGraphics",
				"stPurGraphics",
				"game"
			],
			[
				"keys",
				"stAreaKeys",
				"stPurKeys",
				"game"
			],
			[
				"replays",
				"stAreaReplays",
				"stPurReplays",
				"game"
			]
		];
		GROUPS = [["client", "stGroupClient"], ["game", "stGroupGame"]];
		LEGACY = {
			game: "controls",
			chat: "notif"
		};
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
		JUMP_MS = 1500;
		areaTop = (box, el) => el.offsetTop - (box.querySelector(".rlc-st-area")?.offsetTop ?? 0);
		previewRank = (kind) => previewRankNotice(kind, (tier, division) => t("rkPromotedTo").replace("{rank}", tierLabel(tier, division)), queueText);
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