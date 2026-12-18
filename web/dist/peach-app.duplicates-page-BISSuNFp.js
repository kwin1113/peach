(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "96da39ff-967e-45a9-ae7b-354b40cfecd9", e._sentryDebugIdIdentifier = "sentry-dbid-96da39ff-967e-45a9-ae7b-354b40cfecd9");
	} catch {}
})();
import { Button as e, Checkbox as t, DUPLICATES_KEY as n, DeleteIcon as r, EmptyState as i, FilterActionButton as a, FilterGlassRows as o, FilterSearch as s, ImageWithFallback as ee, JZ as c, KEEP_LABELS as l, KEPT_DUPLICATES_KEY as u, LOC as d, MEDIA_SOURCE_ICONS as f, Note as p, OpenDetailsIcon as m, QueryErrorNote as h, SelectAllButton as g, SelectItemsIcon as te, SelectionDock as _, SortKeys as v, SourceMark as y, TRASH_KEY as b, __toESM as x, batchOperate as S, busyProps as ne, cardClass as re, confirmModal as ie, coverUrl as C, cx as w, duplicateVictims as ae, duplicatesSkeleton as oe, enterPageSelection as se, errorMessage as ce, exitPageSelection as le, fetchDuplicates as ue, fetchKeptDuplicates as de, fmtDur as fe, fmtSize as T, groupKey as E, keepGroup as pe, keepGroups as D, queryClient as O, qx as me, require_jsx_runtime as k, require_react as A, runBulkAction as he, spriteGlyph as j, t as M, useMutation as ge, usePageSelection as _e, useQuery as ve, useQueueSort as ye, useRectangleSelection as be, useWorkContextMenu as xe, victimBytes as N } from "./peach-app.js";
import { ComparisonText as P } from "./peach-app.comparison-text-CyF--PA8.js";
// src/react/components/filename-comparison.tsx
var F = /* @__PURE__ */ x(A(), 1), I = k();
function L({ value: e, reference: t, onOpen: n }) {
	return /* @__PURE__ */ (0, I.jsx)("button", {
		type: "button",
		onClick: n,
		title: e,
		"aria-label": e,
		"data-duplicate-filename": "",
		onCopy: (t) => {
			t.clipboardData.setData("text/plain", e), t.preventDefault();
		},
		className: "min-w-0 cursor-pointer rounded-lg py-0.5 wrap-anywhere text-left text-body-regular underline-offset-4 hover:underline focus-visible:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring",
		children: /* @__PURE__ */ (0, I.jsx)(P, {
			value: e,
			reference: t
		})
	});
}
// src/react/duplicates/duplicates-page.tsx
var Se = j("play"), Ce = j("file-stack"), we = w(re({
	padding: "none",
	radius: "surface",
	className: "mb-6 overflow-hidden"
}), "bg-group-surface"), R = "inline-flex h-6 items-center rounded-sm px-1.5 text-caption-1-regular", z = "rounded-sm px-2 py-0.5 text-caption-1-regular", B = "font-mono text-caption-1-regular text-text-secondary", V = () => {
	O.invalidateQueries({ queryKey: n }), O.invalidateQueries({
		queryKey: b,
		exact: !0
	});
}, H = (e) => e.reduce((e, t) => e + t.files.length, 0);
function U(e, t) {
	let n = [];
	return {
		key: `keep-${e}`,
		label: t,
		reversal: "undo",
		danger: e === "all",
		holdToConfirm: !0,
		confirm: (t) => {
			let n = ae(t, e);
			return {
				title: M("cleanup:duplicates.moveToTrash"),
				danger: e === "all",
				body: M("cleanup:duplicates.trashBody", {
					count: n.length,
					groups: t.length,
					keep: l[e] ?? l.largest,
					size: T(N(t, n))
				})
			};
		},
		run: async (t) => (n = ae(t, e), await S(n, "dispose"), V(), async () => {
			await S(n, "restore"), V();
		}),
		receipt: () => M("cleanup:duplicates.movedToTrash", { count: n.length })
	};
}
var Te = (e) => ({
	key: "keep-all",
	label: e,
	reversal: "undo",
	confirm: (e) => ({
		title: M("cleanup:duplicates.markKeepAll"),
		body: M("cleanup:duplicates.keepAllBody", {
			count: e.length,
			files: H(e)
		}),
		recovery: M("cleanup:duplicates.keepAllRecovery")
	}),
	run: async (e) => (await D(e, !0), V(), async () => {
		await D(e, !1), V();
	}),
	receipt: (e) => M("cleanup:duplicates.keptGroups", { count: e.length })
}), Ee = (e) => ({
	key: "unkeep",
	label: e,
	reversal: "undo",
	confirm: (e) => ({
		title: M("cleanup:duplicates.unkeep"),
		body: M("cleanup:duplicates.unkeepBody", { count: e.length })
	}),
	run: async (e) => (await D(e, !1), V(), async () => {
		await D(e, !0), V();
	}),
	receipt: (e) => M("cleanup:duplicates.unkeptGroups", { count: e.length })
});
function De(e) {
	return e.identical ? /* @__PURE__ */ (0, I.jsx)("span", {
		className: w(z, "text-notification-success-foreground"),
		children: M("cleanup:duplicates.sha1Match")
	}) : /* @__PURE__ */ (0, I.jsx)("span", {
		className: w(z, "text-text-secondary"),
		children: e.evidence === "same_code_short_copy" ? M("cleanup:duplicates.sameCodeShorter") : M("cleanup:duplicates.byDuration")
	});
}
function Oe({ file: n, reference: i, openItem: a, selected: o, onSelect: s, onKeep: c, onTrash: l, busy: u }) {
	let p = xe(), h = () => a(n.id), g = [{
		id: "open",
		label: M("catalog:mediaActions.open"),
		icon: m,
		run: h
	}];
	s && g.push({
		id: "select",
		label: M(o ? "catalog:mediaActions.deselect" : "catalog:mediaActions.select"),
		icon: te,
		run: () => s(!o)
	}), c && g.push({
		id: "keep",
		label: M("cleanup:duplicates.keepThisFile"),
		icon: me,
		disabled: u,
		run: c
	}), l && g.push({
		id: "trash",
		label: M("cleanup:duplicates.moveToTrash"),
		icon: r,
		danger: !0,
		disabled: u,
		run: l
	});
	let _ = {
		key: n.id,
		operations: g
	}, v = d[n.location] || n.location || n.drive, b = `/thumb?id=${n.id}&c=4`;
	return /* @__PURE__ */ (0, I.jsxs)("div", {
		"data-duplicate-file": n.id,
		"data-rectangle-key": n.id,
		className: "duplicate-row items-center gap-3 border-t border-separator-border px-5 py-4 max-compact:p-4",
		onContextMenu: (e) => p.onContextMenu(e, _),
		onKeyDown: (e) => p.onKeyDown(e, _),
		children: [
			p.menu,
			/* @__PURE__ */ (0, I.jsxs)("button", {
				type: "button",
				onClick: h,
				"aria-label": M("cleanup:duplicates.previewFile", { name: n.name }),
				className: "relative row-span-2 inline-grid aspect-16/10 w-full cursor-pointer place-items-center overflow-hidden rounded-2lg bg-media-placeholder text-text-secondary",
				children: [/* @__PURE__ */ (0, I.jsx)(Se, {
					"aria-hidden": !0,
					className: "size-6"
				}), /* @__PURE__ */ (0, I.jsx)(ee, {
					src: n.has_cover ? C(n, 2) : b,
					alt: "",
					loading: "lazy",
					fallbacks: n.has_cover ? [b] : void 0,
					className: "absolute inset-0 size-full object-contain"
				})]
			}),
			/* @__PURE__ */ (0, I.jsxs)("span", {
				className: "flex min-w-0 items-start gap-2 max-duplicate-narrow:col-start-2 max-duplicate-narrow:-col-end-1",
				children: [s ? /* @__PURE__ */ (0, I.jsx)("span", {
					className: "flex h-6 shrink-0 items-center",
					children: /* @__PURE__ */ (0, I.jsx)(t, {
						slot: null,
						"aria-label": M("cleanup:duplicates.selectFile", { name: n.name }),
						isSelected: o,
						onChange: s
					})
				}) : null, /* @__PURE__ */ (0, I.jsxs)("span", {
					className: "flex min-h-6 min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1",
					children: [
						/* @__PURE__ */ (0, I.jsx)(L, {
							value: n.name,
							reference: i?.name,
							onOpen: h
						}),
						n.is_largest || n.is_longest || n.is_new ? /* @__PURE__ */ (0, I.jsxs)("span", {
							className: "flex max-w-full flex-wrap gap-1",
							children: [
								n.is_new ? /* @__PURE__ */ (0, I.jsx)("i", {
									className: w(R, "not-italic bg-background-primary-hover text-text-primary"),
									children: M("cleanup:duplicates.newCopy")
								}) : null,
								n.is_largest ? /* @__PURE__ */ (0, I.jsx)("i", {
									className: w(R, "not-italic bg-background-primary-hover text-text-secondary"),
									children: M("cleanup:duplicates.largest")
								}) : null,
								n.is_longest ? /* @__PURE__ */ (0, I.jsx)("i", {
									className: w(R, "not-italic bg-notification-success-background text-notification-success-foreground"),
									children: M("cleanup:duplicates.longest")
								}) : null
							]
						}) : null,
						c ? /* @__PURE__ */ (0, I.jsx)(e, {
							size: "xs",
							variant: "secondary",
							className: "shrink-0",
							"data-duplicate-keep-file": "",
							"data-copy-interact": "",
							disabled: u,
							onClick: c,
							"aria-label": M("cleanup:duplicates.keepNamedFile", { name: n.name }),
							children: /* @__PURE__ */ (0, I.jsx)("span", {
								className: "text-caption-1-regular",
								"data-copy-key": "cleanup.duplicates.keepThisFile",
								children: M("cleanup:duplicates.keepThisFile")
							})
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, I.jsxs)("span", {
				className: w(B, "flex min-w-0 items-center gap-1.5"),
				children: [/* @__PURE__ */ (0, I.jsx)(y, { mark: f[n.location] || "database" }), /* @__PURE__ */ (0, I.jsx)("span", {
					title: v,
					className: "min-w-0 truncate",
					children: v
				})]
			}),
			/* @__PURE__ */ (0, I.jsx)("span", {
				className: B,
				children: T(n.size || 0)
			}),
			/* @__PURE__ */ (0, I.jsx)("span", {
				className: B,
				children: fe(n.duration)
			}),
			/* @__PURE__ */ (0, I.jsx)("span", {
				className: w(B, "col-start-2 -col-end-1 min-w-0 pt-0.5 wrap-anywhere max-duplicate-narrow:col-span-full"),
				children: /* @__PURE__ */ (0, I.jsx)(P, {
					value: n.path ?? "",
					reference: i?.path ?? void 0
				})
			})
		]
	});
}
function ke({ children: e, commit: t, selecting: n }) {
	let r = be(t, {
		selecting: n,
		items: "[data-duplicate-file][data-rectangle-key]"
	});
	return /* @__PURE__ */ (0, I.jsx)("div", {
		...r,
		children: e
	});
}
function W({ openItem: ee, toast: d, failure: f }) {
	let m = xe(), [y, b] = (0, F.useState)("pending"), [x, re] = (0, F.useState)(""), C = ve({
		queryKey: x ? [...n, x] : n,
		queryFn: ({ signal: e }) => ue(e, x),
		placeholderData: (e) => e
	}), fe = ve({
		queryKey: x ? [...u, x] : u,
		queryFn: ({ signal: e }) => de(e, x),
		enabled: y === "kept",
		placeholderData: (e) => e
	}), [D, O] = (0, F.useState)(""), [k, A] = (0, F.useState)(/* @__PURE__ */ new Set()), [j, P] = (0, F.useState)(/* @__PURE__ */ new Set()), L = _e(() => {
		A(/* @__PURE__ */ new Set()), P(/* @__PURE__ */ new Set());
	}), Se = be(D ? void 0 : (e, t) => A((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e])), {
		selecting: L,
		items: "[data-duplicate-group-tools][data-rectangle-key]"
	}), R = {
		receipt: d,
		failure: (e) => f(M("cleanup:duplicates.bulkFailed"), e)
	}, B = ge({
		mutationFn: (e) => S(e, "dispose"),
		onSuccess: (e, t) => {
			P((e) => new Set([...e].filter((e) => !t.includes(e)))), V(), d(M("cleanup:duplicates.movedToTrash", { count: t.length }), { undo: async () => {
				try {
					await S(t, "restore");
				} catch (e) {
					f(M("cleanup:duplicates.undoTrash"), e);
				} finally {
					V();
				}
			} });
		},
		onSettled: () => O("")
	}), H = ge({
		mutationFn: ({ group: e, on: t }) => pe(e.files.map((e) => e.id), t),
		onSuccess: (e, { group: t, on: n }) => {
			V(), d(M(n ? "cleanup:duplicates.keptAll" : "cleanup:duplicates.unkeptOne", { code: t.code }), { undo: async () => {
				try {
					await pe(t.files.map((e) => e.id), !n);
				} catch (e) {
					f(M("cleanup:duplicates.undoKeepAll"), e);
				} finally {
					V();
				}
			} });
		},
		onError: (e) => f(M("cleanup:duplicates.markKeepAll"), e),
		onSettled: () => O("")
	}), W = ye("duplicates", { size: (e) => Number(e.reclaimable || 0) }), G = y === "kept", K = G ? fe : C, q = K.data;
	if (!q) return K.isPending ? /* @__PURE__ */ (0, I.jsx)("div", {
		role: "status",
		"aria-label": M("shell:spinner.loading"),
		"aria-busy": "true",
		children: /* @__PURE__ */ (0, I.jsx)("div", {
			"aria-hidden": "true",
			inert: !0,
			dangerouslySetInnerHTML: { __html: oe(y) }
		})
	}) : /* @__PURE__ */ (0, I.jsx)("div", {
		className: "mx-auto w-full max-w-board",
		children: /* @__PURE__ */ (0, I.jsx)(h, {
			titleKey: "cleanup:duplicates.loadFailed",
			query: K
		})
	});
	let J = W.sort(q.groups ?? []), Ae = Number(C.data?.kept ?? q.kept ?? 0), Y = J.filter((e) => k.has(E(e))), je = (e) => {
		A(/* @__PURE__ */ new Set()), P(/* @__PURE__ */ new Set()), b(e);
	}, Me = (e, t) => {
		t && se(), A((n) => {
			let r = new Set(n);
			return t ? r.add(E(e)) : r.delete(E(e)), r;
		});
	}, X = (e, t) => {
		D || (O(t), he(e, J, R).catch(R.failure).finally(() => O("")));
	}, Z = ({ groups: e, keep: t, key: n }) => {
		if (B.isPending) return;
		let r = ae(e, t);
		r.length && ie({
			title: M("cleanup:duplicates.moveToTrash"),
			body: M("cleanup:duplicates.trashBody", {
				count: r.length,
				groups: e.length,
				keep: l[t] ?? l.largest,
				size: T(N(e, r))
			}) + M("shell:bulkAction.canUndo"),
			confirmLabel: M("cleanup:duplicates.moveToTrash"),
			danger: t === "all",
			holdToConfirm: !0,
			onConfirm: () => (O(n), B.mutateAsync(r))
		});
	}, Ne = (e, t) => {
		t && se(), P((n) => {
			let r = new Set(n);
			return t ? r.add(e) : r.delete(e), r;
		});
	}, Pe = (e, t, { files: n = j, keeper: r } = {}) => {
		if (D) return;
		let i = e.files.filter((e) => r ? e.id !== r.id : n.has(e.id)).map((e) => e.id);
		if (!i.length) return;
		let a = {
			count: i.length,
			size: T(N([e], i))
		}, o = r ? M("cleanup:duplicates.keepThisFileBody", {
			...a,
			name: r.name
		}) : M("cleanup:duplicates.selectedTrashBody", {
			...a,
			remaining: e.files.length - i.length
		});
		ie({
			title: M(r ? "cleanup:duplicates.keepThisFile" : "cleanup:duplicates.moveToTrash"),
			body: o + M("shell:bulkAction.canUndo"),
			confirmLabel: M("cleanup:duplicates.moveToTrash"),
			danger: i.length === e.files.length,
			holdToConfirm: !0,
			onConfirm: () => (O(t), B.mutateAsync(i))
		});
	}, Q = (e) => ne(D === e && (B.isPending || H.isPending)), $ = (e, t, n) => {
		H.isPending || B.isPending || (O(t), H.mutate({
			group: e,
			on: n
		}));
	}, Fe = /* @__PURE__ */ (0, I.jsx)(g, {
		label: M("cleanup:duplicates.selectPage"),
		picked: Y.length,
		total: J.length,
		onChange: (e) => {
			e && se(), A(e ? new Set(J.map(E)) : /* @__PURE__ */ new Set());
		}
	}), Ie = G ? [Ee(M("cleanup:duplicates.unkeep"))] : [
		U("largest", M("cleanup:duplicates.keepLargest")),
		U("longest", M("cleanup:duplicates.keepLongest")),
		Te(M("cleanup:duplicates.keepAll")),
		U("all", M("cleanup:duplicates.trashGroup"))
	];
	return /* @__PURE__ */ (0, I.jsxs)("div", {
		className: "mx-auto w-full max-w-board pb-10.5",
		children: [
			m.menu,
			K.error ? /* @__PURE__ */ (0, I.jsx)(h, {
				titleKey: "cleanup:duplicates.loadFailed",
				query: K
			}) : null,
			/* @__PURE__ */ (0, I.jsx)(o, {
				label: M(G ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.bulkKeep"),
				topLabel: M(G ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.bulkKeep"),
				attrs: {
					"data-catalog-frame": "",
					"data-filter-frame": "",
					"data-duplicates-frame": ""
				},
				bottomClassName: "min-h-12",
				top: G ? /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [
					J.length ? /* @__PURE__ */ (0, I.jsx)(a, {
						busy: D === "all:unkeep",
						onPress: () => X(Ee(M("cleanup:duplicates.allUnkeep")), "all:unkeep"),
						children: M("cleanup:duplicates.allUnkeep")
					}) : null,
					/* @__PURE__ */ (0, I.jsx)("span", { className: "ml-auto" }),
					/* @__PURE__ */ (0, I.jsx)(a, {
						onPress: () => je("pending"),
						children: M("cleanup:duplicates.backToPending")
					})
				] }) : /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [
					J.length ? /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [
						/* @__PURE__ */ (0, I.jsx)(a, {
							busy: D === "all:largest",
							onPress: () => X(U("largest", ""), "all:largest"),
							children: M("cleanup:duplicates.allKeepLargest")
						}),
						/* @__PURE__ */ (0, I.jsx)(a, {
							busy: D === "all:longest",
							onPress: () => X(U("longest", ""), "all:longest"),
							children: M("cleanup:duplicates.allKeepLongest")
						}),
						/* @__PURE__ */ (0, I.jsx)(a, {
							busy: D === "all:keep",
							onPress: () => X(Te(""), "all:keep"),
							children: M("cleanup:duplicates.allKeepAll")
						})
					] }) : null,
					/* @__PURE__ */ (0, I.jsx)("span", { className: "ml-auto" }),
					/* @__PURE__ */ (0, I.jsx)(a, {
						onPress: () => je("kept"),
						children: M("cleanup:duplicates.viewKept", { count: Ae })
					})
				] }),
				bottom: /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [/* @__PURE__ */ (0, I.jsxs)("span", {
					"data-catalog-summary": "",
					children: [
						/* @__PURE__ */ (0, I.jsxs)("span", {
							"data-catalog-readout": "",
							role: "status",
							children: [
								M(G ? "cleanup:duplicates.keptLabel" : "cleanup:duplicates.summaryLabel"),
								" · ",
								M("cleanup:duplicates.groupCount", { count: Number(q.total || 0) }),
								" · ",
								G ? M("cleanup:duplicates.keptDetail", { count: Number(q.files || 0) }) : M("cleanup:duplicates.summaryDetail", {
									count: Number(q.files || 0),
									size: T(q.reclaimable)
								})
							]
						}),
						/* @__PURE__ */ (0, I.jsx)(s, {
							label: M("cleanup:duplicates.search"),
							value: x,
							onQuery: (e) => {
								re(e), A(/* @__PURE__ */ new Set()), P(/* @__PURE__ */ new Set());
							}
						}),
						J.length ? Fe : null
					]
				}), /* @__PURE__ */ (0, I.jsx)("span", {
					"data-entity-sorts": "",
					children: /* @__PURE__ */ (0, I.jsx)(v, {
						sorts: W.sorts,
						onSort: W.onSort
					})
				})] })
			}),
			/* @__PURE__ */ (0, I.jsx)(_, {
				label: M("cleanup:duplicates.dockLabel"),
				visible: Y.length > 0,
				count: M("cleanup:duplicates.selectedGroups", { count: Y.length }),
				actions: Ie.map((e) => ({
					action: e,
					items: Y,
					host: R,
					done: () => A(/* @__PURE__ */ new Set())
				})),
				children: /* @__PURE__ */ (0, I.jsx)(e, {
					variant: "ghost",
					size: "small",
					onClick: le,
					children: M("cleanup:duplicates.clearSelection")
				})
			}),
			B.isError ? /* @__PURE__ */ (0, I.jsx)("div", {
				className: "mb-5",
				children: /* @__PURE__ */ (0, I.jsx)(p, {
					tone: "error",
					title: M("cleanup:duplicates.trashFailed"),
					children: ce(B.error)
				})
			}) : null,
			J.length ? /* @__PURE__ */ (0, I.jsx)("div", {
				"data-rectangle-gutter": "",
				className: "flow-root",
				...Se,
				children: J.map((n, i) => {
					let a = [n], o = (e) => `${i}:${e}`, s = k.has(E(n)), l = () => {
						let e = [{
							id: "select",
							label: s ? M("catalog:mediaActions.deselect") : M("cleanup:duplicates.selectGroup", { code: n.code }),
							icon: te,
							run: () => Me(n, !s)
						}, {
							id: "keep",
							label: M(G ? "cleanup:duplicates.unkeep" : "cleanup:duplicates.keepAll"),
							icon: G ? c : me,
							disabled: !!D,
							run: () => $(n, o("keep"), !G)
						}];
						if (!G) {
							let t = [
								["largest", M("cleanup:duplicates.keepLargest")],
								["longest", M("cleanup:duplicates.keepLongest")],
								["all", M("cleanup:duplicates.trashGroup")]
							];
							for (let [n, i] of t) e.push({
								id: n,
								label: i,
								icon: n === "all" ? r : me,
								danger: n === "all",
								disabled: !!D,
								run: () => Z({
									groups: a,
									keep: n,
									key: o(n)
								})
							});
						}
						return {
							key: E(n),
							operations: e
						};
					};
					return /* @__PURE__ */ (0, I.jsxs)("section", {
						"aria-label": n.code,
						className: we,
						"data-board-selected": k.has(E(n)) || void 0,
						children: [/* @__PURE__ */ (0, I.jsxs)("div", {
							"data-duplicate-group-tools": "",
							"data-rectangle-key": E(n),
							className: "flex flex-wrap items-center gap-3 bg-group-header p-5 max-compact:p-4",
							onContextMenu: (e) => m.onContextMenu(e, l()),
							onKeyDown: (e) => {
								(e.key === "ContextMenu" || e.shiftKey && e.key === "F10") && m.onKeyDown(e, l());
							},
							children: [
								/* @__PURE__ */ (0, I.jsx)(t, {
									slot: null,
									"aria-label": M("cleanup:duplicates.selectGroup", { code: n.code }),
									isSelected: k.has(E(n)),
									onChange: (e) => Me(n, e)
								}),
								/* @__PURE__ */ (0, I.jsx)("b", {
									className: "text-title-2-medium text-text-primary",
									children: n.code
								}),
								/* @__PURE__ */ (0, I.jsx)("span", {
									className: "font-mono text-caption-1-regular text-text-primary",
									children: M("cleanup:duplicates.groupDetail", {
										count: Number(n.count || 0),
										size: T(n.reclaimable)
									})
								}),
								De(n),
								n.new_files ? /* @__PURE__ */ (0, I.jsx)("span", {
									className: w(z, "text-text-primary"),
									children: M("cleanup:duplicates.newFiles", { count: n.new_files })
								}) : null,
								n.cross_drive ? /* @__PURE__ */ (0, I.jsx)("span", {
									className: w(z, "text-text-secondary"),
									children: M("cleanup:duplicates.crossDrive", { drives: n.drives.join(" ") })
								}) : null,
								/* @__PURE__ */ (0, I.jsx)("span", {
									className: "ml-auto flex flex-wrap gap-2 max-compact:ml-0 max-compact:w-full",
									children: G ? /* @__PURE__ */ (0, I.jsx)(e, {
										variant: "secondary",
										size: "small",
										...Q(o("unkeep")),
										onClick: () => $(n, o("unkeep"), !1),
										children: M("cleanup:duplicates.unkeep")
									}) : /* @__PURE__ */ (0, I.jsxs)(I.Fragment, { children: [
										/* @__PURE__ */ (0, I.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(o("files")),
											disabled: D !== "" || !n.files.some((e) => j.has(e.id)),
											onClick: () => Pe(n, o("files")),
											children: M("cleanup:duplicates.trashSelectedFiles", { count: n.files.filter((e) => j.has(e.id)).length })
										}),
										/* @__PURE__ */ (0, I.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(o("largest")),
											onClick: () => Z({
												groups: a,
												keep: "largest",
												key: o("largest")
											}),
											children: M("cleanup:duplicates.keepLargest")
										}),
										/* @__PURE__ */ (0, I.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(o("longest")),
											onClick: () => Z({
												groups: a,
												keep: "longest",
												key: o("longest")
											}),
											children: M("cleanup:duplicates.keepLongest")
										}),
										/* @__PURE__ */ (0, I.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(o("keep")),
											onClick: () => $(n, o("keep"), !0),
											children: M("cleanup:duplicates.keepAll")
										}),
										/* @__PURE__ */ (0, I.jsx)(e, {
											variant: "secondary",
											size: "small",
											...Q(o("all")),
											onClick: () => Z({
												groups: a,
												keep: "all",
												key: o("all")
											}),
											children: M("cleanup:duplicates.trashGroup")
										})
									] })
								})
							]
						}), /* @__PURE__ */ (0, I.jsx)(ke, {
							selecting: L,
							commit: !D && !G ? (e, t) => P((n) => /* @__PURE__ */ new Set([...t ? n : [], ...e.map(Number)])) : void 0,
							children: n.files.map((e) => /* @__PURE__ */ (0, I.jsx)(Oe, {
								file: e,
								reference: n.files.find((t) => t.id !== e.id),
								openItem: ee,
								selected: j.has(e.id),
								onSelect: G ? void 0 : (t) => Ne(e.id, t),
								busy: !!D,
								onKeep: G || n.files.length < 2 ? void 0 : () => Pe(n, o("keep-file"), { keeper: e }),
								onTrash: G ? void 0 : () => Pe(n, o("files"), { files: /* @__PURE__ */ new Set([e.id]) })
							}, e.id))
						})]
					}, E(n));
				})
			}) : x ? /* @__PURE__ */ (0, I.jsx)(i, {
				icon: Ce,
				title: M("cleanup:duplicates.noMatches"),
				actions: /* @__PURE__ */ (0, I.jsx)(e, {
					size: "small",
					onClick: () => re(""),
					children: M("catalog:shared.clearFilters")
				}),
				children: null
			}) : G ? /* @__PURE__ */ (0, I.jsx)(i, {
				icon: Ce,
				title: M("cleanup:duplicates.keptEmptyTitle")
			}) : /* @__PURE__ */ (0, I.jsx)(i, {
				icon: Ce,
				title: M("cleanup:duplicates.emptyTitle"),
				children: M("cleanup:duplicates.emptyBody")
			}),
			J.length > 0 && q.total > J.length ? /* @__PURE__ */ (0, I.jsx)("p", {
				className: "text-center text-caption-1-regular text-text-secondary",
				children: M("cleanup:duplicates.topGroups", {
					shown: J.length.toLocaleString(),
					count: Number(q.total)
				})
			}) : null
		]
	});
}
export { W as DuplicatesPage };

//# debugId=96da39ff-967e-45a9-ae7b-354b40cfecd9