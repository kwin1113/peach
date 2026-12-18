(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "917e61ff-1b58-40e7-99be-c1a96e13dbbe", e._sentryDebugIdIdentifier = "sentry-dbid-917e61ff-1b58-40e7-99be-c1a96e13dbbe");
	} catch {}
})();
import { DOWNLOADS_KEY as e, DOWNLOADS_URL as t, ImageWithFallback as n, ModalFrame as r, ModalHeader as i, QueryErrorNote as a, WantMagnets as o, apiGet as s, cardClass as c, configuredClients as l, entityDisplayName as u, joinList as d, require_jsx_runtime as f, t as p, useEntityNames as m, useQuery as h } from "./peach-app.js";
// src/react/jav/jav-batch-resources.tsx
var g = f();
function _({ item: e }) {
	m();
	let t = e.performerRefs?.length ? d(e.performerRefs.map((e) => u("performer", e.name, e.id))) : e.performers, r = e.studio ? u("studio", e.studio) : "";
	return /* @__PURE__ */ (0, g.jsxs)("div", {
		className: "flex min-w-0 items-start gap-3 sm:gap-4",
		children: [/* @__PURE__ */ (0, g.jsxs)("div", {
			className: "relative flex aspect-card-cover w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-media-placeholder sm:w-32",
			children: [/* @__PURE__ */ (0, g.jsx)("span", {
				className: "text-caption-1-regular text-text-secondary",
				children: p("catalog:shared.noCover")
			}), e.cover ? /* @__PURE__ */ (0, g.jsx)(n, {
				src: e.cover,
				alt: "",
				loading: "lazy",
				referrerPolicy: "no-referrer",
				className: "absolute inset-0 size-full object-cover"
			}) : null]
		}), /* @__PURE__ */ (0, g.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-1",
			children: [
				/* @__PURE__ */ (0, g.jsx)("h3", {
					className: "text-headline-medium text-text-primary wrap-anywhere",
					children: e.code
				}),
				e.title ? /* @__PURE__ */ (0, g.jsx)("p", {
					className: "line-clamp-2 text-body-2-regular text-text-primary",
					title: e.title,
					children: e.title
				}) : null,
				t ? /* @__PURE__ */ (0, g.jsx)("p", {
					className: "text-body-2-medium text-text-primary wrap-anywhere",
					children: t
				}) : null,
				r || e.release_date ? /* @__PURE__ */ (0, g.jsx)("p", {
					className: "text-caption-1-regular text-text-secondary wrap-anywhere",
					children: [r, e.release_date].filter(Boolean).join(" · ")
				}) : null
			]
		})]
	});
}
function v({ items: n, close: u, readOnly: d, receipt: f }) {
	let m = h({
		queryKey: e,
		queryFn: ({ signal: e }) => s(`${t}?limit=50`, e),
		enabled: !!n
	}), v = l(m.data)[0]?.key || "";
	return /* @__PURE__ */ (0, g.jsxs)(r, {
		isOpen: !!n,
		onOpenChange: (e) => {
			e || u();
		},
		width: "collections",
		children: [/* @__PURE__ */ (0, g.jsx)(i, {
			title: /* @__PURE__ */ (0, g.jsx)("span", {
				"data-copy-key": "jav.resources.title",
				children: p("catalog:javBatch.title")
			}),
			meta: /* @__PURE__ */ (0, g.jsx)("span", {
				className: "text-caption-1-regular text-text-secondary",
				children: p("catalog:countLabel.works", { count: n?.length || 0 })
			}),
			closeLabel: p("catalog:javBatch.close"),
			onClose: u
		}), /* @__PURE__ */ (0, g.jsxs)("div", {
			"data-modal-body": "",
			"data-modal-content": "",
			className: "flex min-w-0 flex-col gap-4 overflow-y-auto",
			children: [m.error ? /* @__PURE__ */ (0, g.jsx)(a, {
				titleKey: "manage:downloadDialog.settingsLoadFailed",
				query: m
			}) : null, n?.map((e) => /* @__PURE__ */ (0, g.jsxs)("section", {
				"aria-label": e.code,
				className: c({
					radius: "plain",
					padding: "none",
					className: "flex shrink-0 flex-col gap-4 p-3 sm:p-4"
				}),
				children: [/* @__PURE__ */ (0, g.jsx)(_, { item: e }), /* @__PURE__ */ (0, g.jsx)(o, {
					want: {
						id: e.id,
						code: e.code,
						title: e.title,
						release_date: e.release_date || null
					},
					queryUrl: `/api/jav/resources?code=${encodeURIComponent(e.code)}`,
					eager: !0,
					compact: !0,
					readOnly: d,
					downloads: m.data,
					provider: v,
					toast: f
				})]
			}, e.id + ":" + e.code))]
		})]
	});
}
export { v as JavBatchResources };

//# debugId=917e61ff-1b58-40e7-99be-c1a96e13dbbe