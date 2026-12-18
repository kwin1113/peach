(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "041275cc-4a40-4e3a-88d3-bdf732ac3310", e._sentryDebugIdIdentifier = "sentry-dbid-041275cc-4a40-4e3a-88d3-bdf732ac3310");
	} catch {}
})();
import { Button as e, DeleteIcon as t, ErrorText as n, IconButton as r, Input as i, Label as a, MEDIA_SOURCE_ICONS as o, MEDIA_SOURCE_OPTIONS as s, Select$1 as c, SelectItem$1 as l, SourceMark as u, __toESM as d, busyProps as f, cx as p, require_jsx_runtime as m, require_react as h, t as g } from "./peach-app.js";
// src/react/settings/folder-rows.tsx
var _ = /* @__PURE__ */ d(h(), 1), v = m();
function y({ className: e }) {
	return /* @__PURE__ */ (0, v.jsx)("svg", {
		"aria-hidden": !0,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 2,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		className: e,
		children: /* @__PURE__ */ (0, v.jsx)("use", { href: "#i-folder-search" })
	});
}
var b = s, x = (e) => o[e] || "database";
function S({ label: e, className: t, children: n }) {
	return /* @__PURE__ */ (0, v.jsxs)("div", {
		className: p("flex min-w-0 flex-col gap-1", t),
		children: [/* @__PURE__ */ (0, v.jsx)(a, {
			elementType: "span",
			"aria-hidden": !0,
			children: e
		}), n]
	});
}
function C({ children: e }) {
	return /* @__PURE__ */ (0, v.jsx)("div", {
		className: "flex w-full flex-wrap items-start gap-2",
		children: e
	});
}
function w({ index: e, cost: t, error: r, onChange: i }) {
	return /* @__PURE__ */ (0, v.jsxs)("div", {
		"data-media-read-policy": e,
		className: "flex w-full flex-col gap-1 @lg:w-32",
		children: [
			/* @__PURE__ */ (0, v.jsx)(a, {
				elementType: "span",
				"aria-hidden": !0,
				children: g("settings:folderRow.readPolicy")
			}),
			/* @__PURE__ */ (0, v.jsxs)(c, {
				"aria-label": g("settings:folderRow.readPolicyNumbered", { index: e + 1 }),
				placeholder: g("settings:folderRow.chooseReadPolicy"),
				isRequired: !0,
				validationBehavior: "aria",
				isInvalid: !!r,
				selectedKey: t || null,
				onSelectionChange: (e) => {
					(e === "free" || e === "metered") && i(e);
				},
				children: [/* @__PURE__ */ (0, v.jsx)(l, {
					id: "free",
					children: g("settings:folderRow.readNormal")
				}), /* @__PURE__ */ (0, v.jsx)(l, {
					id: "metered",
					children: g("settings:folderRow.readDataSaver")
				})]
			}),
			r ? /* @__PURE__ */ (0, v.jsx)(n, { children: r }) : null
		]
	});
}
function T({ initial: e, blank: t, pickFolder: n, describe: r, focusAfterPick: i = !1 }) {
	let [a, o] = (0, _.useState)(e), [s, c] = (0, _.useState)([]), [l, u] = (0, _.useState)(null), [d, f] = (0, _.useState)(null), p = (0, _.useRef)(!1), m = (0, _.useRef)([]);
	(0, _.useLayoutEffect)(() => {
		l !== null && (m.current[l]?.focus(), u(null));
	}, [l]);
	let h = (e, t) => o((n) => n.map((n, r) => r === e ? {
		...n,
		...t
	} : n)), g = (e, t) => c((n) => {
		let r = [...n];
		for (; r.length <= e;) r.push("");
		return r[e] = t, r;
	});
	return {
		rows: a,
		edit: h,
		add: () => {
			u(a.length), o((e) => [...e, t()]);
		},
		remove: (e) => {
			o((t) => t.filter((t, n) => n !== e)), c((t) => t.filter((t, n) => n !== e));
		},
		errors: s,
		setErrors: c,
		picking: d,
		pick: async (e) => {
			if (!p.current) {
				p.current = !0, f(e);
				try {
					let t = await n(a[e]?.path ?? "");
					t && (h(e, { path: t }), g(e, "")), i && u(e);
				} catch (t) {
					g(e, r(t));
				} finally {
					p.current = !1, f(null);
				}
			}
		},
		inputRef: (e) => (t) => {
			m.current[e] = t;
		}
	};
}
function E({ label: n, path: a, onPath: o, error: s, inputRef: c, picking: l, onPick: u, onRemove: d, status: p, children: m }) {
	let h = (0, _.useRef)(null), b = () => {
		let e = h.current;
		e && e.ownerDocument.activeElement !== e && (e.scrollLeft = e.scrollWidth);
	};
	return (0, _.useLayoutEffect)(() => {
		h.current && (h.current.title = a), b();
	}, [a]), /* @__PURE__ */ (0, v.jsxs)("div", {
		"data-folder-row": !0,
		className: "@container flex flex-col gap-2 rounded-2lg border border-separator-border bg-background-primary-default p-3",
		children: [/* @__PURE__ */ (0, v.jsxs)("div", {
			className: "flex items-start gap-2",
			children: [
				/* @__PURE__ */ (0, v.jsx)(i, {
					className: "min-w-0 flex-1",
					"aria-label": n,
					placeholder: g("settings:folderRow.pathPlaceholder"),
					value: a,
					onChange: o,
					ref: (e) => {
						h.current = e, c(e);
					},
					onBlur: () => requestAnimationFrame(b),
					validationBehavior: "aria",
					isInvalid: !!s,
					hint: s || void 0
				}),
				p ? /* @__PURE__ */ (0, v.jsx)("div", {
					className: "flex h-9 shrink-0 items-center",
					children: p
				}) : null,
				/* @__PURE__ */ (0, v.jsx)(r, {
					icon: y,
					"aria-label": g("settings:folderRow.pickDirectory"),
					onClick: u,
					...f(l)
				}),
				d ? /* @__PURE__ */ (0, v.jsx)(e, {
					variant: "secondary",
					iconOnly: !0,
					leadingIcon: t,
					"aria-label": g("settings:folderRow.removeDirectory"),
					onClick: d
				}) : null
			]
		}), /* @__PURE__ */ (0, v.jsx)("div", {
			className: "flex flex-wrap items-end gap-2",
			children: m
		})]
	});
}
function D({ index: e, value: t, onChange: n, options: r = b }) {
	return /* @__PURE__ */ (0, v.jsx)(S, {
		label: g("settings:folderRow.storage"),
		className: "w-full @lg:w-60",
		children: /* @__PURE__ */ (0, v.jsx)(c, {
			className: "w-full",
			"aria-label": g("settings:folderRow.storageNumbered", { index: e + 1 }),
			selectedKey: t,
			onSelectionChange: (e) => {
				e !== null && n(String(e));
			},
			children: r.map(([e, t]) => /* @__PURE__ */ (0, v.jsxs)(l, {
				id: e,
				textValue: t,
				children: [/* @__PURE__ */ (0, v.jsx)(u, { mark: x(e) }), t]
			}, e))
		})
	});
}
export { S as FolderField, C as FolderFieldLine, E as FolderRow, y as FolderSearchIcon, b as MEDIA_SOURCES, w as MediaReadPolicy, D as SourceSelect, x as sourceMark, T as useFolderRows };

//# debugId=041275cc-4a40-4e3a-88d3-bdf732ac3310