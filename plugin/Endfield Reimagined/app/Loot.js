import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { S as init_preact, c as y, f as T, h as init_hooks, l as A, m as d, n as u, o as init_signals_core_module, p as b, r as init_signals_module, t as init_jsxRuntime, w as x } from "./vendor.js";
import { d as request, l as LcuError, u as init_request } from "./lcu.js";
import { F as init_useAction, I as useAction, O as init_useEscape, c as init_MediaBackground, i as init_Reveal, k as useEscape, l as isVideo, r as Reveal } from "./ui.js";
import { i as getJson, o as init_data } from "./screens-profile.js";
import { I as openStoreChampion, P as init_nav, Q as sfxVolume, R as Confirm, q as init_sound, z as init_Confirm } from "./shell.js";
import { a as loadCaseContents, i as init_contents, n as SKIN_ODDS, o as sampleContents, r as caseOdds, t as HEXTECH_ODDS } from "./contents.js";

function useLoad(load, url, rev = 0) {
	const [value, setValue] = d(void 0);
	const last = T(url);
	A(() => {
		if (last.current !== url) setValue(void 0);
		last.current = url;
		if (!url) return setValue(null);
		let live = true;
		load(url).then((v) => live && setValue(v));
		return () => void (live = false);
	}, [url, rev]);
	return value;
}
function useInstanceDetails(load, ids) {
	const unique = [...new Set(ids)].sort();
	const keys = useLoad(load, unique.length ? `/lol-store/v1/itemKeysFromInstanceIds?instanceIds=${encodeURIComponent(JSON.stringify(unique))}` : null);
	const keyList = keys ? Object.values(keys) : [];
	const details = useLoad(load, keyList.length ? detailsUrl(keyList) : null);
	return (id) => {
		const k = keys?.[id];
		return (Array.isArray(details) ? details : []).find((d) => d.item?.itemInstanceId === id || k && d.item?.itemId === k.itemId && d.item.inventoryType === k.inventoryType);
	};
}
async function waitPurchase(load, url, timeoutMs = 15e3, stepMs = 500) {
	const end = Date.now() + timeoutMs;
	for (;;) {
		const p = await load(url);
		if (p?.status === "Success") return p;
		if (p?.status === "Failure") throw new Error("purchase failed");
		if (Date.now() >= end) throw new Error("purchase timeout");
		await new Promise((r) => setTimeout(r, stepMs));
	}
}
function timeLeft(endMs, now = Date.now()) {
	const min = Math.floor((endMs - now) / 6e4);
	if (min <= 0) return null;
	const d = Math.floor(min / 1440);
	const h = Math.floor(min % 1440 / 60);
	if (d) return `${d} d ${h} h`;
	return h ? `${h} h ${min % 60} min` : `${min} min`;
}
function MythicWallet({ wallet, sparks = false }) {
	const n = new Intl.NumberFormat(locale());
	return u("div", {
		class: "rlc-lt-wallet",
		children: [u("span", {
			title: t("lootMythicEssence"),
			children: [
				u("img", {
					src: "/lol-game-data/assets/ASSETS/Loot/Mythic_Essence_490px.png",
					alt: ""
				}),
				u("b", { children: n.format(wallet?.lol_mythic_essence ?? 0) }),
				u("small", { children: t("lootMythicEssence") })
			]
		}), sparks ? u("span", {
			title: t("lootAncientSparks"),
			children: [
				u("img", {
					src: "/fe/lol-static-assets/images/currency/icons/ancient_spark.svg",
					alt: ""
				}),
				u("b", { children: n.format(wallet?.lol_blessing_token ?? 0) }),
				u("small", { children: t("lootAncientSparks") })
			]
		}) : null]
	});
}
function sparkOffer(entry, limits) {
	const pay = entry?.purchaseUnits?.[0]?.paymentOptions?.[0]?.payments?.[0];
	if (pay?.name !== "RP" || !pay.finalDelta) return null;
	const rule = entry?.purchaseLimits?.[0];
	const left = (rule?.ruleId ? limits?.[rule.ruleId]?.availableTokens : void 0) ?? rule?.remaining ?? 0;
	return {
		price: pay.finalDelta,
		left
	};
}
function Sanctum({ load = getJson, initialBanner = null }) {
	const [rev, setRev] = d(0);
	const banners = useLoad(load, "/lol-sanctum/v1/banners", rev);
	const selected = useLoad(load, "/lol-sanctum/v1/banners/selected/id");
	const wallet = useLoad(load, "/lol-inventory/v1/wallet/0", rev);
	const list = (Array.isArray(banners) ? banners : []).filter((b) => !b.endDate || b.endDate * 1e3 > Date.now());
	const skinKeys = list.filter((b) => b.bannerSkin?.id).map((b) => ({
		inventoryType: "CHAMPION_SKIN",
		itemId: b.bannerSkin.id
	}));
	const details = useLoad(load, skinKeys.length ? detailsUrl(skinKeys) : null);
	const [chosen, setChosen] = d(initialBanner);
	const banner = list.find((b) => b.id === chosen) ?? list.find((b) => b.id === selected) ?? list[0];
	const odds = useLoad(load, banner ? `/lol-sanctum/v1/banners/${encodeURIComponent(banner.id)}/odds` : null);
	const [confirm, setConfirm] = d(null);
	const [result, setResult] = d(null);
	const [error, setError] = d(null);
	const offer = sparkOffer(useLoad(load, banner ? `/lol-sanctum/v1/banners/${encodeURIComponent(banner.id)}/token-catalog-entry` : null), useLoad(load, "/lol-sanctum/v1/velocity-limits", rev));
	const [packs, setPacks] = d(false);
	const [sparkConfirm, setSparkConfirm] = d(null);
	const [sparkDone, setSparkDone] = d(null);
	const buySparks = useAction(async (quantity, bannerId) => {
		setSparkDone(null);
		try {
			const id = await request("POST", "/lol-sanctum/v1/purchase/token", {
				quantity,
				bannerId
			});
			if (!id) throw new Error("no purchase id");
			await waitPurchase(load, `/lol-sanctum/v1/purchases/${encodeURIComponent(id)}`);
			setSparkDone({
				ok: true,
				text: fill(t("lootSparkBought"), { cost: sparksText(quantity) })
			});
		} catch {
			setSparkDone({
				ok: false,
				text: t("lootSparkBuyError")
			});
		} finally {
			setRev((r) => r + 1);
		}
	});
	const roll = useAction(async (quantity, bannerId) => {
		setError(null);
		try {
			const id = await request("POST", "/lol-sanctum/v1/purchase/roll", {
				quantity,
				bannerId
			});
			if (!id) throw new Error("no purchase id");
			const done = await waitPurchase(load, `/lol-sanctum/v1/purchases/${encodeURIComponent(id)}`);
			const map = odds?.nodeIdToDropDetailsMap ?? {};
			setResult((done.rollResultNodeIds ?? []).map((n) => map[n]).filter((d) => !!d));
		} catch {
			setError(t("lootRollError"));
		} finally {
			setRev((r) => r + 1);
		}
	});
	if (banners === void 0) return u("p", {
		class: "rlc-muted rlc-lt-empty",
		children: t("lootLoading")
	});
	if (!banner) return u("div", {
		class: "rlc-lt-sanctum",
		children: u("p", {
			class: "rlc-muted rlc-lt-empty",
			children: t("lootSanctumEmpty")
		})
	});
	const skin = (b) => (Array.isArray(details) ? details : []).find((d) => d.item?.itemId === b.bannerSkin?.id);
	const name = (b) => skin(b)?.item?.name ?? "";
	const still = (b) => {
		const tex = b.bannerBackgroundTexture;
		return tex && !isVideo(tex) ? tex : skin(b)?.assets?.splashPath || skin(b)?.assets?.tilePath;
	};
	const motion = banner.bannerBackgroundTexture && isVideo(banner.bannerBackgroundTexture) ? banner.bannerBackgroundTexture : null;
	const art = still(banner);
	const left = banner.chasePityThreshold ? Math.max(0, banner.chasePityThreshold - (banner.pityCounter?.amount ?? 0)) : null;
	const end = banner.endDate ? endsIn(banner.endDate * 1e3) : null;
	const sparks = wallet?.lol_blessing_token ?? 0;
	const rp = wallet?.RP ?? 0;
	const n = new Intl.NumberFormat(locale());
	return u("div", {
		class: "rlc-lt-sanctum",
		children: [
			u("div", {
				class: "rlc-lt-hero",
				style: art ? { backgroundImage: `url("${art}")` } : void 0,
				children: [
					motion ? u(HeroVideo, {
						src: motion,
						poster: art
					}, motion) : null,
					u("div", {
						class: "rlc-lt-hero-in",
						children: [
							u("small", {
								class: "rlc-lt-rarity",
								"data-rarity": "mythic",
								children: t("lootTabSanctum")
							}),
							u("h2", { children: name(banner) }),
							end ? u("p", {
								class: "rlc-lt-timer",
								children: end
							}) : null,
							left !== null ? u("p", {
								class: "rlc-lt-pity",
								children: left > 1 ? t("lootPity").replace("{n}", String(left)) : t("lootPityNext")
							}) : null,
							u("div", {
								class: "rlc-lt-rolls",
								children: ROLLS.map((q) => {
									const short = sparks < q;
									return u("button", {
										type: "button",
										class: "rlc-button rlc-lt-roll",
										"data-variant": q === 10 ? "primary" : void 0,
										disabled: short || !odds || roll.pending || buySparks.pending,
										title: short ? t("lootRollShort") : void 0,
										onClick: () => setConfirm(q),
										children: [u("span", { children: roll.pending ? t("lootRolling") : fill(t("lootRoll"), { n: q }) }), u("small", { children: [u("img", {
											src: "/fe/lol-static-assets/images/currency/icons/ancient_spark.svg",
											alt: ""
										}), sparksText(q)] })]
									}, q);
								})
							}),
							error ? u("p", {
								class: "rlc-lt-error",
								role: "alert",
								children: error
							}) : null
						]
					}),
					u("div", {
						class: "rlc-lt-hero-side",
						children: [u(MythicWallet, {
							wallet,
							sparks: true
						}), offer ? u("button", {
							type: "button",
							class: "rlc-button rlc-lt-sparkbuy",
							disabled: buySparks.pending || roll.pending || offer.left <= 0,
							title: offer.left <= 0 ? t("lootSparkLimit") : void 0,
							onClick: () => setPacks(true),
							children: [u("img", {
								src: SPARK_ICON,
								alt: ""
							}), buySparks.pending ? t("lootBuying") : t("lootSparkBuy")]
						}) : null]
					})
				]
			}),
			list.length > 1 ? u("div", {
				class: "rlc-lt-banners",
				children: list.map((b) => u("button", {
					type: "button",
					"aria-pressed": b === banner,
					"aria-label": name(b) || t("lootTabSanctum"),
					disabled: roll.pending,
					onClick: () => setChosen(b.id),
					style: still(b) ? { backgroundImage: `url("${still(b)}")` } : void 0,
					children: u("span", { children: name(b) })
				}, b.id))
			}) : null,
			sparkDone ? u("p", {
				class: sparkDone.ok ? "rlc-lt-done" : "rlc-lt-error",
				role: sparkDone.ok ? "status" : "alert",
				children: sparkDone.text
			}) : null,
			packs && offer ? u(SparkPacks, {
				offer,
				rp,
				onPick: (q) => {
					setPacks(false);
					setSparkConfirm(q);
				},
				onClose: () => setPacks(false)
			}) : null,
			sparkConfirm !== null && offer ? u(Confirm, {
				message: fill(t("lootSparkConfirm"), {
					cost: sparksText(sparkConfirm),
					price: n.format(sparkConfirm * offer.price),
					before: n.format(rp),
					after: n.format(rp - sparkConfirm * offer.price)
				}),
				confirmLabel: t("lootBuy"),
				onConfirm: () => {
					buySparks.run(sparkConfirm, banner.id);
					setSparkConfirm(null);
				},
				onCancel: () => setSparkConfirm(null)
			}) : null,
			confirm !== null ? u(Confirm, {
				message: fill(t("lootRollConfirm"), {
					n: confirm,
					banner: name(banner) || t("lootTabSanctum"),
					cost: sparksText(confirm),
					before: n.format(sparks),
					after: n.format(sparks - confirm)
				}),
				confirmLabel: fill(t("lootRoll"), { n: confirm }),
				onConfirm: () => {
					roll.run(confirm, banner.id);
					setConfirm(null);
				},
				onCancel: () => setConfirm(null)
			}) : null,
			result ? u(RollResults, {
				load,
				drops: result,
				onClose: () => setResult(null)
			}) : null
		]
	});
}
function HeroVideo({ src, poster }) {
	const ref = T(null);
	const [failed, setFailed] = d(false);
	A(() => {
		ref.current?.play().catch(() => {});
	}, [src]);
	if (failed) return null;
	return u("video", {
		ref,
		class: "rlc-lt-hero-video",
		src,
		poster,
		autoplay: true,
		muted: true,
		loop: true,
		playsInline: true,
		preload: "auto",
		"aria-hidden": "true",
		onError: () => setFailed(true)
	});
}
function SparkPacks({ offer, rp, onPick, onClose }) {
	useEscape(onClose);
	const n = new Intl.NumberFormat(locale());
	const packs = SPARK_PACKS.filter((q) => q <= offer.left);
	return u("div", {
		class: "rlc-veil",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t("lootSparkBuy"),
		children: u("div", {
			class: "rlc-dialog rlc-lt-packs",
			children: [
				u("h2", { children: t("lootSparkBuy") }),
				u("p", {
					class: "rlc-lt-packs-info",
					children: [u("span", { children: [u("img", {
						src: RP_ICON,
						alt: ""
					}), fill(t("lootSparkRp"), { rp: n.format(rp) })] }), u("small", { children: fill(t("lootSparkLeft"), { n: n.format(offer.left) }) })]
				}),
				u("div", {
					class: "rlc-lt-pack-list",
					children: packs.map((q) => {
						const cost = q * offer.price;
						const short = cost > rp;
						return u("button", {
							type: "button",
							class: "rlc-lt-pack",
							disabled: short,
							title: short ? t("lootRpShort") : void 0,
							onClick: () => onPick(q),
							children: [u("span", { children: [u("img", {
								src: SPARK_ICON,
								alt: ""
							}), sparksText(q)] }), u("b", { children: [u("img", {
								src: RP_ICON,
								alt: ""
							}), n.format(cost)] })]
						}, q);
					})
				}),
				packs.length && packs[0] * offer.price > rp ? u("p", {
					class: "rlc-lt-error",
					children: t("lootRpShort")
				}) : null,
				u("div", {
					class: "rlc-dialog-actions",
					children: u("button", {
						type: "button",
						class: "rlc-button",
						onClick: onClose,
						children: t("cancel")
					})
				})
			]
		})
	});
}
function RollResults({ load, drops, onClose }) {
	const detail = useInstanceDetails(load, drops.filter((d) => d.type !== "CURRENCY").map((d) => d.itemInstanceId));
	const n = new Intl.NumberFormat(locale());
	const items = drops.map((d) => {
		const essence = d.itemInstanceId === MYTHIC_ESSENCE_ID;
		const c = essence ? void 0 : detail(d.itemInstanceId);
		const art = essence ? "/fe/lol-static-assets/images/currency/tokens/mythic_essence.png" : c?.assets?.tilePath || c?.item?.tilePath || c?.assets?.iconPath || c?.item?.imagePath;
		return essence ? {
			name: `${n.format(d.quantity)} ${t("lootMythicEssence")}`,
			art
		} : {
			name: c?.item?.name || t("lootItem"),
			art,
			count: d.quantity,
			chase: d.isChaseItem
		};
	});
	return u(Reveal, {
		title: t("lootRollResults"),
		items,
		onClose
	});
}
var MYTHIC_ESSENCE_ID, detailsUrl, endsIn, fill, ROLLS, sparksText, SPARK_PACKS, RP_ICON, SPARK_ICON;
function init_Sanctum() {
	return (init_Sanctum = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_Confirm();
		init_useAction();
		init_useEscape();
		init_MediaBackground();
		init_Reveal();
		init_data();
		init_jsxRuntime();
		MYTHIC_ESSENCE_ID = "8ce03930-7079-5e3f-a49b-d4721b00dbb3";
		detailsUrl = (keys) => `/lol-catalog/v1/items-list-details?catalogItemsKeys=${encodeURIComponent(JSON.stringify(keys))}`;
		endsIn = (endMs) => {
			const left = timeLeft(endMs);
			return left ? t("lootEndsIn").replace("{t}", left) : null;
		};
		fill = (text, values) => text.replace(/\{(\w+)\}/g, (m, k) => k in values ? String(values[k]) : m);
		ROLLS = [1, 10];
		sparksText = (n) => n === 1 ? t("lootSpark1") : fill(t("lootSparksN"), { n });
		SPARK_PACKS = [
			1,
			5,
			10,
			20,
			50
		];
		RP_ICON = "/fe/lol-static-assets/images/icon-rp-72.png";
		SPARK_ICON = "/fe/lol-static-assets/images/currency/icons/ancient_spark.svg";
	})))();
}

function rotationOf(s, entryId) {
	if (!isMythic(s)) return null;
	const front = s.displayMetadata?.shoppefront;
	const cat = entryId && front?.dataByCatalogEntry?.[entryId]?.categories?.[0] || front?.categories?.[0];
	return cat === "BIWEEKLY" || cat === "WEEKLY" || cat === "DAILY" ? cat : "FEATURED";
}
function mythicTiles(stores, now = Date.now()) {
	const seen = new Set();
	const out = [];
	for (const s of stores) {
		if (!isMythic(s)) continue;
		if (s.startTime && Date.parse(s.startTime) > now || s.endTime && Date.parse(s.endTime) <= now) continue;
		for (const e of s.catalogEntries ?? []) {
			const rotation = rotationOf(s, e.id);
			const unit = e.purchaseUnits?.[0];
			const f = unit?.fulfillment;
			if (!f?.itemId || seen.has(`${rotation}:${f.itemId}`)) continue;
			if (e.endTime && Date.parse(e.endTime) <= now) continue;
			seen.add(`${rotation}:${f.itemId}`);
			const option = unit?.paymentOptions?.find((o) => o.payments?.[0]?.name === "lol_mythic_essence");
			const end = e.endTime ?? s.endTime;
			out.push({
				key: e.id,
				storeId: s.id,
				payKey: option?.key && !e.prerequisites?.length ? option.key : null,
				quantity: f.delta ?? 1,
				instanceId: f.itemId,
				rotation,
				kind: KIND_BY_TYPE_ID[f.itemTypeId ?? ""] ?? "other",
				fallbackName: f.name ?? "",
				price: option?.payments?.[0]?.finalDelta ?? null,
				owned: (f.ownedQuantity ?? 0) >= (f.maxQuantity ?? 1),
				limitRule: e.purchaseLimits?.[0]?.ruleId ?? null,
				endMs: end ? Date.parse(end) : null
			});
		}
	}
	return out;
}
function MythicShop({ load = getJson }) {
	const [rotation, setRotation] = d("FEATURED");
	const [kind, setKind] = d(null);
	const [rev, setRev] = d(0);
	const stores = useLoad(load, MYTHIC_STORES_URL, rev);
	const wallet = useLoad(load, "/lol-inventory/v1/wallet/0", rev);
	const velocity = useLoad(load, "/lol-shoppefront/v1/velocity", rev);
	const tiles = mythicTiles(Array.isArray(stores) ? stores : []);
	const detail = useInstanceDetails(load, tiles.map((x) => x.instanceId));
	const [confirm, setConfirm] = d(null);
	const [done, setDone] = d(null);
	const [failed, setFailed] = d({});
	const n = new Intl.NumberFormat(locale());
	const essence = wallet?.lol_mythic_essence ?? 0;
	const inRotation = tiles.filter((x) => x.rotation === rotation);
	const kinds = KINDS.filter(([k]) => inRotation.some((x) => x.kind === k));
	const shown = inRotation.filter((x) => !kind || x.kind === kind);
	const buy = useAction(async (tile, name) => {
		setDone(null);
		setFailed(({ [tile.key]: _, ...rest }) => rest);
		try {
			const id = await request("POST", "/lol-shoppefront/v1/bulk-purchases", purchaseBody(tile));
			if (!id) throw new Error("no purchase id");
			await waitPurchase(load, `/lol-shoppefront/v1/purchases/${encodeURIComponent(id)}`, 11e3);
			setDone({
				ok: true,
				text: fill(t("lootBuyDone"), { item: name })
			});
		} catch (e) {
			setFailed((f) => ({
				...f,
				[tile.key]: e instanceof LcuError ? e.message : t("lootBuyFailed")
			}));
			setDone({
				ok: false,
				text: t("lootBuyError")
			});
		} finally {
			setRev((r) => r + 1);
		}
	});
	return u("div", {
		class: "rlc-lt-mythic",
		children: [
			u("div", {
				class: "rlc-lt-mythic-top",
				children: [u("nav", {
					class: "rlc-lt-subtabs",
					"aria-label": t("lootTabMythic"),
					children: ROTATIONS.map(([r, label]) => u("button", {
						type: "button",
						"aria-pressed": rotation === r,
						onClick: () => {
							setRotation(r);
							setKind(null);
						},
						children: [
							t(label),
							" ",
							u("small", { children: tiles.filter((x) => x.rotation === r).length })
						]
					}, r))
				}), u(MythicWallet, { wallet })]
			}),
			kinds.length > 1 ? u("nav", {
				class: "rlc-lt-kinds",
				children: [u("button", {
					type: "button",
					"aria-pressed": !kind,
					onClick: () => setKind(null),
					children: t("lootAll")
				}), kinds.map(([k, label]) => u("button", {
					type: "button",
					"aria-pressed": kind === k,
					onClick: () => setKind(k),
					children: [
						t(label),
						" ",
						u("small", { children: inRotation.filter((x) => x.kind === k).length })
					]
				}, k))]
			}) : null,
			done ? u("p", {
				class: done.ok ? "rlc-lt-done" : "rlc-lt-error",
				role: done.ok ? "status" : "alert",
				children: done.text
			}) : null,
			stores === void 0 ? u("p", {
				class: "rlc-muted rlc-lt-empty",
				children: t("lootLoading")
			}) : shown.length ? u("div", {
				class: "rlc-lt-shop",
				children: shown.map((x) => {
					const d = detail(x.instanceId);
					const name = d?.item?.name || x.fallbackName;
					const art = d?.assets?.tilePath || d?.item?.tilePath || d?.assets?.iconPath || d?.item?.imagePath;
					const owned = x.owned || d?.item?.owned === true;
					const limited = !!x.limitRule && velocity?.[x.limitRule]?.availableTokens === 0;
					const end = x.endMs ? endsIn(x.endMs) : null;
					const short = x.price !== null && essence < x.price;
					const error = failed[x.key];
					return u("article", {
						class: "rlc-lt-offer",
						"data-owned": owned ? "true" : void 0,
						"data-kind": x.kind,
						children: [u("div", {
							class: "rlc-lt-offer-art",
							style: art ? { backgroundImage: `url("${art}")` } : void 0
						}), u("div", {
							class: "rlc-lt-offer-in",
							children: [
								u("b", {
									title: name,
									children: name
								}),
								end ? u("small", { children: end }) : null,
								u("span", {
									class: "rlc-lt-price",
									children: owned ? t("lootOwned") : limited ? t("lootBuyLimit") : x.price !== null ? `${n.format(x.price)} ${t("lootMythicShort")}` : ""
								}),
								error ? u("small", {
									class: "rlc-lt-offer-error",
									role: "alert",
									children: error
								}) : null,
								!owned && !limited && x.price !== null && x.payKey ? u("button", {
									type: "button",
									class: "rlc-button rlc-lt-buy",
									disabled: short || buy.pending,
									onClick: () => setConfirm({
										tile: x,
										name
									}),
									children: buy.pending ? t("lootBuying") : short ? t("lootBuyShort") : t("lootBuy")
								}) : null
							]
						})]
					}, x.key);
				})
			}) : u("p", {
				class: "rlc-muted rlc-lt-empty",
				children: t("lootMythicEmpty")
			}),
			confirm ? u(Confirm, {
				message: fill(t("lootBuyConfirm"), {
					item: confirm.name,
					price: n.format(confirm.tile.price ?? 0),
					before: n.format(essence),
					after: n.format(essence - (confirm.tile.price ?? 0))
				}),
				confirmLabel: t("lootBuy"),
				onConfirm: () => {
					buy.run(confirm.tile, confirm.name);
					setConfirm(null);
				},
				onCancel: () => setConfirm(null)
			}) : null
		]
	});
}
var ROTATIONS, MYTHIC_STORES_URL, KIND_BY_TYPE_ID, KINDS, isMythic, purchaseBody;
function init_MythicShop() {
	return (init_MythicShop = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_Confirm();
		init_useAction();
		init_data();
		init_Sanctum();
		init_jsxRuntime();
		ROTATIONS = [
			["FEATURED", "lootFeatured"],
			["BIWEEKLY", "lootBiweekly"],
			["WEEKLY", "lootWeekly"],
			["DAILY", "lootDaily"]
		];
		MYTHIC_STORES_URL = "/lol-shoppefront/v1/stores/MYTHIC_SHOP";
		KIND_BY_TYPE_ID = {
			"d620ae7b-cf87-496c-96c5-893c99dc2791": "skin",
			"5cee03fb-af16-4bc9-89f7-064b49e1233f": "emote",
			"bb69c4a5-35a6-423c-a61a-a1eb4ca1aae7": "icon"
		};
		KINDS = [
			["skin", "lootKindSkins"],
			["emote", "lootKindEmotes"],
			["icon", "lootKindIcons"],
			["other", "lootKindOther"]
		];
		isMythic = (s) => s.displayMetadata?.shoppefront?.id === "MYTHIC_SHOP" || s.name.startsWith("MYTHIC_SHOPPE");
		purchaseBody = (x) => ({
			purchaseItems: [{
				catalogEntryId: x.key,
				paymentOptions: [x.payKey],
				quantity: x.quantity,
				storeId: x.storeId
			}],
			purchaseTimeOut: 1e4
		});
	})))();
}

function rarityLabel(r) {
	const hit = RARITY.find(([k]) => k === rarityKey(r));
	return hit ? t(hit[1]) : null;
}
function loadLootStrings() {
	if (stringsAsked) return;
	stringsAsked = true;
	fetch("/fe/lol-loot/trans.json").then((r) => r.ok ? r.json() : null).then((v) => {
		if (v && typeof v === "object") lootStrings.value = Object.fromEntries(Object.entries(v).filter((e) => typeof e[1] === "string").map(([k, x]) => [k.toLowerCase(), x]));
	}).catch(() => stringsAsked = false);
}
function lootName(l) {
	if (l.localizedName) return l.localizedName;
	if (l.itemDesc) return l.itemDesc;
	const fromClient = clientText("name", l.lootId);
	if (fromClient) return fromClient;
	const material = MATERIAL[l.lootId];
	return material ? t(material) : t("lootItem");
}
function actionLabel(m) {
	if (!ACTION[m.actionType]) return m.recipeContextMenuAction || m.actionType;
	const base = t(ACTION[m.actionType]);
	const q = m.essenceQuantity ?? 0;
	if (!q) return base;
	const unit = ESSENCE[m.essenceType] ? ` ${t(ESSENCE[m.essenceType])}` : "";
	return `${base} (${q > 0 ? "+" : "−"}${Math.abs(q)}${unit})`;
}
function lootGroup(l) {
	const c = String(l.displayCategories ?? "").toUpperCase();
	if (l.type === "CHEST") return "chests";
	if (c.includes("ETERNAL")) return "eternals";
	if (c.includes("WARD")) return "wards";
	if (c.includes("ICON")) return "icons";
	if (c.includes("EMOTE")) return "emotes";
	if (c.includes("CHAMPION")) return "champions";
	if (c.includes("SKIN")) return "skins";
	return "materials";
}
function sortLoot(list, sort) {
	const byName = (a, b) => lootName(a).localeCompare(lootName(b), locale());
	return [...list].sort((a, b) => (sort === "value" ? (b.value ?? 0) - (a.value ?? 0) : sort === "rarity" ? rarityRank(b.rarity) - rarityRank(a.rarity) : 0) || byName(a, b));
}
function Loot({ lcu, tab: start = "craft", bannerId = null }) {
	const [tab, setTab] = d(start);
	return u("div", {
		class: "rlc-loot",
		children: [u("nav", {
			class: "rlc-lt-tabs",
			children: TABS.map(([id, label]) => u("button", {
				type: "button",
				"aria-pressed": tab === id,
				onClick: () => setTab(id),
				children: t(label)
			}, id))
		}), tab === "craft" ? u(Craft, { lcu }) : tab === "sanctum" ? u(Sanctum, { initialBanner: bannerId }) : u(MythicShop, {})]
	});
}
function Craft({ lcu }) {
	const [group, setGroup] = d("all");
	const [query, setQuery] = d("");
	const [sort, setSort] = d("name");
	const [focusId, setFocusId] = d(null);
	const [confirm, setConfirm] = d(null);
	const [reroll, setReroll] = d(null);
	const [reveal, setReveal] = d(null);
	const [bulk, setBulk] = d(false);
	A(loadLootStrings, []);
	A(loadCaseContents, []);
	const menus = b(() => new Map(), [lcu.loot.value]);
	const raw = lcu.loot.value.data ?? [];
	const all = raw.filter((l) => l.lootId && l.type !== "CURRENCY" && l.count > 0);
	const q = query.trim().toLocaleLowerCase(locale());
	const shown = sortLoot(all.filter((l) => (group === "all" || lootGroup(l) === group) && (!q || lootName(l).toLocaleLowerCase(locale()).includes(q))), sort);
	const sections = GROUPS.map(([g, label]) => ({
		g,
		label,
		items: shown.filter((l) => lootGroup(l) === g)
	})).filter((s) => s.items.length);
	const focus = shown.find((l) => l.lootId === focusId) ?? sections[0]?.items[0];
	const n = new Intl.NumberFormat(locale());
	const count = (g) => all.filter((l) => g === "all" || lootGroup(l) === g).length;
	const craft = useAction(async (menu, ids, repeat = 1, from) => {
		const [result, odds] = await Promise.all([request("POST", `/lol-loot/v1/recipes/${encodeURIComponent(menu.name)}/craft?repeat=${repeat}`, ids), menu.actionType === "OPEN" ? caseOdds(menu.name) : null]);
		if (menu.actionType === "OPEN" || result?.added?.length || result?.redeemed?.length) setReveal({
			items: revealItems(result),
			chest: menu.actionType === "OPEN" ? from?.tilePath : void 0,
			play: revealGame(menu.actionType, ids, raw, sfxVolume(lcu.audioSettings.value.data?.data), from ? lootName(from) : void 0, odds)
		});
		await Promise.all([
			lcu.loot.refresh(),
			lcu.orangeEssence.refresh(),
			lcu.wallet.refresh()
		]).catch(() => {});
	});
	const orange = raw.find((l) => l.lootId === "CURRENCY_cosmetic")?.count ?? lcu.orangeEssence.value.data?.count ?? 0;
	const balance = (id) => {
		if (id === "CURRENCY_champion") return lcu.wallet.value.data?.lol_blue_essence ?? raw.find((l) => l.lootId === id)?.count ?? null;
		if (id === "CURRENCY_cosmetic") return orange;
		return raw.find((l) => l.lootId === id)?.count ?? 0;
	};
	const keys = raw.find((l) => l.lootId === "MATERIAL_key");
	const fragments = raw.find((l) => l.lootId === "MATERIAL_key_fragment");
	const mythic = raw.find((l) => l.lootId === "CURRENCY_mythic");
	const chests = all.filter((l) => l.type === "CHEST");
	const chestCount = chests.reduce((s, l) => s + l.count, 0);
	return u("div", {
		class: "rlc-lt-craft",
		children: [
			u("aside", {
				class: "rlc-lt-rail",
				children: [["all", "lootAll"], ...GROUPS].map(([g, label]) => u("button", {
					type: "button",
					"aria-pressed": group === g,
					onClick: () => setGroup(g),
					children: [u("span", { children: t(label) }), u("small", { children: count(g) })]
				}, g))
			}),
			u("section", {
				class: "rlc-lt-main",
				children: [u("div", {
					class: "rlc-lt-tools",
					children: [
						u("input", {
							type: "search",
							class: "rlc-lt-search",
							placeholder: t("lootSearch"),
							"aria-label": t("lootSearch"),
							value: query,
							onInput: (e) => setQuery(e.currentTarget.value)
						}),
						u("label", {
							class: "rlc-lt-sort",
							children: [u("span", { children: t("lootSort") }), u("select", {
								value: sort,
								onChange: (e) => setSort(e.currentTarget.value),
								children: SORTS.map(([s, label]) => u("option", {
									value: s,
									children: t(label)
								}, s))
							})]
						}),
						u("button", {
							type: "button",
							class: "rlc-button",
							"data-variant": "pill",
							disabled: !all.some(canDisenchant) || craft.pending,
							onClick: () => setBulk(true),
							children: t("lootBulk")
						})
					]
				}), u("div", {
					class: "rlc-lt-sections",
					children: [sections.map((s) => u("div", {
						class: "rlc-lt-section",
						children: [u("h3", { children: [
							t(s.label),
							" ",
							u("small", { children: s.items.length })
						] }), u("div", {
							class: "rlc-lt-grid",
							children: s.items.map((l) => u("button", {
								type: "button",
								class: "rlc-lt-tile",
								"aria-label": lootName(l),
								title: lootName(l),
								"aria-pressed": l === focus,
								"data-rarity": rarityKey(l.rarity).toLowerCase() || void 0,
								onClick: () => setFocusId(l.lootId),
								children: [
									l.tilePath ? u("img", {
										src: l.tilePath,
										alt: "",
										loading: "lazy",
										decoding: "async"
									}) : null,
									l.count > 1 ? u("b", {
										class: "rlc-lt-count",
										children: ["×", n.format(l.count)]
									}) : null,
									u("span", { children: lootName(l) })
								]
							}, l.lootId))
						})]
					}, s.g)), sections.length ? null : u("p", {
						class: "rlc-muted rlc-lt-empty",
						children: all.length ? t("lootNoMatch") : t("lootEmpty")
					})]
				})]
			}),
			u("aside", {
				class: "rlc-lt-stage",
				children: focus ? u(x, { children: [
					u("div", {
						class: "rlc-lt-art",
						style: focus.splashPath || focus.tilePath ? { backgroundImage: `url("${focus.splashPath || focus.tilePath}")` } : void 0
					}),
					rarityLabel(focus.rarity) ? u("small", {
						class: "rlc-lt-rarity",
						"data-rarity": rarityKey(focus.rarity).toLowerCase(),
						children: rarityLabel(focus.rarity)
					}) : null,
					u("h2", { children: lootName(focus) }),
					clientText("description", focus.lootId) ? u("p", {
						class: "rlc-lt-desc",
						children: clientText("description", focus.lootId)
					}) : null,
					u("p", {
						class: "rlc-muted",
						children: [
							focus.isRental && (lootGroup(focus) === "champions" || lootGroup(focus) === "skins") ? `${t("lootShard")} · ` : "",
							"×",
							n.format(focus.count)
						]
					}),
					u(Actions, {
						lootId: focus.lootId,
						count: focus.count,
						cache: menus,
						units: (pool) => rerollUnits(pool, raw).length,
						onAction: (menu, pool, repeat, ids) => menu.actionType === "REROLL" ? setReroll({
							menu,
							loot: focus,
							pool
						}) : setConfirm({
							menu,
							loot: focus,
							repeat,
							ids
						}),
						busy: craft.pending,
						balance,
						onBuyChampion: championToBuy(focus) ? () => openStoreChampion(championToBuy(focus)) : null
					}, focus.lootId)
				] }) : u("p", {
					class: "rlc-muted",
					children: t("lootPick")
				})
			}),
			u("footer", {
				class: "rlc-lt-tray",
				children: [
					u(Balance, {
						icon: "/fe/lol-loot/assets/tray_icons/currency_cosmetic.png",
						label: t("lootOrange"),
						value: n.format(orange)
					}),
					u(Balance, {
						icon: keys?.tilePath || "/fe/lol-loot/assets/loot_item_icons/material_key.png",
						label: t("lootKeys"),
						value: n.format(keys?.count ?? 0)
					}),
					fragments?.count ? u(Balance, {
						icon: fragments.tilePath,
						label: t("lootKeyFragment"),
						value: n.format(fragments.count)
					}) : null,
					mythic?.count ? u(Balance, {
						icon: mythic.tilePath,
						label: t("lootMythicEssence"),
						value: n.format(mythic.count)
					}) : null,
					u(Balance, {
						icon: chests[0]?.tilePath,
						label: t("lootChestsTray"),
						value: n.format(chestCount)
					})
				]
			}),
			confirm ? u(Confirm, {
				message: `${actionLabel(confirm.menu)}: ${lootName(confirm.loot)}${confirm.repeat > 1 ? ` ×${confirm.repeat}` : ""}?`,
				confirmLabel: actionLabel(confirm.menu),
				onConfirm: () => {
					craft.run(confirm.menu, confirm.ids, confirm.repeat, confirm.loot);
					setConfirm(null);
				},
				onCancel: () => setConfirm(null)
			}) : null,
			reroll ? u(Reroll, {
				...reroll,
				all: raw,
				onCraft: (ids) => {
					craft.run(reroll.menu, ids);
					setReroll(null);
				},
				onCancel: () => setReroll(null)
			}) : null,
			bulk ? u(Disenchant, {
				loot: all,
				onDone: () => {
					setBulk(false);
					Promise.all([
						lcu.loot.refresh(),
						lcu.orangeEssence.refresh(),
						lcu.wallet.refresh()
					]).catch(() => {});
				},
				onCancel: () => setBulk(false)
			}) : null,
			reveal ? u(Reveal, {
				title: t("lootReceived"),
				chest: reveal.chest,
				items: reveal.items,
				play: reveal.play,
				onClose: () => setReveal(null)
			}) : null
		]
	});
}
function Balance({ icon, label, value }) {
	return u("div", {
		class: "rlc-lt-balance",
		title: label,
		children: [icon ? u("img", {
			src: icon,
			alt: ""
		}) : null, u("span", { children: [u("b", { children: value }), u("small", { children: label })] })]
	});
}
function craftIds(lootId, menu, recipes) {
	const recipe = recipes.find((r) => r.recipeName === menu.name);
	if (!recipe?.slots.length) return [lootId, ...menu.requiredOthers ? [menu.requiredOthers] : []];
	return recipe.slots.map((s) => s.lootIds.includes(lootId) ? lootId : s.lootIds[0]);
}
function championToBuy(l) {
	if (l.parentStoreItemId > 0) return l.parentStoreItemId;
	return l.storeItemId > 1e3 ? Math.floor(l.storeItemId / 1e3) : null;
}
function shortfall(m, repeat, balance) {
	const cost = -(m.essenceQuantity ?? 0) * repeat;
	if (cost <= 0 || !m.essenceType) return null;
	const have = balance(m.essenceType);
	if (have === null || have >= cost) return null;
	const n = new Intl.NumberFormat(locale());
	const essence = m.essenceType === "CURRENCY_cosmetic" ? t("lootOrange") : m.essenceType === "CURRENCY_champion" ? t("blueEssence") : m.essenceType === "CURRENCY_mythic" ? t("lootMythicEssence") : m.essenceType;
	return t("lootNeedEssence").replace("{essence}", essence).replace("{have}", n.format(have)).replace("{need}", n.format(cost));
}
function Actions({ lootId, count, cache, units, onAction, busy, balance, onBuyChampion }) {
	const [state, setState] = d({
		menu: [],
		pool: [],
		recipes: []
	});
	A(() => {
		let live = true;
		const key = `${lootId}:${count}`;
		let entry = cache.get(key);
		if (!entry) {
			const id = encodeURIComponent(lootId);
			entry = Promise.all([getList(`/lol-loot/v1/player-loot/${id}/context-menu`), getList(`/lol-loot/v1/recipes/initial-item/${id}`)]).then(([menu, recipes]) => {
				const rr = menu.find((m) => m.actionType === "REROLL");
				const recipe = rr && (recipes.find((r) => r.recipeName === rr.name) ?? recipes.find((r) => r.type === "REROLL"));
				return {
					menu,
					recipes,
					pool: [...new Set(recipe?.slots.flatMap((s) => s.lootIds) ?? [])]
				};
			});
			cache.set(key, entry);
		}
		entry.then((v) => live && setState(v));
		return () => void (live = false);
	}, [
		lootId,
		count,
		cache
	]);
	if (!state.menu.length) return null;
	const short = units(state.pool) < REROLL_SLOTS;
	const poor = state.menu.map((m) => m.enabled && !isPurchaseChampion(m) ? shortfall(m, 1, balance) : null).find(Boolean) ?? null;
	return u("div", {
		class: "rlc-lt-actions",
		children: [
			state.menu.map((m) => {
				if (isPurchaseChampion(m)) return onBuyChampion ? u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					"data-action": "purchase-champion",
					onClick: onBuyChampion,
					children: t("lootBuyChampion")
				}, m.name) : null;
				const blocked = m.actionType === "REROLL" && short;
				const lacking = shortfall(m, 1, balance);
				const all = count > 1 && m.enabled && (m.actionType === "OPEN" || m.actionType === "DISENCHANT");
				const lackingAll = all ? shortfall(m, count, balance) : null;
				return u(x, { children: [u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					disabled: !m.enabled || blocked || !!lacking || busy,
					title: lacking ?? (blocked ? t("lootRerollNeed") : void 0),
					onClick: () => onAction(m, state.pool, 1, craftIds(lootId, m, state.recipes)),
					children: actionLabel(m)
				}), all ? u("button", {
					type: "button",
					class: "rlc-button",
					"data-variant": "pill",
					disabled: busy || !!lackingAll,
					title: lackingAll ?? void 0,
					onClick: () => onAction(m, state.pool, count, craftIds(lootId, m, state.recipes)),
					children: `${t("lootAll")} ×${count}`
				}) : null] }, m.name);
			}),
			state.menu.some((m) => m.actionType === "REROLL") && short ? u("small", {
				class: "rlc-muted",
				children: t("lootRerollNeed")
			}) : null,
			poor ? u("small", {
				class: "rlc-muted rlc-lt-short",
				children: poor
			}) : null
		]
	});
}
function rerollUnits(pool, loot) {
	const accepted = new Set(pool);
	return loot.filter((l) => accepted.has(l.lootId) && l.count > 0).sort((a, b) => (a.value ?? 0) - (b.value ?? 0) || a.lootId.localeCompare(b.lootId)).flatMap((l) => Array(l.count).fill(l.lootId));
}
function autoFill(chosen, units) {
	const left = [...units];
	for (const id of chosen) left.splice(left.indexOf(id), 1);
	return [...chosen, ...left].slice(0, REROLL_SLOTS);
}
function Reroll({ menu, loot, pool, all, onCraft, onCancel }) {
	const units = rerollUnits(pool, all);
	const [chosen, setChosen] = d(units.includes(loot.lootId) ? [loot.lootId] : []);
	const [confirm, setConfirm] = d(false);
	useEscape(() => !confirm && onCancel());
	const byId = (id) => all.find((l) => l.lootId === id);
	const used = (id) => chosen.filter((c) => c === id).length;
	const items = all.filter((l) => pool.includes(l.lootId) && l.count > 0);
	const full = chosen.length === REROLL_SLOTS;
	const n = new Intl.NumberFormat(locale());
	return u("div", {
		class: "rlc-veil",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t("lootRerollTitle"),
		children: [u("div", {
			class: "rlc-dialog rlc-lt-reroll",
			children: [
				u("h2", { children: t("lootRerollTitle") }),
				u("p", {
					class: "rlc-muted",
					children: t("lootRerollHint")
				}),
				u("div", {
					class: "rlc-lt-slots",
					children: Array.from({ length: REROLL_SLOTS }, (_, i) => {
						const l = chosen[i] ? byId(chosen[i]) : void 0;
						return l ? u("button", {
							type: "button",
							class: "rlc-lt-tile",
							"aria-label": `${lootName(l)}: ${t("lootRerollRemove")}`,
							title: t("lootRerollRemove"),
							onClick: () => setChosen(chosen.filter((_, j) => j !== i)),
							children: [l.tilePath ? u("img", {
								src: l.tilePath,
								alt: ""
							}) : null, u("span", { children: lootName(l) })]
						}, i) : u("div", {
							class: "rlc-lt-slot",
							"aria-hidden": "true"
						}, i);
					})
				}),
				u("div", {
					class: "rlc-lt-grid rlc-lt-reroll-pool",
					children: items.map((l) => {
						const left = l.count - used(l.lootId);
						return u("button", {
							type: "button",
							class: "rlc-lt-tile",
							"aria-label": lootName(l),
							title: lootName(l),
							"data-rarity": rarityKey(l.rarity).toLowerCase() || void 0,
							disabled: full || left <= 0,
							onClick: () => setChosen([...chosen, l.lootId]),
							children: [
								l.tilePath ? u("img", {
									src: l.tilePath,
									alt: "",
									loading: "lazy",
									decoding: "async"
								}) : null,
								left > 1 ? u("b", {
									class: "rlc-lt-count",
									children: ["×", n.format(left)]
								}) : null,
								u("span", { children: lootName(l) })
							]
						}, l.lootId);
					})
				}),
				u("div", {
					class: "rlc-dialog-actions",
					children: [
						u("span", {
							class: "rlc-muted rlc-lt-slot-count",
							children: fill(t("lootRerollSlots"), { n: chosen.length })
						}),
						u("button", {
							type: "button",
							class: "rlc-button",
							disabled: full || units.length < REROLL_SLOTS,
							onClick: () => setChosen(autoFill(chosen, units)),
							children: t("lootRerollAuto")
						}),
						u("button", {
							type: "button",
							class: "rlc-button",
							"data-variant": "primary",
							disabled: !full,
							onClick: () => setConfirm(true),
							children: actionLabel(menu)
						}),
						u("button", {
							type: "button",
							class: "rlc-button",
							onClick: onCancel,
							children: t("cancel")
						})
					]
				})
			]
		}), confirm ? u(Confirm, {
			message: fill(t("lootRerollConfirm"), { items: chosen.map((id) => lootName(byId(id) ?? loot)).join(", ") }),
			confirmLabel: actionLabel(menu),
			onConfirm: () => onCraft(chosen),
			onCancel: () => setConfirm(false)
		}) : null]
	});
}
function revealGame(action, ids, loot, volume, name, odds) {
	if (action !== "OPEN" && action !== "REROLL") return void 0;
	const tiles = (list) => [...new Set(list.map((l) => l.tilePath).filter(Boolean))].slice(0, DECOYS);
	if (action === "OPEN") {
		const inside = loot.filter((l) => l.tilePath && l.type !== "CHEST" && l.type !== "MATERIAL");
		const ranks = new Map(inside.map((l) => [l.tilePath, rarityRank(l.rarity)]));
		const real = sampleContents(odds ?? HEXTECH_ODDS);
		return {
			name,
			decoys: real.length ? real : tiles(inside).map((art) => ({
				art,
				rank: ranks.get(art)
			})),
			volume
		};
	}
	const skins = loot.filter((l) => lootGroup(l) === "skins" && l.tilePath);
	const ranks = new Map(skins.map((l) => [l.tilePath, rarityRank(l.rarity)]));
	const real = sampleContents(SKIN_ODDS);
	return {
		name: t("csReroll"),
		stake: ids.map((id) => loot.find((l) => l.lootId === id)?.tilePath ?? ""),
		decoys: real.length ? real : tiles(skins).map((art) => ({
			art,
			rank: ranks.get(art)
		})),
		volume
	};
}
function revealItems(r) {
	const byId = new Map();
	for (const d of [...r?.added ?? [], ...r?.redeemed ?? []]) {
		const l = d.playerLoot;
		if (!l?.lootId) continue;
		const prev = byId.get(l.lootId);
		const count = Math.max(1, d.deltaCount || 1);
		if (prev) prev.count = (prev.count ?? 1) + count;
		else byId.set(l.lootId, {
			name: lootName(l),
			art: l.tilePath || void 0,
			count,
			chase: rarityRank(l.rarity) >= 2,
			rank: rarityRank(l.rarity)
		});
	}
	return [...byId.values()];
}
function disenchantGain(list) {
	const sum = {};
	for (const l of list) sum[l.disenchantLootName] = (sum[l.disenchantLootName] ?? 0) + (l.disenchantValue ?? 0) * l.count;
	return sum;
}
function Disenchant({ loot, onDone, onCancel }) {
	const items = sortLoot(loot.filter(canDisenchant), "name");
	const [chosen, setChosen] = d(() => new Set(items.filter(bulkDefault).map((l) => l.lootId)));
	const [confirm, setConfirm] = d(false);
	const [done, setDone] = d(null);
	useEscape(() => !confirm && done === null && onCancel());
	const picked = items.filter((l) => chosen.has(l.lootId));
	const n = new Intl.NumberFormat(locale());
	const gain = Object.entries(disenchantGain(picked)).filter(([, v]) => v).map(([k, v]) => `+${n.format(v)}${ESSENCE[k] ? ` ${t(ESSENCE[k])}` : ""}`).join(" · ");
	const copies = picked.reduce((s, l) => s + l.count, 0);
	const toggle = (ids, on) => setChosen((c) => new Set(on ? [...c, ...ids] : [...c].filter((id) => !ids.includes(id))));
	const run = async () => {
		setConfirm(false);
		setDone(0);
		for (const l of picked) {
			await request("POST", `/lol-loot/v1/recipes/${encodeURIComponent(l.disenchantRecipeName)}/craft?repeat=${l.count}`, [l.lootId]).catch(() => {});
			setDone((d) => (d ?? 0) + 1);
		}
		onDone();
	};
	return u("div", {
		class: "rlc-veil",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": t("lootBulk"),
		children: [u("div", {
			class: "rlc-dialog rlc-lt-reroll rlc-lt-bulk",
			children: [
				u("h2", { children: t("lootBulk") }),
				u("p", {
					class: "rlc-muted",
					children: t("lootBulkHint")
				}),
				u("div", {
					class: "rlc-lt-sections",
					children: GROUPS.map(([g, label]) => {
						const list = items.filter((l) => lootGroup(l) === g);
						if (!list.length) return null;
						const ids = list.map((l) => l.lootId);
						const full = ids.every((id) => chosen.has(id));
						return u("div", {
							class: "rlc-lt-section",
							children: [u("h3", { children: [
								t(label),
								" ",
								u("small", { children: list.length }),
								u("button", {
									type: "button",
									class: "rlc-lt-bulk-all",
									disabled: done !== null,
									onClick: () => toggle(ids, !full),
									children: full ? t("lootBulkNone") : t("lootAll")
								})
							] }), u("div", {
								class: "rlc-lt-grid rlc-lt-reroll-pool",
								children: list.map((l) => u("button", {
									type: "button",
									class: "rlc-lt-tile",
									"aria-label": lootName(l),
									title: lootName(l),
									"aria-pressed": chosen.has(l.lootId),
									"data-rarity": rarityKey(l.rarity).toLowerCase() || void 0,
									disabled: done !== null,
									onClick: () => toggle([l.lootId], !chosen.has(l.lootId)),
									children: [
										l.tilePath ? u("img", {
											src: l.tilePath,
											alt: "",
											loading: "lazy",
											decoding: "async"
										}) : null,
										l.count > 1 ? u("b", {
											class: "rlc-lt-count",
											children: ["×", n.format(l.count)]
										}) : null,
										unowned(l) ? u("i", {
											class: "rlc-lt-unowned",
											children: t("lootNotOwned")
										}) : null,
										u("span", { children: lootName(l) })
									]
								}, l.lootId))
							})]
						}, g);
					})
				}),
				u("div", {
					class: "rlc-dialog-actions",
					children: [
						u("span", {
							class: "rlc-muted rlc-lt-slot-count",
							children: done !== null ? `${done}/${picked.length}` : gain || t("lootBulkEmpty")
						}),
						u("button", {
							type: "button",
							class: "rlc-button",
							"data-variant": "primary",
							disabled: !picked.length || done !== null,
							onClick: () => setConfirm(true),
							children: copies ? `${t("lootDisenchant")} ×${n.format(copies)}` : t("lootDisenchant")
						}),
						u("button", {
							type: "button",
							class: "rlc-button",
							disabled: done !== null,
							onClick: onCancel,
							children: t("cancel")
						})
					]
				})
			]
		}), confirm ? u(Confirm, {
			message: fill(t("lootBulkConfirm"), {
				n: n.format(copies),
				gain
			}),
			confirmLabel: t("lootDisenchant"),
			onConfirm: () => void run(),
			onCancel: () => setConfirm(false)
		}) : null]
	});
}
var TABS, GROUPS, SORTS, ACTION, ESSENCE, RARITY, MATERIAL, rarityKey, rarityRank, lootStrings, stringsAsked, clientText, getList, PURCHASE_CHAMPION, isPurchaseChampion, REROLL_SLOTS, DECOYS, canDisenchant, bulkDefault, unowned;
function init_Loot() {
	return (init_Loot = __esmMin((() => {
		init_contents();
		init_preact();
		init_signals_module();
		init_hooks();
		init_i18n();
		init_request();
		init_Confirm();
		init_useAction();
		init_useEscape();
		init_nav();
		init_sound();
		init_Reveal();
		init_MythicShop();
		init_Sanctum();
		init_jsxRuntime();
		TABS = [
			["craft", "lootTabCraft"],
			["sanctum", "lootTabSanctum"],
			["mythic", "lootTabMythic"]
		];
		GROUPS = [
			["chests", "lootChestsTray"],
			["materials", "lootMaterials"],
			["champions", "colChampions"],
			["skins", "colSkins"],
			["eternals", "lootEternals"],
			["emotes", "colEmotes"],
			["wards", "colWards"],
			["icons", "colIcons"]
		];
		SORTS = [
			["name", "lootSortName"],
			["value", "lootSortValue"],
			["rarity", "lootSortRarity"]
		];
		ACTION = {
			OPEN: "lootOpen",
			DISENCHANT: "lootDisenchant",
			UPGRADE: "lootUpgrade",
			REROLL: "lootReroll",
			FORGE: "lootForge"
		};
		ESSENCE = {
			CURRENCY_cosmetic: "lootOrangeShort",
			CURRENCY_champion: "lootBlueShort"
		};
		RARITY = [
			["EPIC", "lootRarityEpic"],
			["LEGENDARY", "lootRarityLegendary"],
			["MYTHIC", "lootRarityMythic"],
			["ULTIMATE", "lootRarityUltimate"],
			["TRANSCENDENT", "lootRarityTranscendent"],
			["EXALTED", "lootRarityExalted"]
		];
		MATERIAL = {
			MATERIAL_key: "lootKey",
			MATERIAL_key_fragment: "lootKeyFragment"
		};
		rarityKey = (r) => String(r ?? "").toUpperCase().replace(/^K(?=[A-Z])/, "");
		rarityRank = (r) => RARITY.findIndex(([k]) => k === rarityKey(r));
		lootStrings = y({});
		stringsAsked = false;
		clientText = (kind, lootId) => lootStrings.value[`loot_${kind}_${lootId.toLowerCase()}`] || "";
		getList = (url) => fetch(url).then((r) => r.ok ? r.json() : []).then((v) => Array.isArray(v) ? v : []).catch(() => []);
		PURCHASE_CHAMPION = "purchase_champion";
		isPurchaseChampion = (m) => String(m.actionType ?? "").toLowerCase() === PURCHASE_CHAMPION;
		REROLL_SLOTS = 3;
		DECOYS = 36;
		canDisenchant = (l) => !!l.disenchantRecipeName && l.count > 0;
		bulkDefault = (l) => lootGroup(l) === "champions" && l.itemStatus === "OWNED";
		unowned = (l) => (lootGroup(l) === "champions" || lootGroup(l) === "skins") && l.itemStatus !== "OWNED";
	})))();
}

init_Loot();
export { Loot };