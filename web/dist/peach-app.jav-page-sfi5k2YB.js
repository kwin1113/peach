(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "fd1f13fc-1d61-48f5-88f5-9b3e7912ffeb", e._sentryDebugIdIdentifier = "sentry-dbid-fd1f13fc-1d61-48f5-88f5-9b3e7912ffeb");
	} catch {}
})();
import { $76d00c5a4edb230a$export$76ccd210b9029917 as e, $76d00c5a4edb230a$export$816b5d811295e6bc as t, $76d00c5a4edb230a$export$b59bdbef9ce70de2 as n, $76d00c5a4edb230a$export$f6f0c3fe4ec306ea as r, $76d00c5a4edb230a$export$f850895b287ef28e as i, $ea3928288112382f$export$439d29a4e110a164 as a, $fe21c36db05242bb$export$d7b12c4107be0d61 as o, ActivityMotion as s, ArtSlot as c, Button as l, ButtonLink as u, Bx as d, COVER_STATE_TITLE as f, CastPopover as p, CatalogColumnFilterChips as m, CatalogDisplayControls as h, CatalogPerformerTile as g, CatalogStudioTile as _, Checkbox as v, ChevronSortDown as y, Chip as b, ColumnFilterAvatar as x, ColumnFilterPopover as S, ColumnFilterStudioAvatar as C, Combo as w, CountBadge as T, CoverQueue as E, DISCOVERY_METADATA_KEY as D, DISCOVERY_SORTS as O, DISCOVERY_TABLE_ID as k, DISCOVERY_TABLE_KEYS as ee, DOWNLOADS_KEY as A, DOWNLOADS_URL as j, DataTableFooter as M, DataTableFrame as N, DeleteIcon as P, DownloadDialog as F, E3 as te, EmptyFocusButton as I, EmptyState as ne, FilterActionButton as re, FilterChoiceList as ie, FilterDropdown as ae, FilterGlassRows as oe, FilterIconButton as se, FilterTagStrip as ce, FilterToolbarControls as le, ImageWithFallback as ue, Input as de, JAV_CATALOG_TIERS as fe, JAV_LAYOUTS as pe, JAV_PAGE_BODY as me, JAV_RECOMMENDATION_GRID as he, JAV_SELECTION_EVENT as ge, JAV_TAG_STRIP_SKELETON as _e, JZ as ve, JavSectionSearch as ye, JavTableToolbar as be, LibraryShortcuts as xe, LinkButton as Se, ListCredits as Ce, MediaAvatarStack as we, MenuDialog as L, Note as Te, ONLINE_SORTS as Ee, ONLINE_STATUS as R, ONLINE_TABLE_ID as z, ONLINE_TABLE_KEYS as B, OpenDetailsIcon as V, PHASES as H, Pagination as De, PerformerCredit as U, QueryErrorNote as Oe, RELEASE_COLUMN_VISIBILITY_KEY as ke, RELEASE_COLUMN_WIDTHS_KEY as Ae, RELEASE_PAGE_SIZES as je, RELEASE_SORTS as W, RELEASE_SORT_COLUMNS as Me, SEGMENT as Ne, SEGMENTED_TRACK as Pe, ScrapeSourceLabel as Fe, SearchField as Ie, SegmentedRadioGroup as Le, Segments as Re, Select as ze, SelectItem as Be, SelectItemsIcon as G, SelectionDock as Ve, Shuffle as He, SiteLabel as K, SortKeys as Ue, SourceAvatar as We, Table as Ge, TableColumnControls as Ke, TableColumnFilter as qe, TableColumnRange as Je, TableColumnResizer as Ye, TableRangeFields as Xe, TaskProgress as Ze, WANTS_KEY as Qe, WantMagnets as $e, Wt as q, __toESM as et, activityKind as tt, addWant as nt, apiGet as rt, appSettingsStore as it, avatarInner as at, busyProps as ot, cachedMagnetStates as J, cardClass as st, cardRatio as ct, castPersonName as Y, catalogListSkeletonCellHtml as lt, columnOrderingFeature as ut, columnRangeKinds as dt, columnRangeSummary as ft, columnValueSelected as pt, columnVisibilityFeature as mt, composingKey as ht, configuredClients as gt, controlDiscoveryMetadata as _t, controlReleaseMetadata as vt, coverArrived as yt, coverFetching as bt, coverFetchingHtml as xt, coverReason as St, coverStateAction as Ct, coverUrl as wt, createColumnHelper as Tt, discoveryArtwork as Et, discoveryCast as Dt, discoveryColumns as Ot, discoveryKey as kt, discoveryOrder as At, discoveryScore as jt, dmmPerformerName as Mt, entityDisplayName as Nt, entityPath as Pt, entityWriting as Ft, errorMessage as It, fetchCoverNow as Lt, fetchDiscoveries as Rt, fetchDiscoveryMetadata as zt, fetchReleaseColumn as Bt, fetchReleases as Vt, fetchWants as Ht, flexRender as Ut, fmtDur as Wt, gridLayout as Gt, hasSelectionModifier as Kt, invalidateWants as qt, javContentSkeleton as Jt, javFacetTiersHtml as Yt, javLayout as Xt, javSubscriptionPath as Zt, javTab as Qt, javTagPlaceholdersHtml as $t, jobText as en, joinList as tn, keepPreviousData as nn, lastSearchNote as rn, leadingGraphemes as an, librarySuggest as on, logoUrl as sn, metadataInterval as cn, onlineCatalogCardsHtml as ln, onlineColumns as un, onlineSorting as dn, onlineStatus as fn, openWithCardCover as pn, outsideTableDateBound as mn, pageWindow as hn, performerProfileHref as gn, pv as _n, qE as vn, queryClient as yn, radioGroupKeys as bn, radioKey as xn, readColumnFilters as Sn, recommendationScore as Cn, relayoutCovers as wn, releaseColumnSelection as Tn, releaseColumnValues as En, releaseColumns as Dn, releaseDateQuery as On, releaseFilters as kn, releaseKey as An, rememberPageSize as jn, rememberedPageSize as Mn, remoteCoverUrl as Nn, removeWants as Pn, require_jsx_runtime as Fn, require_react as In, resetWants as Ln, resourceSourceKey as Rn, restoreWants as zn, rowSelectionFeature as Bn, rowSortingFeature as Vn, searchNote as Hn, selectRange as Un, selectionSummary as Wn, serverLabelList as Gn, setReleaseColumn as Kn, spriteGlyph as qn, storeJavLayout as Jn, suppressShiftTextSelection as Yn, t as X, tableFeatures as Xn, takeJavSelection as Zn, textLang as Qn, tierPlaceholdersHtml as $n, toggleColumnValue as er, useAction$1 as tr, useCatalogView as nr, useDatalistSuggest as rr, useDense as ir, useEntityNames as ar, useFilterScope as or, useHorizontalScroller as sr, useJavAddress as cr, useQuery as lr, useQueryClient as ur, useRectangleSelection as dr, useRememberedPagination as fr, useTable as pr, useTablePreferences as mr, useViewGlide as hr, useWorkContextMenu as gr, wantName as _r, wantsInterval as vr, wireHorizontalScroller as yr, withinColumnRange as br, writeColumnFilters as xr, writeJavQuery as Z, xs as Sr } from "./peach-app.js";
import { JavBatchResources as Cr } from "./peach-app.jav-batch-resources-CwO6axQd.js";
import { ErrorLine as wr } from "./peach-app.source-view-Cxwe9GbI.js";
// src/react/jav/jav-selection.tsx
var Q = /* @__PURE__ */ et(In(), 1), $ = Fn();
function Tr(e) {
	return {
		id: e.id,
		code: e.code,
		title: e.title,
		performers: e.performers,
		performerRefs: e.performer_refs,
		studio: e.studio,
		release_date: e.release_date,
		cover: e.has_cover ? wt(e, 2) : e.online_cover_url || (e.cover_url ? Nn(e) : void 0)
	};
}
var Er = (0, Q.createContext)(null), Dr = () => (0, Q.useContext)(Er);
function Or(e) {
	let t = Dr();
	return dr(e ? t?.selectRectangle : void 0, { selecting: !!t?.mode });
}
function kr(e) {
	let t = Dr()?.visible;
	(0, Q.useEffect)(() => {
		t?.(e);
	}, [e, t]);
}
function Ar({ children: e, readOnly: t, receipt: n, dock: r = !0 }) {
	let i = ir(), [a, o] = (0, Q.useState)(!1), [s, c] = (0, Q.useState)(/* @__PURE__ */ new Map()), [u, d] = (0, Q.useState)([]), [f, p] = (0, Q.useState)(null), m = (0, Q.useRef)(null), h = (0, Q.useRef)(new URLSearchParams(location.search).get("tab") || ""), g = new Set(s.keys()), _ = Wn(g, u.map((e) => e.code)), v = (0, Q.useCallback)((e) => {
		d((t) => t.length === e.length && t.every((t, n) => t === e[n]) ? t : e), c((t) => {
			let n = e.filter((e) => t.has(e.code) && t.get(e.code) !== e);
			return n.length ? new Map([...t, ...n.map((e) => [e.code, e])]) : t;
		});
	}, []), y = (0, Q.useCallback)(() => {
		o(!1), c(/* @__PURE__ */ new Map()), m.current = null;
	}, []), b = () => c((e) => {
		let t = new Map(e);
		return u.forEach((e) => _.all ? t.delete(e.code) : t.set(e.code, e)), t;
	}), x = (e, t) => {
		if (!a && !e.length) return;
		a || o(!0);
		let n = new Set(e);
		m.current = e.at(-1) ?? null, c((e) => new Map([...t ? e : [], ...u.filter((e) => n.has(e.code)).map((e) => [e.code, e])]));
	};
	(0, Q.useEffect)(() => {
		let e = (e) => {
			let t = e instanceof CustomEvent ? e.detail : void 0;
			t && t.tab !== h.current || (e.preventDefault(), a && !t?.enter ? y() : o(!0));
		};
		return window.addEventListener(ge, e), () => window.removeEventListener(ge, e);
	}, [a, y]), (0, Q.useEffect)(() => {
		Zn(location.search) && o(!0);
	}, []), (0, Q.useEffect)(() => (a || (c(/* @__PURE__ */ new Map()), m.current = null), document.getElementById("selectMode")?.setAttribute("aria-pressed", String(a)), () => document.getElementById("selectMode")?.setAttribute("aria-pressed", "false")), [a]), (0, Q.useEffect)(() => {
		if (!a) return;
		let e = (e) => {
			e.target.closest("input:not([type=\"checkbox\"],[type=\"radio\"]),textarea,[contenteditable]:not([contenteditable=\"false\"]),dialog,[role=\"dialog\"]") || (e.key === "Escape" && (e.preventDefault(), y()), (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "a" && (e.preventDefault(), c((e) => new Map([...e, ...u.map((e) => [e.code, e])]))));
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, [
		a,
		y,
		u
	]);
	let S = (e, t = !1) => {
		o(!0);
		let n = m.current;
		m.current = e.code, c((r) => {
			let i = new Set(r.keys());
			Un(i, u.map((e) => e.code), n, e.code, t);
			let a = new Map([
				...r,
				...u.map((e) => [e.code, e]),
				[e.code, e]
			]);
			return new Map([...i].map((e) => [e, a.get(e)]));
		});
	}, C = [...s.values()].filter((e) => !e.wanted && !e.asset_id), w = (() => {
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
							let e = await nt({ code: r.code });
							e?.created && t.push(e.want.id);
						} catch (t) {
							throw Error(X("catalog:javSelection.wantPartialFailed", {
								count: e.size,
								code: r.code,
								error: It(t)
							}));
						}
						e.add(r.code), c((e) => {
							let t = new Map(e);
							return t.delete(r.code), t;
						});
					}
				} finally {
					qt();
				}
				return async () => {
					t.length && await Pn(t), await qt();
				};
			},
			receipt: () => X("catalog:javSelection.wantAdded", { count: e.size })
		};
	})(), T = { receipt: n };
	return /* @__PURE__ */ (0, $.jsxs)(Er.Provider, {
		value: {
			dense: i,
			mode: a,
			selected: g,
			toggle: S,
			visible: v,
			selectPage: b,
			selectRectangle: x,
			close: y,
			all: _.all,
			mixed: _.mixed
		},
		children: [
			/* @__PURE__ */ (0, $.jsx)("div", {
				"data-jav-selection": "",
				"data-select-mode": a ? "" : void 0,
				className: "flex min-w-0 flex-col gap-4",
				children: e
			}),
			/* @__PURE__ */ (0, $.jsxs)(Ve, {
				visible: r && a,
				count: X("catalog:javSelection.selectedCount", { count: s.size }),
				label: X("catalog:javSelection.dockLabel"),
				actions: [{
					action: w,
					items: C,
					host: T,
					disabled: t
				}],
				leading: /* @__PURE__ */ (0, $.jsx)(l, {
					size: "small",
					variant: "secondary",
					disabled: !u.length,
					onClick: b,
					children: /* @__PURE__ */ (0, $.jsx)("span", {
						"data-copy-key": `jav.selection.page.${_.all ? "clear" : "all"}`,
						children: _.all ? X("catalog:javSelection.deselectPage") : X("catalog:javSelection.selectPage")
					})
				}),
				children: [/* @__PURE__ */ (0, $.jsx)(l, {
					size: "small",
					variant: "secondary",
					disabled: !s.size,
					onClick: () => p([...s.values()].map(Tr)),
					children: X("catalog:shared.searchTorrents")
				}), /* @__PURE__ */ (0, $.jsx)(l, {
					size: "small",
					variant: "ghost",
					onClick: y,
					children: X("catalog:javSelection.exit")
				})]
			}),
			/* @__PURE__ */ (0, $.jsx)(Cr, {
				items: f,
				close: () => p(null),
				readOnly: t,
				receipt: n
			})
		]
	});
}
// src/react/wants/want-list.tsx
var jr = {
	code: X("catalog:wants.originManual"),
	feed: X("catalog:entityHero.subscribeNewReleases"),
	follow: X("catalog:entityHero.following")
}, Mr = [
	["all", X("catalog:shared.all")],
	["available", X("catalog:wants.hasMagnet")],
	["missing", X("catalog:wants.noMagnet")]
], Nr = (e) => [
	e.release_date,
	e.studio,
	e.performers,
	jr[e.origin]
].filter(Boolean).join(" · ");
function Pr({ want: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "relative inline-grid w-card-cover shrink-0 aspect-card-cover place-items-center overflow-hidden rounded-2lg bg-media-placeholder max-sm:w-24",
		children: [/* @__PURE__ */ (0, $.jsx)("span", {
			className: "text-caption-1-regular text-text-secondary",
			children: X("catalog:shared.noCover")
		}), e.cover ? /* @__PURE__ */ (0, $.jsx)(ue, {
			src: e.cover,
			alt: "",
			loading: "lazy",
			referrerPolicy: e.remote_cover ? "no-referrer" : void 0,
			className: "absolute inset-0 size-full object-cover"
		}) : null]
	});
}
function Fr({ want: e, readOnly: t, busy: n, onReset: r, onRemove: i, onDownload: a, downloads: o, provider: s, toast: c, picked: d }) {
	let f = gr(), [p, m] = (0, Q.useState)([]), h = e.link || (!p.length && e.code ? `https://javdb.com/search?q=${encodeURIComponent(e.code)}&f=all` : ""), g = h && URL.canParse(h) ? new URL(h).hostname.replace(/^www\./, "") : "", _ = Rn(e.follow_provider || g.split(".")[0] || ""), y = _ === "javdb" ? "JavDB" : _ === "javbus" ? "JavBus" : g, b = h && g && !p.some((e) => e.source === _) ? [{
		source: _,
		label: y,
		url: h
	}, ...p] : p, x = e.code && e.phase === "searching" ? rn(e) : Hn(e), S = b.map((e) => ({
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
		icon: _n,
		run: a
	}), e.phase === "given_up" && S.push({
		id: "reset",
		label: X("catalog:wants.searchAgain"),
		icon: ve,
		disabled: t || !!n,
		run: r
	}), d && S.push({
		id: "select",
		label: X(d.on ? "catalog:mediaActions.deselect" : "catalog:mediaActions.select"),
		icon: G,
		run: () => d.toggle(!d.on)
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
		className: st({ className: "flex flex-col gap-4 max-sm:p-4" }),
		children: [
			f.menu,
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 items-start gap-4 max-sm:gap-3",
				children: [
					d ? /* @__PURE__ */ (0, $.jsx)(v, {
						slot: null,
						className: "mt-1 shrink-0 self-start",
						"aria-label": X("catalog:wants.selectRow", { name: _r(e) }),
						isSelected: d.on,
						onChange: d.toggle
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(Pr, { want: e }),
					/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex min-w-0 flex-1 flex-col gap-1",
						children: [
							/* @__PURE__ */ (0, $.jsxs)("p", {
								className: "flex min-w-0 flex-wrap items-baseline gap-x-2",
								children: [/* @__PURE__ */ (0, $.jsx)("b", {
									className: "min-w-0 text-headline-medium wrap-anywhere text-text-primary",
									children: _r(e)
								}), e.code && e.title ? /* @__PURE__ */ (0, $.jsx)("span", {
									className: "min-w-0 truncate text-body-2-regular text-text-secondary",
									children: e.title
								}) : null]
							}),
							Nr(e) ? /* @__PURE__ */ (0, $.jsx)("p", {
								className: "text-body-2-regular text-text-secondary",
								children: Nr(e)
							}) : null,
							x ? /* @__PURE__ */ (0, $.jsx)("p", {
								"data-want-note": "",
								className: "text-caption-1-regular text-text-secondary",
								children: x
							}) : null,
							e.scrape_error ? /* @__PURE__ */ (0, $.jsx)(wr, {
								text: e.scrape_error,
								prefix: X("catalog:wants.metadataNotFound")
							}) : null,
							/* @__PURE__ */ (0, $.jsxs)("div", {
								"data-want-actions": "",
								className: "mt-1 flex flex-wrap items-center gap-2",
								children: [
									b.map((e) => /* @__PURE__ */ (0, $.jsx)(u, {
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
									e.phase === "given_up" ? /* @__PURE__ */ (0, $.jsx)(l, {
										variant: "secondary",
										size: "small",
										disabled: t,
										...ot(n === `reset:${e.id}`),
										onClick: r,
										children: X("catalog:wants.searchAgain")
									}) : null,
									e.phase === "searching" || e.phase === "given_up" ? /* @__PURE__ */ (0, $.jsx)(l, {
										variant: "primary",
										size: "small",
										leadingIcon: _n,
										onClick: a,
										children: X("catalog:shared.searchTorrents")
									}) : null,
									/* @__PURE__ */ (0, $.jsx)(l, {
										variant: "secondary",
										size: "small",
										leadingIcon: P,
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
			e.code && (e.phase === "searching" || e.phase === "given_up") ? /* @__PURE__ */ (0, $.jsx)($e, {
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
function Ir({ phase: e, label: t, rows: n, row: r, onRectangle: i, selecting: a }) {
	let [s, c] = (0, Q.useState)(1), [u, d] = (0, Q.useState)(20), [f, p] = (0, Q.useState)("all"), m = J(n), h = (e) => e.has_magnets ?? m.get(e.code || "") ?? !1, g = n.filter(h), _ = e !== "searching" || f === "all" ? n : n.filter((e) => h(e) === (f === "available")), v = dr(_.length ? i : void 0, {
		selecting: a,
		start: "[data-want-items]"
	}), y = hn(_.length, u, s);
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
					children: Mr.map(([e, t]) => /* @__PURE__ */ (0, $.jsxs)(o, {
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
			_.length ? null : /* @__PURE__ */ (0, $.jsx)(ne, {
				size: "compact",
				icon: vn,
				title: X("catalog:wants.noFilterMatches"),
				actions: /* @__PURE__ */ (0, $.jsx)(l, {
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
						pageSize: u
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
function Lr({ readOnly: e, toast: t, query: n = "", clearQuery: r }) {
	let [i, a] = (0, Q.useState)(""), [o, s] = (0, Q.useState)(null), c = tr(), u = lr({
		queryKey: Qe,
		queryFn: ({ signal: e }) => Ht(e),
		staleTime: 3e4,
		refetchInterval: vr
	}), d = () => {
		let n = i.trim();
		n && !e && c.run("add", (e) => nt({ code: n }, e), (e) => {
			t(e.created ? X("catalog:wants.added", { name: _r(e.want) }) : X("catalog:wants.alreadyAdded", { name: _r(e.want) })), a(""), qt();
		});
	}, f = (e) => {
		e.key === "Enter" && !ht(e.nativeEvent) && (e.preventDefault(), d());
	}, p = (e) => {
		c.run(`remove:${e.id}`, (t) => Pn([e.id], t), () => {
			t(X("catalog:wants.removed", { name: _r(e) })), qt();
		});
	}, m = (e) => {
		c.run(`reset:${e.id}`, (t) => Ln([e.id], t), () => {
			t(X("catalog:wants.backToSearching", { name: _r(e) })), qt();
		});
	}, h = u.data, g = (h?.items || []).filter((e) => !n || [
		e.code,
		e.title,
		e.performers
	].join(" ").toLocaleLowerCase().includes(n.toLocaleLowerCase())), _ = Dr(), v = !!_?.mode, [y, b] = (0, Q.useState)(/* @__PURE__ */ new Set()), [x, S] = (0, Q.useState)(null);
	(0, Q.useEffect)(() => {
		v || b(/* @__PURE__ */ new Set());
	}, [v]);
	let C = g.filter((e) => y.has(e.id)), w = g.length > 0 && C.length === g.length, T = { receipt: t }, E = {
		key: "remove",
		label: X("catalog:shared.remove"),
		reversal: "undo",
		confirm: (e) => ({
			title: X("catalog:wants.removeMany"),
			body: X("catalog:wants.removeManyBody", { count: e.length })
		}),
		run: async (e) => {
			let { previous: t } = await Pn(e.map((e) => e.id));
			return await qt(), async () => {
				await zn(t), await qt();
			};
		},
		receipt: (e) => X("catalog:wants.removedMany", { count: e.length })
	}, D = {
		key: "reset",
		label: X("catalog:wants.searchAgain"),
		reversal: "undo",
		confirm: (e) => ({
			title: X("catalog:wants.searchAgainMany"),
			body: X("catalog:wants.searchAgainManyBody", { count: e.length })
		}),
		run: async (e) => {
			let { previous: t } = await Ln(e.map((e) => e.id));
			return await qt(), async () => {
				await zn(t), await qt();
			};
		},
		receipt: (e) => X("catalog:wants.searchAgainDone", { count: e.length })
	}, O = C.filter((e) => e.code && (e.phase === "searching" || e.phase === "given_up")), k = lr({
		queryKey: A,
		queryFn: ({ signal: e }) => rt(`${j}?limit=100`, e),
		enabled: g.some((e) => e.code && (e.phase === "searching" || e.phase === "given_up"))
	}), ee = gt(k.data), M = ee[0]?.key || "";
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"aria-busy": u.isPending,
		className: "flex flex-col gap-8",
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: st({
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
							children: /* @__PURE__ */ (0, $.jsx)(de, {
								"aria-label": X("catalog:shared.code"),
								placeholder: X("catalog:wants.codePlaceholder"),
								value: i,
								isDisabled: e,
								onChange: a,
								onKeyDown: f
							})
						}), /* @__PURE__ */ (0, $.jsx)(l, {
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
			u.error ? /* @__PURE__ */ (0, $.jsx)(Oe, {
				titleKey: "catalog:wants.loadFailed",
				query: u
			}) : null,
			u.isPending ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("catalog:wants.loading"),
				dangerouslySetInnerHTML: { __html: Jt("wants") }
			}) : null,
			h?.scraping ? /* @__PURE__ */ (0, $.jsx)(Ze, {
				embedded: !0,
				kind: tt("want-scrape"),
				label: X("catalog:wants.fetchingNew")
			}) : null,
			h?.searching ? /* @__PURE__ */ (0, $.jsx)(Ze, {
				embedded: !0,
				kind: tt("want-search"),
				label: X("catalog:wants.searchingResources")
			}) : null,
			k.error ? /* @__PURE__ */ (0, $.jsx)(Oe, {
				titleKey: "catalog:wants.downloadSettingsFailed",
				query: k
			}) : null,
			k.data && !ee.length ? /* @__PURE__ */ (0, $.jsxs)(Te, {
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
			k.data && !k.data.available ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "neutral",
				children: X("catalog:wants.primaryOnly")
			}) : null,
			h && !g.length ? /* @__PURE__ */ (0, $.jsx)(ne, {
				size: "compact",
				icon: vn,
				title: X(n ? "catalog:wants.noSearchMatches" : "catalog:wants.empty"),
				actions: n && r ? /* @__PURE__ */ (0, $.jsx)(l, {
					size: "small",
					onClick: r,
					children: X("catalog:shared.clearSearch")
				}) : !n && !e ? /* @__PURE__ */ (0, $.jsx)(I, {
					target: `input[aria-label="${X("catalog:shared.code")}"]`,
					children: X("catalog:wants.addWork")
				}) : void 0,
				children: X(n ? "catalog:wants.tryOtherSearch" : "catalog:wants.emptyHint")
			}) : null,
			H.map(([n, r]) => {
				let i = g.filter((e) => e.phase === n);
				return i.length ? /* @__PURE__ */ (0, $.jsx)(Ir, {
					phase: n,
					label: r,
					rows: i,
					selecting: v,
					onRectangle: _ && !c.busy ? (e, t) => b((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e.map(Number)])) : void 0,
					row: (n) => /* @__PURE__ */ (0, $.jsx)(Fr, {
						want: n,
						readOnly: e,
						busy: c.busy,
						downloads: k.data,
						provider: M,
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
				provider: M
			}),
			/* @__PURE__ */ (0, $.jsx)(Ve, {
				visible: v,
				label: X("catalog:wants.dockLabel"),
				count: X("catalog:javSelection.selectedCount", { count: C.length }),
				actions: [{
					action: D,
					items: C.filter((e) => e.phase === "given_up"),
					host: T,
					disabled: e,
					done: () => b(/* @__PURE__ */ new Set())
				}, {
					action: E,
					items: C,
					host: T,
					disabled: e,
					done: () => b(/* @__PURE__ */ new Set())
				}],
				leading: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(l, {
					size: "small",
					variant: "secondary",
					disabled: !g.length,
					onClick: () => b(w ? /* @__PURE__ */ new Set() : new Set(g.map((e) => e.id))),
					children: X(w ? "catalog:javSelection.deselectPage" : "catalog:wants.selectAll")
				}), /* @__PURE__ */ (0, $.jsx)(l, {
					size: "small",
					variant: "secondary",
					disabled: !O.length,
					onClick: () => S(O.map(({ id: e, code: t, title: n, cover: r, performers: i, studio: a, release_date: o }) => ({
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
				children: /* @__PURE__ */ (0, $.jsx)(l, {
					size: "small",
					variant: "ghost",
					onClick: () => _?.close(),
					children: X("catalog:javSelection.exit")
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(Cr, {
				items: x,
				close: () => S(null),
				readOnly: e,
				receipt: t
			})
		]
	});
}
// src/react/jav/discovery-faces.tsx
function Rr(e) {
	return gn(e) || Zt(e.source_name || e.name);
}
function zr({ person: e, name: t, title: n, icon: r, onFilter: i }) {
	if (!t) return null;
	let a = X("catalog:entityHero.subscribeNewReleases");
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(U, {
		name: t,
		title: n,
		href: Rr(e ?? { name: t }),
		icon: r,
		external: !!e?.source_url && !e.id,
		onFilter: i && e ? () => i(e) : void 0
	}), e?.source_url && (!e.id || i) ? /* @__PURE__ */ (0, $.jsx)("a", {
		href: Zt(e.source_name || e.name),
		"data-media-credit-action": "",
		"data-inline-action": "",
		className: "inline-flex shrink-0",
		"aria-label": `${a} · ${t}`,
		title: a,
		children: /* @__PURE__ */ (0, $.jsx)(d, {
			className: "size-4",
			"aria-hidden": !0
		})
	}) : null] });
}
function Br({ item: e, limit: t = 5 }) {
	ar();
	let n = Dt(e.performer_refs, e.performers).slice(0, t).map((t) => {
		let n = t.source_avatar && t.source_actor_id && !t.has_image && !t.has_avatar ? { children: /* @__PURE__ */ (0, $.jsx)(We, {
			code: e.code,
			person: t
		}) } : { dangerouslySetInnerHTML: { __html: at(t.name, t, null) } }, r = X("catalog:javDiscovery.openActress", { name: Y(t) });
		return /* @__PURE__ */ (0, $.jsx)("a", {
			"data-media-avatar": "",
			href: Rr(t),
			"aria-label": r,
			...t.source_url && !t.id ? {
				target: "_blank",
				rel: "noopener noreferrer"
			} : {},
			...n
		}, t.dmm_id || t.name);
	});
	return /* @__PURE__ */ (0, $.jsx)(we, { faces: n });
}
// src/react/jav/discovery-context.ts
function Vr(e, t) {
	let n = [
		{
			id: "open",
			label: X("catalog:mediaActions.open"),
			icon: V,
			run: () => t.navigate(e.asset_id ? `/assets/${e.asset_id}` : `/works/${encodeURIComponent(e.code)}`)
		},
		{
			id: "want",
			label: X(e.asset_id ? "catalog:javWant.imported" : e.wanted ? "catalog:javWant.wanted" : "catalog:javWant.want"),
			icon: vn,
			disabled: t.readOnly || t.wanting || !!e.wanted || !!e.asset_id,
			run: t.onWant
		},
		{
			id: "resource",
			label: X("catalog:shared.searchTorrents"),
			icon: _n,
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
		icon: G,
		run: () => t.selection?.toggle(e)
	}), {
		key: e.code,
		operations: n
	};
}
// src/react/jav/jav-facets.tsx
function Hr(e, t, n, r) {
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
function Ur({ person: e, count: t, pressed: n, onClick: r }) {
	ar();
	let i = Y(e);
	return /* @__PURE__ */ (0, $.jsx)(g, {
		name: i,
		pressed: n,
		onClick: r,
		ringHtml: at(e.name, e, null),
		title: X("catalog:javReleases.facetCount", {
			name: i,
			count: t
		})
	});
}
function Wr({ studio: e }) {
	let [t, n] = (0, Q.useState)(!1);
	return e.has_logo && !t ? /* @__PURE__ */ (0, $.jsx)("img", {
		"data-list-studio-mark": "",
		src: sn(e.name, "icon", e.logo_version),
		alt: "",
		width: 16,
		height: 16,
		loading: "lazy",
		decoding: "async",
		onError: () => n(!0)
	}) : /* @__PURE__ */ (0, $.jsx)("span", {
		"data-list-studio-mark": "",
		"aria-hidden": !0,
		children: an(e.name, 1)
	});
}
function Gr({ studio: e, count: t, pressed: n, onClick: r, showCount: i = !0 }) {
	return /* @__PURE__ */ (0, $.jsx)(_, {
		name: e.name,
		logo: e.has_logo ? sn(e.name, "icon", e.logo_version) : void 0,
		fallback: an(e.name, 2),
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
function Kr({ name: e, studio: t }) {
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		"data-list-library": "",
		title: e,
		children: [/* @__PURE__ */ (0, $.jsx)(Wr, { studio: t || {
			name: e,
			has_logo: !1
		} }), /* @__PURE__ */ (0, $.jsx)("span", { children: e })]
	});
}
function qr({ studio: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "inline-flex min-w-0 items-center gap-1.5",
		children: [/* @__PURE__ */ (0, $.jsx)(C, { studio: e }), /* @__PURE__ */ (0, $.jsx)("span", {
			className: "truncate",
			children: e.name
		})]
	});
}
function Jr({ studio: e }) {
	if (!e.entity_id) return null;
	let t = X("catalog:workFilters.openLibrary");
	return /* @__PURE__ */ (0, $.jsx)(u, {
		href: Pt("studio", e.name, e.entity_id),
		variant: "ghost",
		size: "small",
		iconOnly: !0,
		leadingIcon: Sr,
		"aria-label": `${t} · ${e.name}`,
		title: t
	});
}
// src/react/jav/discovery-card.tsx
var Yr = (e) => ({
	...e,
	cover: e.has_cover ? wt(e, !0) : e.cover_url,
	origin: `${e.asset_id ? "asset" : "feed"}:${e.id}`
}), Xr = "relative inline-grid place-items-center overflow-hidden rounded-2lg bg-background-tertiary-default";
function Zr({ item: e, readOnly: t }) {
	let n = tr(), [r, i] = (0, Q.useState)("");
	(0, Q.useSyncExternalStore)(bt.subscribe, bt.revision);
	let a = e.cover_state;
	if (!a) return /* @__PURE__ */ (0, $.jsx)("span", {
		"data-media-nopic": "",
		children: X("catalog:shared.noCover")
	});
	if (a === "fetching" || bt.has(e.code)) return /* @__PURE__ */ (0, $.jsx)("span", { dangerouslySetInnerHTML: { __html: xt() } });
	let o = () => {
		n.run("cover", (t) => Lt(e.code, t), (t) => {
			t.has_cover ? yt(e.code, t) : i(t.message || X("catalog:javDiscovery.noOfficialCover"));
		});
	}, c = r || n.error ? "missing" : a, u = n.error || r || St(e);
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
				children: f[c]
			}),
			u ? /* @__PURE__ */ (0, $.jsx)("span", {
				className: "line-clamp-3 text-caption-1-regular text-text-secondary",
				title: u,
				children: u
			}) : null,
			t ? null : /* @__PURE__ */ (0, $.jsx)(l, {
				size: "small",
				variant: "secondary",
				className: "mt-1",
				onClick: o,
				children: Ct(c)
			})
		]
	});
}
function Qr({ item: e, layout: t, javImage: n, readOnly: r, navigate: i, tag: a = "", onTag: o, wanting: s, onWant: d, onResource: f, badge: m, onFilterPerson: h, studioFilter: g }) {
	ar();
	let _ = !!h, v = Dr(), y = e.code ? v : null, b = gr(), x = !_ && d && f ? Vr(e, {
		selection: y,
		readOnly: r,
		wanting: !!s,
		navigate: i,
		onWant: d,
		onResource: f
	}) : null, S = y?.selected.has(e.code), C = !_ && !!v?.dense, w = Dt(e.performer_refs, e.performers), T = tn(w.map(Y)), E = w[0], D = E ? Y(E) : "", O = _ && e.duration ? Wt(e.duration) : "", k = Et(e, t, n), ee = e.asset_id ? `/assets/${e.asset_id}` : e.code ? `/works/${encodeURIComponent(e.code)}` : e.link, A = !e.code && !!e.link, j = (0, Q.useRef)(null), M = () => {
		A ? window.open(ee, "_blank", "noopener") : e.code && !e.asset_id ? pn(j.current, e.code, () => i(ee)) : i(ee);
	}, N = /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)("b", { children: e.code }),
		" ",
		e.title ? /* @__PURE__ */ (0, $.jsx)("span", {
			lang: Qn(e.title),
			children: e.title
		}) : X("catalog:javDiscovery.titleNotFound")
	] }), P = {
		href: ee,
		...A ? {
			target: "_blank",
			rel: "noopener noreferrer"
		} : {},
		onClick: (e) => {
			A || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0 || (e.preventDefault(), M());
		}
	};
	return /* @__PURE__ */ (0, $.jsxs)("article", {
		ref: j,
		"data-media-card": "",
		"data-jav-card": "",
		"data-rectangle-key": e.code || void 0,
		"data-selected": S ? "" : void 0,
		onMouseDown: Yn,
		onContextMenu: x ? (e) => b.onContextMenu(e, x) : void 0,
		onKeyDown: x ? (e) => b.onKeyDown(e, x) : void 0,
		onClickCapture: (t) => {
			t.target.closest("[data-work-context-menu], [data-cast-popover]") || y && (y.mode || Kt(t)) && (t.preventDefault(), t.stopPropagation(), y.toggle(e, t.shiftKey));
		},
		onClick: (e) => {
			e.target.closest("a,button,input,[role=\"dialog\"]") || M();
		},
		children: [
			b.menu,
			k ? /* @__PURE__ */ (0, $.jsxs)("a", {
				...P,
				"data-work-card-link": "",
				tabIndex: -1,
				"aria-label": X("catalog:javDiscovery.viewDetails", { code: e.code || e.title }),
				"data-media-pic": "",
				"data-jav-cover-box": "",
				className: Xr,
				children: [/* @__PURE__ */ (0, $.jsx)(c, {
					artwork: {
						kind: "cover",
						html: k
					},
					identity: Et(e, "small", n),
					relayout: (e) => wn(e, t)
				}), O ? /* @__PURE__ */ (0, $.jsx)("span", {
					"data-media-duration": "",
					children: O
				}) : null]
			}) : /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-pic": "",
				"data-jav-cover-box": "",
				className: Xr,
				children: /* @__PURE__ */ (0, $.jsx)(Zr, {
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
				children: [/* @__PURE__ */ (0, $.jsx)(Br, {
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
								children: N
							}) : /* @__PURE__ */ (0, $.jsx)("a", {
								...P,
								"data-work-card-link": "",
								className: "no-underline focus-visible:outline-border-focus-ring",
								children: N
							})
						}),
						/* @__PURE__ */ (0, $.jsxs)("div", {
							"data-media-byline": "",
							children: [
								/* @__PURE__ */ (0, $.jsx)(zr, {
									person: E,
									name: D,
									title: T,
									onFilter: h,
									icon: !0
								}),
								/* @__PURE__ */ (0, $.jsx)(p, {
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
										children: /* @__PURE__ */ (0, $.jsx)(qr, { studio: e.studio_ref })
									}), /* @__PURE__ */ (0, $.jsx)(Jr, { studio: {
										name: e.studio_ref.name,
										entity_id: g.entityId
									} })] }) : null]
								}) : null
							]
						}),
						/* @__PURE__ */ (0, $.jsxs)("div", {
							"data-jav-tags": "",
							"data-media-tags": "",
							children: [m, (e.tags || []).slice(0, 4).map((e) => /* @__PURE__ */ (0, $.jsx)("button", {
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
					e.link ? /* @__PURE__ */ (0, $.jsx)(u, {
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
						children: C ? null : _ ? /* @__PURE__ */ (0, $.jsx)(K, {
							site: "dmm",
							label: "DMM"
						}) : /* @__PURE__ */ (0, $.jsx)("span", {
							"data-external-link-label": "",
							children: X("catalog:shared.viewOnSite")
						})
					}) : null,
					d ? /* @__PURE__ */ (0, $.jsx)(l, {
						variant: "ghost",
						size: C ? "small" : "medium",
						disabled: r || e.wanted || !!e.asset_id,
						...ot(!!s),
						onClick: d,
						children: e.asset_id ? X("catalog:javWant.imported") : e.wanted ? X("catalog:javWant.wanted") : X("catalog:javWant.want")
					}) : null,
					f ? /* @__PURE__ */ (0, $.jsx)(l, {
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
function $r(e) {
	return e.normalize("NFKC").toLowerCase().replace(/[\s_\-‐‑‒–—―]+/g, "");
}
function ei(e, t) {
	return $r(e).includes($r(t));
}
function ti({ value: e, onChange: t }) {
	let [n, r] = (0, Q.useState)(e), i = X("catalog:columnFilter.search", { column: X("catalog:shared.code") });
	return /* @__PURE__ */ (0, $.jsxs)("form", {
		className: "flex flex-col gap-3 p-3",
		"data-copy-interact": "",
		onSubmit: (e) => {
			e.preventDefault(), $r(n) && t(n.trim());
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
			children: [/* @__PURE__ */ (0, $.jsx)(l, {
				variant: "ghost",
				size: "small",
				type: "button",
				disabled: !e,
				onClick: () => t(""),
				children: X("catalog:shared.clearFilters")
			}), /* @__PURE__ */ (0, $.jsx)(l, {
				size: "small",
				type: "submit",
				disabled: !$r(n),
				children: X("follow:shared.search")
			})]
		})]
	});
}
// src/react/jav/jav-release-table.tsx
var ni = {
	widths: Ae,
	visibility: ke
}, ri = {
	...Me,
	taste: "taste"
};
function ii({ column: e, label: t, filters: n, onChange: r }) {
	let i = e === "people" ? "performer" : e === "tags" ? "tag" : "studio", a = Kn(n, i, void 0);
	return /* @__PURE__ */ (0, $.jsx)(qe, {
		id: e,
		label: t,
		values: Tn(n, i),
		load: async (t, n, r) => {
			let i = await Bt(a, e, n, r, t);
			return {
				items: i.items.map((t) => {
					let n = e === "people" ? t : null, r = n && Ft("performer", n.name, n.id);
					return {
						id: t.name,
						label: t.name,
						count: t.count,
						searchTerms: [...n?.aliases || [], ...[r?.ja, r?.zh_cn].filter((e) => !!e)],
						leading: n ? /* @__PURE__ */ (0, $.jsx)(x, { person: n }) : void 0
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
function ai({ items: a, waiting: o, empty: s, filters: u, discovery: d, studios: m = [], facets: h, javImage: g, readOnly: _, navigate: b, onTag: x, onFilter: S, onRange: C, onSort: w, wanting: T, onWant: E, onResource: D, selecting: O = !0, tableTop: A }) {
	let j = Dr(), M = gr(), P = (e) => Vr(e, {
		selection: j,
		readOnly: _,
		wanting: T(e),
		navigate: b,
		onWant: () => E(e),
		onResource: () => D(e)
	}), F = mr(d ? k : "jav-releases", d ? Ot : Dn, d ? ee : ni), te = F.columns.filter((e) => e.required || F.visibility[e.id] !== !1), I = d ? ri : Me, ne = Object.entries(I).find(([, e]) => e === (d?.sort ?? u?.sort))?.[0], re = d?.dir ?? u?.dir, ie = Sn(u?.column_filters), ae = u ? En(u, "tag") : d?.tag ? [d.tag] : [], oe = X(d ? "catalog:javTabs.discover" : "catalog:javReleases.list"), se = new Map(m.map((e) => [e.name, e])), ce = (e) => (t) => {
		t.preventDefault(), j?.mode || Kt(t) ? j?.toggle(e, t.shiftKey) : b(e.asset_id ? `/assets/${e.asset_id}` : `/works/${encodeURIComponent(e.code)}`);
	}, le = (e, t) => {
		switch (e) {
			case "name": {
				let e = Et(t, "small", g);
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
								relayout: (e) => wn(e, "small")
							}) : /* @__PURE__ */ (0, $.jsx)("span", {
								title: St(t) || void 0,
								children: t.cover_state ? f[t.cover_state] : X("catalog:shared.noCover")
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
								/* @__PURE__ */ (0, $.jsx)("b", { children: t.code }),
								" ",
								t.title ? /* @__PURE__ */ (0, $.jsx)("span", {
									lang: Qn(t.title),
									children: t.title
								}) : X("catalog:javDiscovery.titleNotFound")
							]
						})
					})]
				});
			}
			case "people": {
				let e = Dt(t.performer_refs, t.performers), n = e[0];
				return n ? /* @__PURE__ */ (0, $.jsx)(Ce, {
					avatar: /* @__PURE__ */ (0, $.jsx)(Br, { item: t }),
					cast: /* @__PURE__ */ (0, $.jsx)(p, {
						people: e,
						total: t.performer_total,
						assetId: t.asset_id ?? void 0,
						code: t.code,
						subscribe: !0
					}),
					children: /* @__PURE__ */ (0, $.jsx)(zr, {
						person: n,
						name: Y(n),
						title: n.name
					})
				}) : "—";
			}
			case "studio": return t.studio ? /* @__PURE__ */ (0, $.jsx)(Kr, {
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
			case "dur": return Wt(t.duration) || "—";
			case "score": return t.source_score == null ? "—" : `${t.source_score.toFixed(2)} / 5`;
			case "taste": return jt(t.taste_score ?? t.score);
			case "release": return t.release_date || "—";
			default: return /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-release-actions": "",
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(l, {
					size: "small",
					variant: "ghost",
					disabled: _ || t.wanted || !!t.asset_id,
					...ot(T(t)),
					onClick: () => E(t),
					children: t.asset_id ? X("catalog:javWant.imported") : t.wanted ? X("catalog:javWant.wanted") : X("catalog:javWant.want")
				}), /* @__PURE__ */ (0, $.jsx)(l, {
					size: "small",
					variant: "secondary",
					onClick: () => D(t),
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
			n && !o && M.onKeyDown(e, P(n), t);
		},
		children: [
			M.menu,
			/* @__PURE__ */ (0, $.jsx)(be, {
				tab: d ? "discover" : "releases",
				children: /* @__PURE__ */ (0, $.jsx)(Ke, {
					preferences: F,
					label: oe
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(N, {
				ref: A,
				follow: !0,
				preferences: F,
				rectangleSelecting: !!j?.mode,
				onRectangle: O && !o && a.length ? j?.selectRectangle : void 0,
				onRowClick: O && !o && j?.mode ? (e) => {
					let t = a.find((t) => String(t.id) === e);
					t && j.toggle(t);
				} : void 0,
				children: /* @__PURE__ */ (0, $.jsxs)(Ge, {
					"aria-label": oe,
					sortDescriptor: ne ? {
						column: ne,
						direction: re === "asc" ? "ascending" : "descending"
					} : void 0,
					onSortChange: (e) => {
						let t = I[String(e.column)];
						t && w(t, e.direction === "ascending" ? "asc" : "desc");
					},
					children: [/* @__PURE__ */ (0, $.jsxs)(i, { children: [
						j?.mode ? /* @__PURE__ */ (0, $.jsx)(t, {
							id: "selection",
							width: 44,
							"aria-label": X("catalog:javReleases.selectVideos"),
							children: /* @__PURE__ */ (0, $.jsx)(v, {
								"data-table-selection": "",
								slot: null,
								"aria-label": X("catalog:catalogList.selectAllOnPage"),
								isSelected: j.all,
								isIndeterminate: j.mixed,
								isDisabled: o || !a.length,
								onChange: j.selectPage
							})
						}) : null,
						te.map((e) => /* @__PURE__ */ (0, $.jsx)(t, {
							id: e.id,
							isRowHeader: e.id === "name",
							allowsSorting: e.id in I,
							...F.columnProps(e.id),
							children: ({ sortDirection: t }) => /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("span", {
								className: "flex items-center gap-0.5",
								children: [d?.headers[e.id] ?? (u && C && (e.id === "release" || e.id === "dur" || e.id === "score") ? /* @__PURE__ */ (0, $.jsx)(Je, {
									id: e.id,
									label: e.label,
									kind: dt[e.id],
									value: ie[e.id],
									rangeQuery: e.id === "release" ? On(u) : void 0,
									onChange: (t) => C(e.id, t)
								}) : u && h && S && [
									"people",
									"studio",
									"tags"
								].includes(e.id) ? /* @__PURE__ */ (0, $.jsx)(ii, {
									column: e.id,
									label: e.label,
									filters: u,
									onChange: S
								}) : e.label), e.id in I ? /* @__PURE__ */ (0, $.jsx)("span", {
									"data-sort-indicator": !0,
									"data-direction": t || void 0,
									children: /* @__PURE__ */ (0, $.jsx)(y, {})
								}) : null]
							}), /* @__PURE__ */ (0, $.jsx)(Ye, {
								preferences: F,
								id: e.id
							})] })
						}, e.id)),
						/* @__PURE__ */ (0, $.jsx)(t, {
							id: "remaining-space",
							"aria-label": X("catalog:catalogList.rowSpacer"),
							"data-table-space": "",
							width: F.spaceWidth,
							minWidth: 0
						})
					] }), /* @__PURE__ */ (0, $.jsx)(e, {
						renderEmptyState: () => s,
						children: o ? Array.from({ length: 6 }, (e, t) => /* @__PURE__ */ (0, $.jsxs)(n, {
							id: `skeleton-${t}`,
							"data-list-skeleton-row": "",
							"aria-hidden": "true",
							children: [
								j?.mode ? /* @__PURE__ */ (0, $.jsx)(r, {}) : null,
								te.map((e) => /* @__PURE__ */ (0, $.jsx)(r, { children: /* @__PURE__ */ (0, $.jsx)("span", { dangerouslySetInnerHTML: { __html: lt(e.id) } }) }, e.id)),
								/* @__PURE__ */ (0, $.jsx)(r, { "data-table-space": "" })
							]
						}, `skeleton-${t}`)) : a.map((e) => /* @__PURE__ */ (0, $.jsxs)(n, {
							id: String(e.id),
							"data-catalog-row": "",
							"data-release-row": "",
							"data-release-id": e.id,
							"data-rectangle-key": e.code,
							"data-board-selected": j?.selected.has(e.code) || void 0,
							onContextMenu: (t) => M.onContextMenu(t, P(e)),
							children: [
								j?.mode ? /* @__PURE__ */ (0, $.jsx)(r, { children: /* @__PURE__ */ (0, $.jsx)(v, {
									"data-table-selection": "",
									slot: null,
									"aria-label": X("catalog:javDiscovery.select", { code: e.code }),
									isSelected: j.selected.has(e.code),
									onChange: () => j.toggle(e)
								}) }) : null,
								te.map((t) => /* @__PURE__ */ (0, $.jsx)(r, { children: le(t.id, e) }, t.id)),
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
var oi = `<div data-catalog-tier="performers" data-skeleton="tiers">${$n("performer")}</div><div data-catalog-tier="studios">${$n("studio")}</div>`;
function si({ value: e }) {
	let t = Cn(e);
	return /* @__PURE__ */ (0, $.jsx)("span", {
		"data-jav-taste-score": "",
		title: X("catalog:javScore.taste", { score: t.score }),
		children: /* @__PURE__ */ (0, $.jsx)(b, {
			color: t.color,
			children: t.label
		})
	});
}
var ci = (e) => Lt(e).then((t) => (t.has_cover && yt(e, t), t.has_cover));
function li({ readOnly: e, receipt: t, resource: n, query: r, navigate: i, clearText: a }) {
	let [o, s] = (0, Q.useState)(() => kn(location.search)), c = (0, Q.useSyncExternalStore)(it().subscribe, () => Mn("jav-releases", 24));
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
	let f = (e, t) => {
		let n = Kn(o, e, t);
		s(n), Z({
			[e]: "",
			column_filters: n.column_filters || "",
			page: ""
		});
	}, p = (e, t) => {
		let n = Tn(o, e);
		f(e, n === void 0 ? [t] : er(n, t, !pt(n, t)));
	}, g = (e) => {
		s((t) => ({
			...t,
			column_filters: e,
			page: 1
		})), Z({
			column_filters: e,
			page: ""
		});
	}, _ = (e, t) => g(xr(Sn(o.column_filters), e, t)), v = (e) => {
		s((t) => ({
			...t,
			code: e,
			page: 1
		})), Z({
			code: e,
			page: ""
		});
	}, y = Sn(o.column_filters), b = (e, t) => ({
		active: !!y[e],
		shouldCloseOnInteractOutside: e === "release" ? mn : void 0,
		render: (n) => /* @__PURE__ */ (0, $.jsx)(Xe, {
			label: t,
			kind: dt[e],
			value: y[e],
			rangeQuery: e === "release" ? On(o) : void 0,
			onChange: (t) => {
				_(e, t), n();
			}
		})
	}), S = (0, Q.useRef)(null), w = (0, Q.useRef)(null), T = ({ pageIndex: e, pageSize: t }) => {
		let n = e + 1, r = t !== o.size;
		r && jn("jav-releases", t), s((e) => ({
			...e,
			page: n,
			size: t
		})), Z({
			page: n > 1 ? String(n) : "",
			...r && { size: String(t) }
		}), N !== "list" && S.current?.scrollIntoView({ block: "start" });
	}, O = () => {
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
	}, k = (e, t) => {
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
	}, ee = () => {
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
		let e = [...S.current?.querySelectorAll("[data-catalog-tier],[data-filter-row=\"bottom\"]") || []].map((e) => yr(e, { drag: !0 }));
		return () => e.forEach((e) => e.destroy());
	}, []);
	let A = it();
	(0, Q.useSyncExternalStore)(A.subscribe, A.version, A.version);
	let j = Xt(), N = nr(), P = ct(Gt({
		active: !0,
		home: !1,
		portrait: !1
	})), F = lr({
		queryKey: An(o),
		queryFn: ({ signal: e }) => Vt(o, e),
		placeholderData: nn,
		retry: !1,
		refetchOnWindowFocus: !1
	}), te = F.data?.metadata_job, I = (0, Q.useRef)(!1);
	I.current = te?.status === "running";
	let ie = yn.getQueryData(D)?.metadata_job, se = lr({
		queryKey: D,
		retry: !1,
		refetchOnWindowFocus: !1,
		enabled: te?.status === "running" || ie?.status === "running",
		queryFn: ({ signal: e }) => zt(e),
		refetchInterval: cn(() => I.current)
	}), ue = se.data && se.dataUpdatedAt >= F.dataUpdatedAt ? se.data.metadata_job : te, de = ue?.status === "running", me = (0, Q.useRef)(!1);
	(0, Q.useEffect)(() => {
		me.current && !de && F.refetch(), me.current = de;
	}, [de, F]);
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
	]), be = !F.isPlaceholderData && (F.data?.metadata_unread || 0) > 0 && !de, xe = tr(), Se = () => void xe.run("start", async (e) => {
		let t = await vt("start", o, "", e);
		return await yn.cancelQueries({ queryKey: D }), t;
	}, (e) => yn.setQueryData(D, e));
	(0, Q.useEffect)(() => {
		be && !xe.busy && ge.current !== ve && (ge.current = ve, Se());
	}, [
		be,
		ve,
		xe.busy
	]);
	let Ce = tr(), we = (e) => {
		Ce.run(String(e.id), (t) => nt({ code: e.code }, t), () => {
			t(X("catalog:javWant.added")), qt(), F.refetch();
		});
	}, L = F.data, Ee = (L?.facets.tags || []).map((e) => ({
		id: e.name,
		label: e.name,
		count: e.count,
		selected: En(o, "tag").includes(e.name)
	})), R = F.isPending || F.isPlaceholderData;
	kr(R ? [] : L?.items || []);
	let z = R || de && !Ee.length, B = L ? void 0 : F.error, V = Or(!R), H = !!(o.performer || o.studio || o.tag || o.column_filters || o.q || o.code), De = Math.max(1, Math.ceil((L?.total || 0) / o.size));
	(0, Q.useEffect)(() => {
		!L || F.isPlaceholderData || o.page <= De || (s((e) => ({
			...e,
			page: De
		})), Z({ page: De > 1 ? String(De) : "" }));
	}, [
		L,
		F.isPlaceholderData,
		o.page,
		De
	]);
	let U = !R && !F.error && !L?.items.length ? /* @__PURE__ */ (0, $.jsx)(ne, {
		icon: d,
		title: X(H ? "catalog:javReleases.noMatches" : "catalog:javReleases.emptyTitle"),
		actions: H ? /* @__PURE__ */ (0, $.jsx)(l, {
			size: "small",
			onClick: O,
			children: X("catalog:shared.clearFilters")
		}) : /* @__PURE__ */ (0, $.jsx)(u, {
			size: "small",
			href: "/subscriptions?tab=add",
			children: X("catalog:javReleases.addSubscription")
		}),
		children: X(H ? "catalog:javReleases.clearFiltersHint" : "catalog:javReleases.emptyHint")
	}) : null;
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		ref: S,
		"aria-label": X("catalog:entityHero.subscribeNewReleases"),
		"aria-busy": R || F.isFetching,
		className: "flex min-w-0 scroll-mt-24 flex-col gap-4",
		children: [
			R ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-catalog-tiers": "",
				className: fe,
				"aria-busy": "true",
				dangerouslySetInnerHTML: { __html: oi }
			}) : null,
			L && (L.facets.performers.length || L.facets.studios.length) ? /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-catalog-tiers": "",
				"data-release-tiers": "",
				className: fe,
				children: [L.facets.performers.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					"data-catalog-tier": "performers",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByActress"),
					children: L.facets.performers.map((e) => /* @__PURE__ */ (0, $.jsx)(Ur, {
						person: e,
						count: e.count,
						pressed: En(o, "performer").includes(e.name),
						onClick: () => p("performer", e.name)
					}, e.name))
				}) : null, L.facets.studios.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					"data-catalog-tier": "studios",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByLabel"),
					children: L.facets.studios.map((e) => /* @__PURE__ */ (0, $.jsx)(Gr, {
						studio: e,
						count: e.count,
						pressed: En(o, "studio").includes(e.name),
						onClick: () => p("studio", e.name)
					}, e.name))
				}) : null]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(oe, {
				label: X("catalog:javReleases.filtersLabel"),
				topLabel: X("catalog:catalogFilter.viewsAndTags"),
				attrs: {
					"data-filter-frame": "",
					"data-jav-filter": "",
					"data-catalog-frame": ""
				},
				busy: R,
				topClassName: "gap-1.5 overflow-visible",
				bottomClassName: "min-h-12",
				top: z || Ee.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					"data-catalog-scroll": "",
					children: z ? /* @__PURE__ */ (0, $.jsx)("div", {
						"data-filter-tag-strip": "",
						"data-skeleton": _e,
						"data-loading": "",
						"aria-hidden": !0,
						dangerouslySetInnerHTML: { __html: $t() }
					}) : /* @__PURE__ */ (0, $.jsx)(ce, {
						choices: Ee,
						onSelect: (e) => p("tag", e)
					})
				}) : null,
				bottom: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					/* @__PURE__ */ (0, $.jsx)("span", {
						"data-catalog-readout": "",
						children: R ? /* @__PURE__ */ (0, $.jsx)("span", {
							"data-skeleton": "count",
							"aria-hidden": !0,
							className: "relative inline-block h-3.5 w-37.5 rounded-md align-middle skeleton-sheen"
						}) : H ? X("catalog:javReleases.matchedCount", {
							matched: L?.total || 0,
							count: L?.candidate_total || 0
						}) : X("catalog:countLabel.works", { count: L?.total || 0 })
					}),
					N !== "list" && /* @__PURE__ */ (0, $.jsx)(ye, { tab: "releases" }),
					H ? /* @__PURE__ */ (0, $.jsx)(re, {
						onPress: O,
						children: X("catalog:shared.clearFilters")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(le, {
						tools: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(He, {
							onPress: ee,
							busy: o.sort === "random" && F.isFetching
						}), /* @__PURE__ */ (0, $.jsx)(h, { cardLayout: /* @__PURE__ */ (0, $.jsx)(Re, {
							label: X("catalog:entityFilter.javCardLayout"),
							value: j,
							options: pe,
							onChange: Jn
						}) })] }),
						fields: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
							/* @__PURE__ */ (0, $.jsx)(ae, {
								id: "jav-release-performers",
								orderKey: "performer",
								label: X("catalog:shared.performers"),
								pending: R,
								error: B,
								withAvatar: !0,
								choices: (L?.facets.performers || []).map((e) => ({
									id: e.name,
									label: e.name,
									count: e.count,
									selected: En(o, "performer").includes(e.name),
									leading: /* @__PURE__ */ (0, $.jsx)(x, { person: e })
								})),
								onSelect: (e) => p("performer", e),
								active: Tn(o, "performer") !== void 0,
								onClear: Tn(o, "performer") === void 0 ? void 0 : () => f("performer", void 0)
							}),
							/* @__PURE__ */ (0, $.jsx)(ae, {
								id: "jav-release-studios",
								orderKey: "studio",
								label: X("catalog:shared.label"),
								pending: R,
								error: B,
								withAvatar: !0,
								choices: (L?.facets.studios || []).map((e) => ({
									id: e.name,
									label: e.name,
									count: e.count,
									selected: En(o, "studio").includes(e.name),
									leading: /* @__PURE__ */ (0, $.jsx)(C, { studio: e })
								})),
								onSelect: (e) => p("studio", e),
								active: Tn(o, "studio") !== void 0,
								onClear: Tn(o, "studio") === void 0 ? void 0 : () => f("studio", void 0)
							}),
							/* @__PURE__ */ (0, $.jsx)(ae, {
								id: "jav-release-tags",
								orderKey: "tags",
								label: X("catalog:shared.tags"),
								pending: z,
								error: B,
								choices: Ee,
								onSelect: (e) => p("tag", e),
								active: Tn(o, "tag") !== void 0,
								onClear: Tn(o, "tag") === void 0 ? void 0 : () => f("tag", void 0)
							})
						] }),
						sorts: /* @__PURE__ */ (0, $.jsx)(Ue, {
							group: "releases",
							sorts: W.map(([e, t, n]) => ({
								key: e,
								label: t,
								ariaLabel: n,
								pressed: e === o.sort,
								dir: o.dir
							})),
							onSort: (e, t) => k(e, t),
							filters: {
								release_date: b("release", X("catalog:catalogList.releaseDate")),
								duration: b("dur", X("catalog:catalogList.duration")),
								source_score: b("score", X("catalog:javSort.siteRating")),
								taste: b("taste", X("catalog:javSort.taste")),
								code: {
									active: !!o.code,
									render: (e) => /* @__PURE__ */ (0, $.jsx)(ti, {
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
			N === "cards" && o.column_filters ? /* @__PURE__ */ (0, $.jsx)(m, {
				encoded: o.column_filters,
				columns: [...Dn, {
					id: "taste",
					label: X("catalog:javSort.taste")
				}],
				onChange: g
			}) : null,
			R && N === "cards" ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("catalog:javReleases.loading"),
				dangerouslySetInnerHTML: { __html: Jt("discover", j) }
			}) : null,
			F.error ? /* @__PURE__ */ (0, $.jsx)(Oe, {
				titleKey: "catalog:javReleases.failed",
				query: F
			}) : null,
			be && xe.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				title: /* @__PURE__ */ (0, $.jsx)("span", {
					"data-copy-key": "catalog.javMetadata.requestFailed",
					children: X("catalog:javMetadata.requestFailed")
				}),
				action: /* @__PURE__ */ (0, $.jsx)(l, {
					variant: "secondary",
					size: "small",
					disabled: !!xe.busy,
					onClick: Se,
					children: X("catalog:shared.retryNow")
				}),
				children: xe.error
			}) : null,
			de && ue ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-jav-metadata": "",
				className: "min-w-0",
				children: /* @__PURE__ */ (0, $.jsx)(Ze, {
					kind: tt("jav-discovery-metadata"),
					label: X("catalog:javMetadata.loadingProgress", {
						completed: ue.completed,
						count: ue.total
					}),
					value: ue.completed,
					total: ue.total
				})
			}) : null,
			e || R ? null : /* @__PURE__ */ (0, $.jsx)(E, {
				scope: X("catalog:javReleases.coverQueueScope"),
				fetchOne: ci,
				codes: (L?.items || []).filter((e) => e.cover_state === "queued" && !e.cover_url).map((e) => e.code),
				settled: (e, n) => {
					t(e === n ? X("catalog:javReleases.coversFetched", { count: n }) : X("catalog:javReleases.coversPartial", {
						got: e,
						count: n
					})), F.refetch();
				}
			}),
			N === "cards" && U,
			Ce.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				children: Ce.error
			}) : null,
			N === "list" ? R || L ? /* @__PURE__ */ (0, $.jsx)(ai, {
				empty: U,
				items: L?.items || [],
				waiting: R,
				filters: o,
				tableTop: w,
				selecting: !F.isPlaceholderData,
				studios: L?.facets.studios || [],
				javImage: A.value.javImage,
				readOnly: e,
				navigate: i,
				facets: L?.facets,
				onFilter: f,
				onRange: _,
				onTag: (e) => p("tag", e),
				onSort: k,
				wanting: (e) => Ce.busy === String(e.id),
				onWant: we,
				onResource: (e) => n(Yr(e))
			}) : null : R ? null : /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-grid": "",
				className: he,
				style: { "--card-ratio": P },
				...V,
				children: (L?.items || []).map((t) => /* @__PURE__ */ (0, $.jsx)(Qr, {
					item: t,
					layout: j,
					javImage: A.value.javImage,
					readOnly: e,
					navigate: i,
					tag: En(o, "tag"),
					onTag: (e) => p("tag", e),
					wanting: Ce.busy === String(t.id),
					onWant: () => we(t),
					onResource: () => n(Yr(t)),
					badge: o.sort === "taste" || y.taste ? /* @__PURE__ */ (0, $.jsx)(si, { value: t.taste_score }) : void 0
				}, t.id))
			}),
			L && !R ? /* @__PURE__ */ (0, $.jsx)(M, {
				label: X("catalog:javTabs.newReleases"),
				total: L.total,
				pagination: {
					pageIndex: o.page - 1,
					pageSize: o.size
				},
				onChange: T,
				scrollTarget: N === "list" ? w : void 0,
				stickyHeader: () => S.current?.querySelector("[data-filter-frame]") ?? null,
				unit: X("catalog:catalogList.footerUnit"),
				pageUnit: X("catalog:catalogList.footerPageUnit"),
				pageSizes: je
			}) : null
		]
	});
}
// src/react/jav/online-catalog-table.tsx
var ui = Xn({
	rowSortingFeature: Vn,
	rowSelectionFeature: Bn,
	columnVisibilityFeature: mt,
	columnOrderingFeature: ut
}), di = [{
	id: "select",
	label: X("catalog:javReleases.selectVideos"),
	width: 44,
	min: 44,
	max: 44,
	required: !0
}, ...un], fi = X("catalog:javTabs.online");
function pi({ items: a, waiting: o, javImage: s, maker: l, genres: u, sorting: d, headers: f, empty: m, onSort: h, onFilter: g, onStudio: _, onTag: b }) {
	let x = Dr(), S = !!x?.mode, C = !o && a.some((e) => e.code), w = mr(z, di, B), T = (0, Q.useMemo)(() => {
		let e = Tt();
		return e.columns(di.map((t) => e.accessor((e) => {
			switch (t.id) {
				case "release": return e.release_date;
				case "dur": return e.duration;
				case "code": return e.code;
				default: return;
			}
		}, {
			id: t.id,
			header: t.label,
			enableSorting: Ee.some(([e]) => e === t.id)
		})));
	}, []), E = pr({
		features: ui,
		columns: T,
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
			}], [n] = typeof e == "function" ? e(t) : e, r = Ee.find(([e]) => e === n?.id)?.[0];
			r && n && h(r, n.desc ? "desc" : "asc");
		}
	}), D = E.getHeaderGroups()[0].headers, O = (e, t) => {
		switch (e) {
			case "select": return t.code ? /* @__PURE__ */ (0, $.jsx)(v, {
				"data-table-selection": "",
				slot: null,
				"aria-label": X("catalog:javDiscovery.select", { code: t.code }),
				isSelected: x?.selected.has(t.code),
				onChange: () => x?.toggle(t)
			}) : null;
			case "name": {
				let e = Et(t, "small", s), n = t.code ? `/works/${encodeURIComponent(t.code)}` : t.link, r = t.code ? {} : {
					target: "_blank",
					rel: "noopener noreferrer"
				}, i = (e) => {
					t.code && x && (S || Kt(e)) && (e.preventDefault(), x.toggle(t, e.shiftKey));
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
								relayout: (e) => wn(e, "small")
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
								lang: Qn(t.title),
								children: t.title
							})]
						})
					})]
				});
			}
			case "people": {
				let e = Dt(t.performer_refs, t.performers), n = e[0];
				if (!n) return "—";
				let r = Y(n);
				return /* @__PURE__ */ (0, $.jsx)(Ce, {
					avatar: /* @__PURE__ */ (0, $.jsx)(Br, { item: t }),
					cast: /* @__PURE__ */ (0, $.jsx)(p, {
						people: e,
						code: t.code,
						subscribe: !0,
						onFilter: g
					}),
					children: /* @__PURE__ */ (0, $.jsx)(zr, {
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
						children: /* @__PURE__ */ (0, $.jsx)(Kr, {
							name: t.studio,
							studio: e
						})
					}), /* @__PURE__ */ (0, $.jsx)(Jr, { studio: e })]
				}) : "—";
			}
			case "tags": return t.tagOptions.length ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-tags": "",
				"data-list-tags": "",
				children: t.tagOptions.map((e) => /* @__PURE__ */ (0, $.jsx)("button", {
					type: "button",
					"data-media-tag": "",
					"aria-pressed": u.includes(e.id),
					onClick: () => b(e.id),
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
			case "dur": return Wt(t.duration) || "—";
			case "code": return t.code || "—";
			default: return /* @__PURE__ */ (0, $.jsx)(Se, {
				href: t.link,
				target: "_blank",
				rel: "noopener noreferrer",
				title: t.link,
				size: "small",
				trailingIcon: q,
				children: /* @__PURE__ */ (0, $.jsx)(K, {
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
		children: [/* @__PURE__ */ (0, $.jsx)(be, {
			tab: "online",
			children: /* @__PURE__ */ (0, $.jsx)(Ke, {
				preferences: w,
				label: fi
			})
		}), /* @__PURE__ */ (0, $.jsx)(N, {
			follow: !0,
			preferences: w,
			rectangleSelecting: S,
			onRectangle: C ? x?.selectRectangle : void 0,
			onRowClick: C && x ? (e, t) => {
				if (!S && !Kt(t)) return;
				let n = E.getRow(e)?.original;
				n?.code && x.toggle(n, t.shiftKey);
			} : void 0,
			children: /* @__PURE__ */ (0, $.jsxs)(Ge, {
				"aria-label": fi,
				sortDescriptor: {
					column: d.sort,
					direction: d.dir === "asc" ? "ascending" : "descending"
				},
				onSortChange: (e) => E.setSorting([{
					id: String(e.column),
					desc: e.direction === "descending"
				}]),
				children: [/* @__PURE__ */ (0, $.jsxs)(i, { children: [D.map((e) => {
					let n = e.id;
					return n === "select" ? /* @__PURE__ */ (0, $.jsx)(t, {
						id: n,
						"aria-label": X("catalog:javReleases.selectVideos"),
						...w.columnProps(n),
						children: /* @__PURE__ */ (0, $.jsx)(v, {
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
							children: [f[n] ?? Ut(e.column.columnDef.header, e.getContext()), e.column.getCanSort() ? /* @__PURE__ */ (0, $.jsx)("span", {
								"data-sort-indicator": !0,
								"data-direction": t || void 0,
								children: /* @__PURE__ */ (0, $.jsx)(y, {})
							}) : null]
						}), /* @__PURE__ */ (0, $.jsx)(Ye, {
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
					renderEmptyState: () => m,
					children: o ? Array.from({ length: 6 }, (e, t) => /* @__PURE__ */ (0, $.jsxs)(n, {
						id: `skeleton-${t}`,
						"data-list-skeleton-row": "",
						"aria-hidden": "true",
						children: [D.map((e) => /* @__PURE__ */ (0, $.jsx)(r, { children: e.id === "select" ? null : /* @__PURE__ */ (0, $.jsx)("span", { dangerouslySetInnerHTML: { __html: lt(e.id, !0) } }) }, e.id)), /* @__PURE__ */ (0, $.jsx)(r, { "data-table-space": "" })]
					}, t)) : E.getRowModel().rows.map((e) => /* @__PURE__ */ (0, $.jsxs)(n, {
						id: e.id,
						"data-catalog-row": "",
						"data-release-row": "",
						"data-rectangle-key": e.original.code || void 0,
						"data-rectangle-disabled": !e.original.code || void 0,
						"data-board-selected": e.getIsSelected() || void 0,
						children: [e.getVisibleCells().map((t) => /* @__PURE__ */ (0, $.jsx)(r, { children: O(t.column.id, e.original) }, t.id)), /* @__PURE__ */ (0, $.jsx)(r, { "data-table-space": "" })]
					}, e.id))
				})]
			})
		})]
	});
}
// src/react/jav/online-catalog.tsx
var mi = on(["performer"]), hi = [];
async function gi(e, t) {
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
function _i() {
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
var vi = ["release", "dur"], yi = new Intl.Collator(void 0, {
	numeric: !0,
	sensitivity: "base"
});
function bi(e, { sort: t, dir: n }) {
	if (t === "release" && n === "desc") return e;
	let r = (e) => t === "dur" ? e.duration : t === "code" ? e.code : e.date;
	return [...e].sort((e, t) => {
		let i = r(e), a = r(t);
		if (!i || !a) return Number(!i) - Number(!a);
		let o = typeof i == "number" && typeof a == "number" ? i - a : yi.compare(String(i), String(a));
		return n === "asc" ? o : -o;
	});
}
function xi(e) {
	return e ? e.split(",") : [];
}
function Si(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = n.get(r.name);
		(!e || !t.includes(e.id) && t.includes(r.id)) && n.set(r.name, r);
	}
	return [...n.values()];
}
function Ci({ filters: e, data: t, people: n, selected: r, personLabel: i, pending: a, error: o, go: s, close: c }) {
	let [u, d] = (0, Q.useState)(i), f = rr("online-performer", u, mi), p = (t, n) => {
		s({
			...e,
			performer: t,
			actress: n,
			page: 1
		}), c();
	};
	return /* @__PURE__ */ (0, $.jsxs)(L, {
		"aria-label": X("follow:addJavFeed.actressName"),
		className: "py-3 outline-none",
		children: [/* @__PURE__ */ (0, $.jsxs)("form", {
			className: "flex flex-col gap-3 px-3",
			onSubmit: (t) => {
				t.preventDefault();
				let n = u.trim();
				n === i ? p(e.performer, r) : p(n, "");
			},
			"data-copy-interact": "",
			children: [
				/* @__PURE__ */ (0, $.jsx)(de, {
					size: "small",
					label: X("follow:addJavFeed.actressName"),
					value: u,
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
					children: [e.performer || e.actress ? /* @__PURE__ */ (0, $.jsx)(l, {
						size: "small",
						variant: "ghost",
						type: "button",
						onClick: () => p("", ""),
						children: X("catalog:rangeFilter.clear")
					}) : null, /* @__PURE__ */ (0, $.jsx)(l, {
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
			}), /* @__PURE__ */ (0, $.jsx)(ie, {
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
					leading: /* @__PURE__ */ (0, $.jsx)(x, { person: t })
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
				children: It(o)
			})
		}) : null]
	});
}
function wi({ navigate: e, query: t = "" }) {
	let n = ar(), [r, i] = (0, Q.useState)(_i), [o, s] = (0, Q.useState)(dn), [c, u] = (0, Q.useState)(() => new URLSearchParams(location.search).get("code") || ""), [d, f] = (0, Q.useState)(() => {
		let { release: e, dur: t } = Sn(new URLSearchParams(location.search).get("column_filters") || void 0);
		return {
			release: e,
			dur: t
		};
	}), [p, m] = (0, Q.useState)(fn), [g, _] = (0, Q.useState)({}), [v, y] = (0, Q.useState)(""), x = it();
	(0, Q.useSyncExternalStore)(x.subscribe, x.version, x.version);
	let T = nr(), E = Xt(), D = ct(Gt({
		active: !0,
		home: !1,
		portrait: !1
	})), O = X("catalog:javTabs.online"), k = X("catalog:shared.performers"), ee = X("catalog:shared.label"), A = X("catalog:shared.tags"), j = X("catalog:catalogList.releaseDate"), M = ur(), N = lr({
		queryKey: ["jav-catalog", r],
		retry: !1,
		refetchOnWindowFocus: !1,
		staleTime: 3e5,
		placeholderData: nn,
		queryFn: async ({ signal: e }) => gi(await rt(`/api/jav/catalog?${new URLSearchParams({
			...r,
			page: String(r.page)
		})}`, e), e)
	}), P = N.isPending || N.isPlaceholderData, F = N.isPending, I = N.data ? void 0 : N.error;
	(0, Q.useEffect)(() => {
		let e = N.data;
		if (P || !e || e.page === r.page) return;
		let t = {
			...r,
			page: e.page
		};
		M.setQueryData(["jav-catalog", t], e), i(t), Z({ page: e.page > 1 ? String(e.page) : "" });
	}, [
		r,
		N.data,
		M,
		P
	]);
	let re = (e, t = {}) => {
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
	}, se = sr(), ue = sr(), de = sr(), me = (0, Q.useRef)(null), ge = (0, Q.useRef)(null), ve = or(p), be = (e) => {
		m(e), Z({ status: e === "all" ? "" : e });
	}, xe = !!(r.performer || r.actress), Se = xe ? "online-performer" : r.maker ? "online-studio" : r.genre ? "online-tags" : "", Ce = v || Se, we = hr(ge, me, "[data-glide-anchor]", Ce), L = (e) => ({
		anchor: Ce === e,
		onPointerEnter: we.hover,
		onOpenChange: (t) => y((n) => t ? e : n === e ? "" : n)
	}), z = r.actress || (P ? "" : N.data?.selected_actress || ""), B = N.data?.items ?? hi, V = (0, Q.useMemo)(() => {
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
	]), H = xi(r.genre), U = Hr(V, (e) => e.people, (e) => e.dmm_id, [z]), Oe = Hr(V, (e) => e.studio ? [e.studio] : [], (e) => e.id, [r.maker]), ke = Hr(V, (e) => e.tags, (e) => e.id, H), Ae = /* @__PURE__ */ new Map();
	for (let { value: e } of ke) Ae.set(e.name, (Ae.get(e.name) || 0) + 1);
	let je = ke.map(({ id: e, value: t, count: n }) => ({
		id: e,
		label: t.name,
		searchTerms: [t.source_name],
		count: n,
		selected: H.includes(e),
		content: (Ae.get(t.name) || 0) > 1 && t.source_name !== t.name ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [t.name, /* @__PURE__ */ (0, $.jsx)("span", {
			className: "ml-2 text-caption-1-regular text-text-secondary",
			children: t.source_name
		})] }) : void 0
	})), W = new Set(Si(ke.map(({ value: e }) => e), H).map((e) => e.id)), Me = je.filter((e) => W.has(e.id)), Ne = U.find((e) => e.id === z)?.value, Pe = N.data?.performer_options.find((e) => e.id === z), Fe = Ne ? Y(Ne) : Pe ? Y({
		...Pe,
		id: Pe.entity_id,
		dmm_id: Pe.id
	}) : Mt(r.performer || z), Ie = Oe.find((e) => e.id === r.maker)?.value.name || g[`studio:${r.maker}`] || r.maker, Le = (e) => ke.find((t) => t.id === e)?.value.name || g[`tag:${e}`] || e, ze = (e) => {
		let t = e.dmm_id === z;
		re({
			...r,
			performer: t ? "" : e.source_name || e.name,
			actress: t ? "" : e.dmm_id || "",
			page: 1
		});
	}, Be = (e) => {
		let t = Oe.find((t) => t.id === e)?.value;
		t && _((n) => ({
			...n,
			[`studio:${e}`]: t.name
		})), re({
			...r,
			maker: e === r.maker ? "" : e,
			page: 1
		});
	}, G = (e) => {
		let t = H.includes(e);
		e && !t && _((t) => ({
			...t,
			[`tag:${e}`]: Le(e)
		}));
		let n = e ? t ? H.filter((t) => t !== e) : [...H, e] : [];
		re({
			...r,
			genre: n.join(","),
			page: 1
		});
	}, Ve = r.date ? { range: {
		min: r.date,
		max: r.date
	} } : d.release, He = (e, t) => {
		f(e);
		let n = { column_filters: xr({ release: e.release }, "dur", e.dur) };
		t ? re(t, n) : Z(n);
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
	}, We = (e) => {
		u(e), Z({ code: e });
	}, Ge = (e, t) => /* @__PURE__ */ (0, $.jsx)(S, {
		id: e,
		orderKey: "performer",
		label: k,
		active: xe,
		toolbar: t,
		view: t ? L(e) : void 0,
		children: (e) => /* @__PURE__ */ (0, $.jsx)(Ci, {
			filters: r,
			data: N.data,
			people: U,
			selected: z,
			personLabel: Fe,
			pending: P,
			error: I,
			go: re,
			close: e
		})
	}), Ke = (e, t) => /* @__PURE__ */ (0, $.jsx)(ae, {
		id: e,
		orderKey: "studio",
		toolbar: t,
		view: t ? L(e) : void 0,
		label: ee,
		active: !!r.maker,
		hint: X("catalog:javOnline.facetScope"),
		onSelect: Be,
		onClear: r.maker ? () => Be("") : void 0,
		pending: P,
		error: I,
		withAvatar: !0,
		choices: Oe.map(({ id: e, value: t, count: n }) => ({
			id: e,
			label: t.name,
			searchTerms: [t.source_name],
			count: n,
			selected: e === r.maker,
			leading: /* @__PURE__ */ (0, $.jsx)(C, { studio: t })
		}))
	}), qe = (e, t) => /* @__PURE__ */ (0, $.jsx)(ae, {
		id: e,
		orderKey: "tags",
		toolbar: t,
		view: t ? L(e) : void 0,
		label: A,
		active: !!r.genre,
		hint: X("catalog:javOnline.facetScope"),
		onSelect: G,
		onClear: H.length ? () => G("") : void 0,
		pending: P,
		error: I,
		choices: je
	}), Ye = (e) => {
		e === "performer" ? re({
			...r,
			performer: "",
			actress: "",
			page: 1
		}) : e === "maker" ? re({
			...r,
			maker: "",
			page: 1
		}) : e === "release" || e === "dur" ? K(e, void 0) : e === "code" && We("");
	}, Ze = [];
	xe && Ze.push({
		kind: "clear",
		key: "performer",
		label: `${k} ${Fe}`
	}), r.maker && Ze.push({
		kind: "clear",
		key: "maker",
		label: `${ee} ${Ie}`
	});
	for (let e of vi) {
		let t = e === "release" ? Ve : d.dur;
		t && Ze.push({
			kind: "clear",
			key: e,
			label: `${e === "release" ? j : X("catalog:catalogList.duration")} ${ft(dt[e], t.range)}`
		});
	}
	c && Ze.push({
		kind: "clear",
		key: "code",
		label: `${X("catalog:shared.code")} ${c}`
	});
	for (let e of H) Ze.push({
		kind: "untag",
		key: e,
		label: Le(e)
	});
	let Qe = p !== "all" || !!(c || d.dur || !r.date && d.release), $e = (0, Q.useMemo)(() => P ? [] : bi(Qe ? V.filter((e) => (p === "all" || e.pre_order === (p === "preOrder")) && (!c || ei(e.code, c)) && (r.date || !d.release || br("date", d.release.range, e.date)) && (!d.dur || br("duration", d.dur.range, e.duration))) : V, o).map((e, t) => {
		let n = Si(e.tags, xi(r.genre));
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
		P,
		Qe,
		V,
		p,
		c,
		r.date,
		r.genre,
		d.release,
		d.dur,
		o
	]), q = (0, Q.useMemo)(() => $e.filter((e) => e.code), [$e]);
	kr(q);
	let et = Or(!P && q.length > 0), tt = o.sort !== "release" || o.dir === "asc", nt = T === "list" && (P || !!N.data), at = N.data && !P && !$e.length && !N.error && !N.data.coverUnverified ? /* @__PURE__ */ (0, $.jsx)(ne, {
		icon: te,
		title: X(V.length || t ? "catalog:javOnline.noPageMatches" : N.data.total ? "catalog:javOnline.noCoveredWorks" : "catalog:javOnline.noMatches"),
		actions: V.length || t ? /* @__PURE__ */ (0, $.jsx)(l, {
			size: "small",
			onClick: () => {
				m("all"), u(""), f({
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
		"aria-label": O,
		"aria-busy": P,
		className: "flex min-w-0 flex-col gap-4",
		children: [
			F ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "contents",
				dangerouslySetInnerHTML: { __html: Yt() }
			}) : U.length || Oe.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-catalog-tiers": "",
				className: fe,
				children: [U.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: se,
					"data-catalog-tier": "performers",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByActress"),
					children: U.map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(Ur, {
						person: t,
						count: n,
						pressed: e === z,
						onClick: () => ze(t)
					}, e))
				}) : null, Oe.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: ue,
					"data-catalog-tier": "studios",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByLabel"),
					children: Oe.map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(Gr, {
						studio: t,
						count: n,
						pressed: e === r.maker,
						onClick: () => Be(e),
						showCount: !1
					}, e))
				}) : null]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(oe, {
				label: X("catalog:catalogFilter.filterAndSort"),
				topLabel: X("catalog:catalogFilter.viewsAndTags"),
				attrs: {
					"data-filter-frame": "",
					"data-jav-filter": "",
					"data-catalog-frame": ""
				},
				topClassName: "gap-1.5 overflow-visible",
				bottomClassName: "min-h-12",
				busy: P,
				panes: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [ve.pane, /* @__PURE__ */ (0, $.jsx)("span", {
					ref: ge,
					"data-view-glide": "",
					"aria-hidden": "true"
				})] }),
				top: /* @__PURE__ */ (0, $.jsxs)("div", {
					ref: de,
					"data-catalog-scroll": "",
					children: [ve.choices(X("catalog:javOnline.pageStatus"), R.map(([e, t]) => ({
						key: e,
						label: X(t),
						attrs: { "data-online-status": e }
					})), be), F ? /* @__PURE__ */ (0, $.jsx)("div", {
						"data-filter-tag-strip": "",
						"data-skeleton": _e,
						"data-loading": "",
						"aria-hidden": !0,
						dangerouslySetInnerHTML: { __html: $t() }
					}) : /* @__PURE__ */ (0, $.jsx)(ce, {
						choices: Me,
						onSelect: G
					})]
				}),
				bottom: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("span", {
					"data-catalog-summary": "",
					children: [
						/* @__PURE__ */ (0, $.jsx)("span", {
							"data-catalog-readout": "",
							children: P ? /* @__PURE__ */ (0, $.jsx)("span", {
								"data-skeleton": "count",
								"aria-hidden": !0,
								className: "skeleton-sheen inline-block h-3.5 w-28 rounded-md"
							}) : N.data && (N.data.coverOmitted || Qe || t) ? X("catalog:javOnline.coveredCount", {
								shown: $e.length,
								total: N.data.total
							}) : X("catalog:countLabel.works", { count: N.data?.total || 0 })
						}),
						tt ? /* @__PURE__ */ (0, $.jsx)("span", {
							className: "whitespace-nowrap text-caption-1-regular text-text-secondary",
							children: X("catalog:javOnline.localSort")
						}) : null,
						Qe ? /* @__PURE__ */ (0, $.jsx)("span", {
							className: "whitespace-nowrap text-caption-1-regular text-text-secondary",
							children: X("catalog:javOnline.pageFilters")
						}) : null,
						!nt && /* @__PURE__ */ (0, $.jsx)(ye, { tab: "online" })
					]
				}), /* @__PURE__ */ (0, $.jsx)(le, {
					tools: /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: /* @__PURE__ */ (0, $.jsx)(h, { cardLayout: /* @__PURE__ */ (0, $.jsx)(Re, {
						label: X("catalog:entityFilter.javCardLayout"),
						value: E,
						options: pe,
						onChange: Jn
					}) }) }),
					fieldGroup: {
						ref: me,
						role: "group",
						"aria-label": X("catalog:javDiscover.filtersLabel"),
						onPointerLeave: we.leave
					},
					fields: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						Ge("online-performer", !0),
						Ke("online-studio", !0),
						qe("online-tags", !0)
					] }),
					sorts: /* @__PURE__ */ (0, $.jsx)(Ue, {
						group: "javOnline",
						sorts: Ee.map(([e, t]) => ({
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
								shouldCloseOnInteractOutside: mn,
								render: (e) => /* @__PURE__ */ (0, $.jsx)(Xe, {
									label: j,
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
								render: (e) => /* @__PURE__ */ (0, $.jsx)(Xe, {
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
								render: (e) => /* @__PURE__ */ (0, $.jsx)(ti, {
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
			Ze.length ? /* @__PURE__ */ (0, $.jsx)(w, {
				items: Ze,
				hidden: !1,
				actions: {
					toggleTag: G,
					clearFilter: Ye,
					clearAll: () => {
						u(""), f({
							release: void 0,
							dur: void 0
						}), re({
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
			P ? /* @__PURE__ */ (0, $.jsx)(a, {
				role: "status",
				children: X("catalog:javOnline.loading")
			}) : null,
			N.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				title: X("catalog:javOnline.failed"),
				action: /* @__PURE__ */ (0, $.jsx)(l, {
					variant: "secondary",
					onClick: () => void N.refetch(),
					children: X("catalog:shared.retryNow")
				}),
				children: It(N.error)
			}) : null,
			N.data?.coverUnverified && !P ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "neutral",
				action: /* @__PURE__ */ (0, $.jsx)(l, {
					variant: "secondary",
					onClick: () => void N.refetch(),
					children: X("catalog:shared.retryNow")
				}),
				children: X("catalog:javOnline.coverUnverified")
			}) : null,
			nt ? /* @__PURE__ */ (0, $.jsx)(pi, {
				items: $e,
				waiting: P,
				javImage: x.value.javImage,
				empty: at,
				maker: r.maker,
				genres: H,
				sorting: o,
				onSort: ie,
				headers: {
					people: Ge("online-column-performer", !1),
					studio: Ke("online-column-studio", !1),
					tags: qe("online-column-tags", !1),
					release: /* @__PURE__ */ (0, $.jsx)(Je, {
						id: "online-column-release",
						label: j,
						kind: "date",
						value: Ve,
						rangeValues: V.map((e) => e.date),
						onChange: (e) => K("release", e)
					}),
					dur: /* @__PURE__ */ (0, $.jsx)(Je, {
						id: "online-column-duration",
						label: X("catalog:catalogList.duration"),
						kind: "duration",
						value: d.dur,
						onChange: (e) => K("dur", e)
					}),
					code: /* @__PURE__ */ (0, $.jsx)(S, {
						id: "online-column-code",
						label: X("catalog:shared.code"),
						active: !!c,
						children: (e) => /* @__PURE__ */ (0, $.jsx)(ti, {
							value: c,
							onChange: (t) => {
								We(t), e();
							}
						})
					})
				},
				onFilter: ze,
				onStudio: Be,
				onTag: G
			}) : at,
			T === "cards" && P ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "contents",
				dangerouslySetInnerHTML: { __html: ln(D) }
			}) : null,
			T === "cards" && $e.length > 0 ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-grid": "",
				className: he,
				style: { "--card-ratio": D },
				...et,
				children: $e.map((t) => /* @__PURE__ */ (0, $.jsx)(Qr, {
					item: t,
					layout: E,
					javImage: x.value.javImage,
					readOnly: !0,
					navigate: e,
					onFilterPerson: ze,
					tag: H.map(Le),
					onTag: (e) => {
						let n = t.tagOptions.find((t) => t.name === e);
						(!e || n) && G(n?.id || "");
					},
					studioFilter: t.studioOption ? {
						selected: r.maker === t.studioOption.id,
						onPress: () => Be(t.studioOption.id),
						entityId: t.studioOption.entity_id
					} : void 0,
					badge: t.preOrder ? /* @__PURE__ */ (0, $.jsx)(b, {
						variant: "caption",
						color: "neutral",
						children: X("catalog:javOnline.preOrder")
					}) : void 0
				}, t.catalogId))
			}) : null,
			N.data && !P && N.data.pages > 1 ? /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-center justify-end gap-x-4 gap-y-2",
				children: [N.data.total > N.data.pages * N.data.size ? /* @__PURE__ */ (0, $.jsx)("span", {
					"data-copy-key": "jav.online.pageLimit",
					className: "text-caption-1-regular text-text-secondary",
					children: X("catalog:javOnline.pageLimit", { count: N.data.pages })
				}) : null, /* @__PURE__ */ (0, $.jsx)(De, {
					label: O,
					page: N.data.page,
					pages: N.data.pages,
					onPage: (e) => re({
						...r,
						page: e
					})
				})]
			}) : null
		]
	});
}
// src/react/jav/jav-page.tsx
var Ti = qn("x"), Ei = qn("refresh-cw");
function Di({ tab: e, readOnly: t, navigate: n, receipt: r }) {
	let [i, a] = (0, Q.useState)(null), o = cr(), s = new URLSearchParams(o.search), c = (0, Q.useRef)("");
	o.pathname === "/jav" && Qt(s.get("tab")) === e && (c.current = s.get("q") || "");
	let l = c.current, u = (e) => Z({ q: e });
	return /* @__PURE__ */ (0, $.jsx)(Ar, {
		readOnly: t,
		receipt: r,
		dock: e !== "wants",
		children: /* @__PURE__ */ (0, $.jsxs)("div", {
			className: me,
			children: [e === "releases" ? /* @__PURE__ */ (0, $.jsx)(li, {
				readOnly: t,
				receipt: r,
				resource: a,
				query: l.trim(),
				navigate: n,
				clearText: () => u("")
			}) : e === "discover" ? /* @__PURE__ */ (0, $.jsx)(ji, {
				readOnly: t,
				receipt: r,
				resource: a,
				query: l.trim(),
				navigate: n,
				clearText: () => u("")
			}) : e === "online" ? /* @__PURE__ */ (0, $.jsx)(wi, {
				navigate: n,
				query: l.trim()
			}) : /* @__PURE__ */ (0, $.jsx)(Lr, {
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
var Oi = {
	release: "release_date",
	dur: "duration",
	score: "source_score",
	taste: "taste_score"
}, ki = 24;
function Ai(e) {
	return Dt(e.performer_refs, e.performers).map((t) => ({
		...t,
		avatar_code: e.code
	}));
}
function ji({ readOnly: e, receipt: t, resource: n, query: r, navigate: i, clearText: a }) {
	let o = new URLSearchParams(location.search), [s, c] = (0, Q.useState)(() => o.get("scope") === "library" ? "library" : "external"), [d, f] = (0, Q.useState)(() => o.get("tag") || ""), [p, m] = (0, Q.useState)(() => o.get("performer") || ""), [g, _] = (0, Q.useState)(() => o.get("code") || ""), [v, y] = (0, Q.useState)(() => o.get("studio") || ""), [w, T] = (0, Q.useState)(() => Sn(o.get("column_filters") || void 0)), [E, ee] = (0, Q.useState)(() => At(o).sort), [A, j] = (0, Q.useState)(() => At(o).direction === "asc"), N = (e = {}) => {
		f(""), m(""), y(""), _(""), T({}), Z({
			tag: "",
			performer: "",
			studio: "",
			code: "",
			column_filters: "",
			...e
		});
	}, P = (e) => {
		e !== s && (c(e), N({ scope: e === "external" ? "" : e }));
	}, F = (e) => {
		f(e), Z({ tag: e });
	}, I = (e) => {
		m(e), Z({ performer: e });
	}, ie = (e) => {
		y(e), Z({ studio: e });
	}, ue = (e) => {
		_(e), Z({ code: e });
	}, de = (e, t) => {
		let n = xr(w, e, t);
		T(Sn(n)), Z({ column_filters: n });
	}, me = (e, t) => {
		ee(e), j(t === "asc"), Z({
			sort: e === "taste" ? "" : e,
			dir: t === "asc" ? t : ""
		});
	}, ge = (0, Q.useRef)(null), ve = (0, Q.useRef)(null), be = sr(), Se = sr(), Ce = hr(ge, ve, "[aria-checked=\"true\"]", s), we = (0, Q.useRef)(null);
	(0, Q.useEffect)(() => {
		let e = [...we.current?.querySelectorAll("[data-catalog-scroll],[data-filter-row=\"bottom\"]") || []].map((e) => yr(e, { drag: !0 }));
		return () => e.forEach((e) => e.destroy());
	}, []);
	let L = it();
	(0, Q.useSyncExternalStore)(L.subscribe, L.version, L.version);
	let Ee = Xt(), R = nr(), z = (0, Q.useRef)(null), [B, V] = fr(k), H = ct(Gt({
		active: !0,
		home: !1,
		portrait: !1
	})), De = A ? "asc" : "desc", U = lr({
		queryKey: kt(s, E, De),
		retry: !1,
		refetchOnWindowFocus: !1,
		queryFn: ({ signal: e }) => Rt(s, e, {
			sort: E,
			direction: De
		})
	}), ke = U.data?.metadata_job, Ae = (0, Q.useRef)(!1);
	Ae.current = ke?.status === "running";
	let je = lr({
		queryKey: D,
		retry: !1,
		refetchOnWindowFocus: !1,
		enabled: s === "external",
		queryFn: ({ signal: e }) => zt(e),
		refetchInterval: cn(() => Ae.current)
	}), W = je.data && je.dataUpdatedAt >= U.dataUpdatedAt ? je.data.metadata_job : ke, Me = (e) => e ? `${e.job_id}:${e.status}` : "", Ne = (0, Q.useRef)(""), Pe = (0, Q.useRef)(""), Fe = je.data?.metadata_job;
	(0, Q.useEffect)(() => {
		let e = Me(Fe), t = Pe.current.endsWith(":running") && Fe && Fe.status !== "running";
		Pe.current = e, t && e !== Ne.current && U.refetch();
	}, [Me(Fe)]);
	let Ie = tr(), Le = tr(), ze = (0, Q.useRef)("start"), Be = async (e, t) => {
		let n = await _t(e, {
			sort: E,
			direction: De,
			jobId: W?.job_id
		}, t);
		e !== "start" && await U.refetch({
			cancelRefetch: !0,
			throwOnError: !0
		}), await yn.cancelQueries({ queryKey: D }), Ne.current = Me(n.metadata_job), yn.setQueryData(D, n);
	}, G = (e) => {
		Le.busy || (ze.current = e, Le.run(e, (t) => Be(e === "start" ? "start" : e === "stop" ? "cancel" : "refresh", t), () => {}));
	}, Ve = (0, Q.useRef)(!1), He = s === "external" && W?.status !== "running" && (U.data?.items || []).some((e) => e.metadata_state === "pending" || e.metadata_state === "stale");
	(0, Q.useEffect)(() => {
		He && !Ve.current && (Ve.current = !0, G("start"));
	}, [He]);
	let K = U.data?.items || [], We = Hr(K, (e) => e.tags || [], (e) => e, [d]).map(({ id: e, count: t }) => ({
		id: e,
		label: e,
		count: t,
		selected: d === e
	})), Ge = Hr(K, Ai, (e) => e.name, [p]), Ke = Hr(K, (e) => e.studio_ref ? [e.studio_ref] : e.studio ? [{
		name: e.studio,
		has_logo: !1
	}] : [], (e) => e.name, [v]), qe = (e) => F(d === e ? "" : e), Je = (e) => I(p === e ? "" : e), Ye = (e) => ie(v === e ? "" : e), Qe = !!(r || d || p || v || g || w.release || w.dur || w.score || w.taste), $e = () => {
		N(), r && a();
	}, q = K.filter((e) => (!d || e.tags?.includes(d)) && (!g || ei(e.code, g)) && (!p || Ai(e).some((e) => e.name === p)) && (!v || (e.studio_ref?.name || e.studio) === v) && Object.keys(Oi).every((t) => {
		let n = w[t], r = t === "taste" ? e.taste_score ?? e.score : e[Oi[t]];
		return !n || br(dt[t], n.range, r);
	}) && (!r || [
		e.code,
		e.title,
		e.performers,
		e.studio,
		...e.tags || [],
		...(e.performer_refs || []).map((e) => e.name)
	].join(" ").toLocaleLowerCase().includes(r.toLocaleLowerCase()))), et = (e, t) => ({
		active: !!w[e],
		shouldCloseOnInteractOutside: e === "release" ? mn : void 0,
		render: (n) => /* @__PURE__ */ (0, $.jsx)(Xe, {
			label: t,
			kind: dt[e],
			value: w[e],
			rangeValues: e === "release" ? K.map((e) => e.release_date) : void 0,
			onChange: (t) => {
				de(e, t), n();
			}
		})
	}), rt = (e, t) => {
		let n = et(e, t);
		return /* @__PURE__ */ (0, $.jsx)(S, {
			id: `discover-column-${e}`,
			label: t,
			active: n.active,
			shouldCloseOnInteractOutside: n.shouldCloseOnInteractOutside,
			children: n.render
		});
	}, at = (e) => /* @__PURE__ */ (0, $.jsx)(ti, {
		value: g,
		onChange: (t) => {
			ue(t), e();
		}
	}), J = U.isPending, st = J || s === "external" && !We.length && W?.status === "running", Y = U.data ? void 0 : U.error, lt = (e) => {
		let t = e ? "jav-discover" : "discover-column";
		return {
			people: /* @__PURE__ */ (0, $.jsx)(ae, {
				id: `${t}-performers`,
				orderKey: "performer",
				toolbar: e,
				label: X("catalog:shared.performers"),
				active: !!p,
				pending: J,
				error: Y,
				withAvatar: !0,
				choices: Ge.map(({ id: e, value: t, count: n }) => ({
					id: e,
					count: n,
					label: Nt("performer", t.name, t.id),
					searchTerms: [t.name],
					selected: p === e,
					leading: /* @__PURE__ */ (0, $.jsx)(x, { person: t })
				})),
				onSelect: (e) => I(p === e ? "" : e),
				onClear: p ? () => I("") : void 0
			}),
			studio: /* @__PURE__ */ (0, $.jsx)(ae, {
				id: `${t}-studios`,
				orderKey: "studio",
				toolbar: e,
				label: X("catalog:shared.label"),
				active: !!v,
				pending: J,
				error: Y,
				withAvatar: !0,
				choices: Ke.map(({ id: e, value: t, count: n }) => ({
					id: e,
					count: n,
					label: t.name,
					selected: v === e,
					leading: /* @__PURE__ */ (0, $.jsx)(C, { studio: t })
				})),
				onSelect: (e) => ie(v === e ? "" : e),
				onClear: v ? () => ie("") : void 0
			}),
			tags: /* @__PURE__ */ (0, $.jsx)(ae, {
				id: `${t}-tags`,
				orderKey: "tags",
				toolbar: e,
				label: X("catalog:shared.tags"),
				active: !!d,
				pending: st,
				error: Y,
				choices: We,
				onSelect: qe,
				onClear: d ? () => F("") : void 0
			})
		};
	}, ut = lt(!0), ft = (e) => {
		Ie.run(String(e.id), (t) => nt({ code: e.code }, t), () => {
			t(X("catalog:javWant.added")), qt(), U.refetch();
		});
	}, pt = Math.max(0, Math.ceil(q.length / B.pageSize) - 1), mt = Math.min(B.pageIndex, pt), ht = mt * B.pageSize, gt = R === "list" ? q.slice(ht, ht + B.pageSize) : q;
	kr(gt);
	let vt = Or(!J), yt = !J && !U.error && !q.length ? /* @__PURE__ */ (0, $.jsx)(ne, {
		icon: te,
		title: X(Qe ? "catalog:javDiscover.noMatches" : "catalog:javDiscover.noTasteMatches"),
		actions: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(u, {
			size: "small",
			href: "/taste",
			variant: "secondary",
			children: X("catalog:javDiscover.viewTaste")
		}), Qe ? /* @__PURE__ */ (0, $.jsx)(l, {
			variant: "primary",
			size: "small",
			onClick: $e,
			children: X("catalog:shared.clearFilters")
		}) : s === "library" ? /* @__PURE__ */ (0, $.jsx)(u, {
			variant: "primary",
			size: "small",
			href: "/",
			children: X("catalog:entityPage.browseCollection")
		}) : /* @__PURE__ */ (0, $.jsx)(u, {
			variant: "primary",
			size: "small",
			href: "/jav?tab=online",
			children: X("catalog:javTabs.online")
		})] }),
		children: X(Qe ? "catalog:javDiscover.clearFiltersHint" : s === "library" ? "catalog:javDiscover.libraryEmptyHint" : "catalog:javDiscover.externalEmptyHint")
	}) : null;
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		ref: we,
		"aria-label": X("catalog:shared.recommendedForYou"),
		"aria-busy": J,
		className: "flex min-w-0 flex-col gap-4",
		children: [
			J ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "contents",
				dangerouslySetInnerHTML: { __html: Yt() }
			}) : Ge.length || Ke.length ? /* @__PURE__ */ (0, $.jsxs)("div", {
				"data-catalog-tiers": "",
				"data-discover-tiers": "",
				className: fe,
				children: [Ge.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: be,
					"data-catalog-tier": "performers",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByActress"),
					children: Ge.slice(0, ki).map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(Ur, {
						person: t,
						count: n,
						pressed: p === e,
						onClick: () => Je(e)
					}, e))
				}) : null, Ke.length ? /* @__PURE__ */ (0, $.jsx)("div", {
					ref: Se,
					"data-catalog-tier": "studios",
					role: "group",
					"aria-label": X("catalog:javReleases.filterByLabel"),
					children: Ke.slice(0, ki).map(({ id: e, value: t, count: n }) => /* @__PURE__ */ (0, $.jsx)(Gr, {
						studio: t,
						count: n,
						pressed: v === e,
						onClick: () => Ye(e)
					}, e))
				}) : null]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(oe, {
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
						onKeyDown: bn,
						children: [[["external", X("catalog:javDiscover.external")], ["library", X("catalog:javDiscover.library")]].map(([e, t]) => /* @__PURE__ */ (0, $.jsx)("button", {
							type: "button",
							"data-catalog-view": e,
							"data-entity-press": "",
							...xn(s === e),
							onPointerEnter: Ce.hover,
							onClick: () => P(e),
							children: t
						}, e)), st || We.length ? /* @__PURE__ */ (0, $.jsx)("span", {
							"data-entity-sep": "",
							"aria-hidden": "true"
						}) : null]
					}), st ? /* @__PURE__ */ (0, $.jsx)("div", {
						"data-filter-tag-strip": "",
						"data-skeleton": _e,
						"data-loading": "",
						"aria-hidden": !0,
						dangerouslySetInnerHTML: { __html: $t() }
					}) : /* @__PURE__ */ (0, $.jsx)(ce, {
						choices: We,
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
						}), /* @__PURE__ */ (0, $.jsx)(xe, { currentHref: () => location.pathname + location.search })]
					}),
					R !== "list" && /* @__PURE__ */ (0, $.jsx)(ye, { tab: "discover" }),
					Qe ? /* @__PURE__ */ (0, $.jsx)(re, {
						onPress: $e,
						children: X("catalog:shared.clearFilters")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(le, {
						tools: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [s === "external" ? /* @__PURE__ */ (0, $.jsx)(se, {
							"data-entity-batch": "",
							"data-jav-metadata-update": "",
							label: W?.status === "running" ? X("catalog:javDiscover.stopUpdating") : X("catalog:javDiscover.updateMetadata"),
							disabled: J,
							"data-skeleton-action": J ? "" : void 0,
							busy: !!Le.busy,
							icon: W?.status === "running" ? Ti : Ei,
							onPress: () => G(W?.status === "running" ? "stop" : "update")
						}) : null, /* @__PURE__ */ (0, $.jsx)(h, { cardLayout: /* @__PURE__ */ (0, $.jsx)(Re, {
							label: X("catalog:entityFilter.javCardLayout"),
							value: Ee,
							options: pe,
							onChange: Jn
						}) })] }),
						fields: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
							ut.people,
							ut.studio,
							ut.tags
						] }),
						sorts: /* @__PURE__ */ (0, $.jsx)(Ue, {
							group: "discover",
							sorts: O.map(([e, t, n]) => ({
								key: e,
								label: t,
								ariaLabel: n,
								pressed: e === E,
								dir: De
							})),
							onSort: (e, t) => me(e, t),
							filters: {
								release_date: et("release", X("catalog:catalogList.releaseDate")),
								duration: et("dur", X("catalog:catalogList.duration")),
								source_score: et("score", X("catalog:javSort.siteRating")),
								taste: et("taste", X("catalog:javSort.taste")),
								code: {
									active: !!g,
									render: at
								}
							}
						})
					})
				] })
			}),
			J && R === "cards" ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("catalog:javDiscover.loading"),
				dangerouslySetInnerHTML: { __html: Jt("discover", Ee) }
			}) : null,
			U.error ? /* @__PURE__ */ (0, $.jsx)(Oe, {
				titleKey: "catalog:javDiscover.failed",
				query: U
			}) : null,
			s === "external" && W?.status === "running" ? /* @__PURE__ */ (0, $.jsx)("div", {
				"data-jav-metadata": "",
				className: "min-w-0",
				children: /* @__PURE__ */ (0, $.jsx)(Ze, {
					kind: tt("jav-discovery-metadata"),
					label: X("catalog:javMetadata.loadingProgress", {
						completed: W.completed,
						count: W.total
					}),
					value: W.completed,
					total: W.total
				})
			}) : null,
			W && W.status !== "running" && (W.status !== "complete" || W.failed > 0) ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "neutral",
				action: /* @__PURE__ */ (0, $.jsx)(l, {
					variant: "secondary",
					...ot(Le.busy === "retry"),
					"aria-label": X("catalog:javMetadata.retry"),
					onClick: () => G("retry"),
					children: X("catalog:shared.retryNow")
				}),
				children: en(W) || X("catalog:javMetadata.progress", {
					completed: W.completed,
					count: W.total
				})
			}) : null,
			s === "external" && Le.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				title: /* @__PURE__ */ (0, $.jsx)("span", {
					"data-copy-key": "catalog.javMetadata.requestFailed",
					children: X("catalog:javMetadata.requestFailed")
				}),
				action: /* @__PURE__ */ (0, $.jsx)(l, {
					variant: "secondary",
					size: "small",
					disabled: !!Le.busy,
					onClick: () => G(ze.current),
					children: X("catalog:shared.retryNow")
				}),
				children: Le.error
			}) : null,
			R === "cards" && yt,
			Ie.error ? /* @__PURE__ */ (0, $.jsx)(Te, {
				tone: "error",
				children: Ie.error
			}) : null,
			R === "list" ? J || U.data ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(ai, {
				empty: yt,
				items: gt,
				waiting: J,
				tableTop: z,
				discovery: {
					sort: E,
					dir: De,
					tag: d,
					headers: {
						...lt(!1),
						release: rt("release", X("catalog:catalogList.releaseDate")),
						dur: rt("dur", X("catalog:catalogList.duration")),
						score: rt("score", X("catalog:javSort.siteRating")),
						taste: rt("taste", X("catalog:javSort.taste")),
						code: /* @__PURE__ */ (0, $.jsx)(S, {
							id: "discover-column-code",
							label: X("catalog:shared.code"),
							active: !!g,
							children: at
						})
					}
				},
				javImage: L.value.javImage,
				readOnly: e,
				navigate: i,
				onTag: qe,
				onSort: (e, t) => {
					e !== "random" && me(e, t);
				},
				wanting: (e) => Ie.busy === String(e.id),
				onWant: ft,
				onResource: (e) => n(Yr(e))
			}), J ? null : /* @__PURE__ */ (0, $.jsx)(M, {
				label: X("catalog:javTabs.discover"),
				total: q.length,
				pagination: {
					pageIndex: mt,
					pageSize: B.pageSize
				},
				onChange: V,
				scrollTarget: z,
				stickyHeader: () => we.current?.querySelector("[data-filter-frame]") ?? null,
				unit: X("catalog:catalogList.footerUnit"),
				pageUnit: X("catalog:catalogList.footerPageUnit")
			})] }) : null : /* @__PURE__ */ (0, $.jsx)("div", {
				"data-media-grid": "",
				className: he,
				style: { "--card-ratio": H },
				...vt,
				children: q.map((t) => {
					let r = Cn(t.taste_score ?? t.score), a = [
						r.label,
						X("catalog:javScore.taste", { score: jt(t.taste_score ?? t.score) }),
						U.data?.ranking_method === "mmr" && t.ranking_score != null ? X("catalog:javScore.ranking", { score: jt(t.ranking_score) }) : "",
						t.source_score == null ? "" : X("catalog:javScore.siteRating", { rating: t.source_score.toFixed(1) }),
						...Gn(t.reasons, t.reason_codes, t.reason_params)
					].filter(Boolean).join(" · ");
					return /* @__PURE__ */ (0, $.jsx)(Qr, {
						item: t,
						layout: Ee,
						javImage: L.value.javImage,
						readOnly: e,
						navigate: i,
						tag: d,
						onTag: F,
						wanting: Ie.busy === String(t.id),
						onWant: () => ft(t),
						onResource: () => n(Yr(t)),
						badge: /* @__PURE__ */ (0, $.jsx)("button", {
							"data-jav-taste-score": "",
							type: "button",
							title: a,
							"aria-label": X("catalog:javScore.badgeLabel", {
								score: r.score,
								label: r.label
							}),
							className: "rounded-md outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
							children: /* @__PURE__ */ (0, $.jsx)(b, {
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
export { Di as JavPage };

//# debugId=fd1f13fc-1d61-48f5-88f5-9b3e7912ffeb