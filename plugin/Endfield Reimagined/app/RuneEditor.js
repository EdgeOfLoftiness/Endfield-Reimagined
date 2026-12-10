import { n as __esmMin, r as __exportAll } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { S as init_preact, f as T, h as init_hooks, l as A, m as d, n as u, t as init_jsxRuntime, w as x } from "./vendor.js";
import { d as request, u as init_request } from "./lcu.js";
import { F as init_useAction, I as useAction, O as init_useEscape, S as init_Crossfade, d as init_RoleIcon, f as roleOf, h as init_geometry, k as useEscape, u as RoleIcon, v as localRect, x as Crossfade } from "./ui.js";
import { i as getJson, o as init_data } from "./screens-profile.js";
import { A as init_walls, P as wallUrl, j as useRandomWall, k as backdropTone } from "./endfield.js";
import { R as Confirm, bt as setPrefs, vt as init_prefs, yt as prefs, z as init_Confirm } from "./shell.js";

function RecommendIcon({ size = 14 }) {
	return u("svg", {
		class: "rlc-re-recicon",
		viewBox: "0 0 16 16",
		width: size,
		height: size,
		"aria-hidden": "true",
		children: [
			u("path", {
				d: "M5.5 3.3 8 .8l2.5 2.5M12.7 5.5 15.2 8l-2.5 2.5M10.5 12.7 8 15.2l-2.5-2.5M3.3 10.5.8 8l2.5-2.5",
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1.3",
				"stroke-linecap": "square"
			}),
			u("path", {
				d: "M9.6 3.9 5.7 8.6h2.6l-1.9 3.5 3.9-4.7H7.7z",
				fill: "currentColor"
			}),
			u("path", {
				d: "M13.2 1.2h1.6v1.6",
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "1",
				opacity: ".6"
			})
		]
	});
}
function init_RecommendIcon() {
	return (init_RecommendIcon = __esmMin((() => {
		init_jsxRuntime();
	})))();
}

function slotsOf(style) {
	const keystone = style.slots.find((s) => /KeyStone/i.test(s.type))?.perks ?? style.slots[0]?.perks ?? [];
	const shards = style.slots.filter((s) => /StatMod/i.test(s.type)).map((s) => s.perks);
	return {
		keystone,
		rows: style.slots.filter((s) => !/KeyStone|StatMod/i.test(s.type)).map((s) => s.perks),
		shards: shards.length ? shards : style.slots.slice(4, 7).map((s) => s.perks)
	};
}
function fromPage(page, styles) {
	const ids = page.selectedPerkIds ?? [];
	const primary = page.primaryStyleId || styles[0]?.id || 0;
	const style = find(styles, primary);
	const fallback = style?.defaultPerks ?? [];
	const pick = (i) => ids[i] ?? fallback[i] ?? 0;
	return {
		primary,
		sub: page.subStyleId || style?.defaultSubStyle || 0,
		keystone: pick(0),
		primaryPerks: [
			pick(1),
			pick(2),
			pick(3)
		],
		secondary: [ids[4], ids[5]].filter((x) => !!x),
		shards: [
			pick(6),
			pick(7),
			pick(8)
		]
	};
}
function pickSecondary(d, perk, styles) {
	const rows = slotsOf(find(styles, d.sub) ?? styles[0]).rows;
	const rowOf = (p) => rows.findIndex((r) => r.includes(p));
	const row = rowOf(perk);
	if (row < 0) return d;
	const kept = d.secondary.filter((p) => rowOf(p) !== row);
	return {
		...d,
		secondary: [...kept, perk].slice(-2)
	};
}
function changePrimary(d, primary, styles) {
	const style = find(styles, primary);
	if (!style) return d;
	const def = style.defaultPerks;
	const sub = d.sub === primary || !style.allowedSubStyles.includes(d.sub) ? style.defaultSubStyle : d.sub;
	return {
		primary,
		sub,
		keystone: def[0] ?? 0,
		primaryPerks: [
			def[1] ?? 0,
			def[2] ?? 0,
			def[3] ?? 0
		],
		secondary: sub === d.sub ? d.secondary : [],
		shards: d.shards
	};
}
var plain, find, fromIds, selectedIds, isComplete, changeSub;
function init_runeLogic() {
	return (init_runeLogic = __esmMin((() => {
		plain = (html) => (html ?? "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
		find = (styles, id) => styles.find((s) => s.id === id);
		fromIds = (primary, sub, ids) => ({
			primary,
			sub,
			keystone: ids[0] ?? 0,
			primaryPerks: [
				ids[1] ?? 0,
				ids[2] ?? 0,
				ids[3] ?? 0
			],
			secondary: [ids[4], ids[5]].filter((x) => !!x),
			shards: [
				ids[6] ?? 0,
				ids[7] ?? 0,
				ids[8] ?? 0
			]
		});
		selectedIds = (d) => [
			d.keystone,
			...d.primaryPerks,
			...d.secondary,
			...d.shards
		];
		isComplete = (d) => d.keystone > 0 && d.primaryPerks.every((p) => p > 0) && d.secondary.length === 2 && d.shards.every((p) => p > 0);
		changeSub = (d, sub) => sub === d.sub ? d : {
			...d,
			sub,
			secondary: []
		};
	})))();
}

function parseOpgg(body) {
	const d = body?.data;
	if (!d || !Array.isArray(d.rune_pages)) return null;
	const ids = d.summoner_spells?.[0]?.ids;
	const spells = ids?.length === 2 ? [ids[0], ids[1]] : null;
	const recs = [];
	for (const page of d.rune_pages) {
		const b = page.builds?.[0];
		const perks = [
			...b?.primary_rune_ids ?? [],
			...b?.secondary_rune_ids ?? [],
			...b?.stat_mod_ids ?? []
		];
		if (!b?.primary_page_id || !b.secondary_page_id || perks.length !== 9 || (b.play ?? 0) < 30) continue;
		recs.push({
			primary: b.primary_page_id,
			sub: b.secondary_page_id,
			perks,
			win: b.play ? (b.win ?? 0) / b.play : 0,
			pick: page.pick_rate ?? 0,
			spells
		});
		if (recs.length === 3) break;
	}
	return recs;
}
function recommend(region, championId, position, enemyId = 0) {
	const key = `${region}/${championId}/${position}/${enemyId}`;
	let entry = cache.get(key);
	if (!entry) {
		const url = `https://lol-api-champion.op.gg/api/${region}/champions/ranked/${championId}/${position}${enemyId > 0 ? `?target_champion=${enemyId}` : ""}`;
		entry = opgg.get(url).then(parseOpgg).catch(() => null).then((recs) => {
			if (!recs) cache.delete(key);
			return recs;
		});
		cache.set(key, entry);
	}
	return entry;
}
async function recommendVs(region, championId, position, enemyId) {
	if (enemyId > 0) {
		const vs = await recommend(region, championId, position, enemyId);
		if (vs?.length) return {
			recs: vs,
			general: false
		};
	}
	return {
		recs: await recommend(region, championId, position),
		general: enemyId > 0
	};
}
var opgg, OPGG_REGION, MIN_GAMES, POSITIONS, opggPosition, cache;
function init_opgg() {
	return (init_opgg = __esmMin((() => {
		opgg = { get: async (url) => {
			const r = await fetch(url);
			return r.ok ? r.json() : null;
		} };
		OPGG_REGION = "global";
		MIN_GAMES = 30;
		POSITIONS = {
			TOP: "TOP",
			JUNGLE: "JUNGLE",
			MIDDLE: "MID",
			MID: "MID",
			BOTTOM: "ADC",
			ADC: "ADC",
			UTILITY: "SUPPORT",
			SUPPORT: "SUPPORT"
		};
		opggPosition = (pos) => POSITIONS[(pos ?? "").toUpperCase()] ?? null;
		cache = new Map();
	})))();
}

var RuneEditor_exports = __exportAll({ RuneEditor: () => RuneEditor });
function spellOrder([a, b], me) {
	return me.spell2Id === FLASH && a === FLASH || me.spell1Id === FLASH && b === FLASH ? {
		spell1Id: b,
		spell2Id: a
	} : {
		spell1Id: a,
		spell2Id: b
	};
}
function target(pages, prefer) {
	const editable = pages.filter((p) => p.isEditable);
	return editable.find((p) => p.id === prefer) ?? editable.find((p) => p.current) ?? editable[0] ?? null;
}
async function applyRec(rec, opts) {
	const body = {
		name: opts.name,
		primaryStyleId: rec.primary,
		subStyleId: rec.sub,
		selectedPerkIds: rec.perks,
		current: true
	};
	const inventory = await getJson(INVENTORY);
	let id = null;
	if (inventory?.canAddCustomPage) id = (await request("POST", PAGES, body))?.id ?? null;
	else {
		const page = target(opts.pages, opts.prefer);
		if (page) {
			await request("PUT", `${PAGES}/${page.id}`, {
				...page,
				...body
			});
			if (!page.current) await request("PUT", CURRENT, page.id);
			id = page.id;
		}
	}
	if (opts.me && rec.spells) await request("PATCH", MY_SELECTION, spellOrder(rec.spells, opts.me));
	return id;
}
function useApplyOnLock(lcu, reco, locked, sessionId) {
	const done = T(null);
	const championId = reco?.championId ?? 0;
	const enemy = prefs.value.runesMatchup ? reco?.laneEnemy ?? 0 : 0;
	A(() => {
		if (!reco || !locked || championId <= 0 || !prefs.value.runesApplyOnLock) return;
		const key = `${sessionId}/${championId}/${enemy}`;
		if (done.current === key) return;
		done.current = key;
		const pos = opggPosition(reco.position) ?? "MID";
		recommendVs(regionOf(lcu), championId, pos, enemy).then(({ recs }) => recs?.[0] ? applyRec(recs[0], {
			name: recName(reco, pos),
			pages: lcu.perkPages.value.data ?? [],
			prefer: lcu.currentPerkPage.value.data?.id ?? null,
			me: reco.me
		}) : null).catch(() => {});
	}, [
		locked,
		championId,
		sessionId,
		enemy
	]);
}
function recTitle(page) {
	const descriptor = page.keystone?.recommendationDescriptor ?? "";
	const base = descriptor.length <= 48 ? descriptor.split(",").map((s) => s.trim()) : [];
	const raw = page.primaryRecommendationAttribute ?? "";
	const extra = ATTRIBUTES[raw] ?? raw.replace(/^k(?=[A-Z])/, "").replace(/([a-z])([A-Z])/g, "$1 $2");
	const parts = [...base, extra].filter((x, i, all) => !!x && all.indexOf(x) === i);
	return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} & ${parts[parts.length - 1]}` : parts[0] ?? page.keystone?.name ?? "";
}
function useOpggRecs(reco, lane, vs, on) {
	const matchup = prefs.value.runesMatchup;
	const wanted = vs ?? reco?.laneEnemy ?? 0;
	const enemy = reco && matchup && wanted > 0 && reco.enemies.includes(wanted) ? wanted : 0;
	const champion = reco?.championId ?? 0;
	const [state, setState] = d({
		recs: void 0,
		general: false
	});
	A(() => {
		if (!on || champion <= 0) return;
		let live = true;
		setState({
			recs: void 0,
			general: false
		});
		recommendVs(OPGG_REGION, champion, lane, enemy).then((r) => live && setState(r));
		return () => void (live = false);
	}, [
		on,
		champion,
		lane,
		enemy
	]);
	const askVs = matchup && vs === null && enemy === 0 && !!reco?.enemies.some((id) => id > 0);
	return {
		...state,
		enemy,
		askVs,
		matchup
	};
}
function useGamePages(reco, lane) {
	const champion = reco?.championId ?? 0;
	const position = lane ? roleOf(lane) : "NONE";
	const map = reco?.mapId ?? 11;
	const [pages, setPages] = d(void 0);
	A(() => {
		if (champion <= 0) return void setPages(null);
		let live = true;
		setPages(void 0);
		getJson(`/lol-perks/v1/recommended-pages/champion/${champion}/position/${encodeURIComponent(position)}/map/${map}`).then((r) => live && setPages(Array.isArray(r) ? r.filter((p) => p.perks?.length === 9 && p.keystone) : null));
		return () => void (live = false);
	}, [
		champion,
		position,
		map
	]);
	return pages;
}
function RuneEditor({ lcu, mode, initialPageId = null, initialTab = "editor", reco = null, onClose }) {
	const [styles, setStyles] = d([]);
	const [perks, setPerks] = d(new Map());
	const [inventory, setInventory] = d(null);
	const loadInventory = () => void getJson(INVENTORY).then(setInventory);
	A(() => {
		let live = true;
		getJson("/lol-perks/v1/styles").then((s) => live && setStyles(s ?? []));
		getJson("/lol-perks/v1/perks").then((p) => live && setPerks(new Map((p ?? []).map((x) => [x.id, x]))));
		loadInventory();
		return () => void (live = false);
	}, []);
	const pages = lcu.perkPages.value.data ?? [];
	const [pageId, setPageId] = d(initialPageId);
	const page = pages.find((p) => p.id === pageId) ?? pages.find((p) => p.current) ?? pages[0] ?? null;
	const [draft, setDraft] = d(null);
	const [name, setName] = d("");
	A(() => {
		if (!styles.length) return;
		if (page) {
			setDraft(fromPage(page, styles));
			setName(page.name);
		} else {
			const s = styles[0];
			setDraft(fromIds(s.id, s.defaultSubStyle, s.defaultPerks));
			setName("");
		}
	}, [
		page?.id,
		page?.lastModified,
		styles.length
	]);
	const view = prefs.value.runeView;
	const detail = view === "detail";
	const [tab, setTab] = d(reco ? initialTab : "editor");
	const [source, setSource] = d("game");
	const [vs, setVs] = d(null);
	const [open, setOpen] = d(null);
	const [listOpen, setListOpen] = d(false);
	const [deleting, setDeleting] = d(false);
	const [tip, setTip] = d(null);
	const root = T(null);
	useEscape(() => {
		if (deleting) return;
		if (open) setOpen(null);
		else onClose();
	});
	A(() => {
		setOpen(null);
		setTip(null);
	}, [
		view,
		tab,
		page?.id
	]);
	const assigned = opggPosition(reco?.position);
	const gamePages = useGamePages(reco, assigned);
	const lane = assigned ?? opggPosition(gamePages?.[0]?.position) ?? "MID";
	const canRecommend = !!reco;
	const opgg = !!reco && prefs.value.runesAuto;
	const op = useOpggRecs(reco, lane, vs, tab === "recommender" && source === "opgg" && opgg);
	const save = useAction(() => request("PUT", `${PAGES}/${page.id}`, {
		...page,
		name: name.trim() || page.name,
		primaryStyleId: draft.primary,
		subStyleId: draft.sub,
		selectedPerkIds: selectedIds(draft)
	}));
	const create = useAction(async () => {
		const created = await request("POST", PAGES, {
			name: t("newPage"),
			primaryStyleId: draft?.primary,
			subStyleId: draft?.sub,
			selectedPerkIds: draft ? selectedIds(draft) : [],
			current: true
		});
		if (created?.id) setPageId(created.id);
		loadInventory();
	});
	const choose = useAction((id) => request("PUT", CURRENT, id));
	const takeRec = useAction(async (rec, withSpells) => {
		const id = await applyRec(rec, {
			name: (reco ? recName(reco, lane) : "") || t("newPage"),
			pages,
			prefer: page?.id ?? null,
			me: withSpells ? reco?.me : null
		});
		if (id) setPageId(id);
		setTab("editor");
	});
	const takeGame = {
		pending: takeRec.pending,
		run: (g) => takeRec.run({
			primary: g.primaryPerkStyleId,
			sub: g.secondaryPerkStyleId,
			perks: (g.perks ?? []).map((p) => p.id),
			win: 0,
			pick: 0,
			spells: null
		}, false)
	};
	const canCreate = inventory?.canAddCustomPage !== false;
	const primary = styles.find((s) => s.id === draft?.primary);
	const sub = styles.find((s) => s.id === draft?.sub);
	const wall = useRandomWall();
	const tone = backdropTone(wall?.luma);
	const showTip = (id, el) => {
		const box = root.current ? localRect(root.current) : null;
		if (!box) return;
		const r = localRect(el);
		const up = r.top - box.top > 150;
		const x = Math.min(Math.max(r.left + r.width / 2 - box.left, 148), box.width - TIP_HALF - 8);
		setTip({
			id,
			x,
			y: up ? r.top - box.top - 10 : r.bottom - box.top + 10,
			up
		});
	};
	const hideTip = () => setTip(null);
	const rune = (id, on, onPick, kind, key = id) => {
		const p = perks.get(id);
		return u("button", {
			type: "button",
			class: "rlc-re-rune",
			"data-kind": kind,
			"data-id": id,
			"aria-pressed": on,
			"aria-label": p?.name ?? "",
			onMouseEnter: (e) => showTip(id, e.currentTarget),
			onMouseLeave: hideTip,
			onFocus: (e) => showTip(id, e.currentTarget),
			onBlur: hideTip,
			onClick: onPick,
			children: p?.iconPath ? u("img", {
				src: p.iconPath,
				alt: "",
				draggable: false
			}) : null
		}, key);
	};
	const treeIcon = (s) => s?.iconPath ? u("img", {
		src: s.iconPath,
		alt: "",
		draggable: false
	}) : null;
	const trees = (list, current, onPick) => list.map((s) => u("button", {
		type: "button",
		class: "rlc-re-tree-pick",
		"data-tree": s.id,
		"aria-pressed": s.id === current,
		"aria-label": s.name,
		title: s.name,
		onClick: () => s.id !== current && onPick(s.id),
		children: treeIcon(s)
	}, s.id));
	const pickPrimary = (id) => draft && setDraft(changePrimary(draft, id, styles));
	const pickSub = (id) => draft && setDraft(changeSub(draft, id));
	const subChoices = sub && primary ? styles.filter((s) => s.id !== primary.id && primary.allowedSubStyles.includes(s.id)) : [];
	let board = null;
	if (draft && primary) {
		const main = slotsOf(primary);
		const subRows = sub ? slotsOf(sub).rows : [];
		const rowOf = (id) => subRows.findIndex((r) => r.includes(id));
		const setShard = (i, id) => {
			const next = [...draft.shards];
			next[i] = id;
			setDraft({
				...draft,
				shards: next
			});
		};
		const setMinor = (i, id) => {
			const next = [...draft.primaryPerks];
			next[i] = id;
			setDraft({
				...draft,
				primaryPerks: next
			});
		};
		if (!detail) board = u("div", {
			class: "rlc-re-board",
			"data-view": "quick",
			children: [u("section", {
				class: "rlc-re-col",
				"data-tree": primary.id,
				"data-side": "primary",
				children: [u("div", {
					class: "rlc-re-ghead",
					children: [u("span", {
						class: "rlc-re-tree-big",
						children: treeIcon(primary)
					}), u("div", {
						class: "rlc-re-trees",
						role: "group",
						"aria-label": t("runePrimary"),
						children: trees(styles, primary.id, pickPrimary)
					})]
				}), u("div", {
					class: "rlc-re-rows",
					children: [
						u("div", {
							class: "rlc-re-label",
							children: t("runeKeystones")
						}),
						u("div", {
							class: "rlc-re-slot",
							"data-kind": "key",
							"data-done": main.keystone.includes(draft.keystone),
							children: main.keystone.map((id) => rune(id, draft.keystone === id, () => setDraft({
								...draft,
								keystone: id
							}), "key"))
						}),
						main.rows.map((row, i) => u("div", {
							class: "rlc-re-slot",
							"data-done": row.includes(draft.primaryPerks[i] ?? 0),
							children: row.map((id) => rune(id, draft.primaryPerks[i] === id, () => setMinor(i, id)))
						}, `p${i}`))
					]
				})]
			}), u("section", {
				class: "rlc-re-col",
				"data-tree": sub?.id ?? 0,
				"data-side": "sub",
				children: [u("div", {
					class: "rlc-re-ghead",
					children: [u("span", {
						class: "rlc-re-tree-big",
						children: treeIcon(sub)
					}), u("div", {
						class: "rlc-re-trees",
						role: "group",
						"aria-label": t("runeSecondary"),
						children: trees(subChoices, draft.sub, pickSub)
					})]
				}), u("div", {
					class: "rlc-re-rows",
					children: [subRows.map((row, i) => u("div", {
						class: "rlc-re-slot",
						"data-done": row.some((id) => draft.secondary.includes(id)),
						children: row.map((id) => rune(id, draft.secondary.includes(id), () => setDraft(pickSecondary(draft, id, styles))))
					}, `s${i}`)), u("div", {
						class: "rlc-re-shards",
						children: main.shards.map((row, i) => u("div", {
							class: "rlc-re-slot",
							"data-kind": "shard",
							"data-done": row.includes(draft.shards[i] ?? 0),
							children: row.map((id) => rune(id, draft.shards[i] === id, () => setShard(i, id), "shard", `${i}-${id}`))
						}, `f${i}`))
					})]
				})]
			})]
		});
		else {
			const line = (key, kind, selected, options, onPick) => {
				const p = selected ? perks.get(selected) : void 0;
				const expanded = open === key;
				const toggle = () => setOpen(expanded ? null : key);
				return u("div", {
					class: "rlc-re-line",
					"data-kind": kind,
					"data-open": expanded ? "" : void 0,
					"data-many": options.length > 4 ? "" : void 0,
					children: [u("button", {
						type: "button",
						class: "rlc-re-line-icon",
						"aria-expanded": expanded,
						"aria-label": p?.name ?? t("runePickOne"),
						onClick: toggle,
						children: p?.iconPath ? u("img", {
							src: p.iconPath,
							alt: "",
							draggable: false
						}) : u("i", {})
					}), expanded ? u("div", {
						class: "rlc-re-line-opts",
						role: "group",
						"aria-label": p?.name ?? t("runePickOne"),
						children: options.map((id) => rune(id, id === selected, () => {
							onPick(id);
							setOpen(null);
							hideTip();
						}, kind === "key" ? "key" : kind === "shard" ? "shard" : void 0, `${key}-${id}`))
					}) : u("button", {
						type: "button",
						class: "rlc-re-line-text",
						onClick: toggle,
						children: [kind === "shard" ? null : u("b", { children: p?.name ?? t("runePickOne") }), u("span", { children: p ? plain(p.shortDesc ?? p.longDesc) : t("runePickHint") })]
					})]
				}, key);
			};
			const head = (key, s, list, current, onPick) => {
				const expanded = open === key;
				const toggle = () => setOpen(expanded ? null : key);
				return u("div", {
					class: "rlc-re-line",
					"data-kind": "tree",
					"data-open": expanded ? "" : void 0,
					children: [u("button", {
						type: "button",
						class: "rlc-re-tree-big",
						"aria-expanded": expanded,
						"aria-label": s?.name ?? "",
						onClick: toggle,
						children: treeIcon(s)
					}), expanded ? u("div", {
						class: "rlc-re-trees",
						role: "group",
						"aria-label": s?.name ?? "",
						children: trees(list, current, (id) => {
							onPick(id);
							setOpen(null);
						})
					}) : u("button", {
						type: "button",
						class: "rlc-re-line-text",
						onClick: toggle,
						children: [u("b", { children: s?.name ?? "" }), u("span", { children: plain(s?.tooltip) })]
					})]
				});
			};
			const chosen = [...draft.secondary].sort((a, b) => rowOf(a) - rowOf(b));
			const subLine = (i) => {
				const selected = chosen[i];
				const other = chosen[1 - i];
				const options = subRows.filter((_, r) => other === void 0 || r !== rowOf(other)).flat();
				return line(`s${i}`, "minor", selected, options, (id) => setDraft({
					...draft,
					secondary: other === void 0 ? [...draft.secondary.filter((x) => x !== selected), id].slice(-2) : [other, id]
				}));
			};
			board = u("div", {
				class: "rlc-re-board",
				"data-view": "detail",
				children: [u("section", {
					class: "rlc-re-col",
					"data-tree": primary.id,
					"data-side": "primary",
					children: [
						head("tp", primary, styles, primary.id, pickPrimary),
						u("div", {
							class: "rlc-re-label",
							children: t("runeKeystones")
						}),
						line("k", "key", draft.keystone, main.keystone, (id) => setDraft({
							...draft,
							keystone: id
						})),
						main.rows.map((row, i) => line(`p${i}`, "minor", draft.primaryPerks[i], row, (id) => setMinor(i, id)))
					]
				}), u("section", {
					class: "rlc-re-col",
					"data-tree": sub?.id ?? 0,
					"data-side": "sub",
					children: [
						head("ts", sub, subChoices, draft.sub, pickSub),
						subLine(0),
						subLine(1),
						u("div", {
							class: "rlc-re-shards",
							children: main.shards.map((row, i) => line(`f${i}`, "shard", draft.shards[i], row, (id) => setShard(i, id)))
						})
					]
				})]
			});
		}
	}
	let recs = null;
	let recHint = t("runeRecoHint");
	if (tab === "recommender" && reco) {
		const icon = (id, fallback) => perks.get(id)?.iconPath ?? fallback;
		const row = (ids, fallbacks, tree) => u("span", {
			class: "rlc-re-gcard-row",
			"data-tree": tree,
			children: ids.map((id, j) => icon(id, fallbacks[j]) ? u("img", {
				src: icon(id, fallbacks[j]),
				alt: perks.get(id)?.name ?? ""
			}, j) : u("i", {}, j))
		});
		const opggOn = source === "opgg" && opgg;
		let cards;
		if (reco.championId <= 0) cards = u("p", {
			class: "rlc-re-reco-note",
			children: t("runeRecoNoChamp")
		});
		else if (opggOn) {
			const enemyName = reco.champions.get(op.enemy)?.name ?? "";
			recHint = op.askVs ? t("runeRecoPickVs") : op.enemy > 0 && op.general && op.recs?.length ? t("runeRecoFew") : op.enemy > 0 && !op.general ? `${t("runeRecoAgainst")} ${enemyName}` : t("runeRecoGeneral");
			cards = op.recs === void 0 ? u("p", {
				class: "rlc-re-reco-note",
				children: t("runeRecoLoading")
			}) : !op.recs?.length ? u("p", {
				class: "rlc-re-reco-note",
				children: t("runeRecoNone")
			}) : u("div", {
				class: "rlc-re-gcards",
				"data-source": "opgg",
				children: op.recs.map((r, i) => u("button", {
					type: "button",
					class: "rlc-re-gcard",
					"data-tree": r.primary,
					disabled: takeRec.pending,
					onClick: () => takeRec.run(r, true),
					children: [
						u("img", {
							class: "rlc-re-gcard-key",
							src: icon(r.perks[0]),
							alt: ""
						}),
						row(r.perks.slice(1, 4), [], r.primary),
						u("b", { children: perks.get(r.perks[0])?.name ?? "" }),
						row(r.perks.slice(4, 6), [], r.sub),
						u("span", {
							class: "rlc-re-gcard-stats",
							children: [
								u("em", {
									class: "rlc-re-rec-wr",
									title: t("runeWinRate"),
									children: pct(r.win)
								}),
								t("runeWinRate"),
								" · ",
								pct(r.pick),
								" ",
								t("runeUsage")
							]
						}),
						r.spells ? u("span", {
							class: "rlc-re-gcard-spells",
							title: t("runeSpells"),
							children: r.spells.map((id) => {
								const sp = reco.spells.get(id);
								return sp?.icon ? u("img", {
									src: sp.icon,
									alt: sp.name
								}, id) : null;
							})
						}) : null
					]
				}, i))
			});
		} else cards = gamePages === void 0 ? u("p", {
			class: "rlc-re-reco-note",
			children: t("runeRecoLoading")
		}) : !gamePages?.length ? u("p", {
			class: "rlc-re-reco-note",
			children: t("runeRecoNone")
		}) : u("div", {
			class: "rlc-re-gcards",
			"data-source": "game",
			children: gamePages.map((g, i) => {
				const ids = (g.perks ?? []).map((p) => p.id);
				const paths = (g.perks ?? []).map((p) => p.iconPath);
				return u("button", {
					type: "button",
					class: "rlc-re-gcard",
					"data-tree": g.primaryPerkStyleId,
					disabled: takeGame.pending,
					onClick: () => takeGame.run(g),
					children: [
						u("img", {
							class: "rlc-re-gcard-key",
							src: icon(g.keystone.id, g.keystone.iconPath),
							alt: ""
						}),
						row(ids.slice(1, 4), paths.slice(1, 4), g.primaryPerkStyleId),
						u("b", { children: recTitle(g) }),
						row(ids.slice(4, 6), paths.slice(4, 6), g.secondaryPerkStyleId)
					]
				}, g.recommendationId ?? i);
			})
		});
		recs = u("div", {
			class: "rlc-re-recview",
			children: [u("div", {
				class: "rlc-re-filters",
				children: [u("div", {
					class: "rlc-re-filter",
					children: [u("span", {
						class: "rlc-re-flabel",
						children: t("runeLane")
					}), u("span", {
						class: "rlc-re-lane",
						title: t(assigned ? "runeLaneAssigned" : "runeLaneChampion"),
						children: [
							u(RoleIcon, { role: roleOf(lane) }),
							t(POS_TEXT[lane]),
							u("small", { children: t(assigned ? "runeLaneAssigned" : "runeLaneChampion") })
						]
					})]
				}), opggOn && op.matchup ? u("div", {
					class: "rlc-re-filter",
					children: [u("span", {
						class: "rlc-re-flabel",
						children: t("runeVs")
					}), u("div", {
						class: "rlc-re-vs",
						children: [u("button", {
							type: "button",
							class: "rlc-re-vs-all",
							"aria-pressed": op.enemy === 0,
							onClick: () => setVs(0),
							children: t("runeVsAll")
						}), reco.enemies.map((id, i) => {
							if (id <= 0) return u("span", {
								class: "rlc-re-vs-empty",
								title: t("runeVsPicking")
							}, `e${i}`);
							const c = reco.champions.get(id);
							return u("button", {
								type: "button",
								class: "rlc-re-vs-champ",
								"aria-pressed": op.enemy === id,
								"aria-label": c?.name ?? "",
								title: c?.name,
								onClick: () => setVs(id),
								children: c?.icon ? u("img", {
									src: c.icon,
									alt: ""
								}) : null
							}, id);
						})]
					})]
				}) : null]
			}), cards]
		});
	}
	const tipPerk = tip ? perks.get(tip.id) : void 0;
	return u("div", {
		class: "rlc-re",
		"data-mode": mode,
		"data-view": view,
		"data-tab": tab,
		ref: root,
		role: "dialog",
		"aria-label": t("runePages"),
		children: [
			u("div", {
				class: "rlc-re-art",
				"data-primary": draft?.primary,
				"data-sub": draft?.sub,
				"aria-hidden": "true",
				style: {
					"--re-dim": String(tone.dim),
					"--re-blur": `${tone.blur}px`
				},
				children: u(Crossfade, {
					src: wall ? wallUrl(wall.file) : null,
					class: "rlc-re-art-splash"
				})
			}),
			u("header", {
				class: "rlc-re-top",
				children: [
					canRecommend ? u("div", {
						class: "rlc-re-tabs",
						role: "tablist",
						children: [u("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "recommender",
							onClick: () => setTab("recommender"),
							children: [u(RecommendIcon, {}), t("runeRecommender")]
						}), u("button", {
							type: "button",
							role: "tab",
							"aria-selected": tab === "editor",
							onClick: () => setTab("editor"),
							children: t("runeEditor")
						})]
					}) : null,
					tab === "editor" ? u("div", {
						class: "rlc-re-name",
						children: [
							u("span", {
								"aria-hidden": "true",
								children: "✎"
							}),
							u("input", {
								class: "rlc-re-name-input",
								"aria-label": t("pageName"),
								value: name,
								maxLength: 50,
								disabled: !page?.isEditable,
								onInput: (e) => setName(e.currentTarget.value)
							}),
							u("button", {
								type: "button",
								class: "rlc-re-list-toggle",
								"aria-label": t("runePages"),
								"aria-expanded": listOpen,
								onClick: () => setListOpen(!listOpen),
								children: "▾"
							}),
							listOpen ? u("div", {
								class: "rlc-re-list",
								role: "menu",
								children: pages.map((p) => u("button", {
									type: "button",
									role: "menuitemradio",
									class: "rlc-re-list-item",
									"aria-checked": p === page,
									disabled: choose.pending,
									onClick: () => {
										setListOpen(false);
										setPageId(p.id);
										if (!p.current) choose.run(p.id);
									},
									children: p.name
								}, p.id))
							}) : null
						]
					}) : opgg ? u("div", {
						class: "rlc-re-views",
						role: "group",
						"aria-label": t("runeRecoTitle"),
						children: [u("button", {
							type: "button",
							"aria-pressed": source === "game",
							onClick: () => setSource("game"),
							children: t("runeSourceGame")
						}), u("button", {
							type: "button",
							"aria-pressed": source === "opgg",
							onClick: () => setSource("opgg"),
							children: "OP.GG"
						})]
					}) : null,
					u("span", { class: "rlc-re-gap" }),
					tab === "editor" ? u(x, { children: [
						u("button", {
							type: "button",
							class: "rlc-button",
							"data-variant": "primary",
							disabled: !page?.isEditable || !draft || !isComplete(draft) || save.pending,
							onClick: () => save.run(),
							children: t("save")
						}),
						u("button", {
							type: "button",
							class: "rlc-re-icon",
							"aria-label": t("runeNew"),
							title: canCreate ? t("runeNew") : t("runeFull"),
							disabled: !canCreate || !draft || create.pending,
							onClick: () => create.run(),
							children: "＋"
						}),
						u("button", {
							type: "button",
							class: "rlc-re-icon",
							"aria-label": t("runeDelete"),
							title: t("runeDelete"),
							disabled: !page?.isDeletable,
							onClick: () => setDeleting(true),
							children: u("svg", {
								viewBox: "0 0 16 16",
								width: "13",
								height: "13",
								"aria-hidden": "true",
								children: u("path", {
									fill: "currentColor",
									d: "M6 1h4l1 1h3v2H2V2h3l1-1Zm-2.5 4h9l-.7 9.1A1 1 0 0 1 10.8 15H5.2a1 1 0 0 1-1-.9L3.5 5Zm3 2v6h1V7h-1Zm2 0v6h1V7h-1Z"
								})
							})
						})
					] }) : null,
					u("button", {
						type: "button",
						class: "rlc-re-close",
						"aria-label": t("close"),
						title: t("close"),
						onClick: onClose,
						children: "✕"
					})
				]
			}),
			u("div", {
				class: "rlc-re-body",
				children: tab === "recommender" ? recs : board
			}),
			u("footer", {
				class: "rlc-re-foot",
				children: [
					tab === "editor" && gamePages?.length ? u("div", {
						class: "rlc-re-quick",
						role: "group",
						"aria-label": t("runeGameRecs"),
						children: gamePages.map((g, i) => u("button", {
							type: "button",
							class: "rlc-re-quick-pick",
							"data-tree": g.primaryPerkStyleId,
							"aria-label": `${g.keystone?.name ?? ""} · ${recTitle(g)}`,
							title: `${g.keystone?.name ?? ""} · ${recTitle(g)}`,
							disabled: takeGame.pending,
							onClick: () => takeGame.run(g),
							children: g.keystone?.iconPath ? u("img", {
								src: perks.get(g.keystone.id)?.iconPath ?? g.keystone.iconPath,
								alt: ""
							}) : null
						}, g.recommendationId ?? i))
					}) : null,
					tab === "editor" ? u("div", {
						class: "rlc-re-views",
						role: "group",
						"aria-label": t("runeView"),
						children: [u("button", {
							type: "button",
							"aria-pressed": !detail,
							title: t("runeQuickHint"),
							onClick: () => setPrefs({ runeView: "quick" }),
							children: t("runeQuick")
						}), u("button", {
							type: "button",
							"aria-pressed": detail,
							title: t("runeDetailHint"),
							onClick: () => setPrefs({ runeView: "detail" }),
							children: t("runeDetail")
						})]
					}) : null,
					u("span", {
						class: "rlc-re-hint",
						children: tab === "recommender" ? recHint : t(detail ? "runeHintDetail" : "runeHintQuick")
					}),
					wall ? u("span", {
						class: "rlc-re-credit",
						children: ["ART ", wall.artist]
					}) : null
				]
			}),
			tipPerk && tip ? u("div", {
				class: "rlc-re-tip",
				role: "tooltip",
				"data-up": tip.up ? "" : void 0,
				style: {
					left: `${tip.x}px`,
					top: `${tip.y}px`
				},
				children: [u("b", { children: tipPerk.name }), u("span", { children: plain(tipPerk.longDesc ?? tipPerk.shortDesc) })]
			}) : null,
			deleting && page ? u(Confirm, {
				message: `${t("deletePageConfirm")} ${page.name}`,
				confirmLabel: t("runeDelete"),
				onConfirm: () => {
					request("DELETE", `${PAGES}/${page.id}`).then(loadInventory).catch(() => {});
					setDeleting(false);
					setPageId(null);
				},
				onCancel: () => setDeleting(false)
			}) : null
		]
	});
}
var PAGES, CURRENT, INVENTORY, MY_SELECTION, FLASH, POS_TEXT, regionOf, recName, pct, ATTRIBUTES, TIP_HALF;
function init_RuneEditor() {
	return (init_RuneEditor = __esmMin((() => {
		init_hooks();
		init_i18n();
		init_request();
		init_Confirm();
		init_prefs();
		init_Crossfade();
		init_useAction();
		init_useEscape();
		init_runeLogic();
		init_data();
		init_RoleIcon();
		init_opgg();
		init_RecommendIcon();
		init_walls();
		init_geometry();
		init_jsxRuntime();
		PAGES = "/lol-perks/v1/pages";
		CURRENT = "/lol-perks/v1/currentpage";
		INVENTORY = "/lol-perks/v1/inventory";
		MY_SELECTION = "/lol-champ-select/v1/session/my-selection";
		FLASH = 4;
		POS_TEXT = {
			TOP: "posTOP",
			JUNGLE: "posJUNGLE",
			MID: "posMIDDLE",
			ADC: "posBOTTOM",
			SUPPORT: "posUTILITY"
		};
		regionOf = (_lcu) => OPGG_REGION;
		recName = (reco, pos) => `${reco.champions.get(reco.championId)?.name ?? ""} ${t(POS_TEXT[pos])}`.trim();
		pct = (x) => new Intl.NumberFormat(locale(), {
			style: "percent",
			maximumFractionDigits: 1
		}).format(x);
		ATTRIBUTES = {
			kMana: "Mana",
			kGold: "Gold",
			kHealing: "Health Recovery",
			kMoveSpeed: "Movement",
			kBurstDamage: "Burst Damage",
			kDamagePerSecond: "Sustained Damage",
			kDurability: "Durability",
			kCooldown: "Cooldowns"
		};
		TIP_HALF = 140;
	})))();
}

export { RecommendIcon as a, useApplyOnLock as i, RuneEditor_exports as n, init_RecommendIcon as o, init_RuneEditor as r, RuneEditor as t };