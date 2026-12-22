(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "d8988825-21f5-489d-b056-5fcd2cfda867", e._sentryDebugIdIdentifier = "sentry-dbid-d8988825-21f5-489d-b056-5fcd2cfda867");
	} catch {}
})();
import { $76d00c5a4edb230a$export$76ccd210b9029917 as e, $76d00c5a4edb230a$export$816b5d811295e6bc as t, $76d00c5a4edb230a$export$b59bdbef9ce70de2 as n, $76d00c5a4edb230a$export$f6f0c3fe4ec306ea as r, $76d00c5a4edb230a$export$f850895b287ef28e as i, $ea3928288112382f$export$439d29a4e110a164 as a, $fe21c36db05242bb$export$d7b12c4107be0d61 as o, ActivityMotion as s, ArtSlot as c, BatchButton as l, Button as u, ButtonLink as d, Bx as f, COVER_STATE_TITLE as p, CastPopover as m, CatalogColumnFilterChips as h, CatalogDisplayControls as g, CatalogPerformerTile as _, CatalogStudioTile as v, Checkbox as y, ChevronSortDown as b, Chip as x, ColumnFilterAvatar as S, ColumnFilterPopover as C, ColumnFilterStudioAvatar as w, Combo as ee, CountBadge as T, CoverQueue as te, DISCOVERY_METADATA_KEY as E, DISCOVERY_SORTS as D, DISCOVERY_TABLE_ID as O, DISCOVERY_TABLE_KEYS as k, DOWNLOADS_KEY as A, DOWNLOADS_URL as j, DataTableFooter as M, DataTableFrame as N, DeleteIcon as P, DownloadDialog as F, E3 as ne, EmptyFocusButton as I, EmptyState as re, FilterActionButton as ie, FilterChoiceList as ae, FilterDropdown as oe, FilterGlassRows as se, FilterIconButton as ce, FilterTagStrip as le, FilterToolbarControls as ue, FormatPicker as de, ImageWithFallback as fe, Input as pe, JAV_CATALOG_TIERS as me, JAV_LAYOUTS as he, JAV_PAGE_BODY as ge, JAV_RECOMMENDATION_GRID as _e, JAV_SELECTION_EVENT as ve, JAV_TAG_STRIP_SKELETON as ye, JZ as be, JavSectionSearch as xe, JavTableToolbar as Se, LibraryShortcuts as Ce, LinkButton as we, ListCredits as L, MediaAvatarStack as R, MenuDialog as z, Note as Te, ONLINE_SORTS as B, ONLINE_STATUS as Ee, ONLINE_TABLE_ID as V, ONLINE_TABLE_KEYS as H, OpenDetailsIcon as U, PHASES as W, Pagination as De, PerformerCredit as Oe, QueryErrorNote as ke, RELEASE_COLUMN_VISIBILITY_KEY as Ae, RELEASE_COLUMN_WIDTHS_KEY as G, RELEASE_PAGE_SIZES as je, RELEASE_SORTS as Me, RELEASE_SORT_COLUMNS as Ne, SEGMENT as Pe, SEGMENTED_TRACK as Fe, ScrapeSourceLabel as Ie, SearchField as Le, SegmentedRadioGroup as Re, Segments as ze, Select as Be, SelectItem as Ve, SelectItemsIcon as He, SelectionDock as K, Shuffle as Ue, SiteLabel as We, SortKeys as Ge, SourceAvatar as Ke, Table as qe, TableColumnControls as Je, TableColumnFilter as Ye, TableColumnRange as Xe, TableColumnResizer as Ze, TableRangeFields as Qe, TaskProgress as $e, VrBadge as q, WANTS_KEY as et, WantMagnets as tt, Wt as nt, __toESM as J, activityKind as rt, addWant as it, apiGet as at, appSettingsStore as ot, avatarInner as st, busyProps as ct, cachedMagnetStates as lt, cardClass as ut, cardRatio as dt, castPersonName as Y, catalogListSkeletonCellHtml as ft, columnOrderingFeature as pt, columnRangeKinds as mt, columnRangeSummary as ht, columnValueSelected as gt, columnVisibilityFeature as _t, composingKey as vt, configuredClients as yt, controlDiscoveryMetadata as bt, controlReleaseMetadata as xt, coverArrived as St, coverFetching as Ct, coverFetchingHtml as wt, coverReason as Tt, coverStateAction as Et, coverUrl as Dt, createColumnHelper as Ot, discoveryArtwork as kt, discoveryCast as At, discoveryColumns as jt, discoveryKey as Mt, discoveryOrder as Nt, discoveryScore as Pt, dmmPerformerName as Ft, entityDisplayName as It, entityPath as Lt, entityWriting as Rt, errorMessage as zt, fetchCoverNow as Bt, fetchDiscoveries as Vt, fetchDiscoveryMetadata as Ht, fetchReleaseColumn as Ut, fetchReleases as Wt, fetchWants as Gt, flexRender as Kt, fmtDur as qt, formatMode as Jt, gridLayout as Yt, hasSelectionModifier as Xt, invalidateWants as Zt, javContentSkeleton as Qt, javFacetTiersHtml as $t, javLayout as en, javSubscriptionPath as tn, javTab as nn, javTagPlaceholdersHtml as rn, jobText as an, joinList as on, keepPreviousData as sn, lastSearchNote as cn, leadingGraphemes as ln, librarySuggest as un, logoUrl as dn, metadataInterval as fn, onlineCatalogCardsHtml as pn, onlineColumns as mn, onlineSorting as hn, onlineStatus as gn, openWithCardCover as _n, outsideTableDateBound as vn, pageWindow as yn, performerProfileHref as bn, pv as xn, qE as Sn, queryClient as Cn, radioGroupKeys as wn, radioKey as Tn, readColumnFilters as En, recommendationScore as Dn, relayoutCovers as On, releaseColumnSelection as kn, releaseColumnValues as An, releaseColumns as jn, releaseDateQuery as Mn, releaseFilters as Nn, releaseKey as Pn, rememberPageSize as Fn, rememberedPageSize as In, remoteCoverUrl as Ln, removeWants as Rn, require_jsx_runtime as zn, require_react as Bn, resetWants as Vn, resourceSourceKey as Hn, restoreWants as Un, rowSelectionFeature as Wn, rowSortingFeature as Gn, searchNote as Kn, selectRange as qn, selectionSummary as Jn, serverLabelList as Yn, setReleaseColumn as Xn, spriteGlyph as Zn, storeJavLayout as Qn, suppressShiftTextSelection as $n, t as X, tableFeatures as er, takeJavSelection as tr, textLang as nr, tierPlaceholdersHtml as rr, toggleColumnValue as ir, useAction$1 as ar, useCatalogView as or, useDatalistSuggest as sr, useDense as cr, useEntityNames as lr, useFilterScope as ur, useHorizontalScroller as dr, useJavAddress as fr, useQuery as pr, useQueryClient as mr, useRectangleSelection as hr, useRememberedPagination as gr, useTable as _r, useTablePreferences as vr, useViewGlide as yr, useWorkContextMenu as br, wantName as xr, wantsInterval as Sr, wireHorizontalScroller as Cr, withinColumnRange as wr, writeColumnFilters as Tr, writeJavQuery as Z, xs as Er } from "./peach-app.js";
import { JavBatchResources as Dr } from "./peach-app.jav-batch-resources-CwO6axQd.js";
import { ErrorLine as Or } from "./peach-app.source-view-CRWokICb.js";
// src/react/jav/jav-selection.tsx
var Q = /* @__PURE__ */ J(Bn(), 1), $ = zn();
function kr(e) {
	return {
		id: e.id,
		code: e.code,
		title: e.title,
		performers: e.performers,
		performerRefs: e.performer_refs,
		studio: e.studio,
		release_date: e.release_date,
		cover: e.has_cover ? Dt(e, 2) : e.online_cover_url || (e.cover_url ? Ln(e) : void 0)
	};
}
var Ar = (0, Q.createContext)(null), jr = () => (0, Q.useContext)(Ar);
function Mr(e) {
	let t = jr();
	return hr(e ? t?.selectRectangle : void 0, { selecting: !!t?.mode });
}
function Nr(e) {
	let t = jr()?.visible;
	(0, Q.useEffect)(() => {
		t?.(e);
	}, [e, t]);
}
function Pr({ children: e, readOnly: t, receipt: n, dock: r = !0 }) {
	let i = cr(), [a, o] = (0, Q.useState)(!1), [s, c] = (0, Q.useState)(/* @__PURE__ */ new Map()), [d, f] = (0, Q.useState)([]), [p, m] = (0, Q.useState)(null), h = (0, Q.useRef)(null), g = (0, Q.useRef)(new URLSearchParams(location.search).get("tab") || ""), _ = new Set(s.keys()), v = Jn(_, d.map((e) => e.code)), y = (0, Q.useCallback)((e) => {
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
		tr(location.search) && o(!0);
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
			qn(i, d.map((e) => e.code), n, e.code, t);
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
							let e = await it({ code: r.code });
							e?.created && t.push(e.want.id);
						} catch (t) {
							throw Error(X("catalog:javSelection.wantPartialFailed", {
								count: e.size,
								code: r.code,
								error: zt(t)
							}));
						}
						e.add(r.code), c((e) => {
							let t = new Map(e);
							return t.delete(r.code), t;
						});
					}
				} finally {
					Zt();
				}
				return async () => {
					t.length && await Rn(t), await Zt();
				};
			},
			receipt: () => X("catalog:javSelection.wantAdded", { count: e.size })
		};
	})(), T = { receipt: n };
	return /* @__PURE__ */ (0, $.jsxs)(Ar.Provider, {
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
			/* @__PURE__ */ (0, $.jsxs)(K, {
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
					!t && /* @__PURE__ */ (0, $.jsx)(l, {
						initialFormat: Jt(new URLSearchParams(location.search).get("video_format")),
						codes: [...s.values()].map((e) => e.code).filter(Boolean)
					}),
					/* @__PURE__ */ (0, $.jsx)(u, {
						size: "small",
						variant: "secondary",
						disabled: !s.size,
						onClick: () => m([...s.values()].map(kr)),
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
			/* @__PURE__ */ (0, $.jsx)(Dr, {
				items: p,
				close: () => m(null),
				readOnly: t,
				receipt: n
			})
		]
	});
}
// src/react/wants/want-list.tsx
var Fr = {
	code: X("catalog:wants.originManual"),
	feed: X("catalog:entityHero.subscribeNewReleases"),
	follow: X("catalog:entityHero.following")
}, Ir = [
	["all", X("catalog:shared.all")],
	["available", X("catalog:wants.hasMagnet")],
	["missing", X("catalog:wants.noMagnet")]
], Lr = (e) => [
	e.release_date,
	e.studio,
	e.performers,
	Fr[e.origin]
].filter(Boolean).join(" · ");
function Rr({ want: e }) {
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
function zr({ want: e, readOnly: t, busy: n, onReset: r, onRemove: i, onDownload: a, downloads: o, provider: s, toast: c, picked: l }) {
	let f = br(), [p, m] = (0, Q.useState)([]), h = e.link || (!p.length && e.code ? `https://javdb.com/search?q=${encodeURIComponent(e.code)}&f=all` : ""), g = h && URL.canParse(h) ? new URL(h).hostname.replace(/^www\./, "") : "", _ = Hn(e.follow_provider || g.split(".")[0] || ""), v = _ === "javdb" ? "JavDB" : _ === "javbus" ? "JavBus" : g, b = h && g && !p.some((e) => e.source === _) ? [{
		source: _,
		label: v,
		url: h
	}, ...p] : p, x = e.code && e.phase === "searching" ? cn(e) : Kn(e), S = b.map((e) => ({
		id: `source:${e.source}`,
		label: e.label,
		icon: nt,
		run: () => {
			window.open(e.url, "_blank", "noopener,noreferrer");
		}
	}));
	(e.phase === "searching" || e.phase === "given_up") && S.push({
		id: "resource",
		label: X("catalog:shared.searchTorrents"),
		icon: xn,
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
		icon: He,
		run: () => l.toggle(!l.on)
	}), S.push({
		id: "remove",
		label: X("catalog:shared.remove"),
		icon: P,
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
		className: ut({ className: "flex flex-col gap-4 max-sm:p-4" }),
		children: [
			f.menu,
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 items-start gap-4 max-sm:gap-3",
				children: [
					l ? /* @__PURE__ */ (0, $.jsx)(y, {
						slot: null,
						className: "mt-1 shrink-0 self-start",
						"aria-label": X("catalog:wants.selectRow", { name: xr(e) }),
						isSelected: l.on,
						onChange: l.toggle
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(Rr, { want: e }),
					/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex min-w-0 flex-1 flex-col gap-1",
						children: [
							/* @__PURE__ */ (0, $.jsxs)("p", {
								className: "flex min-w-0 flex-wrap items-baseline gap-x-2",
								children: [/* @__PURE__ */ (0, $.jsx)("b", {
									className: "min-w-0 text-headline-medium wrap-anywhere text-text-primary",
									children: xr(e)
								}), e.code && e.title ? /* @__PURE__ */ (0, $.jsx)("span", {
									className: "min-w-0 truncate text-body-2-regular text-text-secondary",
									children: e.title
								}) : null]
							}),
							Lr(e) ? /* @__PURE__ */ (0, $.jsx)("p", {
								className: "text-body-2-regular text-text-secondary",
								children: Lr(e)
							}) : null,
							x ? /* @__PURE__ */ (0, $.jsx)("p", {
								"data-want-note": "",
								className: "text-caption-1-regular text-text-secondary",
								children: x
							}) : null,
							e.scrape_error ? /* @__PURE__ */ (0, $.jsx)(Or, {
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
										trailingIcon: nt,
										href: e.url,
										target: "_blank",
										rel: "noopener noreferrer",
										children: /* @__PURE__ */ (0, $.jsx)(Ie, {
											source: e.source,
											label: e.label
										})
									}, e.source)),
									e.phase === "given_up" ? /* @__PURE__ */ (0, $.jsx)(u, {
										variant: "secondary",
										size: "small",
										disabled: t,
										...ct(n === `reset:${e.id}`),
										onClick: r,
										children: X("catalog:wants.searchAgain")
									}) : null,
									e.phase === "searching" || e.phase === "given_up" ? /* @__PURE__ */ (0, $.jsx)(u, {
										variant: "primary",
										size: "small",
										leadingIcon: xn,
										onClick: a,
										children: X("catalog:shared.searchTorrents")
									}) : null,
									/* @__PURE__ */ (0, $.jsx)(u, {
										variant: "secondary",
										size: "small",
										leadingIcon: P,
										disabled: t,
										...ct(n === `remove:${e.id}`),
										onClick: i,
										children: X("catalog:shared.remove")
									})
								]
							})
						]
					})
				]
			}),
			e.code && (e.phase === "searching" || e.phase === "given_up") ? /* @__PURE__ */ (0, $.jsx)(tt, {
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
function Br({ phase: e, label: t, rows: n, row: r, onRectangle: i, selecting: a }) {
	let [s, c] = (0, Q.useState)(1), [l, d] = (0, Q.useState)(20), [f, p] = (0, Q.useState)("all"), m = lt(n), h = (e) => e.has_magnets ?? m.get(e.code || "") ?? !1, g = n.filter(h), _ = e !== "searching" || f === "all" ? n : n.filter((e) => h(e) === (f === "available")), v = hr(_.length ? i : void 0, {
		selecting: a,
		start: "[data-want-items]"
	}), y = yn(_.length, l, s);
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
				}), e === "searching" ? /* @__PURE__ */ (0, $.jsx)(Re, {
					name: "want-magnet-filter",
					"aria-label": X("catalog:wants.magnetFilter"),
					orientation: "horizontal",
					value: f,
					className: Fe,
					onChange: (e) => {
						p(e), c(1);
					},
					children: Ir.map(([e, t]) => /* @__PURE__ */ (0, $.jsxs)(o, {
						value: e,
						"aria-label": t,
						className: Pe,
						children: [t, /* @__PURE__ */ (0, $.jsx)("span", {
							className: "text-caption-1-regular tabular-nums text-text-tertiary",
							children: (e === "all" ? n.length : e === "available" ? g.length : n.length - g.length).toLocaleString()
						})]
					}, e))
				}) : null]
			}),
			_.length ? null : /* @__PURE__ */ (0, $.jsx)(re, {
				size: "compact",
				icon: Sn,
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
				children: /* @__PURE__ */ (0, $.jsx)(M, {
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
function Vr({ readOnly: e, toast: t, query: n = "", clearQuery: r }) {
	let [i, a] = (0, Q.useState)(""), [o, s] = (0, Q.useState)(null), c = ar(), l = pr({
		queryKey: et,
		queryFn: ({ signal: e }) => Gt(e),
		staleTime: 3e4,
		refetchInterval: Sr
	}), d = () => {
		let n = i.trim();
		n && !e && c.run("add", (e) => it({ code: n }, e), (e) => {
			t(e.created ? X("catalog:wants.added", { name: xr(e.want) }) : X("catalog:wants.alreadyAdded", { name: xr(e.want) })), a(""), Zt();
		});
	}, f = (e) => {
		e.key === "Enter" && !vt(e.nativeEvent) && (e.preventDefault(), d());
	}, p = (e) => {
		c.run(`remove:${e.id}`, (t) => Rn([e.id], t), () => {
			t(X("catalog:wants.removed", { name: xr(e) })), Zt();
		});
	}, m = (e) => {
		c.run(`reset:${e.id}`, (t) => Vn([e.id], t), () => {
			t(X("catalog:wants.backToSearching", { name: xr(e) })), Zt();
		});
	}, h = l.data, g = (h?.items || []).filter((e) => !n || [
		e.code,
		e.title,
		e.performers
	].join(" ").toLocaleLowerCase().includes(n.toLocaleLowerCase())), _ = jr(), v = !!_?.mode, [y, b] = (0, Q.useState)(/* @__PURE__ */ new Set()), [x, S] = (0, Q.useState)(null);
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
			let { previous: t } = await Rn(e.map((e) => e.id));
			return await Zt(), async () => {
				await Un(t), await Zt();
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
			let { previous: t } = await Vn(e.map((e) => e.id));
			return await Zt(), async () => {
				await Un(t), await Zt();
			};
		},
		receipt: (e) => X("catalog:wants.searchAgainDone", { count: e.length })
	}, E = C.filter((e) => e.code && (e.phase === "searching" || e.phase === "given_up")), D = pr({
		queryKey: A,
		queryFn: ({ signal: e }) => at(`${j}?limit=100`, e),
		enabled: g.some((e) => e.code && (e.phase === "searching" || e.phase === "given_up"))
	}), O = yt(D.data), k = O[0]?.key || "";
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"aria-busy": l.isPending,
		className: "flex flex-col gap-8",
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: ut({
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
							...ct(c.busy === "add"),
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
			l.error ? /* @__PURE__ */ (0, $.jsx)(ke, {
				titleKey: "catalog:wants.loadFailed",
				query: l
			}) : null,
			l.isPending ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("catalog:wants.loading"),
				dangerouslySetInnerHTML: { __html: Qt("wants") }
			}) : null,
			h?.scraping ? /* @__PURE__ */ (0, $.jsx)($e, {
				embedded: !0,
				kind: rt("want-scrape"),
				label: X("catalog:wants.fetchingNew")
			}) : null,
			h?.searching ? /* @__PURE__ */ (0, $.jsx)($e, {
				embedded: !0,
				kind: rt("want-search"),
				label: X("catalog:wants.searchingResources")
			}) : null,
			D.error ? /* @__PURE__ */ (0, $.jsx)(ke, {
				titleKey: "catalog:wants.downloadSettingsFailed",
				query: D
			}) : null,
			D.data && !O.length ? /* @__PURE__ */ (0, $.jsxs)(Te, {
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
			h && !g.length ? /* @__PURE__ */ (0, $.jsx)(re, {
				size: "compact",
				icon: Sn,
				title: X(n ? "catalog:wants.noSearchMatches" : "catalog:wants.empty"),
				actions: n && r ? /* @__PURE__ */ (0, $.jsx)(u, {
					size: "small",
					onClick: r,
					children: X("catalog:shared.clearSearch")
				}) : !n && !e ? /* @__PURE__ */ (0, $.jsx)(I, {
					target: `input[aria-label="${X("catalog:shared.code")}"]`,
					children: X("catalog:wants.addWork")
				}) : void 0,
				children: X(n ? "catalog:wants.tryOtherSearch" : "catalog:wants.emptyHint")
			}) : null,
			W.map(([n, r]) => {
				let i = g.filter((e) => e.phase === n);
				return i.length ? /* @__PURE__ */ (0, $.jsx)(Br, {
					phase: n,
					label: r,
					rows: i,
					selecting: v,
					onRectangle: _ && !c.busy ? (e, t) => b((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e.map(Number)])) : void 0,
					row: (n) => /* @__PURE__ */ (0, $.jsx)(zr, {
						want: n,
						readOnly: e,
						busy: c.busy,
						downloads: D.data,
						provider: k,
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
			/* @__PURE__ */ (0, $.jsx)(F, {
				prefill: o,
				close: () => s(null),
				receipt: t,
				provider: k
			}),
			/* @__PURE__ */ (0, $.jsx)(K, {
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
			/* @__PURE__ */ (0, $.jsx)(Dr, {
				items: x,
				close: () => S(null),
				readOnly: e,
				receipt: t
			})
		]
	});
}
// src/react/jav/discovery-faces.tsx
function Hr(e) {
	return bn(e) || tn(e.source_name || e.name);
}
function Ur({ person: e, name: t, title: n, icon: r, onFilter: i }) {
	if (!t) return null;
	let a = X("catalog:entityHero.subscribeNewReleases");
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(Oe, {
		name: t,
		title: n,
		href: Hr(e ?? { name: t }),
		icon: r,
		external: !!e?.source_url && !e.id,
		onFilter: i && e ? () => i(e) : void 0
	}), e?.source_url && (!e.id || i) ? /* @__PURE__ */ (0, $.jsx)("a", {
		href: tn(e.source_name || e.name),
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
function Wr({ item: e, limit: t = 5 }) {
	lr();
	let n = At(e.performer_refs, e.performers).slice(0, t).map((t) => {
		let n = t.source_avatar && t.source_actor_id && !t.has_image && !t.has_avatar ? { children: /* @__PURE__ */ (0, $.jsx)(Ke, {
			code: e.code,
			person: t
		}) } : { dangerouslySetInnerHTML: { __html: st(t.name, t, null) } }, r = X("catalog:javDiscovery.openActress", { name: Y(t) });
		return /* @__PURE__ */ (0, $.jsx)("a", {
			"data-media-avatar": "",
			href: Hr(t),
			"aria-label": r,
			...t.source_url && !t.id ? {
				target: "_blank",
				rel: "noopener noreferrer"
			} : {},
			...n
		}, t.dmm_id || t.name);
	});
	return /* @__PURE__ */ (0, $.jsx)(R, { faces: n });
}
// src/react/jav/discovery-context.ts
function Gr(e, t) {
	let n = [
		{
			id: "open",
			label: X("catalog:mediaActions.open"),
			icon: U,
			run: () => t.navigate(e.asset_id ? `/assets/${e.asset_id}` : `/works/${encodeURIComponent(e.code)}`)
		},
		{
			id: "want",
			label: X(e.asset_id ? "catalog:javWant.imported" : e.wanted ? "catalog:javWant.wanted" : "catalog:javWant.want"),
			icon: Sn,
			disabled: t.readOnly || t.wanting || !!e.wanted || !!e.asset_id,
			run: t.onWant
		},
		{
			id: "resource",
			label: X("catalog:shared.searchTorrents"),
			icon: xn,
			run: t.onResource
		}
	];
	return e.link && n.push({
		id: "source",
		label: X("catalog:shared.viewOnSite"),
		icon: nt,
		run: () => {
			window.open(e.link, "_blank", "noopener,noreferrer");
		}
	}), t.selection && n.push({
		id: "select",
		label: X(t.selection.selected.has(e.code) ? "catalog:mediaActions.deselect" : "catalog:mediaActions.select"),
		icon: He,
		run: () => t.selection?.toggle(e)
	}), {
		key: e.code,
		operations: n
	};
}
// src/react/jav/jav-facets.tsx
function Kr(e, t, n, r) {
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
function qr({ person: e, count: t, pressed: n, onClick: r }) {
	lr();
	let i = Y(e);
	return /* @__PURE__ */ (0, $.jsx)(_, {
		name: i,
		pressed: n,
		onClick: r,
		ringHtml: st(e.name, e, null),
		title: X("catalog:javReleases.facetCount", {
			name: i,
			count: t
		})
	});
}
function Jr({ studio: e }) {
	let [t, n] = (0, Q.useState)(!1);
	return e.has_logo && !t ? /* @__PURE__ */ (0, $.jsx)("img", {
		"data-list-studio-mark": "",
		src: dn(e.name, "icon", e.logo_version),
		alt: "",
		width: 16,
		height: 16,
		loading: "lazy",
		decoding: "async",
		onError: () => n(!0)
	}) : /* @__PURE__ */ (0, $.jsx)("span", {
		"data-list-studio-mark": "",
		"aria-hidden": !0,
		children: ln(e.name, 1)
	});
}
function Yr({ studio: e, count: t, pressed: n, onClick: r, showCount: i = !0 }) {
	return /* @__PURE__ */ (0, $.jsx)(v, {
		name: e.name,
		logo: e.has_logo ? dn(e.name, "icon", e.logo_version) : void 0,
		fallback: ln(e.name, 2),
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
function Xr({ name: e, studio: t }) {
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		"data-list-library": "",
		title: e,
		children: [/* @__PURE__ */ (0, $.jsx)(Jr, { studio: t || {
			name: e,
			has_logo: !1
		} }), /* @__PURE__ */ (0, $.jsx)("span", { children: e })]
	});
}
function Zr({ studio: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "inline-flex min-w-0 items-center gap-1.5",
		children: [/* @__PURE__ */ (0, $.jsx)(w, { studio: e }), /* @__PURE__ */ (0, $.jsx)("span", {
			className: "truncate",
			children: e.name
		})]
	});
}
function Qr({ studio: e }) {
	if (!e.entity_id) return null;
	let t = X("catalog:workFilters.openLibrary");
	return /* @__PURE__ */ (0, $.jsx)(d, {
		href: Lt("studio", e.name, e.entity_id),
		variant: "ghost",
		size: "small",
		iconOnly: !0,
		leadingIcon: Er,
		"aria-label": `${t} · ${e.name}`,
		title: t
	});
}
// src/react/jav/discovery-card.tsx
var $r = (e) => ({
	...e,
	cover: e.has_cover ? Dt(e, !0) : e.cover_url,
	origin: `${e.asset_id ? "asset" : "feed"}:${e.id}`
}), ei = "relative inline-grid place-items-center overflow-hidden rounded-2lg bg-background-tertiary-default";
function ti({ item: e, readOnly: t }) {
	let n = ar(), [r, i] = (0, Q.useState)("");
	(0, Q.useSyncExternalStore)(Ct.subscribe, Ct.revision);
	let a = e.cover_state;
	if (!a) return /* @__PURE__ */ (0, $.jsx)("span", {
		"data-media-nopic": "",
		children: X("catalog:shared.noCover")
	});
	if (a === "fetching" || Ct.has(e.code)) return /* @__PURE__ */ (0, $.jsx)("span", { dangerouslySetInnerHTML: { __html: wt() } });
	let o = () => {
		n.run("cover", (t) => Bt(e.code, t), (t) => {
			t.has_cover ? St(e.code, t) : i(t.message || X("catalog:javDiscovery.noOfficialCover"));
		});
	}, c = r || n.error ? "missing" : a, l = n.error || r || Tt(e);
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
				children: Et(c)
			})
		]
	});
}
function ni({ item: e, layout: t, javImage: n, readOnly: r, navigate: i, tag: a = "", onTag: o, wanting: s, onWant: l, onResource: f, badge: p, onFilterPerson: h, studioFilter: g }) {
	lr();
	let _ = !!h, v = jr(), y = e.code ? v : null, b = br(), x = !_ && l && f ? Gr(e, {
		selection: y,
		readOnly: r,
		wanting: !!s,
		navigate: i,
		onWant: l,
		onResource: f
	}) : null, S = y?.selected.has(e.code), C = !_ && !!v?.dense, w = At(e.performer_refs, e.performers), ee = on(w.map(Y)), T = w[0], te = T ? Y(T) : "", E = _ && e.duration ? qt(e.duration) : "", D = kt(e, t, n), O = e.asset_id ? `/assets/${e.asset_id}` : e.code ? `/works/${encodeURIComponent(e.code)}` : e.link, k = !e.code && !!e.link, A = (0, Q.useRef)(null), j = () => {
		k ? window.open(O, "_blank", "noopener") : e.code && !e.asset_id ? _n(A.current, e.code, () => i(O)) : i(O);
	}, M = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)("b", { children: e.code }),
		" ",
		e.title ? /* @__PURE__ */ (0, $.jsx)("span", {
			lang: nr(e.title),
			children: e.title
		}) : X("catalog:javDiscovery.titleNotFound")
	] }), N = {
		href: O,
		...k ? {
			target: "_blank",
			rel: "noopener noreferrer"
		} : {},
		onClick: (e) => {
			k || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0 || (e.preventDefault(), j());
		}
	};
	return /* @__PURE__ */ (0, $.jsxs)("article", {
		ref: A,
		"data-media-card": "",
		"data-jav-card": "",
		"data-rectangle-key": e.code || void 0,
		"data-selected": S ? "" : void 0,
		onMouseDown: $n,
		onContextMenu: x ? (e) => b.onContextMenu(e, x) : void 0,
		onKeyDown: x ? (e) => b.onKeyDown(e, x) : void 0,
		onClickCapture: (t) => {
			t.target.closest("[data-work-context-menu], [data-cast-popover]") || y && (y.mode || Xt(t)) && (t.preventDefault(), t.stopPropagation(), y.toggle(e, t.shiftKey));
		},
		onClick: (e) => {
			e.target.closest("a,button,input,[role=\"dialog\"]") || j();
		},
		children: [
			b.menu,
			D ? /* @__PURE__ */ (0, $.jsxs)("a", {
				...N,
				"data-work-card-link": "",
				tabIndex: -1,
				"aria-label": X("catalog:javDiscovery.viewDetails", { code: e.code || e.title }),
				"data-media-pic": "",
				"data-jav-cover-box": "",
				className: ei,
				children: [
					/* @__PURE__ */ (0, $.jsx)(c, {
						artwork: {
							kind: "cover",
							html: D
						},
						identity: kt(e, "small", n),
						relayout: (e) => On(e, t)
					}),
					/* @__PURE__ */ (0, $.jsx)(q, { item: e }),
					E ? /* @__PURE__ */ (0, $.jsx)("span", {
						"data-media-duration": "",
						children: E
					}) : null
				]
			}) : /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-media-pic": "",
				"data-jav-cover-box": "",
				className: ei,
				children: [/* @__PURE__ */ (0, $.jsx)(ti, {
					item: e,
					readOnly: r
				}), /* @__PURE__ */ (0, $.jsx)(q, { item: e })]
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
				children: [/* @__PURE__ */ (0, $.jsx)(Wr, {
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
								children: M
							}) : /* @__PURE__ */ (0, $.jsx)("a", {
								...N,
								"data-work-card-link": "",
								className: "no-underline focus-visible:outline-border-focus-ring",
								children: M
							})
						}),
						/* @__PURE__ */ (0, $.jsxs)("div", {
							"data-media-byline": "",
							children: [
								/* @__PURE__ */ (0, $.jsx)(Ur, {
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
										children: /* @__PURE__ */ (0, $.jsx)(Zr, { studio: e.studio_ref })
									}), /* @__PURE__ */ (0, $.jsx)(Qr, { studio: {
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
						leadingIcon: C ? nt : void 0,
						trailingIcon: C ? void 0 : nt,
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
						...ct(!!s),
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
function ri(e) {
	return e.normalize("NFKC").toLowerCase().replace(/[\s_\-‐‑‒–—―]+/g, "");
}
function ii(e, t) {
	return ri(e).includes(ri(t));
}
function ai({ value: e, onChange: t }) {
	let [n, r] = (0, Q.useState)(e), i = X("catalog:columnFilter.search", { column: X("catalog:shared.code") });
	return /* @__PURE__ */ (0, $.jsxs)("form", {
		className: "flex flex-col gap-3 p-3",
		"data-copy-interact": "",
		onSubmit: (e) => {
			e.preventDefault(), ri(n) && t(n.trim());
		},
		children: [/* @__PURE__ */ (0, $.jsx)(Le, {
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
				disabled: !ri(n),
				children: X("follow:shared.search")
			})]
		})]
	});
}
// src/react/jav/jav-release-table.tsx
var oi = {
	widths: G,
	visibility: Ae
}, si = {
	...Ne,
	taste: "taste"
};
function ci({ column: e, label: t, filters: n, onChange: r }) {
	let i = e === "people" ? "performer" : e === "tags" ? "tag" : "studio", a = Xn(n, i, void 0);
	return /* @__PURE__ */ (0, $.jsx)(Ye, {
		id: e,
		label: t,
		values: kn(n, i),
		load: async (t, n, r) => {
			let i = await Ut(a, e, n, r, t);
			return {
				items: i.items.map((t) => {
					let n = e === "people" ? t : null, r = n && Rt("performer", n.name, n.id);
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
function li({ items: a, waiting: o, empty: s, filters: l, discovery: d, studios: f = [], facets: h, javImage: g, readOnly: _, navigate: v, onTag: x, onFilter: S, onRange: C, onSort: w, wanting: ee, onWant: T, onResource: te, selecting: E = !0, tableTop: D }) {
	let A = jr(), j = br(), M = (e) => Gr(e, {
		selection: A,
		readOnly: _,
		wanting: ee(e),
		navigate: v,
		onWant: () => T(e),
		onResource: () => te(e)
	}), P = vr(d ? O : "jav-releases", d ? jt : jn, d ? k : oi), F = P.columns.filter((e) => e.required || P.visibility[e.id] !== !1), ne = d ? si : Ne, I = Object.entries(ne).find(([, e]) => e === (d?.sort ?? l?.sort))?.[0], re = d?.dir ?? l?.dir, ie = En(l?.column_filters), ae = l ? An(l, "tag") : d?.tag ? [d.tag] : [], oe = X(d ? "catalog:javTabs.discover" : "catalog:javReleases.list"), se = new Map(f.map((e) => [e.name, e])), ce = (e) => (t) => {
		t.preventDefault(), A?.mode || Xt(t) ? A?.toggle(e, t.shiftKey) : v(e.asset_id ? `/assets/${e.asset_id}` : `/works/${encodeURIComponent(e.code)}`);
	}, le = (e, t) => {
		switch (e) {
			case "name": {
				let e = kt(t, "small", g);
				return /* @__PURE__ */ (0, $.jsxs)("div", {
					"data-list-identity": "",
					children: [/* @__PURE__ */ (0, $.jsx)("button", {
						type: "button",
						"data-list-open": "",
						tabIndex: -1,
						"aria-hidden": "true",
						onClick: ce(t),
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-list-picture": "",
							children: e ? /* @__PURE__ */ (0, $.jsx)(c, {
								artwork: {
									kind: "cover",
									html: e
								},
								relayout: (e) => On(e, "small")
							}) : /* @__PURE__ */ (0, $.jsx)("span", {
								title: Tt(t) || void 0,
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
							onClick: ce(t),
							children: [
								/* @__PURE__ */ (0, $.jsx)(q, {
									item: t,
									inline: !0
								}),
								" ",
								/* @__PURE__ */ (0, $.jsx)("b", { children: t.code }),
								" ",
								t.title ? /* @__PURE__ */ (0, $.jsx)("span", {
									lang: nr(t.title),
									children: t.title
								}) : X("catalog:javDiscovery.titleNotFound")
							]
						})
					})]
				});
			}
			case "people": {
				let e = At(t.performer_refs, t.performers), n = e[0];
				return n ? /* @__PURE__ */ (0, $.jsx)(L, {
					avatar: /* @__PURE__ */ (0, $.jsx)(Wr, { item: t }),
					cast: /* @__PURE__ */ (0, $.jsx)(m, {
						people: e,
						total: t.performer_total,
						assetId: t.asset_id ?? void 0,
						code: t.code,
						subscribe: !0
					}),
					children: /* @__PURE__ */ (0, $.jsx)(Ur, {
						person: n,
						name: Y(n),
						title: n.name
					})
				}) : "—";
			}
			case "studio": return t.studio ? /* @__PURE__ */ (0, $.jsx)(Xr, {
				name: t.studio,
				studio: t.studio_ref || se.get(t.studio)
			}) : "—";
			case "tags": return t.tags?.length ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-tags": "",
				"data-list-tags": "",
				children: t.tags.map((e) => /* @__PURE__ */ (0, $.jsx)("button", {
					type: "button",
					"data-media-tag": "",
					"aria-pressed": ae.includes(e),
					onClick: () => x(e),
					children: e
				}, e))
			}) : "—";
			case "code": return t.code;
			case "dur": return qt(t.duration) || "—";
			case "score": return t.source_score == null ? "—" : `${t.source_score.toFixed(2)} / 5`;
			case "taste": return Pt(t.taste_score ?? t.score);
			case "release": return t.release_date || "—";
			default: return /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-release-actions": "",
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(u, {
					size: "small",
					variant: "ghost",
					disabled: _ || t.wanted || !!t.asset_id,
					...ct(ee(t)),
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
			n && !o && j.onKeyDown(e, M(n), t);
		},
		children: [
			j.menu,
			/* @__PURE__ */ (0, $.jsx)(Se, {
				tab: d ? "discover" : "releases",
				children: /* @__PURE__ */ (0, $.jsx)(Je, {
					preferences: P,
					label: oe
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(N, {
				ref: D,
				follow: !0,
				preferences: P,
				rectangleSelecting: !!A?.mode,
				onRectangle: E && !o && a.length ? A?.selectRectangle : void 0,
				onRowClick: E && !o && A?.mode ? (e) => {
					let t = a.find((t) => String(t.id) === e);
					t && A.toggle(t);
				} : void 0,
				children: /* @__PURE__ */ (0, $.jsxs)(qe, {
					"aria-label": oe,
					sortDescriptor: I ? {
						column: I,
						direction: re === "asc" ? "ascending" : "descending"
					} : void 0,
					onSortChange: (e) => {
						let t = ne[String(e.column)];
						t && w(t, e.direction === "ascending" ? "asc" : "desc");
					},
					children: [/* @__PURE__ */ (0, $.jsxs)(i, { children: [
						A?.mode ? /* @__PURE__ */ (0, $.jsx)(t, {
							id: "selection",
							width: 44,
							"aria-label": X("catalog:javReleases.selectVideos"),
							children: /* @__PURE__ */ (0, $.jsx)(y, {
								"data-table-selection": "",
								slot: null,
								"aria-label": X("catalog:catalogList.selectAllOnPage"),
								isSelected: A.all,
								isIndeterminate: A.mixed,
								isDisabled: o || !a.length,
								onChange: A.selectPage
							})
						}) : null,
						F.map((e) => /* @__PURE__ */ (0, $.jsx)(t, {
							id: e.id,
							isRowHeader: e.id === "name",
							allowsSorting: e.id in ne,
							...P.columnProps(e.id),
							children: ({ sortDirection: t }) => /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("span", {
								className: "flex items-center gap-0.5",
								children: [d?.headers[e.id] ?? (l && C && (e.id === "release" || e.id === "dur" || e.id === "score") ? /* @__PURE__ */ (0, $.jsx)(Xe, {
									id: e.id,
									label: e.label,
									kind: mt[e.id],
									value: ie[e.id],
									rangeQuery: e.id === "release" ? Mn(l) : void 0,
									onChange: (t) => C(e.id, t)
								}) : l && h && S && [
									"people",
									"studio",
									"tags"
								].includes(e.id) ? /* @__PURE__ */ (0, $.jsx)(ci, {
									column: e.id,
									label: e.label,
									filters: l,
									onChange: S
								}) : e.label), e.id in ne ? /* @__PURE__ */ (0, $.jsx)("span", {
									"data-sort-indicator": !0,
									"data-direction": t || void 0,
									children: /* @__PURE__ */ (0, $.jsx)(b, {})
								}) : null]
							}), /* @__PURE__ */ (0, $.jsx)(Ze, {
								preferences: P,
								id: e.id
							})] })
						}, e.id)),
						/* @__PURE__ */ (0, $.jsx)(t, {
							id: "remaining-space",
							"aria-label": X("catalog:catalogList.rowSpacer"),
							"data-table-space": "",
							width: P.spaceWidth,
							minWidth: 0
						})
					] }), /* @__PURE__ */ (0, $.jsx)(e, {
						renderEmptyState: () => s,
						children: o ? Array.from({ length: 6 }, (e, t) => /* @__PURE__ */ (0, $.jsxs)(n, {
							id: `skeleton-${t}`,
							"data-list-skeleton-row": "",
							"aria-hidden": "true",
							children: [
								A?.mode ? /* @__PURE__ */ (0, $.jsx)(r, {}) : null,
								F.map((e) => /* @__PURE__ */ (0, $.jsx)(r, { children: /* @__PURE__ */ (0, $.jsx)("span", { dangerouslySetInnerHTML: { __html: ft(e.id) } }) }, e.id)),
								/* @__PURE__ */ (0, $.jsx)(r, { "data-table-space": "" })
							]
						}, `skeleton-${t}`)) : a.map((e) => /* @__PURE__ */ (0, $.jsxs)(n, {
							id: String(e.id),
							"data-catalog-row": "",
							"data-release-row": "",
							"data-release-id": e.id,
							"data-rectangle-key": e.code,
							"data-board-selected": A?.selected.has(e.code) || void 0,
							onContextMenu: (t) => j.onContextMenu(t, M(e)),
							children: [
								A?.mode ? /* @__PURE__ */ (0, $.jsx)(r, { children: /* @__PURE__ */ (0, $.jsx)(y, {
									"data-table-selection": "",
									slot: null,
									"aria-label": X("catalog:javDiscovery.select", { code: e.code }),
									isSelected: A.selected.has(e.code),
									onChange: () => A.toggle(e)
								}) }) : null,
								F.map((t) => /* @__PURE__ */ (0, $.jsx)(r, { children: le(t.id, e) }, t.id)),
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
var ui = `<div data-catalog-tier="performers" data-skeleton="tiers">${rr("performer")}</div><div data-catalog-tier="studios">${rr("studio")}</div>`;
function di({ value: e }) {
	let t = Dn(e);
	return /* @__PURE__ */ (0, $.jsx)("span", {
		"data-jav-taste-score": "",
		title: X("catalog:javScore.taste", { score: t.score }),
		children: /* @__PURE__ */ (0, $.jsx)(x, {
			color: t.color,
			children: t.label
		})
	});
}
var fi = (e) => Bt(e).then((t) => (t.has_cover && St(e, t), t.has_cover));
function pi({ readOnly: e, receipt: t, resource: n, query: r, navigate: i, clearText: a }) {
	let [o, s] = (0, Q.useState)(() => Nn(location.search)), c = (0, Q.useSyncExternalStore)(ot().subscribe, () => In("jav-releases", 24));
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
		let n = Xn(o, e, t);
		s(n), Z({
			[e]: "",
			column_filters: n.column_filters || "",
			page: ""
		});
	}, p = (e, t) => {
		let n = kn(o, e);
		l(e, n === void 0 ? [t] : ir(n, t, !gt(n, t)));
	}, m = (e) => {
		s((t) => ({
			...t,
			column_filters: e,
			page: 1
		})), Z({
			column_filters: e,
			page: ""
		});
	}, _ = (e, t) => m(Tr(En(o.column_filters), e, t)), v = (e) => {
		s((t) => ({
			...t,
			code: e,
			page: 1
		})), Z({
			code: e,
			page: ""
		});
	}, y = En(o.column_filters), b = (e, t) => ({
		active: !!y[e],
		shouldCloseOnInteractOutside: e === "release" ? vn : void 0,
		render: (n) => /* @__PURE__ */ (0, $.jsx)(Qe, {
			label: t,
			kind: mt[e],
			value: y[e],
			rangeQuery: e === "release" ? Mn(o) : void 0,
			onChange: (t) => {
				_(e, t), n();
			}
		})
	}), x = (0, Q.useRef)(null), C = (0, Q.useRef)(null), ee = ({ pageIndex: e, pageSize: t }) => {
		let n = e + 1, r = t !== o.size;
		r && Fn("jav-releases", t), s((e) => ({
			...e,
			page: n,
			size: t
		})), Z({
			page: n > 1 ? String(n) : "",
			...r && { size: String(t) }
		}), j !== "list" && x.current?.scrollIntoView({ block: "start" });
	}, T = () => {
		s((e) => ({
			...e,
			video_format: "exclude_vr",
			performer: "",
			studio: "",
			tag: "",
			code: "",
			column_filters: "",
			q: "",
			page: 1
		})), Z({
			video_format: "",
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
	}, O = () => {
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
		let e = [...x.current?.querySelectorAll("[data-catalog-tier],[data-filter-row=\"bottom\"]") || []].map((e) => Cr(e, { drag: !0 }));
		return () => e.forEach((e) => e.destroy());
	}, []);
	let k = ot();
	(0, Q.useSyncExternalStore)(k.subscribe, k.version, k.version);
	let A = en(), j = or(), N = dt(Yt({
		active: !0,
		home: !1,
		portrait: !1
	})), P = pr({
		queryKey: Pn(o),
		queryFn: ({ signal: e }) => Wt(o, e),
		placeholderData: sn,
		retry: !1,
		refetchOnWindowFocus: !1
	}), F = P.data?.metadata_job, ne = (0, Q.useRef)(!1);
	ne.current = F?.status === "running";
	let I = Cn.getQueryData(E)?.metadata_job, ae = pr({
		queryKey: E,
		retry: !1,
		refetchOnWindowFocus: !1,
		enabled: F?.status === "running" || I?.status === "running",
		queryFn: ({ signal: e }) => Ht(e),
		refetchInterval: fn(() => ne.current)
	}), ce = ae.data && ae.dataUpdatedAt >= P.dataUpdatedAt ? ae.data.metadata_job : F, fe = ce?.status === "running", pe = (0, Q.useRef)(!1);
	(0, Q.useEffect)(() => {
		pe.current && !fe && P.refetch(), pe.current = fe;
	}, [fe, P]);
	let ge = (0, Q.useRef)(""), ve = JSON.stringify([
		o.video_format,
		o.performer,
		o.studio,
		o.tag,
		o.column_filters,
		o.q,
		o.code,
		o.sort,
		o.dir,
		o.seed
	]), be = !P.isPlaceholderData && (P.data?.metadata_unread || 0) > 0 && !fe, Se = ar(), Ce = () => void Se.run("start", async (e) => {
		let t = await xt("start", o, "", e);
		return await Cn.cancelQueries({ queryKey: E }), t;
	}, (e) => Cn.setQueryData(E, e));
	(0, Q.useEffect)(() => {
		be && !Se.busy && ge.current !== ve && (ge.current = ve, Ce());
	}, [
		be,
		ve,
		Se.busy
	]);
	let we = ar(), L = (e) => {
		we.run(String(e.id), (t) => it({ code: e.code }, t), () => {
			t(X("catalog:javWant.added")), Zt(), P.refetch();
		});
	}, R = P.data, z = (R?.facets.tags || []).map((e) => ({
		id: e.name,
		label: e.name,
		count: e.count,
		selected: An(o, "tag").includes(e.name)
	})), B = P.isPending || P.isPlaceholderData;
	Nr(B ? [] : R?.items || []);
	let Ee = B || fe && !z.length, V = R ? void 0 : P.error, H = Mr(!B), U = !!(o.video_format !== "exclude_vr" || o.performer || o.studio || o.tag || o.column_filters || o.q || o.code), W = Math.max(1, Math.ceil((R?.total || 0) / o.size));
	(0, Q.useEffect)(() => {
		!R || P.isPlaceholderData || o.page <= W || (s((e) => ({
			...e,
			page: W
		})), Z({ page: W > 1 ? String(W) : "" }));
	}, [
		R,
		P.isPlaceholderData,
		o.page,
		W
	]);
	let De = !B && !P.error && !R?.items.length ? /* @__PURE__ */ (0, $.jsx)(re, {
		icon: f,
		title: X(U ? "catalog:javReleases.noMatches" : "catalog:javReleases.emptyTitle"),
		actions: U ? /* @__PURE__ */ (0, $.jsx)(u, {
			size: "small",
			onClick: T,
			children: X("catalog:shared.clearFilters")
		}) : /* @__PURE__ */ (0, $.jsx)(d, {
			size: "small",
			href: "/subscriptions?tab=add",
			children: X("catalog:javReleases.addSubscription")
		}),
		children: X(U ? "catalog:javReleases.clearFiltersHint" : "catalog:javReleases.emptyHint")
	}) : null;
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		ref: x,
		"aria-label": X("catalog:entityHero.subscribeNewReleases"),
		"aria-busy": B || P.isFetching,
		className: "flex min-w-0 scroll-mt-24 flex-col gap-4",
		children: [
			B ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-catalog-tiers": "",
				className: me,
				"aria-busy": "true",
				dangerouslySetInnerHTML: { __html: ui }
			}) : null,
			R && (R.facets.performers.length || R.facets.studios.length) ? /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-catalog-tiers": "",
				"data-release-tiers": "",
				className: me,
				children: [R.facets.performers.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					"data-catalog-tier": "performers",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByActress"),
					children: R.facets.performers.map((e) => /* @__PURE__ */ (0, $.jsx)(qr, {
						person: e,
						count: e.count,
						pressed: An(o, "performer").includes(e.name),
						onClick: () => p("performer", e.name)
					}, e.name))
				}) : null, R.facets.studios.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					"data-catalog-tier": "studios",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByLabel"),
					children: R.facets.studios.map((e) => /* @__PURE__ */ (0, $.jsx)(Yr, {
						studio: e,
						count: e.count,
						pressed: An(o, "studio").includes(e.name),
						onClick: () => p("studio", e.name)
					}, e.name))
				}) : null]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(se, {
				label: X("catalog:javReleases.filtersLabel"),
				topLabel: X("catalog:catalogFilter.viewsAndTags"),
				attrs: {
					"data-filter-frame": "",
					"data-jav-filter": "",
					"data-catalog-frame": ""
				},
				busy: B,
				topClassName: "gap-1.5 overflow-visible",
				bottomClassName: "min-h-12",
				top: Ee || z.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					"data-catalog-scroll": "",
					children: Ee ? /* @__PURE__ */ (0, $.jsx)("div", {
						"data-filter-tag-strip": "",
						"data-skeleton": ye,
						"data-loading": "",
						"aria-hidden": !0,
						dangerouslySetInnerHTML: { __html: rn() }
					}) : /* @__PURE__ */ (0, $.jsx)(le, {
						choices: z,
						onSelect: (e) => p("tag", e)
					})
				}) : null,
				bottom: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					/* @__PURE__ */ (0, $.jsx)("span", {
						"data-catalog-readout": "",
						children: B ? /* @__PURE__ */ (0, $.jsx)("span", {
							"data-skeleton": "count",
							"aria-hidden": !0,
							className: "relative inline-block h-3.5 w-37.5 rounded-md align-middle skeleton-sheen"
						}) : U ? X("catalog:javReleases.matchedCount", {
							matched: R?.total || 0,
							count: R?.candidate_total || 0
						}) : X("catalog:countLabel.works", { count: R?.total || 0 })
					}),
					j !== "list" && /* @__PURE__ */ (0, $.jsx)(xe, { tab: "releases" }),
					U ? /* @__PURE__ */ (0, $.jsx)(ie, {
						onPress: T,
						children: X("catalog:shared.clearFilters")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(ue, {
						tools: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
							/* @__PURE__ */ (0, $.jsx)(Ue, {
								onPress: O,
								busy: o.sort === "random" && P.isFetching
							}),
							/* @__PURE__ */ (0, $.jsx)(g, { cardLayout: /* @__PURE__ */ (0, $.jsx)(ze, {
								label: X("catalog:entityFilter.javCardLayout"),
								value: A,
								options: he,
								onChange: Qn
							}) }),
							/* @__PURE__ */ (0, $.jsx)(de, {
								menu: "release-video-format",
								value: o.video_format,
								change: (e) => {
									s((t) => ({
										...t,
										video_format: e,
										page: 1
									})), Z({
										video_format: e,
										page: ""
									});
								}
							})
						] }),
						fields: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
							/* @__PURE__ */ (0, $.jsx)(oe, {
								id: "jav-release-performers",
								orderKey: "performer",
								label: X("catalog:shared.performers"),
								pending: B,
								error: V,
								withAvatar: !0,
								choices: (R?.facets.performers || []).map((e) => ({
									id: e.name,
									label: e.name,
									count: e.count,
									selected: An(o, "performer").includes(e.name),
									leading: /* @__PURE__ */ (0, $.jsx)(S, { person: e })
								})),
								onSelect: (e) => p("performer", e),
								active: kn(o, "performer") !== void 0,
								onClear: kn(o, "performer") === void 0 ? void 0 : () => l("performer", void 0)
							}),
							/* @__PURE__ */ (0, $.jsx)(oe, {
								id: "jav-release-studios",
								orderKey: "studio",
								label: X("catalog:shared.label"),
								pending: B,
								error: V,
								withAvatar: !0,
								choices: (R?.facets.studios || []).map((e) => ({
									id: e.name,
									label: e.name,
									count: e.count,
									selected: An(o, "studio").includes(e.name),
									leading: /* @__PURE__ */ (0, $.jsx)(w, { studio: e })
								})),
								onSelect: (e) => p("studio", e),
								active: kn(o, "studio") !== void 0,
								onClear: kn(o, "studio") === void 0 ? void 0 : () => l("studio", void 0)
							}),
							/* @__PURE__ */ (0, $.jsx)(oe, {
								id: "jav-release-tags",
								orderKey: "tags",
								label: X("catalog:shared.tags"),
								pending: Ee,
								error: V,
								choices: z,
								onSelect: (e) => p("tag", e),
								active: kn(o, "tag") !== void 0,
								onClear: kn(o, "tag") === void 0 ? void 0 : () => l("tag", void 0)
							})
						] }),
						sorts: /* @__PURE__ */ (0, $.jsx)(Ge, {
							group: "releases",
							sorts: Me.map(([e, t, n]) => ({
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
									render: (e) => /* @__PURE__ */ (0, $.jsx)(ai, {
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
			j === "cards" && o.column_filters ? /* @__PURE__ */ (0, $.jsx)(h, {
				encoded: o.column_filters,
				columns: [...jn, {
					id: "taste",
					label: X("catalog:javSort.taste")
				}],
				onChange: m
			}) : null,
			B && j === "cards" ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("catalog:javReleases.loading"),
				dangerouslySetInnerHTML: { __html: Qt("discover", A) }
			}) : null,
			P.error ? /* @__PURE__ */ (0, $.jsx)(ke, {
				titleKey: "catalog:javReleases.failed",
				query: P
			}) : null,
			be && Se.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				title: /* @__PURE__ */ (0, $.jsx)("span", {
					"data-copy-key": "catalog.javMetadata.requestFailed",
					children: X("catalog:javMetadata.requestFailed")
				}),
				action: /* @__PURE__ */ (0, $.jsx)(u, {
					variant: "secondary",
					size: "small",
					disabled: !!Se.busy,
					onClick: Ce,
					children: X("catalog:shared.retryNow")
				}),
				children: Se.error
			}) : null,
			fe && ce ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-jav-metadata": "",
				className: "min-w-0",
				children: /* @__PURE__ */ (0, $.jsx)($e, {
					kind: rt("jav-discovery-metadata"),
					label: X("catalog:javMetadata.loadingProgress", {
						completed: ce.completed,
						count: ce.total
					}),
					value: ce.completed,
					total: ce.total
				})
			}) : null,
			e || B ? null : /* @__PURE__ */ (0, $.jsx)(te, {
				scope: X("catalog:javReleases.coverQueueScope"),
				fetchOne: fi,
				codes: (R?.items || []).filter((e) => e.cover_state === "queued" && !e.cover_url).map((e) => e.code),
				settled: (e, n) => {
					t(e === n ? X("catalog:javReleases.coversFetched", { count: n }) : X("catalog:javReleases.coversPartial", {
						got: e,
						count: n
					})), P.refetch();
				}
			}),
			j === "cards" && De,
			we.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				children: we.error
			}) : null,
			j === "list" ? B || R ? /* @__PURE__ */ (0, $.jsx)(li, {
				empty: De,
				items: R?.items || [],
				waiting: B,
				filters: o,
				tableTop: C,
				selecting: !P.isPlaceholderData,
				studios: R?.facets.studios || [],
				javImage: k.value.javImage,
				readOnly: e,
				navigate: i,
				facets: R?.facets,
				onFilter: l,
				onRange: _,
				onTag: (e) => p("tag", e),
				onSort: D,
				wanting: (e) => we.busy === String(e.id),
				onWant: L,
				onResource: (e) => n($r(e))
			}) : null : B ? null : /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-grid": "",
				className: _e,
				style: { "--card-ratio": N },
				...H,
				children: (R?.items || []).map((t) => /* @__PURE__ */ (0, $.jsx)(ni, {
					item: t,
					layout: A,
					javImage: k.value.javImage,
					readOnly: e,
					navigate: i,
					tag: An(o, "tag"),
					onTag: (e) => p("tag", e),
					wanting: we.busy === String(t.id),
					onWant: () => L(t),
					onResource: () => n($r(t)),
					badge: o.sort === "taste" || y.taste ? /* @__PURE__ */ (0, $.jsx)(di, { value: t.taste_score }) : void 0
				}, t.id))
			}),
			R && !B ? /* @__PURE__ */ (0, $.jsx)(M, {
				label: X("catalog:javTabs.newReleases"),
				total: R.total,
				pagination: {
					pageIndex: o.page - 1,
					pageSize: o.size
				},
				onChange: ee,
				scrollTarget: j === "list" ? C : void 0,
				stickyHeader: () => x.current?.querySelector("[data-filter-frame]") ?? null,
				unit: X("catalog:catalogList.footerUnit"),
				pageUnit: X("catalog:catalogList.footerPageUnit"),
				pageSizes: je
			}) : null
		]
	});
}
// src/react/jav/online-catalog-table.tsx
var mi = er({
	rowSortingFeature: Gn,
	rowSelectionFeature: Wn,
	columnVisibilityFeature: _t,
	columnOrderingFeature: pt
}), hi = [{
	id: "select",
	label: X("catalog:javReleases.selectVideos"),
	width: 44,
	min: 44,
	max: 44,
	required: !0
}, ...mn], gi = X("catalog:javTabs.online");
function _i({ items: a, waiting: o, javImage: s, maker: l, genres: u, sorting: d, headers: f, empty: p, onSort: h, onFilter: g, onStudio: _, onTag: v }) {
	let x = jr(), S = !!x?.mode, C = !o && a.some((e) => e.code), w = vr(V, hi, H), ee = (0, Q.useMemo)(() => {
		let e = Ot();
		return e.columns(hi.map((t) => e.accessor((e) => {
			switch (t.id) {
				case "release": return e.release_date;
				case "dur": return e.duration;
				case "code": return e.code;
				default: return;
			}
		}, {
			id: t.id,
			header: t.label,
			enableSorting: B.some(([e]) => e === t.id)
		})));
	}, []), T = _r({
		features: mi,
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
			}], [n] = typeof e == "function" ? e(t) : e, r = B.find(([e]) => e === n?.id)?.[0];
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
				let e = kt(t, "small", s), n = t.code ? `/works/${encodeURIComponent(t.code)}` : t.link, r = t.code ? {} : {
					target: "_blank",
					rel: "noopener noreferrer"
				}, i = (e) => {
					t.code && x && (S || Xt(e)) && (e.preventDefault(), x.toggle(t, e.shiftKey));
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
								relayout: (e) => On(e, "small")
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
								lang: nr(t.title),
								children: t.title
							})]
						})
					})]
				});
			}
			case "people": {
				let e = At(t.performer_refs, t.performers), n = e[0];
				if (!n) return "—";
				let r = Y(n);
				return /* @__PURE__ */ (0, $.jsx)(L, {
					avatar: /* @__PURE__ */ (0, $.jsx)(Wr, { item: t }),
					cast: /* @__PURE__ */ (0, $.jsx)(m, {
						people: e,
						code: t.code,
						subscribe: !0,
						onFilter: g
					}),
					children: /* @__PURE__ */ (0, $.jsx)(Ur, {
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
						children: /* @__PURE__ */ (0, $.jsx)(Xr, {
							name: t.studio,
							studio: e
						})
					}), /* @__PURE__ */ (0, $.jsx)(Qr, { studio: e })]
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
			case "dur": return qt(t.duration) || "—";
			case "code": return t.code || "—";
			default: return /* @__PURE__ */ (0, $.jsx)(we, {
				href: t.link,
				target: "_blank",
				rel: "noopener noreferrer",
				title: t.link,
				size: "small",
				trailingIcon: nt,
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
		children: [/* @__PURE__ */ (0, $.jsx)(Se, {
			tab: "online",
			children: /* @__PURE__ */ (0, $.jsx)(Je, {
				preferences: w,
				label: gi
			})
		}), /* @__PURE__ */ (0, $.jsx)(N, {
			follow: !0,
			preferences: w,
			rectangleSelecting: S,
			onRectangle: C ? x?.selectRectangle : void 0,
			onRowClick: C && x ? (e, t) => {
				if (!S && !Xt(t)) return;
				let n = T.getRow(e)?.original;
				n?.code && x.toggle(n, t.shiftKey);
			} : void 0,
			children: /* @__PURE__ */ (0, $.jsxs)(qe, {
				"aria-label": gi,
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
							children: [f[n] ?? Kt(e.column.columnDef.header, e.getContext()), e.column.getCanSort() ? /* @__PURE__ */ (0, $.jsx)("span", {
								"data-sort-indicator": !0,
								"data-direction": t || void 0,
								children: /* @__PURE__ */ (0, $.jsx)(b, {})
							}) : null]
						}), /* @__PURE__ */ (0, $.jsx)(Ze, {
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
						children: [te.map((e) => /* @__PURE__ */ (0, $.jsx)(r, { children: e.id === "select" ? null : /* @__PURE__ */ (0, $.jsx)("span", { dangerouslySetInnerHTML: { __html: ft(e.id, !0) } }) }, e.id)), /* @__PURE__ */ (0, $.jsx)(r, { "data-table-space": "" })]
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
var vi = un(["performer"]), yi = [];
async function bi(e, t) {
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
function xi() {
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
var Si = ["release", "dur"], Ci = new Intl.Collator(void 0, {
	numeric: !0,
	sensitivity: "base"
});
function wi(e, { sort: t, dir: n }) {
	if (t === "release" && n === "desc") return e;
	let r = (e) => t === "dur" ? e.duration : t === "code" ? e.code : e.date;
	return [...e].sort((e, t) => {
		let i = r(e), a = r(t);
		if (!i || !a) return Number(!i) - Number(!a);
		let o = typeof i == "number" && typeof a == "number" ? i - a : Ci.compare(String(i), String(a));
		return n === "asc" ? o : -o;
	});
}
function Ti(e) {
	return e ? e.split(",") : [];
}
function Ei(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = n.get(r.name);
		(!e || !t.includes(e.id) && t.includes(r.id)) && n.set(r.name, r);
	}
	return [...n.values()];
}
function Di({ filters: e, data: t, people: n, selected: r, personLabel: i, pending: a, error: o, go: s, close: c }) {
	let [l, d] = (0, Q.useState)(i), f = sr("online-performer", l, vi), p = (t, n) => {
		s({
			...e,
			performer: t,
			actress: n,
			page: 1
		}), c();
	};
	return /* @__PURE__ */ (0, $.jsxs)(z, {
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
				!a && t && t.performer_options.length > 1 ? /* @__PURE__ */ (0, $.jsx)(Be, {
					size: "sm",
					"aria-label": X("catalog:javOnline.performerPage"),
					prefix: X("catalog:javOnline.performerPage"),
					selectedKey: t.selected_actress,
					onSelectionChange: (t) => {
						t !== null && p(e.performer, String(t));
					},
					children: t.performer_options.map((e) => /* @__PURE__ */ (0, $.jsx)(Ve, {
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
			}), /* @__PURE__ */ (0, $.jsx)(ae, {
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
				children: zt(o)
			})
		}) : null]
	});
}
function Oi({ navigate: e, query: t = "" }) {
	let n = lr(), [r, i] = (0, Q.useState)(xi), [o, s] = (0, Q.useState)(hn), [c, l] = (0, Q.useState)(() => new URLSearchParams(location.search).get("code") || ""), [d, f] = (0, Q.useState)(() => {
		let { release: e, dur: t } = En(new URLSearchParams(location.search).get("column_filters") || void 0);
		return {
			release: e,
			dur: t
		};
	}), [p, m] = (0, Q.useState)(gn), [h, _] = (0, Q.useState)({}), [v, y] = (0, Q.useState)(""), b = ot();
	(0, Q.useSyncExternalStore)(b.subscribe, b.version, b.version);
	let S = or(), T = en(), te = dt(Yt({
		active: !0,
		home: !1,
		portrait: !1
	})), E = X("catalog:javTabs.online"), D = X("catalog:shared.performers"), O = X("catalog:shared.label"), k = X("catalog:shared.tags"), A = X("catalog:catalogList.releaseDate"), j = mr(), M = pr({
		queryKey: ["jav-catalog", r],
		retry: !1,
		refetchOnWindowFocus: !1,
		staleTime: 3e5,
		placeholderData: sn,
		queryFn: async ({ signal: e }) => bi(await at(`/api/jav/catalog?${new URLSearchParams({
			...r,
			page: String(r.page)
		})}`, e), e)
	}), N = M.isPending || M.isPlaceholderData, P = M.isPending, F = M.data ? void 0 : M.error;
	(0, Q.useEffect)(() => {
		let e = M.data;
		if (N || !e || e.page === r.page) return;
		let t = {
			...r,
			page: e.page
		};
		j.setQueryData(["jav-catalog", t], e), i(t), Z({ page: e.page > 1 ? String(e.page) : "" });
	}, [
		r,
		M.data,
		j,
		N
	]);
	let I = (e, t = {}) => {
		i(e), Z({
			...e,
			...t,
			page: e.page > 1 ? String(e.page) : ""
		});
	}, ie = (e, t) => {
		s({
			sort: e,
			dir: t
		}), Z({
			sort: e === "release" ? "" : e,
			dir: t === "asc" ? "asc" : ""
		});
	}, ae = dr(), ce = dr(), de = dr(), fe = (0, Q.useRef)(null), pe = (0, Q.useRef)(null), ge = ur(p), ve = (e) => {
		m(e), Z({ status: e === "all" ? "" : e });
	}, be = !!(r.performer || r.actress), Se = be ? "online-performer" : r.maker ? "online-studio" : r.genre ? "online-tags" : "", Ce = v || Se, we = yr(pe, fe, "[data-glide-anchor]", Ce), L = (e) => ({
		anchor: Ce === e,
		onPointerEnter: we.hover,
		onOpenChange: (t) => y((n) => t ? e : n === e ? "" : n)
	}), R = r.actress || (N ? "" : M.data?.selected_actress || ""), z = M.data?.items ?? yi, V = (0, Q.useMemo)(() => {
		let e = t.toLocaleLowerCase();
		return e ? z.filter((t) => [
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
		].join(" ").toLocaleLowerCase().includes(e)) : z;
	}, [
		z,
		t,
		n
	]), H = Ti(r.genre), U = Kr(V, (e) => e.people, (e) => e.dmm_id, [R]), W = Kr(V, (e) => e.studio ? [e.studio] : [], (e) => e.id, [r.maker]), Oe = Kr(V, (e) => e.tags, (e) => e.id, H), ke = /* @__PURE__ */ new Map();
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
	})), G = new Set(Ei(Oe.map(({ value: e }) => e), H).map((e) => e.id)), je = Ae.filter((e) => G.has(e.id)), Me = U.find((e) => e.id === R)?.value, Ne = M.data?.performer_options.find((e) => e.id === R), Pe = Me ? Y(Me) : Ne ? Y({
		...Ne,
		id: Ne.entity_id,
		dmm_id: Ne.id
	}) : Ft(r.performer || R), Fe = W.find((e) => e.id === r.maker)?.value.name || h[`studio:${r.maker}`] || r.maker, Ie = (e) => Oe.find((t) => t.id === e)?.value.name || h[`tag:${e}`] || e, Le = (e) => {
		let t = e.dmm_id === R;
		I({
			...r,
			performer: t ? "" : e.source_name || e.name,
			actress: t ? "" : e.dmm_id || "",
			page: 1
		});
	}, Re = (e) => {
		let t = W.find((t) => t.id === e)?.value;
		t && _((n) => ({
			...n,
			[`studio:${e}`]: t.name
		})), I({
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
		I({
			...r,
			genre: n.join(","),
			page: 1
		});
	}, Ve = r.date ? { range: {
		min: r.date,
		max: r.date
	} } : d.release, He = (e, t) => {
		f(e);
		let n = { column_filters: Tr({ release: e.release }, "dur", e.dur) };
		t ? I(t, n) : Z(n);
	}, K = (e, t) => {
		let n = e === "release" && t?.range.min === t?.range.max ? String(t?.range.min || "") : "";
		He({
			...d,
			[e]: n ? void 0 : t
		}, e === "release" && n !== r.date ? {
			...r,
			date: n,
			page: 1
		} : void 0);
	}, Ue = (e) => {
		l(e), Z({ code: e });
	}, We = (e, t) => /* @__PURE__ */ (0, $.jsx)(C, {
		id: e,
		orderKey: "performer",
		label: D,
		active: be,
		toolbar: t,
		view: t ? L(e) : void 0,
		children: (e) => /* @__PURE__ */ (0, $.jsx)(Di, {
			filters: r,
			data: M.data,
			people: U,
			selected: R,
			personLabel: Pe,
			pending: N,
			error: F,
			go: I,
			close: e
		})
	}), Ke = (e, t) => /* @__PURE__ */ (0, $.jsx)(oe, {
		id: e,
		orderKey: "studio",
		toolbar: t,
		view: t ? L(e) : void 0,
		label: O,
		active: !!r.maker,
		hint: X("catalog:javOnline.facetScope"),
		onSelect: Re,
		onClear: r.maker ? () => Re("") : void 0,
		pending: N,
		error: F,
		withAvatar: !0,
		choices: W.map(({ id: e, value: t, count: n }) => ({
			id: e,
			label: t.name,
			searchTerms: [t.source_name],
			count: n,
			selected: e === r.maker,
			leading: /* @__PURE__ */ (0, $.jsx)(w, { studio: t })
		}))
	}), qe = (e, t) => /* @__PURE__ */ (0, $.jsx)(oe, {
		id: e,
		orderKey: "tags",
		toolbar: t,
		view: t ? L(e) : void 0,
		label: k,
		active: !!r.genre,
		hint: X("catalog:javOnline.facetScope"),
		onSelect: Be,
		onClear: H.length ? () => Be("") : void 0,
		pending: N,
		error: F,
		choices: Ae
	}), Je = (e) => {
		e === "performer" ? I({
			...r,
			performer: "",
			actress: "",
			page: 1
		}) : e === "maker" ? I({
			...r,
			maker: "",
			page: 1
		}) : e === "release" || e === "dur" ? K(e, void 0) : e === "code" && Ue("");
	}, Ye = [];
	be && Ye.push({
		kind: "clear",
		key: "performer",
		label: `${D} ${Pe}`
	}), r.maker && Ye.push({
		kind: "clear",
		key: "maker",
		label: `${O} ${Fe}`
	});
	for (let e of Si) {
		let t = e === "release" ? Ve : d.dur;
		t && Ye.push({
			kind: "clear",
			key: e,
			label: `${e === "release" ? A : X("catalog:catalogList.duration")} ${ht(mt[e], t.range)}`
		});
	}
	c && Ye.push({
		kind: "clear",
		key: "code",
		label: `${X("catalog:shared.code")} ${c}`
	});
	for (let e of H) Ye.push({
		kind: "untag",
		key: e,
		label: Ie(e)
	});
	let Ze = p !== "all" || !!(c || d.dur || !r.date && d.release), $e = (0, Q.useMemo)(() => N ? [] : wi(Ze ? V.filter((e) => (p === "all" || e.pre_order === (p === "preOrder")) && (!c || ii(e.code, c)) && (r.date || !d.release || wr("date", d.release.range, e.date)) && (!d.dur || wr("duration", d.dur.range, e.duration))) : V, o).map((e, t) => {
		let n = Ei(e.tags, Ti(r.genre));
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
		N,
		Ze,
		V,
		p,
		c,
		r.date,
		r.genre,
		d.release,
		d.dur,
		o
	]), q = (0, Q.useMemo)(() => $e.filter((e) => e.code), [$e]);
	Nr(q);
	let et = Mr(!N && q.length > 0), tt = o.sort !== "release" || o.dir === "asc", nt = S === "list" && (N || !!M.data), J = M.data && !N && !$e.length && !M.error && !M.data.coverUnverified ? /* @__PURE__ */ (0, $.jsx)(re, {
		icon: ne,
		title: X(V.length || t ? "catalog:javOnline.noPageMatches" : M.data.total ? "catalog:javOnline.noCoveredWorks" : "catalog:javOnline.noMatches"),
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
		"aria-busy": N,
		className: "flex min-w-0 flex-col gap-4",
		children: [
			P ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "contents",
				dangerouslySetInnerHTML: { __html: $t() }
			}) : U.length || W.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-catalog-tiers": "",
				className: me,
				children: [U.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: ae,
					"data-catalog-tier": "performers",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByActress"),
					children: U.map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(qr, {
						person: t,
						count: n,
						pressed: e === R,
						onClick: () => Le(t)
					}, e))
				}) : null, W.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: ce,
					"data-catalog-tier": "studios",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByLabel"),
					children: W.map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(Yr, {
						studio: t,
						count: n,
						pressed: e === r.maker,
						onClick: () => Re(e),
						showCount: !1
					}, e))
				}) : null]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(se, {
				label: X("catalog:catalogFilter.filterAndSort"),
				topLabel: X("catalog:catalogFilter.viewsAndTags"),
				attrs: {
					"data-filter-frame": "",
					"data-jav-filter": "",
					"data-catalog-frame": ""
				},
				topClassName: "gap-1.5 overflow-visible",
				bottomClassName: "min-h-12",
				busy: N,
				panes: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [ge.pane, /* @__PURE__ */ (0, $.jsx)("span", {
					ref: pe,
					"data-view-glide": "",
					"aria-hidden": "true"
				})] }),
				top: /* @__PURE__ */ (0, $.jsxs)("div", {
					ref: de,
					"data-catalog-scroll": "",
					children: [ge.choices(X("catalog:javOnline.pageStatus"), Ee.map(([e, t]) => ({
						key: e,
						label: X(t),
						attrs: { "data-online-status": e }
					})), ve), P ? /* @__PURE__ */ (0, $.jsx)("div", {
						"data-filter-tag-strip": "",
						"data-skeleton": ye,
						"data-loading": "",
						"aria-hidden": !0,
						dangerouslySetInnerHTML: { __html: rn() }
					}) : /* @__PURE__ */ (0, $.jsx)(le, {
						choices: je,
						onSelect: Be
					})]
				}),
				bottom: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("span", {
					"data-catalog-summary": "",
					children: [
						/* @__PURE__ */ (0, $.jsx)("span", {
							"data-catalog-readout": "",
							children: N ? /* @__PURE__ */ (0, $.jsx)("span", {
								"data-skeleton": "count",
								"aria-hidden": !0,
								className: "skeleton-sheen inline-block h-3.5 w-28 rounded-md"
							}) : M.data && (M.data.coverOmitted || Ze || t) ? X("catalog:javOnline.coveredCount", {
								shown: $e.length,
								total: M.data.total
							}) : X("catalog:countLabel.works", { count: M.data?.total || 0 })
						}),
						tt ? /* @__PURE__ */ (0, $.jsx)("span", {
							className: "whitespace-nowrap text-caption-1-regular text-text-secondary",
							children: X("catalog:javOnline.localSort")
						}) : null,
						Ze ? /* @__PURE__ */ (0, $.jsx)("span", {
							className: "whitespace-nowrap text-caption-1-regular text-text-secondary",
							children: X("catalog:javOnline.pageFilters")
						}) : null,
						!nt && /* @__PURE__ */ (0, $.jsx)(xe, { tab: "online" })
					]
				}), /* @__PURE__ */ (0, $.jsx)(ue, {
					tools: /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: /* @__PURE__ */ (0, $.jsx)(g, { cardLayout: /* @__PURE__ */ (0, $.jsx)(ze, {
						label: X("catalog:entityFilter.javCardLayout"),
						value: T,
						options: he,
						onChange: Qn
					}) }) }),
					fieldGroup: {
						ref: fe,
						role: "group",
						"aria-label": X("catalog:javDiscover.filtersLabel"),
						onPointerLeave: we.leave
					},
					fields: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						We("online-performer", !0),
						Ke("online-studio", !0),
						qe("online-tags", !0)
					] }),
					sorts: /* @__PURE__ */ (0, $.jsx)(Ge, {
						group: "javOnline",
						sorts: B.map(([e, t]) => ({
							key: e,
							label: X(t),
							ariaLabel: X(t),
							pressed: o.sort === e,
							dir: o.dir
						})),
						onSort: (e, t) => ie(e, t),
						filters: {
							release: {
								active: !!Ve,
								required: !0,
								shouldCloseOnInteractOutside: vn,
								render: (e) => /* @__PURE__ */ (0, $.jsx)(Qe, {
									label: A,
									kind: "date",
									value: Ve,
									rangeValues: V.map((e) => e.date),
									onChange: (t) => {
										K("release", t), e();
									}
								})
							},
							dur: {
								active: !!d.dur,
								render: (e) => /* @__PURE__ */ (0, $.jsx)(Qe, {
									label: X("catalog:catalogList.duration"),
									kind: "duration",
									value: d.dur,
									onChange: (t) => {
										K("dur", t), e();
									}
								})
							},
							code: {
								active: !!c,
								render: (e) => /* @__PURE__ */ (0, $.jsx)(ai, {
									value: c,
									onChange: (t) => {
										Ue(t), e();
									}
								})
							}
						}
					})
				})] })
			}),
			Ye.length ? /* @__PURE__ */ (0, $.jsx)(ee, {
				items: Ye,
				hidden: !1,
				actions: {
					toggleTag: Be,
					clearFilter: Je,
					clearAll: () => {
						l(""), f({
							release: void 0,
							dur: void 0
						}), I({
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
			N ? /* @__PURE__ */ (0, $.jsx)(a, {
				role: "status",
				children: X("catalog:javOnline.loading")
			}) : null,
			M.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				title: X("catalog:javOnline.failed"),
				action: /* @__PURE__ */ (0, $.jsx)(u, {
					variant: "secondary",
					onClick: () => void M.refetch(),
					children: X("catalog:shared.retryNow")
				}),
				children: zt(M.error)
			}) : null,
			M.data?.coverUnverified && !N ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "neutral",
				action: /* @__PURE__ */ (0, $.jsx)(u, {
					variant: "secondary",
					onClick: () => void M.refetch(),
					children: X("catalog:shared.retryNow")
				}),
				children: X("catalog:javOnline.coverUnverified")
			}) : null,
			nt ? /* @__PURE__ */ (0, $.jsx)(_i, {
				items: $e,
				waiting: N,
				javImage: b.value.javImage,
				empty: J,
				maker: r.maker,
				genres: H,
				sorting: o,
				onSort: ie,
				headers: {
					people: We("online-column-performer", !1),
					studio: Ke("online-column-studio", !1),
					tags: qe("online-column-tags", !1),
					release: /* @__PURE__ */ (0, $.jsx)(Xe, {
						id: "online-column-release",
						label: A,
						kind: "date",
						value: Ve,
						rangeValues: V.map((e) => e.date),
						onChange: (e) => K("release", e)
					}),
					dur: /* @__PURE__ */ (0, $.jsx)(Xe, {
						id: "online-column-duration",
						label: X("catalog:catalogList.duration"),
						kind: "duration",
						value: d.dur,
						onChange: (e) => K("dur", e)
					}),
					code: /* @__PURE__ */ (0, $.jsx)(C, {
						id: "online-column-code",
						label: X("catalog:shared.code"),
						active: !!c,
						children: (e) => /* @__PURE__ */ (0, $.jsx)(ai, {
							value: c,
							onChange: (t) => {
								Ue(t), e();
							}
						})
					})
				},
				onFilter: Le,
				onStudio: Re,
				onTag: Be
			}) : J,
			S === "cards" && N ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "contents",
				dangerouslySetInnerHTML: { __html: pn(te) }
			}) : null,
			S === "cards" && $e.length > 0 ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-grid": "",
				className: _e,
				style: { "--card-ratio": te },
				...et,
				children: $e.map((t) => /* @__PURE__ */ (0, $.jsx)(ni, {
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
						onPress: () => Re(t.studioOption.id),
						entityId: t.studioOption.entity_id
					} : void 0,
					badge: t.preOrder ? /* @__PURE__ */ (0, $.jsx)(x, {
						variant: "caption",
						color: "neutral",
						children: X("catalog:javOnline.preOrder")
					}) : void 0
				}, t.catalogId))
			}) : null,
			M.data && !N && M.data.pages > 1 ? /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-center justify-end gap-x-4 gap-y-2",
				children: [M.data.total > M.data.pages * M.data.size ? /* @__PURE__ */ (0, $.jsx)("span", {
					"data-copy-key": "jav.online.pageLimit",
					className: "text-caption-1-regular text-text-secondary",
					children: X("catalog:javOnline.pageLimit", { count: M.data.pages })
				}) : null, /* @__PURE__ */ (0, $.jsx)(De, {
					label: E,
					page: M.data.page,
					pages: M.data.pages,
					onPage: (e) => I({
						...r,
						page: e
					})
				})]
			}) : null
		]
	});
}
// src/react/jav/jav-page.tsx
var ki = Zn("x"), Ai = Zn("refresh-cw");
function ji({ tab: e, readOnly: t, navigate: n, receipt: r }) {
	let [i, a] = (0, Q.useState)(null), o = fr(), s = new URLSearchParams(o.search), c = (0, Q.useRef)("");
	o.pathname === "/jav" && nn(s.get("tab")) === e && (c.current = s.get("q") || "");
	let l = c.current, u = (e) => Z({ q: e });
	return /* @__PURE__ */ (0, $.jsx)(Pr, {
		readOnly: t,
		receipt: r,
		dock: e !== "wants",
		children: /* @__PURE__ */ (0, $.jsxs)("div", {
			className: ge,
			children: [e === "releases" ? /* @__PURE__ */ (0, $.jsx)(pi, {
				readOnly: t,
				receipt: r,
				resource: a,
				query: l.trim(),
				navigate: n,
				clearText: () => u("")
			}) : e === "discover" ? /* @__PURE__ */ (0, $.jsx)(Fi, {
				readOnly: t,
				receipt: r,
				resource: a,
				query: l.trim(),
				navigate: n,
				clearText: () => u("")
			}) : e === "online" ? /* @__PURE__ */ (0, $.jsx)(Oi, {
				navigate: n,
				query: l.trim()
			}) : /* @__PURE__ */ (0, $.jsx)(Vr, {
				readOnly: t,
				toast: r,
				query: l.trim(),
				clearQuery: () => u("")
			}), /* @__PURE__ */ (0, $.jsx)(F, {
				prefill: i,
				close: () => a(null),
				receipt: r
			})]
		})
	}, e);
}
var Mi = {
	release: "release_date",
	dur: "duration",
	score: "source_score",
	taste: "taste_score"
}, Ni = 24;
function Pi(e) {
	return At(e.performer_refs, e.performers).map((t) => ({
		...t,
		avatar_code: e.code
	}));
}
function Fi({ readOnly: e, receipt: t, resource: n, query: r, navigate: i, clearText: a }) {
	let o = new URLSearchParams(location.search), [s, c] = (0, Q.useState)(() => o.get("scope") === "library" ? "library" : "external"), [l, f] = (0, Q.useState)(() => o.get("tag") || ""), [p, m] = (0, Q.useState)(() => o.get("performer") || ""), [h, _] = (0, Q.useState)(() => o.get("code") || ""), [v, y] = (0, Q.useState)(() => o.get("studio") || ""), [b, ee] = (0, Q.useState)(() => En(o.get("column_filters") || void 0)), [T, te] = (0, Q.useState)(() => Nt(o).sort), [k, A] = (0, Q.useState)(() => Nt(o).direction === "asc"), j = (e = {}) => {
		f(""), m(""), y(""), _(""), ee({}), Z({
			tag: "",
			performer: "",
			studio: "",
			code: "",
			column_filters: "",
			...e
		});
	}, N = (e) => {
		e !== s && (c(e), j({ scope: e === "external" ? "" : e }));
	}, P = (e) => {
		f(e), Z({ tag: e });
	}, F = (e) => {
		m(e), Z({ performer: e });
	}, I = (e) => {
		y(e), Z({ studio: e });
	}, ae = (e) => {
		_(e), Z({ code: e });
	}, de = (e, t) => {
		let n = Tr(b, e, t);
		ee(En(n)), Z({ column_filters: n });
	}, fe = (e, t) => {
		te(e), A(t === "asc"), Z({
			sort: e === "taste" ? "" : e,
			dir: t === "asc" ? t : ""
		});
	}, pe = (0, Q.useRef)(null), ge = (0, Q.useRef)(null), ve = dr(), be = dr(), Se = yr(pe, ge, "[aria-checked=\"true\"]", s), we = (0, Q.useRef)(null);
	(0, Q.useEffect)(() => {
		let e = [...we.current?.querySelectorAll("[data-catalog-scroll],[data-filter-row=\"bottom\"]") || []].map((e) => Cr(e, { drag: !0 }));
		return () => e.forEach((e) => e.destroy());
	}, []);
	let L = ot();
	(0, Q.useSyncExternalStore)(L.subscribe, L.version, L.version);
	let R = en(), z = or(), B = (0, Q.useRef)(null), [Ee, V] = gr(O), H = dt(Yt({
		active: !0,
		home: !1,
		portrait: !1
	})), U = k ? "asc" : "desc", W = pr({
		queryKey: Mt(s, T, U),
		retry: !1,
		refetchOnWindowFocus: !1,
		queryFn: ({ signal: e }) => Vt(s, e, {
			sort: T,
			direction: U
		})
	}), De = W.data?.metadata_job, Oe = (0, Q.useRef)(!1);
	Oe.current = De?.status === "running";
	let Ae = pr({
		queryKey: E,
		retry: !1,
		refetchOnWindowFocus: !1,
		enabled: s === "external",
		queryFn: ({ signal: e }) => Ht(e),
		refetchInterval: fn(() => Oe.current)
	}), G = Ae.data && Ae.dataUpdatedAt >= W.dataUpdatedAt ? Ae.data.metadata_job : De, je = (e) => e ? `${e.job_id}:${e.status}` : "", Me = (0, Q.useRef)(""), Ne = (0, Q.useRef)(""), Pe = Ae.data?.metadata_job;
	(0, Q.useEffect)(() => {
		let e = je(Pe), t = Ne.current.endsWith(":running") && Pe && Pe.status !== "running";
		Ne.current = e, t && e !== Me.current && W.refetch();
	}, [je(Pe)]);
	let Fe = ar(), Ie = ar(), Le = (0, Q.useRef)("start"), Re = async (e, t) => {
		let n = await bt(e, {
			sort: T,
			direction: U,
			jobId: G?.job_id
		}, t);
		e !== "start" && await W.refetch({
			cancelRefetch: !0,
			throwOnError: !0
		}), await Cn.cancelQueries({ queryKey: E }), Me.current = je(n.metadata_job), Cn.setQueryData(E, n);
	}, Be = (e) => {
		Ie.busy || (Le.current = e, Ie.run(e, (t) => Re(e === "start" ? "start" : e === "stop" ? "cancel" : "refresh", t), () => {}));
	}, Ve = (0, Q.useRef)(!1), He = s === "external" && G?.status !== "running" && (W.data?.items || []).some((e) => e.metadata_state === "pending" || e.metadata_state === "stale");
	(0, Q.useEffect)(() => {
		He && !Ve.current && (Ve.current = !0, Be("start"));
	}, [He]);
	let K = W.data?.items || [], Ue = Kr(K, (e) => e.tags || [], (e) => e, [l]).map(({ id: e, count: t }) => ({
		id: e,
		label: e,
		count: t,
		selected: l === e
	})), We = Kr(K, Pi, (e) => e.name, [p]), Ke = Kr(K, (e) => e.studio_ref ? [e.studio_ref] : e.studio ? [{
		name: e.studio,
		has_logo: !1
	}] : [], (e) => e.name, [v]), qe = (e) => P(l === e ? "" : e), Je = (e) => F(p === e ? "" : e), Ye = (e) => I(v === e ? "" : e), Xe = !!(r || l || p || v || h || b.release || b.dur || b.score || b.taste), Ze = () => {
		j(), r && a();
	}, q = K.filter((e) => (!l || e.tags?.includes(l)) && (!h || ii(e.code, h)) && (!p || Pi(e).some((e) => e.name === p)) && (!v || (e.studio_ref?.name || e.studio) === v) && Object.keys(Mi).every((t) => {
		let n = b[t], r = t === "taste" ? e.taste_score ?? e.score : e[Mi[t]];
		return !n || wr(mt[t], n.range, r);
	}) && (!r || [
		e.code,
		e.title,
		e.performers,
		e.studio,
		...e.tags || [],
		...(e.performer_refs || []).map((e) => e.name)
	].join(" ").toLocaleLowerCase().includes(r.toLocaleLowerCase()))), et = (e, t) => ({
		active: !!b[e],
		shouldCloseOnInteractOutside: e === "release" ? vn : void 0,
		render: (n) => /* @__PURE__ */ (0, $.jsx)(Qe, {
			label: t,
			kind: mt[e],
			value: b[e],
			rangeValues: e === "release" ? K.map((e) => e.release_date) : void 0,
			onChange: (t) => {
				de(e, t), n();
			}
		})
	}), tt = (e, t) => {
		let n = et(e, t);
		return /* @__PURE__ */ (0, $.jsx)(C, {
			id: `discover-column-${e}`,
			label: t,
			active: n.active,
			shouldCloseOnInteractOutside: n.shouldCloseOnInteractOutside,
			children: n.render
		});
	}, nt = (e) => /* @__PURE__ */ (0, $.jsx)(ai, {
		value: h,
		onChange: (t) => {
			ae(t), e();
		}
	}), J = W.isPending, at = J || s === "external" && !Ue.length && G?.status === "running", st = W.data ? void 0 : W.error, lt = (e) => {
		let t = e ? "jav-discover" : "discover-column";
		return {
			people: /* @__PURE__ */ (0, $.jsx)(oe, {
				id: `${t}-performers`,
				orderKey: "performer",
				toolbar: e,
				label: X("catalog:shared.performers"),
				active: !!p,
				pending: J,
				error: st,
				withAvatar: !0,
				choices: We.map(({ id: e, value: t, count: n }) => ({
					id: e,
					count: n,
					label: It("performer", t.name, t.id),
					searchTerms: [t.name],
					selected: p === e,
					leading: /* @__PURE__ */ (0, $.jsx)(S, { person: t })
				})),
				onSelect: (e) => F(p === e ? "" : e),
				onClear: p ? () => F("") : void 0
			}),
			studio: /* @__PURE__ */ (0, $.jsx)(oe, {
				id: `${t}-studios`,
				orderKey: "studio",
				toolbar: e,
				label: X("catalog:shared.label"),
				active: !!v,
				pending: J,
				error: st,
				withAvatar: !0,
				choices: Ke.map(({ id: e, value: t, count: n }) => ({
					id: e,
					count: n,
					label: t.name,
					selected: v === e,
					leading: /* @__PURE__ */ (0, $.jsx)(w, { studio: t })
				})),
				onSelect: (e) => I(v === e ? "" : e),
				onClear: v ? () => I("") : void 0
			}),
			tags: /* @__PURE__ */ (0, $.jsx)(oe, {
				id: `${t}-tags`,
				orderKey: "tags",
				toolbar: e,
				label: X("catalog:shared.tags"),
				active: !!l,
				pending: at,
				error: st,
				choices: Ue,
				onSelect: qe,
				onClear: l ? () => P("") : void 0
			})
		};
	}, ut = lt(!0), Y = (e) => {
		Fe.run(String(e.id), (t) => it({ code: e.code }, t), () => {
			t(X("catalog:javWant.added")), Zt(), W.refetch();
		});
	}, ft = Math.max(0, Math.ceil(q.length / Ee.pageSize) - 1), pt = Math.min(Ee.pageIndex, ft), ht = pt * Ee.pageSize, gt = z === "list" ? q.slice(ht, ht + Ee.pageSize) : q;
	Nr(gt);
	let _t = Mr(!J), vt = !J && !W.error && !q.length ? /* @__PURE__ */ (0, $.jsx)(re, {
		icon: ne,
		title: X(Xe ? "catalog:javDiscover.noMatches" : "catalog:javDiscover.noTasteMatches"),
		actions: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(d, {
			size: "small",
			href: "/taste",
			variant: "secondary",
			children: X("catalog:javDiscover.viewTaste")
		}), Xe ? /* @__PURE__ */ (0, $.jsx)(u, {
			variant: "primary",
			size: "small",
			onClick: Ze,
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
		children: X(Xe ? "catalog:javDiscover.clearFiltersHint" : s === "library" ? "catalog:javDiscover.libraryEmptyHint" : "catalog:javDiscover.externalEmptyHint")
	}) : null;
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		ref: we,
		"aria-label": X("catalog:shared.recommendedForYou"),
		"aria-busy": J,
		className: "flex min-w-0 flex-col gap-4",
		children: [
			J ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "contents",
				dangerouslySetInnerHTML: { __html: $t() }
			}) : We.length || Ke.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-catalog-tiers": "",
				"data-discover-tiers": "",
				className: me,
				children: [We.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: ve,
					"data-catalog-tier": "performers",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByActress"),
					children: We.slice(0, Ni).map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(qr, {
						person: t,
						count: n,
						pressed: p === e,
						onClick: () => Je(e)
					}, e))
				}) : null, Ke.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: be,
					"data-catalog-tier": "studios",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByLabel"),
					children: Ke.slice(0, Ni).map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(Yr, {
						studio: t,
						count: n,
						pressed: v === e,
						onClick: () => Ye(e)
					}, e))
				}) : null]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(se, {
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
					ref: pe,
					"data-view-glide": "",
					"aria-hidden": "true"
				}),
				top: /* @__PURE__ */ (0, $.jsxs)("div", {
					"data-catalog-scroll": "",
					children: [/* @__PURE__ */ (0, $.jsxs)("div", {
						ref: ge,
						role: "radiogroup",
						"aria-label": X("catalog:javDiscover.scopeLabel"),
						"data-catalog-views": "",
						onPointerLeave: Se.leave,
						onKeyDown: wn,
						children: [[["external", X("catalog:javDiscover.external")], ["library", X("catalog:javDiscover.library")]].map(([e, t]) => /* @__PURE__ */ (0, $.jsx)("button", {
							type: "button",
							"data-catalog-view": e,
							"data-entity-press": "",
							...Tn(s === e),
							onPointerEnter: Se.hover,
							onClick: () => N(e),
							children: t
						}, e)), at || Ue.length ? /* @__PURE__ */ (0, $.jsx)("span", {
							"data-entity-sep": "",
							"aria-hidden": "true"
						}) : null]
					}), at ? /* @__PURE__ */ (0, $.jsx)("div", {
						"data-filter-tag-strip": "",
						"data-skeleton": ye,
						"data-loading": "",
						"aria-hidden": !0,
						dangerouslySetInnerHTML: { __html: rn() }
					}) : /* @__PURE__ */ (0, $.jsx)(le, {
						choices: Ue,
						onSelect: qe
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
							}) : X("catalog:countLabel.works", { count: q.length })
						}), /* @__PURE__ */ (0, $.jsx)(Ce, { currentHref: () => location.pathname + location.search })]
					}),
					z !== "list" && /* @__PURE__ */ (0, $.jsx)(xe, { tab: "discover" }),
					Xe ? /* @__PURE__ */ (0, $.jsx)(ie, {
						onPress: Ze,
						children: X("catalog:shared.clearFilters")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(ue, {
						tools: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [s === "external" ? /* @__PURE__ */ (0, $.jsx)(ce, {
							"data-entity-batch": "",
							"data-jav-metadata-update": "",
							label: G?.status === "running" ? X("catalog:javDiscover.stopUpdating") : X("catalog:javDiscover.updateMetadata"),
							disabled: J,
							"data-skeleton-action": J ? "" : void 0,
							busy: !!Ie.busy,
							icon: G?.status === "running" ? ki : Ai,
							onPress: () => Be(G?.status === "running" ? "stop" : "update")
						}) : null, /* @__PURE__ */ (0, $.jsx)(g, { cardLayout: /* @__PURE__ */ (0, $.jsx)(ze, {
							label: X("catalog:entityFilter.javCardLayout"),
							value: R,
							options: he,
							onChange: Qn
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
							onSort: (e, t) => fe(e, t),
							filters: {
								release_date: et("release", X("catalog:catalogList.releaseDate")),
								duration: et("dur", X("catalog:catalogList.duration")),
								source_score: et("score", X("catalog:javSort.siteRating")),
								taste: et("taste", X("catalog:javSort.taste")),
								code: {
									active: !!h,
									render: nt
								}
							}
						})
					})
				] })
			}),
			J && z === "cards" ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("catalog:javDiscover.loading"),
				dangerouslySetInnerHTML: { __html: Qt("discover", R) }
			}) : null,
			W.error ? /* @__PURE__ */ (0, $.jsx)(ke, {
				titleKey: "catalog:javDiscover.failed",
				query: W
			}) : null,
			s === "external" && G?.status === "running" ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-jav-metadata": "",
				className: "min-w-0",
				children: /* @__PURE__ */ (0, $.jsx)($e, {
					kind: rt("jav-discovery-metadata"),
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
					...ct(Ie.busy === "retry"),
					"aria-label": X("catalog:javMetadata.retry"),
					onClick: () => Be("retry"),
					children: X("catalog:shared.retryNow")
				}),
				children: an(G) || X("catalog:javMetadata.progress", {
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
			z === "cards" && vt,
			Fe.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				children: Fe.error
			}) : null,
			z === "list" ? J || W.data ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(li, {
				empty: vt,
				items: gt,
				waiting: J,
				tableTop: B,
				discovery: {
					sort: T,
					dir: U,
					tag: l,
					headers: {
						...lt(!1),
						release: tt("release", X("catalog:catalogList.releaseDate")),
						dur: tt("dur", X("catalog:catalogList.duration")),
						score: tt("score", X("catalog:javSort.siteRating")),
						taste: tt("taste", X("catalog:javSort.taste")),
						code: /* @__PURE__ */ (0, $.jsx)(C, {
							id: "discover-column-code",
							label: X("catalog:shared.code"),
							active: !!h,
							children: nt
						})
					}
				},
				javImage: L.value.javImage,
				readOnly: e,
				navigate: i,
				onTag: qe,
				onSort: (e, t) => {
					e !== "random" && fe(e, t);
				},
				wanting: (e) => Fe.busy === String(e.id),
				onWant: Y,
				onResource: (e) => n($r(e))
			}), J ? null : /* @__PURE__ */ (0, $.jsx)(M, {
				label: X("catalog:javTabs.discover"),
				total: q.length,
				pagination: {
					pageIndex: pt,
					pageSize: Ee.pageSize
				},
				onChange: V,
				scrollTarget: B,
				stickyHeader: () => we.current?.querySelector("[data-filter-frame]") ?? null,
				unit: X("catalog:catalogList.footerUnit"),
				pageUnit: X("catalog:catalogList.footerPageUnit")
			})] }) : null : /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-grid": "",
				className: _e,
				style: { "--card-ratio": H },
				..._t,
				children: q.map((t) => {
					let r = Dn(t.taste_score ?? t.score), a = [
						r.label,
						X("catalog:javScore.taste", { score: Pt(t.taste_score ?? t.score) }),
						W.data?.ranking_method === "mmr" && t.ranking_score != null ? X("catalog:javScore.ranking", { score: Pt(t.ranking_score) }) : "",
						t.source_score == null ? "" : X("catalog:javScore.siteRating", { rating: t.source_score.toFixed(1) }),
						...Yn(t.reasons, t.reason_codes, t.reason_params)
					].filter(Boolean).join(" · ");
					return /* @__PURE__ */ (0, $.jsx)(ni, {
						item: t,
						layout: R,
						javImage: L.value.javImage,
						readOnly: e,
						navigate: i,
						tag: l,
						onTag: P,
						wanting: Fe.busy === String(t.id),
						onWant: () => Y(t),
						onResource: () => n($r(t)),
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
export { ji as JavPage };

//# debugId=d8988825-21f5-489d-b056-5fcd2cfda867