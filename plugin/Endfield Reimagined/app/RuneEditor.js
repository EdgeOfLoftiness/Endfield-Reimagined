import { n as __exportAll, t as __esmMin } from "./rolldown-runtime.js";
import { a as t, n as init_i18n, r as locale } from "./i18n.js";
import { c as A, d as T, m as init_hooks, n as u, p as d, t as init_jsxRuntime, x, y as init_preact } from "./vendor.js";
import { A as init_Confirm, H as init_prefs, U as prefs, k as Confirm } from "./shell.js";
import { l as init_request, u as request } from "./lcu.js";
import { E as useAction, S as init_Crossfade, T as init_useAction, b as useEscape, f as init_useDecoded, p as useDecoded, x as Crossfade, y as init_useEscape } from "./ui.js";
import { i as init_data, n as getJson } from "./screens-profile.js";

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
var OPGG_POSITIONS, opgg, OPGG_REGION, MIN_GAMES, POSITIONS, opggPosition, cache;
function init_opgg() {
	return (init_opgg = __esmMin((() => {
		OPGG_POSITIONS = [
			"TOP",
			"JUNGLE",
			"MID",
			"ADC",
			"SUPPORT"
		];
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
function backdropChampion(pageName, champions, mastery) {
	const name = fold(pageName);
	let best = null;
	for (const [id, c] of champions) {
		const n = fold(c.name);
		if (n && (!best || n.length > best.len) && new RegExp(`(^|[^a-z0-9])${escape(n)}($|[^a-z0-9])`).test(name)) best = {
			id,
			len: n.length
		};
	}
	if (best) return best.id;
	return mastery.reduce((a, m) => !a || m.championPoints > a.championPoints ? m : a, null)?.championId ?? 0;
}
function useBackdrop(lcu, pageName, artSkin) {
	const [champions, setChampions] = d(new Map());
	const [mastery, setMastery] = d([]);
	const puuid = artSkin ? null : lcu.chatMe.value.data?.puuid;
	A(() => {
		if (artSkin) return;
		let live = true;
		lcu.game.champions().then((c) => live && setChampions(c)).catch(() => {});
		if (puuid) getJson(`/lol-champion-mastery/v1/${encodeURIComponent(puuid)}/champion-mastery`).then((m) => live && setMastery(m ?? []));
		return () => void (live = false);
	}, [!artSkin, puuid]);
	const champion = artSkin ? 0 : backdropChampion(pageName, champions, mastery);
	const skin = artSkin || champion * 1e3;
	const [url, setUrl] = d(null);
	A(() => {
		setUrl(null);
		if (!skin) return;
		let live = true;
		lcu.game.splash(skin).then((u) => live && setUrl(u)).catch(() => {});
		return () => void (live = false);
	}, [skin]);
	return useDecoded(url);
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
function RuneEditor({ lcu, mode, initialPageId = null, reco = null, artSkin = null, onClose }) {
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
	const [detail, setDetail] = d(false);
	const [listOpen, setListOpen] = d(false);
	const [recoOpen, setRecoOpen] = d(!!reco && prefs.value.runesAuto);
	const [deleting, setDeleting] = d(false);
	const [tip, setTip] = d(null);
	const root = T(null);
	useEscape(() => !deleting && onClose());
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
	const canCreate = inventory?.canAddCustomPage !== false;
	const primary = styles.find((s) => s.id === draft?.primary);
	const sub = styles.find((s) => s.id === draft?.sub);
	const art = useBackdrop(lcu, name || page?.name || "", artSkin);
	const showTip = (id, el) => {
		const r = el.getBoundingClientRect();
		const b = root.current?.getBoundingClientRect();
		setTip({
			id,
			x: r.right - (b?.left ?? 0) + 10,
			y: r.top - (b?.top ?? 0)
		});
	};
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
			onMouseLeave: () => setTip(null),
			onFocus: (e) => showTip(id, e.currentTarget),
			onBlur: () => setTip(null),
			onClick: onPick,
			children: p?.iconPath ? u("img", {
				src: p.iconPath,
				alt: ""
			}) : null
		}, key);
	};
	const desc = (id) => {
		const p = id ? perks.get(id) : void 0;
		return p ? u("span", {
			class: "rlc-re-desc",
			children: [u("b", { children: p.name }), u("span", { children: plain(detail ? p.longDesc ?? p.shortDesc : p.shortDesc ?? p.longDesc) })]
		}) : null;
	};
	const slot = (ids, selected, buttons, key, kind) => u("div", {
		class: "rlc-re-slot",
		"data-kind": kind,
		"data-done": selected ? ids.includes(selected) : false,
		children: [buttons, kind === "shard" ? null : desc(selected && ids.includes(selected) ? selected : void 0)]
	}, key);
	const treeIcon = (s) => s?.iconPath ? u("img", {
		src: s.iconPath,
		alt: ""
	}) : null;
	const pickers = (options, onPick) => options.map((s) => u("button", {
		type: "button",
		class: "rlc-re-tree-pick",
		"aria-label": s.name,
		title: s.name,
		onClick: () => onPick(s.id),
		children: treeIcon(s)
	}, s.id));
	const tipPerk = tip ? perks.get(tip.id) : void 0;
	return u("div", {
		class: "rlc-re",
		"data-mode": mode,
		ref: root,
		role: "dialog",
		"aria-label": t("runePages"),
		children: [
			u("div", {
				class: "rlc-re-art",
				"data-primary": draft?.primary,
				"data-sub": draft?.sub,
				"aria-hidden": "true",
				children: u(Crossfade, {
					src: art,
					class: "rlc-re-art-splash"
				})
			}),
			u("header", {
				class: "rlc-re-top",
				children: [
					u("div", {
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
					}),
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
						class: "rlc-button",
						"data-variant": "pill",
						disabled: !canCreate || !draft || create.pending,
						title: canCreate ? void 0 : t("runeFull"),
						onClick: () => create.run(),
						children: t("runeNew")
					}),
					u("button", {
						type: "button",
						class: "rlc-button",
						"data-variant": "pill",
						disabled: !page?.isDeletable,
						onClick: () => setDeleting(true),
						children: t("runeDelete")
					}),
					reco ? u("button", {
						type: "button",
						class: "rlc-re-chip",
						"aria-pressed": recoOpen,
						onClick: () => setRecoOpen(!recoOpen),
						children: t("runeRecommended")
					}) : null,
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
			draft && primary ? u("div", {
				class: "rlc-re-cols",
				children: [u("div", {
					class: "rlc-re-col",
					"data-tree": primary.id,
					children: [u("div", {
						class: "rlc-re-trees",
						children: [
							u("span", {
								class: "rlc-re-tree-big",
								children: treeIcon(primary)
							}),
							u("b", {
								class: "rlc-re-tree-name",
								children: primary.name
							}),
							pickers(styles.filter((s) => s.id !== primary.id), (id) => setDraft(changePrimary(draft, id, styles)))
						]
					}), u("div", {
						class: "rlc-re-rows",
						children: [
							u("div", {
								class: "rlc-re-label",
								children: t("runeKeystones")
							}),
							slot(slotsOf(primary).keystone, draft.keystone, slotsOf(primary).keystone.map((id) => rune(id, draft.keystone === id, () => setDraft({
								...draft,
								keystone: id
							}), "key")), "k"),
							slotsOf(primary).rows.map((row, i) => slot(row, draft.primaryPerks[i], row.map((id) => rune(id, draft.primaryPerks[i] === id, () => {
								const next = [...draft.primaryPerks];
								next[i] = id;
								setDraft({
									...draft,
									primaryPerks: next
								});
							})), `p${i}`))
						]
					})]
				}), u("div", {
					class: "rlc-re-col",
					"data-tree": sub?.id ?? 0,
					"data-side": "sub",
					children: [
						u("div", {
							class: "rlc-re-trees",
							children: [u("span", {
								class: "rlc-re-tree-big",
								children: treeIcon(sub)
							}), u("b", {
								class: "rlc-re-tree-name",
								children: sub?.name ?? ""
							})]
						}),
						u("div", {
							class: "rlc-re-trees",
							children: pickers(styles.filter((s) => s.id !== draft.sub && primary.allowedSubStyles.includes(s.id)), (id) => setDraft(changeSub(draft, id)))
						}),
						u("div", {
							class: "rlc-re-rows",
							children: [(sub ? slotsOf(sub).rows : []).map((row, i) => slot(row, draft.secondary.find((p) => row.includes(p)), row.map((id) => rune(id, draft.secondary.includes(id), () => setDraft(pickSecondary(draft, id, styles)))), `s${i}`)), u("div", {
								class: "rlc-re-shards",
								children: slotsOf(primary).shards.map((row, i) => slot(row, draft.shards[i], row.map((id) => rune(id, draft.shards[i] === id, () => {
									const next = [...draft.shards];
									next[i] = id;
									setDraft({
										...draft,
										shards: next
									});
								}, "shard", `${i}-${id}`)), `f${i}`, "shard"))
							})]
						})
					]
				})]
			}) : null,
			reco && recoOpen ? u(RecoPanel, {
				lcu,
				reco,
				perks,
				prefer: page?.id ?? null,
				onApplied: (id) => id && setPageId(id)
			}) : null,
			u("label", {
				class: "rlc-re-foot",
				children: [u("input", {
					type: "checkbox",
					checked: detail,
					onChange: (e) => setDetail(e.currentTarget.checked)
				}), t("runeDetailed")]
			}),
			tipPerk && tip ? u("div", {
				class: "rlc-re-tip",
				role: "tooltip",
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
function RecoPanel({ lcu, reco, perks, prefer, onApplied }) {
	const [pos, setPos] = d(opggPosition(reco.position) ?? "MID");
	const [vs, setVs] = d(null);
	const [sel, setSel] = d(0);
	const [recs, setRecs] = d(void 0);
	const [general, setGeneral] = d(false);
	const matchup = prefs.value.runesMatchup;
	const wanted = vs ?? reco.laneEnemy;
	const enemy = matchup && wanted > 0 && reco.enemies.includes(wanted) ? wanted : 0;
	const region = regionOf(lcu);
	A(() => {
		if (reco.championId <= 0) return;
		let live = true;
		setRecs(void 0);
		setSel(0);
		recommendVs(region, reco.championId, pos, enemy).then((r) => {
			if (!live) return;
			setRecs(r.recs);
			setGeneral(r.general);
		});
		return () => void (live = false);
	}, [
		reco.championId,
		pos,
		enemy,
		region
	]);
	const askVs = matchup && vs === null && enemy === 0 && reco.enemies.some((id) => id > 0);
	const apply = useAction(async () => {
		const r = recs?.[sel];
		if (r) onApplied(await applyRec(r, {
			name: recName(reco, pos),
			pages: lcu.perkPages.value.data ?? [],
			prefer,
			me: reco.me
		}));
	});
	const champ = reco.champions.get(reco.championId);
	const icon = (id) => perks.get(id)?.iconPath;
	let body;
	if (reco.championId <= 0) body = u("p", {
		class: "rlc-re-reco-note",
		children: t("runeRecoNoChamp")
	});
	else if (recs === void 0) body = u("p", {
		class: "rlc-re-reco-note",
		children: t("runeRecoLoading")
	});
	else if (!recs?.length) body = u("p", {
		class: "rlc-re-reco-note",
		children: t("runeRecoNone")
	});
	else body = recs.map((r, i) => u("button", {
		type: "button",
		class: "rlc-re-rec",
		"aria-pressed": i === sel,
		onClick: () => setSel(i),
		children: [
			u("span", {
				class: "rlc-re-rec-hd",
				children: [
					icon(r.perks[0]) ? u("img", {
						src: icon(r.perks[0]),
						alt: ""
					}) : null,
					u("b", { children: perks.get(r.perks[0])?.name ?? "" }),
					u("span", {
						class: "rlc-re-rec-wr",
						title: t("runeWinRate"),
						children: pct(r.win)
					})
				]
			}),
			u("span", {
				class: "rlc-re-rec-mini",
				children: [r.perks.slice(1, 6).map((id, j) => icon(id) ? u("img", {
					src: icon(id),
					alt: perks.get(id)?.name ?? ""
				}, j) : null), u("span", {
					class: "rlc-re-muted",
					children: [
						pct(r.pick),
						" ",
						t("runeUsage")
					]
				})]
			}),
			r.spells ? u("span", {
				class: "rlc-re-rec-mini",
				children: [r.spells.map((id) => {
					const s = reco.spells.get(id);
					return s?.icon ? u("img", {
						class: "rlc-re-spell",
						src: s.icon,
						alt: s.name
					}, id) : null;
				}), u("span", {
					class: "rlc-re-muted",
					children: t("runeSpells")
				})]
			}) : null
		]
	}, i));
	return u("aside", {
		class: "rlc-re-reco",
		children: [
			u("div", {
				class: "rlc-re-reco-hd",
				children: [u("b", { children: t("runeRecoTitle") }), u("span", {
					class: "rlc-re-muted",
					children: "OP.GG"
				})]
			}),
			u("div", {
				class: "rlc-re-reco-sel",
				children: [champ ? u("span", {
					class: "rlc-re-champ",
					children: [champ.icon ? u("img", {
						src: champ.icon,
						alt: ""
					}) : null, champ.name]
				}) : null, u("select", {
					class: "rlc-input rlc-re-lane",
					"aria-label": t("runeLane"),
					value: pos,
					onChange: (e) => setPos(e.currentTarget.value),
					children: OPGG_POSITIONS.map((p) => u("option", {
						value: p,
						children: t(POS_TEXT[p])
					}, p))
				})]
			}),
			matchup ? u(x, { children: [u("div", {
				class: "rlc-re-muted",
				children: t("runeVs")
			}), u("div", {
				class: "rlc-re-vs",
				children: [u("button", {
					type: "button",
					class: "rlc-re-vs-all",
					"aria-pressed": enemy === 0,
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
						"aria-pressed": enemy === id,
						"aria-label": c?.name ?? "",
						title: c?.name,
						onClick: () => setVs(id),
						children: c?.icon ? u("img", {
							src: c.icon,
							alt: ""
						}) : null
					}, id);
				})]
			})] }) : null,
			u("div", {
				class: "rlc-re-muted",
				children: enemy > 0 && !general ? `${t("runeRecoAgainst")} ${reco.champions.get(enemy)?.name ?? ""}` : t("runeRecoGeneral")
			}),
			askVs ? u("p", {
				class: "rlc-re-reco-note",
				children: t("runeRecoPickVs")
			}) : null,
			enemy > 0 && general && recs?.length ? u("p", {
				class: "rlc-re-reco-note",
				children: t("runeRecoFew")
			}) : null,
			u("div", {
				class: "rlc-re-recs",
				children: body
			}),
			u("button", {
				type: "button",
				class: "rlc-button",
				"data-variant": "primary",
				disabled: !recs?.[sel] || apply.pending,
				onClick: () => apply.run(),
				children: t("runeApply")
			})
		]
	});
}
var PAGES, CURRENT, INVENTORY, MY_SELECTION, FLASH, POS_TEXT, regionOf, fold, escape, recName, pct;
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
		init_useDecoded();
		init_opgg();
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
		fold = (x) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
		escape = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		recName = (reco, pos) => `${reco.champions.get(reco.championId)?.name ?? ""} ${t(POS_TEXT[pos])}`.trim();
		pct = (x) => new Intl.NumberFormat(locale(), {
			style: "percent",
			maximumFractionDigits: 1
		}).format(x);
	})))();
}

export { useApplyOnLock as i, RuneEditor_exports as n, init_RuneEditor as r, RuneEditor as t };