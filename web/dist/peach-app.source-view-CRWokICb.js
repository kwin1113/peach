(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "c2aa36c8-acdf-4da7-889b-af6f4320a1e6", e._sentryDebugIdIdentifier = "sentry-dbid-c2aa36c8-acdf-4da7-889b-af6f4320a1e6");
	} catch {}
})();
import { Button as e, __toESM as t, cx as n, errorHeadline as r, require_jsx_runtime as i, require_react as a, t as o } from "./peach-app.js";
// src/react/follow-manage/source-view.tsx
var s = /* @__PURE__ */ t(a(), 1), c = i();
function l({ name: e }) {
	return /* @__PURE__ */ (0, c.jsx)("span", {
		className: "text-body-2-regular wrap-anywhere text-text-secondary",
		title: o("follow:feedSources.aliasTitle", { alias: e }),
		children: e
	});
}
function u({ text: t, prefix: i = "" }) {
	let a = (0, s.useRef)(null), [l, u] = (0, s.useState)(!1), [d, f] = (0, s.useState)(!1), p = r(t);
	(0, s.useLayoutEffect)(() => {
		let e = a.current;
		if (!e || l) return;
		let t = () => f(e.scrollWidth > e.clientWidth + 1);
		t();
		let n = new ResizeObserver(t);
		return n.observe(e), () => n.disconnect();
	}, [p, l]);
	let m = d || p !== String(t || "").trim();
	return /* @__PURE__ */ (0, c.jsxs)("span", {
		className: "flex min-w-0 max-w-full flex-col items-start gap-0.5",
		children: [/* @__PURE__ */ (0, c.jsxs)("small", {
			ref: a,
			"data-error-line": "",
			className: n("max-w-full text-caption-1-regular text-text-secondary", l ? "whitespace-pre-line wrap-anywhere" : "block truncate"),
			children: [i, l ? t : p]
		}), m ? /* @__PURE__ */ (0, c.jsx)(e, {
			variant: "ghost",
			size: "small",
			"data-error-line-toggle": "",
			"data-error-details-toggle": "",
			"aria-expanded": l,
			className: "-ml-2",
			onClick: () => u(!l),
			children: o(l ? "follow:sourceView.hideDetails" : "follow:sourceView.showDetails")
		}) : null]
	});
}
export { u as ErrorLine, l as FeedPageAlias };

//# debugId=c2aa36c8-acdf-4da7-889b-af6f4320a1e6