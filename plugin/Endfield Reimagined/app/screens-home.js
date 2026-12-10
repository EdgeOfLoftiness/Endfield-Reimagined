import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n } from "./i18n.js";
import { f as T, h as init_hooks, l as A, m as d, n as u, t as init_jsxRuntime, u as F } from "./vendor.js";
import { C as Button, O as init_useEscape, S as init_Crossfade, h as init_geometry, k as useEscape, v as localRect, w as init_Button, x as Crossfade } from "./ui.js";
import { i as getJson, o as init_data } from "./screens-profile.js";
import { $ as init_Deck, Q as Deck } from "./endfield.js";
import { B as Safe, G as homeIframe, V as init_Boundary, bt as setPrefs, q as init_sound, vt as init_prefs, yt as prefs } from "./shell.js";
import { n as liftModal, t as init_purchase } from "./screens-store.js";

function setNavigationApi(api) {
	nav = api ?? null;
}
function mountRiotFrame(el, { id, url }) {
	try {
		const factory = nav?.activityCenter?._activityCenterApi?._appInstance?.__container__?.lookupFactory?.("component:managed-iframe");
		if (!factory) return null;
		const frame = factory.create({
			id,
			isHidden: false,
			url,
			isQuickLoadEnabled: true
		});
		frame.appendTo(el);
		return () => frame.destroy();
	} catch (e) {
		console.error("[rlc]", e);
		return null;
	}
}
function openClientAction(type, payload, doc = document) {
	const ac = nav?.activityCenter;
	if (typeof ac?.route !== "function") return false;
	const before = new Set(doc.querySelectorAll(MODALS));
	try {
		Promise.resolve(ac.route(type, payload, {})).catch((e) => console.error("[rlc]", e));
	} catch (e) {
		console.error("[rlc]", e);
		return false;
	}
	const started = Date.now();
	const id = setInterval(() => {
		const fresh = [...doc.querySelectorAll(MODALS)].find((m) => !before.has(m));
		const home = doc.querySelector(HOME_SCREEN);
		if (fresh) {
			clearInterval(id);
			fresh.dataset.rlcLift = "";
			liftModal(doc, "[data-rlc-lift]");
		} else if (home && getComputedStyle(home).display === "none") {
			clearInterval(id);
			window.Toast?.success(t("riotScreenHint"));
		} else if (Date.now() - started > 3e3) clearInterval(id);
	}, 100);
	return true;
}
var nav, MODALS, HOME_SCREEN;
function init_riotFrame() {
	return (init_riotFrame = __esmMin((() => {
		init_i18n();
		init_purchase();
		nav = null;
		MODALS = "#lol-uikit-layer-manager .modal";
		HOME_SCREEN = ".screen-root[data-screen-name=\"rcp-fe-lol-activity-center\"]";
	})))();
}

function embedUrl(url, clientLocale) {
	const [lang = "en", region = "US"] = (clientLocale ?? "en_US").split("_");
	return url.replace(/\{locale\}/g, `${lang}-${region}`.toLowerCase()).replace(/\{LOCALE\}/g, `${lang.toLowerCase()}-${region.toUpperCase()}`);
}
function parseNav(nav, clientLocale = null) {
	const data = nav?.data ?? [];
	const tabs = [];
	for (const d of data) {
		const title = clean(d.title);
		if (!title) continue;
		if (d.action?.type === "lc_home_tab" && d.action.payload?.tabId) tabs.push({
			id: d.action.payload.tabId,
			title,
			kind: "page"
		});
		else if (d.action?.type === "iframed" && /^https:\/\//.test(d.action.payload?.url ?? "")) tabs.push({
			id: d.action.payload.url,
			title,
			kind: "embed",
			url: embedUrl(d.action.payload.url, clientLocale),
			frameId: d.navigationItemID ?? d.action.payload.url
		});
	}
	return tabs;
}
function parseLink(l) {
	const title = plainText(clean(l.title));
	if (!title) return null;
	const type = l.action?.type;
	const url = /^https:\/\//.test(l.action?.payload?.url ?? "") ? l.action.payload.url : null;
	if (type === "weblink" && url) return {
		title,
		kind: "web",
		url
	};
	if (type === "open_iframe" && url) return {
		title,
		kind: "iframe",
		url,
		frameId: l.action.payload.iframeId ?? url
	};
	if (type === "lc_store_paw" || type === "lc_store" || type === "store_deeplink") return {
		title,
		kind: "store"
	};
	if (type === "lc_event_shop" || type === "lc_event_hub") return {
		title,
		kind: "events"
	};
	if (type === "lc_loot") {
		const loot = l.action.payload;
		if (loot?.page !== "moon-skin") return {
			title,
			kind: "loot",
			tab: "craft",
			bannerId: null
		};
		return {
			title,
			kind: "loot",
			tab: "sanctum",
			bannerId: typeof loot.selectedLootId === "string" ? loot.selectedLootId : null
		};
	}
	if (type === "lc_open_lobby") return {
		title,
		kind: "play"
	};
	if (type && type !== "weblink" && type !== "open_iframe") return {
		title,
		kind: "client",
		type,
		payload: l.action.payload ?? {}
	};
	return null;
}
function needsSkins(page) {
	return (page?.blades ?? []).some((b) => b.type === "mediaGallery" && (b.items ?? []).some((i) => !itemImage(i) && skinId(i)));
}
function parsePage(page, skins = null) {
	const blades = page?.blades ?? [];
	const slides = [];
	let masthead = null;
	const footer = [];
	for (const blade of blades) if (blade.type === "leagueClientMastheadContentBlock" && !masthead) {
		const bg = blade.backdrop?.background;
		const video = bg?.type === "video" ? bg.sources?.find((s) => /^https:\/\//.test(s.src ?? ""))?.src ?? null : null;
		const image = bg?.type === "image" ? bg.url ?? null : bg?.thumbnail?.url ?? null;
		const h = blade.header ?? {};
		masthead = {
			supertitle: clean(h.supertitle),
			title: clean(h.title),
			subtitle: clean(h.subtitle),
			description: plainText(h.description?.body),
			image,
			video,
			logo: h.media?.type === "image" ? h.media.url ?? null : null,
			links: (h.links ?? []).map(parseLink).filter((l) => l !== null)
		};
	} else if (blade.type === "mediaGallery") for (const [i, item] of (blade.items ?? []).entries()) {
		const links = item.header?.links ?? [];
		const id = skinId(item);
		const skin = id ? skins?.[id] : void 0;
		const image = itemImage(item) ?? skin?.uncenteredSplashPath;
		if (!image) continue;
		slides.push({
			id: item.mediaGalleryItemID ?? String(i),
			title: skin?.name ?? clean(item.header?.title),
			image,
			store: links.some((l) => l.action?.type === "lc_store_paw")
		});
	}
	else if (blade.type === "leagueClientTabContent") footer.push(...(blade.footerLinks ?? []).map(parseLink).filter((l) => l !== null));
	if (masthead) masthead.links.push(...footer);
	return {
		masthead,
		slides
	};
}
var NAV_URL, SKINS_URL, pageUrl, clean, plainText, skinId, itemImage;
function init_featured() {
	return (init_featured = __esmMin((() => {
		NAV_URL = "/lol-activity-center/v1/content/client-nav";
		SKINS_URL = "/lol-game-data/assets/v1/skins.json";
		pageUrl = (tabId) => `/lol-activity-center/v1/content/${encodeURIComponent(tabId)}`;
		clean = (s) => (s ?? "").replace(/^\*/, "").trim();
		plainText = (html) => (html ?? "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
		skinId = (item) => item.header?.links?.find((l) => l.action?.type === "lc_store_paw" && l.action.payload?.inventoryType === "CHAMPION_SKIN")?.action?.payload?.itemId;
		itemImage = (item) => item.header?.links?.find((l) => l.media?.type === "image" && l.media.url)?.media?.url;
	})))();
}

function shortPatch(version) {
	const match = /^(\d+)\.(\d+)\./.exec(version ?? "");
	return match ? `${match[1]}.${match[2]}` : null;
}
function patchNotesUrl(locale) {
	return `https://www.leagueoflegends.com/${/^[a-z]{2}_[A-Z]{2}$/.test(locale ?? "") ? locale.toLowerCase().replace("_", "-") : "en-us"}/news/tags/patch-notes/`;
}
function Home({ version, locale, onPlay, onStore, onEvents, onLoot, onProfile, lcu, open = (url) => window.open(url, "_blank"), load = getJson }) {
	const patch = shortPatch(version);
	const openNotes = () => {
		try {
			if (!open(patchNotesUrl(locale))) window.Toast?.error(t("openFailed"));
		} catch {
			window.Toast?.error(t("openFailed"));
		}
	};
	const follow = (l) => {
		if (l.kind === "store") return onStore?.();
		if (l.kind === "events") return onEvents?.();
		if (l.kind === "loot") return onLoot?.(l.tab, l.bannerId);
		if (l.kind === "play") return onPlay();
		if (l.kind === "client") return openClientAction(l.type, l.payload);
		return open(l.url);
	};
	const bare = prefs.value.homeBare;
	const deck = !!lcu && prefs.value.homeView === "deck";
	const eye = T(null);
	useEyeGlide(eye, bare);
	const toggle = (e) => {
		eyeFrom = localRect(e.currentTarget);
		setPrefs({ homeBare: !bare });
	};
	if (bare) return u("section", {
		class: "rlc-home",
		"data-bare": "true",
		children: u("div", {
			class: "rlc-home-corner",
			children: u("button", {
				ref: eye,
				type: "button",
				class: "rlc-home-bare",
				"aria-label": t("homeBareOff"),
				title: t("homeBareOff"),
				onClick: toggle,
				children: u(EyeIcon, { off: true })
			})
		})
	});
	return u("section", {
		class: "rlc-home",
		"data-view": lcu ? prefs.value.homeView : void 0,
		children: [
			deck && lcu ? u(Safe, { children: u(Deck, {
				lcu,
				onProfile,
				onEvents
			}) }) : u(Featured, {
				load,
				locale,
				onLink: follow
			}),
			u("div", {
				class: "rlc-home-play",
				children: u(Button, {
					variant: "primary",
					onClick: onPlay,
					children: t("play")
				})
			}),
			u("div", {
				class: "rlc-home-patch",
				children: [
					lcu ? u("div", {
						class: "rlc-home-views",
						role: "group",
						"aria-label": t("homeView"),
						children: [["deck", "homeDeck"], ["bulletin", "homeBulletin"]].map(([v, k]) => u("button", {
							type: "button",
							"aria-pressed": prefs.value.homeView === v,
							onClick: () => setPrefs({ homeView: v }),
							children: t(k)
						}, v))
					}) : null,
					u("button", {
						ref: eye,
						type: "button",
						class: "rlc-home-bare",
						"aria-label": t("homeBareOn"),
						title: t("homeBareOn"),
						onClick: toggle,
						children: u(EyeIcon, {})
					}),
					u(Button, {
						variant: "pill",
						onClick: openNotes,
						children: [patch ? u("strong", { children: ["Patch ", patch] }) : null, t("patchNotes")]
					})
				]
			})
		]
	});
}
function Featured({ load, locale, onLink }) {
	const [tabs, setTabs] = d([]);
	const [tabId, setTabId] = d(null);
	const [page, setPage] = d(EMPTY);
	const [index, setIndex] = d(0);
	const [hold, setHold] = d(false);
	const [popup, setPopup] = d(null);
	const follow = (l) => l.kind === "iframe" ? setPopup({
		title: l.title,
		url: l.url,
		frameId: l.frameId
	}) : onLink(l);
	A(() => {
		let live = true;
		load(NAV_URL).then((nav) => {
			if (!live) return;
			const list = parseNav(nav, locale);
			setTabs(list);
			setTabId((cur) => cur ?? list[0]?.id ?? null);
		});
		return () => void (live = false);
	}, [load, locale]);
	const tab = tabs.find((x) => x.id === tabId) ?? null;
	A(() => {
		homeIframe.value = tab?.kind === "embed";
		return () => void (homeIframe.value = false);
	}, [tab?.kind]);
	A(() => {
		setPage(EMPTY);
		setIndex(0);
		if (!tab || tab.kind !== "page") return;
		let live = true;
		load(pageUrl(tab.id)).then(async (p) => {
			const skins = needsSkins(p) ? await load(SKINS_URL) : null;
			if (live) setPage(parsePage(p, skins));
		});
		return () => void (live = false);
	}, [tab?.id, load]);
	const slides = page.slides;
	const still = hold || prefs.value.motion === "off" || slides.length < 2;
	A(() => {
		if (still) return;
		const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), AUTOPLAY_MS);
		return () => clearInterval(id);
	}, [
		still,
		slides.length,
		index
	]);
	const slide = slides[index] ?? null;
	const m = page.masthead;
	const image = slide?.image ?? m?.image;
	if (!tabs.length) return null;
	const go = (step) => setIndex((i) => (i + step + slides.length) % slides.length);
	const video = !slide && m?.video && prefs.value.video && prefs.value.motion !== "off" ? m.video : null;
	return u("div", {
		class: "rlc-feat",
		"data-kind": tab?.kind,
		onMouseEnter: () => setHold(true),
		onMouseLeave: () => setHold(false),
		children: [
			tab?.kind === "page" ? u(Crossfade, {
				src: image,
				class: "rlc-feat-bg",
				position: "center 30%"
			}) : null,
			tab?.kind === "page" && video ? u("video", {
				class: "rlc-feat-bg rlc-feat-video",
				src: video,
				poster: m?.image ?? void 0,
				autoplay: true,
				muted: true,
				loop: true,
				playsInline: true
			}, video) : null,
			tab?.kind === "embed" ? u(RiotFrame, {
				class: "rlc-feat-embed",
				id: tab.frameId,
				url: tab.url,
				title: tab.title
			}, tab.url) : null,
			u("div", {
				class: "rlc-feat-side",
				children: [u("nav", {
					class: "rlc-feat-tabs",
					"aria-label": t("featured"),
					children: tabs.map((x) => u("button", {
						type: "button",
						"aria-current": x.id === tabId ? "true" : void 0,
						onClick: () => setTabId(x.id),
						children: x.title
					}, x.id))
				}), tab?.kind === "page" && (slide || m) ? u("div", {
					class: "rlc-feat-info",
					children: [
						m?.supertitle ? u("span", {
							class: "rlc-feat-super",
							children: m.supertitle
						}) : null,
						!slide && m?.logo ? u("img", {
							class: "rlc-feat-logo",
							src: m.logo,
							alt: m.title || tab.title
						}) : null,
						slide?.title || m?.title ? u("h2", {
							class: "rlc-feat-title",
							children: slide?.title || m?.title
						}) : null,
						!slide && m?.subtitle ? u("p", {
							class: "rlc-feat-sub",
							children: m.subtitle
						}) : null,
						!slide && m?.description ? u("p", {
							class: "rlc-feat-desc",
							children: m.description
						}) : null,
						u("div", {
							class: "rlc-feat-links",
							children: [slide?.store ? u("button", {
								type: "button",
								class: "rlc-button",
								"data-variant": "pill",
								onClick: () => onLink({
									title: t("seeInStore"),
									kind: "store"
								}),
								children: t("seeInStore")
							}) : null, (slide ? [] : m?.links ?? []).map((l) => u("button", {
								type: "button",
								class: "rlc-button",
								"data-variant": "pill",
								onClick: () => follow(l),
								children: l.title
							}, l.title))]
						})
					]
				}) : null]
			}),
			slides.length > 1 ? u("div", {
				class: "rlc-feat-strip",
				children: [
					u("button", {
						type: "button",
						class: "rlc-feat-arrow",
						"aria-label": t("previous"),
						onClick: () => go(-1),
						children: "‹"
					}),
					slides.map((x, i) => u("button", {
						type: "button",
						class: "rlc-feat-thumb",
						"aria-label": x.title,
						"aria-pressed": i === index,
						style: { backgroundImage: `url("${x.image}")` },
						onClick: () => setIndex(i)
					}, x.id)),
					u("button", {
						type: "button",
						class: "rlc-feat-arrow",
						"aria-label": t("next"),
						onClick: () => go(1),
						children: "›"
					})
				]
			}) : null,
			popup ? u(FramePopup, {
				link: popup,
				onClose: () => setPopup(null)
			}) : null
		]
	});
}
function FramePopup({ link, onClose }) {
	useEscape(onClose);
	return u("div", {
		class: "rlc-veil",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": link.title,
		children: u("div", {
			class: "rlc-feat-popup",
			children: [u(RiotFrame, {
				class: "rlc-feat-frame",
				id: link.frameId,
				url: link.url,
				title: link.title
			}), u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "pill",
				onClick: onClose,
				children: t("close")
			})]
		})
	});
}
function RiotFrame({ id, url, title, class: cls }) {
	const box = T(null);
	const [plain, setPlain] = d(false);
	A(() => {
		const cleanup = box.current ? mountRiotFrame(box.current, {
			id,
			url
		}) : null;
		if (!cleanup) setPlain(true);
		return cleanup ?? void 0;
	}, [id, url]);
	return plain ? u("iframe", {
		class: cls,
		src: url,
		title
	}) : u("div", {
		ref: box,
		class: cls,
		"data-riot-frame": "true"
	});
}
function EyeIcon({ off = false }) {
	return u("svg", {
		viewBox: "0 0 24 24",
		width: "18",
		height: "18",
		"aria-hidden": "true",
		children: [
			u("path", {
				d: "M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z",
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.7",
				"stroke-linejoin": "round"
			}),
			u("circle", {
				cx: "12",
				cy: "12",
				r: "3",
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.7"
			}),
			off ? u("path", {
				d: "M4 4l16 16",
				stroke: "currentColor",
				"stroke-width": "1.7",
				"stroke-linecap": "round"
			}) : null
		]
	});
}
function useEyeGlide(eye, bare) {
	F(() => {
		const from = eyeFrom;
		eyeFrom = null;
		const el = eye.current;
		if (!from || !el || prefs.value.motion === "off" || typeof el.animate !== "function") return;
		const to = localRect(el);
		const dx = from.left - to.left;
		const dy = from.top - to.top;
		if (!dx && !dy) return;
		el.animate([{
			transform: `translate(${dx}px, ${dy}px)`,
			opacity: 1
		}, {
			transform: "none",
			opacity: 1
		}], {
			duration: prefs.value.motion === "reduced" ? 200 : 560,
			easing: "cubic-bezier(0.22, 1, 0.36, 1)"
		});
	}, [bare]);
}
var AUTOPLAY_MS, EMPTY, eyeFrom, EYE_GLIDE_MS;
function init_Home() {
	return (init_Home = __esmMin((() => {
		init_hooks();
		init_Deck();
		init_i18n();
		init_prefs();
		init_sound();
		init_Button();
		init_Crossfade();
		init_useEscape();
		init_data();
		init_riotFrame();
		init_featured();
		init_Boundary();
		init_geometry();
		init_jsxRuntime();
		AUTOPLAY_MS = 8e3;
		EMPTY = {
			masthead: null,
			slides: []
		};
		eyeFrom = null;
		EYE_GLIDE_MS = 560;
	})))();
}

export { setNavigationApi as i, init_Home as n, init_riotFrame as r, Home as t };