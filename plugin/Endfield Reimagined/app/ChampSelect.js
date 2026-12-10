import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, t as clientLocale } from "./i18n.js";
import { S as init_preact, _ as $, b as S$1, f as T, h as init_hooks, l as A, m as d, n as u, o as init_signals_core_module, p as b, r as init_signals_module, s as j, t as init_jsxRuntime, u as F, w as x } from "./vendor.js";
import { d as request, u as init_request } from "./lcu.js";
import { D as init_SkinPreview, F as init_useAction, I as useAction, M as init_Rank, N as rankedQueueOf, O as init_useEscape, S as init_Crossfade, T as SkinPreview, d as init_RoleIcon, f as roleOf, g as layoutScale, h as init_geometry, k as useEscape, m as useDecoded, p as init_useDecoded, u as RoleIcon, v as localRect, x as Crossfade } from "./ui.js";
import { i as getJson, o as init_data } from "./screens-profile.js";
import { B as Safe, R as Confirm, S as liteAuto, V as init_Boundary, b as init_perf, dt as init_layer, ft as shown, vt as init_prefs, x as isLite, yt as prefs, z as init_Confirm } from "./shell.js";
import { C as requestRoseMods, D as roseMods, E as roseModSelected, O as roseStatus, S as init_rose, b as chooseRoseChroma, j as useRose, k as selectRoseMod, w as roseChoice, x as chooseRoseSkin } from "./plugins.js";
import { _ as init_format, d as init_Voice, g as formatClock, i as ContextMenu, l as Voice, o as init_MemberMenu, v as positionKey } from "./screens-lobby.js";
import { S as watchJob, b as spectatorSession, c as init_SpectateNotice, h as SPECTATE, m as roomNotice, o as EyeIcon, p as init_Chat, v as init_spectate, y as leaveSpectate } from "./screens-social.js";
import { C as myTurn, D as unavailable, E as selectPhase, O as watching, S as laneOpponent, T as remainingSeconds, _ as banPhase, a as toggleMuted, b as flatActions, d as allyWants, f as arenaBanCells, g as banIntents, h as arenaTeamSize, m as arenaSubteams, n as isMuted, o as watchMuted, p as arenaPickOrder, t as init_muted, u as actingCells, v as banSlots, w as pickIntent, x as init_logic, y as displayedChampion } from "./screens-champselect.js";
import { C as useLockEvent, S as useChangePulse, _ as voiceIds, a as init_Drawer, b as useBanReveal, c as ArenaTeams, d as Badge, f as Team, g as useCellName, h as subteamLabel, i as LANES$1, l as BRAVERY_BG, m as init_Teams, n as Drawer, o as useGridControls, p as foeName, r as GridControls, s as useMasteryPoints, t as ChampionGrid, u as BRAVERY_ICON, v as voiceLabels, w as usePulse, x as useBraveryEvent, y as init_fx } from "./Drawer.js";
import { a as RecommendIcon, i as useApplyOnLock, o as init_RecommendIcon, r as init_RuneEditor, t as RuneEditor } from "./RuneEditor.js";
import { n as dodgeAvailable, r as init_dodge, t as dodge } from "./dodge.js";

function PickWave({ seconds }) {
	return u("div", {
		class: "rlc-cs-wave",
		"data-urgent": seconds > 0 && seconds <= 5 ? "true" : void 0,
		"aria-hidden": "true",
		children: [
			u("i", { class: "rlc-cs-wave-edge" }, `edge-${seconds}`),
			u("i", { class: "rlc-cs-wave-ring" }, `crest-${seconds}`),
			u("i", {
				class: "rlc-cs-wave-ring",
				"data-trail": "true"
			}, `trail-${seconds}`)
		]
	});
}
function init_PickWave() {
	return (init_PickWave = __esmMin((() => {
		init_jsxRuntime();
	})))();
}

function SkinCarousel({ skins, me, rose = false, pick = null, onPick }) {
	const apply = useAction((selectedSkinId) => request("PATCH", MY_SELECTION, { selectedSkinId }));
	const shown = skins.filter((s) => !s.disabled && (s.unlocked || rose));
	const parent = skinOf(shown, pick ?? me.selectedSkinId);
	const pickedChroma = rose ? roseChoice.value?.chroma : null;
	const chroma = pickedChroma && parent && skinOf([parent], pickedChroma.id) ? pickedChroma : null;
	const modSkin = parent ? chroma?.id ?? parent.id : 0;
	A(() => {
		if (rose && modSkin) requestRoseMods(me.championId, modSkin);
	}, [
		rose,
		modSkin,
		me.championId
	]);
	if (shown.length === 0) return null;
	const chooseSkin = (s) => {
		if (s.unlocked) {
			onPick?.(null);
			if (s.id !== me.selectedSkinId) apply.run(s.id);
		} else onPick?.(s.id);
		if (rose) chooseRoseSkin(s.name);
	};
	const chooseChroma = (p, c) => {
		if (c.unlocked && p.unlocked) {
			onPick?.(null);
			apply.run(c.id);
		} else if (p.unlocked) {
			onPick?.(null);
			if (me.selectedSkinId !== p.id) apply.run(p.id);
		} else onPick?.(p.id);
		if (rose) chooseRoseChroma(p.name, {
			id: c.id,
			name: c.name,
			championId: me.championId,
			baseSkinId: p.id
		});
	};
	const chromas = parent ? chromasOf(parent, rose) : [];
	const mods = rose && roseMods.value?.skinId === modSkin ? roseMods.value.mods : [];
	const [hovered, setHovered] = d(null);
	const [peek, setPeek] = d(null);
	const [previewing, setPreviewing] = d(null);
	const hide = T(void 0);
	const carousel = T(null);
	A(() => () => clearTimeout(hide.current), []);
	const keep = () => clearTimeout(hide.current);
	const hideSoon = () => {
		clearTimeout(hide.current);
		hide.current = setTimeout(() => setHovered(null), 160);
	};
	const showChromas = (s, el) => {
		keep();
		const box = carousel.current ? localRect(carousel.current) : null;
		const r = localRect(el);
		setHovered({
			skin: s,
			x: r.left + r.width / 2 - (box?.left ?? 0)
		});
		setPeek(null);
	};
	const popList = hovered ? chromasOf(hovered.skin, true) : [];
	const popCurrent = popList.find((c) => c.id === peek) ?? popList.find((c) => c.id === (chroma?.id ?? me.selectedSkinId)) ?? popList[0];
	const modButtons = mods.map((m) => {
		const on = roseModSelected.value === m.id;
		return u("button", {
			type: "button",
			class: "rlc-cs-skin rlc-cs-mod",
			"data-rose": "",
			"aria-label": m.name,
			title: m.name,
			"aria-pressed": on,
			onClick: () => selectRoseMod(me.championId, modSkin, on ? null : m),
			children: [m.thumbnailUrl ? u("img", {
				src: m.thumbnailUrl,
				alt: ""
			}) : u("span", {
				class: "rlc-cs-mod-name",
				children: m.name
			}), u("span", {
				class: "rlc-cs-rose-badge",
				children: t("roseCustom")
			})]
		}, m.id);
	});
	return u("div", {
		class: "rlc-cs-carousel",
		ref: carousel,
		children: [
			hovered ? u("div", {
				class: "rlc-cs-chroma-pop",
				"data-solo": popCurrent ? void 0 : "true",
				style: { left: `${hovered.x}px` },
				role: "group",
				"aria-label": popCurrent ? `${t("csChromas")} · ${hovered.skin.name}` : hovered.skin.name,
				onMouseEnter: keep,
				onMouseLeave: hideSoon,
				children: [popCurrent ? u(x, { children: [
					u("div", {
						class: "rlc-cs-chroma-preview",
						children: popCurrent.chromaPreviewPath ? u("img", {
							src: popCurrent.chromaPreviewPath,
							alt: ""
						}) : null
					}),
					u("p", {
						class: "rlc-cs-chroma-name",
						children: popCurrent.name
					}),
					u("div", {
						class: "rlc-cs-chroma-list",
						children: popList.map((c) => {
							const usable = rose || c.unlocked && hovered.skin.unlocked;
							const label = usable ? c.name : `${c.name} · ${t("csChromaLocked")}`;
							return u("button", {
								type: "button",
								class: "rlc-cs-chroma",
								"data-locked": usable ? void 0 : "true",
								"data-rose": rose && !(c.unlocked && hovered.skin.unlocked) ? "" : void 0,
								"aria-label": label,
								title: label,
								"aria-pressed": chroma ? chroma.id === c.id : c.id === me.selectedSkinId,
								disabled: !usable || apply.pending,
								style: c.colors?.[0] ? { background: c.colors[0] } : void 0,
								onMouseEnter: () => setPeek(c.id),
								onFocus: () => setPeek(c.id),
								onClick: () => chooseChroma(hovered.skin, c)
							}, c.id);
						})
					})
				] }) : u(x, { children: [u("div", {
					class: "rlc-cs-skin-preview",
					children: hovered.skin.splashVideoPath ? u("video", {
						src: hovered.skin.splashVideoPath,
						poster: hovered.skin.splashPath,
						autoplay: true,
						loop: true,
						muted: true,
						playsInline: true
					}, hovered.skin.id) : hovered.skin.splashPath ? u("img", {
						src: hovered.skin.splashPath,
						alt: ""
					}, hovered.skin.id) : null
				}), u("p", {
					class: "rlc-cs-chroma-name",
					children: hovered.skin.name
				})] }), u("button", {
					type: "button",
					class: "rlc-cs-pv-open",
					onClick: () => (setPreviewing(peek ?? hovered.skin.id), setHovered(null)),
					children: t("pvPreview")
				})]
			}) : null,
			previewing ? u(SkinPreview, {
				championId: me.championId,
				skinId: previewing,
				onClose: () => setPreviewing(null)
			}) : null,
			u("div", {
				class: "rlc-cs-skins",
				children: [shown.map((s) => u("button", {
					type: "button",
					class: "rlc-cs-skin",
					"data-rose": s.unlocked ? void 0 : "",
					"data-chromas": chromasOf(s, true).length ? "true" : void 0,
					"aria-label": s.name,
					title: s.name,
					"aria-pressed": s === parent,
					disabled: apply.pending,
					onMouseEnter: (e) => showChromas(s, e.currentTarget),
					onMouseLeave: hideSoon,
					onFocus: (e) => showChromas(s, e.currentTarget),
					onBlur: hideSoon,
					onClick: () => chooseSkin(s),
					children: [s.tilePath ? u("img", {
						src: s.tilePath,
						alt: ""
					}) : null, s.unlocked ? null : u("span", {
						class: "rlc-cs-rose-badge",
						children: "ROSE"
					})]
				}, s.id)), modButtons]
			}),
			parent && chromas.length ? u("div", {
				class: "rlc-cs-chromas",
				children: chromas.map((c) => u("button", {
					type: "button",
					class: "rlc-cs-chroma",
					"data-rose": c.unlocked && parent.unlocked ? void 0 : "",
					"aria-label": c.name,
					title: c.name,
					"aria-pressed": chroma ? chroma.id === c.id : c.id === me.selectedSkinId,
					disabled: apply.pending,
					style: c.colors?.[0] ? { background: c.colors[0] } : void 0,
					onClick: () => chooseChroma(parent, c)
				}, c.id))
			}) : null
		]
	});
}
function WardPicker({ summonerId }) {
	const [wards, setWards] = d([]);
	const [account, setAccount] = d(null);
	const [open, setOpen] = d(false);
	A(() => {
		if (!summonerId) return;
		let live = true;
		getJson(`/lol-collections/v1/inventories/${summonerId}/ward-skins`).then((w) => live && setWards((w ?? []).filter((x) => x.ownership?.owned)));
		getJson("/lol-loadouts/v4/loadouts/scope/account").then((l) => live && setAccount(l?.[0] ?? null));
		return () => void (live = false);
	}, [summonerId]);
	const equip = useAction(async (itemId) => {
		const id = account.id;
		await request("PATCH", `/lol-loadouts/v4/loadouts/${id}`, {
			id,
			loadout: { [WARD_SLOT]: {
				inventoryType: "WARD_SKIN",
				itemId
			} }
		});
		setAccount((a) => a && {
			...a,
			loadout: {
				...a.loadout,
				[WARD_SLOT]: {
					...a.loadout?.[WARD_SLOT],
					itemId
				}
			}
		});
	});
	if (!account || wards.length === 0) return null;
	const current = wards.find((w) => w.id === account.loadout?.[WARD_SLOT]?.itemId) ?? wards[0];
	const label = `${t("csWard")}: ${current.name}`;
	return u("div", {
		class: "rlc-cs-ward",
		children: [u("button", {
			type: "button",
			class: "rlc-cs-spell-slot",
			"aria-label": label,
			title: label,
			"aria-expanded": open,
			onClick: () => setOpen(!open),
			children: current.wardImagePath ? u("img", {
				src: current.wardImagePath,
				alt: ""
			}) : null
		}), open ? u("div", {
			class: "rlc-cs-spell-list rlc-cs-ward-list",
			role: "menu",
			"aria-label": t("csWard"),
			children: wards.map((w) => u("button", {
				type: "button",
				role: "menuitem",
				class: "rlc-cs-spell-option",
				"aria-label": w.name,
				title: w.name,
				"aria-current": w === current ? "true" : void 0,
				disabled: equip.pending,
				onClick: () => {
					setOpen(false);
					if (w !== current) equip.run(w.id);
				},
				children: w.wardImagePath ? u("img", {
					src: w.wardImagePath,
					alt: "",
					loading: "lazy"
				}) : w.name
			}, w.id))
		}) : null]
	});
}
function useKeystone(id) {
	const [perk, setPerk] = d(null);
	A(() => {
		setPerk(null);
		if (!id) return;
		let live = true;
		getJson("/lol-perks/v1/perks").then((list) => live && setPerk(list?.find((p) => p.id === id) ?? null));
		return () => void (live = false);
	}, [id]);
	return perk;
}
function Loadout({ me, spells, gameMode, pageName, keystone, onRunes, summonerId, runes = true, ward = true }) {
	const rune = useKeystone(runes ? keystone : void 0);
	const [open, setOpen] = d(null);
	const setSpells = useAction((body) => request("PATCH", MY_SELECTION, body));
	const available = [...spells.values()].filter((s) => !gameMode || s.gameModes.includes(gameMode)).sort((a, b) => a.name.localeCompare(b.name));
	const fixed = gameMode === "CHERRY" || available.length > 0 && available.length <= 2;
	const slots = [[1, me.spell1Id], [2, me.spell2Id]];
	const choose = (slot, id) => {
		setOpen(null);
		const [mine, other] = slot === 1 ? [me.spell1Id, me.spell2Id] : [me.spell2Id, me.spell1Id];
		if (id === mine) return;
		if (id === other) setSpells.run(slot === 1 ? {
			spell1Id: id,
			spell2Id: mine
		} : {
			spell1Id: mine,
			spell2Id: id
		});
		else setSpells.run(slot === 1 ? { spell1Id: id } : { spell2Id: id });
	};
	return u("div", {
		class: "rlc-cs-loadout",
		children: [
			u("div", {
				class: "rlc-cs-spell-slots",
				children: [slots.map(([slot, id]) => {
					const spell = spells.get(id);
					const label = `${t("spell")} ${slot}: ${spell?.name ?? id}`;
					return u("button", {
						type: "button",
						class: "rlc-cs-spell-slot",
						"aria-label": label,
						title: label,
						"aria-expanded": fixed ? void 0 : open === slot,
						disabled: fixed,
						onClick: () => setOpen(open === slot ? null : slot),
						children: spell?.icon ? u("img", {
							src: spell.icon,
							alt: ""
						}) : String(id)
					}, slot);
				}), open ? u("div", {
					class: "rlc-cs-spell-list",
					role: "menu",
					children: available.map((s) => u("button", {
						type: "button",
						role: "menuitem",
						class: "rlc-cs-spell-option",
						"aria-label": s.name,
						title: s.name,
						disabled: setSpells.pending,
						onClick: () => choose(open, s.id),
						children: s.icon ? u("img", {
							src: s.icon,
							alt: ""
						}) : s.name
					}, s.id))
				}) : null]
			}),
			!runes ? null : u("div", {
				class: "rlc-cs-runes",
				children: [
					rune?.iconPath ? u("img", {
						class: "rlc-cs-keystone",
						src: rune.iconPath,
						alt: rune.name,
						title: rune.name
					}) : null,
					u("button", {
						type: "button",
						class: "rlc-cs-page-name",
						title: t("runeOpenEdit"),
						onClick: () => onRunes("editor"),
						children: pageName ?? t("runeNoPage")
					}),
					u("button", {
						type: "button",
						class: "rlc-cs-rune-btn",
						"aria-label": t("runeOpenRecommended"),
						title: t("runeOpenRecommended"),
						onClick: () => onRunes("recommender"),
						children: [u(RecommendIcon, {}), u("span", { children: t("runeRecommender") })]
					}),
					u("button", {
						type: "button",
						class: "rlc-cs-rune-btn",
						"aria-label": t("runeOpenEdit"),
						title: t("runeOpenEdit"),
						onClick: () => onRunes("editor"),
						children: [u("svg", {
							viewBox: "0 0 16 16",
							width: "14",
							height: "14",
							"aria-hidden": "true",
							children: u("path", {
								fill: "currentColor",
								d: "M11.3 1.3a1 1 0 0 1 1.4 0l2 2a1 1 0 0 1 0 1.4L5.4 14H2v-3.4l9.3-9.3ZM3.5 11.2v1.3h1.3l7.7-7.7-1.3-1.3-7.7 7.7Z"
							})
						}), u("span", { children: t("runeEditor") })]
					})
				]
			}),
			ward ? u(WardPicker, { summonerId }) : null
		]
	});
}
var MY_SELECTION, CHROMA_HIDE_MS, chromasOf, skinOf, WARD_SLOT;
function init_Loadout() {
	return (init_Loadout = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_SkinPreview();
		init_useAction();
		init_data();
		init_rose();
		init_RecommendIcon();
		init_geometry();
		init_jsxRuntime();
		MY_SELECTION = "/lol-champ-select/v1/session/my-selection";
		CHROMA_HIDE_MS = 160;
		chromasOf = (s, all = false) => (s.childSkins ?? []).filter((c) => all || c.unlocked);
		skinOf = (skins, id) => skins.find((s) => s.id === id || chromasOf(s, true).some((c) => c.id === id));
		WARD_SLOT = "WARD_SKIN_SLOT";
	})))();
}

function createContext(canvas) {
	try {
		return canvas.getContext("webgl", {
			antialias: true,
			alpha: true,
			premultipliedAlpha: true,
			failIfMajorPerformanceCaveat: true
		});
	} catch {
		return null;
	}
}
function program(gl, vs, fs) {
	const p = gl.createProgram();
	for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
		const s = gl.createShader(type);
		gl.shaderSource(s, src);
		gl.compileShader(s);
		if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
		gl.attachShader(p, s);
	}
	gl.linkProgram(p);
	if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? "program");
	const u = {};
	for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
		const name = gl.getActiveUniform(p, i).name.replace("[0]", "");
		u[name] = gl.getUniformLocation(p, name);
	}
	return {
		program: p,
		u
	};
}
function buffer(gl, target, data) {
	const b = gl.createBuffer();
	gl.bindBuffer(target, b);
	gl.bufferData(target, data, gl.STATIC_DRAW);
	return b;
}
function texture(gl, unit, src, size = 0, mip = false) {
	const t = gl.createTexture();
	gl.activeTexture(gl.TEXTURE0 + unit);
	gl.bindTexture(gl.TEXTURE_2D, t);
	if (src instanceof Uint8Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
	else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
	if (mip) gl.generateMipmap(gl.TEXTURE_2D);
	return t;
}
function attribs(gl, p, buf, layout) {
	gl.bindBuffer(gl.ARRAY_BUFFER, buf);
	const stride = layout.reduce((n, a) => n + a[1], 0) * 4;
	let off = 0;
	for (const [name, size] of layout) {
		const loc = gl.getAttribLocation(p.program, name);
		if (loc >= 0) {
			gl.enableVertexAttribArray(loc);
			gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off);
		}
		off += size * 4;
	}
}
function parseColor(css, fallback) {
	const s = css.trim();
	const hex = /^#([0-9a-f]{3,8})$/i.exec(s)?.[1];
	if (hex && hex.length <= 4) return [
		0,
		1,
		2
	].map((i) => parseInt(hex[i] + hex[i], 16) / 255);
	if (hex && (hex.length === 6 || hex.length === 8)) return [
		0,
		2,
		4
	].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
	const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(s);
	if (rgb) return [
		Number(rgb[1]) / 255,
		Number(rgb[2]) / 255,
		Number(rgb[3]) / 255
	];
	return fallback;
}
function themeColors(el, tokens) {
	const css = getComputedStyle(el);
	const out = {};
	for (const k in tokens) out[k] = parseColor(css.getPropertyValue(tokens[k][0]), tokens[k][1]);
	return out;
}
function init_gl() {
	return (init_gl = __esmMin((() => {})))();
}

function createStage(canvas, scene, { dprCap = 1.5, fps = 0 } = {}) {
	const gl = createContext(canvas);
	if (!gl) return null;
	try {
		scene.init(gl);
	} catch {
		gl.getExtension("WEBGL_lose_context")?.loseContext();
		return null;
	}
	let raf = 0;
	let last = -1;
	let t = 0;
	let w = 0;
	let h = 0;
	let lost = false;
	let active = false;
	let still = false;
	let dirty = true;
	let sized = false;
	const tick = (now) => {
		raf = 0;
		if (fps && last >= 0 && now - last < 1e3 / fps - 1) return void (raf = requestAnimationFrame(tick));
		if (last >= 0) t += Math.min(.1, (now - last) / 1e3);
		last = now;
		if (!sized) {
			sized = true;
			w = canvas.clientWidth;
			h = canvas.clientHeight;
			const dpr = Math.min((globalThis.devicePixelRatio || 1) / layoutScale.peek(), dprCap);
			canvas.width = Math.max(1, Math.round(w * dpr));
			canvas.height = Math.max(1, Math.round(h * dpr));
			scene.resize?.(w, h);
		}
		dirty = false;
		if (w > 0 && h > 0) scene.draw({
			t,
			w,
			h,
			still
		});
		sync();
	};
	const sync = () => {
		const run = active && !lost && (!still || dirty);
		if (run && !raf) raf = requestAnimationFrame(tick);
		else if (!run) {
			if (raf) cancelAnimationFrame(raf);
			raf = 0;
			last = -1;
		}
	};
	const invalidate = () => {
		dirty = true;
		sync();
	};
	const stop = j(() => {
		active = shown.value && !document.hidden;
		still = reducedMotion();
		dirty = true;
		sync();
	});
	const onVisible = () => {
		active = shown.peek() && !document.hidden;
		sync();
	};
	const onLost = (e) => {
		e.preventDefault();
		lost = true;
		sync();
	};
	const onRestored = () => {
		try {
			scene.init(gl);
		} catch {
			return;
		}
		lost = false;
		onResize();
	};
	const onResize = () => {
		sized = false;
		invalidate();
	};
	document.addEventListener("visibilitychange", onVisible);
	canvas.addEventListener("webglcontextlost", onLost);
	canvas.addEventListener("webglcontextrestored", onRestored);
	const media = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
	const onMedia = () => {
		still = reducedMotion();
		invalidate();
	};
	media?.addEventListener("change", onMedia);
	const observer = typeof ResizeObserver === "function" ? new ResizeObserver(onResize) : null;
	observer?.observe(canvas);
	return {
		invalidate,
		dispose() {
			stop();
			active = false;
			sync();
			observer?.disconnect();
			media?.removeEventListener("change", onMedia);
			document.removeEventListener("visibilitychange", onVisible);
			canvas.removeEventListener("webglcontextlost", onLost);
			canvas.removeEventListener("webglcontextrestored", onRestored);
			gl.getExtension("WEBGL_lose_context")?.loseContext();
		}
	};
}
var reducedMotion;
function init_stage() {
	return (init_stage = __esmMin((() => {
		init_signals_module();
		init_layer();
		init_perf();
		init_prefs();
		init_geometry();
		init_gl();
		reducedMotion = () => prefs.value.motion !== "full" || isLite(prefs.value.lite, liteAuto.value) || globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
	})))();
}

function pickSlots(session) {
	const turn = new Map();
	(session.actions ?? []).flat().filter((a) => a.type === "pick").forEach((a, i) => void (turn.has(a.actorCellId) || turn.set(a.actorCellId, i)));
	const team = session.myTeam.map((c) => c.cellId);
	const ordered = team.every((id) => turn.has(id)) ? [...team].sort((a, b) => turn.get(a) - turn.get(b)) : team;
	return new Map(ordered.map((id, i) => [id, i + 1]));
}
function holding(kind, session, cellId, champions) {
	const cell = cellOf(session, cellId);
	if (!cell) return null;
	if (kind === "position") {
		const lane = laneOf$1(cell);
		return lane ? {
			icon: u(RoleIcon, { role: cell.assignedPosition }),
			label: t(lane)
		} : null;
	}
	if (kind === "order") {
		const slot = pickSlots(session).get(cellId);
		return slot ? {
			icon: u("b", {
				class: "rlc-cs-swap-num",
				children: slot
			}),
			label: `${t("swapPick")} ${slot}`,
			rank: slot
		} : null;
	}
	const champ = champions?.get(cell.championId);
	return champ ? {
		icon: champ.icon ? u("img", {
			src: champ.icon,
			alt: ""
		}) : null,
		label: champ.name
	} : null;
}
function whoOf(session, cellId, champions) {
	const cell = cellOf(session, cellId);
	if (cell?.gameName) return cell.gameName;
	const lane = laneOf$1(cell);
	const champ = champions?.get(cell?.championId || cell?.championPickIntent || 0)?.name;
	return [lane ? t(lane) : "", champ ?? ""].filter(Boolean).join(" · ") || "—";
}
function outcome(kind, mine, theirs) {
	if (kind === "position") return `${t("swapYouPlay")} ${theirs.label}`;
	if (kind === "champion") return `${t("swapYouGet")} ${theirs.label}`;
	return `${t((theirs.rank ?? 0) < (mine.rank ?? 0) ? "swapMoveUp" : "swapMoveDown")} ${theirs.label}`;
}
function useTeamVoice() {
	const [on, setOn] = d(false);
	A(() => {
		let live = true;
		teamVoice ??= fetch(TEAM_VOICE).then((r) => r.ok ? r.json() : false).then((v) => v === true).catch(() => false);
		teamVoice.then((v) => live && setOn(v));
		return () => void (live = false);
	}, []);
	return on;
}
function CellActions({ session, cell, champions, queueId, notify }) {
	const [menu, setMenu] = d(null);
	const [, redraw] = d(0);
	const teamVoice = useTeamVoice();
	const offender = cell.puuid || cell.obfuscatedPuuid || "";
	const key = `${session.gameId ?? 0}:${offender}`;
	const who = whoOf(session, cell.cellId, champions);
	const muted = isMuted(cell);
	const mute = useAction(async () => {
		const now = await toggleMuted(cell);
		notify?.(t(now ? "csMutedNotice" : "csUnmutedNotice").replace("{name}", who));
	});
	const report = useAction(async (category) => {
		await request("POST", CHAMP_SELECT_REPORT, {
			offenderPuuid: cell.puuid ?? "",
			obfuscatedOffenderPuuid: cell.obfuscatedPuuid ?? "",
			gameId: session.gameId,
			categories: [category]
		});
		reported.add(key);
		redraw((n) => n + 1);
		if (!notify?.(t("csReportNotice").replace("{name}", who))) window.Toast?.success(`${t("csReportSent")}: ${who}`);
		if (category === "COMMS_ABUSE_TEXT" && !isMuted(cell)) mute.run();
	});
	const swaps = KINDS.flatMap((k) => contracts(session, k.field).filter((c) => c.cellId === cell.cellId && c.state === "AVAILABLE").map((c) => ({
		k,
		c,
		get: holding(k.kind, session, cell.cellId, champions)
	})));
	if (!swaps.length && !offender) return null;
	const done = reported.has(key);
	const reportLabel = t(done ? "csReportDone" : "csReport");
	const muteLabel = t(muted ? "csUnmute" : "csMute");
	return u("div", {
		class: "rlc-cs-acts",
		role: "group",
		"aria-label": `${t("memberActions")}: ${who}`,
		children: [
			swaps.map(({ k, c, get }) => {
				const label = get ? `${t(k.offer)} → ${get.label}` : t(k.offer);
				return u("button", {
					type: "button",
					class: "rlc-cs-act",
					"data-kind": k.kind,
					"aria-label": label,
					"data-tip": label,
					onClick: () => void send(k.route, c.id, "request").catch(() => {}),
					children: [u("span", {
						class: "rlc-cs-act-icon",
						"aria-hidden": "true",
						children: get?.icon ?? "⇄"
					}), u("i", {
						class: "rlc-cs-act-swap",
						"aria-hidden": "true",
						children: "⇄"
					})]
				}, `${k.route}-${c.id}`);
			}),
			offender ? u("button", {
				type: "button",
				class: "rlc-cs-act",
				"data-kind": "mute",
				"data-on": muted ? "true" : void 0,
				"aria-label": muteLabel,
				"data-tip": muteLabel,
				"aria-pressed": muted,
				disabled: mute.pending,
				onClick: () => mute.run(),
				children: u("svg", {
					viewBox: "0 0 16 16",
					width: "13",
					height: "13",
					"aria-hidden": "true",
					children: [u("path", {
						fill: "currentColor",
						d: "M2 6h2.6L8 3v10L4.6 10H2z"
					}), muted ? u("path", {
						fill: "none",
						stroke: "currentColor",
						"stroke-width": "1.5",
						d: "M10.2 6l3.6 4M13.8 6l-3.6 4"
					}) : u("path", {
						fill: "none",
						stroke: "currentColor",
						"stroke-width": "1.4",
						d: "M10.2 5.6a3.4 3.4 0 0 1 0 4.8M12 3.8a6 6 0 0 1 0 8.4"
					})]
				})
			}) : null,
			offender ? u("button", {
				type: "button",
				class: "rlc-cs-act",
				"data-kind": "report",
				"data-done": done ? "true" : void 0,
				"aria-label": reportLabel,
				"data-tip": reportLabel,
				"aria-expanded": !!menu,
				disabled: done || report.pending,
				onClick: (e) => {
					const r = localRect(e.currentTarget);
					setMenu(menu ? null : {
						x: r.right + 6,
						y: r.top
					});
				},
				children: u("svg", {
					viewBox: "0 0 16 16",
					width: "12",
					height: "12",
					"aria-hidden": "true",
					children: u("path", {
						fill: "currentColor",
						d: "M3 1h1.6v1H13l-1.8 3L13 8H4.6v7H3z"
					})
				})
			}) : null,
			menu ? u(ContextMenu, {
				at: menu,
				onClose: () => setMenu(null),
				items: [{
					label: `${t("csReportFor")} ${who}`,
					heading: true,
					run: () => {}
				}, ...reportReasons(queueId, teamVoice).map((c) => ({
					label: t(REASON[c]),
					run: () => report.run(c)
				}))]
			}) : null
		]
	});
}
function SwapCards({ session, champions }) {
	const open = KINDS.flatMap((k) => contracts(session, k.field).filter((c) => c.state === "RECEIVED" || c.state === "SENT").map((c) => ({
		k,
		c
	})));
	if (!open.length) return null;
	const row = Math.max(0, session.myTeam.findIndex((c) => c.cellId === open[0].c.cellId));
	return u("aside", {
		class: "rlc-cs-swaps",
		style: {
			"--at": String(row / Math.max(1, session.myTeam.length)),
			"--n": String(open.length)
		},
		children: open.map(({ k, c }) => u(SwapCard, {
			kind: k,
			contract: c,
			who: whoOf(session, c.cellId, champions),
			mine: holding(k.kind, session, session.localPlayerCellId, champions),
			theirs: holding(k.kind, session, c.cellId, champions)
		}, `${k.route}-${c.id}`))
	});
}
function Held({ item, after = false }) {
	return u("span", {
		class: "rlc-cs-swap-item",
		"data-after": after ? "true" : void 0,
		title: item.label,
		children: [u("span", {
			class: "rlc-cs-swap-icon",
			"aria-hidden": "true",
			children: item.icon
		}), u("span", {
			class: "rlc-cs-swap-label",
			children: item.label
		})]
	});
}
function SwapCard({ kind, contract, who, mine, theirs }) {
	const act = useAction((verb) => send(kind.route, contract.id, verb));
	const sent = contract.state === "SENT";
	return u("div", {
		class: "rlc-cs-swap rlc-invite",
		"data-kind": kind.kind,
		"data-state": sent ? "sent" : "received",
		children: [
			u("p", {
				class: "rlc-cs-swap-kind",
				children: t(kind.title)
			}),
			sent ? u("span", {
				class: "rlc-cs-swap-ask",
				children: [
					t("swapWaiting"),
					" ",
					u("strong", { children: who })
				]
			}) : u("span", {
				class: "rlc-cs-swap-ask",
				children: [
					u("strong", { children: who }),
					" ",
					t(kind.incoming)
				]
			}),
			mine && theirs ? u(x, { children: [u("div", {
				class: "rlc-cs-swap-table",
				children: [
					u("i", {}),
					u("small", { children: t("swapNow") }),
					u("i", {}),
					u("small", { children: t("swapAfter") }),
					u("b", {
						class: "rlc-cs-swap-who",
						"data-you": "true",
						children: t("swapYou")
					}),
					u(Held, { item: mine }),
					u("i", {
						class: "rlc-cs-swap-arrow",
						"aria-hidden": "true",
						children: "→"
					}),
					u(Held, {
						item: theirs,
						after: true
					}),
					u("b", {
						class: "rlc-cs-swap-who",
						title: who,
						children: who
					}),
					u(Held, { item: theirs }),
					u("i", {
						class: "rlc-cs-swap-arrow",
						"aria-hidden": "true",
						children: "→"
					}),
					u(Held, {
						item: mine,
						after: true
					})
				]
			}), u("p", {
				class: "rlc-cs-swap-result",
				children: [
					t(sent ? "swapIfTheyAccept" : "swapIfAccept"),
					" ",
					u("b", { children: outcome(kind.kind, mine, theirs) })
				]
			})] }) : null,
			u("div", {
				class: "rlc-invite-actions",
				children: sent ? u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					disabled: act.pending,
					onClick: () => act.run("cancel"),
					children: t("cancel")
				}) : u(x, { children: [u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					"data-accept": "true",
					disabled: act.pending,
					onClick: () => act.run("accept"),
					children: t("accept")
				}), u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					disabled: act.pending,
					onClick: () => act.run("decline"),
					children: t("decline")
				})] })
			})
		]
	});
}
function useArrivals(ids) {
	const seen = T(null);
	const timers = T([]);
	const [fresh, setFresh] = d(new Set());
	const key = ids.join(",");
	A(() => () => timers.current.forEach(clearTimeout), []);
	A(() => {
		const before = seen.current;
		seen.current = new Set(ids);
		const arrived = before ? ids.filter((id) => !before.has(id)) : [];
		if (!arrived.length) return;
		setFresh((f) => new Set([...f, ...arrived]));
		timers.current.push(setTimeout(() => setFresh((f) => new Set([...f].filter((id) => !arrived.includes(id)))), BENCH_COOLDOWN_MS));
	}, [key]);
	return fresh;
}
function Bench({ session, champions, subset, pickable, readOnly = false }) {
	const [cooldown, setCooldown] = d(false);
	const cooling = T(void 0);
	A(() => () => clearTimeout(cooling.current), []);
	const swap = useAction(async (id) => {
		try {
			await request("POST", `${BASE}/bench/swap/${id}`);
		} finally {
			setCooldown(true);
			clearTimeout(cooling.current);
			cooling.current = setTimeout(() => setCooldown(false), BENCH_COOLDOWN_MS);
		}
	});
	const reroll = useAction(() => request("POST", `${BASE}/my-selection/reroll`));
	const cards = session.allowSubsetChampionPicks === true;
	const phase = session.timer?.phase;
	if (!(cards ? session.benchEnabled && (phase === "BAN_PICK" || phase === "FINALIZATION") : session.benchEnabled || session.allowRerolling)) return null;
	const bench = session.benchChampions ?? [];
	const fresh = useArrivals(bench.map((b) => b.championId));
	const canPlay = (id) => !pickable || pickable.includes(id);
	return u("div", {
		class: "rlc-cs-bench",
		role: "group",
		"aria-label": t("csBench"),
		style: { "--cd": `${BENCH_COOLDOWN_MS}ms` },
		children: [
			session.benchEnabled ? u("span", {
				class: "rlc-cs-bench-label",
				children: t("csBench")
			}) : null,
			bench.map(({ championId }) => {
				const champ = champions.get(championId);
				const name = champ?.name ?? String(championId);
				const wait = cards && phase === "BAN_PICK" && !subset.includes(championId);
				const locked = !canPlay(championId);
				const label = locked ? `${name} · ${t("csBenchLocked")}` : wait ? `${name} · ${t("csBenchWait")}` : name;
				return u("button", {
					type: "button",
					class: "rlc-cs-champ",
					"data-fly": `bench:${championId}`,
					"data-locked": locked || wait ? "true" : void 0,
					"data-cooldown": !locked && !wait && (cooldown || fresh.has(championId)) ? "true" : void 0,
					"aria-label": label,
					title: label,
					disabled: readOnly || swap.pending || cooldown || fresh.has(championId) || wait || locked,
					onClick: () => swap.run(championId),
					children: champ?.icon ? u("img", {
						src: champ.icon,
						alt: ""
					}) : u("span", { children: name })
				}, championId);
			}),
			session.benchEnabled ? Array.from({ length: Math.max(0, 10 - bench.length) }, (_, i) => u("i", {
				class: "rlc-cs-bench-slot",
				"aria-hidden": "true"
			}, `empty-${i}`)) : null,
			session.allowRerolling && !cards ? u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "pill",
				disabled: reroll.pending || session.rerollsRemaining <= 0,
				onClick: () => reroll.run(),
				children: [
					t("reroll"),
					" (",
					session.rerollsRemaining,
					")"
				]
			}) : null,
			cooldown ? u("em", {
				class: "rlc-cs-bench-cd",
				role: "status",
				children: [u("span", { children: t("csBenchCooldown") }), u("u", {
					"aria-hidden": "true",
					children: u("i", {})
				})]
			}) : null
		]
	});
}
function useDeal(ids) {
	const key = ids.join(",");
	const [up, setUp] = d(0);
	A(() => {
		if (!ids.length || key === dealtKey) return;
		if (reducedMotion()) {
			dealtKey = key;
			setUp(ids.length);
			return;
		}
		setUp(0);
		const timers = ids.map((_, i) => setTimeout(() => {
			if (i === ids.length - 1) dealtKey = key;
			setUp(i + 1);
		}, flipAt(i, ids.length)));
		return () => timers.forEach(clearTimeout);
	}, [key]);
	return key === dealtKey ? ids.length : up;
}
function SubsetCards({ ids, champions, splash, disabled, onPick, onHover }) {
	const up = useDeal(ids);
	return u("div", {
		class: "rlc-cs-cards",
		children: [u("h2", {
			class: "rlc-cs-cards-title",
			children: t("csCardsTitle")
		}), u("div", {
			class: "rlc-cs-cards-row",
			onMouseLeave: () => onHover(null),
			children: ids.map((id, i) => u(SubsetCard, {
				id,
				index: i,
				up: i < up,
				lucky: ids.length === 3 && i === 2,
				champ: champions.get(id),
				splash,
				disabled,
				onPick,
				onHover
			}, id))
		})]
	});
}
function SubsetCard({ id, index, up, lucky, champ, splash, disabled, onPick, onHover }) {
	const [url, setUrl] = d(null);
	A(() => {
		let live = true;
		splash(id * 1e3).then((u) => live && setUrl(u)).catch(() => {});
		return () => void (live = false);
	}, [id, splash]);
	const name = champ?.name ?? String(id);
	const hover = () => void (up && onHover(id));
	return u("button", {
		type: "button",
		class: "rlc-cs-card",
		style: { "--i": String(index) },
		"data-fly": `card:${id}`,
		"data-fly-img": url ?? void 0,
		"data-up": up ? "true" : void 0,
		"data-lucky": lucky ? "true" : void 0,
		"aria-label": lucky ? `${name} · ${t("csLuckyCard")}` : name,
		disabled: disabled || !up,
		onMouseEnter: hover,
		onFocus: hover,
		onClick: () => onPick(id),
		children: u("span", {
			class: "rlc-cs-card-in",
			children: [u("span", {
				class: "rlc-cs-card-back",
				"aria-hidden": "true"
			}), u("span", {
				class: "rlc-cs-card-front",
				children: [
					url ? u("span", {
						class: "rlc-cs-card-art",
						style: { backgroundImage: `url("${url}")` },
						"aria-hidden": "true"
					}) : null,
					lucky ? u("span", {
						class: "rlc-cs-card-lucky",
						children: t("csLuckyCard")
					}) : null,
					u("span", {
						class: "rlc-cs-card-name",
						children: name
					})
				]
			})]
		})
	});
}
var BASE, KINDS, contracts, cellOf, laneOf$1, send, CHAMP_SELECT_REPORT, TEAM_VOICE, RANKED_SOLO, REASON, reportReasons, reported, teamVoice, BENCH_COOLDOWN_MS, BENCH_SLOTS, DEAL_MS, FLIP_GAP_MS, LUCK_PAUSE_MS, flipAt, dealtKey;
function init_Swaps() {
	return (init_Swaps = __esmMin((() => {
		init_i18n();
		init_request();
		init_format();
		init_MemberMenu();
		init_hooks();
		init_geometry();
		init_RoleIcon();
		init_useAction();
		init_muted();
		init_stage();
		init_jsxRuntime();
		BASE = "/lol-champ-select/v1/session";
		KINDS = [
			{
				kind: "champion",
				field: "trades",
				route: "champion-swaps",
				offer: "swapChampion",
				incoming: "swapChampionIncoming",
				title: "swapKindChampion"
			},
			{
				kind: "order",
				field: "pickOrderSwaps",
				route: "pick-order-swaps",
				offer: "swapOrder",
				incoming: "swapOrderIncoming",
				title: "swapKindOrder"
			},
			{
				kind: "position",
				field: "positionSwaps",
				route: "position-swaps",
				offer: "swapPosition",
				incoming: "swapPositionIncoming",
				title: "swapKindPosition"
			}
		];
		contracts = (session, field) => session[field] ?? [];
		cellOf = (session, cellId) => session.myTeam.find((c) => c.cellId === cellId);
		laneOf$1 = (cell) => positionKey((cell?.assignedPosition ?? "").toUpperCase());
		send = (route, id, verb) => request("POST", `${BASE}/${route}/${id}/${verb}`);
		CHAMP_SELECT_REPORT = "/lol-player-report-sender/v1/champ-select-reports";
		TEAM_VOICE = "/lol-client-config/v3/client-config/lol.client_settings.team_voice.enabled";
		RANKED_SOLO = 420;
		REASON = {
			COMMS_ABUSE_VOICE: "csReportVoice",
			COMMS_ABUSE_TEXT: "csReportComms",
			DISRESPECTFUL_BEHAVIOR: "csReportGriefing",
			INAPPROPRIATE_NAME: "csReportName"
		};
		reportReasons = (queueId, teamVoice) => [
			...teamVoice ? ["COMMS_ABUSE_VOICE"] : [],
			"COMMS_ABUSE_TEXT",
			"DISRESPECTFUL_BEHAVIOR",
			...queueId === RANKED_SOLO ? [] : ["INAPPROPRIATE_NAME"]
		];
		reported = new Set();
		teamVoice = null;
		BENCH_COOLDOWN_MS = 3e3;
		BENCH_SLOTS = 10;
		DEAL_MS = 550;
		FLIP_GAP_MS = 260;
		LUCK_PAUSE_MS = 420;
		flipAt = (index, count) => 550 + index * 260 + (count === 3 && index === 2 ? 420 : 0);
		dealtKey = "";
	})))();
}

function ArenaOrder({ rounds, mine }) {
	if (!rounds.length) return null;
	return u("ol", {
		class: "rlc-cs-rounds",
		"aria-label": t("csPickOrder"),
		children: [u("li", {
			class: "rlc-cs-rounds-title",
			"aria-hidden": "true",
			children: t("csPickOrder")
		}), rounds.map((r, i) => u("li", {
			class: "rlc-cs-rd",
			"data-state": r.state,
			"aria-current": r.state === "now" ? "step" : void 0,
			children: [u("b", {
				"aria-hidden": "true",
				children: i + 1
			}), u("span", { children: r.teams.map((team) => u("i", {
				"data-team": team % 8,
				children: [subteamLabel(team), team === mine ? ` (${t("socYou").toLowerCase()})` : ""]
			}, team)) })]
		}, i))]
	});
}
function CrowdFavs({ ids, champions, taken }) {
	if (!ids.length) return null;
	return u("div", {
		class: "rlc-cs-favs",
		role: "group",
		"aria-label": t("csCrowdFavs"),
		children: [u("span", { children: [
			u(Badge, { kind: "crowd" }),
			" ",
			t("csCrowdFavs")
		] }), ids.map((id) => {
			const champ = champions.get(id);
			return u("i", {
				class: "rlc-cs-fv",
				"data-fav": id,
				"data-taken": taken.has(id) ? "true" : void 0,
				role: "img",
				"aria-label": champ?.name,
				title: champ?.name,
				children: champ?.icon ? u("img", {
					src: champ.icon,
					alt: ""
				}) : null
			}, id);
		})]
	});
}
function CrowdIntro({ ids, champions }) {
	const [home, setHome] = d(false);
	const box = T(null);
	A(() => {
		const timer = setTimeout(() => setHome(true), FAV_HOME_MS);
		return () => clearTimeout(timer);
	}, []);
	F(() => {
		if (!home) return;
		const screen = box.current?.closest(".rlc-champselect");
		for (const el of box.current?.querySelectorAll(".rlc-cs-fvb > i") ?? []) {
			const target = screen?.querySelector(`.rlc-cs-favs [data-fav="${el.dataset.fav}"]`);
			const to = target ? localRect(target) : null;
			const from = localRect(el);
			if (to?.width && from.width) el.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
		}
	}, [home]);
	return u("div", {
		ref: box,
		class: "rlc-cs-favshow",
		"aria-hidden": "true",
		"data-home": home ? "true" : void 0,
		children: [
			u("small", { children: t("csCrowdChose") }),
			u("strong", { children: t("csCrowdFavs") }),
			u("div", { children: ids.map((id, i) => {
				const champ = champions.get(id);
				return u("span", {
					class: "rlc-cs-fvb",
					style: { "--i": String(i) },
					children: [u("i", {
						"data-fav": id,
						children: champ?.icon ? u("img", {
							src: champ.icon,
							alt: ""
						}) : null
					}), u("b", { children: champ?.name ?? "" })]
				}, id);
			}) }),
			u("em", { children: t("csCrowdBonus") })
		]
	});
}
function BraveReel({ champions, seed }) {
	const [spin, setSpin] = d(false);
	A(() => {
		const id = requestAnimationFrame(() => setSpin(true));
		return () => cancelAnimationFrame(id);
	}, []);
	const all = [...champions.values()].filter((c) => c.id > 0 && c.icon);
	const step = Math.max(1, Math.floor(all.length / REEL_FACES));
	const faces = all.length ? Array.from({ length: Math.min(REEL_FACES, all.length) }, (_, i) => all[(Math.abs(seed) * 7 + i * step) % all.length].icon) : [];
	return u("div", {
		class: "rlc-cs-reel",
		"aria-hidden": "true",
		"data-spin": spin ? "true" : void 0,
		children: [u("span", { children: u("div", {
			style: { transform: spin ? `translateY(-${faces.length / (faces.length + 1) * 100}%)` : void 0 },
			children: [...faces, BRAVERY_ICON].map((src, i) => u("i", { style: { backgroundImage: `url("${src}")` } }, i))
		}) }), u("i", { class: "rlc-cs-reel-flash" })]
	});
}
var FAV_MS, FAV_HOME_MS, REEL_FACES;
function init_Arena() {
	return (init_Arena = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_Teams();
		init_geometry();
		init_jsxRuntime();
		FAV_MS = 3e3;
		FAV_HOME_MS = 2200;
		REEL_FACES = 10;
	})))();
}

function BanStrip({ slots, champions, flying }) {
	if (!slots.mine.length && !slots.theirs.length) return null;
	const group = (list, ally) => u("div", {
		class: "rlc-cs-bans",
		"data-side": ally ? "mine" : "theirs",
		children: list.map((s, i) => {
			const champ = s.state === "done" ? champions.get(s.id) : void 0;
			const hold = flying?.some((f) => f.ally === ally && f.slot === i) === true;
			if (s.state === "none") return u("span", {
				"data-slot": i,
				class: "rlc-cs-ban rlc-cs-ban-none",
				role: "img",
				"aria-label": t("csBanNone"),
				title: t("csBanNone")
			}, i);
			if (s.state === "hidden") return u("span", {
				"data-slot": i,
				class: "rlc-cs-ban",
				"data-state": "hidden",
				role: "img",
				"aria-label": t("csBanHidden"),
				title: t("csBanHidden")
			}, i);
			if (!champ) return u("span", {
				"data-slot": i,
				class: "rlc-cs-ban",
				"data-state": "empty"
			}, i);
			return u("span", {
				"data-slot": i,
				class: "rlc-cs-ban",
				"data-state": hold ? "landing" : "done",
				role: "img",
				"aria-label": champ.name,
				title: champ.name,
				children: champ.icon && !hold ? u("img", {
					src: champ.icon,
					alt: ""
				}) : null
			}, i);
		})
	});
	return u("div", {
		class: "rlc-cs-banstrip",
		role: "group",
		"aria-label": t("bans"),
		children: [group(slots.mine, true), group(slots.theirs, false)]
	});
}
function BanReveal({ bans, champions, groups }) {
	const [step, setStep] = d(0);
	const box = T(null);
	A(() => {
		const timers = [
			UP_MS,
			STRUCK_MS,
			HOME_MS
		].map((ms, i) => setTimeout(() => setStep(i + 1), ms));
		return () => timers.forEach(clearTimeout);
	}, []);
	F(() => {
		if (step < 3) return;
		const screen = box.current?.closest(".rlc-champselect");
		for (const el of box.current?.querySelectorAll(".rlc-cs-rv") ?? []) {
			const target = screen?.querySelector(groups ? `[data-ban-cell="${el.dataset.cell}"]` : `.rlc-cs-banstrip .rlc-cs-bans[data-side="${el.dataset.side}"] [data-slot="${el.dataset.slot}"]`);
			const to = target ? localRect(target) : null;
			const from = localRect(el);
			if (to?.width && from.width) el.style.transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})`;
		}
	}, [step]);
	const row = (side, title, list, first, team) => {
		if (!list.length) return null;
		return u("div", {
			class: "rlc-cs-rv-row",
			"data-side": side,
			"data-team": team === void 0 ? void 0 : team % 8,
			style: { "--n": String(list.length) },
			children: [u("span", {
				class: "rlc-cs-rv-title",
				children: title
			}), list.map((b, i) => {
				const champ = champions.get(b.championId);
				return u("div", {
					class: "rlc-cs-rv",
					"data-side": side,
					"data-slot": b.slot,
					"data-cell": b.cellId,
					style: { "--i": String(team === void 0 ? i + first : first) },
					children: [u("div", {
						class: "rlc-cs-rv-shake",
						children: u("div", {
							class: "rlc-cs-rv-in",
							children: [u("div", {
								class: "rlc-cs-rv-back",
								children: "?"
							}), u("div", {
								class: "rlc-cs-rv-front",
								children: [champ?.icon ? u("img", {
									src: champ.icon,
									alt: ""
								}) : null, u("svg", {
									viewBox: "0 0 100 100",
									preserveAspectRatio: "none",
									children: [u("path", {
										pathLength: 1,
										d: "M8 4 L30 30 L22 44 L52 58 L44 74 L72 80 L94 98"
									}), u("path", {
										pathLength: 1,
										d: "M52 58 L78 40 L96 44"
									})]
								})]
							})]
						})
					}), u("span", {
						class: "rlc-cs-rv-name",
						children: champ?.name ?? ""
					})]
				}, team === void 0 ? b.slot : b.cellId);
			})]
		}, team ?? side);
	};
	return u("div", {
		ref: box,
		class: "rlc-cs-reveal",
		"aria-hidden": "true",
		"data-arena": groups ? "true" : void 0,
		style: groups ? { "--cols": String(Math.ceil(groups.length / 2)) } : void 0,
		"data-up": step >= 1 ? "true" : void 0,
		"data-struck": step >= 2 ? "true" : void 0,
		"data-home": step >= 3 ? "true" : void 0,
		children: groups ? groups.map((g, i) => row("theirs", g.title, g.list, i, g.team)) : [row("mine", t("csBannedByAllies"), bans.filter((b) => b.ally), 0), row("theirs", t("csBannedByEnemies"), bans.filter((b) => !b.ally), 2)]
	});
}
var UP_MS, STRUCK_MS, HOME_MS;
function init_Bans() {
	return (init_Bans = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_geometry();
		init_jsxRuntime();
		UP_MS = 200;
		STRUCK_MS = 900;
		HOME_MS = 2150;
	})))();
}

function benchDiff(prev, next) {
	return {
		added: next.filter((id) => !prev.includes(id)),
		removed: prev.filter((id) => !next.includes(id))
	};
}
function flights(prev, next) {
	const { added, removed } = benchDiff(prev.bench, next.bench);
	const was = new Map(prev.cells);
	const out = [];
	const sourced = new Set();
	for (const [cellId, champ] of next.cells) {
		const old = was.get(cellId);
		if (old === void 0 || old === champ) continue;
		if (champ > 0) {
			const ally = prev.cells.find(([id, c]) => c === champ && id !== cellId);
			const from = removed.includes(champ) ? `bench:${champ}` : cellId === next.me && prev.cards.includes(champ) ? `card:${champ}` : ally ? `cell:${ally[0]}` : null;
			if (from) out.push({
				championId: champ,
				from,
				to: `cell:${cellId}`
			});
		}
		if (old > 0 && added.includes(old)) {
			out.push({
				championId: old,
				from: `cell:${cellId}`,
				to: `bench:${old}`
			});
			sourced.add(old);
		}
	}
	for (const id of added) if (!sourced.has(id) && prev.cards.includes(id)) out.push({
		championId: id,
		from: `card:${id}`,
		to: `bench:${id}`
	});
	return out;
}
var spotsIn, Flights;
function init_aramFx() {
	return (init_aramFx = __esmMin((() => {
		init_preact();
		init_stage();
		init_jsxRuntime();
		spotsIn = (host) => new Map([...host.querySelectorAll("[data-fly]")].map((el) => [el.dataset.fly, {
			el,
			rect: el.getBoundingClientRect(),
			img: el.dataset.flyImg ?? ""
		}]));
		Flights = class extends S$1 {
			layer = $();
			getSnapshotBeforeUpdate() {
				const host = this.layer.current?.parentElement;
				return this.props.snap && host ? spotsIn(host) : null;
			}
			componentDidUpdate(prev, _state, before) {
				const { snap, sessionId, champions } = this.props;
				const layer = this.layer.current;
				const host = layer?.parentElement;
				if (!before || !snap || !prev.snap || prev.sessionId !== sessionId || !host || reducedMotion()) return;
				const moves = flights(prev.snap, snap);
				if (!moves.length) return;
				const now = spotsIn(host);
				const origin = host.getBoundingClientRect();
				const k = origin.width / host.offsetWidth || 1;
				for (const f of moves) {
					const a = before.get(f.from);
					const b = now.get(f.to);
					if (!a?.rect.width || !b?.rect.width) continue;
					const img = a.img || champions.get(f.championId)?.icon || "";
					const el = document.createElement("i");
					el.className = "rlc-cs-flyer";
					el.style.width = `${a.rect.width / k}px`;
					el.style.height = `${a.rect.height / k}px`;
					if (img) el.style.backgroundImage = `url(${JSON.stringify(img)})`;
					el.style.transform = `translate3d(${(a.rect.left - origin.left) / k}px,${(a.rect.top - origin.top) / k}px,0)`;
					layer.append(el);
					el.offsetWidth;
					el.style.transform = `translate3d(${(b.rect.left - origin.left) / k}px,${(b.rect.top - origin.top) / k}px,0) scale(${b.rect.width / a.rect.width},${b.rect.height / a.rect.height})`;
					delete b.el.dataset.landing;
					b.el.offsetWidth;
					b.el.dataset.landing = "";
					setTimeout(() => el.remove(), 650);
				}
			}
			render() {
				return u("i", {
					ref: this.layer,
					class: "rlc-cs-flights",
					"aria-hidden": "true"
				});
			}
		};
	})))();
}

function lanePoints(which) {
	const out = [];
	const line = (x0, y0, x1, y1, n) => {
		for (let i = 0; i <= n; i++) out.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]);
	};
	if (which === "mid") {
		line(170, 830, 830, 170, 60);
		return out;
	}
	line(88, 820, 88, 180, 40);
	for (let i = 1; i < 14; i++) {
		const t = i / 14;
		const u = 1 - t;
		out.push([u * u * 88 + 2 * u * t * 88 + t * t * 180, u * u * 180 + 2 * u * t * 88 + t * t * 88]);
	}
	line(180, 88, 820, 88, 40);
	return which === "bot" ? out.map(QUADS[1]) : out;
}
function spotsFor(side, positions) {
	const roles = positions.map((p) => {
		const r = roleOf(p);
		return r !== "FILL" && r !== "UNSELECTED" ? r : null;
	});
	const free = FREE_ORDER.filter((r) => !roles.includes(r));
	let extra = 0;
	return roles.map((role) => {
		const spot = role ?? free.shift();
		let p;
		if (spot) p = SPOTS[spot];
		else {
			const a = (15 + 20 * extra++) * Math.PI / 180;
			p = [Math.round(300 * Math.cos(a)), Math.round(SIZE - 300 * Math.sin(a))];
		}
		return side === "blue" ? p : mirror(p);
	});
}
function laneOf(position) {
	const role = roleOf(position);
	return role === "TOP" ? "top" : role === "MIDDLE" ? "mid" : role === "BOTTOM" || role === "UTILITY" ? "bot" : null;
}
function pinTimes(count, me) {
	let k = 0;
	return Array.from({ length: count }, (_, i) => i === me ? 2.5 + .14 * Math.max(0, count - 1) + .24 : 2.5 + .14 * k++);
}
function sideName(side, clientLocale) {
	const l = clientLocale.toLowerCase().replace("_", "-");
	const key = /^zh-(tw|hk|mo)/.test(l) ? "zh-tw" : l.split("-")[0];
	return (SIDE_NAMES[key] ?? SIDE_NAMES.en)[side === "blue" ? 0 : 1];
}
var SIZE, flip, mirror, QUADS, JUNGLE, TRAILS, CAMPS, BRUSH, RIVER, PITS, TOWERS, NEXUS, LANES, homeOf, SPOTS, FREE_ORDER, SIDE_NAMES;
function init_rift() {
	return (init_rift = __esmMin((() => {
		init_RoleIcon();
		SIZE = 1e3;
		flip = ([x, y]) => [SIZE - x, SIZE - y];
		mirror = ([x, y]) => [y, x];
		QUADS = [
			(p) => p,
			([x, y]) => [SIZE - y, SIZE - x],
			flip,
			mirror
		];
		JUNGLE = [
			[150, 240],
			[150, 770],
			[430, 512]
		];
		TRAILS = [
			[
				[100, 420],
				[190, 455],
				[232, 482],
				[300, 560],
				[342, 668]
			],
			[
				[292, 298],
				[245, 400],
				[232, 482],
				[212, 600],
				[212, 640],
				[185, 762]
			],
			[[300, 590], [402, 452]]
		];
		CAMPS = [
			[
				232,
				482,
				36
			],
			[
				300,
				590,
				26
			],
			[
				212,
				640,
				26
			]
		];
		BRUSH = [
			[58, 360],
			[58, 540],
			[119, 300]
		];
		RIVER = "M 120 120 C 260 230 380 380 500 500 S 760 770 880 880";
		PITS = [[365, 268], [635, 732]];
		TOWERS = [
			[88, 330],
			[88, 560],
			[88, 730],
			[670, 912],
			[440, 912],
			[270, 912],
			[400, 600],
			[320, 680],
			[250, 750],
			[140, 830],
			[170, 860]
		];
		NEXUS = [110, 890];
		LANES = {
			top: lanePoints("top"),
			mid: lanePoints("mid"),
			bot: lanePoints("bot")
		};
		homeOf = (side) => side === "blue" ? [0, SIZE] : [SIZE, 0];
		SPOTS = {
			TOP: [88, 280],
			JUNGLE: [238, 486],
			MIDDLE: [440, 560],
			BOTTOM: [560, 912],
			UTILITY: [886, 886]
		};
		FREE_ORDER = [
			"MIDDLE",
			"TOP",
			"BOTTOM",
			"JUNGLE",
			"UTILITY"
		];
		SIDE_NAMES = {
			en: ["Blue side", "Red side"],
			es: ["Lado azul", "Lado rojo"],
			fr: ["Côté bleu", "Côté rouge"],
			de: ["Blaue Seite", "Rote Seite"],
			it: ["Lato blu", "Lato rosso"],
			pl: ["Strona niebieska", "Strona czerwona"],
			ru: ["Синяя сторона", "Красная сторона"],
			tr: ["Mavi taraf", "Kırmızı taraf"],
			cs: ["Modrá strana", "Červená strana"],
			hu: ["Kék oldal", "Piros oldal"],
			ro: ["Partea albastră", "Partea roșie"],
			el: ["Μπλε πλευρά", "Κόκκινη πλευρά"],
			ja: ["ブルーサイド", "レッドサイド"],
			ko: ["블루 진영", "레드 진영"],
			zh: ["蓝色方", "红色方"],
			"zh-tw": ["藍色方", "紅色方"],
			th: ["ฝั่งสีน้ำเงิน", "ฝั่งสีแดง"],
			vi: ["Phe Xanh", "Phe Đỏ"],
			ar: ["الجانب الأزرق", "الجانب الأحمر"],
			id: ["Sisi Biru", "Sisi Merah"]
		};
	})))();
}

function abyssSpots(count, me) {
	let k = 0;
	return Array.from({ length: count }, (_, i) => {
		if (i === me) return FRONT;
		const [x, z] = BACK[k % BACK.length];
		return [x + Math.floor(k++ / BACK.length) * 60, z];
	});
}
function buildAbyss() {
	const MV = [];
	const SV = [];
	let PAR = [
		0,
		0,
		0,
		0
	];
	let team = 0;
	let seed = 7;
	const rnd = () => {
		seed = seed * 16807 % 2147483647;
		return seed / 2147483647;
	};
	const par = (x, kind = 0, ax = 0, az = 0) => void (PAR = [
		assembleDelay(x),
		kind,
		ax,
		az
	]);
	const tri = (A, B, C, cA, cB, cC, o) => {
		let nx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]);
		let ny = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]);
		let nz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
		const l = Math.hypot(nx, ny, nz);
		if (!l) return;
		nx /= l;
		ny /= l;
		nz /= l;
		if (nx * o[0] + ny * o[1] + nz * o[2] < 0) {
			nx = -nx;
			ny = -ny;
			nz = -nz;
		}
		for (const [P, c] of [
			[A, cA],
			[B, cB],
			[C, cC]
		]) MV.push(P[0], P[1], P[2], nx, ny, nz, c[0], c[1], c[2], PAR[0], PAR[1], PAR[2], PAR[3], c[3] ? team : 0, c[3] ?? 0);
	};
	const cone = (b, n, r0, y0, r1, y1, c0, c1, cap = false, rot = 0) => {
		for (let i = 0; i < n; i++) {
			const a0 = i / n * 6.2832 + rot;
			const a1 = (i + 1) / n * 6.2832 + rot;
			const am = (a0 + a1) / 2;
			const o = [
				Math.cos(am),
				.3,
				Math.sin(am)
			];
			const P = (a, r, y) => [
				b[0] + Math.cos(a) * r,
				b[1] + y,
				b[2] + Math.sin(a) * r
			];
			const p0 = P(a0, r0, y0);
			const p1 = P(a1, r0, y0);
			const p2 = P(a1, r1, y1);
			const p3 = P(a0, r1, y1);
			tri(p0, p1, p2, c0, c0, c1, o);
			tri(p0, p2, p3, c0, c1, c1, o);
			if (cap) tri([
				b[0],
				b[1] + y1,
				b[2]
			], p3, p2, c1, c1, c1, [
				0,
				1,
				0
			]);
		}
	};
	const box = (x0, x1, y0, y1, z0, z1, top, side) => {
		const q = (a, b, c, d, col, o) => {
			tri(a, b, c, col, col, col, o);
			tri(a, c, d, col, col, col, o);
		};
		q([
			x0,
			y1,
			z0
		], [
			x1,
			y1,
			z0
		], [
			x1,
			y1,
			z1
		], [
			x0,
			y1,
			z1
		], top, [
			0,
			1,
			0
		]);
		q([
			x0,
			y0,
			z0
		], [
			x1,
			y0,
			z0
		], [
			x1,
			y1,
			z0
		], [
			x0,
			y1,
			z0
		], side, [
			0,
			0,
			-1
		]);
		q([
			x0,
			y0,
			z1
		], [
			x1,
			y0,
			z1
		], [
			x1,
			y1,
			z1
		], [
			x0,
			y1,
			z1
		], side, [
			0,
			0,
			1
		]);
		q([
			x0,
			y0,
			z0
		], [
			x0,
			y0,
			z1
		], [
			x0,
			y1,
			z1
		], [
			x0,
			y1,
			z0
		], mulc$2(side, .8), [
			-1,
			0,
			0
		]);
		q([
			x1,
			y0,
			z0
		], [
			x1,
			y0,
			z1
		], [
			x1,
			y1,
			z1
		], [
			x1,
			y1,
			z0
		], mulc$2(side, .8), [
			1,
			0,
			0
		]);
	};
	const spr = (x, y, z, c, size, kind, delay = 0, t = 0) => SV.push(x, y, z, c[0], c[1], c[2], size, rnd(), kind, delay, t);
	for (let i = 0; i < 12; i++) {
		const x = -660 + i * 110;
		const v = .9 + rnd() * .2;
		par(x, 1);
		box(x, x + 110 - 2, -22, 0, -80, 80, mulc$2([
			.4,
			.46,
			.6
		], v), mulc$2([
			.2,
			.24,
			.34
		], v));
		par(x, 0);
		for (const s of [-1, 1]) if (rnd() < .78) {
			const h = 9 + rnd() * 7;
			box(x + 5, x + 100, 0, h, s > 0 ? 72 : -80, s > 0 ? 80 : -72, [
				.5,
				.56,
				.68
			], [
				.28,
				.33,
				.45
			]);
		}
		if (i % 2 === 0) {
			box(x + 34, x + 76, -44, -22, -68, 68, [
				.2,
				.24,
				.34
			], [
				.15,
				.18,
				.27
			]);
			for (const s of [-1, 1]) cone([
				x + 55,
				0,
				s * 54
			], 6, 24, -44, 11, -560, [
				.2,
				.24,
				.34
			], [
				.07,
				.09,
				.15
			]);
		}
	}
	const tower = (x, z) => {
		const b = [
			x,
			0,
			z
		];
		par(x, 0);
		cone(b, 6, 18, 0, 15, 8, mulc$2(STONE$1, .55), mulc$2(STONE$1, .7), true);
		cone(b, 6, 11, 8, 7.5, 58, mulc$2(STONE$1, .75), STONE$1);
		cone(b, 6, 12, 58, 12, 65, TEAM, mulc$2(TEAM, .8), true);
		par(x, 2, x, z);
		cone(b, 4, 0, 72, 9, 88, mulc$2(TEAM, .8), TEAM);
		cone(b, 4, 9, 88, 0, 104, TEAM, mulc$2(TEAM, 1.3));
		spr(x, 88, z, [
			.7,
			.7,
			.7
		], 70, 1, PAR[0], team);
	};
	for (const s of [-1, 1]) {
		team = s < 0 ? 1 : 2;
		const bx = s * 900;
		par(bx, 1);
		cone([
			bx,
			0,
			0
		], 8, 216, -70, 236, 0, [
			.16,
			.2,
			.3
		], [
			.38,
			.44,
			.58
		], true, .3927);
		par(bx, 0);
		cone([
			bx,
			0,
			0
		], 8, 216, -70, 70, -560, [
			.2,
			.24,
			.34
		], [
			.06,
			.08,
			.14
		], false, .3927);
		tower(s * 150, s * -56);
		tower(s * 470, s * -56);
		tower(s * 820, s * 96);
		tower(s * 820, s * -96);
		par(bx, 0);
		cone([
			s * 740,
			0,
			s * 52
		], 6, 20, 0, 16, 10, [
			.3,
			.34,
			.45
		], [
			.4,
			.45,
			.58
		], true);
		par(bx, 2, s * 740, s * 52);
		cone([
			s * 740,
			0,
			s * 52
		], 4, 0, 18, 12, 36, mulc$2(TEAM, .8), TEAM);
		cone([
			s * 740,
			0,
			s * 52
		], 4, 12, 36, 0, 56, TEAM, mulc$2(TEAM, 1.3));
		par(bx, 0);
		cone([
			s * 960,
			0,
			0
		], 8, 38, 0, 34, 9, [
			.22,
			.25,
			.32
		], [
			.36,
			.4,
			.5
		], true);
		cone([
			s * 960,
			0,
			0
		], 8, 22, 9, 17, 18, mulc$2(TEAM, .5), mulc$2(TEAM, .75), true);
		par(bx, 2, s * 960, 0);
		cone([
			s * 960,
			0,
			0
		], 4, 0, 30, 20, 62, mulc$2(TEAM, .8), TEAM);
		cone([
			s * 960,
			0,
			0
		], 4, 20, 62, 0, 100, TEAM, mulc$2(TEAM, 1.35));
		spr(s * 960, 64, 0, [
			.7,
			.7,
			.7
		], 190, 1, PAR[0], team);
		spr(s * 740, 36, s * 52, [
			.6,
			.6,
			.6
		], 60, 1, PAR[0], team);
	}
	team = 0;
	const spire = (x, z, r, top) => {
		par(x, 0);
		const v = .8 + rnd() * .4;
		const n = 5 + (rnd() * 2 | 0);
		const rot = rnd() * 6;
		const mid = top - (top + 560) * (.3 + rnd() * .2);
		cone([
			x,
			0,
			z
		], n, r, -560, r * .66, mid, [
			.05,
			.07,
			.12
		], mulc$2([
			.17,
			.23,
			.35
		], v), false, rot);
		cone([
			x,
			0,
			z
		], n, r * .66, mid, r * .24, top, mulc$2([
			.17,
			.23,
			.35
		], v), mulc$2([
			.4,
			.5,
			.66
		], v), true, rot);
	};
	for (let i = 0; i < 210; i++) {
		const s = i % 2 ? 1 : -1;
		const d = Math.pow(rnd(), 1.4);
		spire(-1350 + rnd() * 2700, s * (250 + d * 420), 50 + rnd() * 70, s > 0 ? -330 + rnd() * 170 + d * 110 : -120 + rnd() * 120 + d * 170);
	}
	for (let i = 0; i < 30; i++) {
		const s = i % 2 ? 1 : -1;
		spire(s * (1200 + rnd() * 220), -240 + rnd() * 480, 50 + rnd() * 50, s > 0 ? 20 + rnd() * 220 : -200 + rnd() * 160);
	}
	for (let i = 0; i < 260; i++) spr(-1300 + rnd() * 2600, 0, -420 + rnd() * 900, [
		.9,
		.96,
		1
	], 8 + rnd() * 9, 0);
	for (const [x, z] of [
		[-560, 60],
		[-300, -60],
		[300, 60],
		[560, -60]
	]) {
		spr(x, 14, z, [
			.3,
			.9,
			.55
		], 54, 1, assembleDelay(x));
		for (let k = 0; k < 4; k++) spr(x + (rnd() - .5) * 24, 4, z + (rnd() - .5) * 24, [
			.4,
			1,
			.6
		], 11, 2);
	}
	for (let i = 0; i < 46; i++) spr(-1200 + rnd() * 2400, -230 - rnd() * 220, -200 + rnd() * 400, [
		.2,
		.33,
		.52
	], 250, 3);
	return {
		mesh: new Float32Array(MV),
		sprites: new Float32Array(SV)
	};
}
var SLABS, SLAB, BRIDGE_HALF, BASE_X, BASE_R, ABYSS_YAW, ABYSS_ELEV, ABYSS_TARGET, ABYSS_BOUNDS, assembleDelay, FRONT, BACK, abyssPinTimes, mulc$2, STONE$1, TEAM, cached$1, abyssAssets;
function init_abyss() {
	return (init_abyss = __esmMin((() => {
		init_rift();
		SLABS = 12;
		SLAB = 110;
		BRIDGE_HALF = 80;
		BASE_X = 900;
		BASE_R = 216;
		ABYSS_YAW = 2.2;
		ABYSS_ELEV = .7;
		ABYSS_TARGET = [
			0,
			-60,
			0
		];
		ABYSS_BOUNDS = [
			[
				-1140,
				0,
				-236
			],
			[
				-1140,
				0,
				236
			],
			[
				1140,
				0,
				-236
			],
			[
				1140,
				0,
				236
			],
			[
				-960,
				110,
				0
			],
			[
				960,
				110,
				0
			],
			[
				0,
				-330,
				0
			]
		];
		assembleDelay = (x) => (x + 1250) / 2500 * .9;
		FRONT = [-235, 14];
		BACK = [
			[-800, -28],
			[-650, 30],
			[-520, -30],
			[-385, 30]
		];
		abyssPinTimes = (count, me) => pinTimes(count, me).map((t) => t + .2);
		mulc$2 = (c, f) => [
			c[0] * f,
			c[1] * f,
			c[2] * f,
			(c[3] ?? 0) * f
		];
		STONE$1 = [
			.42,
			.45,
			.52,
			.14
		];
		TEAM = [
			0,
			0,
			0,
			1
		];
		cached$1 = null;
		abyssAssets = () => cached$1 ??= buildAbyss();
	})))();
}

function arenaSpots(teams, mine) {
	const ring = ringCount(teams, mine);
	let k = 0;
	return Array.from({ length: teams }, (_, i) => {
		if (i === mine) return [0, 0];
		const a = k++ / ring * TAU + .5;
		return [Math.cos(a) * 318, Math.sin(a) * 318];
	});
}
function arenaPinTimes(teams, mine) {
	const ring = ringCount(teams, mine);
	const step = ring > 1 ? Math.min(.2, .9 / (ring - 1)) : 0;
	let k = 0;
	return Array.from({ length: teams }, (_, i) => i === mine ? 2 + step * Math.max(0, ring - 1) + .3 : 2 + step * k++);
}
function buildArena(teams, mine) {
	const MV = [];
	const SV = [];
	let PAR = [
		0,
		0,
		0,
		0
	];
	let seed = 7;
	const rnd = () => {
		seed = seed * 16807 % 2147483647;
		return seed / 2147483647;
	};
	const par = (r, kind = 0, ax = 0, az = 0) => void (PAR = [
		r / 760 * .9,
		kind,
		ax,
		az
	]);
	const tri = (A, B, C, cA, cB, cC, o) => {
		let nx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]);
		let ny = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]);
		let nz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
		const l = Math.hypot(nx, ny, nz);
		if (!l) return;
		nx /= l;
		ny /= l;
		nz /= l;
		if (nx * o[0] + ny * o[1] + nz * o[2] < 0) {
			nx = -nx;
			ny = -ny;
			nz = -nz;
		}
		for (const [P, c] of [
			[A, cA],
			[B, cB],
			[C, cC]
		]) MV.push(P[0], P[1], P[2], nx, ny, nz, c[0], c[1], c[2], PAR[0], PAR[1], PAR[2], PAR[3]);
	};
	const cone = (b, n, r0, y0, r1, y1, c0, c1, cap = false, rot = 0, inv = false) => {
		for (let i = 0; i < n; i++) {
			const a0 = i / n * TAU + rot;
			const a1 = (i + 1) / n * TAU + rot;
			const am = (a0 + a1) / 2;
			const o = inv ? [
				-Math.cos(am),
				.3,
				-Math.sin(am)
			] : [
				Math.cos(am),
				.3,
				Math.sin(am)
			];
			const P = (a, r, y) => [
				b[0] + Math.cos(a) * r,
				b[1] + y,
				b[2] + Math.sin(a) * r
			];
			const p0 = P(a0, r0, y0);
			const p1 = P(a1, r0, y0);
			const p2 = P(a1, r1, y1);
			const p3 = P(a0, r1, y1);
			tri(p0, p1, p2, c0, c0, c1, o);
			tri(p0, p2, p3, c0, c1, c1, o);
			if (cap) tri([
				b[0],
				b[1] + y1,
				b[2]
			], p3, p2, c1, c1, c1, [
				0,
				1,
				0
			]);
		}
	};
	const spr = (x, y, z, c, size, kind, delay = 0) => SV.push(x, y, z, c[0], c[1], c[2], size, rnd(), kind, delay);
	const O = [
		0,
		0,
		0
	];
	par(80);
	cone(O, 22, 705, -40, 230, -540, [
		.2,
		.16,
		.3
	], [
		.05,
		.04,
		.1
	]);
	par(0, 1);
	cone(O, 44, 432, -40, 432, 0, mulc$1(SAND, .5), SAND, true);
	par(40);
	cone(O, 8, 122, 0, 110, 9, [
		.4,
		.32,
		.2
	], [
		.74,
		.6,
		.36
	], true, .39);
	const ring = ringCount(teams, mine);
	const pr = pedestalRadius(ring);
	for (const [x, z] of arenaSpots(ring, -1)) {
		par(318);
		cone([
			x,
			0,
			z
		], 6, pr, 0, pr * .86, 8, mulc$1(STONE, .55), [
			.42,
			.38,
			.54
		], true);
	}
	par(432);
	cone(O, 40, 432, 0, 432, 58, mulc$1(STONE, .5), STONE, false, 0, true);
	cone(O, 40, 432, 58, 462, 58, mulc$1(STONE, 1.25), mulc$1(STONE, 1.25));
	[
		[
			462,
			58,
			95
		],
		[
			540,
			95,
			135
		],
		[
			620,
			135,
			180
		]
	].forEach(([r, y0, y1], j) => {
		par(r);
		cone(O, 40, r, y0, r, y1, mulc$1(STONE, .45), mulc$1(STONE, .75), false, 0, true);
		par(r, 4);
		cone(O, 40, r, y1, r + (j < 2 ? 78 : 82), y1, mulc$1(STONE, .7), mulc$1(STONE, .9));
		for (let i = 0; i < 190; i++) {
			const a = rnd() * TAU;
			const rr = r + 12 + rnd() * 58;
			const c = [
				[
					1,
					.8,
					.5
				],
				[
					.8,
					.6,
					1
				],
				[
					1,
					1,
					1
				],
				[
					1,
					.5,
					.6
				]
			][i % 4];
			spr(Math.cos(a) * rr, y1 + 7, Math.sin(a) * rr, mulc$1(c, .9), 12 + rnd() * 7, 3, r / 760 * .9);
		}
	});
	par(700);
	cone(O, 40, 702, -40, 702, 180, [
		.12,
		.1,
		.2
	], mulc$1(STONE, .7));
	for (let i = 0; i < 8; i++) {
		const a = (i + .5) / 8 * TAU;
		const x = Math.cos(a) * 447;
		const z = Math.sin(a) * 447;
		par(447);
		cone([
			x,
			58,
			z
		], 6, 5, 0, 12, 13, [
			.2,
			.16,
			.26
		], [
			.42,
			.34,
			.3
		], true);
		spr(x, 80, z, [
			1,
			.5,
			.18
		], 95, 1, PAR[0]);
		for (let k = 0; k < 5; k++) spr(x + (rnd() - .5) * 12, 70, z + (rnd() - .5) * 12, [
			1,
			.6,
			.2
		], 12, 2, PAR[0]);
	}
	for (let i = 0; i < 16; i++) {
		const a = i / 16 * TAU;
		const cx = Math.cos(a);
		const sz = Math.sin(a);
		const x = cx * 696;
		const z = sz * 696;
		const team = Math.min(11, i % Math.max(1, teams));
		par(700);
		cone([
			x,
			180,
			z
		], 4, 4, 0, 3, 156, [
			.3,
			.26,
			.4
		], [
			.55,
			.5,
			.66
		]);
		par(700, 3, x, z);
		tri([
			x,
			330,
			z
		], [
			x,
			268,
			z
		], [
			x - sz * 78,
			296,
			z + cx * 78
		], [
			team,
			1,
			0
		], [
			team,
			.8,
			0
		], [
			team,
			.6,
			0
		], [
			-cx,
			.2,
			-sz
		]);
	}
	for (let i = 0; i < 80; i++) spr((rnd() - .5) * 820, 40 + rnd() * 280, (rnd() - .5) * 820, [
		1,
		.85,
		.55
	], 8 + rnd() * 6, 0);
	spr(0, 24, 0, [
		.5,
		.38,
		.16
	], 240, 1, 0);
	return {
		mesh: new Float32Array(MV),
		sprites: new Float32Array(SV)
	};
}
function arenaAssets(teams, mine) {
	const key = `${teams}:${ringCount(teams, mine)}`;
	let a = cached.get(key);
	if (!a) cached.set(key, a = buildArena(teams, mine));
	return a;
}
var FLOOR_R, RING_R, OUTER_R, DAIS_R, PEDESTAL_R, ARENA_YAW, ARENA_ELEV, ARENA_TARGET, TAU, ARENA_BOUNDS, ringCount, pedestalRadius, mulc$1, STONE, SAND, cached;
function init_arena() {
	return (init_arena = __esmMin((() => {
		FLOOR_R = 432;
		RING_R = 318;
		OUTER_R = 705;
		DAIS_R = 110;
		PEDESTAL_R = 56;
		ARENA_YAW = 1.9;
		ARENA_ELEV = .8;
		ARENA_TARGET = [
			0,
			40,
			0
		];
		TAU = 6.2832;
		ARENA_BOUNDS = Array.from({ length: 12 }, (_, i) => {
			const a = i / 12 * TAU;
			const x = Math.cos(a) * 705;
			const z = Math.sin(a) * 705;
			return [
				[
					x,
					-40,
					z
				],
				[
					x,
					180,
					z
				],
				[
					x,
					336,
					z
				]
			];
		}).flat();
		ringCount = (teams, mine) => teams - (mine >= 0 && mine < teams ? 1 : 0);
		pedestalRadius = (ring) => Math.min(56, Math.PI * 318 / Math.max(1, ring) * .8);
		mulc$1 = (c, f) => [
			c[0] * f,
			c[1] * f,
			c[2] * f
		];
		STONE = [
			.36,
			.31,
			.5
		];
		SAND = [
			.5,
			.4,
			.36
		];
		cached = new Map();
	})))();
}

function persp(fov, aspect, near, far) {
	const t = 1 / Math.tan(fov / 2);
	return [
		t / aspect,
		0,
		0,
		0,
		0,
		t,
		0,
		0,
		0,
		0,
		(far + near) / (near - far),
		-1,
		0,
		0,
		2 * far * near / (near - far),
		0
	];
}
function look(e, c) {
	let fx = c[0] - e[0];
	let fy = c[1] - e[1];
	let fz = c[2] - e[2];
	const fl = Math.hypot(fx, fy, fz);
	fx /= fl;
	fy /= fl;
	fz /= fl;
	let sx = -fz;
	let sz = fx;
	const sl = Math.hypot(sx, sz);
	sx /= sl;
	sz /= sl;
	const ux = -sz * fy;
	const uy = sz * fx - sx * fz;
	const uz = sx * fy;
	return [
		sx,
		ux,
		-fx,
		0,
		0,
		uy,
		-fy,
		0,
		sz,
		uz,
		-fz,
		0,
		-(sx * e[0] + sz * e[2]),
		-(ux * e[0] + uy * e[1] + uz * e[2]),
		fx * e[0] + fy * e[1] + fz * e[2],
		1
	];
}
function mul(a, b) {
	const o = new Float32Array(16);
	for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
	return o;
}
function orbit(yaw, elev, dist, aspect, fov, target, far = dist * 4) {
	const eye = [
		target[0] + dist * Math.cos(elev) * Math.cos(yaw),
		target[1] + dist * Math.sin(elev),
		target[2] + dist * Math.cos(elev) * Math.sin(yaw)
	];
	return mul(persp(fov, aspect, 60, far), look(eye, target));
}
function ndc(m, x, y, z) {
	const w = m[3] * x + m[7] * y + m[11] * z + m[15];
	return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w];
}
function toScreen(m, shift, w, h, x, y, z) {
	const q = ndc(m, x, y, z);
	return [(q[0] + shift[0] + 1) / 2 * w, (1 - (q[1] + shift[1])) / 2 * h];
}
function fitBox(cam, points, w, h, area, lo = 700, hi = 9e3) {
	const [x0, y0, x1, y1] = area;
	const bounds = (d) => {
		const m = cam(d);
		let a = 9;
		let b = -9;
		let c = 9;
		let e = -9;
		for (const p of points) {
			const q = ndc(m, p[0], p[1], p[2]);
			a = Math.min(a, q[0]);
			b = Math.max(b, q[0]);
			c = Math.min(c, q[1]);
			e = Math.max(e, q[1]);
		}
		return [
			a,
			b,
			c,
			e
		];
	};
	for (let i = 0; i < 24; i++) {
		const d = (lo + hi) / 2;
		const b = bounds(d);
		if ((b[1] - b[0]) * w / 2 > x1 - x0 || (b[3] - b[2]) * h / 2 > y1 - y0) lo = d;
		else hi = d;
	}
	const b = bounds(hi);
	return {
		dist: hi,
		shift: [(x0 + x1) / w - 1 - (b[0] + b[1]) / 2, 1 - (y0 + y1) / h - (b[2] + b[3]) / 2]
	};
}
function pinLifts(boxes, gap = 4) {
	const lift = boxes.map(() => 0);
	const order = boxes.map((_, i) => i).sort((a, b) => boxes[b].y - boxes[a].y || a - b);
	const placed = [];
	for (const i of order) {
		const me = boxes[i];
		for (let n = 0; n < boxes.length; n++) {
			const hit = placed.find((j) => {
				const o = boxes[j];
				const bottom = me.y - lift[i];
				const oBottom = o.y - lift[j];
				return Math.abs(me.x - o.x) < (me.w + o.w) / 2 && bottom > oBottom - o.h - gap && bottom - me.h < oBottom + gap;
			});
			if (hit === void 0) break;
			lift[i] = me.y - (boxes[hit].y - lift[hit] - boxes[hit].h - gap);
		}
		placed.push(i);
	}
	return lift;
}
var clamp01, outCubic, smooth;
function init_camera() {
	return (init_camera = __esmMin((() => {
		clamp01 = (x) => Math.min(1, Math.max(0, x));
		outCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
		smooth = (x) => {
			x = clamp01(x);
			return x * x * (3 - 2 * x);
		};
	})))();
}

function cv(n) {
	const c = document.createElement("canvas");
	c.width = c.height = n;
	const x = c.getContext("2d");
	if (!x) throw new Error("canvas 2d");
	x.scale(n / SIZE, n / SIZE);
	x.lineJoin = x.lineCap = "round";
	return x;
}
function path(c, pts, close = false) {
	c.beginPath();
	pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
	if (close) c.closePath();
}
function disc(c, x, y, r) {
	c.beginPath();
	c.arc(x, y, r, 0, 7);
}
function chan(src, blur) {
	const c = document.createElement("canvas");
	c.width = c.height = S;
	const x = c.getContext("2d");
	if (blur) x.filter = `blur(${blur}px)`;
	x.drawImage(src.canvas, 0, 0, S, S);
	const d = x.getImageData(0, 0, S, S).data;
	const o = new Float32Array(S * S);
	for (let i = 0; i < S * S; i++) o[i] = d[i * 4];
	return o;
}
function vnoise(x, y) {
	const i = Math.floor(x);
	const j = Math.floor(y);
	let f = x - i;
	let g = y - j;
	f = f * f * (3 - 2 * f);
	g = g * g * (3 - 2 * g);
	const a = hsh(i, j);
	const b = hsh(i + 1, j);
	const c = hsh(i, j + 1);
	const d = hsh(i + 1, j + 1);
	return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g;
}
function heights() {
	const hc = cv(S);
	hc.fillStyle = gray(64);
	hc.fillRect(0, 0, SIZE, SIZE);
	quads((q) => {
		path(hc, q(JUNGLE), true);
		hc.fillStyle = hc.strokeStyle = gray(152);
		hc.lineWidth = 30;
		hc.fill();
		hc.stroke();
	});
	quads((q) => {
		hc.strokeStyle = hc.fillStyle = gray(64);
		hc.lineWidth = 34;
		TRAILS.forEach((t) => {
			path(hc, q(t));
			hc.stroke();
		});
		CAMPS.forEach((cmp) => {
			const [p] = q([[cmp[0], cmp[1]]]);
			disc(hc, p[0], p[1], cmp[2]);
			hc.fill();
		});
	});
	hc.strokeStyle = gray(64);
	hc.lineWidth = 46;
	lanes.forEach((l) => {
		path(hc, l);
		hc.stroke();
	});
	hc.strokeStyle = gray(40);
	hc.lineWidth = 68;
	hc.stroke(new Path2D(RIVER));
	hc.fillStyle = gray(34);
	PITS.forEach(([x, y]) => {
		disc(hc, x, y, 44);
		hc.fill();
	});
	hc.fillStyle = gray(74);
	disc(hc, 0, SIZE, 205);
	hc.fill();
	disc(hc, SIZE, 0, 205);
	hc.fill();
	hc.strokeStyle = gray(118);
	hc.lineWidth = 40;
	hc.lineJoin = "miter";
	hc.strokeRect(20, 20, 960, 960);
	return {
		H: chan(hc, 2),
		HB: chan(hc, 8)
	};
}
function roughen(H, HB) {
	for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
		const k = j * S + i;
		let h = (H[k] - 64) * .5;
		HB[k] = (HB[k] - 64) * .5;
		if (h > 6) h += (vnoise(i * .09, j * .09) - .5) * 14 * Math.min(1, (h - 6) / 20);
		H[k] = h + (vnoise(i * .025, j * .025) - .5) * 3;
	}
}
function masks() {
	const river = mask();
	river.lineWidth = 64;
	river.stroke(new Path2D(RIVER));
	const all = mask();
	all.lineWidth = 34;
	lanes.forEach((l) => {
		path(all, l);
		all.stroke();
	});
	const prog = mask();
	prog.lineWidth = 64;
	lanes.forEach((l) => {
		for (let i = l.length - 1; i > 0; i--) {
			prog.strokeStyle = gray(Math.round(26 + 229 * i / (l.length - 1)));
			path(prog, [l[i - 1], l[i]]);
			prog.stroke();
		}
	});
	const each = lanes.map((l) => {
		const c = mask();
		c.lineWidth = 34;
		path(c, l);
		c.stroke();
		return chan(c, 1.2);
	});
	const mR = chan(river, 2);
	const mG = chan(all, 1.2);
	const mB = chan(prog, 0);
	const m = new Uint8Array(S * S * 4);
	const ln = new Uint8Array(S * S * 4);
	for (let i = 0; i < S * S; i++) {
		m[i * 4] = mR[i];
		m[i * 4 + 1] = mG[i];
		m[i * 4 + 2] = mB[i];
		m[i * 4 + 3] = 255;
		ln[i * 4] = each[0][i];
		ln[i * 4 + 1] = each[1][i];
		ln[i * 4 + 2] = each[2][i];
		ln[i * 4 + 3] = 255;
	}
	return {
		masks: m,
		lanes: ln
	};
}
function albedo() {
	const ac = cv(1024);
	const g = ac.createRadialGradient(500, 500, 60, 500, 500, 720);
	g.addColorStop(0, "#2c4a30");
	g.addColorStop(1, "#172b1d");
	ac.fillStyle = g;
	ac.fillRect(0, 0, SIZE, SIZE);
	quads((q) => {
		path(ac, q(JUNGLE), true);
		ac.fillStyle = ac.strokeStyle = "#1f4a2b";
		ac.lineWidth = 30;
		ac.fill();
		ac.stroke();
	});
	ac.strokeStyle = "#1d4229";
	ac.lineWidth = 40;
	ac.strokeRect(20, 20, 960, 960);
	quads((q, i) => {
		ac.strokeStyle = "#4b422d";
		ac.lineWidth = 26;
		TRAILS.forEach((t) => {
			path(ac, q(t));
			ac.stroke();
		});
		CAMPS.forEach((cmp, k) => {
			const [p] = q([[cmp[0], cmp[1]]]);
			disc(ac, p[0], p[1], cmp[2] - 2);
			ac.fillStyle = "#3d3a29";
			ac.fill();
			disc(ac, p[0], p[1], cmp[2] * .55);
			ac.lineWidth = 3;
			ac.strokeStyle = k ? "rgba(190,220,150,.45)" : i % 2 ? "rgba(255,120,100,.8)" : "rgba(110,170,255,.8)";
			ac.stroke();
		});
	});
	PITS.forEach(([x, y], i) => {
		disc(ac, x, y, 44);
		ac.fillStyle = "#17131f";
		ac.fill();
		disc(ac, x, y, 26);
		ac.lineWidth = 4;
		ac.strokeStyle = i ? "rgba(255,150,60,.7)" : "rgba(180,110,255,.7)";
		ac.stroke();
	});
	for (const [x, y] of [[0, SIZE], [SIZE, 0]]) {
		const b = ac.createRadialGradient(x, y, 20, x, y, 205);
		b.addColorStop(0, "#4a5673");
		b.addColorStop(1, "#2b3347");
		disc(ac, x, y, 203);
		ac.fillStyle = b;
		ac.fill();
	}
	ac.fillStyle = "#3c4254";
	TOWERS.forEach(([x, y]) => [[x, y], [SIZE - x, SIZE - y]].forEach(([a, b]) => {
		disc(ac, a, b, 21);
		ac.fill();
	}));
	for (let i = 0; i < 7e3; i++) {
		ac.fillStyle = i % 2 ? "rgba(255,255,220,.035)" : "rgba(0,0,0,.07)";
		disc(ac, hsh(i, 1) * SIZE, hsh(i, 2) * SIZE, 2 + hsh(i, 3) * 6);
		ac.fill();
	}
	return ac.canvas;
}
function objects(hAt) {
	const MV = [];
	const SV = [];
	const shadows = [];
	let seed = 7;
	const rnd = () => {
		seed = seed * 16807 % 2147483647;
		return seed / 2147483647;
	};
	const tri = (b, k, A, B, C, cA, cB, cC, o) => {
		let nx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]);
		let ny = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]);
		let nz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
		const l = Math.hypot(nx, ny, nz);
		if (!l) return;
		const s = (nx * o[0] + ny * o[1] + nz * o[2] < 0 ? -1 : 1) / l;
		nx *= s;
		ny *= s;
		nz *= s;
		for (const [P, c] of [
			[A, cA],
			[B, cB],
			[C, cC]
		]) MV.push(P[0], P[1], P[2], b[0], b[1], b[2], nx, ny, nz, c[0], c[1], c[2], k[0], k[1], k[2]);
	};
	const cone = (b, k, n, r0, y0, r1, y1, c0, c1, cap = false) => {
		for (let i = 0; i < n; i++) {
			const a0 = i / n * 6.2832;
			const a1 = (i + 1) / n * 6.2832;
			const am = (a0 + a1) / 2;
			const o = [
				Math.cos(am),
				.3,
				Math.sin(am)
			];
			const p0 = [
				Math.cos(a0) * r0,
				y0,
				Math.sin(a0) * r0
			];
			const p1 = [
				Math.cos(a1) * r0,
				y0,
				Math.sin(a1) * r0
			];
			const p2 = [
				Math.cos(a1) * r1,
				y1,
				Math.sin(a1) * r1
			];
			const p3 = [
				Math.cos(a0) * r1,
				y1,
				Math.sin(a0) * r1
			];
			tri(b, k, p0, p1, p2, c0, c0, c1, o);
			tri(b, k, p0, p2, p3, c0, c1, c1, o);
			if (cap) tri(b, k, [
				0,
				y1,
				0
			], p3, p2, c1, c1, c1, [
				0,
				1,
				0
			]);
		}
	};
	const PLANT = [
		1,
		0,
		0
	];
	const trees = [];
	for (let i = 0; i < 9e3 && trees.length < 900; i++) {
		const x = 8 + rnd() * 984;
		const z = 8 + rnd() * 984;
		const h = hAt(x, z);
		if (h < 20 || hAt(x + 13, z) < 17 || hAt(x - 13, z) < 17 || hAt(x, z + 13) < 17 || hAt(x, z - 13) < 17) continue;
		if (trees.some((t) => Math.hypot(t[0] - x, t[1] - z) < 27)) continue;
		trees.push([x, z]);
		const s = x < 44 || x > 956 || z < 44 || z > 956 ? .45 + rnd() * .15 : .55 + rnd() * .35;
		const b = [
			x,
			h - 1,
			z
		];
		const v = .8 + rnd() * .45;
		const dark = mulc([
			.05,
			.19,
			.12
		], v);
		const lite = mulc([
			.2 + rnd() * .1,
			.46,
			.22
		], v);
		cone(b, PLANT, 5, 3 * s, 0, 2.4 * s, 10 * s, [
			.2,
			.14,
			.1
		], [
			.24,
			.17,
			.11
		]);
		if (rnd() < .72) {
			cone(b, PLANT, 6, 15 * s, 8 * s, 0, 30 * s, dark, lite);
			cone(b, PLANT, 6, 12 * s, 21 * s, 0, 43 * s, dark, lite);
			cone(b, PLANT, 6, 8 * s, 34 * s, 0, 56 * s, dark, lite);
		} else {
			cone(b, PLANT, 6, 8 * s, 9 * s, 15 * s, 24 * s, dark, mulc(lite, .8));
			cone(b, PLANT, 6, 15 * s, 24 * s, 0, 44 * s, mulc(lite, .8), mulc(lite, 1.15));
		}
		shadows.push([
			x,
			z,
			34 * s,
			22 * s
		]);
	}
	quads((q) => q(BRUSH).forEach(([x, z]) => [
		[0, 0],
		[15, 9],
		[-8, 16]
	].forEach(([dx, dz]) => {
		const b = [
			x + dx,
			hAt(x + dx, z + dz),
			z + dz
		];
		const s = .85 + rnd() * .4;
		cone(b, PLANT, 6, 9 * s, 0, 13 * s, 8 * s, [
			.1,
			.3,
			.14
		], [
			.2,
			.5,
			.22
		]);
		cone(b, PLANT, 6, 13 * s, 8 * s, 0, 19 * s, [
			.2,
			.5,
			.22
		], [
			.36,
			.66,
			.3
		]);
	})));
	const glows = [];
	const tower = (x, z, team) => {
		const b = [
			x,
			hAt(x, z),
			z
		];
		const stone = [
			0,
			team,
			.25
		];
		const st = mulc(GRAY, .56);
		cone(b, stone, 6, 18, 0, 15, 8, mulc(st, .55), mulc(st, .7), true);
		cone(b, stone, 6, 11, 8, 7.5, 58, mulc(st, .75), st);
		cone(b, [
			0,
			team,
			1
		], 6, 12, 58, 12, 65, GRAY, mulc(GRAY, .8), true);
		cone(b, [
			2,
			team,
			1
		], 4, 0, 72, 9, 88, mulc(GRAY, .8), GRAY);
		cone(b, [
			2,
			team,
			1
		], 4, 9, 88, 0, 104, GRAY, mulc(GRAY, 1.3));
		shadows.push([
			x,
			z,
			70,
			20
		]);
		glows.push([
			x,
			b[1] + 88,
			z,
			team,
			70
		]);
	};
	const nexus = (x, z, team) => {
		const b = [
			x,
			hAt(x, z),
			z
		];
		const st = [
			.36,
			.4,
			.5
		];
		cone(b, [
			0,
			0,
			0
		], 8, 38, 0, 34, 9, mulc(st, .6), st, true);
		cone(b, [
			0,
			team,
			1
		], 8, 22, 9, 17, 18, mulc(GRAY, .5), mulc(GRAY, .75), true);
		cone(b, [
			2,
			team,
			1
		], 4, 0, 30, 20, 62, mulc(GRAY, .8), GRAY);
		cone(b, [
			2,
			team,
			1
		], 4, 20, 62, 0, 100, GRAY, mulc(GRAY, 1.35));
		shadows.push([
			x,
			z,
			80,
			40
		]);
		glows.push([
			x,
			b[1] + 64,
			z,
			team,
			190
		]);
	};
	TOWERS.forEach(([x, z]) => {
		tower(x, z, 1);
		tower(SIZE - x, SIZE - z, 2);
	});
	nexus(NEXUS[0], NEXUS[1], 1);
	nexus(SIZE - NEXUS[0], SIZE - NEXUS[1], 2);
	const spr = (x, y, z, c, size, kind, team = 0) => SV.push(x, y, z, c[0], c[1], c[2], size, rnd(), kind, team);
	for (let i = 0; i < 130; i++) {
		const x = 30 + rnd() * 940;
		const z = 30 + rnd() * 940;
		spr(x, hAt(x, z) + 18 + rnd() * 50, z, rnd() < .5 ? [
			1,
			.9,
			.45
		] : [
			.55,
			1,
			.65
		], 13 + rnd() * 9, 0);
	}
	quads((q, i) => {
		const c = i % 2 ? [
			1,
			.3,
			.22
		] : [
			.25,
			.55,
			1
		];
		const [bf, c1, c2] = q(CAMPS.map(([x, y]) => [x, y]));
		spr(bf[0], 14, bf[1], mulc(c, .75), 130, 1);
		for (let k = 0; k < 7; k++) spr(bf[0] + (rnd() - .5) * 40, 4, bf[1] + (rnd() - .5) * 40, c, 13, 2);
		[c1, c2].forEach((p) => spr(p[0], 10, p[1], [
			.3,
			.42,
			.2
		], 70, 1));
	});
	PITS.forEach(([x, z], i) => {
		const c = i ? [
			1,
			.5,
			.15
		] : [
			.65,
			.3,
			1
		];
		spr(x, 6, z, mulc(c, .8), 190, 1);
		for (let k = 0; k < 12; k++) spr(x + (rnd() - .5) * 60, -8, z + (rnd() - .5) * 60, c, 14, 2);
	});
	for (let i = 0; i < 46; i++) {
		const t = .16 + rnd() * .68;
		const d = 120 + 760 * t;
		spr(d + (rnd() - .5) * 50, -8, d + (rnd() - .5) * 50 + Math.sin(t * 6.28) * -12, [
			.5,
			.85,
			1
		], 9, 2);
	}
	glows.forEach(([x, y, z, team, size]) => spr(x, y, z, mulc(GRAY, .7), size, 1, team));
	return {
		mesh: new Float32Array(MV),
		sprites: new Float32Array(SV),
		shadows
	};
}
function terrain(hAt) {
	const tv = [];
	const ti = [];
	for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
		const x = i / N * SIZE;
		const z = j / N * SIZE;
		tv.push(x, hAt(x, z), z, 0, 1, 0);
	}
	for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
		const a = j * 221 + i;
		const b = a + 1;
		const c = a + N + 1;
		ti.push(a, c, b, b, c, c + 1);
	}
	const edges = [
		[(t) => [t, 0], .62],
		[(t) => [t, SIZE], .62],
		[(t) => [0, t], 1],
		[(t) => [SIZE, t], 1]
	];
	for (const [f, shade] of edges) {
		const base = tv.length / 6;
		for (let i = 0; i <= N; i++) {
			const [x, z] = f(i / N * SIZE);
			tv.push(x, hAt(x, z), z, 1, shade, 0, x, -64, z, 1, shade, 1);
		}
		for (let i = 0; i < N; i++) {
			const a = base + i * 2;
			ti.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
		}
	}
	return {
		terrain: new Float32Array(tv),
		index: new Uint16Array(ti)
	};
}
function bake({ H, HB, shadows }, side) {
	const sd = side === "blue" ? 1 : -1;
	const out = new Uint8Array(S * S * 4);
	const lx = LIGHT$2[0] * sd;
	const lz = LIGHT$2[2] * sd;
	const hl = Math.hypot(lx, lz);
	const dx = lx / hl;
	const dz = lz / hl;
	const up = LIGHT$2[1] / hl * (SIZE / S);
	const sc = mask();
	sc.strokeStyle = "rgba(255,255,255,.75)";
	shadows.forEach(([x, z, len, w]) => {
		sc.lineWidth = w;
		path(sc, [[x, z], [x - dx * len, z - dz * len]]);
		sc.stroke();
	});
	const blob = chan(sc, 1.6);
	const u = SIZE / S;
	for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
		const k = j * S + i;
		const h0 = H[k];
		let sh = 1;
		for (let s = 1; s < 36; s++) {
			const x = i + dx * s + .5 | 0;
			const z = j + dz * s + .5 | 0;
			const ray = h0 + s * up;
			if (x < 0 || z < 0 || x >= S || z >= S || ray > 62) break;
			const o = H[z * S + x] - ray;
			if (o > 0) {
				sh = Math.min(sh, 1 - o / 7);
				if (sh <= 0) {
					sh = 0;
					break;
				}
			}
		}
		const ao = 1 - Math.min(1, Math.max(0, (HB[k] - h0) / 24)) * .45;
		const i0 = Math.max(i - 1, 0);
		const i1 = Math.min(i + 1, 511);
		const j0 = Math.max(j - 1, 0);
		const j1 = Math.min(j + 1, 511);
		let nx = -(H[j * S + i1] - H[j * S + i0]) / ((i1 - i0) * u);
		let nz = -(H[j1 * S + i] - H[j0 * S + i]) / ((j1 - j0) * u);
		const nl = Math.hypot(nx, 1, nz);
		nx /= nl;
		nz /= nl;
		out[k * 4] = (nx * .5 + .5) * 255;
		out[k * 4 + 1] = (nz * .5 + .5) * 255;
		out[k * 4 + 2] = (.3 + .7 * sh) * ao * (1 - blob[k] / 255 * .6) * 255;
		out[k * 4 + 3] = Math.max(0, Math.min(255, h0 * 2 + 64));
	}
	return out;
}
async function build() {
	await idle();
	const { H, HB } = heights();
	await idle();
	roughen(H, HB);
	const hAt = (x, z) => {
		const fx = Math.min(510.999, Math.max(0, x * S / SIZE - .5));
		const fz = Math.min(510.999, Math.max(0, z * S / SIZE - .5));
		const i = fx | 0;
		const j = fz | 0;
		const a = fx - i;
		const b = fz - j;
		const k = j * S + i;
		return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + S] * (1 - a) + H[k + S + 1] * a) * b;
	};
	await idle();
	const m = masks();
	await idle();
	const alb = albedo();
	await idle();
	const obj = objects(hAt);
	await idle();
	return {
		H,
		HB,
		hAt,
		...m,
		albedo: alb,
		...obj,
		...terrain(hAt)
	};
}
async function loadRift(side) {
	base ??= build();
	let b;
	try {
		b = await base;
	} catch (e) {
		base = null;
		throw e;
	}
	let light = lights.get(side);
	if (!light) {
		await idle();
		light = lights.get(side) ?? bake(b, side);
		lights.set(side, light);
	}
	return {
		...b,
		light
	};
}
var TEX, N, S, gray, quads, mask, lanes, hsh, mulc, GRAY, LIGHT$2, idle, base, lights;
function init_riftAssets() {
	return (init_riftAssets = __esmMin((() => {
		init_rift();
		TEX = 512;
		N = 220;
		S = 512;
		gray = (v) => `rgb(${v},${v},${v})`;
		quads = (fn) => QUADS.forEach((q, i) => fn((pts) => pts.map(q), i));
		mask = () => {
			const c = cv(S);
			c.fillStyle = "#000";
			c.fillRect(0, 0, SIZE, SIZE);
			c.strokeStyle = "#fff";
			return c;
		};
		lanes = Object.values(LANES);
		hsh = (x, y) => {
			const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
			return s - Math.floor(s);
		};
		mulc = (c, f) => [
			c[0] * f,
			c[1] * f,
			c[2] * f
		];
		GRAY = [
			1,
			1,
			1
		];
		LIGHT$2 = (() => {
			const l = Math.hypot(.247, .75, .742);
			return [
				-.247 / l,
				.75 / l,
				-.742 / l
			];
		})();
		idle = () => new Promise((done) => typeof requestIdleCallback === "function" ? requestIdleCallback(() => done(), { timeout: 80 }) : setTimeout(done, 0));
		base = null;
		lights = new Map();
	})))();
}

function mountRift(canvas, host, initial, opts) {
	let st = initial;
	let gl = null;
	let assets = null;
	let res = null;
	let loaded = null;
	let fit = null;
	let fitKey = "";
	let lifts = new WeakMap();
	let laid = "";
	let t0 = -1;
	let diveT = -1;
	let diveAsked = false;
	let disposed = false;
	const landed = new WeakMap();
	const mouse = [
		0,
		0,
		0,
		0
	];
	const colors = themeColors(host, {
		blue: ["--rlc-color-playing", [
			.36,
			.63,
			1
		]],
		red: ["--rlc-color-dangerText", [
			.95,
			.42,
			.48
		]],
		hi: ["--rlc-color-highlight", [
			1,
			.84,
			.5
		]]
	});
	const build = () => {
		if (!gl || !assets || res) return;
		const a = assets;
		res = {
			terrain: program(gl, TERRAIN_VS, TERRAIN_FS),
			mesh: program(gl, MESH_VS$2, MESH_FS$2),
			sprite: program(gl, SPRITE_VS$2, SPRITE_FS$2),
			tv: buffer(gl, gl.ARRAY_BUFFER, a.terrain),
			ti: buffer(gl, gl.ELEMENT_ARRAY_BUFFER, a.index),
			mv: buffer(gl, gl.ARRAY_BUFFER, a.mesh),
			sv: buffer(gl, gl.ARRAY_BUFFER, a.sprites),
			light: texture(gl, 0, a.light, 512),
			side: loaded
		};
		texture(gl, 1, a.masks, 512);
		texture(gl, 2, a.albedo, 0, true);
		texture(gl, 3, a.lanes, 512);
		gl.enable(gl.DEPTH_TEST);
		gl.clearColor(0, 0, 0, 0);
		gl.blendFunc(gl.ONE, gl.ONE);
	};
	const layout = (w, h) => {
		if (!assets || !fit) return;
		const key = `${w}x${h}|${st.side}|${st.pins.map((p) => p.spot.join()).join("|")}`;
		if (key === laid) return;
		laid = key;
		const pv = orbit(yawOf(st.side), ELEV, fit.dist, w / h, FOV$2, CENTER);
		const boxes = st.pins.map((p) => {
			const [x, y] = toScreen(pv, fit.shift, w, h, p.spot[0], assets.hAt(p.spot[0], p.spot[1]), p.spot[1]);
			const inner = p.el.firstElementChild;
			return {
				x,
				y,
				w: inner?.offsetWidth || 110,
				h: inner?.offsetHeight || 96
			};
		});
		lifts = new WeakMap();
		pinLifts(boxes).forEach((lift, i) => {
			const el = st.pins[i].el;
			lifts.set(el, lift);
			el.style.setProperty("--lift", `${Math.round(lift)}px`);
		});
	};
	const draw = ({ t: now, w, h, still }) => {
		if (!gl || !assets) return;
		try {
			build();
		} catch {
			return fail();
		}
		if (!res) return;
		const a = assets;
		const key = `${w}x${h}|${st.side}`;
		if (!fit || fitKey !== key) {
			fitKey = key;
			fit = fitRift(st.side, w, h, opts.area(w, h));
		}
		if (res.side !== loaded) {
			res.side = loaded;
			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, res.light);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, a.light);
		}
		layout(w, h);
		if (t0 < 0) t0 = opts.intro ? now : now - 99;
		if (diveAsked && diveT < 0) {
			diveT = now;
			t0 = Math.min(t0, now - 8);
		}
		const sign = st.side === "blue" ? 1 : -1;
		const t = still ? 100 : now;
		const e = still ? 99 : now - t0;
		const k = outCubic(e / 3);
		mouse[2] += (mouse[0] - mouse[2]) * .05;
		mouse[3] += (mouse[1] - mouse[3]) * .05;
		const drift = still ? 0 : 1;
		let yaw = yawOf(st.side) + (1 - k) * 1.15 + drift * (Math.sin(t * .21) * .04 + mouse[2] * .07);
		let elev = ELEV + (1 - k) * .5 + drift * (Math.sin(t * .17) * .012 - mouse[3] * .035);
		let d = fit.dist * (1 + (1 - k) * .7);
		let target = CENTER;
		let shift = fit.shift;
		const dv = diveT < 0 || still ? 0 : smooth((now - diveT) / DIVE_S);
		const far = d * 4;
		if (dv > 0) {
			const [mx, mz] = st.pins.find((p) => p.me)?.spot ?? homeOf(st.side);
			target = [
				500 + (mx - 500) * dv,
				a.hAt(mx, mz) * dv,
				500 + (mz - 500) * dv
			];
			yaw += dv * .45;
			elev += (.52 - elev) * dv;
			d *= Math.pow(340 / d, dv);
			shift = [shift[0] * (1 - dv), shift[1] * (1 - dv)];
		}
		const pv = orbit(yaw, elev, d, w / h, FOV$2, target, far);
		const times = pinTimes(st.pins.length, st.pins.findIndex((p) => p.me));
		const spots = [];
		st.pins.forEach((pin, i) => {
			const el = pin.el;
			if (e >= times[i] && !landed.has(el)) {
				el.dataset.on = e - times[i] < 1 ? "drop" : "now";
				landed.set(el, e - times[i] < 1 ? t0 + times[i] + .3 : 0);
			}
			const [x, z] = pin.spot;
			const [px, py] = toScreen(pv, shift, w, h, x, a.hAt(x, z), z);
			el.style.transform = `translate3d(${Math.round(px)}px,${Math.round(py)}px,0)`;
			el.style.zIndex = String(pin.me ? 9999 : Math.max(0, Math.round(py)));
			if (i < 5) spots.push(x, z, landed.get(el) ?? -1, pin.me ? 1 : 0);
		});
		while (spots.length < 20) spots.push(0, 0, -1, 0);
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
		const home = homeOf(st.side);
		const common = (p) => {
			gl.useProgram(p.program);
			const u = p.u;
			gl.uniformMatrix4fv(u.uPV, false, pv);
			gl.uniform2f(u.uShift, shift[0], shift[1]);
			gl.uniform1f(u.uTime, t);
			gl.uniform1f(u.uSide, sign);
			gl.uniform2f(u.uHome, home[0], home[1]);
			gl.uniform3f(u.uL, LIGHT$2[0] * sign, LIGHT$2[1], LIGHT$2[2] * sign);
			gl.uniform3fv(u.uBlue, colors.blue);
			gl.uniform3fv(u.uRed, colors.red);
			gl.uniform1f(u.uLift, -(1 - outCubic(e / 1.5)) * 220);
			gl.uniform1f(u.uRise, clamp01((e - .2) / 1.5) * 1.4);
			gl.uniform1f(u.uFogEdge, -950 + 1010 * smooth((e - .3) / 1.7));
			gl.uniform1f(u.uGrow, clamp01((e - 1) / 1.7) * 1.5);
			gl.uniform1f(u.uAmb, smooth((e - 1.8) / 1.2));
			return u;
		};
		let u = common(res.terrain);
		gl.uniform1i(u.uN, 0);
		gl.uniform1i(u.uM, 1);
		gl.uniform1i(u.uA, 2);
		gl.uniform1i(u.uLn, 3);
		gl.uniform1f(u.uWater, clamp01((e - 1) / 1.2) * 1.1);
		gl.uniform1f(u.uLane, clamp01((e - 1.1) / 1.5) * 1.1);
		gl.uniform3fv(u.uTeam, st.side === "blue" ? colors.blue : colors.red);
		gl.uniform3fv(u.uHi, colors.hi);
		gl.uniform3fv(u.uMine, st.lane ? LANE_MASK[st.lane] : [
			0,
			0,
			0
		]);
		gl.uniform4fv(u.uSpots, spots);
		attribs(gl, res.terrain, res.tv, [["aPos", 3], ["aSk", 3]]);
		gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, res.ti);
		gl.drawElements(gl.TRIANGLES, a.index.length, gl.UNSIGNED_SHORT, 0);
		common(res.mesh);
		attribs(gl, res.mesh, res.mv, [
			["aPos", 3],
			["aBase", 3],
			["aNor", 3],
			["aCol", 3],
			["aK", 3]
		]);
		gl.drawArrays(gl.TRIANGLES, 0, a.mesh.length / 15);
		u = common(res.sprite);
		gl.uniform1f(u.uPx, canvas.height / 2 / Math.tan(FOV$2 / 2));
		attribs(gl, res.sprite, res.sv, [
			["aPos", 3],
			["aCol", 3],
			["aP", 4]
		]);
		gl.enable(gl.BLEND);
		gl.depthMask(false);
		gl.drawArrays(gl.POINTS, 0, a.sprites.length / 10);
		gl.disable(gl.BLEND);
		gl.depthMask(true);
		for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
		host.dataset.ready = "";
	};
	const stage = createStage(canvas, {
		init(context) {
			gl = context;
			res = null;
		},
		draw
	}, { fps: 30 });
	if (!stage) return null;
	const fail = () => {
		if (disposed) return;
		handle.dispose();
		opts.onFail();
	};
	const load = (side) => void loadRift(side).then((a) => {
		if (disposed || side !== st.side) return;
		assets = a;
		loaded = side;
		laid = "";
		stage.invalidate();
	}, () => fail());
	const onMove = (ev) => {
		mouse[0] = ev.clientX / (innerWidth || 1) * 2 - 1;
		mouse[1] = ev.clientY / (innerHeight || 1) * 2 - 1;
	};
	addEventListener("pointermove", onMove, { passive: true });
	const handle = {
		update(next) {
			const side = next.side !== st.side;
			diveAsked = next.diving;
			if (!next.diving) diveT = -1;
			st = next;
			if (side) load(next.side);
			stage.invalidate();
		},
		dispose() {
			if (disposed) return;
			disposed = true;
			removeEventListener("pointermove", onMove);
			stage.dispose();
		}
	};
	handle.update(initial);
	load(initial.side);
	return handle;
}
var COMMON$2, TERRAIN_VS, TERRAIN_FS, MESH_VS$2, MESH_FS$2, SPRITE_VS$2, SPRITE_FS$2, FOV$2, ELEV, CENTER, DIVE_S, BOUNDS, yawOf, LANE_MASK, fitRift;
function init_riftScene() {
	return (init_riftScene = __esmMin((() => {
		init_camera();
		init_gl();
		init_rift();
		init_riftAssets();
		init_stage();
		COMMON$2 = `
precision highp float;
uniform float uTime, uSide, uFogEdge, uRise, uLift, uGrow, uAmb;
uniform vec2 uHome; uniform vec3 uL, uBlue, uRed;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y); }
float back(float c){ float g = c-1.; return 1. + 2.2*g*g*g + 1.2*g*g; }
float riseAt(vec2 xz){ return back(clamp((uRise - distance(xz, uHome)/1414.)/.35, 0., 1.)); }
float fogAt(vec3 w){ float e = uSide*(w.x-w.z)*.7071;
  float n = noise(w.xz*.006 + vec2(uTime*.03, -uTime*.02))*.6 + noise(w.xz*.017 - uTime*.04)*.4;
  return smoothstep(uFogEdge, uFogEdge+400., e + (n-.5)*240.); }
vec3 fogCol(vec3 col, vec3 w, float keep){ float f = fogAt(w)*(1.-keep); float g = dot(col, vec3(.3,.59,.11));
  return mix(col, mix(vec3(g), col, .3)*.42 + vec3(.03,.055,.1), f*.9); }
`;
		TERRAIN_VS = `${COMMON$2}
attribute vec3 aPos, aSk; uniform mat4 uPV; uniform vec2 uShift;
varying vec3 vW, vSk; varying float vRise;
void main(){ float r = riseAt(aPos.xz); vRise = min(r, 1.); vSk = aSk;
  vW = vec3(aPos.x, (aSk.z > .5 ? aPos.y : aPos.y*r) + uLift, aPos.z);
  gl_Position = uPV*vec4(vW, 1.); gl_Position.xy += uShift*gl_Position.w; }`;
		TERRAIN_FS = `${COMMON$2}
uniform sampler2D uN, uM, uA, uLn; uniform vec4 uSpots[5]; uniform vec3 uTeam, uHi, uMine; uniform float uLane, uWater;
varying vec3 vW, vSk; varying float vRise;
void main(){
  vec2 uv = vW.xz/1000.;
  vec4 nt = texture2D(uN, uv), m = texture2D(uM, uv); vec3 alb = texture2D(uA, uv).rgb;
  float mine = dot(texture2D(uLn, uv).rgb, uMine);
  vec2 nx = (nt.rg*2.-1.)*vRise;
  vec3 n = normalize(vec3(nx.x, sqrt(max(1.-dot(nx,nx), .02)), nx.y));
  float det = noise(vW.xz*.11), slope = 1.-n.y;
  alb *= .8 + .4*det;
  float dB = distance(vW.xz, vec2(0.,1000.)), dR = distance(vW.xz, vec2(1000.,0.)), d0 = min(dB, dR);
  float rings = smoothstep(2.5,0.,abs(d0-200.)) + smoothstep(2.5,0.,abs(d0-150.)) + smoothstep(2.5,0.,abs(d0-96.));
  alb = mix(alb, dB < dR ? uBlue : uRed, max(smoothstep(85.,20.,d0), rings*.55)*step(d0, 204.));
  alb *= 1. + (nt.a*255.-64.)*.004*vRise;
  alb = mix(alb, mix(vec3(.16,.18,.23), vec3(.4,.38,.38), det), smoothstep(.08,.36,slope));
  float p = (m.b-.1)/.9; if (uSide < 0.) p = 1.-p;
  float rev = smoothstep(uLane+.015, uLane-.015, p);
  vec3 lc = mix(vec3(.2,.19,.16), vec3(.68,.58,.4)*(.8+.4*noise(vW.xz*.3)), rev);
  lc = mix(lc, uHi*1.25, mine*rev*.5);
  alb = mix(alb, lc, m.g);
  alb = mix(alb, vec3(.07,.1,.12), m.r);
  float bk = mix(1., nt.b, vRise);
  vec3 col = alb*(vec3(.3,.36,.5)*(.4+.6*bk) + vec3(1.25,1.15,.98)*max(dot(n,uL),0.)*bk);
  float along = abs((vW.x+vW.z)*.5-500.)/400.;
  float wet = smoothstep(.3,.62,m.r)*smoothstep(uWater+.04, uWater-.04, along);
  float w1 = noise(vW.xz*.03 + vec2(uTime*.3)), w2 = noise(vW.xz*.075 + vec2(-uTime*.22, uTime*.16) + 9.);
  vec3 water = mix(vec3(.03,.14,.27), vec3(.1,.5,.66), w1*.6+w2*.5) + vec3(.7,.9,1.)*pow(w1*w2*1.7, 4.);
  water += vec3(.45,.7,.8)*smoothstep(.75,.4,m.r)*(.35+.65*sin(uTime*1.6+w2*14.))*.45;
  water += vec3(.6,.9,1.)*exp(-abs(along-uWater)*40.)*step(uWater, 1.05);
  col = mix(col, water, wet*.9);
  col += vec3(1.,.8,.4)*m.g*exp(-abs(p-uLane)*55.)*step(uLane, 1.05)*1.6;
  col += uHi*1.2*mine*rev*(.06 + .4*pow(.5+.5*sin(p*70.-uTime*2.6), 8.));
  for (int i = 0; i < 5; i++) { vec4 s = uSpots[i]; float age = uTime-s.z; if (s.z < 0. || age < 0.) continue;
    float d = distance(vW.xz, s.xy); vec3 c = s.w > .5 ? mix(uHi, vec3(1.), .55) : uTeam;
    float ring = smoothstep(4.,0.,abs(d-24.))*.9 + smoothstep(24.,0.,d)*.3;
    float shock = smoothstep(8.,0.,abs(d-age*260.))*max(1.-age/.7, 0.)*1.6;
    float k = fract(age*.55), pulse = s.w > .5 ? smoothstep(5.,0.,abs(d-24.-k*64.))*(1.-k) : 0.;
    col += c*(ring+shock+pulse); }
  float sw = uSide*(vW.x-vW.z)*.7071;
  col += col*exp(-pow((sw+1000.-mod(uTime*170.,3600.))/80., 2.))*.5*uAmb;
  col = fogCol(col, vW, 0.);
  if (vSk.x > .5) { float y = vW.y-uLift; float band = noise(vec2(y*.3, (vW.x+vW.z)*.012));
    vec3 rock = mix(vec3(.09,.11,.16), vec3(.25,.24,.26), band)*vSk.y*mix(.3, 1., smoothstep(-64.,-4.,y));
    rock = fogCol(rock, vW, 0.) + uTeam*.3*smoothstep(-52.,-64.,y)*(1.-fogAt(vW));
    col = mix(rock, col*.7, smoothstep(-6.,0.,y)); }
  gl_FragColor = vec4(col, 1.);
}`;
		MESH_VS$2 = `${COMMON$2}
attribute vec3 aPos, aBase, aNor, aCol, aK; uniform mat4 uPV; uniform vec2 uShift;
varying vec3 vW, vN, vC; varying float vK;
void main(){
  float d = distance(aBase.xz, uHome)/1414.;
  vec3 p = aPos*back(clamp((uGrow-d-(aK.x > 1.5 ? .12 : 0.))/.16, 0., 1.)), n = aNor;
  if (aK.x > 1.5) { float a = uTime*.9 + aBase.x*.02, c = cos(a), s = sin(a);
    p.xz = mat2(c,s,-s,c)*p.xz; n.xz = mat2(c,s,-s,c)*n.xz; p.y += sin(uTime*1.7+aBase.z*.03)*3.; }
  else if (aK.x > .5) { float w = sin(uTime*1.4+aBase.x*.031+aBase.z*.047) + .5*sin(uTime*2.3+aBase.z*.02);
    p.xz += vec2(.04,.025)*w*p.y; }
  vW = vec3(aBase.x, aBase.y*riseAt(aBase.xz)+uLift, aBase.z) + p; vN = n; vK = aK.x;
  vC = aCol*mix(vec3(1.), aK.y < 1.5 ? uBlue : uRed, aK.y > .5 ? aK.z : 0.);
  gl_Position = uPV*vec4(vW, 1.); gl_Position.xy += uShift*gl_Position.w; }`;
		MESH_FS$2 = `${COMMON$2}
varying vec3 vW, vN, vC; varying float vK;
void main(){ float diff = max(dot(normalize(vN), uL), 0.); vec3 col;
  if (vK > 1.5) col = fogCol(vC*(.8+.9*diff) + vec3(.3)*pow(diff, 6.), vW, .5);
  else col = fogCol(vC*(vec3(.3,.36,.5) + vec3(1.15,1.05,.9)*diff), vW, 0.);
  gl_FragColor = vec4(col, 1.); }`;
		SPRITE_VS$2 = `${COMMON$2}
attribute vec3 aPos, aCol; attribute vec4 aP; uniform mat4 uPV; uniform vec2 uShift; uniform float uPx;
varying vec4 vC;
void main(){ vec3 p = aPos; float a = 1.;
  if (aP.z < .5) { p += vec3(sin(uTime*.31+aP.y*9.)*26., sin(uTime*.47+aP.y*5.)*10., cos(uTime*.27+aP.y*7.)*26.);
    a = .25 + .75*pow(.5+.5*sin(uTime*1.9+aP.y*40.), 2.); }
  else if (aP.z < 1.5) a = .72 + .28*sin(uTime*1.6+aP.y*6.28);
  else { float k = fract(uTime*.13+aP.y); p.y += k*80.; p.x += sin(uTime+aP.y*20.)*6.; a = sin(k*3.1416); }
  if (aP.w > .5) a *= clamp((uGrow-distance(aPos.xz, uHome)/1414.-.2)/.16, 0., 1.); else a *= uAmb;
  p.y += uLift; a *= 1.-fogAt(p)*.72;
  gl_Position = uPV*vec4(p, 1.); gl_Position.xy += uShift*gl_Position.w;
  gl_PointSize = clamp(aP.x*uPx/gl_Position.w, 1., 256.);
  vC = vec4(aP.w > .5 ? aCol*(aP.w < 1.5 ? uBlue : uRed) : aCol, a); }`;
		SPRITE_FS$2 = `precision mediump float; varying vec4 vC;
void main(){ float f = max(1.-length(gl_PointCoord-.5)*2., 0.); gl_FragColor = vec4(vC.rgb*f*f*vC.a, 0.); }`;
		FOV$2 = .46;
		ELEV = .84;
		CENTER = [
			500,
			0,
			500
		];
		DIVE_S = 1.3;
		BOUNDS = [
			[
				0,
				0,
				0
			],
			[
				1e3,
				0,
				0
			],
			[
				0,
				0,
				1e3
			],
			[
				1e3,
				0,
				1e3
			],
			[
				0,
				-64,
				1e3
			],
			[
				1e3,
				-64,
				0
			],
			[
				0,
				110,
				1e3
			],
			[
				1e3,
				110,
				0
			]
		];
		yawOf = (side) => side === "blue" ? Math.PI * .75 : -Math.PI * .25;
		LANE_MASK = {
			top: [
				1,
				0,
				0
			],
			mid: [
				0,
				1,
				0
			],
			bot: [
				0,
				0,
				1
			]
		};
		fitRift = (side, w, h, area) => fitBox((d) => orbit(yawOf(side), ELEV, d, w / h, FOV$2, CENTER), BOUNDS, w, h, area);
	})))();
}

function Pin({ cell, me, champions, name, at }) {
	const shown = displayedChampion(cell);
	const champ = shown ? champions.get(shown.championId) : void 0;
	const who = useCellName(cell, name);
	const role = roleOf(cell.assignedPosition);
	const pos = positionKey(role);
	return u("div", {
		ref: at,
		class: "rlc-rift-pin",
		"data-me": me ? "true" : void 0,
		"data-state": !champ ? "empty" : shown.locked ? "locked" : "hover",
		children: u("div", {
			class: "rlc-rift-pin-in",
			children: [
				u("span", {
					class: "rlc-rift-face",
					children: [champ?.icon ? u("img", {
						src: champ.icon,
						alt: ""
					}) : u("b", {
						"aria-hidden": "true",
						children: "?"
					}), pos ? u("span", {
						class: "rlc-rift-role",
						role: "img",
						"aria-label": t(pos),
						title: t(pos),
						children: u(RoleIcon, { role })
					}) : null]
				}),
				u("span", {
					class: "rlc-rift-tag",
					children: [
						who ? u("span", {
							class: "rlc-rift-who",
							children: who
						}) : null,
						u("i", { children: champ?.name ?? t("cellPicking") }),
						me ? u("u", { children: t("socYou") }) : null
					]
				}),
				u("span", { class: "rlc-rift-stem" })
			]
		})
	});
}
function RiftScene({ side, cells, localCellId, champions, name, diving = false, onFail }) {
	const root = T(null);
	const canvas = T(null);
	const handle = T(null);
	const els = T(new Map());
	const meIndex = cells.findIndex((c) => c.cellId === localCellId);
	const lane = laneOf(cells[meIndex]?.assignedPosition);
	const order = cells.map((_, i) => i).sort((a, b) => Number(a === meIndex) - Number(b === meIndex));
	const spots = spotsFor(side, cells.map((c) => c.assignedPosition));
	const state = () => ({
		side,
		lane,
		diving,
		pins: order.flatMap((i) => {
			const el = els.current.get(cells[i].cellId);
			return el ? [{
				el,
				spot: spots[i],
				me: i === meIndex
			}] : [];
		})
	});
	F(() => {
		const host = root.current;
		const area = freeArea(host);
		const made = mountRift(canvas.current, host, state(), {
			intro: !diving && performance.now() - seenAt$2 > REPLAY_MS$2,
			area,
			onFail
		});
		if (!made) return onFail();
		handle.current = made;
		return () => {
			seenAt$2 = performance.now();
			handle.current = null;
			made.dispose();
		};
	}, []);
	F(() => handle.current?.update(state()));
	return u("div", {
		ref: root,
		class: "rlc-cs-map rlc-rift",
		"data-side": side,
		"data-lane": lane ?? void 0,
		"data-diving": diving ? "true" : void 0,
		children: [
			u("canvas", {
				ref: canvas,
				class: "rlc-rift-canvas",
				"aria-hidden": "true"
			}),
			u("div", {
				class: "rlc-rift-pins",
				children: order.map((i) => {
					const c = cells[i];
					return u(Pin, {
						cell: c,
						me: i === meIndex,
						champions,
						name,
						at: (el) => el ? els.current.set(c.cellId, el) : els.current.delete(c.cellId)
					}, c.cellId);
				})
			}),
			u("p", {
				class: "rlc-cs-map-side",
				children: sideName(side, clientLocale())
			})
		]
	});
}
var REPLAY_MS$2, seenAt$2, freeArea;
function init_RiftScene() {
	return (init_RiftScene = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_RoleIcon();
		init_format();
		init_logic();
		init_rift();
		init_riftScene();
		init_Teams();
		init_geometry();
		init_jsxRuntime();
		REPLAY_MS$2 = 9e4;
		seenAt$2 = -Infinity;
		freeArea = (host) => (w, h) => {
			const rect = (el) => el ? localRect(el) : void 0;
			const o = localRect(host);
			const center = rect(host.parentElement?.querySelector(".rlc-cs-center"));
			const head = rect(host.parentElement?.querySelector(".rlc-cs-head"));
			const label = rect(host.querySelector(".rlc-cs-map-side"));
			if (!center?.width) return [
				w * .2,
				h * .16,
				w * .82,
				h * .8
			];
			return [
				center.left - o.left,
				(head?.bottom ?? center.top) - o.top + 8,
				center.right - o.left,
				(label?.height ? label.top : center.bottom) - o.top - 12
			];
		};
	})))();
}

function mountAbyss(canvas, host, initial, opts) {
	let st = initial;
	let gl = null;
	let res = null;
	let assets = null;
	let fit = null;
	let fitKey = "";
	let laid = "";
	let t0 = -1;
	let diveT = -1;
	let diveAsked = false;
	let disposed = false;
	const landed = new WeakMap();
	const colors = themeColors(host, {
		blue: ["--rlc-color-playing", [
			.36,
			.63,
			1
		]],
		red: ["--rlc-color-dangerText", [
			.95,
			.42,
			.48
		]],
		hi: ["--rlc-color-highlight", [
			1,
			.84,
			.5
		]]
	});
	const build = () => {
		if (!gl || res) return;
		assets ??= abyssAssets();
		res = {
			mesh: program(gl, MESH_VS$1, MESH_FS$1),
			sprite: program(gl, SPRITE_VS$1, SPRITE_FS$1),
			mv: buffer(gl, gl.ARRAY_BUFFER, assets.mesh),
			sv: buffer(gl, gl.ARRAY_BUFFER, assets.sprites)
		};
		gl.enable(gl.DEPTH_TEST);
		gl.clearColor(0, 0, 0, 0);
		gl.blendFunc(gl.ONE, gl.ONE);
	};
	const layout = (w, h) => {
		const key = `${w}x${h}|${st.pins.map((p) => p.spot.join()).join("|")}`;
		if (!fit || key === laid) return;
		laid = key;
		const pv = orbit(ABYSS_YAW, ABYSS_ELEV, fit.dist, w / h, FOV$1, ABYSS_TARGET);
		const boxes = st.pins.map((p) => {
			const [x, y] = toScreen(pv, fit.shift, w, h, p.spot[0], 0, p.spot[1]);
			const inner = p.el.firstElementChild;
			return {
				x,
				y,
				w: inner?.offsetWidth || 110,
				h: inner?.offsetHeight || 96
			};
		});
		pinLifts(boxes).forEach((lift, i) => st.pins[i].el.style.setProperty("--lift", `${Math.round(lift)}px`));
	};
	const draw = ({ t: now, w, h, still }) => {
		if (!gl) return;
		try {
			build();
		} catch {
			return fail();
		}
		if (!res || !assets) return;
		const key = `${w}x${h}`;
		if (!fit || fitKey !== key) {
			fitKey = key;
			fit = fitAbyss(w, h, opts.area(w, h));
		}
		layout(w, h);
		if (t0 < 0) t0 = opts.intro ? now : now - 99;
		if (diveAsked && diveT < 0) {
			diveT = now;
			t0 = Math.min(t0, now - 8);
		}
		const t = still ? 100 : now;
		const e = still ? 99 : now - t0;
		const k = outCubic(e / 3);
		const drift = still ? 0 : 1;
		let yaw = ABYSS_YAW + (1 - k) * .9 + drift * Math.sin(t * .21) * .035;
		let elev = ABYSS_ELEV + (1 - k) * .45 + drift * Math.sin(t * .17) * .012;
		let d = fit.dist * (1 + (1 - k) * .8);
		let target = ABYSS_TARGET;
		let shift = fit.shift;
		const far = d * 4;
		const dv = diveT < 0 || still ? 0 : smooth((now - diveT) / DIVE_S);
		if (dv > 0) {
			const [mx, mz] = st.pins.find((p) => p.me)?.spot ?? [-235, 14];
			target = [
				mx * dv,
				ABYSS_TARGET[1] * (1 - dv),
				mz * dv
			];
			yaw += dv * .5;
			elev += (.42 - elev) * dv;
			d *= Math.pow(300 / d, dv);
			shift = [shift[0] * (1 - dv), shift[1] * (1 - dv)];
		}
		const pv = orbit(yaw, elev, d, w / h, FOV$1, target, far);
		const times = abyssPinTimes(st.pins.length, st.pins.findIndex((p) => p.me));
		const spots = [];
		st.pins.forEach((pin, i) => {
			const el = pin.el;
			if (e >= times[i] && !landed.has(el)) {
				el.dataset.on = e - times[i] < 1 ? "drop" : "now";
				landed.set(el, e - times[i] < 1 ? t0 + times[i] + .3 : 0);
			}
			const [px, py] = toScreen(pv, shift, w, h, pin.spot[0], 0, pin.spot[1]);
			el.style.transform = `translate3d(${Math.round(px)}px,${Math.round(py)}px,0)`;
			el.style.zIndex = String(pin.me ? 9999 : Math.max(0, Math.round(py)));
			if (i < 5) spots.push(pin.spot[0], pin.spot[1], landed.get(el) ?? -1, pin.me ? 1 : 0);
		});
		while (spots.length < 20) spots.push(0, 0, -1, 0);
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
		const mine = st.side === "blue" ? colors.blue : colors.red;
		const foe = st.side === "blue" ? colors.red : colors.blue;
		const common = (p) => {
			gl.useProgram(p.program);
			const u = p.u;
			gl.uniformMatrix4fv(u.uPV, false, pv);
			gl.uniform2f(u.uShift, shift[0], shift[1]);
			gl.uniform1f(u.uTime, t);
			gl.uniform1f(u.uIn, clamp01((e - .2) / 2.3) * 1.25);
			gl.uniform1f(u.uAmb, smooth((e - 1.6) / 1.2));
			gl.uniform3fv(u.uMine, mine);
			gl.uniform3fv(u.uFoe, foe);
			return u;
		};
		let u = common(res.mesh);
		gl.uniform3fv(u.uL, LIGHT$1);
		gl.uniform3fv(u.uHi, colors.hi);
		gl.uniform1f(u.uFog, -1500 + 1560 * smooth((e - .3) / 2.2));
		gl.uniform4fv(u.uSpots, spots);
		attribs(gl, res.mesh, res.mv, [
			["aPos", 3],
			["aNor", 3],
			["aCol", 3],
			["aPar", 4],
			["aT", 2]
		]);
		gl.drawArrays(gl.TRIANGLES, 0, assets.mesh.length / 15);
		for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
		u = common(res.sprite);
		gl.uniform1f(u.uPx, canvas.height / 2 / Math.tan(FOV$1 / 2));
		attribs(gl, res.sprite, res.sv, [
			["aPos", 3],
			["aCol", 3],
			["aP", 4],
			["aT", 1]
		]);
		gl.enable(gl.BLEND);
		gl.depthMask(false);
		gl.drawArrays(gl.POINTS, 0, assets.sprites.length / 11);
		gl.disable(gl.BLEND);
		gl.depthMask(true);
		for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
		host.dataset.ready = "";
	};
	const stage = createStage(canvas, {
		init(context) {
			gl = context;
			res = null;
		},
		draw
	}, { fps: 30 });
	if (!stage) return null;
	const fail = () => {
		if (disposed) return;
		handle.dispose();
		opts.onFail();
	};
	const handle = {
		update(next) {
			diveAsked = next.diving;
			if (!next.diving) diveT = -1;
			st = next;
			stage.invalidate();
		},
		dispose() {
			if (disposed) return;
			disposed = true;
			stage.dispose();
		}
	};
	handle.update(initial);
	return handle;
}
var COMMON$1, MESH_VS$1, MESH_FS$1, SPRITE_VS$1, SPRITE_FS$1, FOV$1, LIGHT$1, fitAbyss;
function init_abyssScene() {
	return (init_abyssScene = __esmMin((() => {
		init_abyss();
		init_camera();
		init_gl();
		init_riftScene();
		init_stage();
		COMMON$1 = `
precision highp float;
uniform float uTime, uIn, uAmb; uniform vec3 uMine, uFoe;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y); }
float back(float c){ float g = c-1.; return 1. + 2.2*g*g*g + 1.2*g*g; }
`;
		MESH_VS$1 = `${COMMON$1}
attribute vec3 aPos, aNor, aCol; attribute vec4 aPar; attribute vec2 aT; uniform mat4 uPV; uniform vec2 uShift;
varying vec3 vW, vN, vC; varying float vK, vA;
void main(){
  float k = clamp((uIn-aPar.x)/.3, 0., 1.); vec3 p = aPos, n = aNor;
  if (aPar.y > 1.5) { float a = uTime*.9 + aPar.z*.02, c = cos(a), s = sin(a);
    p.xz = aPar.zw + mat2(c,s,-s,c)*(p.xz-aPar.zw); n.xz = mat2(c,s,-s,c)*n.xz; p.y += sin(uTime*1.7+aPar.w*.03)*3.; }
  p.y -= (1.-back(k))*260.;
  vW = p; vN = n; vK = aPar.y; vA = k;
  vC = aCol + (aT.x > 1.5 ? uFoe : uMine)*aT.y*step(.5, aT.x);
  gl_Position = uPV*vec4(p, 1.); gl_Position.xy += uShift*gl_Position.w; }`;
		MESH_FS$1 = `${COMMON$1}
uniform vec3 uL, uHi; uniform vec4 uSpots[5]; uniform float uFog;
varying vec3 vW, vN, vC; varying float vK, vA;
void main(){
  vec3 n = normalize(vN), alb = vC, col; float diff = max(dot(n, uL), 0.), det = noise(vW.xz*.09);
  float fog = smoothstep(uFog, uFog+320., vW.x + (noise(vW.xz*.006 + vec2(uTime*.03, -uTime*.02))-.5)*260.);
  if (vK > 1.5) { col = vC*(.8+.9*diff) + vec3(.3)*pow(diff, 6.); fog *= .45; }
  else {
    alb *= .8 + .4*det;
    float edge = 0.;
    if (vK > .5) {
      vec2 g = abs(fract(vec2(vW.x/55., vW.z/40. + floor(vW.x/55.)*.5)) - .5);
      alb *= 1. - smoothstep(.44, .5, max(g.x, g.y))*.4;
      float bd = min(distance(vW.xz, vec2(-900., 0.)), distance(vW.xz, vec2(900., 0.)));
      alb += (vW.x < 0. ? uMine : uFoe)*(smoothstep(4., 0., abs(bd-205.)) + smoothstep(4., 0., abs(bd-125.)))*.55*step(bd, 232.);
      edge = smoothstep(36., 80., abs(vW.z))*.45*step(abs(vW.x), 670.) - .26;
    }
    float snow = smoothstep(.5, .85, n.y)*smoothstep(.4, .68, noise(vW.xz*.03 + 7.) + (vK > .5 ? edge : .14));
    alb = mix(alb, vec3(.86,.93,1.), snow*.85);
    col = alb*(vec3(.26,.34,.52) + vec3(1.2,1.1,1.)*diff);
    if (vK > .5) for (int i = 0; i < 5; i++) { vec4 s = uSpots[i]; float age = uTime-s.z; if (s.z < 0. || age < 0.) continue;
      float d = distance(vW.xz, s.xy); vec3 c = s.w > .5 ? mix(uHi, vec3(1.), .55) : uMine;
      float ring = smoothstep(4., 0., abs(d-24.))*.9 + smoothstep(24., 0., d)*.3;
      float shock = smoothstep(8., 0., abs(d-age*260.))*max(1.-age/.7, 0.)*1.6;
      float k = fract(age*.55), pulse = s.w > .5 ? smoothstep(5., 0., abs(d-24.-k*64.))*(1.-k) : 0.;
      col += c*(ring+shock+pulse); }
  }
  float g = dot(col, vec3(.3,.59,.11));
  col = mix(col, mix(vec3(g), col, .3)*.42 + vec3(.03,.05,.09), fog*.9);
  col = mix(col, vec3(.03,.07,.14), smoothstep(-30., -430., vW.y)*.9);
  float a = vA*(1. - smoothstep(-400., -560., vW.y));
  gl_FragColor = vec4(col*a, a);
}`;
		SPRITE_VS$1 = `${COMMON$1}
attribute vec3 aPos, aCol; attribute vec4 aP; attribute float aT; uniform mat4 uPV; uniform vec2 uShift; uniform float uPx;
varying vec4 vC;
void main(){ vec3 p = aPos; float a = 1.;
  if (aP.z < .5) { float f = fract(aP.y + uTime*(.06+aP.y*.05)); p.y = 420. - f*760.; p.x += f*520. - 260. + sin(uTime*.8+aP.y*40.)*18.; p.z -= f*160.; a = sin(f*3.1416)*.85*uAmb; }
  else if (aP.z < 1.5) a = (.72 + .28*sin(uTime*1.6+aP.y*6.28))*clamp((uIn-aP.w-.25)/.2, 0., 1.);
  else if (aP.z < 2.5) { float k = fract(uTime*.13+aP.y); p.y += k*70.; p.x += sin(uTime+aP.y*20.)*5.; a = sin(k*3.1416)*uAmb; }
  else { p.x += sin(uTime*.11+aP.y*6.)*140.; p.z += cos(uTime*.09+aP.y*9.)*60.; a = (.16 + .06*sin(uTime*.5+aP.y*20.))*uAmb; }
  gl_Position = uPV*vec4(p, 1.); gl_Position.xy += uShift*gl_Position.w;
  gl_PointSize = clamp(aP.x*uPx/gl_Position.w, 1., 256.);
  vC = vec4(aT > .5 ? aCol*(aT > 1.5 ? uFoe : uMine) : aCol, a); }`;
		SPRITE_FS$1 = `precision mediump float; varying vec4 vC;
void main(){ float f = max(1.-length(gl_PointCoord-.5)*2., 0.); gl_FragColor = vec4(vC.rgb*f*f*vC.a, 0.); }`;
		FOV$1 = .46;
		LIGHT$1 = (() => {
			const l = Math.hypot(.5, .8, .42);
			return [
				-.5 / l,
				.8 / l,
				.42 / l
			];
		})();
		fitAbyss = (w, h, area) => fitBox((d) => orbit(ABYSS_YAW, ABYSS_ELEV, d, w / h, FOV$1, ABYSS_TARGET), ABYSS_BOUNDS, w, h, area, 300, 12e3);
	})))();
}

function AbyssScene({ side, cells, localCellId, champions, name, diving = false, dim = false, onFail }) {
	const root = T(null);
	const canvas = T(null);
	const handle = T(null);
	const els = T(new Map());
	const meIndex = cells.findIndex((c) => c.cellId === localCellId);
	const order = cells.map((_, i) => i).sort((a, b) => Number(a === meIndex) - Number(b === meIndex));
	const spots = abyssSpots(cells.length, meIndex);
	const state = () => ({
		side,
		diving,
		pins: order.flatMap((i) => {
			const el = els.current.get(cells[i].cellId);
			return el ? [{
				el,
				spot: spots[i],
				me: i === meIndex
			}] : [];
		})
	});
	F(() => {
		const host = root.current;
		const made = mountAbyss(canvas.current, host, state(), {
			intro: !diving && !dim && performance.now() - seenAt$1 > REPLAY_MS$1,
			area: freeArea(host),
			onFail
		});
		if (!made) return onFail();
		handle.current = made;
		return () => {
			seenAt$1 = performance.now();
			handle.current = null;
			made.dispose();
		};
	}, []);
	F(() => handle.current?.update(state()));
	return u("div", {
		ref: root,
		class: "rlc-cs-map rlc-rift rlc-abyss",
		"data-side": side,
		"data-diving": diving ? "true" : void 0,
		"data-dim": dim && !diving ? "true" : void 0,
		children: [
			u("canvas", {
				ref: canvas,
				class: "rlc-rift-canvas",
				"aria-hidden": "true"
			}),
			u("div", {
				class: "rlc-rift-pins",
				children: order.map((i) => {
					const c = cells[i];
					return u(Pin, {
						cell: c,
						me: i === meIndex,
						champions,
						name,
						at: (el) => el ? els.current.set(c.cellId, el) : els.current.delete(c.cellId)
					}, c.cellId);
				})
			}),
			u("p", {
				class: "rlc-cs-map-side",
				children: sideName(side, clientLocale())
			})
		]
	});
}
var REPLAY_MS$1, seenAt$1;
function init_AbyssScene() {
	return (init_AbyssScene = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_RiftScene();
		init_abyss();
		init_abyssScene();
		init_rift();
		init_jsxRuntime();
		REPLAY_MS$1 = 9e4;
		seenAt$1 = -Infinity;
	})))();
}

function mountArena(canvas, host, initial, opts) {
	let st = initial;
	let gl = null;
	let res = null;
	let assets = null;
	let fit = null;
	let fitKey = "";
	let steps = null;
	let t0 = -1;
	let diveT = -1;
	let diveAsked = false;
	let disposed = false;
	const shownEls = new WeakSet();
	const lit = [];
	const palette = Object.values(themeColors(host, Object.fromEntries(TEAM_COLORS.map((c, i) => [i, [`--cs-t${i}`, c]]))));
	const build = () => {
		const key = `${st.teams}:${st.mine}`;
		if (!gl || res?.key === key) return;
		assets = arenaAssets(st.teams, st.mine);
		res = {
			mesh: res?.mesh ?? program(gl, MESH_VS, MESH_FS),
			sprite: res?.sprite ?? program(gl, SPRITE_VS, SPRITE_FS),
			mv: buffer(gl, gl.ARRAY_BUFFER, assets.mesh),
			sv: buffer(gl, gl.ARRAY_BUFFER, assets.sprites),
			key
		};
		gl.enable(gl.DEPTH_TEST);
		gl.clearColor(0, 0, 0, 0);
		gl.blendFunc(gl.ONE, gl.ONE);
	};
	const measure = () => {
		const out = [];
		for (const p of st.pins) out[p.team] = Math.max(out[p.team] ?? 0, (p.el.firstElementChild?.offsetWidth || 36) + 4);
		return out;
	};
	const draw = ({ t: now, w, h, still }) => {
		if (!gl) return;
		try {
			build();
		} catch {
			return fail();
		}
		if (!res || !assets) return;
		const key = `${w}x${h}`;
		if (!fit || fitKey !== key) {
			fitKey = key;
			fit = fitArena(w, h, opts.area(w, h));
		}
		steps ??= measure();
		if (t0 < 0) t0 = opts.intro ? now : now - 99;
		if (diveAsked && diveT < 0) {
			diveT = now;
			t0 = Math.min(t0, now - 8);
		}
		const t = still ? 100 : now;
		const e = still ? 99 : now - t0;
		const k = outCubic(e / 3.2);
		let yaw = ARENA_YAW + (still ? 0 : t * .03) + (1 - k) * 1.3;
		let elev = ARENA_ELEV + (1 - k) * .5;
		let d = fit.dist * (1 + (1 - k) * .9);
		let target = ARENA_TARGET;
		let shift = fit.shift;
		const far = d * 4;
		const dv = diveT < 0 || still ? 0 : smooth((now - diveT) / DIVE_S);
		if (dv > 0) {
			target = [
				0,
				ARENA_TARGET[1] * (1 - dv) + 12 * dv,
				0
			];
			yaw += dv * .7;
			elev += (.46 - elev) * dv;
			d *= Math.pow(620 / d, dv);
			shift = [shift[0] * (1 - dv), shift[1] * (1 - dv)];
		}
		const pv = orbit(yaw, elev, d, w / h, FOV, target, far);
		const points = arenaSpots(st.teams, st.mine);
		const times = arenaPinTimes(st.teams, st.mine);
		for (const pin of st.pins) {
			const at = times[pin.team] ?? 0;
			const [x, z] = points[pin.team] ?? [0, 0];
			if (e >= at) {
				if (!shownEls.has(pin.el)) {
					shownEls.add(pin.el);
					pin.el.dataset.on = e - at < 1 ? "drop" : "now";
				}
				lit[pin.team] ??= still || e - at >= 1 ? 0 : t0 + at + .3;
			}
			const [px, py] = toScreen(pv, shift, w, h, x, 9, z);
			const dx = (pin.slot - (pin.of - 1) / 2) * (steps[pin.team] ?? 40);
			pin.el.style.transform = `translate3d(${Math.round(px + dx)}px,${Math.round(py)}px,0)`;
			pin.el.style.zIndex = String(pin.me ? 9999 : Math.max(0, Math.round(py)));
		}
		const spots = [];
		const cols = [];
		const ring = pedestalRadius(st.teams - (st.mine >= 0 ? 1 : 0)) * .62;
		for (let i = 0; i < 12; i++) {
			const [x, z] = points[i] ?? [0, 0];
			spots.push(x, z, i < st.teams ? lit[i] ?? -1 : -1, i === st.mine ? 70 : ring);
			cols.push(...palette[(st.colors[i] ?? i) % palette.length] ?? TEAM_COLORS[0]);
		}
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
		const common = (p) => {
			gl.useProgram(p.program);
			const u = p.u;
			gl.uniformMatrix4fv(u.uPV, false, pv);
			gl.uniform2f(u.uShift, shift[0], shift[1]);
			gl.uniform1f(u.uTime, t);
			gl.uniform1f(u.uIn, clamp01((e - .2) / 2.3) * 1.25);
			gl.uniform1f(u.uAmb, smooth((e - 1.6) / 1.2));
			gl.uniform3fv(u.uCols, cols);
			return u;
		};
		let u = common(res.mesh);
		gl.uniform3fv(u.uL, LIGHT);
		gl.uniform4fv(u.uSpots, spots);
		attribs(gl, res.mesh, res.mv, [
			["aPos", 3],
			["aNor", 3],
			["aCol", 3],
			["aPar", 4]
		]);
		gl.drawArrays(gl.TRIANGLES, 0, assets.mesh.length / 13);
		for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
		u = common(res.sprite);
		gl.uniform1f(u.uPx, canvas.height / 2 / Math.tan(FOV / 2));
		attribs(gl, res.sprite, res.sv, [
			["aPos", 3],
			["aCol", 3],
			["aP", 4]
		]);
		gl.enable(gl.BLEND);
		gl.depthMask(false);
		gl.drawArrays(gl.POINTS, 0, assets.sprites.length / 10);
		gl.disable(gl.BLEND);
		gl.depthMask(true);
		for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
		host.dataset.ready = "";
	};
	const stage = createStage(canvas, {
		init(context) {
			gl = context;
			res = null;
		},
		draw
	}, { fps: 30 });
	if (!stage) return null;
	const fail = () => {
		if (disposed) return;
		handle.dispose();
		opts.onFail();
	};
	const handle = {
		update(next) {
			diveAsked = next.diving;
			if (!next.diving) diveT = -1;
			st = next;
			steps = null;
			stage.invalidate();
		},
		dispose() {
			if (disposed) return;
			disposed = true;
			stage.dispose();
		}
	};
	handle.update(initial);
	return handle;
}
var COMMON, MESH_VS, MESH_FS, SPRITE_VS, SPRITE_FS, FOV, LIGHT, TEAM_COLORS, fitArena;
function init_arenaScene() {
	return (init_arenaScene = __esmMin((() => {
		init_arena();
		init_camera();
		init_gl();
		init_riftScene();
		init_stage();
		COMMON = `
precision highp float;
uniform float uTime, uIn, uAmb; uniform vec3 uCols[${12}];
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y); }
float back(float c){ float g = c-1.; return 1. + 2.2*g*g*g + 1.2*g*g; }
`;
		MESH_VS = `${COMMON}
attribute vec3 aPos, aNor, aCol; attribute vec4 aPar; uniform mat4 uPV; uniform vec2 uShift;
varying vec3 vW, vN, vC; varying float vK, vA;
void main(){
  float k = clamp((uIn-aPar.x)/.3, 0., 1.); vec3 p = aPos; vC = aCol;
  if (aPar.y > 2.5 && aPar.y < 3.5) { p.xz += normalize(aPar.zw)*sin(uTime*2.4+aPar.z*.05+p.y*.07)*5.; vC = uCols[int(aCol.x+.5)]*aCol.y; }
  p.y -= (1.-back(k))*260.;
  vW = p; vN = aNor; vK = aPar.y; vA = k;
  gl_Position = uPV*vec4(p, 1.); gl_Position.xy += uShift*gl_Position.w; }`;
		MESH_FS = `${COMMON}
uniform vec3 uL; uniform vec4 uSpots[${12}];
varying vec3 vW, vN, vC; varying float vK, vA;
void main(){
  vec3 n = normalize(vN), alb = vC, col; float diff = max(dot(n, uL), 0.), det = noise(vW.xz*.08), r = length(vW.xz), ang = atan(vW.z, vW.x);
  if (vK > 2.5 && vK < 3.5) col = vC*(.6+.55*diff);
  else {
    alb *= .82 + .36*det;
    if (vK > .5 && vK < 1.5) {
      float rings = smoothstep(3., 0., abs(r-140.)) + smoothstep(3., 0., abs(r-235.)) + smoothstep(3., 0., abs(r-372.)) + smoothstep(5., 0., abs(r-418.));
      float rays = smoothstep(2.6, 0., abs(fract(ang/6.2832*16. + .5) - .5)*r*.3927)*step(140., r)*step(r, 418.);
      alb *= 1. - .22*smoothstep(.4, .62, noise(vW.xz*.02));
      alb = mix(alb, vec3(.9,.72,.42), clamp(rings + rays*.6, 0., 1.)*.6);
    } else if (vK > 3.5) alb *= .78 + .22*step(.5, fract(r/13.));
    else if (abs(r-432.) < 4. && vW.y < 44.) alb = mix(alb, vec3(.03,.02,.06), smoothstep(.075, .055, abs(fract(ang/6.2832*8.) - .5)));
    col = alb*(vec3(.3,.26,.46) + vec3(1.12,.98,.84)*diff);
    if (vK < 1.5 && n.y > .9 && r < 440.) {
      float da = sin(ang - uTime*.3); col += col*exp(-da*da*42.)*.75*smoothstep(70., 210., r)*uAmb;
      for (int i = 0; i < ${12}; i++) { vec4 s = uSpots[i]; float age = uTime-s.z; if (s.z < 0. || age < 0.) continue;
        float d = distance(vW.xz, s.xy), R = s.w;
        float ring = smoothstep(4., 0., abs(d-R))*.9 + smoothstep(R, 0., d)*.26;
        float shock = smoothstep(8., 0., abs(d-age*260.))*max(1.-age/.7, 0.)*1.4;
        float k = fract(age*.55), pulse = R > 60. ? smoothstep(5., 0., abs(d-R-k*60.))*(1.-k) : 0.;
        col += uCols[i]*(ring+shock+pulse); }
    }
  }
  col = mix(col, vec3(.05,.03,.1), smoothstep(-60., -420., vW.y)*.9);
  float a = vA*(1. - smoothstep(-380., -530., vW.y));
  gl_FragColor = vec4(col*a, a);
}`;
		SPRITE_VS = `${COMMON}
attribute vec3 aPos, aCol; attribute vec4 aP; uniform mat4 uPV; uniform vec2 uShift; uniform float uPx;
varying vec4 vC;
void main(){ vec3 p = aPos; float a = 1., born = clamp((uIn-aP.w-.25)/.2, 0., 1.);
  if (aP.z < .5) { p += vec3(sin(uTime*.2+aP.y*9.)*40., sin(uTime*.33+aP.y*5.)*20., cos(uTime*.17+aP.y*7.)*40.); a = (.2 + .6*pow(.5+.5*sin(uTime*1.3+aP.y*40.), 2.))*uAmb; }
  else if (aP.z < 1.5) a = (.7 + .3*sin(uTime*2.+aP.y*6.28))*born;
  else if (aP.z < 2.5) { float k = fract(uTime*.5+aP.y); p.y += k*60.; p.x += sin(uTime*2.+aP.y*20.)*4.; a = sin(k*3.1416)*born; }
  else { p.y += abs(sin(uTime*(2.+aP.y*2.)+aP.y*40.))*5.; a = (.3 + .7*pow(.5+.5*sin(uTime*(1.5+aP.y*3.)+aP.y*50.), 3.))*born; }
  gl_Position = uPV*vec4(p, 1.); gl_Position.xy += uShift*gl_Position.w;
  gl_PointSize = clamp(aP.x*uPx/gl_Position.w, 1., 256.); vC = vec4(aCol, a); }`;
		SPRITE_FS = `precision mediump float; varying vec4 vC;
void main(){ float f = max(1.-length(gl_PointCoord-.5)*2., 0.); gl_FragColor = vec4(vC.rgb*f*f*vC.a, 0.); }`;
		FOV = .46;
		LIGHT = (() => {
			const l = Math.hypot(.4, .85, .35);
			return [
				-.4 / l,
				.85 / l,
				.35 / l
			];
		})();
		TEAM_COLORS = [
			[
				.89,
				.74,
				.42
			],
			[
				.71,
				.76,
				.85
			],
			[
				.31,
				.82,
				.88
			],
			[
				.88,
				.6,
				.35
			],
			[
				.77,
				.55,
				1
			],
			[
				1,
				.48,
				.54
			],
			[
				.44,
				.66,
				1
			],
			[
				.35,
				.84,
				.63
			]
		];
		fitArena = (w, h, area) => fitBox((d) => orbit(ARENA_YAW, ARENA_ELEV, d, w / h, FOV, ARENA_TARGET), ARENA_BOUNDS, w, h, area, 300, 12e3);
	})))();
}

function ArenaScene({ subteams, localCellId, champions, name, diving = false, onFail }) {
	const root = T(null);
	const canvas = T(null);
	const handle = T(null);
	const els = T(new Map());
	const mine = subteams.findIndex((g) => g.mine);
	const order = subteams.map((_, i) => i).sort((a, b) => Number(a === mine) - Number(b === mine));
	const state = () => ({
		teams: subteams.length,
		mine,
		colors: subteams.map((g) => g.index % 8),
		diving,
		pins: order.flatMap((i) => subteams[i].cells.flatMap((c, slot, all) => {
			const el = els.current.get(c.cellId);
			return el ? [{
				el,
				team: i,
				slot,
				of: all.length,
				me: c.cellId === localCellId
			}] : [];
		}))
	});
	F(() => {
		const host = root.current;
		const made = mountArena(canvas.current, host, state(), {
			intro: !diving && performance.now() - seenAt > REPLAY_MS,
			area: freeArea(host),
			onFail
		});
		if (!made) return onFail();
		handle.current = made;
		return () => {
			seenAt = performance.now();
			handle.current = null;
			made.dispose();
		};
	}, []);
	F(() => handle.current?.update(state()));
	return u("div", {
		ref: root,
		class: "rlc-cs-map rlc-rift rlc-arena",
		"data-diving": diving ? "true" : void 0,
		children: [
			u("canvas", {
				ref: canvas,
				class: "rlc-rift-canvas",
				"aria-hidden": "true"
			}),
			u("div", {
				class: "rlc-rift-pins",
				children: order.map((i) => {
					const team = subteams[i];
					return team.cells.map((c) => u(Pin, {
						cell: c,
						me: c.cellId === localCellId,
						champions,
						name,
						at: (el) => {
							if (!el) return void els.current.delete(c.cellId);
							el.dataset.team = String(team.index % 8);
							el.dataset.mine = team.mine ? "true" : "false";
							el.title = subteamLabel(team.index);
							els.current.set(c.cellId, el);
						}
					}, c.cellId));
				})
			}),
			u("p", {
				class: "rlc-cs-map-side",
				children: mine >= 0 ? `${t("csYourTeam")} · ${subteamLabel(subteams[mine].index)}` : ""
			})
		]
	});
}
var REPLAY_MS, seenAt;
function init_ArenaScene() {
	return (init_ArenaScene = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_RiftScene();
		init_arenaScene();
		init_Teams();
		init_jsxRuntime();
		REPLAY_MS = 9e4;
		seenAt = -Infinity;
	})))();
}

function useMapRules(mapId, gameMode) {
	const [suppress, setSuppress] = d(null);
	A(() => {
		setSuppress(null);
		if (!mapId) return;
		let live = true;
		loadMaps().then((list) => {
			const m = list.find((x) => x.id === mapId && x.gameMode === gameMode) ?? list.find((x) => x.id === mapId);
			if (live) setSuppress(m?.properties?.suppressRunesMasteriesPerks === true);
		});
		return () => void (live = false);
	}, [mapId, gameMode]);
	return {
		runes: !(suppress ?? gameMode === "CHERRY"),
		ward: !NO_WARD_MAPS.includes(mapId ?? 0)
	};
}
function useMapArt(mapId, gameMode) {
	const [art, setArt] = d(null);
	A(() => {
		setArt(null);
		if (!mapId) return;
		let live = true;
		loadMaps().then((list) => {
			const entries = list.filter((m) => m.id === mapId && m.assets?.["map-south"]);
			const m = entries.find((x) => x.gameMode === gameMode) ?? entries[0];
			if (live && m?.assets) setArt({
				south: `/${m.assets["map-south"]}`,
				north: `/${m.assets["map-north"] ?? m.assets["map-south"]}`
			});
		});
		return () => void (live = false);
	}, [mapId, gameMode]);
	return art;
}
function MapSide({ art, mapId, cells, subteams, localCellId, champions, name, diving = false, dim = false }) {
	const [failed, setFailed] = d(noWebgl);
	const arena = mapId === 30;
	const blue = arena || (cells[0]?.team ?? 1) === 1;
	const fail = () => {
		noWebgl = true;
		setFailed(true);
	};
	if (arena && subteams?.length && prefs.value.riftMap && !failed) return u(ArenaScene, {
		subteams,
		localCellId,
		champions,
		name,
		diving,
		onFail: fail
	});
	if (!art) return null;
	if ((mapId === 11 || mapId === 12) && prefs.value.riftMap && !failed) {
		const props = {
			side: blue ? "blue" : "red",
			cells,
			localCellId,
			champions,
			name,
			diving,
			onFail: fail
		};
		return mapId === 11 ? u(RiftScene, { ...props }) : u(AbyssScene, {
			...props,
			dim
		});
	}
	return u("div", {
		class: "rlc-cs-map",
		"data-side": blue ? "blue" : "red",
		"data-diving": diving ? "true" : void 0,
		"data-dim": dim && !diving ? "true" : void 0,
		children: [
			u("img", {
				class: "rlc-cs-map-art",
				src: blue ? art.south : art.north,
				alt: ""
			}),
			arena ? null : u("p", {
				class: "rlc-cs-map-side",
				children: sideName(blue ? "blue" : "red", clientLocale())
			}),
			u("div", {
				class: "rlc-cs-map-picks",
				children: cells.map((c) => {
					const shown = displayedChampion(c);
					const champ = shown ? champions.get(shown.championId) : void 0;
					return u("span", {
						class: "rlc-cs-map-pick",
						"data-locked": shown?.locked ? "true" : void 0,
						title: champ?.name,
						children: [champ?.icon ? u("img", {
							src: champ.icon,
							alt: champ.name
						}) : u("i", { "aria-hidden": "true" }), c.assignedPosition ? u(RoleIcon, { role: c.assignedPosition }) : null]
					}, c.cellId);
				})
			})
		]
	});
}
var loadMaps, NO_WARD_MAPS, noWebgl, retryWebgl, sceneOnly;
function init_MapSide() {
	return (init_MapSide = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_RoleIcon();
		init_data();
		init_logic();
		init_AbyssScene();
		init_ArenaScene();
		init_RiftScene();
		init_abyss();
		init_arena();
		init_rift();
		init_prefs();
		init_jsxRuntime();
		loadMaps = () => getJson("/lol-maps/v2/maps").then((l) => l ?? []);
		NO_WARD_MAPS = [12, 30];
		noWebgl = false;
		retryWebgl = () => void (noWebgl = false);
		sceneOnly = (mapId) => mapId === 30 && prefs.value.riftMap && !noWebgl;
	})))();
}

function permutations(items) {
	if (items.length <= 1) return [items.slice()];
	return items.flatMap((item, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]));
}
function fit(c, lane, lanes) {
	let score = c.spell1Id === SMITE || c.spell2Id === SMITE ? lane === "JUNGLE" ? 100 : -100 : 0;
	const rank = (lanes[String(c.championId)]?.recommendedPositions ?? []).map(roleOf).indexOf(lane);
	if (rank >= 0) score += 10 - 3 * rank;
	return score;
}
function assignLanes(cells, lanes) {
	if (cells.length !== LANE_ORDER.length) return null;
	const placed = new Map();
	for (const c of cells) {
		const role = roleOf(c.assignedPosition);
		if (LANE_ORDER.includes(role) && ![...placed.values()].includes(role)) placed.set(c.cellId, role);
	}
	const free = cells.filter((c) => !placed.has(c.cellId));
	const open = LANE_ORDER.filter((l) => ![...placed.values()].includes(l));
	let best = -Infinity;
	let pick = open.slice();
	for (const order of permutations(open)) {
		const score = order.reduce((sum, lane, i) => sum + fit(free[i], lane, lanes), 0);
		if (score > best) {
			best = score;
			pick = order;
		}
	}
	free.forEach((c, i) => placed.set(c.cellId, pick[i]));
	return placed;
}
function laneRows(blue, red, lanes, rift) {
	const b = rift ? assignLanes(blue, lanes) : null;
	const r = rift ? assignLanes(red, lanes) : null;
	if (b && r) return LANE_ORDER.map((lane) => ({
		lane,
		blue: blue.find((c) => b.get(c.cellId) === lane) ?? null,
		red: red.find((c) => r.get(c.cellId) === lane) ?? null
	}));
	return Array.from({ length: Math.max(blue.length, red.length) }, (_, i) => ({
		lane: null,
		blue: blue[i] ?? null,
		red: red[i] ?? null
	}));
}
function useNow() {
	const [now, setNow] = d(Date.now());
	A(() => {
		const id = setInterval(() => setNow(Date.now()), 1e3);
		return () => clearInterval(id);
	}, []);
	return now;
}
function Seat({ cell, side, champions, spells, friend }) {
	if (!cell) return u("div", {
		class: "rlc-spec-seat",
		"data-side": side,
		"data-empty": "true"
	});
	const champ = cell.championId > 0 ? champions.get(cell.championId) : void 0;
	const mine = !!friend && cell.puuid === friend;
	return u("div", {
		class: "rlc-spec-seat",
		"data-side": side,
		"data-friend": mine ? "true" : void 0,
		children: [
			u("span", {
				class: "rlc-spec-champ",
				children: champ?.icon ? u("img", {
					src: champ.icon,
					alt: ""
				}) : null
			}),
			u("span", {
				class: "rlc-spec-who",
				children: [u("b", { children: champ?.name ?? "—" }), mine ? u("small", {
					class: "rlc-spec-friend",
					children: [u(EyeIcon, {}), t("specFriend")]
				}) : null]
			}),
			u("span", {
				class: "rlc-spec-spells",
				"aria-hidden": "true",
				children: [cell.spell1Id, cell.spell2Id].map((id, i) => {
					const spell = id ? spells.get(id) : void 0;
					return spell?.icon ? u("img", {
						src: spell.icon,
						alt: ""
					}, i) : u("i", {}, i);
				})
			})
		]
	});
}
function SpectateWait({ lcu, session, champions, spells = new Map() }) {
	const now = useNow();
	const [start] = d(() => Date.now());
	const [status, setStatus] = d("idle");
	const timer = session.timer;
	const endAt = b(() => timer && !timer.isInfinite && timer.adjustedTimeLeftInPhase > 0 ? Date.now() + timer.adjustedTimeLeftInPhase : 0, [
		timer?.adjustedTimeLeftInPhase,
		timer?.internalNowInEpochMs,
		timer?.isInfinite
	]);
	const job = watchJob.value;
	const name = job?.name ?? "";
	const friend = job ? lcu.friends.value.data?.find((f) => f.id === job.id) : void 0;
	const over = !!friend && friend.lol?.gameStatus !== "inGame" && friend.lol?.gameStatus !== "spectating";
	const cells = [...session.myTeam, ...session.theirTeam];
	const red = cells.filter((c) => c.team === 2);
	const blue = cells.filter((c) => c.team !== 2);
	const rift = (lcu.gameflowSession.value.data?.map?.id ?? 11) === 11;
	const rows = laneRows(blue, red, lcu.lanes.value.data ?? {}, rift);
	const left = endAt ? Math.max(0, endAt - now) : 0;
	const total = timer?.totalTimeInPhase && timer.totalTimeInPhase > 0 ? timer.totalTimeInPhase : 0;
	const stale = endAt ? now > endAt + STALE_MS : now - start > SPECTATE.delayMs;
	const leave = async () => {
		setStatus("leaving");
		setStatus(await leaveSpectate(lcu) ? "idle" : "stuck");
	};
	return u("section", {
		class: "rlc-champselect rlc-spec",
		children: u("div", {
			class: "rlc-spec-card",
			role: "status",
			"aria-live": "polite",
			children: [
				u("header", {
					class: "rlc-spec-head",
					children: [
						u("span", {
							class: "rlc-spec-mark",
							"aria-hidden": "true"
						}),
						u("div", {
							class: "rlc-spec-title",
							children: [
								u("p", {
									class: "rlc-spec-kicker",
									children: [u(EyeIcon, {}), u("span", { children: name ? `${t("spectate")} · ${name}` : t("spectate") })]
								}),
								u("h2", { children: t("specWaitTitle") }),
								u("p", {
									class: "rlc-spec-text",
									children: t("specWaitText")
								})
							]
						}),
						u("div", {
							class: "rlc-spec-clock",
							children: [
								u("small", { children: endAt ? t("specOpensIn") : t("specWaiting") }),
								u("time", { children: formatClock((endAt ? left : now - start) / 1e3) }),
								endAt && total ? u("span", {
									class: "rlc-spec-progress",
									"aria-hidden": "true",
									children: u("i", { style: { width: `${Math.round(Math.min(1, Math.max(0, 1 - left / total)) * 100)}%` } })
								}) : null
							]
						})
					]
				}),
				rows.length ? u("div", {
					class: "rlc-spec-board",
					children: [u("p", {
						class: "rlc-spec-sides",
						children: [u("span", {
							"data-side": "blue",
							children: t("specBlue")
						}), u("span", {
							"data-side": "red",
							children: t("specRed")
						})]
					}), u("ol", {
						class: "rlc-spec-rows",
						children: rows.map((row, i) => u("li", {
							class: "rlc-spec-row",
							children: [
								u(Seat, {
									cell: row.blue,
									side: "blue",
									champions,
									spells,
									friend: job?.puuid ?? ""
								}),
								u("span", {
									class: "rlc-spec-lane",
									title: row.lane ? t(LANE_TEXT[row.lane]) : void 0,
									children: row.lane ? u(x, { children: [u(RoleIcon, { role: row.lane }), u("small", { children: t(LANE_TEXT[row.lane]) })] }) : u("small", { children: "VS" })
								}),
								u(Seat, {
									cell: row.red,
									side: "red",
									champions,
									spells,
									friend: job?.puuid ?? ""
								})
							]
						}, row.lane ?? i))
					})]
				}) : null,
				u("footer", {
					class: "rlc-spec-foot",
					children: [status === "stuck" ? u("p", {
						class: "rlc-spec-note",
						children: t("specStuck")
					}) : stale ? u("p", {
						class: "rlc-spec-note",
						children: t("specLong")
					}) : over ? u("p", {
						class: "rlc-spec-note",
						children: t("specFriendDone")
					}) : u("span", {}), u("button", {
						type: "button",
						class: "rlc-spec-leave",
						disabled: status === "leaving",
						onClick: () => void leave(),
						children: status === "leaving" ? t("specLeaving") : t("leave")
					})]
				})
			]
		})
	});
}
var STALE_MS, LANE_ORDER, LANE_TEXT, SMITE;
function init_SpectateWait() {
	return (init_SpectateWait = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_RoleIcon();
		init_format();
		init_spectate();
		init_SpectateNotice();
		init_jsxRuntime();
		STALE_MS = 6e4;
		LANE_ORDER = [
			"TOP",
			"JUNGLE",
			"MIDDLE",
			"BOTTOM",
			"UTILITY"
		];
		LANE_TEXT = {
			TOP: "specLaneTop",
			JUNGLE: "specLaneJungle",
			MIDDLE: "specLaneMid",
			BOTTOM: "specLaneBot",
			UTILITY: "specLaneSup"
		};
		SMITE = 11;
	})))();
}

function ChampSelect({ lcu }) {
	const session = useLastSession(lcu.champSelect.value);
	const champions = useLoaded(lcu.game.champions, EMPTY);
	const spells = useLoaded(lcu.game.spells, EMPTY);
	const [drawerOpen, setDrawerOpen] = d(false);
	const [preview, setPreview] = d(null);
	const [noBanFor, setNoBanFor] = d(null);
	const seconds = useSelectClock(session);
	const local = session?.myTeam.find((c) => c.cellId === session.localPlayerCellId) ?? null;
	const shown = local ? displayedChampion(local) : null;
	const turn = session ? myTurn(session) : null;
	const aim = turn ?? (session ? pickIntent(session) : null);
	const locked = shown?.locked === true;
	const cards = session?.allowSubsetChampionPicks === true;
	const gridless = !!session && (cards || session.benchEnabled || session.allowRerolling);
	const cardTurn = cards && turn?.kind === "pick";
	const subset = lcu.subset.value.data ?? [];
	A(() => {
		if (cards) lcu.subset.refresh();
	}, [cards, session?.id]);
	const [intro, setIntro] = d(true);
	A(() => retryWebgl, []);
	A(() => {
		const timer = setTimeout(() => setIntro(false), MAP_INTRO_MS);
		return () => clearTimeout(timer);
	}, []);
	const holdGrid = intro && !!lcu.gameflowSession.value.data?.map?.id && seconds > 12;
	A(() => {
		if (turn && !holdGrid) setDrawerOpen(true);
		else if (!turn) setDrawerOpen(false);
	}, [
		turn?.action.id,
		locked,
		holdGrid
	]);
	const gridOpen = drawerOpen && !gridless;
	const gridControls = useGridControls(gridOpen);
	const mastery = useMasteryPoints(lcu.chatMe.value.data?.puuid);
	const dealt = cardTurn && !holdGrid;
	const previewing = (gridOpen || dealt) && preview ? preview : 0;
	useRose(prefs.value.rose);
	const rose = prefs.value.rose && roseStatus.value === "connected";
	const [rosePick, setRosePick] = d(null);
	A(() => setRosePick(null), [shown?.championId]);
	const pick = rose ? rosePick : null;
	const arenaMode = lcu.gameflowSession.value.data?.gameData?.queue?.gameMode === "CHERRY";
	const brave = arenaMode && !!local && (local.championId === -3 || turn?.kind === "pick" && turn.action.championId === -3);
	const braveLocked = arenaMode && local?.championId === -3;
	const mineSkin = brave && !previewing ? void 0 : previewing ? previewing * 1e3 : shown ? shown.locked && (pick ?? local.selectedSkinId) > 0 ? pick ?? local.selectedSkinId : shown.championId * 1e3 : void 0;
	const banning = !!session && banPhase(session);
	const revealed = useBanReveal(session);
	const reveal = prefs.value.motion === "full" ? revealed : null;
	const lockEvent = useLockEvent(session);
	const braveEvent = useBraveryEvent(arenaMode ? session : null, -3);
	const braveShow = braveEvent && !gridOpen && !reveal && session?.timer?.phase === "BAN_PICK" ? braveEvent : null;
	const crowdIds = arenaMode ? lcu.crowdFavorites.value.data ?? [] : [];
	const favIntro = usePulse(crowdIds.length > 0 && !banning && !reveal && session?.timer?.phase === "BAN_PICK", 3e3) && !turn && prefs.value.motion === "full";
	const myChamp = !session ? -1 : gridless ? Math.max(0, local?.championId ?? 0) : 0;
	const swapFx = useChangePulse(myChamp, DIVE_MS + LOCK_FX_MS);
	const lockFx = usePulse(locked && !gridless, 1500 + 1e3) || swapFx;
	const justLocked = lockEvent && !turn && !previewing && !lockFx ? lockEvent : null;
	const acting = session ? watching(session) : null;
	const watch = !previewing && !turn && !locked && !justLocked && !banning && !reveal ? acting : null;
	const myBan = session && banning && !turn && !previewing ? flatActions(session).filter((a) => a.type === "ban" && a.actorCellId === session.localPlayerCellId && a.completed && a.championId > 0).pop()?.championId ?? 0 : 0;
	const banPick = turn?.kind === "ban" && !previewing ? Math.max(0, turn.action.championId) : 0;
	const stage = turn?.kind === "ban" ? {
		id: previewing || banPick,
		skin: (previewing || banPick) * 1e3 || void 0,
		mode: "ban"
	} : previewing ? {
		id: previewing,
		skin: mineSkin,
		mode: "dim"
	} : myBan ? {
		id: myBan,
		skin: myBan * 1e3,
		mode: "banned"
	} : braveShow ? {
		id: 0,
		mode: "full"
	} : justLocked ? {
		id: justLocked.cell.championId,
		skin: justLocked.cell.championId * 1e3,
		mode: justLocked.foe ? "foefull" : "full"
	} : watch && arenaMode && !watch.championId ? { id: 0 } : watch ? {
		id: watch.championId,
		skin: watch.championId * 1e3 || void 0,
		mode: watch.foe ? "foe" : "dim"
	} : {
		id: shown?.championId ?? 0,
		skin: mineSkin,
		mode: mineSkin || brave ? locked || braveLocked ? "full" : "dim" : void 0
	};
	const stageSkin = stage.skin;
	const splashUrl = useLoaded(() => lcu.game.splash(stageSkin), null, [stageSkin]);
	const splash = useDecoded(splashUrl);
	const flow = lcu.gameflowSession.value.data;
	const mapArt = useMapArt(flow?.map?.id, flow?.gameData?.queue?.gameMode);
	const arenaMap = flow?.map?.id === 30;
	const hasMap = !!mapArt || sceneOnly(flow?.map?.id);
	const swapDive = useChangePulse(myChamp, DIVE_MS);
	const diving = (usePulse((locked || braveLocked) && !gridless, 1500) || swapDive) && hasMap;
	const abyss = flow?.map?.id === 12;
	const arenaScene = arenaMap && arenaMode;
	const sceneIntro = (abyss || arenaScene) && holdGrid && !diving;
	const [view, setView] = d("champion");
	const mapView = view === "map" && hasMap;
	const mapShown = mapView || hasMap && (diving || (abyss ? sceneIntro || dealt || !stageSkin && !stage.mode : arenaScene ? sceneIntro || !stageSkin && !gridOpen && !brave && !braveShow : !stageSkin && !stage.mode && !gridOpen && !cardTurn));
	const hover = useAction((id, championId) => request("PATCH", `/lol-champ-select/v1/session/actions/${id}`, { championId }));
	const commit = useAction((id, championId) => request("PATCH", `/lol-champ-select/v1/session/actions/${id}`, {
		championId,
		completed: true
	}));
	const [favOverrides, setFavOverrides] = d(new Map());
	const favorite = useAction(async (id, lane) => {
		await request("POST", `/lol-champ-select/v1/toggle-favorite/${id}/${lane.toLowerCase()}`);
		const fresh = await request("GET", `/lol-champ-select/v1/grid-champions/${id}`);
		setFavOverrides((prev) => new Map(prev).set(id, fresh?.positionsFavorited ?? []));
	});
	const quit = useAction(() => request("POST", "/lol-lobby-team-builder/champ-select/v1/session/quit"));
	const leave = useAction(dodge);
	const [dodging, setDodging] = d(false);
	const [runesTab, setRunesTab] = d(null);
	const runesOpen = runesTab !== null;
	const setRunesOpen = (open) => setRunesTab(open || null);
	const gameStarting = session?.timer?.phase === "GAME_STARTING";
	const chatRoom = session?.chatDetails?.multiUserChatId;
	const notify = (text) => roomNotice(lcu, chatRoom, text);
	A(() => watchMuted(lcu), [lcu]);
	A(() => {
		if (!gameStarting || !chatRoom || startNoticeRoom === chatRoom) return;
		const id = setTimeout(() => {
			if (roomNotice(lcu, chatRoom, t("csStartingSoon"))) startNoticeRoom = chatRoom;
		}, START_NOTICE_MS);
		return () => clearTimeout(id);
	}, [gameStarting, chatRoom]);
	A(() => {
		if (gameStarting) setRunesOpen(false);
	}, [gameStarting]);
	useEscape(() => !runesOpen && setDrawerOpen(false));
	const sectionRef = T(null);
	const headRef = T(null);
	useHeadHeight(sectionRef, headRef, runesOpen);
	const lanes = lcu.lanes.value.data ?? {};
	const position = local ? local.assignedPosition || (lanes[String(shown?.championId ?? 0)]?.recommendedPositions?.[0] ?? "") : "";
	const gameMode = lcu.gameflowSession.value.data?.gameData?.queue?.gameMode ?? null;
	const rules = useMapRules(flow?.map?.id, gameMode);
	const reco = session && local && rules.runes ? {
		championId: shown?.championId ?? 0,
		position,
		enemies: session.theirTeam.map((c) => c.championId > 0 ? c.championId : 0),
		laneEnemy: laneOpponent(session.theirTeam, position, lanes),
		champions,
		spells,
		me: local,
		mapId: flow?.map?.id
	} : null;
	useApplyOnLock(lcu, reco, locked, session?.id ?? "");
	if (!session) return u("section", { class: "rlc-champselect" });
	if (spectatorSession(lcu, session)) return u(SpectateWait, {
		lcu,
		session,
		champions,
		spells
	});
	const voiceSeats = voiceLabels(session.myTeam, champions);
	const voiceNames = (id) => voiceSeats.get(id);
	const phase = selectPhase(session);
	const arenaSize = arenaTeamSize(flow?.gameData?.queue?.id);
	const subteams = arenaMode ? arenaSubteams(session, arenaSize) : [];
	const myCells = arenaMode ? subteams.find((g) => g.mine)?.cells ?? session.myTeam : session.myTeam;
	const allowed = (turn?.kind === "ban" ? lcu.bannable.value.data : lcu.pickable.value.data) ?? [];
	const arenaBanMap = arenaMode ? arenaBanCells(session, arenaSize, !!reveal) : null;
	const intents = arenaBanMap ? new Map([...arenaBanMap].filter(([, b]) => b.id > 0 && b.state !== "hidden").map(([id, b]) => [id, {
		championId: b.id,
		done: b.state === "done"
	}])) : banIntents(session);
	const myTeamIndex = Math.floor(session.localPlayerCellId / arenaSize);
	const teamOf = (c) => subteamLabel(Math.floor(c.cellId / arenaSize));
	const arenaWho = (c) => c.cellId === session.localPlayerCellId ? t("socYou") : c.nameVisibilityType !== "HIDDEN" && c.gameName || teamOf(c);
	const revealGroups = reveal && arenaMode ? subteams.map((g) => ({
		team: g.index,
		title: g.mine ? t("csYourTeam") : subteamLabel(g.index),
		list: reveal.filter((r) => g.cells.some((c) => c.cellId === r.cellId))
	})).filter((g) => g.list.length) : void 0;
	const strip = arenaMode ? {
		mine: [],
		theirs: []
	} : banSlots(session);
	const active = actingCells(session);
	const blocked = unavailable(session);
	const braveryOn = arenaMode && turn?.kind === "pick";
	const noBan = turn?.kind === "ban" && noBanFor === turn.action.id;
	const aimChamp = !aim ? 0 : aim.kind !== "intent" || aim.action.championId > 0 ? aim.action.championId : Math.max(0, local?.championPickIntent ?? 0);
	const highlighted = noBan ? -1 : aim && (allowed.includes(aimChamp) && !blocked.has(aimChamp) || braveryOn && aimChamp === -3) ? aimChamp : 0;
	const wants = allyWants(session);
	const owned = new Set((lcu.gridChampions.value.data ?? []).filter((c) => c.owned || c.rented || c.freeToPlayForQueue).map((c) => c.id));
	const gridIds = [...new Set([...turn ? allowed : lcu.pickable.value.data ?? [], ...[...blocked.keys()].filter((id) => turn?.kind === "ban" || !owned.size || owned.has(id))])];
	const banWarn = turn?.kind === "ban" && highlighted > 0 && wants.has(highlighted);
	const phaseKey = PHASE_TEXT[phase];
	const total = Math.max(1, Math.round((session.timer?.totalTimeInPhase ?? 0) / 1e3));
	const left = session.timer?.isInfinite ? 1 : Math.min(1, seconds / total);
	const allyName = (c) => c.gameName || t("csAlly");
	const roleOf = (c) => {
		const key = positionKey((c.assignedPosition ?? "").toUpperCase());
		return key ? ` · ${t(key)}` : "";
	};
	const rounds = arenaMode ? arenaPickOrder(session, arenaSize) : [];
	const nowTeams = (rounds.find((r) => r.state === "now")?.teams ?? []).map(subteamLabel).join(" · ");
	const phaseLabel = phase === "waiting" && acting && nowTeams ? nowTeams : phase === "waiting" && acting ? acting.foe ? t("csFoePicking") : `${allyName(acting.cell)} ${t("csIsPicking")}` : phaseKey ? t(phaseKey) : null;
	const rawPhase = session.timer?.phase;
	const starting = rawPhase === "GAME_STARTING";
	const title = reveal ? t("csTitleReveal") : rawPhase === "PLANNING" ? t("csTitlePlanning") : rawPhase === "FINALIZATION" ? seconds > 0 && seconds <= 3 && !session.timer?.isInfinite ? String(seconds) : t("csTitleFinal") : rawPhase === "BAN_PICK" ? t(banning ? "csTitleBan" : "csTitlePick") : starting ? t("csTitleStarting") : null;
	const assigned = (local?.assignedPosition ?? "").toUpperCase();
	const favorites = new Map((lcu.gridChampions.value.data ?? []).map((c) => [c.id, c.positionsFavorited ?? []]));
	for (const [id, lanes] of favOverrides) favorites.set(id, lanes);
	const quitButton = session.showQuitButton ? u("button", {
		type: "button",
		class: "rlc-button",
		"data-variant": "danger",
		disabled: quit.pending,
		onClick: () => quit.run(),
		children: t("quitSelect")
	}) : null;
	const dodgeButton = prefs.value.dodge && dodgeAvailable() && session.timer?.phase !== "GAME_STARTING" ? u("button", {
		type: "button",
		class: "rlc-button",
		"data-variant": "danger",
		disabled: leave.pending,
		onClick: () => setDodging(true),
		children: t("csDodge")
	}) : null;
	const mainAction = turn && turn.kind !== "intent" && !cardTurn ? u("button", {
		type: "button",
		class: "rlc-button rlc-cs-lock",
		"data-variant": "primary",
		"data-kind": turn.kind,
		disabled: !highlighted || commit.pending || hover.pending,
		onClick: () => commit.run(turn.action.id, highlighted),
		children: turn.kind === "ban" ? t(noBan ? "csBanNone" : "banAction") : t("csLock")
	}) : null;
	const stageId = stage.id;
	const stageSub = stage.mode === "ban" ? t(stageId ? "banAction" : "csTitleBan") : stage.mode === "banned" ? t("csBannedByYou") : braveShow ? `${arenaWho(braveShow)} ${t("csWentBravery")}${braveShow.cellId === session.localPlayerCellId ? "" : ` · ${teamOf(braveShow)}`}` : justLocked && arenaMode ? `${arenaWho(justLocked.cell)} ${t("csLockedIn")} · ${teamOf(justLocked.cell)}${crowdIds.includes(justLocked.cell.championId) ? ` · ${t("csCrowdFavorite")}` : ""}` : justLocked ? `${justLocked.foe ? foeName(justLocked.cell, justLocked.index) : allyName(justLocked.cell)} ${t("csLockedIn")}${roleOf(justLocked.cell)}` : watch ? arenaMode ? "" : watch.foe ? t("csEnemyTeam") : `${allyName(watch.cell)} ${t("csIsPicking")}${roleOf(watch.cell)}` : previewing ? "" : locked || braveLocked ? t("csLockedYou") : turn?.kind === "pick" ? t("phasePick") : shown ? t("csIntent") : "";
	const stageName = stage.mode === "ban" && !stageId ? t("csBanAsk") : (brave || braveShow) && !previewing ? t("csBravery") : watch && arenaMode && !stageId ? "" : watch?.foe ? "? ? ?" : stageId && champions.get(stageId)?.name || "";
	const crowd = arenaMode ? new Set(crowdIds) : void 0;
	const skins = lcu.skins.value.data ?? [];
	const chosen = locked && local ? skinOf(skins, pick ?? local.selectedSkinId) : void 0;
	const skin = previewing || justLocked ? void 0 : chosen;
	const solo = gridless && !arenaMode && session.theirTeam.length === 0;
	const flightSnap = gridless ? {
		me: session.localPlayerCellId,
		cells: session.myTeam.map((c) => [c.cellId, c.championId]),
		bench: (session.benchChampions ?? []).map((b) => b.championId),
		cards: dealt ? subset : []
	} : null;
	return u("section", {
		ref: sectionRef,
		class: "rlc-champselect",
		"data-phase": phase,
		"data-grid": gridOpen || dealt ? "open" : void 0,
		"data-gridless": gridless ? "true" : void 0,
		"data-ban": banning || reveal ? "true" : void 0,
		"data-reveal": reveal ? "true" : void 0,
		"data-turn": turn && turn.kind !== "intent" ? "true" : void 0,
		"data-stage": stage.mode,
		"data-lockfx": lockFx ? hasMap ? "dive" : "now" : void 0,
		"data-arena": arenaMode ? "true" : void 0,
		"data-favintro": favIntro ? "true" : void 0,
		"data-exit": starting ? "true" : void 0,
		"data-scene": sceneIntro && mapShown ? "intro" : void 0,
		"data-solo": solo ? "true" : void 0,
		"data-view": mapView ? "map" : void 0,
		"data-runes": runesOpen ? prefs.value.runeView : void 0,
		children: [
			u(Safe, { children: u(Flights, {
				snap: flightSnap,
				sessionId: session.id,
				champions
			}) }),
			mapView ? null : stageSkin ? u(Crossfade, {
				src: splash,
				class: "rlc-cs-splash",
				position: "center 15%"
			}) : (brave || braveShow) && stage.mode !== "ban" ? u(Crossfade, {
				src: BRAVERY_BG,
				class: "rlc-cs-splash",
				position: "center 15%"
			}) : null,
			u("i", {
				class: "rlc-cs-shade",
				"aria-hidden": "true"
			}),
			u("i", {
				class: "rlc-cs-foeglow",
				"aria-hidden": "true"
			}),
			u("i", {
				class: "rlc-cs-slash",
				"aria-hidden": "true"
			}),
			u(Safe, {
				reset: mapView,
				children: mapShown ? u(MapSide, {
					art: mapArt,
					mapId: flow?.map?.id,
					cells: myCells,
					subteams: arenaScene ? subteams : void 0,
					localCellId: session.localPlayerCellId,
					champions,
					name: lcu.name,
					diving,
					dim: abyss && dealt
				}) : null
			}),
			u("i", {
				class: "rlc-cs-heat",
				"aria-hidden": "true"
			}),
			u(Safe, { children: turn?.kind === "pick" ? u(PickWave, { seconds }) : null }),
			rose && chosen ? u("span", {
				class: "skin-name-text rlc-rose-mirror",
				"aria-hidden": "true",
				children: chosen.name
			}) : null,
			u(Safe, {
				reset: phase,
				children: u(Team, {
					cells: myCells,
					side: "mine",
					title: arenaMode ? `${t("csYourTeam")} · ${subteamLabel(myTeamIndex)}` : void 0,
					crowd,
					footer: arenaMode ? u(ArenaOrder, {
						rounds,
						mine: myTeamIndex
					}) : null,
					active,
					left,
					intents,
					localCellId: session.localPlayerCellId,
					champions,
					spells,
					name: lcu.name,
					splash: lcu.game.splash,
					rankQueue: rankedQueueOf(lcu.gameflowSession.value.data?.gameData?.queue?.id) ?? "RANKED_SOLO_5x5",
					menuFor: (c) => c.cellId === session.localPlayerCellId ? null : u(CellActions, {
						session,
						cell: c,
						champions,
						queueId: lcu.gameflowSession.value.data?.gameData?.queue?.id,
						notify
					}, c.cellId),
					icons: gridless
				})
			}),
			u("div", {
				class: "rlc-cs-center",
				children: [
					hasMap ? u("div", {
						class: "rlc-cs-view",
						role: "group",
						"aria-label": t("csViewLabel"),
						children: [u("button", {
							type: "button",
							"aria-pressed": !mapView,
							onClick: () => setView("champion"),
							children: t("csViewChampion")
						}), u("button", {
							type: "button",
							"aria-pressed": mapView,
							onClick: () => setView("map"),
							children: t("csViewMap")
						})]
					}) : null,
					u("header", {
						class: "rlc-cs-head",
						ref: headRef,
						children: [
							u("p", {
								class: "rlc-cs-clock",
								children: [phaseLabel ? u("span", {
									class: "rlc-cs-phase",
									children: phaseLabel
								}) : null, u("span", { children: [u("span", {
									class: "rlc-cs-timer",
									children: seconds
								}), " s"] })]
							}),
							title ? u("strong", {
								class: "rlc-cs-title",
								children: title
							}, title) : null,
							u("span", {
								class: "rlc-cs-timebar",
								"aria-hidden": "true",
								children: u("i", { style: { transform: `scaleX(${left})` } })
							}),
							u(BanStrip, {
								slots: strip,
								champions,
								flying: reveal
							}),
							arenaMode && phase !== "finalization" && !starting ? u(CrowdFavs, {
								ids: crowdIds,
								champions,
								taken: blocked
							}) : null,
							gridless ? u(Bench, {
								session,
								champions,
								subset,
								pickable: lcu.pickable.value.data ?? null,
								readOnly: cardTurn
							}) : null
						]
					}),
					u("div", {
						class: "rlc-cs-nameplate",
						children: [
							u("small", {
								class: "rlc-cs-stage-sub",
								"data-empty": stageSub && (stageName || !mapShown) ? void 0 : "true",
								children: stageSub || " "
							}),
							u("h1", {
								class: "rlc-cs-champ-name",
								"data-empty": stageName ? void 0 : "true",
								"aria-hidden": stageName ? void 0 : "true",
								children: stageName || " "
							}, justLocked ? `lock-${justLocked.cell.cellId}` : "name"),
							u("i", {
								class: "rlc-cs-stage-line",
								"aria-hidden": "true"
							}),
							watch?.foe && !arenaMode ? u("p", {
								class: "rlc-cs-skin-name",
								children: t("csFoeHidden")
							}) : chosen && !chosen.isBase ? u("p", {
								class: "rlc-cs-skin-name",
								"data-empty": skin ? void 0 : "true",
								"aria-hidden": skin ? void 0 : "true",
								children: chosen.name
							}) : null
						]
					}),
					dealt ? u(SubsetCards, {
						ids: subset,
						champions,
						splash: lcu.game.splash,
						disabled: commit.pending,
						onHover: setPreview,
						onPick: (id) => commit.run(turn.action.id, id)
					}) : null,
					cardTurn ? null : gridOpen ? u(Drawer, {
						onClose: () => setDrawerOpen(false),
						tools: u(GridControls, { ...gridControls }),
						children: u(ChampionGrid, {
							query: gridControls.query,
							order: gridControls.order,
							mastery,
							ids: gridIds,
							blocked,
							wanted: turn?.kind === "ban" ? wants : void 0,
							crowd,
							bravery: braveryOn ? {
								selected: highlighted === -3,
								onPick: () => hover.run(turn.action.id, -3)
							} : void 0,
							none: turn?.kind === "ban" ? {
								selected: noBan,
								onPick: () => setNoBanFor(turn.action.id)
							} : void 0,
							champions,
							selected: highlighted,
							lanes,
							favorites,
							initialLane: LANES$1.includes(assigned) ? assigned : null,
							onFavorite: (id, lane) => favorite.run(id, lane),
							onHover: setPreview,
							onPick: (id) => {
								setNoBanFor(null);
								if (aim) hover.run(aim.action.id, id);
							}
						})
					}) : u(x, { children: [gridless ? null : u("button", {
						type: "button",
						class: "rlc-button rlc-cs-reopen",
						"data-variant": "pill",
						onClick: () => setDrawerOpen(true),
						children: t("csDrawerOpen")
					}), u(Safe, { children: local ? u(SkinCarousel, {
						skins,
						me: local,
						rose,
						pick,
						onPick: setRosePick
					}) : null })] }),
					u(Safe, { children: [
						reveal ? u(BanReveal, {
							bans: reveal,
							champions,
							groups: revealGroups
						}, reveal.map((r) => r.championId).join("-")) : null,
						favIntro ? u(CrowdIntro, {
							ids: crowdIds,
							champions
						}) : null,
						braveShow && prefs.value.motion === "full" ? u(BraveReel, {
							champions,
							seed: braveShow.cellId
						}, braveShow.cellId) : null
					] })
				]
			}),
			u(Safe, {
				reset: phase,
				children: arenaMode ? u(ArenaTeams, {
					subteams: subteams.filter((g) => !g.mine),
					champions,
					bans: arenaBanMap ?? new Map(),
					active,
					left,
					crowd,
					rolling: braveShow?.cellId
				}) : solo ? null : u(Team, {
					cells: session.theirTeam,
					side: "theirs",
					active,
					left,
					localCellId: -1,
					champions,
					spells,
					name: lcu.name,
					splash: lcu.game.splash
				})
			}),
			u(Safe, { children: u(SwapCards, {
				session,
				champions
			}) }),
			u("footer", {
				class: "rlc-cs-bar",
				children: [
					u(Safe, {
						reset: phase,
						children: local ? u(Loadout, {
							me: local,
							spells,
							gameMode: lcu.gameflowSession.value.data?.gameData?.queue?.gameMode ?? null,
							pageName: lcu.currentPerkPage.value.data?.name ?? null,
							keystone: lcu.currentPerkPage.value.data?.selectedPerkIds?.[0],
							onRunes: setRunesTab,
							summonerId: lcu.chatMe.value.data?.summonerId,
							runes: rules.runes,
							ward: rules.ward
						}) : null
					}),
					local && locked && skins.some((s) => s.unlocked) ? u("button", {
						type: "button",
						class: "rlc-button rlc-cs-skin-chip",
						"data-variant": "pill",
						"aria-pressed": !gridOpen,
						onClick: () => setDrawerOpen(false),
						children: [t("tabSkins"), skin ? u("small", { children: skin.name }) : null]
					}) : null,
					u(Safe, { children: u(Voice, {
						lcu,
						names: voiceNames,
						selfIds: local ? voiceIds(local) : void 0
					}) }),
					u("div", {
						class: "rlc-cs-action",
						children: [
							banWarn ? u("p", {
								class: "rlc-cs-warn",
								role: "alert",
								children: t("csBanAllyWarn")
							}) : null,
							quitButton,
							dodgeButton,
							mainAction,
							locked && !mainAction && !gridless ? u("span", {
								class: "rlc-cs-locked",
								children: [t("csLockedYou"), " ✓"]
							}) : null
						]
					})
				]
			}),
			dodging ? u(Confirm, {
				message: t("csDodgeConfirm"),
				confirmLabel: t("csDodge"),
				onConfirm: () => {
					setDodging(false);
					leave.run();
				},
				onCancel: () => setDodging(false)
			}) : null,
			u("i", {
				class: "rlc-cs-flash",
				"aria-hidden": "true"
			}),
			u(Safe, { children: runesOpen ? u(RuneEditor, {
				lcu,
				mode: "overlay",
				initialTab: runesTab ?? "editor",
				reco,
				onClose: () => setRunesOpen(false)
			}, runesTab ?? "") : null })
		]
	});
}
function useHeadHeight(section, head, on) {
	F(() => {
		const box = section.current;
		const el = head.current;
		if (!on || !box || !el) return;
		const set = () => box.style.setProperty("--cs-head-h", `${Math.ceil(el.offsetTop + el.offsetHeight)}px`);
		set();
		if (typeof ResizeObserver === "undefined") return;
		const watch = new ResizeObserver(set);
		watch.observe(el);
		return () => watch.disconnect();
	}, [on]);
}
function useLastSession(state) {
	const last = T(null);
	if (state.data) last.current = state.data;
	else if (state.status !== "unavailable") last.current = null;
	return state.data ?? last.current;
}
function useLoaded(load, fallback, deps = [load]) {
	const [value, setValue] = d(fallback);
	A(() => {
		let live = true;
		load().then((v) => live && setValue(v)).catch(() => {});
		return () => void (live = false);
	}, deps);
	return value;
}
function useSelectClock(session) {
	const timer = session?.timer;
	const left = timer?.adjustedTimeLeftInPhase ?? 0;
	const at = b(() => (timer?.internalNowInEpochMs ?? 0) > 0 ? timer.internalNowInEpochMs : Date.now(), [
		left,
		timer?.phase,
		timer?.internalNowInEpochMs
	]);
	const [, tick] = d(0);
	A(() => {
		if (!timer || timer.isInfinite) return;
		const id = setInterval(() => tick((n) => n + 1), 1e3);
		return () => clearInterval(id);
	}, [timer?.isInfinite, !!timer]);
	return remainingSeconds(left, at, Date.now());
}
var PHASE_TEXT, EMPTY, MAP_INTRO_MS, INTRO_MIN_SECONDS, DIVE_MS, LOCK_FX_MS, START_NOTICE_MS, startNoticeRoom;
function init_ChampSelect() {
	return (init_ChampSelect = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_PickWave();
		init_Crossfade();
		init_useAction();
		init_useDecoded();
		init_Drawer();
		init_Loadout();
		init_RuneEditor();
		init_Swaps();
		init_muted();
		init_Chat();
		init_logic();
		init_Teams();
		init_Arena();
		init_Bans();
		init_fx();
		init_aramFx();
		init_abyss();
		init_arena();
		init_format();
		init_Voice();
		init_MapSide();
		init_Rank();
		init_useEscape();
		init_prefs();
		init_rose();
		init_dodge();
		init_Confirm();
		init_Boundary();
		init_spectate();
		init_SpectateWait();
		init_jsxRuntime();
		PHASE_TEXT = {
			ban: "phaseBan",
			pick: "phasePick",
			waiting: "phaseWaiting",
			finalization: "phaseFinal",
			planning: "phasePlanning",
			none: null
		};
		EMPTY = new Map();
		MAP_INTRO_MS = 3800;
		INTRO_MIN_SECONDS = 12;
		DIVE_MS = 1500;
		LOCK_FX_MS = 1e3;
		START_NOTICE_MS = 4e3;
		startNoticeRoom = "";
	})))();
}

init_ChampSelect();
export { ChampSelect };