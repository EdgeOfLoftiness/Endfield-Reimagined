import { n as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { S as init_preact, f as T, h as init_hooks, l as A, m as d, n as u, t as init_jsxRuntime, u as F, w as x } from "./vendor.js";
import { d as request, u as init_request } from "./lcu.js";
import { F as init_useAction, I as useAction, S as init_Crossfade, m as useDecoded, p as init_useDecoded, x as Crossfade } from "./ui.js";
import { i as getJson, o as init_data } from "./screens-profile.js";
import { Ct as writeSetting, St as readSetting, xt as init_storage, y as init_RightColumn } from "./shell.js";
import { _ as init_format, v as positionKey } from "./screens-lobby.js";
import { M as profileIcon, O as init_FriendCard } from "./screens-social.js";
import { a as init_Drawer, i as LANES } from "./Drawer.js";
import { r as init_RuneEditor, t as RuneEditor } from "./RuneEditor.js";

function Runes({ lcu }) {
	const pages = lcu.perkPages.value.data ?? [];
	const [open, setOpen] = d(null);
	const [inventory, setInventory] = d(null);
	A(() => void getJson("/lol-perks/v1/inventory").then(setInventory), [pages.length]);
	const create = useAction(async () => {
		const s = (await getJson("/lol-perks/v1/styles"))?.[0];
		const created = await request("POST", "/lol-perks/v1/pages", {
			name: t("newPage"),
			primaryStyleId: s?.id,
			subStyleId: s?.defaultSubStyle,
			selectedPerkIds: s?.defaultPerks ?? [],
			current: true
		});
		if (created?.id) setOpen(created.id);
	});
	const canCreate = inventory?.canAddCustomPage !== false;
	return u("section", {
		class: "rlc-runes",
		children: [u("div", {
			class: "rlc-rp-grid",
			children: [pages.map((p) => u("button", {
				type: "button",
				class: "rlc-rp-card",
				"aria-pressed": p.current,
				onClick: () => setOpen(p.id),
				children: [u("span", {
					class: "rlc-rp-icons",
					children: [p.pageKeystone?.iconPath ? u("img", {
						class: "rlc-rp-key",
						src: p.pageKeystone.iconPath,
						alt: ""
					}) : null, p.secondaryStyleIconPath ? u("img", {
						class: "rlc-rp-sub",
						src: p.secondaryStyleIconPath,
						alt: ""
					}) : null]
				}), u("span", {
					class: "rlc-rp-name",
					children: p.name
				})]
			}, p.id)), u("button", {
				type: "button",
				class: "rlc-rp-card",
				"data-kind": "new",
				disabled: !canCreate || create.pending,
				title: canCreate ? void 0 : t("runeFull"),
				onClick: () => create.run(),
				children: [u("span", {
					class: "rlc-rp-plus",
					"aria-hidden": "true",
					children: "＋"
				}), u("span", {
					class: "rlc-rp-name",
					children: t("runeCreate")
				})]
			})]
		}), open !== null ? u(RuneEditor, {
			lcu,
			mode: "full",
			initialPageId: open,
			onClose: () => setOpen(null)
		}) : null]
	});
}
function init_Runes() {
	return (init_Runes = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_useAction();
		init_RuneEditor();
		init_data();
		init_jsxRuntime();
	})))();
}

function Vitrine({ items, tools, placeholder, square = false, onPick, detail, onClose }) {
	const [query, setQuery] = d("");
	const q = query.trim().toLocaleLowerCase();
	const list = q ? items.filter((i) => `${i.name} ${i.search ?? ""}`.toLocaleLowerCase().includes(q)) : items;
	return u("div", {
		class: "rlc-vt",
		"data-square": square ? "true" : void 0,
		children: [
			u("div", {
				class: "rlc-vt-tools",
				children: [u("input", {
					type: "search",
					class: "rlc-vt-search",
					placeholder,
					"aria-label": placeholder,
					value: query,
					onInput: (e) => setQuery(e.currentTarget.value)
				}), tools]
			}),
			u("div", {
				class: "rlc-vt-grid",
				children: [list.length ? null : u("p", {
					class: "rlc-muted",
					children: t("colEmpty")
				}), list.map((i, n) => [i.group && i.group !== list[n - 1]?.group ? u("h3", {
					class: "rlc-vt-group",
					children: i.group
				}, `g${i.group}`) : null, u("button", {
					type: "button",
					class: "rlc-vt-tile",
					"aria-label": i.name,
					title: i.name,
					"data-owned": i.owned ? "true" : "false",
					onClick: () => onPick(i),
					children: [
						i.art ? u("img", {
							src: i.art,
							alt: "",
							loading: "lazy",
							decoding: "async"
						}) : null,
						i.pill ? u("span", {
							class: "rlc-vt-pill",
							children: i.pill
						}) : null,
						u("span", {
							class: "rlc-vt-name",
							children: i.name
						})
					]
				}, i.id)])]
			}),
			detail ? u(Drawer, {
				detail,
				onClose
			}) : null
		]
	});
}
function Drawer({ detail, onClose }) {
	const splash = useDecoded(detail.splash);
	A(() => {
		const onKey = (e) => e.key === "Escape" && onClose();
		const win = window;
		win.addEventListener("keydown", onKey);
		return () => win.removeEventListener?.("keydown", onKey);
	}, [onClose]);
	return u("div", {
		class: "rlc-vt-drawer",
		role: "dialog",
		"aria-label": detail.name,
		children: [
			u("div", {
				class: "rlc-vt-splash",
				children: u(Crossfade, { src: splash })
			}),
			u("button", {
				type: "button",
				class: "rlc-vt-close",
				"aria-label": t("close"),
				onClick: onClose,
				children: "✕"
			}),
			u("div", {
				class: "rlc-vt-info",
				children: [
					detail.kicker ? u("small", {
						class: "rlc-vt-kicker",
						children: detail.kicker
					}) : null,
					u("h2", {
						class: "rlc-vt-title",
						children: detail.name
					}),
					detail.body
				]
			})
		]
	});
}
function Chip({ on, onClick, children, count }) {
	return u("button", {
		type: "button",
		class: "rlc-vt-chip",
		"aria-pressed": on,
		onClick,
		children: [children, count === void 0 ? null : u("small", { children: count })]
	});
}
function Select({ label, value, options, onChange }) {
	return u("select", {
		class: "rlc-vt-select",
		"aria-label": label,
		title: label,
		value,
		onChange: (e) => onChange(e.currentTarget.value),
		children: options.map(([v, l, n]) => u("option", {
			value: v,
			children: n === void 0 ? l : `${l} (${n})`
		}, v))
	});
}
function useSaved(section, def) {
	const [value, setValue] = d(() => {
		const all = readSetting(SAVED, null);
		const saved = all && typeof all[section] === "object" ? all[section] : {};
		const out = { ...def };
		for (const k of Object.keys(def)) if (typeof saved?.[k] === "string") out[k] = saved[k];
		return out;
	});
	const patch = (p) => {
		const next = {
			...value,
			...p
		};
		setValue(next);
		writeSetting(SAVED, {
			...readSetting(SAVED, {}),
			[section]: next
		});
	};
	return [value, patch];
}
function facet(rows, tests, skip) {
	const active = Object.entries(tests).filter(([k]) => k !== skip);
	return rows.filter((r) => active.every(([, f]) => f(r)));
}
function tally(rows, keys) {
	const m = new Map();
	for (const r of rows) for (const k of [].concat(keys(r))) m.set(k, (m.get(k) ?? 0) + 1);
	return m;
}
var SAVED;
function init_Vitrine() {
	return (init_Vitrine = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_Crossfade();
		init_useDecoded();
		init_jsxRuntime();
		SAVED = "rlc.collection.filters";
	})))();
}

function useJson(url) {
	const [value, setValue] = d(null);
	A(() => {
		setValue(null);
		if (!url) return;
		let live = true;
		getJson(url).then((v) => live && setValue(v));
		return () => void (live = false);
	}, [url]);
	return value;
}
function Collection({ lcu }) {
	const [cat, setCat] = d("champions");
	const me = lcu.chatMe.value.data;
	const sid = me?.summonerId;
	const champions = (useJson(sid ? `/lol-champions/v1/inventories/${sid}/champions-minimal` : null) ?? []).filter((c) => c.id > 0 && c.id < 1e4);
	const skins = useJson(sid ? `/lol-champions/v1/inventories/${sid}/skins-minimal` : null) ?? [];
	const mastery = useJson(me?.puuid ? `/lol-champion-mastery/v1/${encodeURIComponent(me.puuid)}/champion-mastery` : null) ?? [];
	const skinData = useJson("/lol-game-data/assets/v1/skins.json") ?? {};
	const skinInv = useJson("/lol-inventory/v2/inventory/CHAMPION_SKIN") ?? [];
	const icons = useJson("/lol-inventory/v2/inventory/SUMMONER_ICON") ?? [];
	const wards = useJson(sid ? `/lol-collections/v1/inventories/${sid}/ward-skins` : null) ?? [];
	const emotesOwned = useJson("/lol-inventory/v1/inventory/emotes") ?? [];
	const emoteData = useJson("/lol-game-data/assets/v1/summoner-emotes.json") ?? [];
	const spellData = useJson("/lol-game-data/assets/v1/summoner-spells.json") ?? [];
	const pages = useJson("/lol-perks/v1/pages") ?? [];
	const ownedInv = new Set(skinInv.filter((i) => i.owned).map((i) => i.itemId));
	const ownedSkins = skins.filter((s) => !s.isBase && s.ownership?.owned);
	const ownedSkinIds = new Set(ownedSkins.map((s) => s.id));
	const ownedChromas = ownedSkins.flatMap((s) => skinData[s.id]?.chromas ?? []).filter((c) => ownedInv.has(c.id));
	const ownedIcons = icons.filter((i) => i.owned);
	const emoteById = new Map(emoteData.map((e) => [e.id, e]));
	const emotes = emotesOwned.filter((e) => e.owned && emoteById.has(e.itemId)).map((e) => emoteById.get(e.itemId));
	const spells = spellData.filter((s) => s.name && modeNames(s.gameModes).length);
	const top = [...mastery].sort((a, b) => b.championPoints - a.championPoints)[0];
	const favorite = top ? champions.find((c) => c.id === top.championId) : void 0;
	const n = compact();
	const counts = {
		champions: champions.filter((c) => c.ownership?.owned).length,
		skins: ownedSkins.length,
		chromas: ownedChromas.length,
		icons: ownedIcons.length,
		wards: wards.filter((w) => w.ownership?.owned).length,
		emotes: emotes.length,
		runes: pages.filter((p) => p.isEditable !== false).length,
		spells: spells.length
	};
	const stats = [
		[`${counts.champions}/${champions.length}`, "colStatChampions"],
		[n.format(counts.skins), "colStatSkins"],
		[n.format(mastery.reduce((sum, m) => sum + m.championLevel, 0)), "colStatMastery"],
		[n.format(ownedSkins.filter((s) => TOP_RARITIES.has(skinData[s.id]?.rarity ?? "")).length), "colStatLegendary"]
	];
	const nav = T(null);
	const [mark, setMark] = d(null);
	F(() => {
		const el = nav.current?.querySelector("[aria-current=\"page\"]");
		if (el) setMark({
			top: el.offsetTop,
			height: el.offsetHeight
		});
	}, [cat]);
	const heroArt = useDecoded(favorite?.baseSplashPath);
	const shared = {
		lcu,
		champions,
		skins,
		skinData,
		ownedInv,
		mastery
	};
	return u("section", {
		class: "rlc-collection rlc-cv",
		children: [u("aside", {
			class: "rlc-cv-side",
			children: [
				u("div", {
					class: "rlc-cv-hero",
					children: [u(Crossfade, {
						src: heroArt,
						position: "center 22%"
					}), favorite && top ? u("div", {
						class: "rlc-cv-hero-in",
						children: [
							u("small", { children: t("colTopMastery") }),
							u("b", { children: favorite.name }),
							u("small", { children: masteryLine(top) })
						]
					}) : null]
				}),
				u("div", {
					class: "rlc-cv-stats",
					children: stats.map(([v, k]) => u("div", { children: [u("b", { children: v }), u("small", { children: t(k) })] }, k))
				}),
				u("nav", {
					class: "rlc-cv-nav",
					ref: nav,
					children: [mark ? u("span", {
						class: "rlc-cv-mark",
						style: {
							top: `${mark.top}px`,
							height: `${mark.height}px`
						}
					}) : null, SECTIONS.map(([sec, cats]) => [u("small", {
						class: "rlc-cv-sec",
						children: t(sec)
					}, sec), ...cats.map(([k, label]) => u("button", {
						type: "button",
						"aria-current": cat === k ? "page" : void 0,
						onClick: () => setCat(k),
						children: [
							u("svg", {
								class: "rlc-cv-ic",
								viewBox: "0 0 24 24",
								"aria-hidden": "true",
								children: ICONS[k]
							}),
							t(label),
							u("small", { children: n.format(counts[k]) })
						]
					}, k))])]
				})
			]
		}), u("div", {
			class: "rlc-cv-main",
			children: [
				cat === "champions" ? u(ChampionsTab, { ...shared }) : null,
				cat === "skins" ? u(SkinsTab, { ...shared }) : null,
				cat === "chromas" ? u(ChromasTab, {
					...shared,
					ownedSkinIds
				}) : null,
				cat === "icons" ? u(IconsTab, { owned: new Set(ownedIcons.map((i) => i.itemId)) }) : null,
				cat === "wards" ? u(WardsTab, { wards }) : null,
				cat === "emotes" ? u(EmotesTab, {
					emotes: emoteData,
					owned: new Set(emotes.map((e) => e.id))
				}) : null,
				cat === "runes" ? u(Runes, { lcu }) : null,
				cat === "spells" ? u(SpellsTab, { spells }) : null
			]
		}, cat)]
	});
}
function OwnSelect({ value, rows, owned, onChange }) {
	const n = rows.filter(owned).length;
	return u(Select, {
		label: t("colOwnFilter"),
		value,
		options: [
			[
				"all",
				t("colOwnAll"),
				rows.length
			],
			[
				"owned",
				t("colOwnOwned"),
				n
			],
			[
				"missing",
				t("colOwnMissing"),
				rows.length - n
			]
		],
		onChange
	});
}
function ChampionsTab({ lcu, champions, skins, skinData, ownedInv, mastery }) {
	const [f, set] = useSaved("champions", {
		lane: "",
		role: "",
		own: "all",
		mastery: "",
		sort: "name"
	});
	const [sel, setSel] = d(null);
	const lanes = lcu.lanes.value.data ?? {};
	const masteryOf = new Map(mastery.map((m) => [m.championId, m]));
	const points = (id) => masteryOf.get(id)?.championPoints ?? 0;
	const levelBand = (c) => band(masteryOf.get(c.id)?.championLevel ?? 0);
	const laneOf = (c) => lanes[String(c.id)]?.recommendedPositions ?? [];
	const tests = {
		own: (c) => ownTest(f.own, !!c.ownership?.owned),
		lane: (c) => !f.lane || laneOf(c).includes(f.lane),
		role: (c) => !f.role || c.roles.includes(f.role),
		mastery: (c) => !f.mastery || levelBand(c) === f.mastery
	};
	const laneRows = facet(champions, tests, "lane");
	const laneN = tally(laneRows, laneOf);
	const sorts = {
		name: () => 0,
		mastery: (a, b) => points(b.id) - points(a.id),
		recent: (a, b) => (b.purchased ?? 0) - (a.purchased ?? 0)
	};
	const items = facet(champions, tests).sort((a, b) => (sorts[f.sort] ?? sorts.name)(a, b) || a.name.localeCompare(b.name)).map((c) => {
		const m = masteryOf.get(c.id);
		return {
			id: c.id,
			name: c.name,
			art: c.baseLoadScreenPath || c.squarePortraitPath,
			owned: !!c.ownership?.owned,
			pill: !c.ownership?.owned ? t("colNotOwned") : m ? `M${m.championLevel}` : void 0
		};
	});
	const c = sel === null ? void 0 : champions.find((x) => x.id === sel);
	const m = c && masteryOf.get(c.id);
	const detail = c ? {
		splash: c.baseSplashPath,
		name: c.name,
		kicker: c.title,
		body: u(x, { children: [
			u("p", {
				class: "rlc-vt-line",
				children: c.roles.map((r) => t(`role_${r}`)).join(" · ")
			}),
			m ? u("p", {
				class: "rlc-vt-line",
				children: masteryLine(m)
			}) : null,
			!c.ownership?.owned ? u("p", {
				class: "rlc-vt-line",
				children: t("colNotOwned")
			}) : null,
			u("h3", {
				class: "rlc-vt-sub",
				children: t("colOwnedSkins")
			}),
			u(SkinRow, {
				skins: skins.filter((s) => s.championId === c.id && !s.isBase && s.ownership?.owned),
				skinData,
				ownedInv
			})
		] })
	} : null;
	return u(Vitrine, {
		items,
		placeholder: t("searchChampion"),
		onPick: (i) => setSel(Number(i.id)),
		detail,
		onClose: () => setSel(null),
		tools: u(x, { children: [
			u(Chip, {
				on: !f.lane,
				count: laneRows.length,
				onClick: () => set({ lane: "" }),
				children: t("colAll")
			}),
			LANES.map((l) => u(Chip, {
				on: f.lane === l,
				count: laneN.get(l) ?? 0,
				onClick: () => set({ lane: f.lane === l ? "" : l }),
				children: t(positionKey(l))
			}, l)),
			u("span", { class: "rlc-vt-sep" }),
			u(OwnSelect, {
				value: f.own,
				rows: facet(champions, tests, "own"),
				owned: (x) => !!x.ownership?.owned,
				onChange: (own) => set({ own })
			}),
			u(Select, {
				label: t("colClass"),
				value: f.role,
				options: [["", t("colAllClasses")], ...counted(CLASSES, tally(facet(champions, tests, "role"), (x) => x.roles), (r) => t(`role_${r}`), f.role)],
				onChange: (role) => set({ role })
			}),
			u(Select, {
				label: t("colMasteryFilter"),
				value: f.mastery,
				options: [["", t("colMasteryAny")], ...counted(BANDS, tally(facet(champions, tests, "mastery"), levelBand), (b) => t(`colMastery${b}`), f.mastery)],
				onChange: (mastery) => set({ mastery })
			}),
			u(Select, {
				label: t("colSort"),
				value: f.sort,
				options: [
					["name", t("colSortName")],
					["mastery", t("colSortMastery")],
					["recent", t("colSortPurchase")]
				],
				onChange: (sort) => set({ sort })
			})
		] })
	});
}
function SkinRow({ skins, skinData, ownedInv }) {
	if (!skins.length) return u("p", {
		class: "rlc-muted",
		children: t("colNoSkins")
	});
	return u("div", {
		class: "rlc-vt-skins",
		children: skins.map((s) => u("figure", {
			class: "rlc-vt-skin",
			children: [
				u("img", {
					src: s.tilePath,
					alt: "",
					loading: "lazy",
					decoding: "async"
				}),
				u("figcaption", { children: s.name }),
				u(Dots, {
					chromas: skinData[s.id]?.chromas ?? [],
					ownedInv
				})
			]
		}, s.id))
	});
}
function Dots({ chromas, ownedInv }) {
	if (!chromas.length) return null;
	return u("div", {
		class: "rlc-vt-dots",
		children: chromas.map((c) => u("span", {
			class: "rlc-vt-dot",
			title: c.name,
			"aria-label": c.name,
			"data-owned": ownedInv.has(c.id) ? "true" : "false",
			style: c.colors?.[0] ? { background: c.colors[0] } : void 0
		}, c.id))
	});
}
function SkinsTab({ champions, skins, skinData, ownedInv }) {
	const [f, set] = useSaved("skins", {
		own: "owned",
		rarity: "",
		group: "champion",
		sort: "name"
	});
	const [sel, setSel] = d(null);
	const lines = new Map((useJson("/lol-game-data/assets/v1/skinlines.json") ?? []).filter((l) => l.name).map((l) => [l.id, l.name]));
	const champ = new Map(champions.map((c) => [c.id, c.name]));
	const rarity = (s) => rarityOf(skinData[s.id]?.rarity);
	const rank = (s) => RARITIES.indexOf(rarity(s));
	const line = (s) => lines.get(skinData[s.id]?.skinLines?.[0]?.id ?? 0) ?? "";
	const tags = (s) => [
		rarity(s),
		...PRESTIGE.test(s.name) ? ["prestige"] : [],
		...skinData[s.id]?.isLegacy ? ["legacy"] : []
	];
	const rows = skins.filter((s) => !s.isBase && champ.has(s.championId));
	const tests = {
		own: (s) => ownTest(f.own, !!s.ownership?.owned),
		rarity: (s) => !f.rarity || tags(s).includes(f.rarity)
	};
	const rarityRows = facet(rows, tests, "rarity");
	const rarityN = tally(rarityRows, tags);
	const groups = {
		champion: (s) => champ.get(s.championId),
		line: (s) => line(s) || t("colNoLine"),
		rarity: (s) => rarityName(rarity(s)),
		none: () => ""
	};
	const group = groups[f.group] ?? groups.champion;
	const byGroup = f.group === "rarity" ? (a, b) => rank(b) - rank(a) : (a, b) => group(a).localeCompare(group(b));
	const within = f.sort === "rarity" ? (a, b) => rank(b) - rank(a) : () => 0;
	const items = facet(rows, tests).sort((a, b) => byGroup(a, b) || within(a, b) || a.name.localeCompare(b.name)).map((s) => ({
		id: s.id,
		name: s.name,
		art: skinData[s.id]?.loadScreenPath || s.tilePath,
		owned: !!s.ownership?.owned,
		pill: s.ownership?.owned ? void 0 : t("colNotOwned"),
		group: group(s) || void 0,
		search: `${champ.get(s.championId)} ${line(s)}`
	}));
	const s = sel === null ? void 0 : skins.find((x) => x.id === sel);
	const detail = s ? {
		splash: s.splashPath,
		name: s.name,
		kicker: champ.get(s.championId),
		body: u(x, { children: [u("p", {
			class: "rlc-vt-line",
			children: [rarityName(rarity(s)), line(s)].filter(Boolean).join(" · ")
		}), u(Dots, {
			chromas: skinData[s.id]?.chromas ?? [],
			ownedInv
		})] })
	} : null;
	return u(Vitrine, {
		items,
		placeholder: t("colSearchSkin"),
		onPick: (i) => setSel(Number(i.id)),
		detail,
		onClose: () => setSel(null),
		tools: u(x, { children: [
			u(Chip, {
				on: !f.rarity,
				count: rarityRows.length,
				onClick: () => set({ rarity: "" }),
				children: t("colAllRarities")
			}),
			counted(RARITY_TAGS, rarityN, rarityName, f.rarity).map(([k, label, n]) => u(Chip, {
				on: f.rarity === k,
				count: n,
				onClick: () => set({ rarity: f.rarity === k ? "" : k }),
				children: label
			}, k)),
			u("span", { class: "rlc-vt-sep" }),
			u(OwnSelect, {
				value: f.own,
				rows: facet(rows, tests, "own"),
				owned: (x) => !!x.ownership?.owned,
				onChange: (own) => set({ own })
			}),
			u(Select, {
				label: t("colGroup"),
				value: f.group,
				options: [
					["champion", t("colGroupChampion")],
					["line", t("colGroupLine")],
					["rarity", t("colGroupRarity")],
					["none", t("colGroupNone")]
				],
				onChange: (g) => set({ group: g })
			}),
			u(Select, {
				label: t("colSort"),
				value: f.sort,
				options: [["name", t("colSortName")], ["rarity", t("colSortRarity")]],
				onChange: (sort) => set({ sort })
			})
		] })
	});
}
function ChromasTab({ champions, skins, skinData, ownedInv, ownedSkinIds }) {
	const [f, set] = useSaved("chromas", { own: "owned" });
	const [sel, setSel] = d(null);
	const champ = new Map(champions.map((c) => [c.id, c.name]));
	const all = skins.filter((s) => ownedSkinIds.has(s.id)).flatMap((s) => (skinData[s.id]?.chromas ?? []).map((c) => ({
		c,
		s,
		who: champ.get(s.championId) ?? ""
	}))).sort((a, b) => a.who.localeCompare(b.who) || a.s.name.localeCompare(b.s.name) || a.c.name.localeCompare(b.c.name));
	const rows = all.filter(({ c }) => ownTest(f.own, ownedInv.has(c.id)));
	const items = rows.map(({ c, s, who }) => ({
		id: c.id,
		name: c.name,
		art: c.chromaPath,
		owned: ownedInv.has(c.id),
		group: who || void 0,
		search: `${s.name} ${who}`
	}));
	const row = rows.find(({ c }) => c.id === sel);
	const detail = row ? {
		splash: row.s.splashPath,
		name: row.c.name,
		kicker: row.s.name,
		body: u(Dots, {
			chromas: [row.c],
			ownedInv
		})
	} : null;
	return u(Vitrine, {
		square: true,
		items,
		placeholder: t("colSearchSkin"),
		onPick: (i) => setSel(Number(i.id)),
		detail,
		onClose: () => setSel(null),
		tools: u(OwnSelect, {
			value: f.own,
			rows: all,
			owned: ({ c }) => ownedInv.has(c.id),
			onChange: (own) => set({ own })
		})
	});
}
function IconsTab({ owned }) {
	const [f, set] = useSaved("icons", {
		own: "owned",
		set: "",
		year: "",
		sort: "recent"
	});
	const data = useJson("/lol-game-data/assets/v1/summoner-icons.json") ?? [];
	const sets = (useJson("/lol-game-data/assets/v1/summoner-icon-sets.json") ?? []).filter((x) => !x.hidden && x.displayName).sort((a, b) => a.displayName.localeCompare(b.displayName));
	const setsOf = new Map();
	for (const x of sets) for (const id of x.icons) setsOf.set(id, [...setsOf.get(id) ?? [], String(x.id)]);
	const setKeys = (i) => setsOf.get(i.id) ?? ["none"];
	const year = (i) => i.yearReleased ? String(i.yearReleased) : "";
	const tests = {
		own: (i) => ownTest(f.own, owned.has(i.id)),
		set: (i) => !f.set || setKeys(i).includes(f.set),
		year: (i) => !f.year || year(i) === f.year
	};
	const setN = tally(facet(data, tests, "set"), setKeys);
	const yearN = tally(facet(data, tests, "year"), year);
	const recent = f.sort !== "name";
	const items = facet(data, tests).sort(recent ? (a, b) => (b.yearReleased ?? 0) - (a.yearReleased ?? 0) || b.id - a.id : (a, b) => (a.title || "￿").localeCompare(b.title || "￿")).map((i) => ({
		id: i.id,
		name: i.title ?? "",
		art: profileIcon(i.id),
		owned: owned.has(i.id),
		pill: owned.has(i.id) ? void 0 : t("colNotOwned"),
		group: recent ? year(i) || void 0 : void 0
	}));
	const equip = (id) => owned.has(id) && void request("PUT", "/lol-summoner/v1/current-summoner/icon", { profileIconId: id }).catch(() => {});
	const setName = new Map(sets.map((x) => [String(x.id), x.displayName]));
	return u(Vitrine, {
		square: true,
		items,
		placeholder: t("search"),
		onPick: (i) => equip(Number(i.id)),
		detail: null,
		onClose: () => {},
		tools: u(x, { children: [
			u(OwnSelect, {
				value: f.own,
				rows: facet(data, tests, "own"),
				owned: (i) => owned.has(i.id),
				onChange: (own) => set({ own })
			}),
			u(Select, {
				label: t("colIconSet"),
				value: f.set,
				options: [["", t("colAllSets")], ...counted([...setName.keys(), "none"], setN, (k) => setName.get(k) ?? t("colNoSet"), f.set)],
				onChange: (s) => set({ set: s })
			}),
			u(Select, {
				label: t("colYear"),
				value: f.year,
				options: [["", t("colAllYears")], ...counted([...yearN.keys()].filter(Boolean).sort().reverse(), yearN, (y) => y, f.year)],
				onChange: (y) => set({ year: y })
			}),
			u(Select, {
				label: t("colSort"),
				value: f.sort,
				options: [["recent", t("colSortRecent")], ["name", t("colSortName")]],
				onChange: (sort) => set({ sort })
			}),
			u("small", {
				class: "rlc-muted",
				children: t("clickToEquip")
			})
		] })
	});
}
function SortSelect({ value, onChange }) {
	return u(Select, {
		label: t("colSort"),
		value,
		options: [["name", t("colSortName")], ["recent", t("colSortRecent")]],
		onChange
	});
}
function WardsTab({ wards }) {
	const [f, set] = useSaved("wards", {
		own: "owned",
		sort: "name"
	});
	const [sel, setSel] = d(null);
	const items = wards.filter((w) => ownTest(f.own, !!w.ownership?.owned)).sort(byNameOrRecent(f.sort)).map((w) => ({
		id: w.id,
		name: w.name,
		art: w.wardImagePath,
		owned: !!w.ownership?.owned,
		pill: w.ownership?.owned ? void 0 : t("colNotOwned"),
		search: stripTags(w.description ?? "")
	}));
	const w = wards.find((x) => x.id === sel);
	const detail = w ? {
		splash: w.wardImagePath,
		name: w.name,
		body: w.description ? u("p", {
			class: "rlc-vt-line",
			children: stripTags(w.description)
		}) : null
	} : null;
	return u(Vitrine, {
		square: true,
		items,
		placeholder: t("search"),
		onPick: (i) => setSel(Number(i.id)),
		detail,
		onClose: () => setSel(null),
		tools: u(x, { children: [u(OwnSelect, {
			value: f.own,
			rows: wards,
			owned: (x) => !!x.ownership?.owned,
			onChange: (own) => set({ own })
		}), u(SortSelect, {
			value: f.sort,
			onChange: (sort) => set({ sort })
		})] })
	});
}
function EmotesTab({ emotes, owned }) {
	const [f, set] = useSaved("emotes", {
		own: "owned",
		sort: "name"
	});
	const [sel, setSel] = d(null);
	const rows = emotes.filter((e) => e.name && e.inventoryIcon && !e.inventoryIcon.endsWith("/"));
	const items = rows.filter((e) => ownTest(f.own, owned.has(e.id))).sort(byNameOrRecent(f.sort)).map((e) => ({
		id: e.id,
		name: e.name,
		art: e.inventoryIcon,
		owned: owned.has(e.id),
		pill: owned.has(e.id) ? void 0 : t("colNotOwned"),
		search: stripTags(e.description ?? "")
	}));
	const e = rows.find((x) => x.id === sel);
	const detail = e ? {
		splash: e.inventoryIcon,
		name: e.name,
		body: e.description ? u("p", {
			class: "rlc-vt-line",
			children: stripTags(e.description)
		}) : null
	} : null;
	return u(Vitrine, {
		square: true,
		items,
		placeholder: t("search"),
		onPick: (i) => setSel(Number(i.id)),
		detail,
		onClose: () => setSel(null),
		tools: u(x, { children: [u(OwnSelect, {
			value: f.own,
			rows,
			owned: (x) => owned.has(x.id),
			onChange: (own) => set({ own })
		}), u(SortSelect, {
			value: f.sort,
			onChange: (sort) => set({ sort })
		})] })
	});
}
function SpellsTab({ spells }) {
	const [f, set] = useSaved("spells", { mode: "" });
	const [sel, setSel] = d(null);
	const modeN = tally(spells, (s) => s.gameModes);
	const items = spells.filter((s) => !f.mode || s.gameModes.includes(f.mode)).sort((a, b) => a.name.localeCompare(b.name)).map((s) => ({
		id: s.id,
		name: s.name,
		art: s.iconPath,
		owned: true
	}));
	const s = spells.find((x) => x.id === sel);
	const detail = s ? {
		splash: s.iconPath,
		name: s.name,
		body: u(x, { children: [
			u("p", {
				class: "rlc-vt-line",
				children: stripTags(s.description)
			}),
			u("h3", {
				class: "rlc-vt-sub",
				children: t("colModes")
			}),
			u("div", {
				class: "rlc-vt-modes",
				children: modeNames(s.gameModes).map((m) => u("span", { children: m }, m))
			})
		] })
	} : null;
	return u(Vitrine, {
		square: true,
		items,
		placeholder: t("search"),
		onPick: (i) => setSel(Number(i.id)),
		detail,
		onClose: () => setSel(null),
		tools: u(Select, {
			label: t("colModes"),
			value: f.mode,
			options: [[
				"",
				t("colAllModes"),
				spells.length
			], ...counted(MODES, modeN, (m) => t(`colMode_${m}`), f.mode)],
			onChange: (mode) => set({ mode })
		})
	});
}
var SECTIONS, ICONS, RARITIES, TOP_RARITIES, rarityOf, CLASSES, PRESTIGE, MODES, modeNames, compact, masteryLine, stripTags, ownTest, rarityName, counted, band, BANDS, RARITY_TAGS, byNameOrRecent;
function init_Collection() {
	return (init_Collection = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_RightColumn();
		init_Crossfade();
		init_useDecoded();
		init_Drawer();
		init_format();
		init_data();
		init_Runes();
		init_Vitrine();
		init_jsxRuntime();
		SECTIONS = [
			["colSecChampions", [
				["champions", "colChampions"],
				["skins", "colSkins"],
				["chromas", "colChromas"]
			]],
			["colSecCosmetics", [
				["icons", "colIcons"],
				["wards", "colWards"],
				["emotes", "colEmotes"]
			]],
			["colSecGame", [["runes", "colRunes"], ["spells", "colSpells"]]]
		];
		ICONS = {
			champions: u(x, { children: u("path", { d: "M12 3 4 7v5c0 5 3.5 8 8 9 4.5-1 8-4 8-9V7z" }) }),
			skins: u(x, { children: u("path", { d: "M4 20 12 4l8 16M8 13h8" }) }),
			chromas: u(x, { children: [u("circle", {
				cx: "12",
				cy: "12",
				r: "8"
			}), u("path", { d: "M12 4v16M4 12h16" })] }),
			icons: u(x, { children: [u("circle", {
				cx: "12",
				cy: "9",
				r: "4"
			}), u("path", { d: "M5 20c1-4 4-6 7-6s6 2 7 6" })] }),
			wards: u(x, { children: u("path", { d: "M12 3v18M7 8h10l-2 6H9z" }) }),
			emotes: u(x, { children: [u("circle", {
				cx: "12",
				cy: "12",
				r: "8"
			}), u("path", { d: "M9 10h.01M15 10h.01M8.5 14.5c2 2 5 2 7 0" })] }),
			runes: u(x, { children: u("path", { d: "M12 3 20 12 12 21 4 12z" }) }),
			spells: u(x, { children: u("path", { d: "M13 3 6 13h5l-1 8 8-11h-5z" }) })
		};
		RARITIES = [
			"kNoRarity",
			"kRare",
			"kEpic",
			"kLegendary",
			"kMythic",
			"kUltimate",
			"kTranscendent",
			"kExalted"
		];
		TOP_RARITIES = new Set(RARITIES.slice(3));
		rarityOf = (r) => RARITIES.includes(r ?? "") ? r : "kNoRarity";
		CLASSES = [
			"assassin",
			"fighter",
			"mage",
			"marksman",
			"support",
			"tank"
		];
		PRESTIGE = /prestig/i;
		MODES = [
			"CLASSIC",
			"SWIFTPLAY",
			"ARAM",
			"CHERRY",
			"URF",
			"ONEFORALL",
			"NEXUSBLITZ",
			"ULTBOOK",
			"KINGPORO",
			"DOOMBOTSTEEMO",
			"JADE",
			"PRACTICETOOL",
			"TUTORIAL"
		];
		modeNames = (modes) => MODES.filter((m) => modes.includes(m)).map((m) => t(`colMode_${m}`));
		compact = () => new Intl.NumberFormat(locale(), { notation: "compact" });
		masteryLine = (m) => `${t("profileMastery")} ${m.championLevel} · ${compact().format(m.championPoints)}`;
		stripTags = (s) => s.replace(/<[^>]*>/g, "");
		ownTest = (own, owned) => own === "all" || own === "owned" === owned;
		rarityName = (k) => t(`colRarity_${k}`);
		counted = (keys, n, label, chosen) => keys.filter((k) => n.get(k) || k === chosen).map((k) => [
			k,
			label(k),
			n.get(k) ?? 0
		]);
		band = (level) => level >= 10 ? "10" : level >= 5 ? "5" : level >= 1 ? "1" : "0";
		BANDS = [
			"10",
			"5",
			"1",
			"0"
		];
		RARITY_TAGS = [
			...RARITIES,
			"prestige",
			"legacy"
		];
		byNameOrRecent = (sort) => sort === "recent" ? (a, b) => b.id - a.id : (a, b) => a.name.localeCompare(b.name);
	})))();
}

init_Collection();
export { Collection };