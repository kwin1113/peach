(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "e8c9cb46-5b8b-4abd-b63c-9a177059343e", e._sentryDebugIdIdentifier = "sentry-dbid-e8c9cb46-5b8b-4abd-b63c-9a177059343e");
	} catch {}
})();
import { $76d00c5a4edb230a$export$76ccd210b9029917 as e, $76d00c5a4edb230a$export$816b5d811295e6bc as t, $76d00c5a4edb230a$export$b59bdbef9ce70de2 as n, $76d00c5a4edb230a$export$f6f0c3fe4ec306ea as r, $76d00c5a4edb230a$export$f850895b287ef28e as i, ActionSpinner as a, Button as o, ButtonLink as s, Bx as c, Checkbox as l, ChevronSortDown as u, Chip as d, ColumnFilterAvatar as f, DataTableFooter as p, DataTableFrame as m, DataTableSort as h, DeleteIcon as g, EmptyState as _, ErrorText as v, ExternalLink as y, FEEDS_KEY as b, FEED_SOURCE_CARD as ee, FEED_SOURCE_COLUMNS as x, FEED_SOURCE_COLUMN_LABELS as S, FEED_SOURCE_FOOTER as te, FEED_SOURCE_TABLE as ne, FOLLOW_MANAGE_NAV as C, FollowSearch as w, Gg as re, Help as T, IndexSearch as ie, LEGACY_AVATAR_IMG as E, LinkButton as ae, Note as D, OV as oe, QueryErrorNote as se, SelectItemsIcon as ce, SelectionDock as le, SiteIcon as ue, SiteLabel as de, SortableBoardTabs as O, StatButton as k, Switch as fe, Table as pe, TableColumnControls as me, TableColumnResizer as he, TableSelectionHeader as ge, TableToolbar as _e, Wt as A, Xl as j, __toESM as M, apiGet as N, avatarInner as ve, busyProps as P, cardClass as ye, checkFeeds as be, codedText as F, columnOrderingFeature as xe, columnVisibilityFeature as I, confirmModal as L, createColumnHelper as Se, createPaginatedRowModel as R, createSortedRowModel as Ce, cx as z, dZ as we, enterPageSelection as Te, errorHeadline as Ee, errorMessage as De, exitPageSelection as Oe, feedIntervalText as ke, feedSourcesSkeleton as Ae, fetchFeeds as je, flexRender as B, followFeedPages as Me, jf as Ne, joinList as V, localTime as Pe, lookupFeedActor as Fe, mapLimit as Ie, pageWindow as Le, queryClient as H, removeFeed as Re, require_jsx_runtime as U, require_react as ze, rowPaginationFeature as Be, rowSelectionFeature as W, rowSortingFeature as G, serverLabel as K, setFeedEnabled as Ve, statHostClass as He, statSkeletonHtml as Ue, suggestFeedActors as We, t as q, tableFeatures as Ge, useAction$1 as Ke, useMutation as qe, usePageSelection as Je, useQuery as Ye, useRememberedPageSize as Xe, useRowWorkContext as Ze, useTable as Qe, useTableFilters as $e, useTablePreferences as et, utcDate as tt } from "./peach-app.js";
import { Page as nt } from "./peach-app.page-QAncjzM1.js";
import { FeedPageAlias as rt } from "./peach-app.source-view-CRWokICb.js";
import { SnapshotStat as it } from "./peach-app.snapshot-stat-DUcHhH00.js";
// src/react/follow-manage/search-results.tsx
var J = /* @__PURE__ */ M(ze(), 1), Y = U(), at = Ge({ rowSelectionFeature: W }), X = Se(), ot = X.columns([
	X.display({
		id: "select",
		cell: ({ row: e }) => /* @__PURE__ */ (0, Y.jsx)(l, {
			"data-table-selection": "",
			slot: null,
			"aria-label": q("follow:shared.selectNamed", { name: `${e.original.providerLabel} · ${e.original.selectionName ?? e.original.name}` }),
			isSelected: e.getIsSelected(),
			isDisabled: !e.getCanSelect(),
			onChange: (t) => e.toggleSelected(t)
		})
	}),
	X.display({
		id: "name",
		header: () => q("follow:searchResults.name"),
		cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsxs)("div", {
			className: "flex min-w-0 items-center gap-2",
			children: [/* @__PURE__ */ (0, Y.jsx)(f, {
				size: "medium",
				person: {
					...e.portrait,
					name: e.name,
					source_avatar_url: e.avatar ?? void 0
				}
			}), /* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-0.5",
				children: [/* @__PURE__ */ (0, Y.jsx)("span", {
					className: "text-body-medium wrap-anywhere text-text-primary",
					children: e.name
				}), e.details ? /* @__PURE__ */ (0, Y.jsx)("div", {
					className: "text-caption-1-regular wrap-anywhere text-text-secondary",
					children: e.details
				}) : null]
			})]
		})
	}),
	X.display({
		id: "provider",
		header: () => q("follow:searchResults.source"),
		cell: ({ row: { original: e } }) => /* @__PURE__ */ (0, Y.jsxs)("span", {
			className: "inline-flex items-center gap-1.5 whitespace-nowrap",
			children: [/* @__PURE__ */ (0, Y.jsx)(ue, { site: e.provider }), e.providerLabel]
		})
	}),
	X.display({
		id: "address",
		header: () => q("follow:searchResults.address"),
		cell: ({ row: { original: { url: e } } }) => /* @__PURE__ */ (0, Y.jsx)(ae, {
			href: e,
			target: "_blank",
			rel: "noopener noreferrer",
			size: "small",
			trailingIcon: A,
			title: e,
			"aria-label": e,
			className: "min-w-0 justify-start [&>span]:min-w-0",
			children: /* @__PURE__ */ (0, Y.jsx)("span", {
				"data-middle-truncate": "",
				"data-external-link-label": "",
				className: "block truncate",
				children: e.replace(/^https?:\/\//, "")
			})
		})
	})
]);
function st({ label: a, items: o, onPick: s }) {
	let [c, l] = (0, J.useState)(""), u = c.trim().normalize("NFKC").toLocaleLowerCase(), d = u ? o.filter((e) => [
		e.name,
		e.selectionName,
		e.providerLabel,
		e.url
	].join(" ").normalize("NFKC").toLocaleLowerCase().includes(u)) : o, f = Object.fromEntries(o.filter((e) => e.picked).map((e) => [e.id, !0])), p = Qe({
		features: at,
		data: d,
		columns: ot,
		getRowId: (e) => e.id,
		state: { rowSelection: f },
		enableRowSelection: (e) => e.original.selectable !== !1,
		onRowSelectionChange: (e) => {
			let t = typeof e == "function" ? e(f) : e;
			for (let e of d) {
				let n = !!t[e.id];
				e.selectable !== !1 && n !== !!f[e.id] && s?.(e.id, n);
			}
		}
	}), h = d.some((e) => e.selectable !== !1);
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		"data-table-surface": "",
		children: [/* @__PURE__ */ (0, Y.jsx)(_e, {
			responsive: !0,
			label: q("shell:dataTable.toolbar", { label: a }),
			heading: a,
			search: /* @__PURE__ */ (0, Y.jsx)(ie, {
				fullWidth: !0,
				label: q("shell:dataTable.searchIn", { label: a }),
				value: c,
				onQuery: l
			}),
			children: null
		}), /* @__PURE__ */ (0, Y.jsx)(m, {
			follow: !0,
			onRowClick: s ? (e) => p.getRow(e).toggleSelected() : void 0,
			onRectangle: s && h ? (e, t) => p.setRowSelection({
				...t ? f : {},
				...Object.fromEntries(e.map((e) => [e, !0]))
			}) : void 0,
			children: /* @__PURE__ */ (0, Y.jsxs)(pe, {
				"aria-label": a,
				className: "min-w-144 table-fixed",
				children: [/* @__PURE__ */ (0, Y.jsx)(i, { children: p.getHeaderGroups()[0].headers.filter((e) => s || e.id !== "select").map((e) => /* @__PURE__ */ (0, Y.jsx)(t, {
					id: e.id,
					isRowHeader: e.id === "name",
					className: e.id === "select" ? "w-12" : e.id === "provider" ? "w-36" : e.id === "address" ? "w-52" : void 0,
					children: e.id === "select" ? /* @__PURE__ */ (0, Y.jsx)(ge, {
						table: p,
						label: q("shell:dataTable.selectAll", { label: a }),
						disabled: !h
					}) : /* @__PURE__ */ (0, Y.jsx)("span", {
						className: "text-body-2-medium",
						children: B(e.column.columnDef.header, e.getContext())
					})
				}, e.id)) }), /* @__PURE__ */ (0, Y.jsx)(e, {
					renderEmptyState: () => q("shell:dataTable.noMatch"),
					children: p.getRowModel().rows.map((e) => /* @__PURE__ */ (0, Y.jsx)(n, {
						id: e.id,
						"data-board-selected": e.getIsSelected() || void 0,
						"data-rectangle-disabled": !e.getCanSelect() || void 0,
						children: e.getAllCells().filter((e) => s || e.column.id !== "select").map((e) => /* @__PURE__ */ (0, Y.jsx)(r, { children: B(e.column.columnDef.cell, e.getContext()) }, e.id))
					}, e.id))
				})]
			})
		})]
	});
}
// src/react/follow-manage/add-feed.tsx
var ct = q("follow:addJavFeed.placeholder"), lt = q("follow:addJavFeed.title");
function ut(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let { owner: e } of t) e && n.set(e.id, e.name);
	if (n.size > 1) return {
		text: q("follow:addJavFeed.cardsSplitAcrossPeople", { names: V([...n.values()]) }),
		blocked: !0
	};
	let [r] = n.values();
	return r ? {
		text: q("follow:addJavFeed.willAddUnder", { name: r }),
		blocked: !1
	} : e.known ? {
		text: q("follow:addJavFeed.willAddUnderKnown", { name: e.known.name }),
		blocked: !1
	} : {
		text: q("follow:addJavFeed.willCreate", { name: e.q }),
		blocked: !1
	};
}
async function dt(e, t) {
	let n = new URLSearchParams({
		q: e,
		kind: "performer",
		limit: "8"
	}), { groups: r } = await N(`/api/suggest?${n}`, t);
	return r.flatMap((e) => e.items.map((e) => ({
		group: q("follow:addJavFeed.librarySuggestions"),
		value: e.value,
		matched: e.matched,
		portrait: {
			...e,
			id: e.entity_id
		}
	})));
}
async function ft(e, t) {
	let { items: n } = await We(e, t);
	return n.map((e) => ({
		group: q("follow:addJavFeed.onlineSuggestions"),
		value: e.name,
		matched: e.provider,
		portrait: {
			source_avatar_url: e.avatar_url,
			name: e.name
		}
	}));
}
function pt({ name: e, names: t, record: n, subscription: r }) {
	let i = t.filter((t) => t !== e), a = q(r === "enabled" ? "follow:addJavFeed.sourceSubscribed" : r === "paused" ? "follow:shared.paused" : "follow:addJavFeed.sourceNotSubscribed");
	return /* @__PURE__ */ (0, Y.jsxs)("div", {
		className: "flex flex-wrap items-center gap-x-2 gap-y-1",
		children: [
			i.length ? /* @__PURE__ */ (0, Y.jsx)(rt, { name: V(i) }) : null,
			n ? /* @__PURE__ */ (0, Y.jsx)(d, {
				variant: "caption",
				color: "neutral",
				children: n
			}) : null,
			/* @__PURE__ */ (0, Y.jsx)(d, {
				variant: "caption",
				color: r === "enabled" ? "lime" : "neutral",
				children: a
			})
		]
	});
}
function mt(e, t) {
	let n = e.known, r = new Map((n?.sources || []).map((e) => [e.url, e])), i = [], a = [], o = [...e.candidates.map((e) => ({
		...e,
		provider: "javdb",
		providerLabel: "JavDB"
	})), ...(e.dmm_candidates ?? []).map((e) => ({
		...e,
		provider: "dmm",
		providerLabel: "DMM",
		record: ""
	}))];
	for (let e of o) {
		let o = `${e.provider}:${e.id}`, s = e.held_by?.name || e.names[0] || e.id, c = e.names.length ? e.names : r.get(e.url)?.names || [];
		(r.delete(e.url) || n && e.held_by?.id === n.id ? i : a).push({
			id: o,
			sourceId: e.id,
			owner: e.held_by ?? void 0,
			name: s,
			selectionName: [c[0] || s, e.record].filter(Boolean).join(" · "),
			provider: e.provider,
			providerLabel: e.providerLabel,
			url: e.url,
			avatar: e.avatar_url,
			portrait: e.portrait ?? void 0,
			selectable: e.subscription !== "enabled",
			picked: e.subscription === "enabled" || t.has(o),
			details: /* @__PURE__ */ (0, Y.jsx)(pt, {
				name: s,
				names: c,
				record: e.record,
				subscription: e.subscription
			})
		});
	}
	if (n) for (let e of r.values()) {
		let r = `${e.provider}:${e.id}`;
		i.push({
			...e,
			id: r,
			sourceId: e.id,
			owner: n,
			name: n.name,
			selectionName: e.names[0] || e.id,
			portrait: n.portrait,
			providerLabel: e.provider === "dmm" ? "DMM" : "JavDB",
			selectable: e.subscription !== "enabled",
			picked: e.subscription === "enabled" || t.has(r),
			details: /* @__PURE__ */ (0, Y.jsx)(pt, {
				name: n.name,
				names: e.names,
				subscription: e.subscription
			})
		});
	}
	return [...i, ...a];
}
function ht({ readOnly: e, toast: t, onAdded: n, initialName: r = "" }) {
	let [i, s] = (0, J.useState)(r), [c, l] = (0, J.useState)(null), [u, d] = (0, J.useState)(/* @__PURE__ */ new Set()), f = Ke(), p = (0, J.useRef)(null), m = (0, J.useRef)(""), h = (e) => {
		l(null), d(/* @__PURE__ */ new Set()), f.run("lookup", (t) => Fe(e, t), (e) => {
			l(e);
			let t = new Set(e.suggested), n = e.known?.sources.filter((e) => e.provider === "javdb") ?? [];
			d(new Set(e.candidates.filter((r) => r.subscription !== "enabled" && t.has(r.id) && (!n.length || r.held_by?.id === e.known?.id || n.some((e) => e.url === r.url))).map((e) => `javdb:${e.id}`)));
		});
	}, g = () => {
		l(null), d(/* @__PURE__ */ new Set()), f.setError("");
	};
	(0, J.useEffect)(() => {
		r && m.current !== r && (m.current = r, p.current?.scrollIntoView({ block: "start" }), s(r), h(r));
	}, [r]);
	let _ = () => {
		if (!c || !b || b.blocked) return;
		let e = y.filter((e) => e.provider === "javdb").map((e) => e.sourceId), r = y.filter((e) => e.provider === "dmm").map((e) => e.sourceId);
		f.run("follow", (t) => Me(c.q, e, r, c.dmm_selection, t), (e) => {
			t(e.created ? q("follow:addJavFeed.createdAndSubscribed", { name: e.entity_name }) : q("follow:addJavFeed.subscribed", { name: e.entity_name })), s(""), g(), n();
		});
	}, v = c ? mt(c, u) : [], y = v.filter((e) => e.selectable && e.picked), b = c && y.length ? ut(c, y) : null, ee = v.some((e) => e.selectable), x = f.busy === "follow";
	return /* @__PURE__ */ (0, Y.jsxs)("section", {
		id: "add-jav-subscription",
		ref: p,
		"aria-label": lt,
		className: ye({
			padding: "none",
			className: "flex scroll-mt-24 flex-col gap-4 px-6 py-5 max-sm:px-4"
		}),
		children: [
			/* @__PURE__ */ (0, Y.jsx)("h3", {
				className: "text-title-2-medium text-text-primary",
				children: /* @__PURE__ */ (0, Y.jsx)("span", {
					"data-copy-key": "follow.addJavFeed.title",
					children: lt
				})
			}),
			/* @__PURE__ */ (0, Y.jsx)(w, {
				label: q("follow:addJavFeed.actressName"),
				placeholder: ct,
				suggestionsLabel: q("follow:addJavFeed.suggestions"),
				value: i,
				setValue: s,
				search: h,
				suggest: dt,
				suggestOnline: ft,
				readOnly: e,
				busy: !!f.busy,
				pending: f.busy === "lookup"
			}),
			f.busy === "lookup" ? /* @__PURE__ */ (0, Y.jsx)(T, {
				role: "status",
				children: q("follow:addJavFeed.searching")
			}) : null,
			f.error ? /* @__PURE__ */ (0, Y.jsx)(D, {
				tone: "error",
				title: q("follow:addJavFeed.notCompleted"),
				children: f.error
			}) : null,
			c ? /* @__PURE__ */ (0, Y.jsxs)("div", {
				className: "flex flex-col gap-3",
				children: [
					c.unavailable ? /* @__PURE__ */ (0, Y.jsx)(D, {
						tone: "warning",
						title: q("follow:addJavFeed.javdbSearchFailed"),
						children: K(c.unavailable_code ?? "", c.unavailable, c.unavailable_params)
					}) : null,
					c.dmm_unavailable ? /* @__PURE__ */ (0, Y.jsx)(D, {
						tone: "warning",
						title: q("follow:addJavFeed.dmmSearchFailed"),
						children: K(c.dmm_unavailable.error_code ?? "", c.dmm_unavailable.error, c.dmm_unavailable.error_params)
					}) : null,
					v.length ? /* @__PURE__ */ (0, Y.jsx)(Y.Fragment, { children: /* @__PURE__ */ (0, Y.jsx)(st, {
						label: q("follow:addJavFeed.searchResults"),
						items: x ? v.map((e) => ({
							...e,
							selectable: !1
						})) : v,
						onPick: (e, t) => d((n) => {
							let r = new Set(n);
							return t ? r.add(e) : r.delete(e), r;
						})
					}) }) : !c.unavailable && !c.dmm_unavailable ? /* @__PURE__ */ (0, Y.jsx)(T, { children: q("follow:addJavFeed.noMatch") }) : null,
					ee ? /* @__PURE__ */ (0, Y.jsx)(T, {
						role: "status",
						children: b?.text ?? q("follow:addJavFeed.pickCardsHint")
					}) : null,
					/* @__PURE__ */ (0, Y.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, Y.jsx)(o, {
							variant: "secondary",
							size: "small",
							disabled: x,
							onClick: g,
							children: q("follow:shared.close")
						}), ee ? /* @__PURE__ */ (0, Y.jsx)(o, {
							variant: "primary",
							size: "small",
							disabled: e || !b || b.blocked,
							leadingIcon: x ? a : void 0,
							...P(x),
							onClick: _,
							children: q("follow:addJavFeed.subscribePicked", { count: y.length })
						}) : null]
					})
				]
			}) : null
		]
	});
}
// src/react/follow-manage/feed-sources.tsx
var gt = Ge({
	rowPaginationFeature: Be,
	rowSelectionFeature: W,
	rowSortingFeature: G,
	columnVisibilityFeature: I,
	columnOrderingFeature: xe,
	sortedRowModel: Ce(),
	paginatedRowModel: R()
}), Z = () => H.invalidateQueries({
	queryKey: b,
	exact: !0
}), Q = (e) => e.name || e.url, _t = (e) => e.kind.startsWith("javdb") ? "javdb" : e.kind.startsWith("dmm") ? "dmm" : $(e.url);
function $(e) {
	try {
		return new URL(e).hostname.replace(/^www\./, "");
	} catch {
		return e;
	}
}
function vt({ source: e }) {
	return e.enabled ? e.last_error ? /* @__PURE__ */ (0, Y.jsx)(d, {
		variant: "caption",
		color: "rose",
		children: q("follow:feedSources.fetchFailed")
	}) : e.last_fetched_at ? /* @__PURE__ */ (0, Y.jsx)(d, {
		variant: "caption",
		color: "lime",
		children: q("follow:shared.ok")
	}) : /* @__PURE__ */ (0, Y.jsx)(d, {
		variant: "caption",
		color: "gray",
		children: q("follow:feedSources.notChecked")
	}) : /* @__PURE__ */ (0, Y.jsx)(d, {
		variant: "caption",
		color: "gray",
		children: q("follow:shared.paused")
	});
}
function yt({ source: e }) {
	let t = e.entity_id ? {
		id: e.entity_id,
		has_image: !!e.has_image,
		image_version: e.image_version,
		avatar_focus: e.avatar_focus
	} : null;
	return /* @__PURE__ */ (0, Y.jsx)("span", {
		"aria-hidden": !0,
		className: z("relative inline-grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-media-placeholder text-caption-1-semibold text-text-secondary", E),
		dangerouslySetInnerHTML: { __html: ve(Q(e), t, null, "performer") }
	});
}
var bt = (e, t) => e.entity_id !== null && t.has(e.entity_id) && e.page_name && e.page_name !== e.name ? e.page_name : "";
function xt(e) {
	let t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set();
	for (let { entity_id: r } of e) r !== null && (t.has(r) ? n.add(r) : t.add(r));
	return n;
}
function St(e, t) {
	let n = e.length === 1 ? e[0] : null;
	return L({
		title: n ? q("follow:feedSources.removeOne") : q("follow:feedSources.removeMany", { count: e.length }),
		body: n ? q("follow:feedSources.removeOneBody", { name: Q(n) }) : q("follow:feedSources.removeManyBody"),
		confirmLabel: q(n ? "follow:feedSources.removeOne" : "follow:feedSources.removeSelected"),
		danger: !0,
		holdToConfirm: !0,
		onConfirm: t
	});
}
function Ct({ readOnly: a, toast: s, selection: c }) {
	let d = Ye({
		queryKey: b,
		queryFn: ({ signal: e }) => je(e)
	}), _ = Ke(), y = et(ne, x), C = d.data, w = (0, J.useMemo)(() => C?.sources ?? [], [C]), { ids: T, onChange: E } = c, [ae, O] = (0, J.useState)(1), [k, _e] = Xe(ne), [j, M] = (0, J.useState)([]), [N, ve] = (0, J.useState)(""), xe = (0, J.useMemo)(() => {
		let e = N.toLocaleLowerCase();
		return e ? w.filter((t) => [
			Q(t),
			t.name,
			t.page_name || "",
			t.entity_name || "",
			t.url
		].join(" ").toLocaleLowerCase().includes(e)) : w;
	}, [w, N]), I = $e(xe, {
		name: {
			values: Q,
			option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, Y.jsx)(f, { person: {
				...t,
				id: t.entity_id,
				name: e
			} }) })
		},
		kind: {
			values: (e) => F(e, "kind_label"),
			option: (e, t) => ({ leading: t && /* @__PURE__ */ (0, Y.jsx)(ue, { site: _t(t) }) })
		},
		origin: {
			values: (e) => $(e.url),
			option: (e, t) => ({ leading: /* @__PURE__ */ (0, Y.jsx)(ue, { site: t ? _t(t) : e }) })
		},
		status: { values: (e) => e.enabled ? e.last_error ? q("follow:feedSources.fetchFailed") : e.last_fetched_at ? q("follow:shared.ok") : q("follow:feedSources.notChecked") : q("follow:shared.paused") },
		interval: { values: (e) => ke(e.interval_minutes) },
		fetched: {
			range: "timestamp",
			value: (e) => e.last_fetched_at ? tt(e.last_fetched_at).getTime() / 1e3 : null
		},
		fresh: {
			range: "count",
			value: (e) => e.last_new_count
		}
	}, () => O(1)), L = Le(I.items.length, k, ae);
	(0, J.useEffect)(() => {
		O((e) => Math.min(e, L.pages));
	}, [L.pages]), (0, J.useEffect)(() => {
		E((e) => {
			let t = new Set(w.map((e) => e.id)), n = new Set([...e].filter((e) => t.has(e)));
			return n.size === e.size ? e : n;
		});
	}, [w, E]);
	let R = qe({
		mutationFn: async (e) => {
			let t = await Ie(e.ids, 4, async (t) => {
				e.action === "remove" ? await Re(t) : await Ve(t, e.action === "enabled");
			});
			return {
				...e,
				results: t
			};
		},
		onSuccess: (e) => {
			let t = e.results.filter((e) => !e.ok);
			if (E(/* @__PURE__ */ new Set()), Z(), t.length) {
				let e = t[0];
				_.setError(q("follow:feedSources.writeFailed", {
					count: t.length,
					error: e.ok ? "" : De(e.error)
				}));
			}
		},
		onError: (e) => _.setError(De(e))
	}), Ce = {
		receipt: s,
		failure: (e) => _.setError(De(e))
	}, z = (e) => ({
		key: e ? "enable" : "pause",
		label: q(e ? "follow:shared.enable" : "follow:shared.pause"),
		reversal: "undo",
		confirm: (t) => ({
			title: q(e ? "follow:feedSources.enableMany" : "follow:feedSources.pauseMany"),
			body: q(e ? "follow:feedSources.enableManyBody" : "follow:feedSources.pauseManyBody", { count: t.length })
		}),
		run: async (t) => {
			let n = t.filter((t) => t.enabled !== e), { results: r } = await R.mutateAsync({
				ids: n.map((e) => e.id),
				action: e ? "enabled" : "paused"
			}), i = n.filter((e, t) => r[t]?.ok);
			return async () => {
				await Ie(i.map((e) => e.id), 4, (t) => Ve(t, !e)), await Z();
			};
		},
		receipt: (t) => q(e ? "follow:feedSources.enabledMany" : "follow:feedSources.pausedMany", { count: t.length })
	}), Te = {
		key: "remove",
		label: q("follow:shared.remove"),
		reversal: "irreversible",
		danger: !0,
		holdToConfirm: !0,
		confirm: (e) => ({
			title: q("follow:feedSources.removeMany", { count: e.length }),
			danger: !0,
			body: q("follow:feedSources.removeManyBody"),
			confirmLabel: q("follow:feedSources.removeSelected")
		}),
		run: async (e) => {
			await R.mutateAsync({
				ids: e.map((e) => e.id),
				action: "remove"
			});
		},
		receipt: (e) => q("follow:feedSources.removedMany", { count: e.length })
	}, Me = (0, J.useMemo)(() => xt(w), [w]), Ne = (0, J.useRef)(null), V = (0, J.useRef)({
		readOnly: a,
		shared: Me,
		busy: null,
		toggle: () => {},
		fetch: () => {},
		remove: () => {}
	});
	V.current = {
		readOnly: a,
		shared: Me,
		busy: _.busy,
		toggle: (e, t) => void _.run(`enabled-${e.id}`, (n) => Ve(e.id, t, n), () => void Z()),
		fetch: (e) => void _.run(`check-${e.id}`, (t) => be(t, [e.id]), () => void Z()),
		remove: (e) => void St([e], async () => {
			await Re(e.id), s(q("follow:feedSources.removedOne", { name: Q(e) })), Z();
		})
	};
	let Fe = (0, J.useMemo)(() => {
		let e = Se(), t = (e) => () => S[e] || e;
		return e.columns([
			e.display({
				id: "select",
				header: (e) => /* @__PURE__ */ (0, Y.jsx)(ge, {
					table: e.table,
					label: q("follow:feedSources.selectPage"),
					page: !0
				}),
				cell: (e) => /* @__PURE__ */ (0, Y.jsx)(l, {
					"data-table-selection": "",
					slot: null,
					isSelected: e.row.getIsSelected(),
					onChange: (t) => e.row.toggleSelected(t),
					"aria-label": q("follow:shared.selectNamed", { name: Q(e.row.original) })
				})
			}),
			e.accessor(Q, {
				id: "name",
				header: t("name"),
				cell: (e) => {
					let t = bt(e.row.original, V.current.shared);
					return /* @__PURE__ */ (0, Y.jsxs)("span", {
						className: "flex items-center gap-2 whitespace-nowrap text-body-medium text-text-primary",
						children: [
							/* @__PURE__ */ (0, Y.jsx)(yt, { source: e.row.original }),
							e.getValue(),
							t ? /* @__PURE__ */ (0, Y.jsx)(rt, { name: t }) : null
						]
					});
				}
			}),
			e.accessor((e) => F(e, "kind_label"), {
				id: "kind",
				header: t("kind"),
				cell: (e) => /* @__PURE__ */ (0, Y.jsx)("span", {
					className: "whitespace-nowrap",
					children: e.getValue()
				})
			}),
			e.accessor((e) => e.url, {
				id: "origin",
				header: t("origin"),
				cell: (e) => /* @__PURE__ */ (0, Y.jsxs)("a", {
					href: e.getValue(),
					target: "_blank",
					rel: "noopener noreferrer",
					title: q("follow:followDetail.viewOnSite"),
					className: "max-w-full text-text-primary underline-offset-2 hover:underline",
					children: [/* @__PURE__ */ (0, Y.jsx)(de, {
						site: _t(e.row.original),
						label: $(e.getValue())
					}), /* @__PURE__ */ (0, Y.jsx)(A, {
						"aria-hidden": !0,
						className: "size-(--icon-inline) shrink-0"
					})]
				})
			}),
			e.accessor((e) => e.last_error ? q("follow:feedSources.fetchFailed") : e.enabled ? q("follow:shared.enabled") : q("follow:shared.paused"), {
				id: "status",
				header: t("status"),
				cell: (e) => /* @__PURE__ */ (0, Y.jsx)(vt, { source: e.row.original })
			}),
			e.accessor((e) => e.interval_minutes, {
				id: "interval",
				header: t("interval"),
				cell: (e) => /* @__PURE__ */ (0, Y.jsx)("span", {
					className: "whitespace-nowrap",
					children: ke(e.getValue())
				})
			}),
			e.accessor((e) => e.last_fetched_at && Date.parse(e.last_fetched_at) || 0, {
				id: "fetched",
				header: t("fetched"),
				cell: (e) => /* @__PURE__ */ (0, Y.jsx)("span", {
					className: "whitespace-nowrap tabular-nums",
					children: e.row.original.last_fetched_at ? Pe(e.row.original.last_fetched_at) : q("follow:feedSources.neverFetched")
				})
			}),
			e.accessor((e) => e.last_new_count, {
				id: "fresh",
				header: t("fresh"),
				cell: (e) => /* @__PURE__ */ (0, Y.jsx)("span", {
					className: "whitespace-nowrap tabular-nums",
					children: q("follow:feedSources.itemCount", { count: e.getValue() })
				})
			}),
			e.display({
				id: "actions",
				header: t("actions"),
				cell: (e) => /* @__PURE__ */ (0, Y.jsxs)("span", {
					className: "flex items-center gap-1",
					children: [
						/* @__PURE__ */ (0, Y.jsx)(fe, {
							"aria-label": q("follow:shared.enableNamed", { name: Q(e.row.original) }),
							isSelected: e.row.original.enabled,
							isDisabled: V.current.readOnly,
							onChange: (t) => V.current.toggle(e.row.original, t)
						}),
						/* @__PURE__ */ (0, Y.jsx)(o, {
							variant: "secondary",
							size: "small",
							iconOnly: !0,
							leadingIcon: we,
							"aria-label": q("follow:feedSources.fetchNamed", { name: Q(e.row.original) }),
							disabled: V.current.readOnly,
							...P(V.current.busy === `check-${e.row.original.id}`),
							onClick: () => V.current.fetch(e.row.original)
						}),
						/* @__PURE__ */ (0, Y.jsx)(o, {
							variant: "secondary",
							size: "small",
							iconOnly: !0,
							leadingIcon: g,
							"aria-label": q("follow:shared.removeNamed", { name: Q(e.row.original) }),
							disabled: V.current.readOnly,
							onClick: () => V.current.remove(e.row.original)
						})
					]
				})
			})
		]);
	}, []), H = (0, J.useMemo)(() => Object.fromEntries([...T].map((e) => [String(e), !0])), [T]), U = Qe({
		features: gt,
		data: I.items,
		columns: Fe,
		getRowId: (e) => String(e.id),
		state: {
			rowSelection: H,
			sorting: j,
			pagination: {
				pageIndex: L.page - 1,
				pageSize: k
			},
			columnOrder: y.columnOrder,
			columnVisibility: y.visibility
		},
		onColumnVisibilityChange: y.change,
		onSortingChange: (e) => {
			M(e), O(1);
		},
		enableRowSelection: !0,
		onRowSelectionChange: (e) => {
			let t = typeof e == "function" ? e(H) : e, n = new Set(Object.entries(t).filter(([, e]) => e).map(([e]) => Number(e)));
			E(n);
		}
	}), ze = () => void _.run("check", (e) => be(e), () => void Z()), Be = (e) => {
		E((t) => {
			let n = new Set(t);
			return n.has(e) ? n.delete(e) : n.add(e), n;
		});
	}, W = w.filter((e) => T.has(e.id)), G = w.filter((e) => e.last_error), K = Ze((e) => w.find((t) => String(t.id) === e), (e) => {
		let t = [{
			id: "select",
			label: q(T.has(e.id) ? "follow:shared.clearSelection" : "follow:shared.selectNamed", { name: Q(e) }),
			icon: ce,
			run: () => Be(e.id)
		}];
		return e.url && t.unshift({
			id: "open",
			label: q("follow:sourceView.openSource"),
			icon: A,
			run: () => {
				window.open(e.url, "_blank", "noopener,noreferrer");
			}
		}), a || t.push({
			id: "fetch",
			label: q("follow:feedSources.fetchNamed", { name: Q(e) }),
			icon: we,
			disabled: !!_.busy,
			run: () => V.current.fetch(e)
		}, {
			id: "enabled",
			label: q(e.enabled ? "follow:shared.pause" : "follow:shared.enable"),
			icon: e.enabled ? oe : re,
			disabled: !!_.busy,
			run: () => V.current.toggle(e, !e.enabled)
		}, {
			id: "remove",
			label: q("follow:shared.removeNamed", { name: Q(e) }),
			icon: g,
			danger: !0,
			run: () => V.current.remove(e)
		}), t;
	});
	return C ? /* @__PURE__ */ (0, Y.jsx)("div", {
		className: "flex flex-col gap-3",
		children: /* @__PURE__ */ (0, Y.jsxs)("section", {
			"data-table-surface": "",
			"aria-label": q("follow:feedSources.listLabel"),
			className: ye({
				padding: "none",
				className: ee
			}),
			onKeyDown: K.onKeyDown,
			children: [
				K.menu,
				/* @__PURE__ */ (0, Y.jsxs)("div", {
					"data-responsive-toolbar": "",
					children: [
						/* @__PURE__ */ (0, Y.jsxs)("div", {
							"data-toolbar-heading": "",
							children: [/* @__PURE__ */ (0, Y.jsx)("h3", {
								className: "text-title-2-medium text-text-primary",
								children: q("follow:feedSources.title")
							}), /* @__PURE__ */ (0, Y.jsx)("span", {
								className: "text-body-2-regular text-text-secondary",
								children: q("follow:feedSources.summary", {
									count: w.length,
									unread: Number(C.unread) || 0
								})
							})]
						}),
						/* @__PURE__ */ (0, Y.jsx)("div", {
							"data-toolbar-search": "",
							children: /* @__PURE__ */ (0, Y.jsx)(ie, {
								fullWidth: !0,
								label: q("follow:feedSources.search"),
								value: N,
								onQuery: (e) => {
									ve(e), O(1);
								}
							})
						}),
						/* @__PURE__ */ (0, Y.jsxs)("div", {
							"data-toolbar-actions": "",
							children: [
								/* @__PURE__ */ (0, Y.jsx)(o, {
									onClick: ze,
									disabled: a,
									...P(_.busy === "check"),
									children: q("follow:feedSources.fetchNow")
								}),
								/* @__PURE__ */ (0, Y.jsx)(me, {
									preferences: y,
									label: q("follow:feedSources.title")
								}),
								/* @__PURE__ */ (0, Y.jsx)(h, {
									label: q("follow:feedSources.title"),
									sorting: j,
									onChange: (e) => {
										M(e), O(1);
									},
									options: [
										"name",
										"kind",
										"origin",
										"status",
										"interval",
										"fetched",
										"fresh"
									].map((e) => ({
										id: e,
										label: S[e]
									}))
								})
							]
						})
					]
				}),
				G.length || _.error ? /* @__PURE__ */ (0, Y.jsxs)("div", {
					"data-table-notes": "",
					className: "flex flex-col gap-3",
					children: [G.length ? /* @__PURE__ */ (0, Y.jsx)(D, {
						tone: "error",
						title: q("follow:feedSources.failedTitle", { count: G.length }),
						detail: /* @__PURE__ */ (0, Y.jsx)("ul", {
							className: "flex flex-col gap-0.5 text-body-2-regular",
							children: G.map((e) => /* @__PURE__ */ (0, Y.jsx)("li", {
								className: "min-w-0 truncate",
								title: F(e, "last_error"),
								children: q("follow:shared.labeled", {
									label: Q(e),
									value: Ee(F(e, "last_error")) || q("follow:shared.noReason")
								})
							}, e.id))
						}),
						children: q("follow:feedSources.failedBody")
					}) : null, _.error ? /* @__PURE__ */ (0, Y.jsx)(v, { children: _.error }) : null]
				}) : null,
				/* @__PURE__ */ (0, Y.jsx)(le, {
					visible: W.length > 0,
					label: q("follow:feedSources.bulkActions"),
					count: q("follow:feedSources.selectedCount", { count: W.length }),
					actions: [
						z(!0),
						z(!1),
						Te
					].map((e) => ({
						action: e,
						items: W,
						host: Ce,
						disabled: a || R.isPending
					})),
					children: /* @__PURE__ */ (0, Y.jsx)(o, {
						variant: "ghost",
						size: "small",
						onClick: Oe,
						children: q("follow:shared.clearSelection")
					})
				}),
				w.length ? /* @__PURE__ */ (0, Y.jsx)(m, {
					ref: Ne,
					follow: !0,
					preferences: y,
					onRowClick: (e) => Be(Number(e)),
					rectangleSelecting: T.size > 0,
					onRectangle: R.isPending ? void 0 : (e, t) => U.setRowSelection({
						...t ? H : {},
						...Object.fromEntries(e.map((e) => [e, !0]))
					}),
					children: /* @__PURE__ */ (0, Y.jsxs)(pe, {
						"aria-label": q("follow:feedSources.title"),
						sortDescriptor: j[0] ? {
							column: j[0].id,
							direction: j[0].desc ? "descending" : "ascending"
						} : void 0,
						onSortChange: (e) => U.getColumn(String(e.column))?.toggleSorting(e.direction === "descending"),
						children: [/* @__PURE__ */ (0, Y.jsxs)(i, { children: [U.getHeaderGroups()[0].headers.map((e) => {
							let n = B(e.column.columnDef.header, e.getContext());
							return /* @__PURE__ */ (0, Y.jsx)(t, {
								id: e.id,
								isRowHeader: e.column.id === "name",
								allowsSorting: e.column.getCanSort(),
								...y.columnProps(e.id),
								children: ({ sortDirection: t }) => /* @__PURE__ */ (0, Y.jsxs)(Y.Fragment, { children: [/* @__PURE__ */ (0, Y.jsxs)("span", {
									className: "flex items-center gap-0.5",
									children: [I.header(e.id, S[e.id] || e.id) ?? n, e.column.getCanSort() ? /* @__PURE__ */ (0, Y.jsx)("span", {
										"data-sort-indicator": !0,
										"data-direction": t || void 0,
										children: /* @__PURE__ */ (0, Y.jsx)(u, {})
									}) : null]
								}), /* @__PURE__ */ (0, Y.jsx)(he, {
									preferences: y,
									id: e.id
								})] })
							}, e.id);
						}), /* @__PURE__ */ (0, Y.jsx)(t, {
							id: "remaining-space",
							"aria-label": q("follow:shared.rowSpacer"),
							"data-table-space": "",
							width: y.spaceWidth,
							minWidth: 0
						})] }), /* @__PURE__ */ (0, Y.jsx)(e, {
							renderEmptyState: () => q("shell:dataTable.empty"),
							children: U.getRowModel().rows.map((e) => /* @__PURE__ */ (0, Y.jsxs)(n, {
								id: e.id,
								"data-follow-selected": e.getIsSelected() || void 0,
								"data-work-context-row": e.id,
								onContextMenu: (t) => K.onContextMenu?.(t, e.original, e.id),
								children: [e.getVisibleCells().map((e) => /* @__PURE__ */ (0, Y.jsx)(r, { children: B(e.column.columnDef.cell, e.getContext()) }, e.id)), /* @__PURE__ */ (0, Y.jsx)(r, { "data-table-space": "" })]
							}, e.id))
						})]
					})
				}) : null,
				w.length ? /* @__PURE__ */ (0, Y.jsx)(p, {
					label: q("follow:feedSources.footerLabel"),
					total: L.total,
					unit: q("follow:feedSources.unit"),
					pagination: {
						pageIndex: L.page - 1,
						pageSize: k
					},
					scrollTarget: Ne,
					onChange: (e) => {
						_e(e.pageSize), O(e.pageIndex + 1);
					}
				}) : null,
				/* @__PURE__ */ (0, Y.jsx)("footer", {
					className: te,
					children: /* @__PURE__ */ (0, Y.jsx)("span", {
						role: "status",
						className: "mr-auto text-body-2-regular text-text-secondary",
						children: q("follow:feedSources.footerSummary", {
							unread: Number(C.unread) || 0,
							enabled: w.filter((e) => e.enabled).length,
							total: w.length
						})
					})
				})
			]
		})
	}) : d.error ? /* @__PURE__ */ (0, Y.jsx)(se, {
		titleKey: "follow:feedSources.loadFailed",
		query: d
	}) : /* @__PURE__ */ (0, Y.jsx)("div", {
		role: "status",
		"aria-label": q("follow:feedSources.loading"),
		"data-skeleton": "",
		children: /* @__PURE__ */ (0, Y.jsx)("div", {
			"aria-hidden": "true",
			inert: !0,
			dangerouslySetInnerHTML: { __html: Ae() }
		})
	});
}
// src/react/follow-manage/measured-reading.tsx
var wt = {
	subscriptions: [
		q("follow:feedSources.footerLabel"),
		q("follow:followOverview.actressUnit"),
		Ne
	],
	releases: [
		q("follow:followOverview.unwatchedReleases"),
		q("follow:followOverview.itemUnit"),
		j
	]
}, Tt = (e) => `<span class="skeleton skeleton-text" style="width:${e}"></span>`;
function Et({ field: e, figure: t, failed: n = !1, accent: r, href: i, onOpen: a }) {
	let [o, s, c] = wt[e];
	if (t === void 0 && !n) return /* @__PURE__ */ (0, Y.jsx)("div", {
		"data-measured-reading": e,
		role: "status",
		"aria-busy": "true",
		"aria-label": q("follow:followOverview.loading", { term: o }),
		children: /* @__PURE__ */ (0, Y.jsx)("div", {
			"aria-hidden": "true",
			inert: !0,
			dangerouslySetInnerHTML: { __html: Ue(o, Tt, !1, !1) }
		})
	});
	let l = t === void 0 ? q("follow:shared.notFound") : `${t.toLocaleString()} ${s}`, u = /* @__PURE__ */ (0, Y.jsx)(it, {
		label: o,
		icon: c,
		accent: r,
		figure: l
	});
	return i ? /* @__PURE__ */ (0, Y.jsx)("a", {
		href: i,
		"data-measured-reading": e,
		"data-stat-host": "",
		className: He(),
		children: u
	}) : a ? /* @__PURE__ */ (0, Y.jsx)(k, {
		onPress: a,
		attrs: { "data-measured-reading": e },
		children: u
	}) : /* @__PURE__ */ (0, Y.jsx)("div", {
		"data-measured-reading": e,
		children: u
	});
}
// src/react/follow-manage/follow-manage-page.tsx
var Dt = (e) => C.some(([t]) => t === e);
function Ot(e) {
	let { route: t, toast: n, readOnly: r, readOnlyMessage: i, writerUrl: a } = e, [l, u] = (0, J.useState)(Dt(e.tab) ? e.tab : "list"), [d, f] = (0, J.useState)(/* @__PURE__ */ new Set());
	Je(() => f(/* @__PURE__ */ new Set())), (0, J.useEffect)(() => {
		d.size && Te();
	}, [d]);
	let p = Ye({
		queryKey: b,
		queryFn: ({ signal: e }) => je(e)
	}), m = new Set((p.data?.sources || []).map((e) => e.entity_id ?? `source-${e.id}`)).size, h = !(!p.data || m), g = (e) => {
		f(/* @__PURE__ */ new Set()), u(e), t({
			tab: e,
			page: 1,
			sort: "",
			dir: ""
		});
	}, v = (e) => {
		l !== "list" && g("list"), requestAnimationFrame(() => {
			let t = document.getElementById(e);
			if (!t) return;
			let n = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			t.scrollIntoView({
				behavior: n ? "auto" : "smooth",
				block: "start"
			}), t.focus({ preventScroll: !0 });
		});
	};
	return /* @__PURE__ */ (0, Y.jsxs)(nt, { children: [
		r ? /* @__PURE__ */ (0, Y.jsx)(D, {
			tone: "warning",
			title: q("follow:followManagePage.readOnly"),
			extra: a ? /* @__PURE__ */ (0, Y.jsx)("p", {
				className: "text-body-2-regular",
				children: /* @__PURE__ */ (0, Y.jsx)(y, {
					href: a,
					children: q("follow:followManagePage.goToPrimary")
				})
			}) : void 0,
			children: i
		}) : null,
		/* @__PURE__ */ (0, Y.jsxs)("div", {
			className: "inline-grid w-full grid-cols-2 gap-3 sm:gap-4",
			"aria-label": q("follow:followManagePage.overview"),
			children: [/* @__PURE__ */ (0, Y.jsx)(Et, {
				field: "subscriptions",
				accent: 4,
				figure: p.data ? m : void 0,
				failed: p.isError,
				onOpen: () => v("follow-feed-list")
			}), /* @__PURE__ */ (0, Y.jsx)(Et, {
				field: "releases",
				accent: 0,
				figure: p.data ? p.data.unread || 0 : void 0,
				failed: p.isError,
				href: "/jav?tab=releases"
			})]
		}),
		/* @__PURE__ */ (0, Y.jsxs)("div", {
			className: "flex flex-col gap-6",
			children: [
				/* @__PURE__ */ (0, Y.jsx)("div", {
					"data-section-nav": !0,
					children: /* @__PURE__ */ (0, Y.jsx)(O, {
						group: "follow",
						label: q("follow:followManagePage.sectionTabs"),
						value: l,
						panelPrefix: "follow",
						sectionItems: !0,
						tabs: C.map(([e, t]) => ({
							value: e,
							label: t
						})),
						className: "",
						itemClassName: "cursor-pointer whitespace-nowrap",
						onChange: g
					})
				}),
				l === "list" ? /* @__PURE__ */ (0, Y.jsxs)("div", {
					role: "tabpanel",
					id: "follow-panel-list",
					"aria-labelledby": "follow-tab-list",
					className: "flex flex-col gap-4",
					children: [h ? /* @__PURE__ */ (0, Y.jsx)(_, {
						icon: c,
						title: q("follow:feedSources.empty"),
						actions: r ? void 0 : /* @__PURE__ */ (0, Y.jsx)(o, {
							variant: "primary",
							size: "small",
							onClick: () => g("add"),
							children: q("follow:followFeed.addFollow")
						}),
						children: q("follow:feedSources.emptyHint")
					}) : null, !h && (m > 0 || p.isError) ? /* @__PURE__ */ (0, Y.jsx)("div", {
						id: "follow-feed-list",
						tabIndex: -1,
						className: "scroll-mt-20 outline-none",
						children: /* @__PURE__ */ (0, Y.jsx)(Ct, {
							readOnly: r,
							toast: n,
							selection: {
								ids: d,
								onChange: f
							}
						})
					}) : null]
				}) : null,
				l === "add" ? /* @__PURE__ */ (0, Y.jsx)("div", {
					role: "tabpanel",
					id: "follow-panel-add",
					"aria-labelledby": "follow-tab-add",
					className: "flex flex-col gap-8",
					children: /* @__PURE__ */ (0, Y.jsx)(ht, {
						readOnly: r,
						toast: n,
						initialName: new URLSearchParams(location.search).get("performer") || "",
						onAdded: () => {
							p.refetch(), g("list");
						}
					})
				}) : null
			]
		}),
		/* @__PURE__ */ (0, Y.jsx)("div", { children: /* @__PURE__ */ (0, Y.jsx)(s, {
			variant: "secondary",
			href: "/settings/subscriptions",
			children: q("follow:followManagePage.feedSettings")
		}) })
	] });
}
export { Ot as FollowManagePage };

//# debugId=e8c9cb46-5b8b-4abd-b63c-9a177059343e