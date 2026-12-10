import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { S as init_preact, c as y, f as T, h as init_hooks, l as A, m as d, n as u, o as init_signals_core_module, r as init_signals_module, t as init_jsxRuntime, w as x, x as W } from "./vendor.js";
import { c as withLosses, s as init_opgg } from "./lcu.js";
import { g as tierLabel, i as getJson, o as init_data } from "./screens-profile.js";
import { Kt as asset$1, h as init_CaseOpening, m as CaseOpening, qt as init_assets } from "./endfield.js";
import { i as spotlightOf, r as init_skinSpotlights } from "./data.js";
import { vt as init_prefs, yt as prefs } from "./shell.js";

function Loader({ label, small }) {
	return u("div", {
		class: "rlc-loader",
		"data-size": small ? "sm" : void 0,
		role: "status",
		"aria-live": "polite",
		children: [u("span", {
			class: "rlc-loader-ring",
			"aria-hidden": "true",
			children: [
				u("i", {}),
				u("i", {}),
				u("i", {})
			]
		}), label ? u("span", {
			class: "rlc-loader-label",
			children: label
		}) : null]
	});
}
function init_Loader() {
	return (init_Loader = __esmMin((() => {
		init_jsxRuntime();
	})))();
}

function useAction(fn) {
	const [pending, setPending] = d(false);
	const busy = T(false);
	const run = (...args) => {
		if (busy.current) return;
		busy.current = true;
		setPending(true);
		fn(...args).catch(() => {}).finally(() => {
			busy.current = false;
			setPending(false);
		});
	};
	return {
		run,
		pending
	};
}
function init_useAction() {
	return (init_useAction = __esmMin((() => {
		init_hooks();
	})))();
}

function Rank({ puuid, queue }) {
	const [e, setE] = d(null);
	A(() => {
		setE(null);
		if (!puuid || !queue) return;
		let live = true;
		statsOf(puuid).then((m) => live && setE(m?.[queue] ?? null));
		return () => {
			live = false;
		};
	}, [puuid, queue]);
	const label = tierLabel(e?.tier, e?.division);
	if (!e || !label) return null;
	return u("span", {
		class: "rlc-rank",
		title: label,
		children: [u("img", {
			src: crestUrl(e.tier),
			alt: ""
		}), u("span", { children: `• ${label} ${e.leaguePoints ?? 0} ${t("lp")}` })]
	});
}
var RANKED_QUEUES, crestUrl, rankedQueueOf, RANK_FRESH_MS, cache$1, statsOf;
function init_Rank() {
	return (init_Rank = __esmMin((() => {
		init_hooks();
		init_assets();
		init_i18n();
		init_data();
		init_opgg();
		init_jsxRuntime();
		RANKED_QUEUES = {
			420: "RANKED_SOLO_5x5",
			440: "RANKED_FLEX_SR",
			4310: "JADE_RANKED_SOLO_5x5"
		};
		crestUrl = (tier) => asset$1(`img/oldranks/assets/full%20crests/${tier.toLowerCase()}.webp`);
		rankedQueueOf = (queueId) => queueId ? RANKED_QUEUES[queueId] ?? null : null;
		RANK_FRESH_MS = 6e4;
		cache$1 = new Map();
		statsOf = (puuid) => {
			const hit = cache$1.get(puuid);
			if (hit && Date.now() - hit.at < 6e4) return hit.promise;
			const promise = getJson(`/lol-ranked/v1/ranked-stats/${puuid}`).then((r) => withLosses(puuid, r?.queueMap));
			cache$1.set(puuid, {
				at: Date.now(),
				promise
			});
			return promise;
		};
	})))();
}

function useEscape(fn) {
	const latest = T(fn);
	latest.current = fn;
	A(() => {
		const onKey = (e) => {
			if (e.key === "Escape") latest.current();
		};
		const doc = document;
		doc.addEventListener("keydown", onKey);
		return () => doc.removeEventListener("keydown", onKey);
	}, []);
}
function init_useEscape() {
	return (init_useEscape = __esmMin((() => {
		init_hooks();
	})))();
}

function championJson(id) {
	let p = cache.get(id);
	if (!p) {
		p = getJson(`/lol-game-data/assets/v1/champions/${id}.json`).then((c) => {
			if (!c) cache.delete(id);
			return c;
		});
		cache.set(id, p);
	}
	return p;
}
function findSkin(c, id) {
	const skins = c.skins ?? [];
	if (id) {
		const hit = skins.find((s) => s.id === id || s.chromas?.some((x) => x.id === id) || s.questSkinInfo?.tiers?.some((x) => x.id === id));
		if (hit) return hit;
	}
	return skins.find((s) => s.isBase) ?? skins[0];
}
function previewViews(skin, champion) {
	const out = ["splash"];
	if (skin.loadScreenPath) out.push("load");
	if (skin.chromas?.length) out.push("chromas");
	if (skin.skinFeaturePreviewData?.some((f) => f.videoPath)) out.push("features");
	if (!skin.isBase && spotlightOf(skin.id)) out.push("spotlight");
	else if ([champion.passive, ...champion.spells ?? []].some((a) => a?.abilityVideoPath)) out.push("abilities");
	return out;
}
function SkinPreview({ championId, skinId, start, onClose, children }) {
	useEscape(onClose);
	const [champ, setChamp] = d(void 0);
	A(() => {
		let live = true;
		championJson(championId).then((c) => live && setChamp(c));
		return () => void (live = false);
	}, [championId]);
	const skin = champ ? findSkin(champ, skinId) : void 0;
	const views = skin && champ ? previewViews(skin, champ) : [];
	const chromaStart = skin?.chromas?.some((c) => c.id === skinId);
	const [view, setView] = d(null);
	const wanted = start === "abilities" && !views.includes("abilities") && views.includes("spotlight") ? "spotlight" : start;
	const shown = view && views.includes(view) ? view : wanted && views.includes(wanted) ? wanted : chromaStart ? "chromas" : "splash";
	const tier = skin?.questSkinInfo?.tiers?.find((x) => x.id === skinId);
	const name = chromaStart ? skin?.chromas?.find((c) => c.id === skinId)?.name ?? skin?.name : tier?.name ?? skin?.name;
	const bg = tier?.uncenteredSplashPath || tier?.splashPath || skin?.uncenteredSplashPath || skin?.splashPath || "";
	const host = document.getElementById("rlc-root") ?? document.body;
	return W(u("div", {
		class: "rlc-pv",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `${t("pvPreview")} · ${name ?? ""}`,
		children: [
			u("div", {
				class: "rlc-pv-bg",
				style: bg ? { backgroundImage: `url("${bg}")` } : void 0
			}),
			u("button", {
				type: "button",
				class: "rlc-pv-x",
				"aria-label": t("storeClose"),
				onClick: onClose,
				children: "✕"
			}),
			champ === void 0 ? u("p", {
				class: "rlc-pv-wait rlc-muted",
				children: t("pvWait")
			}) : null,
			champ === null ? u("p", {
				class: "rlc-pv-wait rlc-muted",
				children: t("pvFailed")
			}) : null,
			skin && champ ? u(x, { children: [
				u("header", {
					class: "rlc-pv-head",
					children: [u("small", {
						class: "rlc-muted",
						children: champ.name
					}), u("h2", { children: name })]
				}),
				u("div", {
					class: "rlc-pv-stage",
					"data-view": shown,
					children: [
						shown === "splash" ? u(Splash, {
							skin,
							tier
						}) : null,
						shown === "load" ? u("img", {
							class: "rlc-pv-load",
							src: tier?.loadScreenPath || skin.loadScreenPath,
							alt: ""
						}) : null,
						shown === "chromas" ? u(Chromas, {
							skin,
							first: chromaStart ? skinId : void 0
						}) : null,
						shown === "features" ? u(Videos, { items: (skin.skinFeaturePreviewData ?? []).filter((f) => f.videoPath).map((f) => ({
							name: f.description ?? "",
							icon: asset(f.iconPath),
							video: asset(f.videoPath)
						})) }) : null,
						shown === "spotlight" && skin ? u(Spotlight, {
							id: spotlightOf(skin.id),
							title: name ?? ""
						}) : null,
						shown === "abilities" ? u(Videos, { items: [champ.passive, ...champ.spells ?? []].filter((a) => !!a?.abilityVideoPath).map((a, i) => ({
							name: a.name,
							key: i === 0 && champ.passive ? "P" : (a.spellKey ?? "").toUpperCase(),
							icon: a.abilityIconPath ?? "",
							video: cdn(a.abilityVideoPath),
							poster: cdn(a.abilityVideoImagePath),
							text: a.description
						})) }) : null
					]
				}),
				u("footer", {
					class: "rlc-pv-foot",
					children: [views.length > 1 ? u("nav", {
						class: "rlc-tabs-text rlc-pv-tabs",
						children: views.map((v) => u("button", {
							type: "button",
							"aria-current": v === shown ? "page" : void 0,
							onClick: () => setView(v),
							children: t(VIEW_LABEL[v])
						}, v))
					}) : null, children ? u("div", {
						class: "rlc-pv-actions",
						children
					}) : null]
				})
			] }) : null
		]
	}), host);
}
function Splash({ skin, tier }) {
	const still = tier?.uncenteredSplashPath || tier?.splashPath || skin.uncenteredSplashPath || skin.splashPath;
	if (!tier && skin.splashVideoPath) return u("video", {
		class: "rlc-pv-splash",
		src: skin.splashVideoPath,
		poster: still,
		autoplay: true,
		loop: true,
		muted: true,
		playsInline: true
	});
	return still ? u("img", {
		class: "rlc-pv-splash",
		src: still,
		alt: ""
	}) : null;
}
function Spotlight({ id, title }) {
	const src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&rel=0&playsinline=1&modestbranding=1`;
	return u("div", {
		class: "rlc-pv-videos",
		children: [u("iframe", {
			class: "rlc-pv-video rlc-pv-spot",
			src,
			title,
			allow: "autoplay; encrypted-media; fullscreen; picture-in-picture",
			referrerpolicy: "strict-origin-when-cross-origin",
			allowFullScreen: true
		}), u("p", {
			class: "rlc-pv-caption rlc-muted",
			children: t("pvSpotlightBy")
		})]
	});
}
function Chromas({ skin, first }) {
	const list = [...skin.chromaPath ? [{
		id: skin.id,
		name: t("pvDefault"),
		chromaPath: skin.chromaPath
	}] : [], ...skin.chromas ?? []];
	const [id, setId] = d(first ?? list[0]?.id);
	const current = list.find((c) => c.id === id) ?? list[0];
	return u("div", {
		class: "rlc-pv-chromas",
		children: [
			u("div", {
				class: "rlc-pv-model",
				children: current?.chromaPath ? u("img", {
					src: current.chromaPath,
					alt: ""
				}, current.id) : null
			}),
			u("p", {
				class: "rlc-pv-caption",
				children: current?.name
			}),
			u("div", {
				class: "rlc-pv-swatches",
				role: "group",
				"aria-label": t("csChromas"),
				children: list.map((c) => u("button", {
					type: "button",
					class: "rlc-pv-swatch",
					"aria-label": c.name,
					title: c.name,
					"aria-pressed": c.id === current?.id,
					style: c.colors?.[0] ? { background: c.colors[0] } : void 0,
					onClick: () => setId(c.id),
					onMouseEnter: () => setId(c.id)
				}, c.id))
			})
		]
	});
}
function Videos({ items }) {
	const [index, setIndex] = d(0);
	const [broken, setBroken] = d(new Set());
	const current = items[index] ?? items[0];
	if (!current) return null;
	return u("div", {
		class: "rlc-pv-videos",
		children: [
			broken.has(current.video) ? u("div", {
				class: "rlc-pv-video rlc-pv-novideo",
				children: [current.icon ? u("img", {
					src: current.icon,
					alt: ""
				}) : null, u("span", {
					class: "rlc-muted",
					children: t("pvNoVideo")
				})]
			}) : u("video", {
				class: "rlc-pv-video",
				src: current.video,
				poster: current.poster || void 0,
				autoplay: true,
				loop: true,
				muted: true,
				playsInline: true,
				onError: () => setBroken((b) => new Set(b).add(current.video))
			}, current.video),
			u("div", {
				class: "rlc-pv-abilities",
				role: "group",
				children: items.map((a, i) => u("button", {
					type: "button",
					class: "rlc-pv-ability",
					"aria-label": a.name,
					title: a.name,
					"aria-pressed": i === index,
					onClick: () => setIndex(i),
					children: [a.icon ? u("img", {
						src: a.icon,
						alt: ""
					}) : null, a.key ? u("i", { children: a.key }) : null]
				}, a.video))
			}),
			u("p", {
				class: "rlc-pv-caption",
				children: [u("b", { children: current.name }), current.text ? u("span", { children: current.text }) : null]
			})
		]
	});
}
var ABILITY_CDN, cache, cdn, asset, VIEW_LABEL;
function init_SkinPreview() {
	return (init_SkinPreview = __esmMin((() => {
		init_preact();
		init_hooks();
		init_i18n();
		init_data();
		init_useEscape();
		init_skinSpotlights();
		init_jsxRuntime();
		ABILITY_CDN = "https://d28xe8vt774jo5.cloudfront.net/";
		cache = new Map();
		cdn = (path) => !path ? "" : /^https?:|^\//.test(path) ? path : ABILITY_CDN + path;
		asset = (path) => !path ? "" : path.startsWith("/") ? path : `/lol-game-data/assets/${path}`;
		VIEW_LABEL = {
			splash: "pvSplash",
			load: "pvLoading",
			chromas: "csChromas",
			features: "pvFeatures",
			spotlight: "pvSpotlight",
			abilities: "pvAbilities"
		};
	})))();
}

function Button({ variant = "ghost", onClick, children }) {
	return u("button", {
		type: "button",
		class: "rlc-button",
		"data-variant": variant,
		onClick,
		children
	});
}
function init_Button() {
	return (init_Button = __esmMin((() => {
		init_jsxRuntime();
	})))();
}

function Crossfade({ src, class: cls, position }) {
	const [layers, setLayers] = d(() => src ? [{
		src,
		key: 0
	}] : []);
	const seq = T(0);
	A(() => {
		if (!src || layers[layers.length - 1]?.src === src) return;
		let live = true;
		const img = new Image();
		const show = () => {
			if (!live) return;
			const key = ++seq.current;
			setLayers((l) => [...l.slice(-1), {
				src,
				key
			}]);
			setTimeout(() => live && setLayers((l) => l.filter((x) => x.key >= key)), MS);
		};
		img.onload = show;
		img.onerror = show;
		img.src = src;
		return () => {
			live = false;
		};
	}, [src]);
	return u("div", {
		class: `rlc-xfade${cls ? ` ${cls}` : ""}`,
		"aria-hidden": "true",
		children: layers.map((l, i) => {
			const style = { backgroundImage: `url("${l.src}")` };
			if (position) style.backgroundPosition = position;
			return u("div", {
				class: "rlc-xfade-layer",
				"data-enter": i > 0 || l.key > 0 ? "true" : void 0,
				style
			}, l.key);
		})
	});
}
var MS;
function init_Crossfade() {
	return (init_Crossfade = __esmMin((() => {
		init_hooks();
		init_jsxRuntime();
		MS = 700;
	})))();
}

function localRect(el) {
	const r = el.getBoundingClientRect();
	const k = layoutScale.peek();
	return {
		left: r.left * k,
		top: r.top * k,
		right: r.right * k,
		bottom: r.bottom * k,
		width: r.width * k,
		height: r.height * k
	};
}
var layoutScale, local, viewWidth, viewHeight;
function init_geometry() {
	return (init_geometry = __esmMin((() => {
		init_signals_module();
		layoutScale = y(1);
		local = (v) => v * layoutScale.peek();
		viewWidth = () => innerWidth * layoutScale.peek();
		viewHeight = () => innerHeight * layoutScale.peek();
	})))();
}

function useDecoded(url) {
	const [ready, setReady] = d(null);
	A(() => {
		setReady(null);
		if (!url) return;
		let live = true;
		const img = new Image();
		img.src = url;
		(typeof img.decode === "function" ? img.decode() : Promise.resolve()).then(() => live && setReady(url)).catch(() => {});
		return () => void (live = false);
	}, [url]);
	return ready;
}
function init_useDecoded() {
	return (init_useDecoded = __esmMin((() => {
		init_hooks();
	})))();
}

function RoleIcon({ role, class: cls }) {
	const r = roleOf(role);
	return u("svg", {
		class: cls ? `rlc-role ${cls}` : "rlc-role",
		"data-role": r,
		viewBox: "0 0 24 24",
		fill: "currentColor",
		"aria-hidden": "true",
		focusable: "false",
		children: SHAPES[r]
	});
}
var ALIASES, roleOf, DIM, CORNER, SHAPES;
function init_RoleIcon() {
	return (init_RoleIcon = __esmMin((() => {
		init_jsxRuntime();
		ALIASES = {
			TOP: "TOP",
			JUNGLE: "JUNGLE",
			MIDDLE: "MIDDLE",
			MID: "MIDDLE",
			BOTTOM: "BOTTOM",
			ADC: "BOTTOM",
			BOT: "BOTTOM",
			UTILITY: "UTILITY",
			SUPPORT: "UTILITY",
			FILL: "FILL"
		};
		roleOf = (p) => ALIASES[(p ?? "").toUpperCase()] ?? "UNSELECTED";
		DIM = .35;
		CORNER = u(x, { children: [
			u("path", { d: "M3 3h14l-3 3H6v8l-3 3z" }),
			u("path", { d: "M10 10h4v4h-4z" }),
			u("path", {
				d: "M21 7v14H7l3-3h8v-8z",
				opacity: DIM
			})
		] });
		SHAPES = {
			TOP: CORNER,
			BOTTOM: u("g", {
				transform: "rotate(180 12 12)",
				children: CORNER
			}),
			MIDDLE: u(x, { children: [
				u("path", { d: "M17 3h4v4L7 21H3v-4z" }),
				u("path", {
					d: "M3 3h11l-3 3H6v5l-3 3z",
					opacity: DIM
				}),
				u("path", {
					d: "M21 21H10l3-3h5v-5l3-3z",
					opacity: DIM
				})
			] }),
			JUNGLE: u(x, { children: [
				u("path", { d: "M12 22c-2.6-5-3.4-10.4-1.6-19 2.6 6.2 3.8 12 1.6 19z" }),
				u("path", { d: "M4.5 6c3.2 2 5.4 5.6 5.6 10.8C7 14 5 10.8 4.5 6z" }),
				u("path", { d: "M19.5 6c-3.2 2-5.4 5.6-5.6 10.8 3.1-2.8 5.1-6 5.6-10.8z" })
			] }),
			UTILITY: u(x, { children: [
				u("path", { d: "M9 3h6l-3 3.2z" }),
				u("path", { d: "M12 8.2l2.6 1.6L13.1 20h-2.2L9.4 9.8z" }),
				u("path", { d: "M2 7h6.2l1.4 3-2.2 3.2C5 13.2 3 10.4 2 7z" }),
				u("path", { d: "M22 7h-6.2l-1.4 3 2.2 3.2c2.4 0 4.4-2.8 5.4-6.2z" })
			] }),
			FILL: u(x, { children: [
				u("rect", {
					x: "3.5",
					y: "3.5",
					width: "7.5",
					height: "7.5",
					rx: "1"
				}),
				u("rect", {
					x: "13",
					y: "3.5",
					width: "7.5",
					height: "7.5",
					rx: "1",
					opacity: DIM
				}),
				u("rect", {
					x: "3.5",
					y: "13",
					width: "7.5",
					height: "7.5",
					rx: "1",
					opacity: DIM
				}),
				u("rect", {
					x: "13",
					y: "13",
					width: "7.5",
					height: "7.5",
					rx: "1"
				})
			] }),
			UNSELECTED: u("circle", {
				cx: "12",
				cy: "12",
				r: "7.5",
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "2",
				"stroke-dasharray": "3 3"
			})
		};
	})))();
}

function fitFor(mediaW, mediaH, boxW, boxH) {
	if (!mediaW || !mediaH || !boxW || !boxH) return "cover";
	const media = mediaW / mediaH;
	const box = boxW / boxH;
	return Math.abs(media - box) / box > .12 ? "contain" : "cover";
}
function MediaBackground({ src, playing, video: forceVideo }) {
	const [failed, setFailed] = d(null);
	const [fit, setFit] = d(null);
	const video = T(null);
	const fill = T(null);
	A(() => {
		for (const el of [video.current, fill.current]) {
			if (!el) continue;
			if (playing) el.play().catch(() => {});
			else el.pause();
		}
	}, [
		playing,
		src,
		fit?.mode
	]);
	const measure = (key, w, h, el) => {
		const box = el.parentElement?.getBoundingClientRect();
		setFit({
			src: key,
			mode: fitFor(w, h, box?.width || window.innerWidth, box?.height || window.innerHeight)
		});
	};
	const mode = fit?.src === src ? fit.mode : "cover";
	if (!src || failed === src) return u("div", { class: "rlc-bg" });
	const onError = () => setFailed(src);
	const isVid = forceVideo || isVideo(src);
	return u(x, { children: [mode === "contain" ? isVid ? u("video", {
		ref: fill,
		class: "rlc-bg-fill",
		src,
		muted: true,
		loop: true,
		playsInline: true,
		preload: "auto",
		"aria-hidden": "true"
	}) : u("img", {
		class: "rlc-bg-fill",
		src,
		alt: "",
		"aria-hidden": "true"
	}) : null, isVid ? u("video", {
		ref: video,
		class: "rlc-bg",
		"data-fit": mode,
		src,
		muted: true,
		loop: true,
		playsInline: true,
		preload: "auto",
		onLoadedMetadata: (e) => measure(src, e.currentTarget.videoWidth, e.currentTarget.videoHeight, e.currentTarget),
		onError
	}) : u("img", {
		class: "rlc-bg",
		"data-fit": mode,
		src,
		alt: "",
		onLoad: (e) => measure(src, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight, e.currentTarget),
		onError
	})] });
}
var isVideo, FIT_TOLERANCE;
function init_MediaBackground() {
	return (init_MediaBackground = __esmMin((() => {
		init_hooks();
		init_jsxRuntime();
		isVideo = (src) => /\.(webm|mp4)(\?|$)/i.test(src);
		FIT_TOLERANCE = .12;
	})))();
}

function Rail({ items }) {
	return u("nav", {
		class: "rlc-rail",
		children: items.map((item, i) => u(x, { children: [i === items.length - 1 && items.length > 1 ? u("div", { class: "rlc-rail-spacer" }) : null, u("button", {
			type: "button",
			class: "rlc-rail-item",
			title: item.label,
			"aria-label": item.label,
			"aria-current": item.active ? "page" : void 0,
			onClick: item.onSelect,
			children: [ICONS[item.id] ? u("svg", {
				viewBox: "0 0 24 24",
				width: "20",
				height: "20",
				"aria-hidden": "true",
				children: u("path", {
					d: ICONS[item.id],
					fill: "none",
					stroke: "currentColor",
					"stroke-width": "1.8",
					"stroke-linejoin": "round",
					"stroke-linecap": "round"
				})
			}) : item.label.charAt(0).toUpperCase(), item.dot ? u("span", {
				class: "rlc-rail-dot",
				"aria-hidden": "true"
			}) : null]
		})] }, item.id))
	});
}
var ICONS;
function init_Rail() {
	return (init_Rail = __esmMin((() => {
		init_preact();
		init_jsxRuntime();
		ICONS = {
			home: "M4 11 12 4l8 7v9h-5v-6H9v6H4z",
			play: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM10 8.5v7l6-3.5z",
			lobby: "M9 11.4a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM3 20c0-3.3 2.7-5.6 6-5.6s6 2.3 6 5.6M16.3 10.6a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17.2 14.4c2.2.4 3.8 2.3 3.8 4.9",
			profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9c0-4 3-6 7-6s7 2 7 6",
			collection: "M4 6h7v7H4zm9 0h7v7h-7zM4 15h7v5H4zm9 0h7v5h-7z",
			loot: "M4 11h16v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm0 0V9a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2m-10 0v3h4v-3",
			events: "M12 3 3 8l9 5 9-5zM3 13l9 5 9-5",
			store: "M5 8h14l-1 12H6zm4 0V6a3 3 0 0 1 6 0v2",
			clash: "M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3m10-4h3v1a3 3 0 0 1-3 3m-5 4v3m-4 3h8l-1-3H9z",
			ops: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 12l6-4.5M12 16a4 4 0 1 0 0-8M12 12h.01",
			settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z",
			champselect: "M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7z",
			ingame: "M6 4l14 8-14 8z",
			honor: "M12 21 4 13a5 5 0 0 1 8-6 5 5 0 0 1 8 6z",
			postgame: "M8 4h8v5a4 4 0 0 1-8 0zm4 9v4m-4 3h8M5 5H3a3 3 0 0 0 5 4m11-4h2a3 3 0 0 1-5 4",
			original: "M14 4h6v6m0-6-9 9M18 14v6H4V6h6"
		};
	})))();
}

function Reveal({ title, chest, items, play, onClose }) {
	if (play && prefs.value.motion === "full") return u(CaseOpening, {
		...play,
		title,
		chest,
		prizes: items,
		onClose
	});
	return u(Cards, {
		title,
		chest,
		items,
		onClose
	});
}
function Cards({ title, chest, items, onClose }) {
	const instant = prefs.value.motion !== "full" || !chest;
	const [open, setOpen] = d(instant);
	A(() => {
		if (open) return;
		const id = setTimeout(() => setOpen(true), OPEN_MS);
		return () => clearTimeout(id);
	}, [open]);
	useEscape(() => open ? onClose() : setOpen(true));
	const body = u("div", {
		class: "rlc-veil rlc-lt-reveal rlc-reveal",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": title,
		"data-open": open ? "true" : void 0,
		onClick: () => !open && setOpen(true),
		children: open ? u(x, { children: [
			u("span", {
				class: "rlc-reveal-burst",
				"aria-hidden": "true"
			}),
			u("h2", { children: title }),
			u("div", {
				class: "rlc-lt-reveal-cards",
				children: items.length ? items.map((it, i) => u("div", {
					class: "rlc-lt-reveal-card",
					"data-chase": it.chase ? "true" : void 0,
					style: { animationDelay: `${i * 140}ms` },
					children: [it.art ? u("img", {
						src: it.art,
						alt: ""
					}) : u("span", {
						class: "rlc-reveal-noart",
						"aria-hidden": "true"
					}), u("span", { children: [it.name, it.count && it.count > 1 ? ` ×${it.count}` : ""] })]
				}, i)) : u("p", {
					class: "rlc-muted",
					children: t("lootRevealEmpty")
				})
			}),
			u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "primary",
				onClick: onClose,
				children: t("ok")
			})
		] }) : u("div", {
			class: "rlc-reveal-chest",
			"aria-hidden": "true",
			children: u("img", {
				src: chest,
				alt: ""
			})
		})
	});
	const root = document.getElementById("rlc-root");
	return root ? W(body, root) : body;
}
var OPEN_MS;
function init_Reveal() {
	return (init_Reveal = __esmMin((() => {
		init_preact();
		init_hooks();
		init_CaseOpening();
		init_i18n();
		init_prefs();
		init_useEscape();
		init_jsxRuntime();
		OPEN_MS = 1100;
	})))();
}

function watchScrollEdges(root) {
	root.addEventListener("scroll", (e) => {
		const el = e.target;
		if (!(el instanceof HTMLElement)) return;
		mark(el, "rlcY", edge(el.scrollTop, el.scrollHeight, el.clientHeight));
		mark(el, "rlcX", edge(el.scrollLeft, el.scrollWidth, el.clientWidth));
	}, {
		capture: true,
		passive: true
	});
}
var edge, mark;
function init_scrollEdges() {
	return (init_scrollEdges = __esmMin((() => {
		edge = (pos, size, view) => pos <= 0 ? null : pos + view >= size - 1 ? "end" : "mid";
		mark = (el, key, value) => {
			if ((el.dataset[key] ?? null) === value) return;
			if (value) el.dataset[key] = value;
			else delete el.dataset[key];
		};
	})))();
}

export { Rank as A, Button as C, init_SkinPreview as D, championJson as E, init_useAction as F, useAction as I, Loader as L, init_Rank as M, rankedQueueOf as N, init_useEscape as O, statsOf as P, init_Loader as R, init_Crossfade as S, SkinPreview as T, local as _, Rail as a, viewWidth as b, init_MediaBackground as c, init_RoleIcon as d, roleOf as f, layoutScale as g, init_geometry as h, init_Reveal as i, crestUrl as j, useEscape as k, isVideo as l, useDecoded as m, watchScrollEdges as n, init_Rail as o, init_useDecoded as p, Reveal as r, MediaBackground as s, init_scrollEdges as t, RoleIcon as u, localRect as v, init_Button as w, Crossfade as x, viewHeight as y };