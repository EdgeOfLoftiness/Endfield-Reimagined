import { t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { S as init_preact, f as T, h as init_hooks, l as A, m as d, n as u, p as b, t as init_jsxRuntime, w as x } from "./vendor.js";
import { a as supports, l as init_request, r as init_capabilities, u as request } from "./lcu.js";
import { D as init_SkinPreview, F as init_useAction, I as useAction, O as init_useEscape, S as init_Crossfade, T as SkinPreview, k as useEscape, x as Crossfade } from "./ui.js";
import { i as getJson, o as init_data$1 } from "./screens-profile.js";
import { i as openRiotRpPurchase, r as openRiotPurchase, t as init_purchase } from "./screens-store.js";
import { n as init_PillMenu, t as PillMenu } from "./PillMenu.js";

function Wallet({ lcu, show, onBuyRp }) {
	A(() => {
		if (show.includes("be") || show.includes("rp")) lcu.wallet.refresh();
		if (show.includes("oe")) lcu.orangeEssence.refresh();
	}, [show.join()]);
	const wallet = lcu.wallet.value.data ?? {};
	const value = {
		be: wallet.lol_blue_essence,
		rp: wallet.RP,
		oe: lcu.orangeEssence.value.data?.count
	};
	const num = new Intl.NumberFormat(locale());
	const shown = show.filter((c) => typeof value[c] === "number");
	if (!shown.length) return null;
	return u("div", {
		class: "rlc-wallet",
		children: shown.map((c) => u("span", {
			class: "rlc-cur",
			"data-cur": c,
			title: t(LABEL[c]),
			children: [
				u("img", {
					src: ICON[c],
					alt: t(LABEL[c])
				}),
				num.format(value[c]),
				c === "rp" && onBuyRp ? u("button", {
					type: "button",
					class: "rlc-cur-add",
					"aria-label": t("storeBuyRp"),
					title: t("storeBuyRp"),
					onClick: onBuyRp,
					children: "+"
				}) : null
			]
		}, c))
	});
}
var ICON, LABEL;
function init_Wallet() {
	return (init_Wallet = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_jsxRuntime();
		ICON = {
			be: "/fe/lol-static-assets/images/icon-be-150.png",
			rp: "/fe/lol-static-assets/images/icon-rp-72.png",
			oe: "/fe/lol-loot/assets/tray_icons/currency_cosmetic.png"
		};
		LABEL = {
			be: "blueEssence",
			rp: "riotPoints",
			oe: "orangeEssence"
		};
	})))();
}

function buildCatalog(lists, skins, sales) {
	const meta = skins ?? {};
	const parent = new Map();
	for (const s of Object.values(meta)) for (const c of s.chromas ?? []) parent.set(c.id, s);
	const onSale = new Map(sales.map((s) => [keyOf(s.item.inventoryType, s.item.itemId), s.sale]));
	const out = [];
	for (const it of lists.flat()) {
		const kind = it.subInventoryType === "RECOLOR" ? "chroma" : KIND[it.inventoryType];
		if (!kind || it.active === false) continue;
		const full = {
			rp: cost(it.prices, "RP"),
			be: cost(it.prices, "IP")
		};
		if (full.rp === null && full.be === null) continue;
		const key = keyOf(it.inventoryType, it.itemId);
		const sale = onSale.get(key);
		const saleRp = cost(sale?.prices, "RP");
		const discounted = saleRp !== null && full.rp !== null && saleRp < full.rp;
		const championId = kind === "champion" ? it.itemId : kind === "skin" || kind === "chroma" ? Math.floor(it.itemId / 1e3) : 0;
		const skin = kind === "champion" ? meta[String(it.itemId * 1e3)] : kind === "skin" ? meta[String(it.itemId)] : kind === "chroma" ? parent.get(it.itemId) : void 0;
		const small = kind === "chroma" || kind === "icon" || kind === "ward" || kind === "emote";
		out.push({
			key,
			itemId: it.itemId,
			inventoryType: it.inventoryType,
			kind,
			name: it.name.trim(),
			description: it.description || (kind === "skin" ? skin?.description ?? "" : ""),
			championId,
			rarity: kind === "skin" ? RARITY[skin?.rarity ?? ""] ?? null : null,
			owned: !!it.owned,
			rp: discounted ? saleRp : full.rp,
			be: full.be,
			rpFull: discounted ? full.rp : null,
			saleEnd: discounted ? sale?.endDate ?? null : null,
			release: ms(it.releaseDate),
			portrait: small ? it.imagePath ?? "" : skin?.loadScreenPath || it.tilePath || it.imagePath || "",
			splash: skin?.splashPath || it.imagePath || "",
			contain: small
		});
	}
	return out;
}
function buildFeatured(featured) {
	const out = [];
	for (const it of featured?.catalog ?? []) {
		const loot = it.inventoryType === "HEXTECH_CRAFTING" || it.subInventoryType === "HEXTECH_BUNDLE";
		if (it.inventoryType !== "BUNDLES" && !loot || !it.name || typeof it.rp !== "number") continue;
		const icon = url(it.iconUrl);
		const image = /^https?:/.test(icon) ? icon : "";
		out.push({
			key: keyOf(it.inventoryType, it.itemId),
			itemId: it.itemId,
			inventoryType: it.inventoryType,
			kind: loot ? "loot" : "bundle",
			name: it.name.trim(),
			description: it.description ?? "",
			championId: 0,
			rarity: null,
			owned: !!it.owned,
			rp: it.rp,
			be: null,
			rpFull: it.fullPrice && it.fullPrice > it.rp ? it.fullPrice : null,
			saleEnd: null,
			release: ms(it.releaseDate),
			portrait: image,
			splash: image,
			contain: false
		});
	}
	return out;
}
function offerItem(o, skins) {
	const skin = skins?.[String(o.skinId)];
	return {
		key: `yourshop:${o.id}`,
		itemId: o.skinId,
		inventoryType: "CHAMPION_SKIN",
		kind: "skin",
		name: (skin?.name || o.skinName).trim(),
		description: skin?.description ?? "",
		championId: o.championId,
		rarity: RARITY[skin?.rarity ?? ""] ?? null,
		owned: o.owned,
		rp: o.discountPrice,
		be: null,
		rpFull: o.originalPrice > o.discountPrice ? o.originalPrice : null,
		saleEnd: o.expirationDate,
		release: 0,
		portrait: skin?.loadScreenPath ?? "",
		splash: skin?.splashPath ?? "",
		contain: false,
		yourShop: true
	};
}
function applyFilters(items, f, ownedChampions, championName) {
	const q = fold(f.q.trim());
	const band = f.band === null ? null : BANDS[f.band];
	const list = items.filter((i) => (!f.kinds.length || f.kinds.includes(i.kind)) && (!f.rarities.length || i.rarity !== null && f.rarities.includes(i.rarity)) && (!band || i.rp !== null && i.rp >= band[0] && i.rp <= band[1]) && (!f.sale || i.rpFull !== null) && (f.showOwned || !i.owned) && (!f.champOwned || ownedChampions.has(i.championId)) && (!q || fold(i.name).includes(q) || fold(championName.get(i.championId) ?? "").includes(q)));
	const price = (i) => i.rp ?? Infinity;
	return list.sort({
		recent: (a, b) => b.release - a.release || a.name.localeCompare(b.name),
		priceAsc: (a, b) => price(a) - price(b) || a.name.localeCompare(b.name),
		priceDesc: (a, b) => (b.rp ?? -1) - (a.rp ?? -1) || a.name.localeCompare(b.name),
		name: (a, b) => a.name.localeCompare(b.name)
	}[f.sort]);
}
var RARITIES, RARITY, KIND, keyOf, discount, ms, url, cost, bannerImage, BANDS, NO_FILTERS, fold;
function init_data() {
	return (init_data = __esmMin((() => {
		RARITIES = [
			"epic",
			"legendary",
			"mythic",
			"ultimate",
			"transcendent",
			"exalted"
		];
		RARITY = {
			kEpic: "epic",
			kLegendary: "legendary",
			kMythic: "mythic",
			kUltimate: "ultimate",
			kTranscendent: "transcendent",
			kExalted: "exalted"
		};
		KIND = {
			CHAMPION: "champion",
			CHAMPION_SKIN: "skin",
			SUMMONER_ICON: "icon",
			WARD_SKIN: "ward",
			EMOTE: "emote"
		};
		keyOf = (inventoryType, itemId) => `${inventoryType}:${itemId}`;
		discount = (price, full) => price !== null && full && price < full ? Math.round((1 - price / full) * 100) : 0;
		ms = (v) => !v ? 0 : v < 1e11 ? v * 1e3 : v;
		url = (u) => !u ? "" : u.startsWith("//") ? `https:${u}` : u;
		cost = (prices, currency) => prices?.find((p) => p.currency === currency)?.cost ?? null;
		bannerImage = (b) => url(b.imgUrl);
		BANDS = [
			[0, 520],
			[521, 975],
			[976, 1350],
			[1351, Infinity]
		];
		NO_FILTERS = {
			q: "",
			kinds: [],
			rarities: [],
			band: null,
			sale: false,
			showOwned: false,
			champOwned: false,
			sort: "recent"
		};
		fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
	})))();
}

function openRiotStore() {
	document.querySelector(RIOT_NAV)?.click();
}
function RiotStorePage({ open = openRiotStore }) {
	const frame = T(null);
	const [state, setState] = d("loading");
	A(() => {
		if (!riotStore()) open();
		let moved = null;
		const restore = () => {
			if (moved?.el.isConnected) moved.el.setAttribute("style", moved.style);
			moved = null;
		};
		const place = () => {
			const el = riotStore();
			const box = frame.current?.getBoundingClientRect();
			if (!el || !box) return false;
			if (moved?.el !== el) {
				restore();
				moved = {
					el,
					style: el.getAttribute("style") ?? ""
				};
			}
			Object.assign(el.style, {
				position: "fixed",
				left: `${box.left}px`,
				top: `${box.top}px`,
				width: `${box.width}px`,
				height: `${box.height}px`,
				zIndex: STORE_Z,
				visibility: "visible",
				background: "url(\"/fe/lol-store/background.png\") center / cover #010a13"
			});
			return true;
		};
		const started = Date.now();
		const id = setInterval(() => {
			if (place()) setState("ready");
			else if (Date.now() - started > 15e3) setState((s) => s === "ready" ? s : "failed");
		}, 400);
		if (place()) setState("ready");
		window.addEventListener("resize", place);
		return () => {
			clearInterval(id);
			window.removeEventListener("resize", place);
			restore();
		};
	}, []);
	return u("div", {
		class: "rlc-sto-riot",
		ref: frame,
		children: [state === "loading" ? u("p", {
			class: "rlc-muted",
			children: t("storeLoading")
		}) : null, state === "failed" ? u("p", {
			class: "rlc-muted",
			children: t("storeFailed")
		}) : null]
	});
}
var RIOT_NAV, RIOT_STORE, STORE_Z, riotStore;
function init_RiotStore() {
	return (init_RiotStore = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_jsxRuntime();
		RIOT_NAV = ".menu_item_navbar_store";
		RIOT_STORE = ".__rcp-fe-lol-store";
		STORE_Z = "2147483001";
		riotStore = (doc = document) => doc.querySelector(RIOT_STORE)?.parentElement ?? null;
	})))();
}

function loadSkinMeta() {
	if (!skinMeta) skinMeta = getJson("/lol-game-data/assets/v1/skins.json").then((m) => {
		if (!m) skinMeta = null;
		return m;
	});
	return skinMeta;
}
async function load() {
	const items = (type) => getJson(`/lol-catalog/v1/items/${type}`);
	const [champions, skinItems, icons, wards, emotes, skins, sales, featured, status, offers] = await Promise.all([
		items("CHAMPION"),
		items("CHAMPION_SKIN"),
		items("SUMMONER_ICON"),
		items("WARD_SKIN"),
		items("EMOTE"),
		loadSkinMeta(),
		getJson("/lol-store/v1/catalog/sales"),
		getJson("/lol-store/v1/featured"),
		getJson("/lol-yourshop/v1/status"),
		getJson("/lol-yourshop/v1/offers")
	]);
	const list = (x) => Array.isArray(x) ? x : [];
	return {
		items: [...buildCatalog([
			list(champions),
			list(skinItems),
			list(icons),
			list(wards),
			list(emotes)
		], skins, Array.isArray(sales) ? sales : []), ...buildFeatured(featured)],
		banners: (featured?.carousel?.banners ?? []).filter((b) => b.imgUrl),
		yourShop: status?.hubEnabled ? (Array.isArray(offers) ? offers : []).map((offer) => ({
			offer,
			item: offerItem(offer, skins)
		})) : null
	};
}
function Store({ lcu, champion, purchase = openRiotPurchase, buyRp = openRiotRpPurchase }) {
	const [tab, setTab] = d(champion ? "champions" : "featured");
	const [data, setData] = d(null);
	const [open, setOpen] = d(null);
	const [preview, setPreview] = d(null);
	const [riot, setRiot] = d(false);
	const [rev, setRev] = d(0);
	const wanted = T(champion);
	const reload = () => setRev((n) => n + 1);
	A(() => {
		let live = true;
		load().then((d) => {
			if (!live) return;
			setData(d);
			const asked = wanted.current;
			wanted.current = void 0;
			const hit = asked ? d.items.find((i) => i.kind === "champion" && i.championId === asked) : void 0;
			setOpen((o) => hit ?? (o ? d.items.find((i) => i.key === o.key) ?? o : o));
		});
		return () => void (live = false);
	}, [rev]);
	A(() => {
		let timer;
		const off = lcu.events.onPrefix("/lol-inventory/", () => {
			clearTimeout(timer);
			timer = setTimeout(reload, 600);
		});
		return () => {
			clearTimeout(timer);
			off();
		};
	}, []);
	const champions = b(() => (data?.items ?? []).filter((i) => i.kind === "champion"), [data]);
	const championName = b(() => new Map(champions.map((c) => [c.championId, c.name])), [champions]);
	const ownedChampions = b(() => new Set(champions.filter((c) => c.owned).map((c) => c.championId)), [champions]);
	const buy = (item) => {
		if (purchase(item, reload) === "store") setRiot(true);
	};
	const topUp = () => void buyRp().then((r) => r === "store" && setRiot(true));
	if (riot) return u("section", {
		class: "rlc-store rlc-sto",
		children: [u("header", {
			class: "rlc-sto-top",
			children: [u("button", {
				type: "button",
				class: "rlc-sto-back",
				onClick: () => setRiot(false),
				children: t("storeBack")
			}), u(Wallet, {
				lcu,
				show: ["be", "rp"],
				onBuyRp: topUp
			})]
		}), u(RiotStorePage, {})]
	});
	const tabs = TABS.filter(([k]) => k !== "yourshop" || data?.yourShop);
	return u("section", {
		class: "rlc-store rlc-sto",
		children: [
			u("header", {
				class: "rlc-sto-top",
				children: [u("nav", {
					class: "rlc-tabs-text",
					children: tabs.map(([k, label]) => u("button", {
						type: "button",
						"aria-current": tab === k ? "page" : void 0,
						onClick: () => setTab(k),
						children: t(label)
					}, k))
				}), u(Wallet, {
					lcu,
					show: ["be", "rp"],
					onBuyRp: topUp
				})]
			}),
			!data ? u("p", {
				class: "rlc-muted rlc-sto-wait",
				children: t("storeLoading")
			}) : tab === "featured" ? u(Showcase, {
				data,
				championName,
				onOpen: setOpen
			}) : tab === "yourshop" ? u(YourShop, {
				offers: data.yourShop ?? [],
				onOpen: setOpen,
				onRevealed: reload,
				onRiot: () => setRiot(true)
			}) : u(Catalog, {
				items: data.items,
				config: CATALOG[tab],
				ownedChampions,
				championName,
				onOpen: setOpen
			}, tab),
			open && !preview ? u(Drawer, {
				item: open,
				championName: championName.get(open.championId),
				onClose: () => setOpen(null),
				onBuy: () => buy(open),
				onGift: () => setRiot(true),
				onPreview: () => setPreview(open)
			}) : null,
			preview ? u(SkinPreview, {
				championId: preview.championId,
				skinId: preview.kind === "champion" ? void 0 : preview.itemId,
				start: preview.kind === "champion" ? "abilities" : void 0,
				onClose: () => setPreview(null),
				children: [u("span", {
					class: "rlc-sto-big",
					children: u(Price, { item: preview })
				}), u("button", {
					type: "button",
					class: "rlc-sto-cta",
					disabled: preview.owned,
					onClick: () => (setPreview(null), buy(preview)),
					children: t("storeBuy")
				})]
			}) : null
		]
	});
}
function Showcase({ data, championName, onOpen }) {
	const byKey = b(() => new Map(data.items.map((i) => [i.key, i])), [data]);
	const sale = data.items.filter((i) => i.rpFull !== null && !i.owned && i.kind !== "chroma").sort((a, b) => discount(b.rp, b.rpFull) - discount(a.rp, a.rpFull));
	const fresh = data.items.filter((i) => (i.kind === "skin" || i.kind === "champion") && i.release && !i.owned).sort((a, b) => b.release - a.release).slice(0, 12);
	const bundles = data.items.filter((i) => i.kind === "bundle" && !i.owned);
	return u("div", {
		class: "rlc-sto-show",
		children: [
			u(Hero, {
				banners: data.banners,
				byKey,
				championName,
				onOpen
			}),
			u(Shelf, {
				title: t("storeOnSale"),
				items: sale,
				championName,
				onOpen
			}),
			u(Shelf, {
				title: t("storeNew"),
				items: fresh,
				championName,
				onOpen
			}),
			u(Shelf, {
				title: t("storeBundles"),
				items: bundles,
				championName,
				onOpen
			})
		]
	});
}
function Hero({ banners, byKey, championName, onOpen }) {
	const [index, setIndex] = d(0);
	const [open, setOpen] = d(false);
	A(() => {
		if (banners.length < 2 || open) return;
		const id = setInterval(() => setIndex((i) => (i + 1) % banners.length), 7e3);
		return () => clearInterval(id);
	}, [
		banners.length,
		index,
		open
	]);
	const banner = banners[index % Math.max(banners.length, 1)];
	if (!banner) return null;
	const targets = (banner.items ?? []).map((k) => byKey.get(keyOf(k.inventoryType, k.itemId))).filter((i) => !!i);
	const single = targets.length === 1 ? targets[0] : null;
	const title = single ? single.name : bannerTitle(banner);
	const owned = targets.filter((i) => i.owned).length;
	const champ = single ? champHint(single, championName.get(single.championId)) : "";
	return u(x, { children: [u("div", {
		class: "rlc-sto-hero",
		children: [
			u(Crossfade, {
				src: bannerImage(banner),
				position: "center 24%"
			}),
			title ? u("div", {
				class: "rlc-sto-hero-cap",
				children: [
					champ ? u("small", { children: champ }) : null,
					u("h2", { children: title }),
					single ? u("div", {
						class: "rlc-sto-hero-row",
						children: u(Price, { item: single })
					}) : targets.length ? u("div", {
						class: "rlc-sto-hero-row",
						children: u("span", {
							class: "rlc-sto-price",
							children: owned === targets.length ? t("storeOwnAll").replace("{n}", String(owned)) : t("storeBannerItems").replace("{n}", String(targets.length)) + (owned ? ` · ${t("storeBannerOwned").replace("{n}", String(owned))}` : "")
						})
					}) : null
				]
			}, banner.id) : null,
			targets.length ? u("button", {
				type: "button",
				class: "rlc-sto-hero-go",
				"aria-expanded": single ? void 0 : open,
				onClick: () => single ? onOpen(single) : setOpen(!open),
				children: t("storeView")
			}) : null,
			banners.length > 1 ? u("div", {
				class: "rlc-sto-dots",
				children: banners.map((b, i) => u("button", {
					type: "button",
					"aria-label": `${i + 1}`,
					"aria-pressed": i === index,
					onClick: () => setIndex(i)
				}, b.id))
			}) : null
		]
	}), open && !single && targets.length ? u(Shelf, {
		class: "rlc-sto-banner",
		title,
		items: targets,
		championName,
		onOpen
	}) : null] });
}
function Shelf({ title, items, championName, onOpen, class: cls }) {
	if (!items.length) return null;
	return u("section", {
		class: cls ? `rlc-sto-shelf ${cls}` : "rlc-sto-shelf",
		children: [u("h3", { children: title }), u("div", {
			class: "rlc-sto-row",
			children: items.map((i) => u(Tile, {
				item: i,
				wide: true,
				sub: champHint(i, championName.get(i.championId)),
				onOpen
			}, i.key))
		})]
	});
}
function Catalog({ items, config, ownedChampions, championName, onOpen }) {
	const [f, setF] = d({
		...NO_FILTERS,
		kinds: config.start
	});
	const [limit, setLimit] = d(PAGE);
	const set = (patch) => {
		setF({
			...f,
			...patch
		});
		setLimit(PAGE);
	};
	const toggle = (list, v) => list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
	const pool = b(() => items.filter((i) => config.pool.includes(i.kind)), [items, config]);
	const list = b(() => applyFilters(pool, f, ownedChampions, championName), [
		pool,
		f,
		ownedChampions,
		championName
	]);
	const [sorting, setSorting] = d(false);
	const sortBox = T(null);
	return u("div", {
		class: "rlc-sto-cat",
		children: [u("aside", {
			class: "rlc-sto-side",
			children: [
				config.types.length ? u(x, { children: [u("div", {
					class: "rlc-sto-sec",
					children: t("storeType")
				}), config.types.map((k) => u(Check, {
					on: f.kinds.includes(k),
					onClick: () => set({ kinds: toggle(f.kinds, k) }),
					label: t(KIND_LABEL[k])
				}, k))] }) : null,
				config.rarity ? u(x, { children: [u("div", {
					class: "rlc-sto-sec",
					children: t("storeRarity")
				}), RARITIES.map((r) => u(Check, {
					on: f.rarities.includes(r),
					onClick: () => set({ rarities: toggle(f.rarities, r) }),
					label: t(RARITY_LABEL[r])
				}, r))] }) : null,
				u("div", {
					class: "rlc-sto-sec",
					children: t("storePrice")
				}),
				BANDS.map((_, i) => u(Check, {
					on: f.band === i,
					onClick: () => set({ band: f.band === i ? null : i }),
					label: t(BAND_LABEL[i])
				}, i)),
				u("div", {
					class: "rlc-sto-sec",
					children: t("storeShow")
				}),
				u(Check, {
					on: f.sale,
					onClick: () => set({ sale: !f.sale }),
					label: t("storeOnlySale")
				}),
				u(Check, {
					on: f.showOwned,
					onClick: () => set({ showOwned: !f.showOwned }),
					label: t("storeShowOwned")
				}),
				config.champ ? u(Check, {
					on: f.champOwned,
					onClick: () => set({ champOwned: !f.champOwned }),
					label: t("storeChampOwned")
				}) : null
			]
		}), u("div", {
			class: "rlc-sto-main",
			children: [
				u("div", {
					class: "rlc-sto-tools",
					children: [
						u("input", {
							type: "search",
							class: "rlc-sto-search",
							placeholder: t("storeSearch"),
							"aria-label": t("storeSearch"),
							value: f.q,
							onInput: (e) => set({ q: e.target.value })
						}),
						u("div", {
							class: "rlc-pf-gamebox",
							ref: sortBox,
							children: [u("button", {
								type: "button",
								class: "rlc-sto-sort",
								"aria-label": t("storeSort"),
								"aria-haspopup": "listbox",
								"aria-expanded": sorting,
								onClick: () => setSorting((o) => !o),
								children: [t(SORT_LABEL.find(([k]) => k === f.sort)[1]), u("svg", {
									class: "rlc-pf-caret",
									viewBox: "0 0 10 6",
									"aria-hidden": "true",
									children: u("path", { d: "M1 1l4 4 4-4" })
								})]
							}), sorting ? u(PillMenu, {
								box: sortBox,
								options: SORT_LABEL.map(([k, label]) => [k, t(label)]),
								value: f.sort,
								onPick: (sort) => set({ sort }),
								onClose: () => setSorting(false)
							}) : null]
						}),
						u("small", {
							class: "rlc-muted",
							children: new Intl.NumberFormat(locale()).format(list.length)
						})
					]
				}),
				list.length ? u("div", {
					class: "rlc-sto-grid",
					children: list.slice(0, limit).map((i) => u(Tile, {
						item: i,
						onOpen
					}, i.key))
				}) : u("p", {
					class: "rlc-muted",
					children: t("storeEmpty")
				}),
				list.length > limit ? u("button", {
					type: "button",
					class: "rlc-sto-more",
					onClick: () => setLimit(limit + PAGE),
					children: t("storeMore")
				}) : null
			]
		})]
	});
}
function Check({ on, onClick, label }) {
	return u("button", {
		type: "button",
		class: "rlc-sto-ck",
		role: "checkbox",
		"aria-checked": on,
		onClick,
		children: [u("i", {}), label]
	});
}
function YourShop({ offers, onOpen, onRevealed, onRiot }) {
	const canReveal = supports("POST", "/lol-yourshop/v1/offers/{id}/reveal");
	const reveal = useAction(async (id) => {
		await request("POST", `/lol-yourshop/v1/offers/${encodeURIComponent(id)}/reveal`);
		onRevealed();
	});
	return u("div", {
		class: "rlc-sto-ys",
		children: offers.map(({ offer, item }) => offer.revealed ? u("button", {
			type: "button",
			class: "rlc-sto-offer",
			"aria-label": item.name,
			onClick: () => onOpen(item),
			children: [
				item.splash ? u("img", {
					src: item.splash,
					alt: "",
					loading: "lazy",
					decoding: "async"
				}) : null,
				!item.owned && item.rpFull ? u("span", {
					class: "rlc-sto-off",
					children: [
						"-",
						discount(item.rp, item.rpFull),
						"%"
					]
				}) : null,
				u("span", {
					class: "rlc-sto-info",
					children: [
						u("b", { children: item.name }),
						u(Price, { item }),
						u("small", { children: t("storeExpires").replace("{date}", shortDate(offer.expirationDate)) })
					]
				})
			]
		}, offer.id) : u("button", {
			type: "button",
			class: "rlc-sto-offer",
			"data-hidden": "true",
			disabled: reveal.pending,
			onClick: () => canReveal ? reveal.run(offer.id) : onRiot(),
			children: u("span", {
				class: "rlc-sto-info",
				children: [u("b", { children: t("storeHidden") }), u("small", { children: t("storeHiddenHint") })]
			})
		}, offer.id))
	});
}
function Tile({ item, wide = false, sub, onOpen }) {
	const off = item.owned ? 0 : discount(item.rp, item.rpFull);
	const art = wide && !item.contain ? item.splash || item.portrait : item.portrait || item.splash;
	return u("button", {
		type: "button",
		class: "rlc-sto-tile",
		"data-wide": wide ? "true" : void 0,
		"data-contain": item.contain ? "true" : void 0,
		"aria-label": item.name,
		onClick: () => onOpen(item),
		children: [
			art ? u("img", {
				src: art,
				alt: "",
				loading: "lazy",
				decoding: "async"
			}) : null,
			off ? u("span", {
				class: "rlc-sto-off",
				children: [
					"-",
					off,
					"%"
				]
			}) : null,
			u("span", {
				class: "rlc-sto-info",
				children: [
					sub ? u("small", { children: sub }) : null,
					u("b", { children: item.name }),
					u(Price, { item })
				]
			})
		]
	});
}
function Price({ item }) {
	if (item.owned) return u("span", {
		class: "rlc-sto-price",
		children: t("storeOwned")
	});
	const n = new Intl.NumberFormat(locale());
	return u("span", {
		class: "rlc-sto-price",
		children: [item.rp !== null ? u("span", {
			class: "rlc-sto-cost",
			children: [
				u("img", {
					src: RP_ICON,
					alt: t("riotPoints")
				}),
				n.format(item.rp),
				item.rpFull !== null ? u("s", { children: n.format(item.rpFull) }) : null
			]
		}) : null, item.be !== null ? u("span", {
			class: "rlc-sto-cost",
			children: [u("img", {
				src: BE_ICON,
				alt: t("blueEssence")
			}), n.format(item.be)]
		}) : null]
	});
}
function Drawer({ item, championName, onClose, onBuy, onGift, onPreview }) {
	useEscape(onClose);
	const kicker = [
		t(KIND_LABEL[item.kind]),
		item.rarity ? t(RARITY_LABEL[item.rarity]) : "",
		item.kind !== "champion" ? championName ?? "" : ""
	].filter(Boolean).join(" · ");
	const off = item.owned ? 0 : discount(item.rp, item.rpFull);
	return u("div", {
		class: "rlc-sto-drawer",
		role: "dialog",
		"aria-label": item.name,
		children: [
			u("button", {
				type: "button",
				class: "rlc-sto-x",
				"aria-label": t("storeClose"),
				onClick: onClose,
				children: "✕"
			}),
			u("div", {
				class: "rlc-sto-sp",
				"data-contain": item.contain && !(item.kind === "chroma" && item.splash !== item.portrait) ? "true" : void 0,
				children: [
					item.splash ? u(Crossfade, { src: item.splash }) : null,
					item.kind === "chroma" && item.portrait && item.splash !== item.portrait ? u("img", {
						class: "rlc-sto-model",
						src: item.portrait,
						alt: ""
					}, item.key) : null,
					hasPreview(item) ? u("button", {
						type: "button",
						class: "rlc-sto-preview",
						onClick: onPreview,
						children: t("pvPreview")
					}) : null
				]
			}),
			u("div", {
				class: "rlc-sto-in",
				children: [
					u("small", {
						class: "rlc-muted",
						children: kicker
					}),
					u("h2", { children: item.name }),
					item.description ? u("p", {
						class: "rlc-sto-desc",
						children: item.description
					}) : null,
					item.owned ? u("p", {
						class: "rlc-sto-big",
						children: t("storeYouOwn")
					}) : u("div", {
						class: "rlc-sto-big",
						children: [u(Price, { item }), off ? u("span", {
							class: "rlc-sto-off",
							"data-inline": "true",
							children: [
								"-",
								off,
								"%"
							]
						}) : null]
					}),
					item.saleEnd && !item.owned ? u("small", {
						class: "rlc-muted",
						children: t(item.yourShop ? "storeExpires" : "storeSaleEnds").replace("{date}", shortDate(item.saleEnd))
					}) : null,
					u("div", {
						class: "rlc-sto-buy",
						children: [u("button", {
							type: "button",
							class: "rlc-sto-cta",
							disabled: item.owned,
							onClick: onBuy,
							children: t("storeBuy")
						}), u("button", {
							type: "button",
							class: "rlc-sto-gift",
							onClick: onGift,
							children: t("storeGift")
						})]
					}),
					u("small", {
						class: "rlc-muted",
						children: t("storeBuyHint")
					})
				]
			})
		]
	});
}
var TABS, KIND_LABEL, RARITY_LABEL, BAND_LABEL, SORT_LABEL, CATALOG, RP_ICON, BE_ICON, PAGE, STORE_REFRESH_MS, skinMeta, shortDate, champHint, bannerTitle, hasPreview;
function init_Store() {
	return (init_Store = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_Wallet();
		init_Crossfade();
		init_PillMenu();
		init_SkinPreview();
		init_useEscape();
		init_data$1();
		init_data();
		init_capabilities();
		init_request();
		init_useAction();
		init_purchase();
		init_RiotStore();
		init_jsxRuntime();
		TABS = [
			["featured", "storeFeatured"],
			["champions", "storeChampions"],
			["skins", "storeSkins"],
			["accessories", "storeAccessories"],
			["loot", "storeLoot"],
			["yourshop", "storeYourShop"]
		];
		KIND_LABEL = {
			champion: "storeKindChampion",
			skin: "storeKindSkin",
			chroma: "storeKindChroma",
			bundle: "storeKindBundle",
			icon: "storeKindIcon",
			ward: "storeKindWard",
			emote: "storeKindEmote",
			loot: "storeKindLoot"
		};
		RARITY_LABEL = {
			epic: "storeRarityEpic",
			legendary: "storeRarityLegendary",
			mythic: "storeRarityMythic",
			ultimate: "storeRarityUltimate",
			transcendent: "storeRarityTranscendent",
			exalted: "storeRarityExalted"
		};
		BAND_LABEL = [
			"storeBand1",
			"storeBand2",
			"storeBand3",
			"storeBand4"
		];
		SORT_LABEL = [
			["recent", "storeSortRecent"],
			["priceAsc", "storeSortPriceAsc"],
			["priceDesc", "storeSortPriceDesc"],
			["name", "storeSortName"]
		];
		CATALOG = {
			champions: {
				pool: ["champion"],
				types: [],
				start: [],
				rarity: false,
				champ: false
			},
			skins: {
				pool: [
					"skin",
					"chroma",
					"bundle"
				],
				types: [
					"skin",
					"chroma",
					"bundle"
				],
				start: ["skin"],
				rarity: true,
				champ: true
			},
			accessories: {
				pool: [
					"icon",
					"ward",
					"emote"
				],
				types: [
					"icon",
					"ward",
					"emote"
				],
				start: [],
				rarity: false,
				champ: false
			},
			loot: {
				pool: ["loot"],
				types: [],
				start: [],
				rarity: false,
				champ: false
			}
		};
		RP_ICON = "/fe/lol-static-assets/images/icon-rp-72.png";
		BE_ICON = "/fe/lol-static-assets/images/icon-be-150.png";
		PAGE = 120;
		STORE_REFRESH_MS = 600;
		skinMeta = null;
		shortDate = (iso) => new Date(iso).toLocaleDateString(locale(), {
			day: "2-digit",
			month: "short"
		});
		champHint = (item, champ) => champ && item.kind !== "champion" && !fold(item.name).includes(fold(champ)) ? champ : "";
		bannerTitle = (b) => (b.title ?? "").replace(/^\d+\.\d+\s+/, "");
		hasPreview = (item) => item.championId > 0 && (item.kind === "skin" || item.kind === "chroma" || item.kind === "champion");
	})))();
}

init_Store();
export { Store };