(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "0bb76958-e1a4-4dbe-b199-68e07677e9d6", e._sentryDebugIdIdentifier = "sentry-dbid-0bb76958-e1a4-4dbe-b199-68e07677e9d6");
	} catch {}
})();
import { $76d00c5a4edb230a$export$76ccd210b9029917 as e, $76d00c5a4edb230a$export$816b5d811295e6bc as t, $76d00c5a4edb230a$export$b59bdbef9ce70de2 as n, $76d00c5a4edb230a$export$f6f0c3fe4ec306ea as r, $76d00c5a4edb230a$export$f850895b287ef28e as i, $ea3928288112382f$export$439d29a4e110a164 as a, $fe21c36db05242bb$export$d7b12c4107be0d61 as o, ActivityMotion as s, ArtSlot as c, BatchButton as l, Button as u, ButtonLink as d, Bx as f, COVER_STATE_TITLE as p, CastPopover as m, CatalogColumnFilterChips as h, CatalogDisplayControls as g, CatalogPerformerTile as _, CatalogStudioTile as v, Checkbox as y, ChevronSortDown as b, Chip as x, ColumnFilterAvatar as S, ColumnFilterPopover as C, ColumnFilterStudioAvatar as w, Combo as ee, CountBadge as T, CoverQueue as te, DISCOVERY_METADATA_KEY as E, DISCOVERY_SORTS as D, DISCOVERY_TABLE_ID as ne, DISCOVERY_TABLE_KEYS as O, DOWNLOADS_KEY as k, DOWNLOADS_URL as A, DataTableFooter as j, DataTableFrame as M, DeleteIcon as N, DownloadDialog as P, E3 as re, EmptyFocusButton as F, EmptyState as ie, FilterActionButton as ae, FilterChoiceList as oe, FilterDropdown as se, FilterGlassRows as ce, FilterIconButton as le, FilterTagStrip as ue, FilterToolbarControls as de, ImageWithFallback as fe, Input as pe, JAV_CATALOG_TIERS as me, JAV_LAYOUTS as he, JAV_PAGE_BODY as ge, JAV_RECOMMENDATION_GRID as _e, JAV_SELECTION_EVENT as ve, JAV_TAG_STRIP_SKELETON as ye, JZ as be, JavSectionSearch as xe, JavTableToolbar as I, LibraryShortcuts as Se, LinkButton as Ce, ListCredits as we, MediaAvatarStack as L, MenuDialog as R, Note as Te, ONLINE_SORTS as z, ONLINE_STATUS as Ee, ONLINE_TABLE_ID as B, ONLINE_TABLE_KEYS as V, OpenDetailsIcon as H, PHASES as U, Pagination as W, PerformerCredit as De, QueryErrorNote as Oe, RELEASE_COLUMN_VISIBILITY_KEY as ke, RELEASE_COLUMN_WIDTHS_KEY as Ae, RELEASE_PAGE_SIZES as G, RELEASE_SORTS as je, RELEASE_SORT_COLUMNS as Me, SEGMENT as Ne, SEGMENTED_TRACK as Pe, ScrapeSourceLabel as Fe, SearchField as Ie, SegmentedRadioGroup as Le, Segments as Re, Select as ze, SelectItem as Be, SelectItemsIcon as Ve, SelectionDock as He, Shuffle as Ue, SiteLabel as We, SortKeys as Ge, SourceAvatar as Ke, Table as qe, TableColumnControls as Je, TableColumnFilter as Ye, TableColumnRange as Xe, TableColumnResizer as K, TableRangeFields as Ze, TaskProgress as Qe, WANTS_KEY as $e, WantMagnets as et, Wt as q, __toESM as tt, activityKind as nt, addWant as rt, apiGet as it, appSettingsStore as at, avatarInner as J, busyProps as ot, cachedMagnetStates as st, cardClass as ct, cardRatio as lt, castPersonName as Y, catalogListSkeletonCellHtml as ut, columnOrderingFeature as dt, columnRangeKinds as ft, columnRangeSummary as pt, columnValueSelected as mt, columnVisibilityFeature as ht, composingKey as gt, configuredClients as _t, controlDiscoveryMetadata as vt, controlReleaseMetadata as yt, coverArrived as bt, coverFetching as xt, coverFetchingHtml as St, coverReason as Ct, coverStateAction as wt, coverUrl as Tt, createColumnHelper as Et, discoveryArtwork as Dt, discoveryCast as Ot, discoveryColumns as kt, discoveryKey as At, discoveryOrder as jt, discoveryScore as Mt, dmmPerformerName as Nt, entityDisplayName as Pt, entityPath as Ft, entityWriting as It, errorMessage as Lt, fetchCoverNow as Rt, fetchDiscoveries as zt, fetchDiscoveryMetadata as Bt, fetchReleaseColumn as Vt, fetchReleases as Ht, fetchWants as Ut, flexRender as Wt, fmtDur as Gt, gridLayout as Kt, hasSelectionModifier as qt, invalidateWants as Jt, javContentSkeleton as Yt, javFacetTiersHtml as Xt, javLayout as Zt, javSubscriptionPath as Qt, javTab as $t, javTagPlaceholdersHtml as en, jobText as tn, joinList as nn, keepPreviousData as rn, lastSearchNote as an, leadingGraphemes as on, librarySuggest as sn, logoUrl as cn, metadataInterval as ln, onlineCatalogCardsHtml as un, onlineColumns as dn, onlineSorting as fn, onlineStatus as pn, openWithCardCover as mn, outsideTableDateBound as hn, pageWindow as gn, performerProfileHref as _n, pv as vn, qE as yn, queryClient as bn, radioGroupKeys as xn, radioKey as Sn, readColumnFilters as Cn, recommendationScore as wn, relayoutCovers as Tn, releaseColumnSelection as En, releaseColumnValues as Dn, releaseColumns as On, releaseDateQuery as kn, releaseFilters as An, releaseKey as jn, rememberPageSize as Mn, rememberedPageSize as Nn, remoteCoverUrl as Pn, removeWants as Fn, require_jsx_runtime as In, require_react as Ln, resetWants as Rn, resourceSourceKey as zn, restoreWants as Bn, rowSelectionFeature as Vn, rowSortingFeature as Hn, searchNote as Un, selectRange as Wn, selectionSummary as Gn, serverLabelList as Kn, setReleaseColumn as qn, spriteGlyph as Jn, storeJavLayout as Yn, suppressShiftTextSelection as Xn, t as X, tableFeatures as Zn, takeJavSelection as Qn, textLang as $n, tierPlaceholdersHtml as er, toggleColumnValue as tr, useAction as nr, useCatalogView as rr, useDatalistSuggest as ir, useDense as ar, useEntityNames as or, useFilterScope as sr, useHorizontalScroller as cr, useJavAddress as lr, useQuery as ur, useQueryClient as dr, useRectangleSelection as fr, useRememberedPagination as pr, useTable as mr, useTablePreferences as hr, useViewGlide as gr, useWorkContextMenu as _r, wantName as vr, wantsInterval as yr, wireHorizontalScroller as br, withinColumnRange as xr, writeColumnFilters as Sr, writeJavQuery as Z, xs as Cr } from "./peach-app.js";
import { JavBatchResources as wr } from "./peach-app.jav-batch-resources-CwO6axQd.js";
import { ErrorLine as Tr } from "./peach-app.source-view-CRWokICb.js";
// src/react/jav/jav-selection.tsx
var Q = /* @__PURE__ */ tt(Ln(), 1), $ = In();
function Er(e) {
	return {
		id: e.id,
		code: e.code,
		title: e.title,
		performers: e.performers,
		performerRefs: e.performer_refs,
		studio: e.studio,
		release_date: e.release_date,
		cover: e.has_cover ? Tt(e, 2) : e.online_cover_url || (e.cover_url ? Pn(e) : void 0)
	};
}
var Dr = (0, Q.createContext)(null), Or = () => (0, Q.useContext)(Dr);
function kr(e) {
	let t = Or();
	return fr(e ? t?.selectRectangle : void 0, { selecting: !!t?.mode });
}
function Ar(e) {
	let t = Or()?.visible;
	(0, Q.useEffect)(() => {
		t?.(e);
	}, [e, t]);
}
function jr({ children: e, readOnly: t, receipt: n, dock: r = !0 }) {
	let i = ar(), [a, o] = (0, Q.useState)(!1), [s, c] = (0, Q.useState)(/* @__PURE__ */ new Map()), [d, f] = (0, Q.useState)([]), [p, m] = (0, Q.useState)(null), h = (0, Q.useRef)(null), g = (0, Q.useRef)(new URLSearchParams(location.search).get("tab") || ""), _ = new Set(s.keys()), v = Gn(_, d.map((e) => e.code)), y = (0, Q.useCallback)((e) => {
		f((t) => t.length === e.length && t.every((t, n) => t === e[n]) ? t : e), c((t) => {
			let n = e.filter((e) => t.has(e.code) && t.get(e.code) !== e);
			return n.length ? new Map([...t, ...n.map((e) => [e.code, e])]) : t;
		});
	}, []), b = (0, Q.useCallback)(() => {
		o(!1), c(/* @__PURE__ */ new Map()), h.current = null;
	}, []), x = () => c((e) => {
		let t = new Map(e);
		return d.forEach((e) => v.all ? t.delete(e.code) : t.set(e.code, e)), t;
	}), S = (e, t) => {
		if (!a && !e.length) return;
		a || o(!0);
		let n = new Set(e);
		h.current = e.at(-1) ?? null, c((e) => new Map([...t ? e : [], ...d.filter((e) => n.has(e.code)).map((e) => [e.code, e])]));
	};
	(0, Q.useEffect)(() => {
		let e = (e) => {
			let t = e instanceof CustomEvent ? e.detail : void 0;
			t && t.tab !== g.current || (e.preventDefault(), a && !t?.enter ? b() : o(!0));
		};
		return window.addEventListener(ve, e), () => window.removeEventListener(ve, e);
	}, [a, b]), (0, Q.useEffect)(() => {
		Qn(location.search) && o(!0);
	}, []), (0, Q.useEffect)(() => (a || (c(/* @__PURE__ */ new Map()), h.current = null), document.getElementById("selectMode")?.setAttribute("aria-pressed", String(a)), () => document.getElementById("selectMode")?.setAttribute("aria-pressed", "false")), [a]), (0, Q.useEffect)(() => {
		if (!a) return;
		let e = (e) => {
			e.target.closest("input:not([type=\"checkbox\"],[type=\"radio\"]),textarea,[contenteditable]:not([contenteditable=\"false\"]),dialog,[role=\"dialog\"]") || (e.key === "Escape" && (e.preventDefault(), b()), (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a" && (e.preventDefault(), c((e) => new Map([...e, ...d.map((e) => [e.code, e])]))));
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, [
		a,
		b,
		d
	]);
	let C = (e, t = !1) => {
		o(!0);
		let n = h.current;
		h.current = e.code, c((r) => {
			let i = new Set(r.keys());
			Wn(i, d.map((e) => e.code), n, e.code, t);
			let a = new Map([
				...r,
				...d.map((e) => [e.code, e]),
				[e.code, e]
			]);
			return new Map([...i].map((e) => [e, a.get(e)]));
		});
	}, w = [...s.values()].filter((e) => !e.wanted && !e.asset_id), ee = (() => {
		let e = /* @__PURE__ */ new Set(), t = [];
		return {
			key: "want",
			label: X("catalog:javSelection.addToWants"),
			reversal: "undo",
			confirm: (e) => ({
				title: X("catalog:javSelection.addToWants"),
				body: X("catalog:javSelection.wantConfirm", { count: e.length })
			}),
			run: async (n) => {
				try {
					for (let r of n) if (!e.has(r.code)) {
						try {
							let e = await rt({ code: r.code });
							e?.created && t.push(e.want.id);
						} catch (t) {
							throw Error(X("catalog:javSelection.wantPartialFailed", {
								count: e.size,
								code: r.code,
								error: Lt(t)
							}));
						}
						e.add(r.code), c((e) => {
							let t = new Map(e);
							return t.delete(r.code), t;
						});
					}
				} finally {
					Jt();
				}
				return async () => {
					t.length && await Fn(t), await Jt();
				};
			},
			receipt: () => X("catalog:javSelection.wantAdded", { count: e.size })
		};
	})(), T = { receipt: n };
	return /* @__PURE__ */ (0, $.jsxs)(Dr.Provider, {
		value: {
			dense: i,
			mode: a,
			selected: _,
			toggle: C,
			visible: y,
			selectPage: x,
			selectRectangle: S,
			close: b,
			all: v.all,
			mixed: v.mixed
		},
		children: [
			/* @__PURE__ */ (0, $.jsx)("div", {
				"data-jav-selection": "",
				"data-select-mode": a ? "" : void 0,
				className: "flex min-w-0 flex-col gap-4",
				children: e
			}),
			/* @__PURE__ */ (0, $.jsxs)(He, {
				visible: r && a,
				count: X("catalog:javSelection.selectedCount", { count: s.size }),
				label: X("catalog:javSelection.dockLabel"),
				actions: [{
					action: ee,
					items: w,
					host: T,
					disabled: t
				}],
				leading: /* @__PURE__ */ (0, $.jsx)(u, {
					size: "small",
					variant: "secondary",
					disabled: !d.length,
					onClick: x,
					children: /* @__PURE__ */ (0, $.jsx)("span", {
						"data-copy-key": `jav.selection.page.${v.all ? "clear" : "all"}`,
						children: v.all ? X("catalog:javSelection.deselectPage") : X("catalog:javSelection.selectPage")
					})
				}),
				children: [
					!t && /* @__PURE__ */ (0, $.jsx)(l, { codes: [...s.values()].map((e) => e.code).filter(Boolean) }),
					/* @__PURE__ */ (0, $.jsx)(u, {
						size: "small",
						variant: "secondary",
						disabled: !s.size,
						onClick: () => m([...s.values()].map(Er)),
						children: X("catalog:shared.searchTorrents")
					}),
					/* @__PURE__ */ (0, $.jsx)(u, {
						size: "small",
						variant: "ghost",
						onClick: b,
						children: X("catalog:javSelection.exit")
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(wr, {
				items: p,
				close: () => m(null),
				readOnly: t,
				receipt: n
			})
		]
	});
}
// src/react/wants/want-list.tsx
var Mr = {
	code: X("catalog:wants.originManual"),
	feed: X("catalog:entityHero.subscribeNewReleases"),
	follow: X("catalog:entityHero.following")
}, Nr = [
	["all", X("catalog:shared.all")],
	["available", X("catalog:wants.hasMagnet")],
	["missing", X("catalog:wants.noMagnet")]
], Pr = (e) => [
	e.release_date,
	e.studio,
	e.performers,
	Mr[e.origin]
].filter(Boolean).join(" · ");
function Fr({ want: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "relative inline-grid w-card-cover shrink-0 aspect-card-cover place-items-center overflow-hidden rounded-2lg bg-media-placeholder max-sm:w-24",
		children: [/* @__PURE__ */ (0, $.jsx)("span", {
			className: "text-caption-1-regular text-text-secondary",
			children: X("catalog:shared.noCover")
		}), e.cover ? /* @__PURE__ */ (0, $.jsx)(fe, {
			src: e.cover,
			alt: "",
			loading: "lazy",
			referrerPolicy: e.remote_cover ? "no-referrer" : void 0,
			className: "absolute inset-0 size-full object-cover"
		}) : null]
	});
}
function Ir({ want: e, readOnly: t, busy: n, onReset: r, onRemove: i, onDownload: a, downloads: o, provider: s, toast: c, picked: l }) {
	let f = _r(), [p, m] = (0, Q.useState)([]), h = e.link || (!p.length && e.code ? `https://javdb.com/search?q=${encodeURIComponent(e.code)}&f=all` : ""), g = h && URL.canParse(h) ? new URL(h).hostname.replace(/^www\./, "") : "", _ = zn(e.follow_provider || g.split(".")[0] || ""), v = _ === "javdb" ? "JavDB" : _ === "javbus" ? "JavBus" : g, b = h && g && !p.some((e) => e.source === _) ? [{
		source: _,
		label: v,
		url: h
	}, ...p] : p, x = e.code && e.phase === "searching" ? an(e) : Un(e), S = b.map((e) => ({
		id: `source:${e.source}`,
		label: e.label,
		icon: q,
		run: () => {
			window.open(e.url, "_blank", "noopener,noreferrer");
		}
	}));
	(e.phase === "searching" || e.phase === "given_up") && S.push({
		id: "resource",
		label: X("catalog:shared.searchTorrents"),
		icon: vn,
		run: a
	}), e.phase === "given_up" && S.push({
		id: "reset",
		label: X("catalog:wants.searchAgain"),
		icon: be,
		disabled: t || !!n,
		run: r
	}), l && S.push({
		id: "select",
		label: X(l.on ? "catalog:mediaActions.deselect" : "catalog:mediaActions.select"),
		icon: Ve,
		run: () => l.toggle(!l.on)
	}), S.push({
		id: "remove",
		label: X("catalog:shared.remove"),
		icon: N,
		danger: !0,
		disabled: t || !!n,
		run: i
	});
	let C = {
		key: e.id,
		operations: S
	};
	return /* @__PURE__ */ (0, $.jsxs)("li", {
		"data-want-id": e.id,
		"data-rectangle-key": e.id,
		onContextMenu: (e) => f.onContextMenu(e, C),
		onKeyDown: (e) => f.onKeyDown(e, C),
		className: ct({ className: "flex flex-col gap-4 max-sm:p-4" }),
		children: [
			f.menu,
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 items-start gap-4 max-sm:gap-3",
				children: [
					l ? /* @__PURE__ */ (0, $.jsx)(y, {
						slot: null,
						className: "mt-1 shrink-0 self-start",
						"aria-label": X("catalog:wants.selectRow", { name: vr(e) }),
						isSelected: l.on,
						onChange: l.toggle
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(Fr, { want: e }),
					/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex min-w-0 flex-1 flex-col gap-1",
						children: [
							/* @__PURE__ */ (0, $.jsxs)("p", {
								className: "flex min-w-0 flex-wrap items-baseline gap-x-2",
								children: [/* @__PURE__ */ (0, $.jsx)("b", {
									className: "min-w-0 text-headline-medium wrap-anywhere text-text-primary",
									children: vr(e)
								}), e.code && e.title ? /* @__PURE__ */ (0, $.jsx)("span", {
									className: "min-w-0 truncate text-body-2-regular text-text-secondary",
									children: e.title
								}) : null]
							}),
							Pr(e) ? /* @__PURE__ */ (0, $.jsx)("p", {
								className: "text-body-2-regular text-text-secondary",
								children: Pr(e)
							}) : null,
							x ? /* @__PURE__ */ (0, $.jsx)("p", {
								"data-want-note": "",
								className: "text-caption-1-regular text-text-secondary",
								children: x
							}) : null,
							e.scrape_error ? /* @__PURE__ */ (0, $.jsx)(Tr, {
								text: e.scrape_error,
								prefix: X("catalog:wants.metadataNotFound")
							}) : null,
							/* @__PURE__ */ (0, $.jsxs)("div", {
								"data-want-actions": "",
								className: "mt-1 flex flex-wrap items-center gap-2",
								children: [
									b.map((e) => /* @__PURE__ */ (0, $.jsx)(d, {
										"data-button-link": "",
										variant: "secondary",
										size: "small",
										trailingIcon: q,
										href: e.url,
										target: "_blank",
										rel: "noopener noreferrer",
										children: /* @__PURE__ */ (0, $.jsx)(Fe, {
											source: e.source,
											label: e.label
										})
									}, e.source)),
									e.phase === "given_up" ? /* @__PURE__ */ (0, $.jsx)(u, {
										variant: "secondary",
										size: "small",
										disabled: t,
										...ot(n === `reset:${e.id}`),
										onClick: r,
										children: X("catalog:wants.searchAgain")
									}) : null,
									e.phase === "searching" || e.phase === "given_up" ? /* @__PURE__ */ (0, $.jsx)(u, {
										variant: "primary",
										size: "small",
										leadingIcon: vn,
										onClick: a,
										children: X("catalog:shared.searchTorrents")
									}) : null,
									/* @__PURE__ */ (0, $.jsx)(u, {
										variant: "secondary",
										size: "small",
										leadingIcon: N,
										disabled: t,
										...ot(n === `remove:${e.id}`),
										onClick: i,
										children: X("catalog:shared.remove")
									})
								]
							})
						]
					})
				]
			}),
			e.code && (e.phase === "searching" || e.phase === "given_up") ? /* @__PURE__ */ (0, $.jsx)(et, {
				want: e,
				readOnly: t,
				downloads: o,
				provider: s,
				toast: c,
				onSources: m
			}) : null
		]
	});
}
function Lr({ phase: e, label: t, rows: n, row: r, onRectangle: i, selecting: a }) {
	let [s, c] = (0, Q.useState)(1), [l, d] = (0, Q.useState)(20), [f, p] = (0, Q.useState)("all"), m = st(n), h = (e) => e.has_magnets ?? m.get(e.code || "") ?? !1, g = n.filter(h), _ = e !== "searching" || f === "all" ? n : n.filter((e) => h(e) === (f === "available")), v = fr(_.length ? i : void 0, {
		selecting: a,
		start: "[data-want-items]"
	}), y = gn(_.length, l, s);
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		"aria-label": t,
		"data-want-phase": e,
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, $.jsxs)("h3", {
					className: "flex items-baseline gap-2 text-title-2-medium text-text-primary",
					children: [t, /* @__PURE__ */ (0, $.jsx)("span", {
						className: "text-body-2-regular tabular-nums text-text-secondary",
						children: n.length.toLocaleString()
					})]
				}), e === "searching" ? /* @__PURE__ */ (0, $.jsx)(Le, {
					name: "want-magnet-filter",
					"aria-label": X("catalog:wants.magnetFilter"),
					orientation: "horizontal",
					value: f,
					className: Pe,
					onChange: (e) => {
						p(e), c(1);
					},
					children: Nr.map(([e, t]) => /* @__PURE__ */ (0, $.jsxs)(o, {
						value: e,
						"aria-label": t,
						className: Ne,
						children: [t, /* @__PURE__ */ (0, $.jsx)("span", {
							className: "text-caption-1-regular tabular-nums text-text-tertiary",
							children: (e === "all" ? n.length : e === "available" ? g.length : n.length - g.length).toLocaleString()
						})]
					}, e))
				}) : null]
			}),
			_.length ? null : /* @__PURE__ */ (0, $.jsx)(ie, {
				size: "compact",
				icon: yn,
				title: X("catalog:wants.noFilterMatches"),
				actions: /* @__PURE__ */ (0, $.jsx)(u, {
					size: "small",
					onClick: () => {
						p("all"), c(1);
					},
					children: X("catalog:shared.viewAll")
				}),
				children: null
			}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				"data-rectangle-gutter": "",
				...v,
				children: /* @__PURE__ */ (0, $.jsx)("ul", {
					"data-want-items": "",
					className: "flex flex-col gap-4",
					children: _.slice(y.start, y.end).map(r)
				})
			}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				"data-want-pager": "",
				children: /* @__PURE__ */ (0, $.jsx)(j, {
					label: t,
					total: y.total,
					pagination: {
						pageIndex: y.page - 1,
						pageSize: l
					},
					onChange: (e) => {
						d(e.pageSize), c(e.pageIndex + 1);
					},
					unit: X("catalog:wants.itemUnit")
				})
			})
		]
	});
}
function Rr({ readOnly: e, toast: t, query: n = "", clearQuery: r }) {
	let [i, a] = (0, Q.useState)(""), [o, s] = (0, Q.useState)(null), c = nr(), l = ur({
		queryKey: $e,
		queryFn: ({ signal: e }) => Ut(e),
		staleTime: 3e4,
		refetchInterval: yr
	}), d = () => {
		let n = i.trim();
		n && !e && c.run("add", (e) => rt({ code: n }, e), (e) => {
			t(e.created ? X("catalog:wants.added", { name: vr(e.want) }) : X("catalog:wants.alreadyAdded", { name: vr(e.want) })), a(""), Jt();
		});
	}, f = (e) => {
		e.key === "Enter" && !gt(e.nativeEvent) && (e.preventDefault(), d());
	}, p = (e) => {
		c.run(`remove:${e.id}`, (t) => Fn([e.id], t), () => {
			t(X("catalog:wants.removed", { name: vr(e) })), Jt();
		});
	}, m = (e) => {
		c.run(`reset:${e.id}`, (t) => Rn([e.id], t), () => {
			t(X("catalog:wants.backToSearching", { name: vr(e) })), Jt();
		});
	}, h = l.data, g = (h?.items || []).filter((e) => !n || [
		e.code,
		e.title,
		e.performers
	].join(" ").toLocaleLowerCase().includes(n.toLocaleLowerCase())), _ = Or(), v = !!_?.mode, [y, b] = (0, Q.useState)(/* @__PURE__ */ new Set()), [x, S] = (0, Q.useState)(null);
	(0, Q.useEffect)(() => {
		v || b(/* @__PURE__ */ new Set());
	}, [v]);
	let C = g.filter((e) => y.has(e.id)), w = g.length > 0 && C.length === g.length, ee = { receipt: t }, T = {
		key: "remove",
		label: X("catalog:shared.remove"),
		reversal: "undo",
		confirm: (e) => ({
			title: X("catalog:wants.removeMany"),
			body: X("catalog:wants.removeManyBody", { count: e.length })
		}),
		run: async (e) => {
			let { previous: t } = await Fn(e.map((e) => e.id));
			return await Jt(), async () => {
				await Bn(t), await Jt();
			};
		},
		receipt: (e) => X("catalog:wants.removedMany", { count: e.length })
	}, te = {
		key: "reset",
		label: X("catalog:wants.searchAgain"),
		reversal: "undo",
		confirm: (e) => ({
			title: X("catalog:wants.searchAgainMany"),
			body: X("catalog:wants.searchAgainManyBody", { count: e.length })
		}),
		run: async (e) => {
			let { previous: t } = await Rn(e.map((e) => e.id));
			return await Jt(), async () => {
				await Bn(t), await Jt();
			};
		},
		receipt: (e) => X("catalog:wants.searchAgainDone", { count: e.length })
	}, E = C.filter((e) => e.code && (e.phase === "searching" || e.phase === "given_up")), D = ur({
		queryKey: k,
		queryFn: ({ signal: e }) => it(`${A}?limit=100`, e),
		enabled: g.some((e) => e.code && (e.phase === "searching" || e.phase === "given_up"))
	}), ne = _t(D.data), O = ne[0]?.key || "";
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"aria-busy": l.isPending,
		className: "flex flex-col gap-8",
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: ct({
					padding: "none",
					className: "flex flex-col gap-4 px-6 py-5 max-sm:px-4"
				}),
				children: [
					/* @__PURE__ */ (0, $.jsx)("h3", {
						className: "text-title-2-medium text-text-primary",
						children: X("catalog:wants.addByCode")
					}),
					/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex flex-wrap items-end gap-2",
						children: [/* @__PURE__ */ (0, $.jsx)("div", {
							className: "min-w-64 grow max-sm:min-w-0",
							children: /* @__PURE__ */ (0, $.jsx)(pe, {
								"aria-label": X("catalog:shared.code"),
								placeholder: X("catalog:wants.codePlaceholder"),
								value: i,
								isDisabled: e,
								onChange: a,
								onKeyDown: f
							})
						}), /* @__PURE__ */ (0, $.jsx)(u, {
							variant: "primary",
							disabled: e || !i.trim(),
							...ot(c.busy === "add"),
							onClick: d,
							children: X("catalog:shared.add")
						})]
					}),
					c.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
						tone: "error",
						title: X("catalog:wants.actionFailed"),
						children: c.error
					}) : null
				]
			}),
			l.error ? /* @__PURE__ */ (0, $.jsx)(Oe, {
				titleKey: "catalog:wants.loadFailed",
				query: l
			}) : null,
			l.isPending ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("catalog:wants.loading"),
				dangerouslySetInnerHTML: { __html: Yt("wants") }
			}) : null,
			h?.scraping ? /* @__PURE__ */ (0, $.jsx)(Qe, {
				embedded: !0,
				kind: nt("want-scrape"),
				label: X("catalog:wants.fetchingNew")
			}) : null,
			h?.searching ? /* @__PURE__ */ (0, $.jsx)(Qe, {
				embedded: !0,
				kind: nt("want-search"),
				label: X("catalog:wants.searchingResources")
			}) : null,
			D.error ? /* @__PURE__ */ (0, $.jsx)(Oe, {
				titleKey: "catalog:wants.downloadSettingsFailed",
				query: D
			}) : null,
			D.data && !ne.length ? /* @__PURE__ */ (0, $.jsxs)(Te, {
				tone: "neutral",
				children: [
					X("shell:downloadChannels.notConfigured"),
					X("shell:format.sentenceGap"),
					/* @__PURE__ */ (0, $.jsx)("a", {
						href: "/settings/downloads",
						children: X("shell:downloadChannels.settingsLink")
					})
				]
			}) : null,
			D.data && !D.data.available ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "neutral",
				children: X("catalog:wants.primaryOnly")
			}) : null,
			h && !g.length ? /* @__PURE__ */ (0, $.jsx)(ie, {
				size: "compact",
				icon: yn,
				title: X(n ? "catalog:wants.noSearchMatches" : "catalog:wants.empty"),
				actions: n && r ? /* @__PURE__ */ (0, $.jsx)(u, {
					size: "small",
					onClick: r,
					children: X("catalog:shared.clearSearch")
				}) : !n && !e ? /* @__PURE__ */ (0, $.jsx)(F, {
					target: `input[aria-label="${X("catalog:shared.code")}"]`,
					children: X("catalog:wants.addWork")
				}) : void 0,
				children: X(n ? "catalog:wants.tryOtherSearch" : "catalog:wants.emptyHint")
			}) : null,
			U.map(([n, r]) => {
				let i = g.filter((e) => e.phase === n);
				return i.length ? /* @__PURE__ */ (0, $.jsx)(Lr, {
					phase: n,
					label: r,
					rows: i,
					selecting: v,
					onRectangle: _ && !c.busy ? (e, t) => b((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e.map(Number)])) : void 0,
					row: (n) => /* @__PURE__ */ (0, $.jsx)(Ir, {
						want: n,
						readOnly: e,
						busy: c.busy,
						downloads: D.data,
						provider: O,
						toast: t,
						picked: v ? {
							on: y.has(n.id),
							toggle: (e) => b((t) => {
								let r = new Set(t);
								return e ? r.add(n.id) : r.delete(n.id), r;
							})
						} : void 0,
						onReset: () => m(n),
						onRemove: () => p(n),
						onDownload: () => s({
							code: n.code || "",
							title: n.title || "",
							origin: `wishlist:${n.id}`,
							cover: n.cover || "",
							performers: n.performers || "",
							release_date: n.release_date || "",
							studio: n.studio || ""
						})
					}, n.id)
				}, n) : null;
			}),
			/* @__PURE__ */ (0, $.jsx)(P, {
				prefill: o,
				close: () => s(null),
				receipt: t,
				provider: O
			}),
			/* @__PURE__ */ (0, $.jsx)(He, {
				visible: v,
				label: X("catalog:wants.dockLabel"),
				count: X("catalog:javSelection.selectedCount", { count: C.length }),
				actions: [{
					action: te,
					items: C.filter((e) => e.phase === "given_up"),
					host: ee,
					disabled: e,
					done: () => b(/* @__PURE__ */ new Set())
				}, {
					action: T,
					items: C,
					host: ee,
					disabled: e,
					done: () => b(/* @__PURE__ */ new Set())
				}],
				leading: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(u, {
					size: "small",
					variant: "secondary",
					disabled: !g.length,
					onClick: () => b(w ? /* @__PURE__ */ new Set() : new Set(g.map((e) => e.id))),
					children: X(w ? "catalog:javSelection.deselectPage" : "catalog:wants.selectAll")
				}), /* @__PURE__ */ (0, $.jsx)(u, {
					size: "small",
					variant: "secondary",
					disabled: !E.length,
					onClick: () => S(E.map(({ id: e, code: t, title: n, cover: r, performers: i, studio: a, release_date: o }) => ({
						id: e,
						code: t,
						title: n || "",
						cover: r,
						performers: i,
						studio: a,
						release_date: o
					}))),
					children: X("catalog:shared.searchTorrents")
				})] }),
				children: /* @__PURE__ */ (0, $.jsx)(u, {
					size: "small",
					variant: "ghost",
					onClick: () => _?.close(),
					children: X("catalog:javSelection.exit")
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(wr, {
				items: x,
				close: () => S(null),
				readOnly: e,
				receipt: t
			})
		]
	});
}
// src/react/jav/discovery-faces.tsx
function zr(e) {
	return _n(e) || Qt(e.source_name || e.name);
}
function Br({ person: e, name: t, title: n, icon: r, onFilter: i }) {
	if (!t) return null;
	let a = X("catalog:entityHero.subscribeNewReleases");
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(De, {
		name: t,
		title: n,
		href: zr(e ?? { name: t }),
		icon: r,
		external: !!e?.source_url && !e.id,
		onFilter: i && e ? () => i(e) : void 0
	}), e?.source_url && (!e.id || i) ? /* @__PURE__ */ (0, $.jsx)("a", {
		href: Qt(e.source_name || e.name),
		"data-media-credit-action": "",
		"data-inline-action": "",
		className: "inline-flex shrink-0",
		"aria-label": `${a} · ${t}`,
		title: a,
		children: /* @__PURE__ */ (0, $.jsx)(f, {
			className: "size-4",
			"aria-hidden": !0
		})
	}) : null] });
}
function Vr({ item: e, limit: t = 5 }) {
	or();
	let n = Ot(e.performer_refs, e.performers).slice(0, t).map((t) => {
		let n = t.source_avatar && t.source_actor_id && !t.has_image && !t.has_avatar ? { children: /* @__PURE__ */ (0, $.jsx)(Ke, {
			code: e.code,
			person: t
		}) } : { dangerouslySetInnerHTML: { __html: J(t.name, t, null) } }, r = X("catalog:javDiscovery.openActress", { name: Y(t) });
		return /* @__PURE__ */ (0, $.jsx)("a", {
			"data-media-avatar": "",
			href: zr(t),
			"aria-label": r,
			...t.source_url && !t.id ? {
				target: "_blank",
				rel: "noopener noreferrer"
			} : {},
			...n
		}, t.dmm_id || t.name);
	});
	return /* @__PURE__ */ (0, $.jsx)(L, { faces: n });
}
// src/react/jav/discovery-context.ts
function Hr(e, t) {
	let n = [
		{
			id: "open",
			label: X("catalog:mediaActions.open"),
			icon: H,
			run: () => t.navigate(e.asset_id ? `/assets/${e.asset_id}` : `/works/${encodeURIComponent(e.code)}`)
		},
		{
			id: "want",
			label: X(e.asset_id ? "catalog:javWant.imported" : e.wanted ? "catalog:javWant.wanted" : "catalog:javWant.want"),
			icon: yn,
			disabled: t.readOnly || t.wanting || !!e.wanted || !!e.asset_id,
			run: t.onWant
		},
		{
			id: "resource",
			label: X("catalog:shared.searchTorrents"),
			icon: vn,
			run: t.onResource
		}
	];
	return e.link && n.push({
		id: "source",
		label: X("catalog:shared.viewOnSite"),
		icon: q,
		run: () => {
			window.open(e.link, "_blank", "noopener,noreferrer");
		}
	}), t.selection && n.push({
		id: "select",
		label: X(t.selection.selected.has(e.code) ? "catalog:mediaActions.deselect" : "catalog:mediaActions.select"),
		icon: Ve,
		run: () => t.selection?.toggle(e)
	}), {
		key: e.code,
		operations: n
	};
}
// src/react/jav/jav-facets.tsx
function Ur(e, t, n, r) {
	let i = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = new Map(t(r).map((e) => [n(e), e]));
		for (let [t, n] of e) {
			let e = i.get(t);
			e ? e.count += 1 : i.set(t, {
				id: t,
				value: n,
				count: 1
			});
		}
	}
	return [...i.values()].sort((e, t) => Number(r.includes(t.id)) - Number(r.includes(e.id)) || t.count - e.count);
}
function Wr({ person: e, count: t, pressed: n, onClick: r }) {
	or();
	let i = Y(e);
	return /* @__PURE__ */ (0, $.jsx)(_, {
		name: i,
		pressed: n,
		onClick: r,
		ringHtml: J(e.name, e, null),
		title: X("catalog:javReleases.facetCount", {
			name: i,
			count: t
		})
	});
}
function Gr({ studio: e }) {
	let [t, n] = (0, Q.useState)(!1);
	return e.has_logo && !t ? /* @__PURE__ */ (0, $.jsx)("img", {
		"data-list-studio-mark": "",
		src: cn(e.name, "icon", e.logo_version),
		alt: "",
		width: 16,
		height: 16,
		loading: "lazy",
		decoding: "async",
		onError: () => n(!0)
	}) : /* @__PURE__ */ (0, $.jsx)("span", {
		"data-list-studio-mark": "",
		"aria-hidden": !0,
		children: on(e.name, 1)
	});
}
function Kr({ studio: e, count: t, pressed: n, onClick: r, showCount: i = !0 }) {
	return /* @__PURE__ */ (0, $.jsx)(v, {
		name: e.name,
		logo: e.has_logo ? cn(e.name, "icon", e.logo_version) : void 0,
		fallback: on(e.name, 2),
		pressed: n,
		onClick: r,
		title: X("catalog:javReleases.facetCount", {
			name: e.name,
			count: t
		}),
		children: i ? /* @__PURE__ */ (0, $.jsx)(T, {
			variant: "inline",
			badge: "",
			value: t
		}) : null
	});
}
function qr({ name: e, studio: t }) {
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		"data-list-library": "",
		title: e,
		children: [/* @__PURE__ */ (0, $.jsx)(Gr, { studio: t || {
			name: e,
			has_logo: !1
		} }), /* @__PURE__ */ (0, $.jsx)("span", { children: e })]
	});
}
function Jr({ studio: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "inline-flex min-w-0 items-center gap-1.5",
		children: [/* @__PURE__ */ (0, $.jsx)(w, { studio: e }), /* @__PURE__ */ (0, $.jsx)("span", {
			className: "truncate",
			children: e.name
		})]
	});
}
function Yr({ studio: e }) {
	if (!e.entity_id) return null;
	let t = X("catalog:workFilters.openLibrary");
	return /* @__PURE__ */ (0, $.jsx)(d, {
		href: Ft("studio", e.name, e.entity_id),
		variant: "ghost",
		size: "small",
		iconOnly: !0,
		leadingIcon: Cr,
		"aria-label": `${t} · ${e.name}`,
		title: t
	});
}
// src/react/jav/discovery-card.tsx
var Xr = (e) => ({
	...e,
	cover: e.has_cover ? Tt(e, !0) : e.cover_url,
	origin: `${e.asset_id ? "asset" : "feed"}:${e.id}`
}), Zr = "relative inline-grid place-items-center overflow-hidden rounded-2lg bg-background-tertiary-default";
function Qr({ item: e, readOnly: t }) {
	let n = nr(), [r, i] = (0, Q.useState)("");
	(0, Q.useSyncExternalStore)(xt.subscribe, xt.revision);
	let a = e.cover_state;
	if (!a) return /* @__PURE__ */ (0, $.jsx)("span", {
		"data-media-nopic": "",
		children: X("catalog:shared.noCover")
	});
	if (a === "fetching" || xt.has(e.code)) return /* @__PURE__ */ (0, $.jsx)("span", { dangerouslySetInnerHTML: { __html: St() } });
	let o = () => {
		n.run("cover", (t) => Rt(e.code, t), (t) => {
			t.has_cover ? bt(e.code, t) : i(t.message || X("catalog:javDiscovery.noOfficialCover"));
		});
	}, c = r || n.error ? "missing" : a, l = n.error || r || Ct(e);
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"data-cover-state": c,
		className: "flex max-w-full flex-col items-center gap-1.5 px-4 text-center",
		children: [
			c === "queued" ? /* @__PURE__ */ (0, $.jsx)(s, {
				kind: "clock",
				size: "card",
				still: !0
			}) : null,
			/* @__PURE__ */ (0, $.jsx)("span", {
				"data-media-nopic": "",
				children: p[c]
			}),
			l ? /* @__PURE__ */ (0, $.jsx)("span", {
				className: "line-clamp-3 text-caption-1-regular text-text-secondary",
				title: l,
				children: l
			}) : null,
			t ? null : /* @__PURE__ */ (0, $.jsx)(u, {
				size: "small",
				variant: "secondary",
				className: "mt-1",
				onClick: o,
				children: wt(c)
			})
		]
	});
}
function $r({ item: e, layout: t, javImage: n, readOnly: r, navigate: i, tag: a = "", onTag: o, wanting: s, onWant: l, onResource: f, badge: p, onFilterPerson: h, studioFilter: g }) {
	or();
	let _ = !!h, v = Or(), y = e.code ? v : null, b = _r(), x = !_ && l && f ? Hr(e, {
		selection: y,
		readOnly: r,
		wanting: !!s,
		navigate: i,
		onWant: l,
		onResource: f
	}) : null, S = y?.selected.has(e.code), C = !_ && !!v?.dense, w = Ot(e.performer_refs, e.performers), ee = nn(w.map(Y)), T = w[0], te = T ? Y(T) : "", E = _ && e.duration ? Gt(e.duration) : "", D = Dt(e, t, n), ne = e.asset_id ? `/assets/${e.asset_id}` : e.code ? `/works/${encodeURIComponent(e.code)}` : e.link, O = !e.code && !!e.link, k = (0, Q.useRef)(null), A = () => {
		O ? window.open(ne, "_blank", "noopener") : e.code && !e.asset_id ? mn(k.current, e.code, () => i(ne)) : i(ne);
	}, j = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)("b", { children: e.code }),
		" ",
		e.title ? /* @__PURE__ */ (0, $.jsx)("span", {
			lang: $n(e.title),
			children: e.title
		}) : X("catalog:javDiscovery.titleNotFound")
	] }), M = {
		href: ne,
		...O ? {
			target: "_blank",
			rel: "noopener noreferrer"
		} : {},
		onClick: (e) => {
			O || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0 || (e.preventDefault(), A());
		}
	};
	return /* @__PURE__ */ (0, $.jsxs)("article", {
		ref: k,
		"data-media-card": "",
		"data-jav-card": "",
		"data-rectangle-key": e.code || void 0,
		"data-selected": S ? "" : void 0,
		onMouseDown: Xn,
		onContextMenu: x ? (e) => b.onContextMenu(e, x) : void 0,
		onKeyDown: x ? (e) => b.onKeyDown(e, x) : void 0,
		onClickCapture: (t) => {
			t.target.closest("[data-work-context-menu], [data-cast-popover]") || y && (y.mode || qt(t)) && (t.preventDefault(), t.stopPropagation(), y.toggle(e, t.shiftKey));
		},
		onClick: (e) => {
			e.target.closest("a,button,input,[role=\"dialog\"]") || A();
		},
		children: [
			b.menu,
			D ? /* @__PURE__ */ (0, $.jsxs)("a", {
				...M,
				"data-work-card-link": "",
				tabIndex: -1,
				"aria-label": X("catalog:javDiscovery.viewDetails", { code: e.code || e.title }),
				"data-media-pic": "",
				"data-jav-cover-box": "",
				className: Zr,
				children: [/* @__PURE__ */ (0, $.jsx)(c, {
					artwork: {
						kind: "cover",
						html: D
					},
					identity: Dt(e, "small", n),
					relayout: (e) => Tn(e, t)
				}), E ? /* @__PURE__ */ (0, $.jsx)("span", {
					"data-media-duration": "",
					children: E
				}) : null]
			}) : /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-pic": "",
				"data-jav-cover-box": "",
				className: Zr,
				children: /* @__PURE__ */ (0, $.jsx)(Qr, {
					item: e,
					readOnly: r
				})
			}),
			y?.mode ? /* @__PURE__ */ (0, $.jsx)("button", {
				type: "button",
				"data-media-check": "",
				tabIndex: -1,
				"aria-label": X("catalog:javDiscovery.select", { code: e.code }),
				"aria-pressed": !!S,
				children: /* @__PURE__ */ (0, $.jsx)("svg", {
					viewBox: "0 0 24 24",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, $.jsx)("use", { href: "#i-check" })
				})
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)("div", {
				"data-media-meta": "",
				children: [/* @__PURE__ */ (0, $.jsx)(Vr, {
					item: e,
					limit: _ ? 3 : void 0
				}), /* @__PURE__ */ (0, $.jsxs)("div", {
					"data-media-text": "",
					children: [
						/* @__PURE__ */ (0, $.jsx)("h3", {
							"data-jav-title": "",
							"data-media-title": "",
							title: `${e.code} · ${e.title || X("catalog:javDiscovery.titleNotFound")}`,
							children: y?.mode ? /* @__PURE__ */ (0, $.jsx)("button", {
								type: "button",
								className: "text-start focus-visible:outline-border-focus-ring",
								"aria-label": X("catalog:javDiscovery.select", { code: e.code }),
								"aria-pressed": !!S,
								children: j
							}) : /* @__PURE__ */ (0, $.jsx)("a", {
								...M,
								"data-work-card-link": "",
								className: "no-underline focus-visible:outline-border-focus-ring",
								children: j
							})
						}),
						/* @__PURE__ */ (0, $.jsxs)("div", {
							"data-media-byline": "",
							children: [
								/* @__PURE__ */ (0, $.jsx)(Br, {
									person: T,
									name: te,
									title: ee,
									onFilter: h,
									icon: !0
								}),
								/* @__PURE__ */ (0, $.jsx)(m, {
									people: w,
									total: e.performer_total,
									assetId: e.asset_id ?? void 0,
									code: e.code,
									subscribe: !0,
									onFilter: h
								}),
								e.release_date || g && e.studio_ref ? /* @__PURE__ */ (0, $.jsxs)("span", {
									"data-media-facts": "",
									children: [e.release_date ? /* @__PURE__ */ (0, $.jsxs)("time", {
										"data-media-release": "",
										dateTime: e.release_date,
										children: [/* @__PURE__ */ (0, $.jsx)("svg", {
											viewBox: "0 0 24 24",
											"aria-hidden": "true",
											children: /* @__PURE__ */ (0, $.jsx)("use", { href: "#i-calendar" })
										}), e.release_date]
									}) : null, g && e.studio_ref ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("button", {
										"data-media-who": "",
										"data-inline-action": "",
										type: "button",
										"aria-pressed": g.selected,
										title: e.studio_ref.name,
										onClick: g.onPress,
										children: /* @__PURE__ */ (0, $.jsx)(Jr, { studio: e.studio_ref })
									}), /* @__PURE__ */ (0, $.jsx)(Yr, { studio: {
										name: e.studio_ref.name,
										entity_id: g.entityId
									} })] }) : null]
								}) : null
							]
						}),
						/* @__PURE__ */ (0, $.jsxs)("div", {
							"data-jav-tags": "",
							"data-media-tags": "",
							children: [p, (e.tags || []).slice(0, 4).map((e) => /* @__PURE__ */ (0, $.jsx)("button", {
								type: "button",
								"data-media-tag": "",
								"aria-pressed": typeof a == "string" ? a === e : a.includes(e),
								onClick: () => o?.(a === e ? "" : e),
								children: e
							}, e))]
						})
					]
				})]
			}),
			y?.mode ? null : /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-jav-actions": "",
				"data-compact": C ? "" : void 0,
				"data-has-source": e.link ? "" : void 0,
				className: "flex flex-wrap gap-2",
				children: [
					e.link ? /* @__PURE__ */ (0, $.jsx)(d, {
						"data-button-link": "",
						"data-jav-source": "",
						variant: "secondary",
						size: C ? "small" : "medium",
						iconOnly: C,
						"aria-label": X("catalog:shared.viewOnSite"),
						title: X("catalog:shared.viewOnSite"),
						leadingIcon: C ? q : void 0,
						trailingIcon: C ? void 0 : q,
						href: e.link,
						target: "_blank",
						rel: "noopener noreferrer",
						children: C ? null : _ ? /* @__PURE__ */ (0, $.jsx)(We, {
							site: "dmm",
							label: "DMM"
						}) : /* @__PURE__ */ (0, $.jsx)("span", {
							"data-external-link-label": "",
							children: X("catalog:shared.viewOnSite")
						})
					}) : null,
					l ? /* @__PURE__ */ (0, $.jsx)(u, {
						variant: "ghost",
						size: C ? "small" : "medium",
						disabled: r || e.wanted || !!e.asset_id,
						...ot(!!s),
						onClick: l,
						children: e.asset_id ? X("catalog:javWant.imported") : e.wanted ? X("catalog:javWant.wanted") : X("catalog:javWant.want")
					}) : null,
					f ? /* @__PURE__ */ (0, $.jsx)(u, {
						variant: "secondary",
						size: C ? "small" : "medium",
						onClick: f,
						children: X("catalog:shared.searchTorrents")
					}) : null
				]
			})
		]
	});
}
// src/react/jav/jav-code-filter.tsx
function ei(e) {
	return e.normalize("NFKC").toLowerCase().replace(/[\s_\-‐‑‒–—―]+/g, "");
}
function ti(e, t) {
	return ei(e).includes(ei(t));
}
function ni({ value: e, onChange: t }) {
	let [n, r] = (0, Q.useState)(e), i = X("catalog:columnFilter.search", { column: X("catalog:shared.code") });
	return /* @__PURE__ */ (0, $.jsxs)("form", {
		className: "flex flex-col gap-3 p-3",
		"data-copy-interact": "",
		onSubmit: (e) => {
			e.preventDefault(), ei(n) && t(n.trim());
		},
		children: [/* @__PURE__ */ (0, $.jsx)(Ie, {
			size: "small",
			label: i,
			value: n,
			onChange: r,
			maxLength: 80,
			clearLabel: X("catalog:shared.clearSearch")
		}), /* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex justify-end gap-2",
			children: [/* @__PURE__ */ (0, $.jsx)(u, {
				variant: "ghost",
				size: "small",
				type: "button",
				disabled: !e,
				onClick: () => t(""),
				children: X("catalog:shared.clearFilters")
			}), /* @__PURE__ */ (0, $.jsx)(u, {
				size: "small",
				type: "submit",
				disabled: !ei(n),
				children: X("follow:shared.search")
			})]
		})]
	});
}
// src/react/jav/jav-release-table.tsx
var ri = {
	widths: Ae,
	visibility: ke
}, ii = {
	...Me,
	taste: "taste"
};
function ai({ column: e, label: t, filters: n, onChange: r }) {
	let i = e === "people" ? "performer" : e === "tags" ? "tag" : "studio", a = qn(n, i, void 0);
	return /* @__PURE__ */ (0, $.jsx)(Ye, {
		id: e,
		label: t,
		values: En(n, i),
		load: async (t, n, r) => {
			let i = await Vt(a, e, n, r, t);
			return {
				items: i.items.map((t) => {
					let n = e === "people" ? t : null, r = n && It("performer", n.name, n.id);
					return {
						id: t.name,
						label: t.name,
						count: t.count,
						searchTerms: [...n?.aliases || [], ...[r?.ja, r?.zh_cn].filter((e) => !!e)],
						leading: n ? /* @__PURE__ */ (0, $.jsx)(S, { person: n }) : void 0
					};
				}),
				nextOffset: i.next_offset ?? void 0
			};
		},
		queryKey: [
			"jav-release-column",
			e,
			a.performer,
			a.studio,
			a.tag,
			a.column_filters || "",
			a.q,
			a.code || ""
		],
		onChange: (e) => r(i, e)
	});
}
function oi({ items: a, waiting: o, empty: s, filters: l, discovery: d, studios: f = [], facets: h, javImage: g, readOnly: _, navigate: v, onTag: x, onFilter: S, onRange: C, onSort: w, wanting: ee, onWant: T, onResource: te, selecting: E = !0, tableTop: D }) {
	let k = Or(), A = _r(), j = (e) => Hr(e, {
		selection: k,
		readOnly: _,
		wanting: ee(e),
		navigate: v,
		onWant: () => T(e),
		onResource: () => te(e)
	}), N = hr(d ? ne : "jav-releases", d ? kt : On, d ? O : ri), P = N.columns.filter((e) => e.required || N.visibility[e.id] !== !1), re = d ? ii : Me, F = Object.entries(re).find(([, e]) => e === (d?.sort ?? l?.sort))?.[0], ie = d?.dir ?? l?.dir, ae = Cn(l?.column_filters), oe = l ? Dn(l, "tag") : d?.tag ? [d.tag] : [], se = X(d ? "catalog:javTabs.discover" : "catalog:javReleases.list"), ce = new Map(f.map((e) => [e.name, e])), le = (e) => (t) => {
		t.preventDefault(), k?.mode || qt(t) ? k?.toggle(e, t.shiftKey) : v(e.asset_id ? `/assets/${e.asset_id}` : `/works/${encodeURIComponent(e.code)}`);
	}, ue = (e, t) => {
		switch (e) {
			case "name": {
				let e = Dt(t, "small", g);
				return /* @__PURE__ */ (0, $.jsxs)("div", {
					"data-list-identity": "",
					children: [/* @__PURE__ */ (0, $.jsx)("button", {
						type: "button",
						"data-list-open": "",
						tabIndex: -1,
						"aria-hidden": "true",
						onClick: le(t),
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-list-picture": "",
							children: e ? /* @__PURE__ */ (0, $.jsx)(c, {
								artwork: {
									kind: "cover",
									html: e
								},
								relayout: (e) => Tn(e, "small")
							}) : /* @__PURE__ */ (0, $.jsx)("span", {
								title: Ct(t) || void 0,
								children: t.cover_state ? p[t.cover_state] : X("catalog:shared.noCover")
							})
						})
					}), /* @__PURE__ */ (0, $.jsx)("span", {
						"data-list-text": "",
						children: /* @__PURE__ */ (0, $.jsxs)("button", {
							type: "button",
							"data-list-name": "",
							title: `${t.code} · ${t.title || X("catalog:javDiscovery.titleNotFound")}`,
							"aria-label": X("catalog:javDiscovery.viewDetails", { code: t.code }),
							onClick: le(t),
							children: [
								/* @__PURE__ */ (0, $.jsx)("b", { children: t.code }),
								" ",
								t.title ? /* @__PURE__ */ (0, $.jsx)("span", {
									lang: $n(t.title),
									children: t.title
								}) : X("catalog:javDiscovery.titleNotFound")
							]
						})
					})]
				});
			}
			case "people": {
				let e = Ot(t.performer_refs, t.performers), n = e[0];
				return n ? /* @__PURE__ */ (0, $.jsx)(we, {
					avatar: /* @__PURE__ */ (0, $.jsx)(Vr, { item: t }),
					cast: /* @__PURE__ */ (0, $.jsx)(m, {
						people: e,
						total: t.performer_total,
						assetId: t.asset_id ?? void 0,
						code: t.code,
						subscribe: !0
					}),
					children: /* @__PURE__ */ (0, $.jsx)(Br, {
						person: n,
						name: Y(n),
						title: n.name
					})
				}) : "—";
			}
			case "studio": return t.studio ? /* @__PURE__ */ (0, $.jsx)(qr, {
				name: t.studio,
				studio: t.studio_ref || ce.get(t.studio)
			}) : "—";
			case "tags": return t.tags?.length ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-tags": "",
				"data-list-tags": "",
				children: t.tags.map((e) => /* @__PURE__ */ (0, $.jsx)("button", {
					type: "button",
					"data-media-tag": "",
					"aria-pressed": oe.includes(e),
					onClick: () => x(e),
					children: e
				}, e))
			}) : "—";
			case "code": return t.code;
			case "dur": return Gt(t.duration) || "—";
			case "score": return t.source_score == null ? "—" : `${t.source_score.toFixed(2)} / 5`;
			case "taste": return Mt(t.taste_score ?? t.score);
			case "release": return t.release_date || "—";
			default: return /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-release-actions": "",
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(u, {
					size: "small",
					variant: "ghost",
					disabled: _ || t.wanted || !!t.asset_id,
					...ot(ee(t)),
					onClick: () => T(t),
					children: t.asset_id ? X("catalog:javWant.imported") : t.wanted ? X("catalog:javWant.wanted") : X("catalog:javWant.want")
				}), /* @__PURE__ */ (0, $.jsx)(u, {
					size: "small",
					variant: "secondary",
					onClick: () => te(t),
					children: X("catalog:shared.searchTorrents")
				})]
			});
		}
	};
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"data-table-surface": "",
		"data-catalog-table": "",
		"data-catalog-view-mode": "list",
		"data-release-table": "",
		"data-discover-table": d ? "" : void 0,
		className: "flex min-w-0 flex-col gap-4",
		onKeyDown: (e) => {
			let t = e.target.closest("[data-release-row]"), n = t && a.find((e) => String(e.id) === t.dataset.releaseId);
			n && !o && A.onKeyDown(e, j(n), t);
		},
		children: [
			A.menu,
			/* @__PURE__ */ (0, $.jsx)(I, {
				tab: d ? "discover" : "releases",
				children: /* @__PURE__ */ (0, $.jsx)(Je, {
					preferences: N,
					label: se
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(M, {
				ref: D,
				follow: !0,
				preferences: N,
				rectangleSelecting: !!k?.mode,
				onRectangle: E && !o && a.length ? k?.selectRectangle : void 0,
				onRowClick: E && !o && k?.mode ? (e) => {
					let t = a.find((t) => String(t.id) === e);
					t && k.toggle(t);
				} : void 0,
				children: /* @__PURE__ */ (0, $.jsxs)(qe, {
					"aria-label": se,
					sortDescriptor: F ? {
						column: F,
						direction: ie === "asc" ? "ascending" : "descending"
					} : void 0,
					onSortChange: (e) => {
						let t = re[String(e.column)];
						t && w(t, e.direction === "ascending" ? "asc" : "desc");
					},
					children: [/* @__PURE__ */ (0, $.jsxs)(i, { children: [
						k?.mode ? /* @__PURE__ */ (0, $.jsx)(t, {
							id: "selection",
							width: 44,
							"aria-label": X("catalog:javReleases.selectVideos"),
							children: /* @__PURE__ */ (0, $.jsx)(y, {
								"data-table-selection": "",
								slot: null,
								"aria-label": X("catalog:catalogList.selectAllOnPage"),
								isSelected: k.all,
								isIndeterminate: k.mixed,
								isDisabled: o || !a.length,
								onChange: k.selectPage
							})
						}) : null,
						P.map((e) => /* @__PURE__ */ (0, $.jsx)(t, {
							id: e.id,
							isRowHeader: e.id === "name",
							allowsSorting: e.id in re,
							...N.columnProps(e.id),
							children: ({ sortDirection: t }) => /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("span", {
								className: "flex items-center gap-0.5",
								children: [d?.headers[e.id] ?? (l && C && (e.id === "release" || e.id === "dur" || e.id === "score") ? /* @__PURE__ */ (0, $.jsx)(Xe, {
									id: e.id,
									label: e.label,
									kind: ft[e.id],
									value: ae[e.id],
									rangeQuery: e.id === "release" ? kn(l) : void 0,
									onChange: (t) => C(e.id, t)
								}) : l && h && S && [
									"people",
									"studio",
									"tags"
								].includes(e.id) ? /* @__PURE__ */ (0, $.jsx)(ai, {
									column: e.id,
									label: e.label,
									filters: l,
									onChange: S
								}) : e.label), e.id in re ? /* @__PURE__ */ (0, $.jsx)("span", {
									"data-sort-indicator": !0,
									"data-direction": t || void 0,
									children: /* @__PURE__ */ (0, $.jsx)(b, {})
								}) : null]
							}), /* @__PURE__ */ (0, $.jsx)(K, {
								preferences: N,
								id: e.id
							})] })
						}, e.id)),
						/* @__PURE__ */ (0, $.jsx)(t, {
							id: "remaining-space",
							"aria-label": X("catalog:catalogList.rowSpacer"),
							"data-table-space": "",
							width: N.spaceWidth,
							minWidth: 0
						})
					] }), /* @__PURE__ */ (0, $.jsx)(e, {
						renderEmptyState: () => s,
						children: o ? Array.from({ length: 6 }, (e, t) => /* @__PURE__ */ (0, $.jsxs)(n, {
							id: `skeleton-${t}`,
							"data-list-skeleton-row": "",
							"aria-hidden": "true",
							children: [
								k?.mode ? /* @__PURE__ */ (0, $.jsx)(r, {}) : null,
								P.map((e) => /* @__PURE__ */ (0, $.jsx)(r, { children: /* @__PURE__ */ (0, $.jsx)("span", { dangerouslySetInnerHTML: { __html: ut(e.id) } }) }, e.id)),
								/* @__PURE__ */ (0, $.jsx)(r, { "data-table-space": "" })
							]
						}, `skeleton-${t}`)) : a.map((e) => /* @__PURE__ */ (0, $.jsxs)(n, {
							id: String(e.id),
							"data-catalog-row": "",
							"data-release-row": "",
							"data-release-id": e.id,
							"data-rectangle-key": e.code,
							"data-board-selected": k?.selected.has(e.code) || void 0,
							onContextMenu: (t) => A.onContextMenu(t, j(e)),
							children: [
								k?.mode ? /* @__PURE__ */ (0, $.jsx)(r, { children: /* @__PURE__ */ (0, $.jsx)(y, {
									"data-table-selection": "",
									slot: null,
									"aria-label": X("catalog:javDiscovery.select", { code: e.code }),
									isSelected: k.selected.has(e.code),
									onChange: () => k.toggle(e)
								}) }) : null,
								P.map((t) => /* @__PURE__ */ (0, $.jsx)(r, { children: ue(t.id, e) }, t.id)),
								/* @__PURE__ */ (0, $.jsx)(r, { "data-table-space": "" })
							]
						}, e.id))
					})]
				})
			})
		]
	});
}
// src/react/jav/jav-releases.tsx
var si = `<div data-catalog-tier="performers" data-skeleton="tiers">${er("performer")}</div><div data-catalog-tier="studios">${er("studio")}</div>`;
function ci({ value: e }) {
	let t = wn(e);
	return /* @__PURE__ */ (0, $.jsx)("span", {
		"data-jav-taste-score": "",
		title: X("catalog:javScore.taste", { score: t.score }),
		children: /* @__PURE__ */ (0, $.jsx)(x, {
			color: t.color,
			children: t.label
		})
	});
}
var li = (e) => Rt(e).then((t) => (t.has_cover && bt(e, t), t.has_cover));
function ui({ readOnly: e, receipt: t, resource: n, query: r, navigate: i, clearText: a }) {
	let [o, s] = (0, Q.useState)(() => An(location.search)), c = (0, Q.useSyncExternalStore)(at().subscribe, () => Nn("jav-releases", 24));
	(0, Q.useEffect)(() => {
		new URLSearchParams(location.search).has("size") || o.size === c || (s((e) => ({
			...e,
			page: 1,
			size: c
		})), Z({ page: "" }));
	}, [o.size, c]), (0, Q.useEffect)(() => {
		r !== o.q && (s((e) => ({
			...e,
			q: r,
			page: 1
		})), Z({ page: "" }));
	}, [r, o.q]);
	let l = (e, t) => {
		let n = qn(o, e, t);
		s(n), Z({
			[e]: "",
			column_filters: n.column_filters || "",
			page: ""
		});
	}, p = (e, t) => {
		let n = En(o, e);
		l(e, n === void 0 ? [t] : tr(n, t, !mt(n, t)));
	}, m = (e) => {
		s((t) => ({
			...t,
			column_filters: e,
			page: 1
		})), Z({
			column_filters: e,
			page: ""
		});
	}, _ = (e, t) => m(Sr(Cn(o.column_filters), e, t)), v = (e) => {
		s((t) => ({
			...t,
			code: e,
			page: 1
		})), Z({
			code: e,
			page: ""
		});
	}, y = Cn(o.column_filters), b = (e, t) => ({
		active: !!y[e],
		shouldCloseOnInteractOutside: e === "release" ? hn : void 0,
		render: (n) => /* @__PURE__ */ (0, $.jsx)(Ze, {
			label: t,
			kind: ft[e],
			value: y[e],
			rangeQuery: e === "release" ? kn(o) : void 0,
			onChange: (t) => {
				_(e, t), n();
			}
		})
	}), x = (0, Q.useRef)(null), C = (0, Q.useRef)(null), ee = ({ pageIndex: e, pageSize: t }) => {
		let n = e + 1, r = t !== o.size;
		r && Mn("jav-releases", t), s((e) => ({
			...e,
			page: n,
			size: t
		})), Z({
			page: n > 1 ? String(n) : "",
			...r && { size: String(t) }
		}), A !== "list" && x.current?.scrollIntoView({ block: "start" });
	}, T = () => {
		s((e) => ({
			...e,
			performer: "",
			studio: "",
			tag: "",
			code: "",
			column_filters: "",
			q: "",
			page: 1
		})), Z({
			performer: "",
			studio: "",
			tag: "",
			code: "",
			column_filters: "",
			page: ""
		}), a();
	}, D = (e, t) => {
		s((n) => ({
			...n,
			sort: e,
			dir: t,
			seed: "",
			page: 1
		})), Z({
			sort: e === "release_date" ? "" : e,
			dir: t === "asc" ? "asc" : "",
			seed: "",
			page: ""
		});
	}, ne = () => {
		let e = Math.random().toString(36).slice(2, 10);
		s((t) => ({
			...t,
			sort: "random",
			dir: "desc",
			seed: e,
			page: 1
		})), Z({
			sort: "random",
			dir: "",
			seed: e,
			page: ""
		});
	};
	(0, Q.useEffect)(() => {
		let e = [...x.current?.querySelectorAll("[data-catalog-tier],[data-filter-row=\"bottom\"]") || []].map((e) => br(e, { drag: !0 }));
		return () => e.forEach((e) => e.destroy());
	}, []);
	let O = at();
	(0, Q.useSyncExternalStore)(O.subscribe, O.version, O.version);
	let k = Zt(), A = rr(), M = lt(Kt({
		active: !0,
		home: !1,
		portrait: !1
	})), N = ur({
		queryKey: jn(o),
		queryFn: ({ signal: e }) => Ht(o, e),
		placeholderData: rn,
		retry: !1,
		refetchOnWindowFocus: !1
	}), P = N.data?.metadata_job, re = (0, Q.useRef)(!1);
	re.current = P?.status === "running";
	let F = bn.getQueryData(E)?.metadata_job, oe = ur({
		queryKey: E,
		retry: !1,
		refetchOnWindowFocus: !1,
		enabled: P?.status === "running" || F?.status === "running",
		queryFn: ({ signal: e }) => Bt(e),
		refetchInterval: ln(() => re.current)
	}), le = oe.data && oe.dataUpdatedAt >= N.dataUpdatedAt ? oe.data.metadata_job : P, fe = le?.status === "running", pe = (0, Q.useRef)(!1);
	(0, Q.useEffect)(() => {
		pe.current && !fe && N.refetch(), pe.current = fe;
	}, [fe, N]);
	let ge = (0, Q.useRef)(""), ve = JSON.stringify([
		o.performer,
		o.studio,
		o.tag,
		o.column_filters,
		o.q,
		o.code,
		o.sort,
		o.dir,
		o.seed
	]), be = !N.isPlaceholderData && (N.data?.metadata_unread || 0) > 0 && !fe, I = nr(), Se = () => void I.run("start", async (e) => {
		let t = await yt("start", o, "", e);
		return await bn.cancelQueries({ queryKey: E }), t;
	}, (e) => bn.setQueryData(E, e));
	(0, Q.useEffect)(() => {
		be && !I.busy && ge.current !== ve && (ge.current = ve, Se());
	}, [
		be,
		ve,
		I.busy
	]);
	let Ce = nr(), we = (e) => {
		Ce.run(String(e.id), (t) => rt({ code: e.code }, t), () => {
			t(X("catalog:javWant.added")), Jt(), N.refetch();
		});
	}, L = N.data, R = (L?.facets.tags || []).map((e) => ({
		id: e.name,
		label: e.name,
		count: e.count,
		selected: Dn(o, "tag").includes(e.name)
	})), z = N.isPending || N.isPlaceholderData;
	Ar(z ? [] : L?.items || []);
	let Ee = z || fe && !R.length, B = L ? void 0 : N.error, V = kr(!z), H = !!(o.performer || o.studio || o.tag || o.column_filters || o.q || o.code), U = Math.max(1, Math.ceil((L?.total || 0) / o.size));
	(0, Q.useEffect)(() => {
		!L || N.isPlaceholderData || o.page <= U || (s((e) => ({
			...e,
			page: U
		})), Z({ page: U > 1 ? String(U) : "" }));
	}, [
		L,
		N.isPlaceholderData,
		o.page,
		U
	]);
	let W = !z && !N.error && !L?.items.length ? /* @__PURE__ */ (0, $.jsx)(ie, {
		icon: f,
		title: X(H ? "catalog:javReleases.noMatches" : "catalog:javReleases.emptyTitle"),
		actions: H ? /* @__PURE__ */ (0, $.jsx)(u, {
			size: "small",
			onClick: T,
			children: X("catalog:shared.clearFilters")
		}) : /* @__PURE__ */ (0, $.jsx)(d, {
			size: "small",
			href: "/subscriptions?tab=add",
			children: X("catalog:javReleases.addSubscription")
		}),
		children: X(H ? "catalog:javReleases.clearFiltersHint" : "catalog:javReleases.emptyHint")
	}) : null;
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		ref: x,
		"aria-label": X("catalog:entityHero.subscribeNewReleases"),
		"aria-busy": z || N.isFetching,
		className: "flex min-w-0 scroll-mt-24 flex-col gap-4",
		children: [
			z ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-catalog-tiers": "",
				className: me,
				"aria-busy": "true",
				dangerouslySetInnerHTML: { __html: si }
			}) : null,
			L && (L.facets.performers.length || L.facets.studios.length) ? /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-catalog-tiers": "",
				"data-release-tiers": "",
				className: me,
				children: [L.facets.performers.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					"data-catalog-tier": "performers",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByActress"),
					children: L.facets.performers.map((e) => /* @__PURE__ */ (0, $.jsx)(Wr, {
						person: e,
						count: e.count,
						pressed: Dn(o, "performer").includes(e.name),
						onClick: () => p("performer", e.name)
					}, e.name))
				}) : null, L.facets.studios.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					"data-catalog-tier": "studios",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByLabel"),
					children: L.facets.studios.map((e) => /* @__PURE__ */ (0, $.jsx)(Kr, {
						studio: e,
						count: e.count,
						pressed: Dn(o, "studio").includes(e.name),
						onClick: () => p("studio", e.name)
					}, e.name))
				}) : null]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(ce, {
				label: X("catalog:javReleases.filtersLabel"),
				topLabel: X("catalog:catalogFilter.viewsAndTags"),
				attrs: {
					"data-filter-frame": "",
					"data-jav-filter": "",
					"data-catalog-frame": ""
				},
				busy: z,
				topClassName: "gap-1.5 overflow-visible",
				bottomClassName: "min-h-12",
				top: Ee || R.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					"data-catalog-scroll": "",
					children: Ee ? /* @__PURE__ */ (0, $.jsx)("div", {
						"data-filter-tag-strip": "",
						"data-skeleton": ye,
						"data-loading": "",
						"aria-hidden": !0,
						dangerouslySetInnerHTML: { __html: en() }
					}) : /* @__PURE__ */ (0, $.jsx)(ue, {
						choices: R,
						onSelect: (e) => p("tag", e)
					})
				}) : null,
				bottom: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					/* @__PURE__ */ (0, $.jsx)("span", {
						"data-catalog-readout": "",
						children: z ? /* @__PURE__ */ (0, $.jsx)("span", {
							"data-skeleton": "count",
							"aria-hidden": !0,
							className: "relative inline-block h-3.5 w-37.5 rounded-md align-middle skeleton-sheen"
						}) : H ? X("catalog:javReleases.matchedCount", {
							matched: L?.total || 0,
							count: L?.candidate_total || 0
						}) : X("catalog:countLabel.works", { count: L?.total || 0 })
					}),
					A !== "list" && /* @__PURE__ */ (0, $.jsx)(xe, { tab: "releases" }),
					H ? /* @__PURE__ */ (0, $.jsx)(ae, {
						onPress: T,
						children: X("catalog:shared.clearFilters")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(de, {
						tools: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(Ue, {
							onPress: ne,
							busy: o.sort === "random" && N.isFetching
						}), /* @__PURE__ */ (0, $.jsx)(g, { cardLayout: /* @__PURE__ */ (0, $.jsx)(Re, {
							label: X("catalog:entityFilter.javCardLayout"),
							value: k,
							options: he,
							onChange: Yn
						}) })] }),
						fields: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
							/* @__PURE__ */ (0, $.jsx)(se, {
								id: "jav-release-performers",
								orderKey: "performer",
								label: X("catalog:shared.performers"),
								pending: z,
								error: B,
								withAvatar: !0,
								choices: (L?.facets.performers || []).map((e) => ({
									id: e.name,
									label: e.name,
									count: e.count,
									selected: Dn(o, "performer").includes(e.name),
									leading: /* @__PURE__ */ (0, $.jsx)(S, { person: e })
								})),
								onSelect: (e) => p("performer", e),
								active: En(o, "performer") !== void 0,
								onClear: En(o, "performer") === void 0 ? void 0 : () => l("performer", void 0)
							}),
							/* @__PURE__ */ (0, $.jsx)(se, {
								id: "jav-release-studios",
								orderKey: "studio",
								label: X("catalog:shared.label"),
								pending: z,
								error: B,
								withAvatar: !0,
								choices: (L?.facets.studios || []).map((e) => ({
									id: e.name,
									label: e.name,
									count: e.count,
									selected: Dn(o, "studio").includes(e.name),
									leading: /* @__PURE__ */ (0, $.jsx)(w, { studio: e })
								})),
								onSelect: (e) => p("studio", e),
								active: En(o, "studio") !== void 0,
								onClear: En(o, "studio") === void 0 ? void 0 : () => l("studio", void 0)
							}),
							/* @__PURE__ */ (0, $.jsx)(se, {
								id: "jav-release-tags",
								orderKey: "tags",
								label: X("catalog:shared.tags"),
								pending: Ee,
								error: B,
								choices: R,
								onSelect: (e) => p("tag", e),
								active: En(o, "tag") !== void 0,
								onClear: En(o, "tag") === void 0 ? void 0 : () => l("tag", void 0)
							})
						] }),
						sorts: /* @__PURE__ */ (0, $.jsx)(Ge, {
							group: "releases",
							sorts: je.map(([e, t, n]) => ({
								key: e,
								label: t,
								ariaLabel: n,
								pressed: e === o.sort,
								dir: o.dir
							})),
							onSort: (e, t) => D(e, t),
							filters: {
								release_date: b("release", X("catalog:catalogList.releaseDate")),
								duration: b("dur", X("catalog:catalogList.duration")),
								source_score: b("score", X("catalog:javSort.siteRating")),
								taste: b("taste", X("catalog:javSort.taste")),
								code: {
									active: !!o.code,
									render: (e) => /* @__PURE__ */ (0, $.jsx)(ni, {
										value: o.code || "",
										onChange: (t) => {
											v(t), e();
										}
									})
								}
							}
						})
					})
				] })
			}),
			A === "cards" && o.column_filters ? /* @__PURE__ */ (0, $.jsx)(h, {
				encoded: o.column_filters,
				columns: [...On, {
					id: "taste",
					label: X("catalog:javSort.taste")
				}],
				onChange: m
			}) : null,
			z && A === "cards" ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("catalog:javReleases.loading"),
				dangerouslySetInnerHTML: { __html: Yt("discover", k) }
			}) : null,
			N.error ? /* @__PURE__ */ (0, $.jsx)(Oe, {
				titleKey: "catalog:javReleases.failed",
				query: N
			}) : null,
			be && I.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				title: /* @__PURE__ */ (0, $.jsx)("span", {
					"data-copy-key": "catalog.javMetadata.requestFailed",
					children: X("catalog:javMetadata.requestFailed")
				}),
				action: /* @__PURE__ */ (0, $.jsx)(u, {
					variant: "secondary",
					size: "small",
					disabled: !!I.busy,
					onClick: Se,
					children: X("catalog:shared.retryNow")
				}),
				children: I.error
			}) : null,
			fe && le ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-jav-metadata": "",
				className: "min-w-0",
				children: /* @__PURE__ */ (0, $.jsx)(Qe, {
					kind: nt("jav-discovery-metadata"),
					label: X("catalog:javMetadata.loadingProgress", {
						completed: le.completed,
						count: le.total
					}),
					value: le.completed,
					total: le.total
				})
			}) : null,
			e || z ? null : /* @__PURE__ */ (0, $.jsx)(te, {
				scope: X("catalog:javReleases.coverQueueScope"),
				fetchOne: li,
				codes: (L?.items || []).filter((e) => e.cover_state === "queued" && !e.cover_url).map((e) => e.code),
				settled: (e, n) => {
					t(e === n ? X("catalog:javReleases.coversFetched", { count: n }) : X("catalog:javReleases.coversPartial", {
						got: e,
						count: n
					})), N.refetch();
				}
			}),
			A === "cards" && W,
			Ce.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				children: Ce.error
			}) : null,
			A === "list" ? z || L ? /* @__PURE__ */ (0, $.jsx)(oi, {
				empty: W,
				items: L?.items || [],
				waiting: z,
				filters: o,
				tableTop: C,
				selecting: !N.isPlaceholderData,
				studios: L?.facets.studios || [],
				javImage: O.value.javImage,
				readOnly: e,
				navigate: i,
				facets: L?.facets,
				onFilter: l,
				onRange: _,
				onTag: (e) => p("tag", e),
				onSort: D,
				wanting: (e) => Ce.busy === String(e.id),
				onWant: we,
				onResource: (e) => n(Xr(e))
			}) : null : z ? null : /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-grid": "",
				className: _e,
				style: { "--card-ratio": M },
				...V,
				children: (L?.items || []).map((t) => /* @__PURE__ */ (0, $.jsx)($r, {
					item: t,
					layout: k,
					javImage: O.value.javImage,
					readOnly: e,
					navigate: i,
					tag: Dn(o, "tag"),
					onTag: (e) => p("tag", e),
					wanting: Ce.busy === String(t.id),
					onWant: () => we(t),
					onResource: () => n(Xr(t)),
					badge: o.sort === "taste" || y.taste ? /* @__PURE__ */ (0, $.jsx)(ci, { value: t.taste_score }) : void 0
				}, t.id))
			}),
			L && !z ? /* @__PURE__ */ (0, $.jsx)(j, {
				label: X("catalog:javTabs.newReleases"),
				total: L.total,
				pagination: {
					pageIndex: o.page - 1,
					pageSize: o.size
				},
				onChange: ee,
				scrollTarget: A === "list" ? C : void 0,
				stickyHeader: () => x.current?.querySelector("[data-filter-frame]") ?? null,
				unit: X("catalog:catalogList.footerUnit"),
				pageUnit: X("catalog:catalogList.footerPageUnit"),
				pageSizes: G
			}) : null
		]
	});
}
// src/react/jav/online-catalog-table.tsx
var di = Zn({
	rowSortingFeature: Hn,
	rowSelectionFeature: Vn,
	columnVisibilityFeature: ht,
	columnOrderingFeature: dt
}), fi = [{
	id: "select",
	label: X("catalog:javReleases.selectVideos"),
	width: 44,
	min: 44,
	max: 44,
	required: !0
}, ...dn], pi = X("catalog:javTabs.online");
function mi({ items: a, waiting: o, javImage: s, maker: l, genres: u, sorting: d, headers: f, empty: p, onSort: h, onFilter: g, onStudio: _, onTag: v }) {
	let x = Or(), S = !!x?.mode, C = !o && a.some((e) => e.code), w = hr(B, fi, V), ee = (0, Q.useMemo)(() => {
		let e = Et();
		return e.columns(fi.map((t) => e.accessor((e) => {
			switch (t.id) {
				case "release": return e.release_date;
				case "dur": return e.duration;
				case "code": return e.code;
				default: return;
			}
		}, {
			id: t.id,
			header: t.label,
			enableSorting: z.some(([e]) => e === t.id)
		})));
	}, []), T = mr({
		features: di,
		columns: ee,
		data: a,
		getRowId: (e) => e.catalogId,
		manualSorting: !0,
		state: {
			sorting: [{
				id: d.sort,
				desc: d.dir === "desc"
			}],
			rowSelection: Object.fromEntries(a.filter((e) => e.code && x?.selected.has(e.code)).map((e) => [e.catalogId, !0])),
			columnOrder: w.columnOrder,
			columnVisibility: {
				...w.visibility,
				select: S
			}
		},
		onSortingChange: (e) => {
			let t = [{
				id: d.sort,
				desc: d.dir === "desc"
			}], [n] = typeof e == "function" ? e(t) : e, r = z.find(([e]) => e === n?.id)?.[0];
			r && n && h(r, n.desc ? "desc" : "asc");
		}
	}), te = T.getHeaderGroups()[0].headers, E = (e, t) => {
		switch (e) {
			case "select": return t.code ? /* @__PURE__ */ (0, $.jsx)(y, {
				"data-table-selection": "",
				slot: null,
				"aria-label": X("catalog:javDiscovery.select", { code: t.code }),
				isSelected: x?.selected.has(t.code),
				onChange: () => x?.toggle(t)
			}) : null;
			case "name": {
				let e = Dt(t, "small", s), n = t.code ? `/works/${encodeURIComponent(t.code)}` : t.link, r = t.code ? {} : {
					target: "_blank",
					rel: "noopener noreferrer"
				}, i = (e) => {
					t.code && x && (S || qt(e)) && (e.preventDefault(), x.toggle(t, e.shiftKey));
				};
				return /* @__PURE__ */ (0, $.jsxs)("div", {
					"data-list-identity": "",
					children: [/* @__PURE__ */ (0, $.jsx)("a", {
						"data-list-open": "",
						href: n,
						onClick: i,
						tabIndex: -1,
						"aria-hidden": !0,
						...r,
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-list-picture": "",
							children: e ? /* @__PURE__ */ (0, $.jsx)(c, {
								artwork: {
									kind: "cover",
									html: e
								},
								relayout: (e) => Tn(e, "small")
							}) : /* @__PURE__ */ (0, $.jsx)("span", { children: X("catalog:shared.noCover") })
						})
					}), /* @__PURE__ */ (0, $.jsx)("span", {
						"data-list-text": "",
						children: /* @__PURE__ */ (0, $.jsxs)("a", {
							"data-list-work-link": "",
							href: n,
							onClick: i,
							title: t.code ? `${t.code} · ${t.title}` : t.title,
							...r,
							children: [t.code ? /* @__PURE__ */ (0, $.jsx)("span", {
								"data-list-code": "",
								className: "text-body-2-regular text-text-primary",
								children: t.code
							}) : null, /* @__PURE__ */ (0, $.jsx)("span", {
								"data-list-name": "",
								"data-external-link-label": t.code ? void 0 : "",
								lang: $n(t.title),
								children: t.title
							})]
						})
					})]
				});
			}
			case "people": {
				let e = Ot(t.performer_refs, t.performers), n = e[0];
				if (!n) return "—";
				let r = Y(n);
				return /* @__PURE__ */ (0, $.jsx)(we, {
					avatar: /* @__PURE__ */ (0, $.jsx)(Vr, { item: t }),
					cast: /* @__PURE__ */ (0, $.jsx)(m, {
						people: e,
						code: t.code,
						subscribe: !0,
						onFilter: g
					}),
					children: /* @__PURE__ */ (0, $.jsx)(Br, {
						person: n,
						name: r,
						title: n.name,
						onFilter: g
					})
				});
			}
			case "studio": {
				let e = t.studioOption;
				return e ? /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex min-w-0 items-center gap-1",
					children: [/* @__PURE__ */ (0, $.jsx)("button", {
						type: "button",
						"data-inline-action": "",
						className: "min-w-0 max-w-full cursor-pointer",
						"aria-pressed": l === e.id,
						onClick: () => _(e.id),
						children: /* @__PURE__ */ (0, $.jsx)(qr, {
							name: t.studio,
							studio: e
						})
					}), /* @__PURE__ */ (0, $.jsx)(Yr, { studio: e })]
				}) : "—";
			}
			case "tags": return t.tagOptions.length ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-tags": "",
				"data-list-tags": "",
				children: t.tagOptions.map((e) => /* @__PURE__ */ (0, $.jsx)("button", {
					type: "button",
					"data-media-tag": "",
					"aria-pressed": u.includes(e.id),
					onClick: () => v(e.id),
					children: e.name
				}, e.id))
			}) : "—";
			case "release": return /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-1",
				children: [t.release_date ? /* @__PURE__ */ (0, $.jsx)("time", {
					dateTime: t.release_date,
					children: t.release_date
				}) : "—", t.preOrder ? /* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-caption-1-regular text-text-secondary",
					children: X("catalog:javOnline.preOrder")
				}) : null]
			});
			case "dur": return Gt(t.duration) || "—";
			case "code": return t.code || "—";
			default: return /* @__PURE__ */ (0, $.jsx)(Ce, {
				href: t.link,
				target: "_blank",
				rel: "noopener noreferrer",
				title: t.link,
				size: "small",
				trailingIcon: q,
				children: /* @__PURE__ */ (0, $.jsx)(We, {
					site: "dmm",
					label: "DMM"
				})
			});
		}
	};
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"data-catalog-view-mode": "list",
		"data-table-surface": "",
		"data-catalog-table": "",
		"data-release-table": "",
		"data-online-catalog-table": "",
		className: "flex min-w-0 flex-col gap-4",
		children: [/* @__PURE__ */ (0, $.jsx)(I, {
			tab: "online",
			children: /* @__PURE__ */ (0, $.jsx)(Je, {
				preferences: w,
				label: pi
			})
		}), /* @__PURE__ */ (0, $.jsx)(M, {
			follow: !0,
			preferences: w,
			rectangleSelecting: S,
			onRectangle: C ? x?.selectRectangle : void 0,
			onRowClick: C && x ? (e, t) => {
				if (!S && !qt(t)) return;
				let n = T.getRow(e)?.original;
				n?.code && x.toggle(n, t.shiftKey);
			} : void 0,
			children: /* @__PURE__ */ (0, $.jsxs)(qe, {
				"aria-label": pi,
				sortDescriptor: {
					column: d.sort,
					direction: d.dir === "asc" ? "ascending" : "descending"
				},
				onSortChange: (e) => T.setSorting([{
					id: String(e.column),
					desc: e.direction === "descending"
				}]),
				children: [/* @__PURE__ */ (0, $.jsxs)(i, { children: [te.map((e) => {
					let n = e.id;
					return n === "select" ? /* @__PURE__ */ (0, $.jsx)(t, {
						id: n,
						"aria-label": X("catalog:javReleases.selectVideos"),
						...w.columnProps(n),
						children: /* @__PURE__ */ (0, $.jsx)(y, {
							"data-table-selection": "",
							slot: null,
							"aria-label": X("catalog:catalogList.selectAllOnPage"),
							isSelected: x?.all,
							isIndeterminate: x?.mixed,
							isDisabled: !C,
							onChange: x?.selectPage
						})
					}, n) : /* @__PURE__ */ (0, $.jsx)(t, {
						id: n,
						isRowHeader: n === "name",
						allowsSorting: e.column.getCanSort(),
						...w.columnProps(n),
						children: ({ sortDirection: t }) => /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("span", {
							className: "flex items-center gap-0.5",
							children: [f[n] ?? Wt(e.column.columnDef.header, e.getContext()), e.column.getCanSort() ? /* @__PURE__ */ (0, $.jsx)("span", {
								"data-sort-indicator": !0,
								"data-direction": t || void 0,
								children: /* @__PURE__ */ (0, $.jsx)(b, {})
							}) : null]
						}), /* @__PURE__ */ (0, $.jsx)(K, {
							preferences: w,
							id: n
						})] })
					}, n);
				}), /* @__PURE__ */ (0, $.jsx)(t, {
					id: "remaining-space",
					"aria-label": X("catalog:catalogList.rowSpacer"),
					"data-table-space": "",
					width: w.spaceWidth,
					minWidth: 0
				})] }), /* @__PURE__ */ (0, $.jsx)(e, {
					renderEmptyState: () => p,
					children: o ? Array.from({ length: 6 }, (e, t) => /* @__PURE__ */ (0, $.jsxs)(n, {
						id: `skeleton-${t}`,
						"data-list-skeleton-row": "",
						"aria-hidden": "true",
						children: [te.map((e) => /* @__PURE__ */ (0, $.jsx)(r, { children: e.id === "select" ? null : /* @__PURE__ */ (0, $.jsx)("span", { dangerouslySetInnerHTML: { __html: ut(e.id, !0) } }) }, e.id)), /* @__PURE__ */ (0, $.jsx)(r, { "data-table-space": "" })]
					}, t)) : T.getRowModel().rows.map((e) => /* @__PURE__ */ (0, $.jsxs)(n, {
						id: e.id,
						"data-catalog-row": "",
						"data-release-row": "",
						"data-rectangle-key": e.original.code || void 0,
						"data-rectangle-disabled": !e.original.code || void 0,
						"data-board-selected": e.getIsSelected() || void 0,
						children: [e.getVisibleCells().map((t) => /* @__PURE__ */ (0, $.jsx)(r, { children: E(t.column.id, e.original) }, t.id)), /* @__PURE__ */ (0, $.jsx)(r, { "data-table-space": "" })]
					}, e.id))
				})]
			})
		})]
	});
}
// src/react/jav/online-catalog.tsx
var hi = sn(["performer"]), gi = [];
async function _i(e, t) {
	let n = !1, r = (await Promise.all(e.items.map(async (e) => {
		if (!e.cover_url) return null;
		try {
			let n = await fetch(e.cover_url, {
				method: "HEAD",
				signal: t
			});
			if (n.ok && n.headers.get("content-type")?.startsWith("image/")) return e;
			if (n.status === 404 || n.status === 410) return null;
		} catch (e) {
			if (t.aborted) throw e;
		}
		return n = !0, null;
	}))).filter((e) => e !== null);
	return {
		...e,
		items: r,
		coverUnverified: n,
		coverOmitted: r.length < e.items.length
	};
}
function vi() {
	let e = new URLSearchParams(location.search);
	return {
		performer: e.get("performer") || "",
		actress: e.get("actress") || "",
		date: e.get("date") || "",
		maker: e.get("maker") || "",
		genre: e.get("genre") || "",
		page: Math.max(1, Math.floor(Number(e.get("page"))) || 1)
	};
}
var yi = ["release", "dur"], bi = new Intl.Collator(void 0, {
	numeric: !0,
	sensitivity: "base"
});
function xi(e, { sort: t, dir: n }) {
	if (t === "release" && n === "desc") return e;
	let r = (e) => t === "dur" ? e.duration : t === "code" ? e.code : e.date;
	return [...e].sort((e, t) => {
		let i = r(e), a = r(t);
		if (!i || !a) return Number(!i) - Number(!a);
		let o = typeof i == "number" && typeof a == "number" ? i - a : bi.compare(String(i), String(a));
		return n === "asc" ? o : -o;
	});
}
function Si(e) {
	return e ? e.split(",") : [];
}
function Ci(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = n.get(r.name);
		(!e || !t.includes(e.id) && t.includes(r.id)) && n.set(r.name, r);
	}
	return [...n.values()];
}
function wi({ filters: e, data: t, people: n, selected: r, personLabel: i, pending: a, error: o, go: s, close: c }) {
	let [l, d] = (0, Q.useState)(i), f = ir("online-performer", l, hi), p = (t, n) => {
		s({
			...e,
			performer: t,
			actress: n,
			page: 1
		}), c();
	};
	return /* @__PURE__ */ (0, $.jsxs)(R, {
		"aria-label": X("follow:addJavFeed.actressName"),
		className: "py-3 outline-none",
		children: [/* @__PURE__ */ (0, $.jsxs)("form", {
			className: "flex flex-col gap-3 px-3",
			onSubmit: (t) => {
				t.preventDefault();
				let n = l.trim();
				n === i ? p(e.performer, r) : p(n, "");
			},
			"data-copy-interact": "",
			children: [
				/* @__PURE__ */ (0, $.jsx)(pe, {
					size: "small",
					label: X("follow:addJavFeed.actressName"),
					value: l,
					onChange: d,
					maxLength: 120,
					ref: f.bind
				}),
				f.list,
				!a && t && t.performer_options.length > 1 ? /* @__PURE__ */ (0, $.jsx)(ze, {
					size: "sm",
					"aria-label": X("catalog:javOnline.performerPage"),
					prefix: X("catalog:javOnline.performerPage"),
					selectedKey: t.selected_actress,
					onSelectionChange: (t) => {
						t !== null && p(e.performer, String(t));
					},
					children: t.performer_options.map((e) => /* @__PURE__ */ (0, $.jsx)(Be, {
						id: e.id,
						children: Y({
							...e,
							id: e.entity_id,
							dmm_id: e.id
						})
					}, e.id))
				}) : null,
				/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex justify-end gap-2",
					children: [e.performer || e.actress ? /* @__PURE__ */ (0, $.jsx)(u, {
						size: "small",
						variant: "ghost",
						type: "button",
						onClick: () => p("", ""),
						children: X("catalog:rangeFilter.clear")
					}) : null, /* @__PURE__ */ (0, $.jsx)(u, {
						size: "small",
						type: "submit",
						children: X("follow:shared.search")
					})]
				})
			]
		}), a || n.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
			className: "mt-2",
			children: [/* @__PURE__ */ (0, $.jsx)("p", {
				className: "mb-1 px-3 text-caption-1-regular text-text-secondary",
				children: X("catalog:javOnline.facetScope")
			}), /* @__PURE__ */ (0, $.jsx)(oe, {
				pending: a,
				withAvatar: !0,
				choices: n.map(({ id: e, value: t, count: n }) => ({
					id: e,
					count: n,
					label: Y(t),
					searchTerms: [
						t.name,
						t.source_name || "",
						t.source_zh_cn || ""
					],
					selected: e === r,
					leading: /* @__PURE__ */ (0, $.jsx)(S, { person: t })
				})),
				onSelect: (e) => {
					let t = n.find((t) => t.id === e)?.value;
					t && p(e === r ? "" : t.source_name || t.name, e === r ? "" : e);
				}
			})]
		}) : o ? /* @__PURE__ */ (0, $.jsx)("div", {
			className: "px-3 pt-2",
			children: /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				children: Lt(o)
			})
		}) : null]
	});
}
function Ti({ navigate: e, query: t = "" }) {
	let n = or(), [r, i] = (0, Q.useState)(vi), [o, s] = (0, Q.useState)(fn), [c, l] = (0, Q.useState)(() => new URLSearchParams(location.search).get("code") || ""), [d, f] = (0, Q.useState)(() => {
		let { release: e, dur: t } = Cn(new URLSearchParams(location.search).get("column_filters") || void 0);
		return {
			release: e,
			dur: t
		};
	}), [p, m] = (0, Q.useState)(pn), [h, _] = (0, Q.useState)({}), [v, y] = (0, Q.useState)(""), b = at();
	(0, Q.useSyncExternalStore)(b.subscribe, b.version, b.version);
	let S = rr(), T = Zt(), te = lt(Kt({
		active: !0,
		home: !1,
		portrait: !1
	})), E = X("catalog:javTabs.online"), D = X("catalog:shared.performers"), ne = X("catalog:shared.label"), O = X("catalog:shared.tags"), k = X("catalog:catalogList.releaseDate"), A = dr(), j = ur({
		queryKey: ["jav-catalog", r],
		retry: !1,
		refetchOnWindowFocus: !1,
		staleTime: 3e5,
		placeholderData: rn,
		queryFn: async ({ signal: e }) => _i(await it(`/api/jav/catalog?${new URLSearchParams({
			...r,
			page: String(r.page)
		})}`, e), e)
	}), M = j.isPending || j.isPlaceholderData, N = j.isPending, P = j.data ? void 0 : j.error;
	(0, Q.useEffect)(() => {
		let e = j.data;
		if (M || !e || e.page === r.page) return;
		let t = {
			...r,
			page: e.page
		};
		A.setQueryData(["jav-catalog", t], e), i(t), Z({ page: e.page > 1 ? String(e.page) : "" });
	}, [
		r,
		j.data,
		A,
		M
	]);
	let F = (e, t = {}) => {
		i(e), Z({
			...e,
			...t,
			page: e.page > 1 ? String(e.page) : ""
		});
	}, ae = (e, t) => {
		s({
			sort: e,
			dir: t
		}), Z({
			sort: e === "release" ? "" : e,
			dir: t === "asc" ? "asc" : ""
		});
	}, oe = cr(), le = cr(), fe = cr(), pe = (0, Q.useRef)(null), ge = (0, Q.useRef)(null), ve = sr(p), be = (e) => {
		m(e), Z({ status: e === "all" ? "" : e });
	}, I = !!(r.performer || r.actress), Se = I ? "online-performer" : r.maker ? "online-studio" : r.genre ? "online-tags" : "", Ce = v || Se, we = gr(ge, pe, "[data-glide-anchor]", Ce), L = (e) => ({
		anchor: Ce === e,
		onPointerEnter: we.hover,
		onOpenChange: (t) => y((n) => t ? e : n === e ? "" : n)
	}), R = r.actress || (M ? "" : j.data?.selected_actress || ""), B = j.data?.items ?? gi, V = (0, Q.useMemo)(() => {
		let e = t.toLocaleLowerCase();
		return e ? B.filter((t) => [
			t.code,
			t.title,
			t.studio?.name,
			t.studio?.source_name,
			...t.people.flatMap((e) => [
				e.name,
				e.source_name,
				e.source_zh_cn,
				Y(e)
			]),
			...t.tags.flatMap((e) => [e.name, e.source_name])
		].join(" ").toLocaleLowerCase().includes(e)) : B;
	}, [
		B,
		t,
		n
	]), H = Si(r.genre), U = Ur(V, (e) => e.people, (e) => e.dmm_id, [R]), De = Ur(V, (e) => e.studio ? [e.studio] : [], (e) => e.id, [r.maker]), Oe = Ur(V, (e) => e.tags, (e) => e.id, H), ke = /* @__PURE__ */ new Map();
	for (let { value: e } of Oe) ke.set(e.name, (ke.get(e.name) || 0) + 1);
	let Ae = Oe.map(({ id: e, value: t, count: n }) => ({
		id: e,
		label: t.name,
		searchTerms: [t.source_name],
		count: n,
		selected: H.includes(e),
		content: (ke.get(t.name) || 0) > 1 && t.source_name !== t.name ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [t.name, /* @__PURE__ */ (0, $.jsx)("span", {
			className: "ml-2 text-caption-1-regular text-text-secondary",
			children: t.source_name
		})] }) : void 0
	})), G = new Set(Ci(Oe.map(({ value: e }) => e), H).map((e) => e.id)), je = Ae.filter((e) => G.has(e.id)), Me = U.find((e) => e.id === R)?.value, Ne = j.data?.performer_options.find((e) => e.id === R), Pe = Me ? Y(Me) : Ne ? Y({
		...Ne,
		id: Ne.entity_id,
		dmm_id: Ne.id
	}) : Nt(r.performer || R), Fe = De.find((e) => e.id === r.maker)?.value.name || h[`studio:${r.maker}`] || r.maker, Ie = (e) => Oe.find((t) => t.id === e)?.value.name || h[`tag:${e}`] || e, Le = (e) => {
		let t = e.dmm_id === R;
		F({
			...r,
			performer: t ? "" : e.source_name || e.name,
			actress: t ? "" : e.dmm_id || "",
			page: 1
		});
	}, ze = (e) => {
		let t = De.find((t) => t.id === e)?.value;
		t && _((n) => ({
			...n,
			[`studio:${e}`]: t.name
		})), F({
			...r,
			maker: e === r.maker ? "" : e,
			page: 1
		});
	}, Be = (e) => {
		let t = H.includes(e);
		e && !t && _((t) => ({
			...t,
			[`tag:${e}`]: Ie(e)
		}));
		let n = e ? t ? H.filter((t) => t !== e) : [...H, e] : [];
		F({
			...r,
			genre: n.join(","),
			page: 1
		});
	}, Ve = r.date ? { range: {
		min: r.date,
		max: r.date
	} } : d.release, He = (e, t) => {
		f(e);
		let n = { column_filters: Sr({ release: e.release }, "dur", e.dur) };
		t ? F(t, n) : Z(n);
	}, Ue = (e, t) => {
		let n = e === "release" && t?.range.min === t?.range.max ? String(t?.range.min || "") : "";
		He({
			...d,
			[e]: n ? void 0 : t
		}, e === "release" && n !== r.date ? {
			...r,
			date: n,
			page: 1
		} : void 0);
	}, We = (e) => {
		l(e), Z({ code: e });
	}, Ke = (e, t) => /* @__PURE__ */ (0, $.jsx)(C, {
		id: e,
		orderKey: "performer",
		label: D,
		active: I,
		toolbar: t,
		view: t ? L(e) : void 0,
		children: (e) => /* @__PURE__ */ (0, $.jsx)(wi, {
			filters: r,
			data: j.data,
			people: U,
			selected: R,
			personLabel: Pe,
			pending: M,
			error: P,
			go: F,
			close: e
		})
	}), qe = (e, t) => /* @__PURE__ */ (0, $.jsx)(se, {
		id: e,
		orderKey: "studio",
		toolbar: t,
		view: t ? L(e) : void 0,
		label: ne,
		active: !!r.maker,
		hint: X("catalog:javOnline.facetScope"),
		onSelect: ze,
		onClear: r.maker ? () => ze("") : void 0,
		pending: M,
		error: P,
		withAvatar: !0,
		choices: De.map(({ id: e, value: t, count: n }) => ({
			id: e,
			label: t.name,
			searchTerms: [t.source_name],
			count: n,
			selected: e === r.maker,
			leading: /* @__PURE__ */ (0, $.jsx)(w, { studio: t })
		}))
	}), Je = (e, t) => /* @__PURE__ */ (0, $.jsx)(se, {
		id: e,
		orderKey: "tags",
		toolbar: t,
		view: t ? L(e) : void 0,
		label: O,
		active: !!r.genre,
		hint: X("catalog:javOnline.facetScope"),
		onSelect: Be,
		onClear: H.length ? () => Be("") : void 0,
		pending: M,
		error: P,
		choices: Ae
	}), Ye = (e) => {
		e === "performer" ? F({
			...r,
			performer: "",
			actress: "",
			page: 1
		}) : e === "maker" ? F({
			...r,
			maker: "",
			page: 1
		}) : e === "release" || e === "dur" ? Ue(e, void 0) : e === "code" && We("");
	}, K = [];
	I && K.push({
		kind: "clear",
		key: "performer",
		label: `${D} ${Pe}`
	}), r.maker && K.push({
		kind: "clear",
		key: "maker",
		label: `${ne} ${Fe}`
	});
	for (let e of yi) {
		let t = e === "release" ? Ve : d.dur;
		t && K.push({
			kind: "clear",
			key: e,
			label: `${e === "release" ? k : X("catalog:catalogList.duration")} ${pt(ft[e], t.range)}`
		});
	}
	c && K.push({
		kind: "clear",
		key: "code",
		label: `${X("catalog:shared.code")} ${c}`
	});
	for (let e of H) K.push({
		kind: "untag",
		key: e,
		label: Ie(e)
	});
	let Qe = p !== "all" || !!(c || d.dur || !r.date && d.release), $e = (0, Q.useMemo)(() => M ? [] : xi(Qe ? V.filter((e) => (p === "all" || e.pre_order === (p === "preOrder")) && (!c || ti(e.code, c)) && (r.date || !d.release || xr("date", d.release.range, e.date)) && (!d.dur || xr("duration", d.dur.range, e.duration))) : V, o).map((e, t) => {
		let n = Ci(e.tags, Si(r.genre));
		return {
			id: t + 1,
			catalogId: e.id,
			code: e.code,
			title: e.title,
			performer_refs: e.people,
			performers: "",
			studio: e.studio?.name || "",
			studio_ref: e.studio || void 0,
			studioOption: e.studio,
			tagOptions: n,
			tags: n.map((e) => e.name),
			duration: e.duration,
			release_date: e.date,
			link: e.url,
			cover_url: e.cover_url,
			online_cover_url: e.cover_url,
			has_cover: !1,
			wanted: !1,
			preOrder: e.pre_order
		};
	}), [
		M,
		Qe,
		V,
		p,
		c,
		r.date,
		r.genre,
		d.release,
		d.dur,
		o
	]), et = (0, Q.useMemo)(() => $e.filter((e) => e.code), [$e]);
	Ar(et);
	let q = kr(!M && et.length > 0), tt = o.sort !== "release" || o.dir === "asc", nt = S === "list" && (M || !!j.data), rt = j.data && !M && !$e.length && !j.error && !j.data.coverUnverified ? /* @__PURE__ */ (0, $.jsx)(ie, {
		icon: re,
		title: X(V.length || t ? "catalog:javOnline.noPageMatches" : j.data.total ? "catalog:javOnline.noCoveredWorks" : "catalog:javOnline.noMatches"),
		actions: V.length || t ? /* @__PURE__ */ (0, $.jsx)(u, {
			size: "small",
			onClick: () => {
				m("all"), l(""), f({
					release: void 0,
					dur: void 0
				}), Z({
					q: "",
					status: "",
					code: "",
					column_filters: ""
				});
			},
			children: X("catalog:shared.clearFilters")
		}) : null,
		children: null
	}) : null;
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		"aria-label": E,
		"aria-busy": M,
		className: "flex min-w-0 flex-col gap-4",
		children: [
			N ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "contents",
				dangerouslySetInnerHTML: { __html: Xt() }
			}) : U.length || De.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-catalog-tiers": "",
				className: me,
				children: [U.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: oe,
					"data-catalog-tier": "performers",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByActress"),
					children: U.map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(Wr, {
						person: t,
						count: n,
						pressed: e === R,
						onClick: () => Le(t)
					}, e))
				}) : null, De.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: le,
					"data-catalog-tier": "studios",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByLabel"),
					children: De.map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(Kr, {
						studio: t,
						count: n,
						pressed: e === r.maker,
						onClick: () => ze(e),
						showCount: !1
					}, e))
				}) : null]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(ce, {
				label: X("catalog:catalogFilter.filterAndSort"),
				topLabel: X("catalog:catalogFilter.viewsAndTags"),
				attrs: {
					"data-filter-frame": "",
					"data-jav-filter": "",
					"data-catalog-frame": ""
				},
				topClassName: "gap-1.5 overflow-visible",
				bottomClassName: "min-h-12",
				busy: M,
				panes: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [ve.pane, /* @__PURE__ */ (0, $.jsx)("span", {
					ref: ge,
					"data-view-glide": "",
					"aria-hidden": "true"
				})] }),
				top: /* @__PURE__ */ (0, $.jsxs)("div", {
					ref: fe,
					"data-catalog-scroll": "",
					children: [ve.choices(X("catalog:javOnline.pageStatus"), Ee.map(([e, t]) => ({
						key: e,
						label: X(t),
						attrs: { "data-online-status": e }
					})), be), N ? /* @__PURE__ */ (0, $.jsx)("div", {
						"data-filter-tag-strip": "",
						"data-skeleton": ye,
						"data-loading": "",
						"aria-hidden": !0,
						dangerouslySetInnerHTML: { __html: en() }
					}) : /* @__PURE__ */ (0, $.jsx)(ue, {
						choices: je,
						onSelect: Be
					})]
				}),
				bottom: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("span", {
					"data-catalog-summary": "",
					children: [
						/* @__PURE__ */ (0, $.jsx)("span", {
							"data-catalog-readout": "",
							children: M ? /* @__PURE__ */ (0, $.jsx)("span", {
								"data-skeleton": "count",
								"aria-hidden": !0,
								className: "skeleton-sheen inline-block h-3.5 w-28 rounded-md"
							}) : j.data && (j.data.coverOmitted || Qe || t) ? X("catalog:javOnline.coveredCount", {
								shown: $e.length,
								total: j.data.total
							}) : X("catalog:countLabel.works", { count: j.data?.total || 0 })
						}),
						tt ? /* @__PURE__ */ (0, $.jsx)("span", {
							className: "whitespace-nowrap text-caption-1-regular text-text-secondary",
							children: X("catalog:javOnline.localSort")
						}) : null,
						Qe ? /* @__PURE__ */ (0, $.jsx)("span", {
							className: "whitespace-nowrap text-caption-1-regular text-text-secondary",
							children: X("catalog:javOnline.pageFilters")
						}) : null,
						!nt && /* @__PURE__ */ (0, $.jsx)(xe, { tab: "online" })
					]
				}), /* @__PURE__ */ (0, $.jsx)(de, {
					tools: /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: /* @__PURE__ */ (0, $.jsx)(g, { cardLayout: /* @__PURE__ */ (0, $.jsx)(Re, {
						label: X("catalog:entityFilter.javCardLayout"),
						value: T,
						options: he,
						onChange: Yn
					}) }) }),
					fieldGroup: {
						ref: pe,
						role: "group",
						"aria-label": X("catalog:javDiscover.filtersLabel"),
						onPointerLeave: we.leave
					},
					fields: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						Ke("online-performer", !0),
						qe("online-studio", !0),
						Je("online-tags", !0)
					] }),
					sorts: /* @__PURE__ */ (0, $.jsx)(Ge, {
						group: "javOnline",
						sorts: z.map(([e, t]) => ({
							key: e,
							label: X(t),
							ariaLabel: X(t),
							pressed: o.sort === e,
							dir: o.dir
						})),
						onSort: (e, t) => ae(e, t),
						filters: {
							release: {
								active: !!Ve,
								required: !0,
								shouldCloseOnInteractOutside: hn,
								render: (e) => /* @__PURE__ */ (0, $.jsx)(Ze, {
									label: k,
									kind: "date",
									value: Ve,
									rangeValues: V.map((e) => e.date),
									onChange: (t) => {
										Ue("release", t), e();
									}
								})
							},
							dur: {
								active: !!d.dur,
								render: (e) => /* @__PURE__ */ (0, $.jsx)(Ze, {
									label: X("catalog:catalogList.duration"),
									kind: "duration",
									value: d.dur,
									onChange: (t) => {
										Ue("dur", t), e();
									}
								})
							},
							code: {
								active: !!c,
								render: (e) => /* @__PURE__ */ (0, $.jsx)(ni, {
									value: c,
									onChange: (t) => {
										We(t), e();
									}
								})
							}
						}
					})
				})] })
			}),
			K.length ? /* @__PURE__ */ (0, $.jsx)(ee, {
				items: K,
				hidden: !1,
				actions: {
					toggleTag: Be,
					clearFilter: Ye,
					clearAll: () => {
						l(""), f({
							release: void 0,
							dur: void 0
						}), F({
							performer: "",
							actress: "",
							maker: "",
							genre: "",
							date: "",
							page: 1
						}, {
							code: "",
							column_filters: ""
						});
					}
				}
			}) : null,
			M ? /* @__PURE__ */ (0, $.jsx)(a, {
				role: "status",
				children: X("catalog:javOnline.loading")
			}) : null,
			j.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				title: X("catalog:javOnline.failed"),
				action: /* @__PURE__ */ (0, $.jsx)(u, {
					variant: "secondary",
					onClick: () => void j.refetch(),
					children: X("catalog:shared.retryNow")
				}),
				children: Lt(j.error)
			}) : null,
			j.data?.coverUnverified && !M ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "neutral",
				action: /* @__PURE__ */ (0, $.jsx)(u, {
					variant: "secondary",
					onClick: () => void j.refetch(),
					children: X("catalog:shared.retryNow")
				}),
				children: X("catalog:javOnline.coverUnverified")
			}) : null,
			nt ? /* @__PURE__ */ (0, $.jsx)(mi, {
				items: $e,
				waiting: M,
				javImage: b.value.javImage,
				empty: rt,
				maker: r.maker,
				genres: H,
				sorting: o,
				onSort: ae,
				headers: {
					people: Ke("online-column-performer", !1),
					studio: qe("online-column-studio", !1),
					tags: Je("online-column-tags", !1),
					release: /* @__PURE__ */ (0, $.jsx)(Xe, {
						id: "online-column-release",
						label: k,
						kind: "date",
						value: Ve,
						rangeValues: V.map((e) => e.date),
						onChange: (e) => Ue("release", e)
					}),
					dur: /* @__PURE__ */ (0, $.jsx)(Xe, {
						id: "online-column-duration",
						label: X("catalog:catalogList.duration"),
						kind: "duration",
						value: d.dur,
						onChange: (e) => Ue("dur", e)
					}),
					code: /* @__PURE__ */ (0, $.jsx)(C, {
						id: "online-column-code",
						label: X("catalog:shared.code"),
						active: !!c,
						children: (e) => /* @__PURE__ */ (0, $.jsx)(ni, {
							value: c,
							onChange: (t) => {
								We(t), e();
							}
						})
					})
				},
				onFilter: Le,
				onStudio: ze,
				onTag: Be
			}) : rt,
			S === "cards" && M ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "contents",
				dangerouslySetInnerHTML: { __html: un(te) }
			}) : null,
			S === "cards" && $e.length > 0 ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-grid": "",
				className: _e,
				style: { "--card-ratio": te },
				...q,
				children: $e.map((t) => /* @__PURE__ */ (0, $.jsx)($r, {
					item: t,
					layout: T,
					javImage: b.value.javImage,
					readOnly: !0,
					navigate: e,
					onFilterPerson: Le,
					tag: H.map(Ie),
					onTag: (e) => {
						let n = t.tagOptions.find((t) => t.name === e);
						(!e || n) && Be(n?.id || "");
					},
					studioFilter: t.studioOption ? {
						selected: r.maker === t.studioOption.id,
						onPress: () => ze(t.studioOption.id),
						entityId: t.studioOption.entity_id
					} : void 0,
					badge: t.preOrder ? /* @__PURE__ */ (0, $.jsx)(x, {
						variant: "caption",
						color: "neutral",
						children: X("catalog:javOnline.preOrder")
					}) : void 0
				}, t.catalogId))
			}) : null,
			j.data && !M && j.data.pages > 1 ? /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-center justify-end gap-x-4 gap-y-2",
				children: [j.data.total > j.data.pages * j.data.size ? /* @__PURE__ */ (0, $.jsx)("span", {
					"data-copy-key": "jav.online.pageLimit",
					className: "text-caption-1-regular text-text-secondary",
					children: X("catalog:javOnline.pageLimit", { count: j.data.pages })
				}) : null, /* @__PURE__ */ (0, $.jsx)(W, {
					label: E,
					page: j.data.page,
					pages: j.data.pages,
					onPage: (e) => F({
						...r,
						page: e
					})
				})]
			}) : null
		]
	});
}
// src/react/jav/jav-page.tsx
var Ei = Jn("x"), Di = Jn("refresh-cw");
function Oi({ tab: e, readOnly: t, navigate: n, receipt: r }) {
	let [i, a] = (0, Q.useState)(null), o = lr(), s = new URLSearchParams(o.search), c = (0, Q.useRef)("");
	o.pathname === "/jav" && $t(s.get("tab")) === e && (c.current = s.get("q") || "");
	let l = c.current, u = (e) => Z({ q: e });
	return /* @__PURE__ */ (0, $.jsx)(jr, {
		readOnly: t,
		receipt: r,
		dock: e !== "wants",
		children: /* @__PURE__ */ (0, $.jsxs)("div", {
			className: ge,
			children: [e === "releases" ? /* @__PURE__ */ (0, $.jsx)(ui, {
				readOnly: t,
				receipt: r,
				resource: a,
				query: l.trim(),
				navigate: n,
				clearText: () => u("")
			}) : e === "discover" ? /* @__PURE__ */ (0, $.jsx)(Mi, {
				readOnly: t,
				receipt: r,
				resource: a,
				query: l.trim(),
				navigate: n,
				clearText: () => u("")
			}) : e === "online" ? /* @__PURE__ */ (0, $.jsx)(Ti, {
				navigate: n,
				query: l.trim()
			}) : /* @__PURE__ */ (0, $.jsx)(Rr, {
				readOnly: t,
				toast: r,
				query: l.trim(),
				clearQuery: () => u("")
			}), /* @__PURE__ */ (0, $.jsx)(P, {
				prefill: i,
				close: () => a(null),
				receipt: r
			})]
		})
	}, e);
}
var ki = {
	release: "release_date",
	dur: "duration",
	score: "source_score",
	taste: "taste_score"
}, Ai = 24;
function ji(e) {
	return Ot(e.performer_refs, e.performers).map((t) => ({
		...t,
		avatar_code: e.code
	}));
}
function Mi({ readOnly: e, receipt: t, resource: n, query: r, navigate: i, clearText: a }) {
	let o = new URLSearchParams(location.search), [s, c] = (0, Q.useState)(() => o.get("scope") === "library" ? "library" : "external"), [l, f] = (0, Q.useState)(() => o.get("tag") || ""), [p, m] = (0, Q.useState)(() => o.get("performer") || ""), [h, _] = (0, Q.useState)(() => o.get("code") || ""), [v, y] = (0, Q.useState)(() => o.get("studio") || ""), [b, ee] = (0, Q.useState)(() => Cn(o.get("column_filters") || void 0)), [T, te] = (0, Q.useState)(() => jt(o).sort), [O, k] = (0, Q.useState)(() => jt(o).direction === "asc"), A = (e = {}) => {
		f(""), m(""), y(""), _(""), ee({}), Z({
			tag: "",
			performer: "",
			studio: "",
			code: "",
			column_filters: "",
			...e
		});
	}, M = (e) => {
		e !== s && (c(e), A({ scope: e === "external" ? "" : e }));
	}, N = (e) => {
		f(e), Z({ tag: e });
	}, P = (e) => {
		m(e), Z({ performer: e });
	}, F = (e) => {
		y(e), Z({ studio: e });
	}, oe = (e) => {
		_(e), Z({ code: e });
	}, fe = (e, t) => {
		let n = Sr(b, e, t);
		ee(Cn(n)), Z({ column_filters: n });
	}, pe = (e, t) => {
		te(e), k(t === "asc"), Z({
			sort: e === "taste" ? "" : e,
			dir: t === "asc" ? t : ""
		});
	}, ge = (0, Q.useRef)(null), ve = (0, Q.useRef)(null), be = cr(), I = cr(), Ce = gr(ge, ve, "[aria-checked=\"true\"]", s), we = (0, Q.useRef)(null);
	(0, Q.useEffect)(() => {
		let e = [...we.current?.querySelectorAll("[data-catalog-scroll],[data-filter-row=\"bottom\"]") || []].map((e) => br(e, { drag: !0 }));
		return () => e.forEach((e) => e.destroy());
	}, []);
	let L = at();
	(0, Q.useSyncExternalStore)(L.subscribe, L.version, L.version);
	let R = Zt(), z = rr(), Ee = (0, Q.useRef)(null), [B, V] = pr(ne), H = lt(Kt({
		active: !0,
		home: !1,
		portrait: !1
	})), U = O ? "asc" : "desc", W = ur({
		queryKey: At(s, T, U),
		retry: !1,
		refetchOnWindowFocus: !1,
		queryFn: ({ signal: e }) => zt(s, e, {
			sort: T,
			direction: U
		})
	}), De = W.data?.metadata_job, ke = (0, Q.useRef)(!1);
	ke.current = De?.status === "running";
	let Ae = ur({
		queryKey: E,
		retry: !1,
		refetchOnWindowFocus: !1,
		enabled: s === "external",
		queryFn: ({ signal: e }) => Bt(e),
		refetchInterval: ln(() => ke.current)
	}), G = Ae.data && Ae.dataUpdatedAt >= W.dataUpdatedAt ? Ae.data.metadata_job : De, je = (e) => e ? `${e.job_id}:${e.status}` : "", Me = (0, Q.useRef)(""), Ne = (0, Q.useRef)(""), Pe = Ae.data?.metadata_job;
	(0, Q.useEffect)(() => {
		let e = je(Pe), t = Ne.current.endsWith(":running") && Pe && Pe.status !== "running";
		Ne.current = e, t && e !== Me.current && W.refetch();
	}, [je(Pe)]);
	let Fe = nr(), Ie = nr(), Le = (0, Q.useRef)("start"), ze = async (e, t) => {
		let n = await vt(e, {
			sort: T,
			direction: U,
			jobId: G?.job_id
		}, t);
		e !== "start" && await W.refetch({
			cancelRefetch: !0,
			throwOnError: !0
		}), await bn.cancelQueries({ queryKey: E }), Me.current = je(n.metadata_job), bn.setQueryData(E, n);
	}, Be = (e) => {
		Ie.busy || (Le.current = e, Ie.run(e, (t) => ze(e === "start" ? "start" : e === "stop" ? "cancel" : "refresh", t), () => {}));
	}, Ve = (0, Q.useRef)(!1), He = s === "external" && G?.status !== "running" && (W.data?.items || []).some((e) => e.metadata_state === "pending" || e.metadata_state === "stale");
	(0, Q.useEffect)(() => {
		He && !Ve.current && (Ve.current = !0, Be("start"));
	}, [He]);
	let Ue = W.data?.items || [], We = Ur(Ue, (e) => e.tags || [], (e) => e, [l]).map(({ id: e, count: t }) => ({
		id: e,
		label: e,
		count: t,
		selected: l === e
	})), Ke = Ur(Ue, ji, (e) => e.name, [p]), qe = Ur(Ue, (e) => e.studio_ref ? [e.studio_ref] : e.studio ? [{
		name: e.studio,
		has_logo: !1
	}] : [], (e) => e.name, [v]), Je = (e) => N(l === e ? "" : e), Ye = (e) => P(p === e ? "" : e), Xe = (e) => F(v === e ? "" : e), K = !!(r || l || p || v || h || b.release || b.dur || b.score || b.taste), $e = () => {
		A(), r && a();
	}, et = Ue.filter((e) => (!l || e.tags?.includes(l)) && (!h || ti(e.code, h)) && (!p || ji(e).some((e) => e.name === p)) && (!v || (e.studio_ref?.name || e.studio) === v) && Object.keys(ki).every((t) => {
		let n = b[t], r = t === "taste" ? e.taste_score ?? e.score : e[ki[t]];
		return !n || xr(ft[t], n.range, r);
	}) && (!r || [
		e.code,
		e.title,
		e.performers,
		e.studio,
		...e.tags || [],
		...(e.performer_refs || []).map((e) => e.name)
	].join(" ").toLocaleLowerCase().includes(r.toLocaleLowerCase()))), q = (e, t) => ({
		active: !!b[e],
		shouldCloseOnInteractOutside: e === "release" ? hn : void 0,
		render: (n) => /* @__PURE__ */ (0, $.jsx)(Ze, {
			label: t,
			kind: ft[e],
			value: b[e],
			rangeValues: e === "release" ? Ue.map((e) => e.release_date) : void 0,
			onChange: (t) => {
				fe(e, t), n();
			}
		})
	}), tt = (e, t) => {
		let n = q(e, t);
		return /* @__PURE__ */ (0, $.jsx)(C, {
			id: `discover-column-${e}`,
			label: t,
			active: n.active,
			shouldCloseOnInteractOutside: n.shouldCloseOnInteractOutside,
			children: n.render
		});
	}, it = (e) => /* @__PURE__ */ (0, $.jsx)(ni, {
		value: h,
		onChange: (t) => {
			oe(t), e();
		}
	}), J = W.isPending, st = J || s === "external" && !We.length && G?.status === "running", ct = W.data ? void 0 : W.error, Y = (e) => {
		let t = e ? "jav-discover" : "discover-column";
		return {
			people: /* @__PURE__ */ (0, $.jsx)(se, {
				id: `${t}-performers`,
				orderKey: "performer",
				toolbar: e,
				label: X("catalog:shared.performers"),
				active: !!p,
				pending: J,
				error: ct,
				withAvatar: !0,
				choices: Ke.map(({ id: e, value: t, count: n }) => ({
					id: e,
					count: n,
					label: Pt("performer", t.name, t.id),
					searchTerms: [t.name],
					selected: p === e,
					leading: /* @__PURE__ */ (0, $.jsx)(S, { person: t })
				})),
				onSelect: (e) => P(p === e ? "" : e),
				onClear: p ? () => P("") : void 0
			}),
			studio: /* @__PURE__ */ (0, $.jsx)(se, {
				id: `${t}-studios`,
				orderKey: "studio",
				toolbar: e,
				label: X("catalog:shared.label"),
				active: !!v,
				pending: J,
				error: ct,
				withAvatar: !0,
				choices: qe.map(({ id: e, value: t, count: n }) => ({
					id: e,
					count: n,
					label: t.name,
					selected: v === e,
					leading: /* @__PURE__ */ (0, $.jsx)(w, { studio: t })
				})),
				onSelect: (e) => F(v === e ? "" : e),
				onClear: v ? () => F("") : void 0
			}),
			tags: /* @__PURE__ */ (0, $.jsx)(se, {
				id: `${t}-tags`,
				orderKey: "tags",
				toolbar: e,
				label: X("catalog:shared.tags"),
				active: !!l,
				pending: st,
				error: ct,
				choices: We,
				onSelect: Je,
				onClear: l ? () => N("") : void 0
			})
		};
	}, ut = Y(!0), dt = (e) => {
		Fe.run(String(e.id), (t) => rt({ code: e.code }, t), () => {
			t(X("catalog:javWant.added")), Jt(), W.refetch();
		});
	}, pt = Math.max(0, Math.ceil(et.length / B.pageSize) - 1), mt = Math.min(B.pageIndex, pt), ht = mt * B.pageSize, gt = z === "list" ? et.slice(ht, ht + B.pageSize) : et;
	Ar(gt);
	let _t = kr(!J), yt = !J && !W.error && !et.length ? /* @__PURE__ */ (0, $.jsx)(ie, {
		icon: re,
		title: X(K ? "catalog:javDiscover.noMatches" : "catalog:javDiscover.noTasteMatches"),
		actions: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(d, {
			size: "small",
			href: "/taste",
			variant: "secondary",
			children: X("catalog:javDiscover.viewTaste")
		}), K ? /* @__PURE__ */ (0, $.jsx)(u, {
			variant: "primary",
			size: "small",
			onClick: $e,
			children: X("catalog:shared.clearFilters")
		}) : s === "library" ? /* @__PURE__ */ (0, $.jsx)(d, {
			variant: "primary",
			size: "small",
			href: "/",
			children: X("catalog:entityPage.browseCollection")
		}) : /* @__PURE__ */ (0, $.jsx)(d, {
			variant: "primary",
			size: "small",
			href: "/jav?tab=online",
			children: X("catalog:javTabs.online")
		})] }),
		children: X(K ? "catalog:javDiscover.clearFiltersHint" : s === "library" ? "catalog:javDiscover.libraryEmptyHint" : "catalog:javDiscover.externalEmptyHint")
	}) : null;
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		ref: we,
		"aria-label": X("catalog:shared.recommendedForYou"),
		"aria-busy": J,
		className: "flex min-w-0 flex-col gap-4",
		children: [
			J ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "contents",
				dangerouslySetInnerHTML: { __html: Xt() }
			}) : Ke.length || qe.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-catalog-tiers": "",
				"data-discover-tiers": "",
				className: me,
				children: [Ke.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: be,
					"data-catalog-tier": "performers",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByActress"),
					children: Ke.slice(0, Ai).map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(Wr, {
						person: t,
						count: n,
						pressed: p === e,
						onClick: () => Ye(e)
					}, e))
				}) : null, qe.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: I,
					"data-catalog-tier": "studios",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByLabel"),
					children: qe.slice(0, Ai).map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(Kr, {
						studio: t,
						count: n,
						pressed: v === e,
						onClick: () => Xe(e)
					}, e))
				}) : null]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(ce, {
				label: X("catalog:javDiscover.filtersLabel"),
				topLabel: X("catalog:javDiscover.scopeLabel"),
				attrs: {
					"data-filter-frame": "",
					"data-jav-filter": "",
					"data-catalog-frame": ""
				},
				busy: J,
				topClassName: "gap-1.5 overflow-visible",
				bottomClassName: "min-h-12",
				panes: /* @__PURE__ */ (0, $.jsx)("span", {
					ref: ge,
					"data-view-glide": "",
					"aria-hidden": "true"
				}),
				top: /* @__PURE__ */ (0, $.jsxs)("div", {
					"data-catalog-scroll": "",
					children: [/* @__PURE__ */ (0, $.jsxs)("div", {
						ref: ve,
						role: "radiogroup",
						"aria-label": X("catalog:javDiscover.scopeLabel"),
						"data-catalog-views": "",
						onPointerLeave: Ce.leave,
						onKeyDown: xn,
						children: [[["external", X("catalog:javDiscover.external")], ["library", X("catalog:javDiscover.library")]].map(([e, t]) => /* @__PURE__ */ (0, $.jsx)("button", {
							type: "button",
							"data-catalog-view": e,
							"data-entity-press": "",
							...Sn(s === e),
							onPointerEnter: Ce.hover,
							onClick: () => M(e),
							children: t
						}, e)), st || We.length ? /* @__PURE__ */ (0, $.jsx)("span", {
							"data-entity-sep": "",
							"aria-hidden": "true"
						}) : null]
					}), st ? /* @__PURE__ */ (0, $.jsx)("div", {
						"data-filter-tag-strip": "",
						"data-skeleton": ye,
						"data-loading": "",
						"aria-hidden": !0,
						dangerouslySetInnerHTML: { __html: en() }
					}) : /* @__PURE__ */ (0, $.jsx)(ue, {
						choices: We,
						onSelect: Je
					})]
				}),
				bottom: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					/* @__PURE__ */ (0, $.jsxs)("span", {
						"data-catalog-summary": "",
						children: [/* @__PURE__ */ (0, $.jsx)("span", {
							"data-catalog-readout": "",
							children: J ? /* @__PURE__ */ (0, $.jsx)("span", {
								"data-skeleton": "count",
								"aria-hidden": !0,
								className: "relative inline-block h-3.5 w-37.5 rounded-md align-middle skeleton-sheen"
							}) : X("catalog:countLabel.works", { count: et.length })
						}), /* @__PURE__ */ (0, $.jsx)(Se, { currentHref: () => location.pathname + location.search })]
					}),
					z !== "list" && /* @__PURE__ */ (0, $.jsx)(xe, { tab: "discover" }),
					K ? /* @__PURE__ */ (0, $.jsx)(ae, {
						onPress: $e,
						children: X("catalog:shared.clearFilters")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(de, {
						tools: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [s === "external" ? /* @__PURE__ */ (0, $.jsx)(le, {
							"data-entity-batch": "",
							"data-jav-metadata-update": "",
							label: G?.status === "running" ? X("catalog:javDiscover.stopUpdating") : X("catalog:javDiscover.updateMetadata"),
							disabled: J,
							"data-skeleton-action": J ? "" : void 0,
							busy: !!Ie.busy,
							icon: G?.status === "running" ? Ei : Di,
							onPress: () => Be(G?.status === "running" ? "stop" : "update")
						}) : null, /* @__PURE__ */ (0, $.jsx)(g, { cardLayout: /* @__PURE__ */ (0, $.jsx)(Re, {
							label: X("catalog:entityFilter.javCardLayout"),
							value: R,
							options: he,
							onChange: Yn
						}) })] }),
						fields: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
							ut.people,
							ut.studio,
							ut.tags
						] }),
						sorts: /* @__PURE__ */ (0, $.jsx)(Ge, {
							group: "discover",
							sorts: D.map(([e, t, n]) => ({
								key: e,
								label: t,
								ariaLabel: n,
								pressed: e === T,
								dir: U
							})),
							onSort: (e, t) => pe(e, t),
							filters: {
								release_date: q("release", X("catalog:catalogList.releaseDate")),
								duration: q("dur", X("catalog:catalogList.duration")),
								source_score: q("score", X("catalog:javSort.siteRating")),
								taste: q("taste", X("catalog:javSort.taste")),
								code: {
									active: !!h,
									render: it
								}
							}
						})
					})
				] })
			}),
			J && z === "cards" ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("catalog:javDiscover.loading"),
				dangerouslySetInnerHTML: { __html: Yt("discover", R) }
			}) : null,
			W.error ? /* @__PURE__ */ (0, $.jsx)(Oe, {
				titleKey: "catalog:javDiscover.failed",
				query: W
			}) : null,
			s === "external" && G?.status === "running" ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-jav-metadata": "",
				className: "min-w-0",
				children: /* @__PURE__ */ (0, $.jsx)(Qe, {
					kind: nt("jav-discovery-metadata"),
					label: X("catalog:javMetadata.loadingProgress", {
						completed: G.completed,
						count: G.total
					}),
					value: G.completed,
					total: G.total
				})
			}) : null,
			G && G.status !== "running" && (G.status !== "complete" || G.failed > 0) ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "neutral",
				action: /* @__PURE__ */ (0, $.jsx)(u, {
					variant: "secondary",
					...ot(Ie.busy === "retry"),
					"aria-label": X("catalog:javMetadata.retry"),
					onClick: () => Be("retry"),
					children: X("catalog:shared.retryNow")
				}),
				children: tn(G) || X("catalog:javMetadata.progress", {
					completed: G.completed,
					count: G.total
				})
			}) : null,
			s === "external" && Ie.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				title: /* @__PURE__ */ (0, $.jsx)("span", {
					"data-copy-key": "catalog.javMetadata.requestFailed",
					children: X("catalog:javMetadata.requestFailed")
				}),
				action: /* @__PURE__ */ (0, $.jsx)(u, {
					variant: "secondary",
					size: "small",
					disabled: !!Ie.busy,
					onClick: () => Be(Le.current),
					children: X("catalog:shared.retryNow")
				}),
				children: Ie.error
			}) : null,
			z === "cards" && yt,
			Fe.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				children: Fe.error
			}) : null,
			z === "list" ? J || W.data ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(oi, {
				empty: yt,
				items: gt,
				waiting: J,
				tableTop: Ee,
				discovery: {
					sort: T,
					dir: U,
					tag: l,
					headers: {
						...Y(!1),
						release: tt("release", X("catalog:catalogList.releaseDate")),
						dur: tt("dur", X("catalog:catalogList.duration")),
						score: tt("score", X("catalog:javSort.siteRating")),
						taste: tt("taste", X("catalog:javSort.taste")),
						code: /* @__PURE__ */ (0, $.jsx)(C, {
							id: "discover-column-code",
							label: X("catalog:shared.code"),
							active: !!h,
							children: it
						})
					}
				},
				javImage: L.value.javImage,
				readOnly: e,
				navigate: i,
				onTag: Je,
				onSort: (e, t) => {
					e !== "random" && pe(e, t);
				},
				wanting: (e) => Fe.busy === String(e.id),
				onWant: dt,
				onResource: (e) => n(Xr(e))
			}), J ? null : /* @__PURE__ */ (0, $.jsx)(j, {
				label: X("catalog:javTabs.discover"),
				total: et.length,
				pagination: {
					pageIndex: mt,
					pageSize: B.pageSize
				},
				onChange: V,
				scrollTarget: Ee,
				stickyHeader: () => we.current?.querySelector("[data-filter-frame]") ?? null,
				unit: X("catalog:catalogList.footerUnit"),
				pageUnit: X("catalog:catalogList.footerPageUnit")
			})] }) : null : /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-grid": "",
				className: _e,
				style: { "--card-ratio": H },
				..._t,
				children: et.map((t) => {
					let r = wn(t.taste_score ?? t.score), a = [
						r.label,
						X("catalog:javScore.taste", { score: Mt(t.taste_score ?? t.score) }),
						W.data?.ranking_method === "mmr" && t.ranking_score != null ? X("catalog:javScore.ranking", { score: Mt(t.ranking_score) }) : "",
						t.source_score == null ? "" : X("catalog:javScore.siteRating", { rating: t.source_score.toFixed(1) }),
						...Kn(t.reasons, t.reason_codes, t.reason_params)
					].filter(Boolean).join(" · ");
					return /* @__PURE__ */ (0, $.jsx)($r, {
						item: t,
						layout: R,
						javImage: L.value.javImage,
						readOnly: e,
						navigate: i,
						tag: l,
						onTag: N,
						wanting: Fe.busy === String(t.id),
						onWant: () => dt(t),
						onResource: () => n(Xr(t)),
						badge: /* @__PURE__ */ (0, $.jsx)("button", {
							"data-jav-taste-score": "",
							type: "button",
							title: a,
							"aria-label": X("catalog:javScore.badgeLabel", {
								score: r.score,
								label: r.label
							}),
							className: "rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
							children: /* @__PURE__ */ (0, $.jsx)(x, {
								color: r.color,
								children: r.label
							})
						})
					}, t.id);
				})
			})
		]
	});
}
export { Oi as JavPage };

//# debugId=0bb76958-e1a4-4dbe-b199-68e07677e9d6