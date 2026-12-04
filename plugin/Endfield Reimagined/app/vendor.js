import { t as __esmMin } from "./rolldown-runtime.js";

function b$3(n) {
	n && n.parentNode && n.remove();
}
function k$1(n, t, i) {
	var r, u, f, o = {}, e = arguments.length;
	for (f in t) "key" == f ? r = t[f] : "ref" == f && "function" != typeof n ? u = t[f] : o[f] = t[f];
	return e > 2 && (o.children = e > 3 ? _$3.call(arguments, 2) : i), M(n, o, r, u, null);
}
function M(i, r, u, f, o) {
	var e = {
		type: i,
		props: r,
		key: u,
		ref: f,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: void 0,
		__v: o || ++t$2,
		__i: -1,
		__u: 0
	};
	return !o && n$1.vnode && n$1.vnode(e), e;
}
function $() {
	return { current: null };
}
function x$2(n) {
	return n.children;
}
function S$1(n, t) {
	this.props = n, this.context = t, this.__g = 0;
}
function C$1(n, t) {
	if (null == t) return n.__ ? C$1(n.__, n.__i + 1) : null;
	for (var i; t < n.__k.length; t++) if ((i = n.__k[t]) && i.__e) return i.__e;
	return "function" != typeof n.type || n.props.__P ? null : C$1(n);
}
function j$1(n) {
	if ((n = n.__) && n.__c && !n.props.__P) return n.__e = null, n.__k.some(function(t) {
		return t && (n.__e = t.__e);
	}), j$1(n);
}
function L(t) {
	(8 & t.__g || !(t.__g |= 8) || !r$2.push(t) || f$3++) && u$3 == n$1.debounceRendering || ((u$3 = n$1.debounceRendering) || queueMicrotask)(H);
}
function H() {
	var t, i, u, e, l, c, a, s, h;
	try {
		for (i = 1; r$2.length;) r$2.length > i && r$2.sort(o$3), t = r$2.shift(), i = r$2.length, 8 & t.__g && (e = void 0, l = void 0, c = (l = (u = t).__v).__e, a = [], s = [], (h = u.__P) && ((e = g$3({ constructor: void 0 }, l)).__v = l.__v + 1, n$1.vnode && n$1.vnode(e), z$1(h, e, l, u.__n, h.namespaceURI, 32 & l.__u ? [c] : null, a, c || C$1(l), 32 & l.__u, s), e.__v = l.__v, e.__.__k[e.__i] = e, D$1(a, e, s), l.__ = l.__e = null, e.__e != c && j$1(e)));
	} finally {
		r$2.length = f$3 = 0;
	}
}
function I(n, t, i, r, u, f, o, e, l, c, a) {
	var s, h, p, w, d, _, g = r.__k || y$3, b = t.length;
	for (l = A$1(i, t, g, l, b), s = 0; s < b; s++) null != (p = i.__k[s]) && (h = ~p.__i && g[p.__i] || v$2, p.__i = s, _ = z$1(n, p, h, u, f, o, e, l, c, a), w = p.__e, p.ref && (h.ref != p.ref || 8 & h.__u) && (h.ref != p.ref && h.ref && F$2(h.ref, null, p), a.push(p.ref, p.__c || w, p)), d = d || w, 4 & p.__u ? (l = O(p, l, n, !h.__v), h.__e && (h.__e = null)) : "function" == typeof p.type && void 0 !== _ ? l = _ : w && (l = w.nextSibling), p.__u &= -7);
	return i.__e = d, l;
}
function A$1(n, t, i, r, u) {
	var f, o, e, l, c, a, s, h, p, v, y = i.length, w = y, _ = 0, g = !1, b = n.__k = Array(u);
	for (f = 0; f < u; f++) null != (o = t[f]) && "boolean" != typeof o && "function" != typeof o ? ("object" != typeof o || o.constructor == String ? o = b[f] = M(null, o) : d$3(o) ? o = b[f] = M(x$2, { children: o }) : void 0 === o.constructor && o.__b ? o = b[f] = M(o.type, o.props, o.key, o.ref, o.__v) : b[f] = o, l = f + _, o.__ = n, o.__b = n.__b + 1, e = null, ~(c = o.__i = T$1(o, i, l, w)) && (w--, (e = i[c]) && (e.__u |= 2)), e && e.__v ? (o.__u |= 2, c == l - 1 ? _-- : c == l + 1 ? _++ : c != l && (c > l ? _-- : _++, g = !0)) : (~c || (u > y ? _-- : u < y && _++), "function" != typeof o.type && (o.__u |= 4))) : b[f] = null;
	if (g) {
		for (a = [], s = [], f = 0; f < u; f++) if ((o = b[f]) && 2 & o.__u) {
			for (h = 0, p = a.length; h < p;) a[v = h + p >> 1] < o.__i ? h = v + 1 : p = v;
			a[h] = o.__i, s[f] = h + 1;
		}
		for (_ = a.length; f--;) s[f] && (s[f] == _ ? _-- : b[f].__u |= 4);
	}
	if (w) for (f = 0; f < y; f++) !(e = i[f]) || 2 & e.__u || (e.__e == r && (r = C$1(e)), G$1(e, e));
	return r;
}
function O(n, t, i, r) {
	var u, f;
	if ("function" == typeof n.type) {
		if (n.props.__P) return t;
		if (u = n.__k) for (f = 0; f < u.length; f++) u[f] && (u[f].__ = n, t = O(u[f], t, i, !1));
		return t;
	}
	for (t && !t.parentNode && (t = C$1(n)) && !t.parentNode && (t = null), n.__e != t && (!r && i.moveBefore && n.__e.parentNode ? i.moveBefore(n.__e, t) : i.insertBefore(n.__e, t || null)), t = n.__e; (t = t && t.nextSibling) && 8 == t.nodeType;);
	return t;
}
function T$1(n, t, i, r) {
	var u, f, o, e = n.key, l = n.type, c = t[i], a = c && !(2 & c.__u);
	if (null === c && null == e || a && e == c.key && l == c.type) return i;
	if (r > (a ? 1 : 0)) {
		for (u = i - 1, f = i + 1; u >= 0 || f < t.length;) if ((c = t[o = u >= 0 ? u-- : f++]) && !(2 & c.__u) && e == c.key && l == c.type) return o;
	}
	return -1;
}
function q$1(n, t, i) {
	i ??= "", "-" == t[0] ? n.setProperty(t, i) : n[t] = i;
}
function N(n, t, i, r, u) {
	var f;
	n: if ("style" == t) if ("string" == typeof i) n.style.cssText = i;
	else {
		if ("string" == typeof r && (n.style.cssText = r = ""), r) for (t in r) i && t in i || q$1(n.style, t, "");
		if (i) for (t in i) r && i[t] == r[t] || q$1(n.style, t, i[t]);
	}
	else if ("o" == t[0] && "n" == t[1]) f = t != (t = t.replace(c$2, "$1")), (t = t.slice(2))[0] < "a" && (t = t.toLowerCase()), (n.__e || (n.__e = {}))[t + f] = i, i ? r ? i[l$3] = r[l$3] : (i[l$3] = a$2, n.addEventListener(t, f ? h$3 : s$2, f)) : n.removeEventListener(t, f ? h$3 : s$2, f);
	else {
		if ("http://www.w3.org/2000/svg" == u) t = t.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
		else if ("width" != t && "height" != t && "href" != t && "list" != t && "form" != t && "tabIndex" != t && "download" != t && "rowSpan" != t && "colSpan" != t && "role" != t && "popover" != t && t in n) try {
			n[t] = null == i ? "" : i;
			break n;
		} catch (n) {}
		"function" == typeof i || (null == i || !1 === i && "-" != t[4] ? n.removeAttribute(t) : n.setAttribute(t, "popover" == t && 1 == i ? "" : i));
	}
}
function V(t) {
	return function(i) {
		if (this.__e) {
			var r = this.__e[i.type + t];
			if (null == i[e$2]) i[e$2] = a$2++;
			else if (i[e$2] < r[l$3]) return;
			return r(n$1.event ? n$1.event(i) : i);
		}
	};
}
function z$1(t, i, r, u, f, o, e, l, c, a) {
	var s, h, p, v, w, _, k, m, M, $, j, L, H, A, O, P, T, q, N, V, z = i.type;
	if (void 0 !== i.constructor) return null;
	if (128 & r.__u && (c = 32 & r.__u, s = r.__c.__z)) {
		if (i.__u |= c, h = o = [], 8 == s.nodeType) for (p = 1, v = s.nextSibling; v; v = v.nextSibling) {
			if (8 == v.nodeType) {
				if (v.data.startsWith("$s")) p++;
				else if (v.data.startsWith("/$s") && !--p) break;
			}
			o.push(v);
		}
		else o.push(s);
		l = o[0];
	}
	(s = n$1.__b) && s(i);
	n: if ("function" == typeof z) {
		w = e.length;
		try {
			if ($ = i.props, j = (s = z.prototype) && s.render, L = (s = z.contextType) && u[s.__c], H = s ? L ? L.props.value : s.__ : u, r.__c ? 2 & (_ = i.__c = r.__c).__g && (_.__g |= 1) : (j ? i.__c = _ = new z($, H) : (i.__c = _ = new S$1($, H), _.constructor = z, _.render = J), L && L.sub(_), _.state || (_.state = {}), _.__n = u, _.__g |= 8, _.__h = [], _.__k = []), j && (_.__s || (_.__s = _.state), z.getDerivedStateFromProps && (_.__s == _.state && (_.__s = g$3({}, _.__s)), g$3(_.__s, z.getDerivedStateFromProps($, _.__s)))), k = _.props, m = _.state, _.__v = i, r.__c) {
				if (j && !z.getDerivedStateFromProps && $ !== k && _.componentWillReceiveProps && _.componentWillReceiveProps($, H), i.__v == r.__v && !(8 & _.__g) || !(4 & _.__g) && _.shouldComponentUpdate && !1 === _.shouldComponentUpdate($, _.__s, H)) {
					i.__v != r.__v && (_.props = $, _.state = _.__s, _.__g &= -9), i.__e = r.__e, i.__k = r.__k, i.__k.some(function(n) {
						n && (n.__ = i);
					}), y$3.push.apply(_.__h, _.__k), _.__k = [], _.__h.length && e.push(_), l = C$1(r);
					break n;
				}
				_.componentWillUpdate && _.componentWillUpdate($, _.__s, H), j && _.componentDidUpdate && _.__h.push(function() {
					_.componentDidUpdate(k, m, M);
				});
			} else j && !z.getDerivedStateFromProps && _.componentWillMount && _.componentWillMount(), j && _.componentDidMount && _.__h.push(_.componentDidMount);
			if (_.context = H, _.props = $, _.__P = t, _.__g &= -5, A = n$1.__r, O = 0, j) _.state = _.__s, _.__g &= -9, A && A(i), s = _.render(_.props, _.state, _.context), y$3.push.apply(_.__h, _.__k), _.__k = [];
			else do
				_.__g &= -9, A && A(i), s = _.render(_.props, _.state, _.context), _.state = _.__s;
			while (8 & _.__g && ++O < 25);
			_.state = _.__s, _.getChildContext && (u = g$3({}, u, _.getChildContext())), j && r.__c && _.getSnapshotBeforeUpdate && (M = _.getSnapshotBeforeUpdate(k, m)), P = s && s.type === x$2 && null == s.key ? s.props.children : s, $.__P && (s = l, f = (t = $.__P).namespaceURI, c = o = null, r.props && r.props.__P != t && (r.__k.some(function(n) {
				n && G$1(n, n);
			}), r.__k = null), l = r.__k ? C$1(r, 0) : null), l = I(t, d$3(P) ? P : [P], i, r, u, f, o, e, l, c, a), $.__P && (i.__e = null, l = s), i.__u &= -161, 128 & r.__u && (_.__z = null), h && h.some(b$3), _.__h.length && e.push(_), 1 & _.__g && (_.__g &= -4);
		} catch (t) {
			if (e.length = w, i.__v = null, c || o) if (t.then) {
				if (T = 0, i.__u |= c ? 160 : 128, o) {
					for (N = 0; N < o.length; N++) if (V = o[N]) if (8 == V.nodeType) {
						if (o[N] = null, V.data.startsWith("$s")) T++ || (q = V);
						else if (V.data.startsWith("/$s") && !--T) {
							l = V;
							break;
						}
					} else T && (o[N] = null);
				}
				if (!q) {
					for (; l && 8 == l.nodeType && l.nextSibling;) l = l.nextSibling;
					o && (o[o.indexOf(l)] = null), q = l;
				}
				i.__c.__z || (i.__c.__z = q), i.__e = l;
			} else o && o.some(b$3);
			else i.__e = r.__e;
			i.__k || (i.__k = r.__k || []), t.then || B$1(i), n$1.__e(t, i, r);
		}
	} else l = i.__e = E$2(r.__e, i, r, u, f, o, e, c, a, t);
	return (s = n$1.diffed) && s(i), 128 & i.__u ? void 0 : l;
}
function B$1(n) {
	n && (n.__c && (n.__c.__g |= 4), n.__k && n.__k.some(B$1));
}
function D$1(t, i, r) {
	for (var u = 0; u < r.length;) F$2(r[u++], r[u++], r[u++]);
	n$1.__c && n$1.__c(i, t), t.some(function(i) {
		try {
			t = i.__h, i.__h = [], t.some(function(n) {
				n.call(i);
			});
		} catch (t) {
			n$1.__e(t, i.__v);
		}
	});
}
function E$2(t, i, r, u, f, o, e, l, c, a) {
	var s, h, p, y, g, k, m, M, $, x = r.props || v$2, S = i.props, j = i.type;
	if ("svg" == j ? f = "http://www.w3.org/2000/svg" : "math" == j ? f = "http://www.w3.org/1998/Math/MathML" : f || (f = "http://www.w3.org/1999/xhtml"), o) {
		for (s = 0; s < o.length; s++) if ((g = o[s]) && (j ? g.localName == j : 3 == g.nodeType)) {
			t = g, o[s] = null;
			break;
		}
	}
	if (!t) {
		if (M = a.ownerDocument || document, !j) return M.createTextNode(S);
		t = M.createElementNS(f, j, S.is && S), l && (n$1.__m && n$1.__m(i, o), l = !1), o = null;
	}
	if (j) {
		if (a = "template" == j ? t.content : t, o = "textarea" == j && null != S.defaultValue ? null : o && _$3.call(a.childNodes), !l && o) for (x = {}, s = 0; s < t.attributes.length; s++) x[(g = t.attributes[s]).name] = g.value;
		for (s in x) g = x[s], "dangerouslySetInnerHTML" == s ? p = g : "children" == s || s in S || "value" == s && "defaultValue" in S || "checked" == s && "defaultChecked" in S || N(t, s, null, g, f);
		for (s in $ = 1 & r.__u, S) g = S[s], "children" == s ? y = g : "dangerouslySetInnerHTML" == s ? h = g : "value" == s ? k = g : "checked" == s ? m = g : l && "function" != typeof g || !(x[s] !== g || $ && null != g) || N(t, s, g, x[s], f);
		h ? (l || p && (h.__html == p.__html || h.__html == t.innerHTML) || (t.innerHTML = h.__html), i.__k = []) : (p && (t.textContent = ""), ("foreignObject" == j || "http://www.w3.org/1998/Math/MathML" == f && w$3.test(j)) && (f = "http://www.w3.org/1999/xhtml"), I(a, d$3(y) ? y : [y], i, r, u, f, o, e, o ? o[0] : r.__k && C$1(r, 0), l, c), o && o.some(b$3)), l && "textarea" != j || (s = "value", "progress" == j && null == k ? t.removeAttribute(s) : null == k || k === t[s] && ("progress" != j || k) || N(t, s, k, x[s], f), s = "checked", null != m && m != t[s] && N(t, s, m, x[s], f));
	} else x === S || l && t.data == S || (t.data = S);
	return t;
}
function F$2(t, i, r) {
	try {
		"function" == typeof t ? ("function" == typeof t.__u && t.__u(), ("function" != typeof t.__u || i) && (t.__u = t(i))) : t.current = i;
	} catch (t) {
		n$1.__e(t, r);
	}
}
function G$1(t, i, r) {
	var u, f;
	if (n$1.unmount && n$1.unmount(t), !(u = t.ref) || u.current && u.current != t.__e || F$2(u, null, i), u = t.__c) {
		if (u.componentWillUnmount) try {
			u.componentWillUnmount();
		} catch (t) {
			n$1.__e(t, i);
		}
		u.__P = u.__n = null;
	}
	if (u = t.__k) for (f = 0; f < u.length; f++) u[f] && G$1(u[f], i, "function" != typeof t.type || r && !t.props.__P);
	(u = t.__e) && (r || b$3(u), u.__e && (u.__e = null)), t.__e = t.__c = t.__ = null;
}
function J(n, t, i) {
	return this.constructor(n, i);
}
function K(t, i) {
	var r, u, f, o;
	n$1.__ && n$1.__(t, i), 9 == i.nodeType && (i = i.documentElement), u = (r = t && 32 & t.__u) ? null : i.__k, i.__k = M(x$2, { children: [t] }), f = [], o = [], z$1(i, i.__k, u || v$2, v$2, i.namespaceURI, u ? null : i.firstChild ? _$3.call(i.childNodes) : null, f, u ? u.__e : i.firstChild, r, o), D$1(f, i.__k, o), i.__k.props.children = null;
}
function R(n) {
	function t(n) {
		var i, r;
		return this.getChildContext || (i = new Set(), (r = {})[t.__c] = this, this.getChildContext = function() {
			return r;
		}, this.shouldComponentUpdate = function(n) {
			this.props.value != n.value && i.forEach(function(n) {
				n.__g |= 4, L(n);
			});
		}, this.sub = function(n) {
			i.add(n);
			var t = n.componentWillUnmount;
			n.componentWillUnmount = function() {
				i.delete(n), t && t.call(n);
			};
		}), n.children;
	}
	return t.__c = "__cC" + p$3++, t.__ = n, t.Provider = (t.Consumer = function(n, t) {
		return n.children(t);
	}).contextType = t, t;
}
function U(n) {
	return n.children;
}
function W(n, t) {
	return M(U, {
		__P: t,
		children: n
	});
}
var n$1, t$2, i$2, r$2, u$3, f$3, o$3, e$2, l$3, c$2, a$2, s$2, h$3, p$3, v$2, y$3, w$3, d$3, _$3, g$3;
function init_preact() {
	return (init_preact = __esmMin((() => {
		;
		;
		;
		;
		;
		;
		;
		;
		;
		;
		;
		;
		;
		;
		v$2 = {};
		y$3 = [];
		w$3 = /^m(i|n|o|s|text|space)$/;
		d$3 = Array.isArray;
		_$3 = y$3.slice;
		g$3 = Object.assign;
		n$1 = { __e: function(n, t, i, r) {
			for (var u, o, e; t = t.__;) if ((u = t.__c) && !(1 & u.__g)) {
				u.__g |= 4;
				try {
					if ((o = u.constructor) && o.getDerivedStateFromError && (u.setState(o.getDerivedStateFromError(n)), e = 8 & u.__g), u.componentDidCatch && (u.componentDidCatch(n, r || {}), e = 8 & u.__g), e) return void (u.__g |= 2);
				} catch (t) {
					n = t, e = 0;
				}
			}
			throw f$3 = 0, n;
		} }, t$2 = 0, i$2 = function(n) {
			return null != n && void 0 === n.constructor;
		}, S$1.prototype.setState = function(n, t) {
			var i = this.__s;
			i && i != this.state || (i = this.__s = g$3({}, this.state)), "function" == typeof n && (n = n(g$3({}, i), this.props)), n && (g$3(i, n), this.__v && (t && this.__k.push(t), L(this)));
		}, S$1.prototype.forceUpdate = function(n) {
			this.__v && (this.__g |= 4, n && this.__h.push(n), L(this));
		}, S$1.prototype.render = x$2, r$2 = [], f$3 = 0, o$3 = function(n, t) {
			return n.__v.__b - t.__v.__b;
		}, e$2 = Symbol(), l$3 = Symbol(), c$2 = /(PointerCapture)$|Capture$/i, a$2 = 0, s$2 = V(!1), h$3 = V(!0), p$3 = 0;
	})))();
}

function y$2(n, t) {
	a$1.__h && a$1.__h(r$1, n, f$2 || t), f$2 = 0;
	var u = r$1.__H || (r$1.__H = {
		__: [],
		__h: []
	});
	return n >= u.__.length && u.__.push({}), u.__[n];
}
function d$2(n) {
	return f$2 = 1, _$2(G, n);
}
function _$2(n, u, i) {
	var f = y$2(t$1++, 2);
	if (f.t = n, !f.__c && (f.__ = [i ? i(u) : G(void 0, u), function(n) {
		var t = f.__N ? f.__N[0] : f.__[0], r = f.t(t, n);
		o$2(t, r) || (f.__N = [r, f.__[1]], f.__c.setState({}));
	}], f.__c = r$1, !r$1.__f)) {
		r$1.__f = !0;
		var c = r$1.shouldComponentUpdate;
		r$1.shouldComponentUpdate = function(n, t, r) {
			var u = this.__H;
			if (!u) return !0;
			var i = !1, f = this.props != n;
			if (u.__.some(function(n) {
				n.__N && (i = !0, o$2(n.__[0], n.__N[0]) || (f = !0));
			}), c) {
				var e = c.call(this, n, t, r);
				return i ? e || f : e;
			}
			return !i || f;
		};
	}
	return f.__;
}
function A(n, u) {
	var i = y$2(t$1++, 3);
	!a$1.__s && E$1(i.__H, u) && (i.__P = !0, i.__ = n, i.u = u, r$1.__H.__h.push(i));
}
function F$1(n, u) {
	var i = y$2(t$1++, 4);
	!a$1.__s && E$1(i.__H, u) && (i.__P = !1, i.__ = n, i.u = u, r$1.__h.push(i));
}
function T(n) {
	return f$2 = 5, b$2(function() {
		return { current: n };
	}, []);
}
function b$2(n, r) {
	var u = y$2(t$1++, 7);
	return E$1(u.__H, r) && (u.__ = n(), u.__H = r), u.__;
}
function w$2(n) {
	var u = r$1.context[n.__c], i = y$2(t$1++, 9);
	return i.c = n, u ? (i.__ ?? (i.__ = !0, u.sub(r$1)), u.props.value) : n.__;
}
function P() {
	var n = y$2(t$1++, 11);
	if (!n.__) {
		for (var u = r$1.__v; !u.__m && u.__;) u = u.__;
		var i = u.__m || (u.__m = [0, 0]);
		n.__ = "P" + i[0] + "-" + i[1]++;
	}
	return n.__;
}
function g$2() {
	var n;
	do {
		for (; n = e$1.shift();) try {
			C(n);
		} catch (t) {
			a$1.__e(t, { __: (n = n.__P) && n.__v });
		}
		for (; n = c$1.shift();) {
			var t = n.__H;
			if (n.__P && t) try {
				t.__h.some(C), t.__h.some(D), t.__h = [];
			} catch (r) {
				t.__h = [], a$1.__e(r, n.__v);
			}
		}
	} while (e$1.length);
}
function z(n) {
	var t, r = function() {
		clearTimeout(u), k && cancelAnimationFrame(t), setTimeout(n);
	}, u = setTimeout(r, 35);
	k && (t = requestAnimationFrame(r));
}
function B(n) {
	1 != n && i$1 == a$1.requestAnimationFrame || ((i$1 = a$1.requestAnimationFrame) || z)(g$2);
}
function C(n) {
	var t = r$1, u = n.__c;
	"function" == typeof u && (n.__c = void 0, u()), r$1 = t;
}
function D(n) {
	var t = r$1;
	n.__c = n.__(), r$1 = t;
}
function E$1(n, t) {
	return !n || n.length != t.length || t.some(function(t, r) {
		return !o$2(t, n[r]);
	});
}
function G(n, t) {
	return "function" == typeof t ? t(n) : t;
}
var t$1, r$1, u$2, i$1, o$2, f$2, c$1, e$1, a$1, v$1, l$2, m$1, s$1, h$2, p$2, k;
function init_hooks() {
	return (init_hooks = __esmMin((() => {
		init_preact();
		;
		;
		;
		;
		o$2 = Object.is;
		f$2 = 0;
		c$1 = [];
		e$1 = [];
		a$1 = n$1;
		v$1 = a$1.__b;
		l$2 = a$1.__r;
		m$1 = a$1.diffed;
		s$1 = a$1.__c;
		h$2 = a$1.unmount;
		p$2 = a$1.__;
		a$1.__b = function(n) {
			r$1 = null, v$1 && v$1(n);
		}, a$1.__ = function(n, t) {
			n && t.__k && t.__k.__m && (n.__m = t.__k.__m), p$2 && p$2(n, t);
		}, a$1.__r = function(n) {
			l$2 && l$2(n), t$1 = 0;
			var i = (r$1 = n.__c).__H;
			i && (u$2 == r$1 ? r$1.__h = [] : (i.__h.some(C), i.__h.some(D), t$1 = 0), i.__h = [], i.__.some(function(n) {
				n.__N && (n.__ = n.__N), n.u = n.__N = void 0;
			})), u$2 = r$1;
		}, a$1.diffed = function(n) {
			m$1 && m$1(n);
			var t = n.__c;
			t && t.__H && (t.__H.__h.length && B(c$1.push(t)), t.__H.__.some(function(n) {
				n.u && (n.__H = n.u);
			})), u$2 = r$1 = null;
		}, a$1.__c = function(n, t) {
			t.some(function(n) {
				try {
					n.__h.some(C), n.__h = n.__h.filter(function(n) {
						return !n.__ || D(n);
					});
				} catch (r) {
					t.some(function(n) {
						n.__h && (n.__h = []);
					}), t = [], a$1.__e(r, n.__v);
				}
			}), s$1 && s$1(n, t);
		}, a$1.unmount = function(n) {
			h$2 && h$2(n);
			var t, r, u = n.__c;
			u && u.__H && (u.__H.__.some(function(u) {
				try {
					if (u.__P && u.__c) {
						if (void 0 === r) {
							for (r = n.__; r && (!r.__c || !r.__c.__P);) r = r.__;
							r = r && r.__c;
						}
						u.__P = r, B(e$1.push(u));
					} else C(u);
				} catch (n) {
					t = n;
				}
			}), u.__H = void 0, t && a$1.__e(t, u.__v));
		};
		k = "function" == typeof requestAnimationFrame;
	})))();
}

function t() {
	if (!(v > 1)) {
		var i, t = !1;
		(function() {
			var i = c;
			c = void 0;
			while (void 0 !== i) {
				var t = i.S;
				if (t.v === i.v) {
					for (var n = t.t; void 0 !== n; n = n.x) if (n.i === i.i) n.i = t.i;
				}
				i = i.o;
			}
		})();
		while (void 0 !== h$1) {
			var n = h$1;
			h$1 = void 0;
			s++;
			while (void 0 !== n) {
				var r = n.u;
				n.u = void 0;
				n.f &= -3;
				if (!(8 & n.f) && w$1(n)) try {
					n.c();
				} catch (n) {
					if (!t) {
						i = n;
						t = !0;
					}
				}
				n = r;
			}
		}
		s = 0;
		v--;
		if (t) throw i;
	} else v--;
}
function n(i) {
	if (v > 0) return i();
	e = ++u$1;
	v++;
	try {
		return i();
	} finally {
		t();
	}
}
function f$1(i) {
	var t = o$1, n = r;
	o$1 = void 0;
	r = void 0;
	try {
		return i();
	} finally {
		o$1 = t;
		r = n;
	}
}
function a(i) {
	if (void 0 !== o$1) {
		var t = i.n;
		if (void 0 === t || t.t !== o$1) {
			t = {
				i: 0,
				S: i,
				p: o$1.s,
				n: void 0,
				t: o$1,
				e: void 0,
				x: void 0,
				r: t
			};
			if (void 0 !== o$1.s) o$1.s.n = t;
			o$1.s = t;
			i.n = t;
			if (32 & o$1.f) i.S(t);
			return t;
		} else if (-1 === t.i) {
			t.i = 0;
			if (void 0 !== t.n) {
				t.n.p = t.p;
				if (void 0 !== t.p) t.p.n = t.n;
				t.p = o$1.s;
				t.n = void 0;
				o$1.s.n = t;
				o$1.s = t;
			}
			return t;
		}
	}
}
function l$1(i, t) {
	this.v = i;
	this.i = 0;
	this.n = void 0;
	this.t = void 0;
	this.l = 0;
	this.W = null == t ? void 0 : t.watched;
	this.Z = null == t ? void 0 : t.unwatched;
	this.name = null == t ? void 0 : t.name;
}
function y$1(i, t) {
	return new l$1(i, t);
}
function w$1(i) {
	for (var t = i.s; void 0 !== t; t = t.n) if (t.S.i !== t.i || !t.S.h() || t.S.i !== t.i) return !0;
	return !1;
}
function _$1(i) {
	for (var t = i.s; void 0 !== t; t = t.n) {
		var n = t.S.n;
		if (void 0 !== n) t.r = n;
		t.S.n = t;
		t.i = -1;
		if (void 0 === t.n) {
			i.s = t;
			break;
		}
	}
}
function b$1(i) {
	var t = i.s, n = void 0;
	while (void 0 !== t) {
		var r = t.p;
		if (-1 === t.i) {
			t.S.U(t);
			if (void 0 !== r) r.n = t.n;
			if (void 0 !== t.n) t.n.p = r;
		} else n = t;
		t.S.n = t.r;
		if (void 0 !== t.r) t.r = void 0;
		t = r;
	}
	i.s = n;
}
function p$1(i, t) {
	l$1.call(this, void 0, t);
	this.x = i;
	this.s = void 0;
	this.g = d$1 - 1;
	this.f = 4;
}
function g$1(i, t) {
	return new p$1(i, t);
}
function S(i) {
	var n = i.m;
	i.m = void 0;
	if ("function" == typeof n) {
		v++;
		var r = o$1;
		o$1 = void 0;
		try {
			n();
		} catch (t) {
			i.f &= -2;
			i.f |= 8;
			m(i);
			throw t;
		} finally {
			o$1 = r;
			t();
		}
	}
}
function m(i) {
	for (var t = i.s; void 0 !== t; t = t.n) t.S.U(t);
	i.x = void 0;
	i.s = void 0;
	S(i);
}
function x$1(i) {
	if (o$1 !== this) throw new Error("Out-of-order effect");
	b$1(this);
	o$1 = i;
	this.f &= -2;
	if (8 & this.f) m(this);
	t();
}
function E(i, t) {
	this.x = i;
	this.m = void 0;
	this.s = void 0;
	this.u = void 0;
	this.f = 32;
	this.name = null == t ? void 0 : t.name;
	if (r) r.push(this);
}
function j(i, t) {
	var n = new E(i, t);
	try {
		n.c();
	} catch (i) {
		n.d();
		throw i;
	}
	var r = n.d.bind(n);
	r[Symbol.dispose] = r;
	return r;
}
var i, r, o$1, h$1, v, s, u$1, e, c, d$1;
function init_signals_core_module() {
	return (init_signals_core_module = __esmMin((() => {
		i = Symbol.for("preact-signals");
		;
		o$1 = void 0;
		h$1 = void 0;
		v = 0;
		s = 0;
		u$1 = 0;
		e = 0;
		c = void 0;
		d$1 = 0;
		l$1.prototype.brand = i;
		l$1.prototype.h = function() {
			return !0;
		};
		l$1.prototype.S = function(i) {
			var t = this, n = this.t;
			if (n !== i && void 0 === i.e) {
				i.x = n;
				this.t = i;
				if (void 0 !== n) n.e = i;
				else f$1(function() {
					var i;
					null == (i = t.W) || i.call(t);
				});
			}
		};
		l$1.prototype.U = function(i) {
			var t = this;
			if (void 0 !== this.t) {
				var n = i.e, r = i.x;
				if (void 0 !== n) {
					n.x = r;
					i.e = void 0;
				}
				if (void 0 !== r) {
					r.e = n;
					i.x = void 0;
				}
				if (i === this.t) {
					this.t = r;
					if (void 0 === r) f$1(function() {
						var i;
						null == (i = t.Z) || i.call(t);
					});
				}
			}
		};
		l$1.prototype.subscribe = function(i) {
			var t = this;
			return j(function() {
				var n = t.value;
				f$1(function() {
					return i(n);
				});
			}, { name: "sub" });
		};
		l$1.prototype.valueOf = function() {
			return this.value;
		};
		l$1.prototype.toString = function() {
			return this.value + "";
		};
		l$1.prototype.toJSON = function() {
			return this.value;
		};
		l$1.prototype.peek = function() {
			var i = this;
			return f$1(function() {
				return i.value;
			});
		};
		Object.defineProperty(l$1.prototype, "value", {
			get: function() {
				var i = a(this);
				if (void 0 !== i) i.i = this.i;
				return this.v;
			},
			set: function(i) {
				if (i !== this.v) {
					if (s > 100) throw new Error("Cycle detected");
					(function(i) {
						if (0 !== v && 0 === s) {
							if (i.l !== e) {
								i.l = e;
								c = {
									S: i,
									v: i.v,
									i: i.i,
									o: c
								};
							}
						}
					})(this);
					this.v = i;
					this.i++;
					d$1++;
					v++;
					try {
						for (var n = this.t; void 0 !== n; n = n.x) n.t.N();
					} finally {
						t();
					}
				}
			}
		});
		p$1.prototype = new l$1();
		p$1.prototype.h = function() {
			this.f &= -3;
			if (1 & this.f) return !1;
			if (32 == (36 & this.f)) return !0;
			this.f &= -5;
			if (this.g === d$1) return !0;
			this.g = d$1;
			this.f |= 1;
			if (this.i > 0 && !w$1(this)) {
				this.f &= -2;
				return !0;
			}
			var i = o$1;
			try {
				_$1(this);
				o$1 = this;
				var t = this.x();
				if (16 & this.f || this.v !== t || 0 === this.i) {
					this.v = t;
					this.f &= -17;
					this.i++;
				}
			} catch (i) {
				this.v = i;
				this.f |= 16;
				this.i++;
			}
			o$1 = i;
			b$1(this);
			this.f &= -2;
			return !0;
		};
		p$1.prototype.S = function(i) {
			if (void 0 === this.t) {
				this.f |= 36;
				for (var t = this.s; void 0 !== t; t = t.n) t.S.S(t);
			}
			l$1.prototype.S.call(this, i);
		};
		p$1.prototype.U = function(i) {
			if (void 0 !== this.t) {
				l$1.prototype.U.call(this, i);
				if (void 0 === this.t) {
					this.f &= -33;
					for (var t = this.s; void 0 !== t; t = t.n) t.S.U(t);
				}
			}
		};
		p$1.prototype.N = function() {
			if (!(2 & this.f)) {
				this.f |= 6;
				for (var i = this.t; void 0 !== i; i = i.x) i.t.N();
			}
		};
		Object.defineProperty(p$1.prototype, "value", { get: function() {
			if (1 & this.f) throw new Error("Cycle detected");
			var i = a(this);
			this.h();
			if (void 0 !== i) i.i = this.i;
			if (16 & this.f) throw this.v;
			return this.v;
		} });
		E.prototype.c = function() {
			var i = this.S();
			try {
				if (8 & this.f) return;
				if (void 0 === this.x) return;
				var t = this.x();
				if ("function" == typeof t) this.m = t;
			} finally {
				i();
			}
		};
		E.prototype.S = function() {
			if (1 & this.f) throw new Error("Cycle detected");
			this.f |= 1;
			this.f &= -9;
			S(this);
			_$1(this);
			v++;
			var i = o$1;
			o$1 = this;
			return x$1.bind(this, i);
		};
		E.prototype.N = function() {
			if (!(2 & this.f)) {
				this.f |= 2;
				this.u = h$1;
				h$1 = this;
			}
		};
		E.prototype.d = function() {
			this.f |= 8;
			if (!(1 & this.f)) m(this);
		};
		E.prototype.dispose = function() {
			this.d();
		};
	})))();
}

function g(i, r) {
	n$1[i] = r.bind(null, n$1[i] || function() {});
}
function b(i) {
	if (d) {
		var n = d;
		d = void 0;
		n();
	}
	d = i && i.S();
}
function y(i) {
	var n = this, t = i.data, f = useSignal(t);
	f.name = "ReactiveDom";
	f.value = t;
	var e = b$2(function() {
		var i = n, t = n.__v;
		while (t = t.__) if (t.__c) {
			t.__c.__$f |= 4;
			break;
		}
		var o = g$1(function() {
			var i = f.value.value;
			return 0 === i ? 0 : !0 === i ? "" : i || "";
		}), e = g$1(function() {
			return !Array.isArray(o.value) && !i$2(o.value);
		}), a = j(function() {
			this.N = F;
			if (e.value) {
				var n = o.value;
				if (i.__v && i.__v.__e && 3 === i.__v.__e.nodeType) i.__v.__e.data = n;
			}
		}), v = n.__$u.d;
		n.__$u.d = function() {
			a();
			v.call(this);
		};
		return [e, o];
	}, []), a = e[0], v = e[1];
	return a.value ? v.peek() : v.value;
}
function w(i, n, r, t) {
	var o = n in i && void 0 === i.ownerSVGElement, f = y$1(r);
	return {
		o: function(i, n) {
			f.value = i;
			t = n;
		},
		d: j(function() {
			this.N = F;
			var r = f.value.value;
			if (t[n] !== r) {
				t[n] = r;
				if (o) i[n] = r;
				else if (null != r && (!1 !== r || "-" === n[4])) i.setAttribute(n, r);
				else i.removeAttribute(n);
			}
		})
	};
}
function useSignal(i, n) {
	return b$2(function() {
		return y$1(i, n);
	}, []);
}
function useComputed(i, n) {
	var r = T(i);
	r.current = i;
	h.__$f |= 4;
	return b$2(function() {
		return g$1(function() {
			return r.current();
		}, n);
	}, []);
}
function x() {
	n(function() {
		var i;
		while (i = _.shift()) l.call(i);
	});
}
function F() {
	if (1 === _.push(this)) (n$1.requestAnimationFrame || q)(x);
}
var l, h, d, p, _, q;
function init_signals_module() {
	return (init_signals_module = __esmMin((() => {
		init_preact();
		init_hooks();
		init_signals_core_module();
		;
		;
		;
		p = "undefined" != typeof window && !!window.__PREACT_SIGNALS_DEVTOOLS__;
		_ = [];
		j(function() {
			l = this.N;
		})();
		y.displayName = "ReactiveTextNode";
		Object.defineProperties(l$1.prototype, {
			constructor: {
				configurable: !0,
				value: void 0
			},
			type: {
				configurable: !0,
				value: y
			},
			props: {
				configurable: !0,
				get: function() {
					var i = this;
					return { data: { get value() {
						return i.value;
					} } };
				}
			},
			__b: {
				configurable: !0,
				value: 1
			}
		});
		g("__b", function(i, n) {
			b();
			h = void 0;
			if ("string" == typeof n.type) {
				var r, t = n.props;
				for (var o in t) if ("children" !== o) {
					var f = t[o];
					if (f instanceof l$1) {
						if (!r) n.__np = r = {};
						r[o] = f;
						t[o] = f.peek();
					}
				}
			}
			i(n);
		});
		g("__r", function(i, n) {
			i(n);
			if (n.type !== x$2) {
				b();
				var r, o = n.__c;
				if (o) {
					o.__$f &= -2;
					if (void 0 === (r = o.__$u)) o.__$u = r = function(i, n) {
						var r;
						j(function() {
							r = this;
						}, { name: n });
						r.c = i;
						return r;
					}(function(i) {
						return function() {
							var n;
							if (p) null == (n = this.y) || n.call(this);
							i.__$f |= 1;
							i.setState({});
						};
					}(o), "function" == typeof n.type ? n.type.displayName || n.type.name : "");
				}
				h = o;
				b(r);
			}
		});
		g("__e", function(i, n, r, t) {
			b();
			h = void 0;
			i(n, r, t);
		});
		g("diffed", function(i, n) {
			b();
			h = void 0;
			var r;
			if ("string" == typeof n.type && (r = n.__e)) {
				var t = n.__np, o = n.props, f = r.U;
				if (f) for (var e in f) {
					var u = f[e];
					if (!(void 0 === u || t && e in t)) {
						u.d();
						f[e] = void 0;
					}
				}
				if (t) {
					if (!f) {
						f = {};
						r.U = f;
					}
					for (var a in t) {
						var c = f[a], v = t[a];
						if (void 0 === c) {
							c = w(r, a, v, o);
							f[a] = c;
						} else c.o(v, o);
					}
				}
			}
			i(n);
		});
		g("unmount", function(i, n) {
			if ("string" == typeof n.type) {
				var r = n.__e;
				if (r) {
					var t = r.U;
					if (t) {
						r.U = void 0;
						for (var o in t) {
							var f = t[o];
							if (f) f.d();
						}
					}
				}
				var e = n.__np;
				if (e) {
					var u = n.props;
					for (var a in e) u[a] = e[a];
				}
				n.__np = void 0;
			} else {
				var c = n.__c;
				if (c) {
					c.__$f |= 8;
					var v = c.__$u;
					if (v) {
						c.__$u = void 0;
						v.d();
					}
				}
			}
			i(n);
		});
		g("__h", function(i, n, r, t) {
			if (t < 3) n.__$f |= 2;
			i(n, r, t);
		});
		S$1.prototype.shouldComponentUpdate = function(i, n) {
			if (this.__R) return !0;
			var r = this.__$u, t = r && void 0 !== r.s;
			for (var o in n) return !0;
			if (this.__f || "boolean" == typeof this.u && !0 === this.u) {
				var f = 2 & this.__$f;
				if (!(t || f || 4 & this.__$f)) return !0;
				if (1 & this.__$f) return !0;
			} else {
				if (!(t || 4 & this.__$f)) return !0;
				if (3 & this.__$f) return !0;
			}
			for (var e in i) if ("__source" !== e && i[e] !== this.props[e]) return !0;
			for (var u in this.props) if (!(u in i)) return !0;
			return !1;
		};
		q = function(i) {
			queueMicrotask(function() {
				queueMicrotask(i);
			});
		};
	})))();
}

function u(t, e, n, f, u, i) {
	e || (e = {});
	var a, c, l = e;
	if ("ref" in l && "function" != typeof t) for (c in l = {}, e) "ref" == c ? a = e[c] : l[c] = e[c];
	var p = {
		type: t,
		props: l,
		key: n,
		ref: a,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: void 0,
		__v: --o,
		__i: -1,
		__u: 0
	};
	return (u || i) && (p.__source = u, p.__self = i), n$1.vnode && n$1.vnode(p), p;
}
var o, f;
function init_jsxRuntime() {
	return (init_jsxRuntime = __esmMin((() => {
		init_preact();
		o = 0;
		f = Array.isArray;
	})))();
}

export { k$1 as C, init_preact as S, $ as _, g$1 as a, S$1 as b, y$1 as c, P as d, T as f, w$2 as g, init_hooks as h, useComputed as i, A as l, d$2 as m, u as n, init_signals_core_module as o, b$2 as p, init_signals_module as r, j as s, init_jsxRuntime as t, F$1 as u, K as v, x$2 as w, W as x, R as y };