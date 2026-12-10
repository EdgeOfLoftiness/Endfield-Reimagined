import { n as __esmMin } from "./rolldown-runtime.js";

function setPawApi(api) {
	paw = api && typeof api.createPAWModal === "function" ? api : null;
}
function setSharedComponentsApi(api) {
	const get = api?.getApi_Payments;
	const p = typeof get === "function" ? get.call(api) : null;
	payments = p && typeof p.openPayments === "function" ? p : null;
}
function openRiotPurchase(item, done, doc = document) {
	if (!paw || item.yourShop) return "store";
	let restore = () => {};
	let opened = false;
	try {
		opened = paw.createPAWModal({
			itemId: item.itemId,
			inventoryType: item.inventoryType
		}, "store", null, null, done ?? null, () => {
			restore();
			done?.();
		});
	} catch (e) {
		console.error("[rlc] purchase window", e);
	}
	if (!opened) return "store";
	restore = liftModal(doc, ".rcp-fe-lol-paw");
	return "dialog";
}
async function openRiotRpPurchase(doc = document) {
	if (!payments) return "store";
	let restore = () => {};
	try {
		await payments.openPayments({
			action: "RP_PURCHASE",
			openedFrom: "store_wallet",
			onClose: () => restore()
		});
	} catch (e) {
		console.error("[rlc] RP purchase", e);
		return "store";
	}
	restore = liftModal(doc, ".payments-wrapper");
	return "dialog";
}
function liftModal(doc, sel) {
	let lifted = null;
	let layer = null;
	const started = Date.now();
	const id = setInterval(() => {
		if (!lifted) {
			const el = doc.querySelector(sel);
			const box = el?.closest(".modal") ?? el;
			if (box) {
				lifted = {
					el: box,
					style: box.getAttribute("style") ?? ""
				};
				Object.assign(box.style, {
					visibility: "visible",
					zIndex: PAW_Z
				});
				if (getComputedStyle(box).position === "static") box.style.position = "relative";
				let top = box;
				while (top.parentElement && top.parentElement !== doc.body) top = top.parentElement;
				if (top !== box && top.parentElement === doc.body && top.id !== "lol-uikit-layer-manager") {
					layer = {
						el: top,
						style: top.getAttribute("style") ?? ""
					};
					if (getComputedStyle(top).position === "static") top.style.position = "relative";
					Object.assign(top.style, {
						zIndex: PAW_Z,
						visibility: "visible"
					});
				}
			} else if (Date.now() - started > 5e3) clearInterval(id);
		} else if (!lifted.el.isConnected || !(lifted.el.matches(sel) || lifted.el.querySelector(sel))) restore();
	}, 100);
	const restore = () => {
		clearInterval(id);
		for (const l of [lifted, layer]) if (l?.el.isConnected) l.el.setAttribute("style", l.style);
		lifted = null;
		layer = null;
	};
	return restore;
}
var paw, payments, PAW_Z;
function init_purchase() {
	return (init_purchase = __esmMin((() => {
		paw = null;
		payments = null;
		PAW_Z = "2147483001";
	})))();
}

export { setPawApi as a, openRiotRpPurchase as i, liftModal as n, setSharedComponentsApi as o, openRiotPurchase as r, init_purchase as t };