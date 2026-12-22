(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "3a75918c-aebe-46a7-9ee3-c3382f73831f", e._sentryDebugIdIdentifier = "sentry-dbid-3a75918c-aebe-46a7-9ee3-c3382f73831f");
	} catch {}
})();
import { Page as e } from "./peach-app.page-QAncjzM1.js";
import { API as t, Button as n, CATALOG_VISIBILITY_QUERIES as r, Checkbox as i, Choice as a, DownloadsPanel as o, EmptyState as s, FieldsetTitle as c, FilterOption as l, FilterOptions as u, IntentRow as d, OV as f, Problem as p, Progress as m, PtLineage as h, PtSearch as g, Rt as _, SearchField as v, States as y, StatusLabel as b, V1ApiError as x, __toESM as S, block as C, card as w, dZ as T, date as E, downloadsSkeleton as D, enc as O, entry as k, fmtSize as A, gB as j, headline as M, label as N, note as P, pt as F, pv as ee, queryClient as I, queueCard as te, queueFilters as L, queueHeader as ne, queueLayout as re, queueList as ie, queueRow as ae, queueTitle as oe, refreshPt as R, requestKey as z, require_jsx_runtime as se, require_react as ce, row as B, s7 as le, stack as V, t as ue, u1 as H, useAction as U, useInfiniteQuery as de, useQuery as W, useRead as G, useReplacement as fe, v1Get as K, v1Send as q, write as J, xs as pe } from "./peach-app.js";
// src/react/pt/imports/confirmation.tsx
var Y = /* @__PURE__ */ S(ce(), 1), X = se(), me = {
	adopted_observe: "importObserve",
	adopted_index: "importIndex",
	adopted_manage: "importManage"
}, he = [
	"start",
	"stop",
	"verify",
	"remove_keep_files"
];
function ge(e) {
	let [, t] = (0, Y.useState)(0), n = e ? Date.parse(e) : 1e400;
	return (0, Y.useEffect)(() => {
		if (!Number.isFinite(n)) return;
		let e = setTimeout(() => t((e) => e + 1), Math.max(0, n - Date.now()));
		return () => clearTimeout(e);
	}, [n]), !(n > Date.now());
}
function _e(e, { impact: t }) {
	let n = (t) => e.filter((e) => e.ownership === t).length, r = new Set(e.flatMap((e) => e.actions || []));
	return e.length === t.total && n("adopted_observe") === t.observe && n("adopted_index") === t.index && n("adopted_manage") === t.manage && t.actions.every((e) => r.has(e)) && [...r].every((e) => t.actions.includes(e));
}
function ve({ ticket: e, choices: t, title: n, client: r }) {
	let { impact: i } = e;
	return /* @__PURE__ */ (0, X.jsxs)("section", {
		role: "alert",
		className: C,
		children: [
			/* @__PURE__ */ (0, X.jsxs)("strong", { children: [
				r,
				" · ",
				F("importReview")
			] }),
			/* @__PURE__ */ (0, X.jsx)("p", { children: F("importScopeCount", {
				observe: i.observe,
				index: i.index,
				manage: i.manage
			}) }),
			t.map((e) => /* @__PURE__ */ (0, X.jsxs)("p", { children: [
				n(e.candidate_id),
				" · ",
				N(e.ownership),
				e.actions?.map((e) => " · " + N(e))
			] }, e.candidate_id)),
			!!i.shared_files.length && /* @__PURE__ */ (0, X.jsxs)("p", { children: [
				F("importShared"),
				" · ",
				i.shared_files.join(" · ")
			] }),
			!!i.affected_tasks.length && /* @__PURE__ */ (0, X.jsxs)("p", { children: [
				F("importAffected"),
				" · ",
				i.affected_tasks.join(" · ")
			] }),
			/* @__PURE__ */ (0, X.jsxs)("span", {
				className: P,
				children: [
					F("validUntil"),
					" ",
					E(e.expires_at)
				]
			})
		]
	});
}
function ye({ operation: e, title: r, reset: i }) {
	let a = W({
		queryKey: ["pt-operation", e],
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: n }) => K(t + "operations/" + O(e), n),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 2e3 : !1
	}), o = a.data, s = !!o && [
		"succeeded",
		"failed",
		"partial",
		"cancelled"
	].includes(o.state);
	return (0, Y.useEffect)(() => {
		s && R();
	}, [s]), /* @__PURE__ */ (0, X.jsxs)("section", {
		className: C,
		role: "status",
		children: [
			/* @__PURE__ */ (0, X.jsxs)("strong", { children: [
				F("importReceipt"),
				" · ",
				N(o?.state || "pending")
			] }),
			/* @__PURE__ */ (0, X.jsx)(p, {
				error: a.error,
				retry: a.refetch
			}),
			o?.reason && /* @__PURE__ */ (0, X.jsx)("p", { children: N(o.reason) }),
			o?.results.map((e) => /* @__PURE__ */ (0, X.jsxs)("p", { children: [
				r(e.candidate_id),
				" · ",
				N(e.state),
				" · ",
				N(e.ownership),
				e.task_id && " · " + F("task") + " #" + e.task_id,
				e.reason && " · " + N(e.reason)
			] }, e.candidate_id)),
			o?.results.some((e) => e.ownership === "adopted_index" && e.state === "succeeded") && /* @__PURE__ */ (0, X.jsx)("p", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: F("importStabilizing")
			}),
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: B,
				children: [s && /* @__PURE__ */ (0, X.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: i,
					children: F("importAgain")
				}), o?.state === "unknown" && /* @__PURE__ */ (0, X.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: () => a.refetch(),
					children: F("reconcile")
				})]
			})
		]
	});
}
// src/react/pt/imports/imports.tsx
function be({ data: e, client: t, value: n, change: r, disabled: o }) {
	let s = e.candidate_id, c = Object.entries(me).filter(([t]) => e.allowed_ownership.includes(t)).map(([e, t]) => ({
		id: e,
		label: F(t)
	})), l = n?.actions || [];
	return /* @__PURE__ */ (0, X.jsxs)("article", {
		className: C,
		children: [
			/* @__PURE__ */ (0, X.jsx)(i, {
				isSelected: !!n,
				isDisabled: o || !e.allowed_ownership.includes("adopted_observe"),
				onChange: (e) => r(e ? {
					candidate_id: s,
					ownership: "adopted_observe"
				} : void 0),
				children: e.title || s
			}),
			/* @__PURE__ */ (0, X.jsxs)("p", {
				className: P,
				children: [
					t.mappings.find((t) => t.id === e.mapping_id)?.label || F("NO_MAPPING"),
					" · ",
					N(e.ownership),
					" · ",
					e.hash_version === 3 ? F("importHybrid") : e.hash_version === 2 ? F("pure_v2") : "v1",
					" · ",
					N(e.download_state),
					" · ",
					N(e.seeding_state),
					e.existing_task_id && " · " + F("importExistingId") + " #" + e.existing_task_id
				]
			}),
			!!e.conflicts.length && /* @__PURE__ */ (0, X.jsx)("strong", { children: e.conflicts.map((e) => N(e)).join(" · ") }),
			!!e.shared_files.length && /* @__PURE__ */ (0, X.jsxs)("p", { children: [
				F("importShared"),
				" · ",
				e.shared_files.join(" · ")
			] }),
			!!e.affected_tasks.length && /* @__PURE__ */ (0, X.jsxs)("p", { children: [
				F("importAffected"),
				" · ",
				e.affected_tasks.join(" · ")
			] }),
			!!e.files.length && /* @__PURE__ */ (0, X.jsxs)("details", { children: [/* @__PURE__ */ (0, X.jsxs)("summary", {
				className: "cursor-pointer",
				children: [
					F("files"),
					" · ",
					e.files.length
				]
			}), e.files.map((e) => /* @__PURE__ */ (0, X.jsxs)("p", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: [
					"#",
					e.remote_index,
					" · ",
					e.source_rel_path,
					" · ",
					A(e.size_bytes)
				]
			}, e.remote_index))] }),
			n && /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [
				/* @__PURE__ */ (0, X.jsx)(a, {
					name: "importScope",
					value: n.ownership,
					options: c,
					disabled: o || c.length < 2,
					select: (e) => r({
						candidate_id: s,
						ownership: e
					})
				}),
				n.ownership === "adopted_index" && /* @__PURE__ */ (0, X.jsx)("p", {
					className: "text-body-2-regular text-text-secondary wrap-anywhere",
					children: F("importIndexHelp")
				}),
				n.ownership === "adopted_manage" && /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsx)("p", {
					className: "text-body-2-regular text-text-secondary wrap-anywhere",
					children: F("importManageHelp")
				}), /* @__PURE__ */ (0, X.jsx)("div", {
					className: "flex min-w-0 flex-wrap items-center gap-2",
					children: he.filter((t) => e.allowed_actions.includes(t)).map((e) => /* @__PURE__ */ (0, X.jsx)(i, {
						isSelected: l.includes(e),
						isDisabled: o,
						onChange: (t) => r({
							...n,
							actions: t ? [...l, e] : l.filter((t) => t !== e)
						}),
						children: F(e)
					}, e))
				})] })
			] })
		]
	});
}
function xe({ client: e }) {
	let [r, a] = (0, Y.useState)([]), [o, s] = (0, Y.useState)(), [c, l] = (0, Y.useState)([]), [u, d] = (0, Y.useState)(), [f, m] = (0, Y.useState)(""), [h, g] = (0, Y.useState)(""), [_, v] = (0, Y.useState)(), y = U(), b = ge(o?.expires_at), S = ge(u?.expires_at), w = c.length > 0 && c.every((e) => e.ownership !== "adopted_manage" || e.actions?.length), T = (e) => o?.items.find((t) => t.candidate_id === e)?.title || e, D = () => {
		s(void 0), l([]), d(void 0), m(""), g(""), v(void 0);
	}, k = () => y.run(async () => {
		D(), s(await q(t + "imports/preview", {
			downloader_id: e.id,
			mapping_ids: r
		}));
	}), A = () => y.run(async () => {
		if (!o?.next_cursor) return;
		let e = await K(t + "imports/" + O(o.preview_id) + "?cursor=" + O(o.next_cursor));
		e.preview_id !== o.preview_id || e.revision !== o.revision ? (D(), m("importMismatch")) : s({
			...e,
			items: [...o.items, ...e.items]
		});
	}), j = () => y.run(async () => {
		if (!o || !w || !(Date.parse(o.expires_at) > Date.now())) return;
		d(void 0), m("");
		let e = await q(t + "imports/" + O(o.preview_id) + "/confirmation", {
			choices: c,
			expected_revision: o.revision
		});
		if (!(Date.parse(e.expires_at) > Date.now())) return m("PREVIEW_EXPIRED");
		if (!_e(c, e)) return m("importMismatch");
		d(e);
	}), M = (e) => y.run(async () => {
		d(void 0);
		try {
			let t = await J("imports/confirm", e);
			v(void 0), g(t.operation_id);
		} catch (t) {
			throw !(t instanceof x) || t.status >= 500 ? v(e) : D(), t;
		}
	});
	return h ? /* @__PURE__ */ (0, X.jsx)(ye, {
		operation: h,
		title: T,
		reset: D
	}) : _ ? /* @__PURE__ */ (0, X.jsxs)("div", {
		role: "alert",
		className: C,
		children: [
			F("importReplay"),
			/* @__PURE__ */ (0, X.jsx)(n, {
				size: "small",
				variant: "secondary",
				disabled: y.busy,
				onClick: () => M(_),
				children: F("retryOriginal")
			}),
			/* @__PURE__ */ (0, X.jsx)(p, { error: y.error })
		]
	}) : /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [
		/* @__PURE__ */ (0, X.jsxs)("div", {
			className: B,
			children: [e.mappings.map((e) => /* @__PURE__ */ (0, X.jsx)(i, {
				isSelected: r.includes(e.id),
				isDisabled: y.busy,
				onChange: (t) => {
					D(), a(t ? [...r, e.id] : r.filter((t) => t !== e.id));
				},
				children: e.label
			}, e.id)), /* @__PURE__ */ (0, X.jsx)(n, {
				variant: "secondary",
				size: "small",
				disabled: y.busy || !r.length,
				onClick: k,
				children: F("importRead")
			})]
		}),
		/* @__PURE__ */ (0, X.jsx)(p, { error: y.error }),
		(f || b || S) && /* @__PURE__ */ (0, X.jsx)("p", {
			role: "alert",
			children: F(f || "PREVIEW_EXPIRED")
		}),
		o && !b && /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [
			/* @__PURE__ */ (0, X.jsxs)("p", { children: [
				F("importCount", o.counts),
				" · ",
				F("validUntil"),
				" ",
				E(o.expires_at)
			] }),
			!o.items.length && /* @__PURE__ */ (0, X.jsx)("p", { children: F("importNone") }),
			o.items.map((t) => /* @__PURE__ */ (0, X.jsx)(be, {
				data: t,
				client: e,
				disabled: y.busy,
				value: c.find((e) => e.candidate_id === t.candidate_id),
				change: (e) => {
					d(void 0), m("");
					let n = c.findIndex((e) => e.candidate_id === t.candidate_id);
					l(n < 0 && e ? [...c, e] : c.flatMap((t, r) => r === n ? e ? [e] : [] : [t]));
				}
			}, t.candidate_id)),
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [
					o.next_cursor && /* @__PURE__ */ (0, X.jsx)(n, {
						size: "small",
						variant: "secondary",
						disabled: y.busy,
						onClick: A,
						children: F("more")
					}),
					/* @__PURE__ */ (0, X.jsx)("strong", { children: F("importSelected", { total: c.length }) }),
					(!u || S) && /* @__PURE__ */ (0, X.jsx)(n, {
						size: "small",
						disabled: y.busy || !w,
						onClick: j,
						children: F("importCheck")
					})
				]
			}),
			u && !S && /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsx)(ve, {
				ticket: u,
				choices: c,
				title: T,
				client: e.label
			}), /* @__PURE__ */ (0, X.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, X.jsx)(n, {
					size: "small",
					disabled: y.busy || !w,
					onClick: () => {
						if (!(Math.min(Date.parse(u.expires_at), Date.parse(o.expires_at)) > Date.now())) d(void 0), m("PREVIEW_EXPIRED");
						else return M({
							preview_id: o.preview_id,
							expected_revision: o.revision,
							choices: c,
							confirmation_id: u.confirmation_id,
							idempotency_key: z()
						});
					},
					children: F("importConfirm")
				}), /* @__PURE__ */ (0, X.jsx)(n, {
					size: "small",
					variant: "secondary",
					disabled: y.busy,
					onClick: () => d(void 0),
					children: F("back")
				})]
			})] })
		] })
	] });
}
function Se({ clients: e }) {
	let [t, r] = (0, Y.useState)(!1), [i, o] = (0, Y.useState)(""), s = e.filter((e) => e.enabled && e.mappings.length), c = s.find((e) => e.id === i) || s[0];
	return /* @__PURE__ */ (0, X.jsxs)("section", {
		className: C,
		children: [/* @__PURE__ */ (0, X.jsx)("div", {
			className: B,
			children: /* @__PURE__ */ (0, X.jsx)(n, {
				variant: "secondary",
				size: "small",
				"aria-expanded": t,
				onClick: () => r(!t),
				children: F(t ? "collapse" : "importExisting")
			})
		}), t && /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsx)("p", {
			className: "text-body-2-regular text-text-secondary wrap-anywhere",
			children: F("importExplain")
		}), c ? /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsx)(a, {
			name: "client",
			value: c.id,
			options: s,
			select: o
		}), /* @__PURE__ */ (0, X.jsx)(xe, { client: c }, [
			c.id,
			c.generation,
			...c.mappings.map((e) => e.id)
		].join(":"))] }) : /* @__PURE__ */ (0, X.jsx)("p", { children: F("noClient") })] })]
	});
}
// src/react/pt/organize/command.tsx
function Ce() {
	let [e, i] = (0, Y.useState)(""), [a, o] = (0, Y.useState)(!1), s = U(), c = W({
		queryKey: ["pt-operation", e],
		enabled: !!e,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: n }) => K(t + "operations/" + O(e), n),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 3e3 : !1
	}), l = c.data, u = l && ![
		"pending",
		"running",
		"unknown"
	].includes(l.state), d = s.busy || a || !!e && !u;
	return (0, Y.useEffect)(() => {
		if (e && u) {
			R();
			for (let e of ["item", ...r]) I.invalidateQueries({ queryKey: [e] });
		}
	}, [e, u]), {
		submit: (e, t) => s.run(async () => {
			if (!d) {
				i("");
				try {
					let n = await J("organization/" + e, {
						...t,
						idempotency_key: z()
					});
					if (!n?.operation_id) throw Error();
					i(n.operation_id);
				} catch (e) {
					throw (!(e instanceof x) || e.status >= 500) && o(!0), e;
				}
			}
		}),
		blocked: d,
		feedback: /* @__PURE__ */ (0, X.jsxs)("div", {
			className: V,
			role: "status",
			children: [
				l && /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [
					/* @__PURE__ */ (0, X.jsxs)("strong", { children: [
						F("planProgress"),
						" · ",
						N(l.state),
						" ",
						l.progress != null && Math.round(l.progress * 100) + "%"
					] }),
					l.reason && /* @__PURE__ */ (0, X.jsx)("span", { children: N(l.reason) }),
					l.results.map((e, t) => /* @__PURE__ */ (0, X.jsxs)("p", { children: [
						e.plan_id,
						" · ",
						N(e.organization_state),
						" ",
						e.reason && N(e.reason)
					] }, t))
				] }),
				/* @__PURE__ */ (0, X.jsx)(p, { error: s.error || c.error }),
				(a || l?.state === "unknown" || c.error) && /* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex min-w-0 flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, X.jsx)("span", { children: F("planUnknown") }), /* @__PURE__ */ (0, X.jsx)(n, {
						size: "small",
						variant: "secondary",
						onClick: () => e ? c.refetch() : R(),
						children: F("reconcile")
					})]
				})
			]
		})
	};
}
// src/react/pt/organize/organization.tsx
function we({ plan: e }) {
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: V,
		children: [
			/* @__PURE__ */ (0, X.jsxs)("strong", { children: [
				N(e.strategy),
				" · ",
				F("spaceRequired"),
				" ",
				A(e.required_bytes)
			] }),
			e.conflicts.length > 0 && /* @__PURE__ */ (0, X.jsxs)("div", {
				role: "alert",
				children: [/* @__PURE__ */ (0, X.jsx)("p", { children: F("planConflict") }), e.conflicts.map((e, t) => /* @__PURE__ */ (0, X.jsxs)("p", { children: [
					N(e.reason),
					" ",
					e.target_rel_path
				] }, t))]
			}),
			e.items.map((e) => /* @__PURE__ */ (0, X.jsxs)("div", { children: [/* @__PURE__ */ (0, X.jsxs)("span", {
				className: P,
				children: [
					N(e.kind),
					" · ",
					A(e.size_bytes),
					" · ",
					N(e.state),
					" ",
					e.reason && N(e.reason)
				]
			}), /* @__PURE__ */ (0, X.jsxs)("p", { children: [
				e.source_rel_path,
				" → ",
				e.target_rel_path
			] })] }, e.target_rel_path + e.file_index))
		]
	});
}
function Te({ task: e, apply: t, previous: r }) {
	let a = U(), [o, s] = (0, Y.useState)(), [c, l] = (0, Y.useState)(!1), u = o?.confirmation_expires_at && Math.min(Date.parse(o.confirmation_expires_at), Date.parse(o.expires_at));
	(0, Y.useEffect)(() => {
		if (!u) return;
		let e = setTimeout(() => l(!0), Math.max(0, u - Date.now()));
		return () => clearTimeout(e);
	}, [u]);
	let d = (e.files || []).filter((e) => e.remote_index != null && !e.is_padding && (e.kind === "video" || e.kind === "subtitle")), [f, m] = (0, Y.useState)(() => r ? d.filter((e) => !r.items.some((t) => t.remote_index === e.remote_index)).map((e) => e.remote_index) : []), h = d.filter((e) => !f.includes(e.remote_index)), g = h.some((e) => e.kind === "video") && !e.files?.some((e) => e.kind === "video" && !h.includes(e));
	return /* @__PURE__ */ (0, X.jsxs)("section", {
		className: C,
		children: [
			/* @__PURE__ */ (0, X.jsxs)("strong", { children: [
				F("sourceFiles"),
				" · ",
				N(e.mapping_mode)
			] }),
			d.map((e) => /* @__PURE__ */ (0, X.jsx)(i, {
				isDisabled: a.busy,
				isSelected: !f.includes(e.remote_index),
				onChange: (t) => {
					s(void 0), m(t ? f.filter((t) => t !== e.remote_index) : [...f, e.remote_index]);
				},
				children: e.source_rel_path
			}, e.remote_index)),
			!g && /* @__PURE__ */ (0, X.jsx)("p", {
				role: "alert",
				children: F("allParts")
			}),
			a.busy && /* @__PURE__ */ (0, X.jsx)("p", {
				role: "status",
				children: F("planPreparing")
			}),
			/* @__PURE__ */ (0, X.jsx)("div", {
				className: B,
				children: /* @__PURE__ */ (0, X.jsx)(n, {
					size: "small",
					variant: "secondary",
					disabled: a.busy || !g,
					onClick: () => a.run(async () => {
						s(void 0);
						let t = await J("organization/preview", {
							task_id: e.id,
							mapping_id: e.mapping_id,
							strategy: e.mapping_mode,
							selected_files: h.map((e) => e.remote_index),
							template_revision: 1
						});
						l(!!t.confirmation_id && !(Math.min(Date.parse(t.confirmation_expires_at || ""), Date.parse(t.expires_at)) > Date.now())), s(t);
					}),
					children: F(r || c ? "retryPlan" : "previewPlan")
				})
			}),
			/* @__PURE__ */ (0, X.jsx)(p, { error: a.error }),
			o && /* @__PURE__ */ (0, X.jsx)(we, { plan: o }),
			o?.confirmation_id && u && !o.conflict_count && !o.conflicts.length && (c ? /* @__PURE__ */ (0, X.jsx)("p", {
				role: "alert",
				children: F("planExpired")
			}) : /* @__PURE__ */ (0, X.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, X.jsx)(n, {
					size: "small",
					disabled: a.busy,
					onClick: () => {
						Date.now() >= u ? l(!0) : (s(void 0), t(o));
					},
					children: F("applyPlan")
				}), /* @__PURE__ */ (0, X.jsxs)("span", {
					className: "text-body-2-regular text-text-secondary wrap-anywhere",
					children: [
						F("validUntil"),
						" ",
						E(o.confirmation_expires_at)
					]
				})]
			}))
		]
	});
}
function Z(e) {
	return e.ownership !== "adopted_observe" && !e.stale && e.download_state === "completed" && e.asset_ids.length && e.mapping_id && ["hardlink", "copy"].includes(e.mapping_mode || "");
}
function Ee({ plan: e, revert: t }) {
	let [r, i] = (0, Y.useState)(!1);
	return r ? /* @__PURE__ */ (0, X.jsxs)("section", {
		className: C,
		children: [
			/* @__PURE__ */ (0, X.jsx)("p", { children: F("revertHelp") }),
			e.items.map((e) => /* @__PURE__ */ (0, X.jsxs)("p", { children: [
				F(e.created_here ? "removeDerived" : "keepDerived"),
				" · ",
				e.target_rel_path
			] }, e.target_rel_path + e.file_index)),
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: B,
				children: [/* @__PURE__ */ (0, X.jsx)(n, {
					size: "small",
					variant: "danger",
					onClick: () => {
						i(!1), t(e);
					},
					children: F("confirmRevert")
				}), /* @__PURE__ */ (0, X.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: () => i(!1),
					children: F("back")
				})]
			})
		]
	}) : /* @__PURE__ */ (0, X.jsx)("div", {
		className: B,
		children: /* @__PURE__ */ (0, X.jsx)(n, {
			size: "small",
			variant: "secondary",
			onClick: () => i(!0),
			children: F(e.revert_phase === "cleanup" ? "resumeRevert" : "revert")
		})
	});
}
function De({ id: e, writable: t, apply: n, revert: r }) {
	let i = G("organization/plans/" + O(e), 1e4), a = i.data, o = t && a && !a.revert_phase && [
		"failed",
		"conflict",
		"planned"
	].includes(a.organization_state), s = G(o ? "tasks/" + O(a.client_task_id) : "", 1e4), c = s.data;
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: V,
		children: [
			/* @__PURE__ */ (0, X.jsx)(p, { error: i.error || s.error }),
			a && /* @__PURE__ */ (0, X.jsx)(we, { plan: a }),
			t && a && !i.error && (a.revertible || a.revert_phase === "cleanup") && /* @__PURE__ */ (0, X.jsx)(Ee, {
				plan: a,
				revert: r
			}, a.revision),
			o && c && !s.error && !i.error && (Z(c) && c.mapping_id === a.mapping_id && c.mapping_mode === a.strategy ? /* @__PURE__ */ (0, X.jsx)(Te, {
				task: c,
				previous: a,
				apply: n
			}, e + ":" + a.revision) : /* @__PURE__ */ (0, X.jsx)("span", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: F("planChanged")
			}))
		]
	});
}
function Oe({ writable: e, apply: r, revert: i }) {
	let [a, o] = (0, Y.useState)(""), s = de({
		queryKey: ["pt", "organization/plans"],
		initialPageParam: "",
		gcTime: 0,
		retry: !1,
		refetchInterval: 15e3,
		queryFn: ({ pageParam: e, signal: n }) => K(t + "organization/plans" + (e ? "?cursor=" + O(e) : ""), n),
		getNextPageParam: (e) => e.next_cursor || void 0
	}), c = s.data?.pages.flatMap((e) => e.items);
	return /* @__PURE__ */ (0, X.jsxs)("div", {
		className: C,
		children: [
			/* @__PURE__ */ (0, X.jsx)("h4", {
				className: M,
				children: F("plans")
			}),
			/* @__PURE__ */ (0, X.jsx)(p, {
				error: s.error,
				retry: s.refetch
			}),
			c?.length === 0 && /* @__PURE__ */ (0, X.jsx)("span", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: F("planEmpty")
			}),
			c?.map((t) => /* @__PURE__ */ (0, X.jsxs)("article", {
				className: k,
				children: [/* @__PURE__ */ (0, X.jsxs)("div", {
					className: B,
					children: [
						/* @__PURE__ */ (0, X.jsxs)("strong", { children: [
							F("task"),
							" ",
							t.client_task_id,
							" · ",
							N(t.strategy),
							" · ",
							N(t.organization_state)
						] }),
						t.conflict_count > 0 && /* @__PURE__ */ (0, X.jsx)("span", { children: F("planCount", { total: t.conflict_count }) }),
						/* @__PURE__ */ (0, X.jsx)("span", {
							className: P,
							children: E(t.updated_at)
						}),
						/* @__PURE__ */ (0, X.jsx)(n, {
							size: "small",
							variant: "secondary",
							"aria-expanded": t.plan_id === a,
							onClick: () => o(t.plan_id === a ? "" : t.plan_id),
							children: F(t.plan_id === a ? "collapse" : "viewPlan")
						})
					]
				}), t.plan_id === a && /* @__PURE__ */ (0, X.jsx)(De, {
					id: a,
					writable: e && !s.error,
					apply: r,
					revert: i
				})]
			}, t.plan_id)),
			s.hasNextPage && /* @__PURE__ */ (0, X.jsx)(n, {
				size: "small",
				variant: "secondary",
				disabled: s.isFetching,
				onClick: () => s.fetchNextPage(),
				children: F("more")
			})
		]
	});
}
function ke({ tasks: e, writable: t }) {
	let r = Ce(), [i, o] = (0, Y.useState)(!1), [s, l] = (0, Y.useState)(""), u = (e) => {
		o(!1), r.submit("apply", {
			plan_id: e.plan_id,
			confirmation_id: e.confirmation_id,
			expected_revision: e.revision
		});
	}, d = e.filter(Z).map((e) => ({
		id: e.id,
		label: e.title + " · " + e.downloader_label
	})), f = s || (d.length === 1 ? d[0].id : ""), m = G(t && i && f ? "tasks/" + O(f) : "", 1e4), h = m.data;
	return /* @__PURE__ */ (0, X.jsxs)("aside", {
		className: w,
		children: [
			/* @__PURE__ */ (0, X.jsx)(c, { children: F("organization") }),
			/* @__PURE__ */ (0, X.jsx)("p", {
				className: P,
				children: F("organizationHelp")
			}),
			r.feedback,
			!t && /* @__PURE__ */ (0, X.jsx)("span", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: F("planSetup")
			}),
			t && !r.blocked && (d.length ? /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [/* @__PURE__ */ (0, X.jsx)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: /* @__PURE__ */ (0, X.jsx)(n, {
					size: "small",
					variant: "secondary",
					"aria-expanded": i,
					onClick: () => o(!i),
					children: F(i ? "collapse" : "newPlan")
				})
			}), i && /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [
				/* @__PURE__ */ (0, X.jsx)(a, {
					name: "task",
					options: d,
					value: f,
					select: l
				}),
				/* @__PURE__ */ (0, X.jsx)(p, {
					error: m.error,
					retry: m.refetch
				}),
				h && !m.error && Z(h) && /* @__PURE__ */ (0, X.jsx)(Te, {
					task: h,
					apply: u
				}, h.id + ":" + h.mapping_id)
			] })] }) : /* @__PURE__ */ (0, X.jsx)("p", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: F("planSetup")
			})),
			/* @__PURE__ */ (0, X.jsx)(Oe, {
				writable: t && !r.blocked,
				apply: u,
				revert: (e) => {
					o(!1), r.submit("plans/" + O(e.plan_id) + "/revert", { expected_revision: e.revision });
				}
			})
		]
	});
}
// src/react/pt/tasks.tsx
var Ae = ["remove_keep_files", "release_control"], je = [
	"start",
	"stop",
	"verify",
	...Ae
];
function Me(e, r) {
	let [i, a] = (0, Y.useState)(), [o, s] = (0, Y.useState)(), c = U(), l = "tasks/" + O(e.id), u = W({
		queryKey: [
			"pt-receipt",
			e.id,
			o?.key
		],
		enabled: !!o && !o.operation,
		gcTime: 0,
		retry: !1,
		queryFn: () => q(t + l + "/actions/lookup", { idempotency_key: o.key }),
		refetchInterval: (e) => e.state.data || e.state.errorUpdateCount >= 5 ? !1 : 3e3
	}), d = o?.operation || u.data?.operation_id, f = W({
		queryKey: ["pt-operation", d],
		enabled: !!d,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: e }) => K(t + "operations/" + O(d), e),
		refetchInterval: (e) => {
			let t = e.state.data;
			return !t || t.next_action === "poll" || [
				"pending",
				"running",
				"unknown"
			].includes(t.state) ? 3e3 : !1;
		}
	}), m = f.data?.state, h = !!o && (!m || f.data?.next_action === "poll" || [
		"pending",
		"running",
		"unknown"
	].includes(m));
	(0, Y.useEffect)(() => {
		m && !h && R();
	}, [m, h]), (0, Y.useEffect)(() => {
		if (!i) return;
		if (e.stale || i.revision !== e.revision || !e.allowed_actions.includes(i.action)) {
			a(void 0);
			return;
		}
		let t = setTimeout(() => a(void 0), Math.max(0, Date.parse(i.expires_at) - Date.now()));
		return () => clearTimeout(t);
	}, [i, e]);
	let g = c.busy || e.stale || !!e.pending_action || h || !r, _ = (n, r) => c.run(async () => {
		let i = {
			action: n,
			expected_revision: e.revision
		};
		if (!r && Ae.includes(n)) {
			let r = await q(t + l + "/preview", i);
			if (n === "release_control" && r.impact.remote_change) return;
			a({
				...r,
				action: n,
				revision: e.revision
			});
			return;
		}
		if (a(void 0), r && (!r.impact.keep_files || r.revision !== e.revision || !(Date.parse(r.expires_at) > Date.now()))) return;
		s(void 0);
		let o = z();
		try {
			let e = await J(l + "/actions", {
				...i,
				idempotency_key: o,
				confirmation_id: r?.confirmation_id
			});
			s({
				key: o,
				name: n,
				operation: e.operation_id
			});
		} catch (e) {
			if (e instanceof x && e.status < 500) throw e;
			s({
				key: o,
				name: n
			});
		}
	}), v = e.download_state !== "completed", y = r && !e.removed && e.ownership !== "adopted_observe" ? je.filter((t) => e.allowed_actions.includes(t) && (e.ownership !== "adopted_index" || t === "release_control")) : [], b = (e) => y.filter((t) => (v && ["stop", "start"].includes(t)) === e).map((e) => /* @__PURE__ */ (0, X.jsx)(n, {
		size: "small",
		variant: "secondary",
		disabled: g || !!i,
		onClick: () => _(e),
		children: F(e === "start" && v ? "resumeDownload" : e)
	}, e)), S = /* @__PURE__ */ (0, X.jsx)(X.Fragment, { children: i ? /* @__PURE__ */ (0, X.jsxs)("div", {
		className: C,
		children: [
			/* @__PURE__ */ (0, X.jsxs)("strong", { children: [
				F(i.action),
				" · ",
				i.impact.downloader_label
			] }),
			/* @__PURE__ */ (0, X.jsx)("span", { children: F(i.impact.remote_change ? "remoteImpact" : "localImpact", {
				files: i.impact.file_count,
				assets: i.impact.asset_ids.length
			}) }),
			/* @__PURE__ */ (0, X.jsxs)("span", {
				className: P,
				children: [
					F("validUntil"),
					" ",
					E(i.expires_at)
				]
			}),
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: B,
				children: [/* @__PURE__ */ (0, X.jsx)(n, {
					size: "small",
					variant: "danger",
					disabled: g || !i.impact.keep_files,
					onClick: () => _(i.action, i),
					children: F("confirmAction")
				}), /* @__PURE__ */ (0, X.jsx)(n, {
					size: "small",
					variant: "secondary",
					disabled: c.busy,
					onClick: () => a(void 0),
					children: F("back")
				})]
			})
		]
	}) : /* @__PURE__ */ (0, X.jsx)("div", {
		className: B,
		children: b(!1)
	}) }), w = e.pending_action || (h && d ? o?.name : void 0), T = f.data?.reason, D = /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [
		h && !d && /* @__PURE__ */ (0, X.jsx)("div", {
			role: "status",
			className: "flex min-w-0 flex-wrap items-center gap-2",
			children: u.errorUpdateCount >= 5 ? /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [F("receiptMissing"), /* @__PURE__ */ (0, X.jsx)(n, {
				size: "small",
				variant: "secondary",
				onClick: () => u.refetch(),
				children: F("checkReceipt")
			})] }) : F("checkingReceipt")
		}),
		w && /* @__PURE__ */ (0, X.jsxs)("div", {
			role: "status",
			className: "mt-1 text-body-2-regular text-text-secondary",
			children: [F("progress_" + w), f.error ? " · " + F("pollInterrupted") : h && T && T !== "CLIENT_STATE_PENDING" && " · " + F([
				"CLIENT_TASK_CHANGED",
				"CLIENT_TASK_MISSING",
				"CLIENT_READ_FAILED"
			].includes(T) ? T : "pollingClient")]
		}),
		m === "failed" && /* @__PURE__ */ (0, X.jsx)("div", {
			role: "alert",
			children: T === "ACTION_DENIED" ? F("controlDenied") : N(T || "failed")
		}),
		/* @__PURE__ */ (0, X.jsx)(p, { error: c.error })
	] });
	return {
		primary: b(!0),
		secondary: S,
		feedback: D,
		blocked: g || !!i
	};
}
function Ne(e) {
	return !e.removed && !e.stale && !e.pending_action && !e.switch_state && (e.rotation?.streak ?? 0) >= 3 && ["downloading", "pending"].includes(e.download_state) && !e.download_bps;
}
function Q(e, t) {
	if (t === "queueAll") return !0;
	if (e.intent) return [
		"queued",
		"rechecking",
		"acquiring",
		"submitting",
		"submit_unknown"
	].includes(e.intent.submission_state) ? t === "queueWaiting" : t === "queueIssues";
	let n = e.task;
	if (n.removed) return !1;
	switch (t) {
		case "queueActive": return ["downloading", "checking"].includes(n.download_state);
		case "queueWaiting": return n.download_state === "pending";
		case "queuePaused": return n.download_state === "paused";
		case "queueDone": return n.download_state === "completed";
		case "queueIssues": return n.switch_state === "submitted" && !n.pending_action || Ne(n) || n.stale && !n.syncing || ["error", "unknown"].includes(n.download_state) || ["conflict", "failed"].includes(n.organization_state) || n.seeding_state === "tracker_error" || n.metadata_state === "failed";
	}
}
function Pe(e) {
	if (e.task?.removed) return L.length;
	let t = [
		"queueActive",
		"queueIssues",
		"queueWaiting",
		"queuePaused",
		"queueDone"
	].findIndex((t) => Q(e, t));
	return t < 0 ? L.length - 1 : t;
}
function Fe(e) {
	let t = [
		"B",
		"KiB",
		"MiB",
		"GiB",
		"TiB"
	], n = 0;
	for (; e >= 1024 && n < t.length - 1;) e /= 1024, n++;
	return Number(e.toFixed(e < 10 ? 2 : 1)) + " " + t[n];
}
function Ie(e) {
	return e < 60 ? F("etaSeconds", { value: e }) : e < 3600 ? F("etaMinutes", { value: Math.floor(e / 60) }) : e < 86400 ? F("etaHours", {
		value: Math.floor(e / 3600),
		minutes: Math.floor(e / 60) % 60
	}) : F("etaDays", {
		value: Math.floor(e / 86400),
		hours: Math.floor(e / 3600) % 24
	});
}
function Le({ task: e }) {
	let t = !e.stale && e.download_state === "downloading" ? e.download_bps : null;
	return !e.size_bytes && t == null ? null : /* @__PURE__ */ (0, X.jsxs)("div", {
		className: "flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-1-regular tabular-nums text-text-secondary",
		children: [
			t != null && /* @__PURE__ */ (0, X.jsxs)("span", {
				className: "font-medium text-text-primary",
				children: [Fe(t), "/s"]
			}),
			!!e.size_bytes && /* @__PURE__ */ (0, X.jsx)("span", { children: Fe(e.size_bytes) }),
			t != null && t > 0 && e.eta_seconds != null && e.eta_seconds > 0 && /* @__PURE__ */ (0, X.jsx)("span", { children: Ie(e.eta_seconds) })
		]
	});
}
function Re({ task: e, writable: t }) {
	let [r, i] = (0, Y.useState)(!1), a = Me(e, t), o = !!(!a.blocked && t && e.replacement && !e.stale && !e.removed && e.library_id && e.mapping_id && e.downloader_id && e.ownership === "peach_managed" && !e.asset_ids.length && e.allowed_actions.includes("remove_keep_files") && [
		"pending",
		"downloading",
		"paused",
		"error"
	].includes(e.download_state)), s = fe(e, o), c = G(r ? "tasks/" + O(e.id) : "", 1e4), l = e.download_state === "completed", u = Q({ task: e }, "queueActive"), d = Q({ task: e }, "queueIssues"), g = e.progress == null ? null : Math.min(l ? 100 : 99.9, Math.max(0, Math.round(e.progress * 1e3) / 10)), v = d ? _ : l ? le : u ? H : e.download_state === "paused" ? f : j, x = d ? "error" : l ? "success" : u ? "progress" : "neutral", S = e.title || e.id, C = e.playable && !e.hidden && e.asset_ids.length === 1 ? "/assets/" + e.asset_ids[0] : void 0;
	return /* @__PURE__ */ (0, X.jsxs)("article", {
		className: te,
		"aria-label": S,
		children: [
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: ae,
				children: [
					/* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex min-w-0 flex-col gap-1.5",
						children: [/* @__PURE__ */ (0, X.jsxs)("div", {
							className: "flex min-w-0 items-center gap-2",
							children: [
								/* @__PURE__ */ (0, X.jsx)(v, {
									className: "size-5 shrink-0 text-text-secondary",
									"aria-hidden": !0
								}),
								/* @__PURE__ */ (0, X.jsx)("strong", {
									className: "min-w-0 truncate text-title-3-medium text-text-primary",
									title: S,
									children: C ? /* @__PURE__ */ (0, X.jsx)("a", {
										href: C,
										className: "hover:underline",
										children: S
									}) : S
								}),
								/* @__PURE__ */ (0, X.jsx)(b, {
									tone: x,
									className: "shrink-0",
									children: e.removed ? F("taskRemoved") : e.download_state === "pending" ? F("queueWaiting") : N(e.download_state)
								})
							]
						}), !e.removed && /* @__PURE__ */ (0, X.jsx)(Le, { task: e })]
					}),
					/* @__PURE__ */ (0, X.jsx)("div", {
						className: "flex min-w-0 items-center gap-2",
						children: e.removed ? null : l ? /* @__PURE__ */ (0, X.jsxs)("span", {
							className: "text-caption-1-regular text-text-secondary",
							children: [
								N(e.seeding_state),
								" · ",
								N(e.organization_state)
							]
						}) : /* @__PURE__ */ (0, X.jsxs)(X.Fragment, { children: [g == null ? /* @__PURE__ */ (0, X.jsx)("div", {
							role: "progressbar",
							"aria-label": S,
							className: "h-1.5 flex-1 rounded-full bg-background-tertiary-default"
						}) : /* @__PURE__ */ (0, X.jsx)("div", {
							className: "min-w-0 flex-1",
							children: /* @__PURE__ */ (0, X.jsx)(m, {
								label: S,
								value: g,
								tinted: !0
							})
						}), /* @__PURE__ */ (0, X.jsx)("span", {
							className: "min-w-12 text-right text-caption-1-semibold tabular-nums",
							children: g == null ? "—" : g + "%"
						})] })
					}),
					/* @__PURE__ */ (0, X.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-center justify-end gap-2",
						children: [
							a.primary,
							s.button,
							/* @__PURE__ */ (0, X.jsx)(n, {
								size: "small",
								variant: "ghost",
								className: "bg-transparent text-text-secondary",
								"aria-expanded": !!r,
								onClick: () => i(!r),
								children: F(r ? "collapse" : "queueDetails")
							})
						]
					})
				]
			}),
			e.hidden && /* @__PURE__ */ (0, X.jsx)("span", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: F("hidden")
			}),
			!e.removed && e.stale && /* @__PURE__ */ (0, X.jsx)("span", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: F(e.syncing ? "syncing" : "stale")
			}),
			a.feedback,
			!e.removed && e.rotation && (e.rotation.count > 0 || (e.rotation.idle_minutes ?? 0) > 0) && /* @__PURE__ */ (0, X.jsxs)("div", {
				className: "mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-1-regular text-text-secondary",
				children: [
					!!e.rotation.count && /* @__PURE__ */ (0, X.jsx)("span", { children: F("rotationCount", { count: e.rotation.count }) }),
					!!e.rotation.idle_minutes && /* @__PURE__ */ (0, X.jsx)("span", { children: F("rotationIdle", { minutes: e.rotation.idle_minutes }) }),
					Ne(e) && /* @__PURE__ */ (0, X.jsx)("span", {
						className: "text-status-rose-text",
						children: F("rotationReview", { times: e.rotation.streak })
					})
				]
			}),
			!e.removed && e.switch_state && !e.pending_action && /* @__PURE__ */ (0, X.jsx)("p", {
				role: "status",
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: e.switch_state === "submitted" ? F("switchReview") : F("switchPending", { state: N(e.switch_state) })
			}),
			s.panel,
			r && /* @__PURE__ */ (0, X.jsx)("div", { children: /* @__PURE__ */ (0, X.jsxs)("div", {
				className: "mt-1 flex min-w-0 flex-col gap-3 border-t border-separator-border pt-3",
				children: [
					/* @__PURE__ */ (0, X.jsx)("span", {
						className: "text-body-2-regular text-text-secondary wrap-anywhere",
						children: [
							S,
							e.downloader_label,
							N(e.ownership)
						].filter(Boolean).join(" · ")
					}),
					e.rotation?.last_at && /* @__PURE__ */ (0, X.jsx)("span", {
						className: "text-body-2-regular text-text-secondary wrap-anywhere",
						children: F("rotationLast", { time: E(e.rotation.last_at) })
					}),
					!e.removed && /* @__PURE__ */ (0, X.jsx)(y, {
						data: {
							...e,
							trackers: c.data?.trackers ?? e.trackers ?? []
						},
						compact: !0
					}),
					a.secondary,
					/* @__PURE__ */ (0, X.jsx)(p, {
						error: c.error,
						retry: c.refetch
					}),
					!!c.data?.files?.length && /* @__PURE__ */ (0, X.jsx)("strong", { children: F("files") }),
					c.data?.files?.map((e) => /* @__PURE__ */ (0, X.jsx)("span", {
						className: "text-body-2-regular text-text-secondary wrap-anywhere",
						children: e.source_rel_path
					}, e.file_index)),
					(c.data?.asset_ids || e.asset_ids).map((e) => /* @__PURE__ */ (0, X.jsx)(h, { id: e }, e))
				]
			}) })
		]
	});
}
var $ = 30;
function ze() {
	let [e, t] = (0, Y.useState)("queueAll"), [r, i] = (0, Y.useState)(""), [a, o] = (0, Y.useState)(""), c = G("status", 15e3), [f, m] = (0, Y.useState)($), h = G("activity-downloads?view=queue", 5e3), _ = h.data, y = !(!c.data?.writable || c.error || h.error), b = _?.client_tasks?.items || [], x = h.error ? b.map((e) => ({
		...e,
		stale: !0,
		download_bps: null,
		eta_seconds: null,
		rotation: e.rotation && {
			...e.rotation,
			idle_minutes: null
		}
	})) : b, S = [...(_?.pending_intents ?? []).map((e) => ({ intent: e })), ...x.map((e) => ({ task: e }))], C = r.trim().toLowerCase(), O = S.filter(({ task: e, intent: t }) => !C || (e ? [
		e.title,
		e.id,
		e.downloader_label
	] : [
		t.code_key,
		t.target_id,
		c.data?.downloaders.find((e) => e.id === t.downloader_id)?.label
	]).some((e) => e?.toLowerCase().includes(C))).filter((t) => Q(t, e)).sort((e, t) => Pe(e) - Pe(t) || (e.task && t.task ? Number(e.task.id) - Number(t.task.id) : 0)), k = O.slice(0, f), A = x.filter((e) => !e.removed && !e.stale && e.download_state === "downloading" && e.download_bps != null), j = A.reduce((e, t) => e + (t.download_bps ?? 0), 0), [M, P] = (0, Y.useState)([]), I = (e) => {
		P((t) => t.includes(e) ? t : [...t, e]), o(a === e ? "" : e);
	};
	return h.isPending || c.isPending && !h.error ? /* @__PURE__ */ (0, X.jsx)("div", {
		role: "status",
		"aria-label": F("queueLoading"),
		dangerouslySetInnerHTML: { __html: D() }
	}) : /* @__PURE__ */ (0, X.jsxs)("div", {
		className: re,
		children: [
			/* @__PURE__ */ (0, X.jsxs)("div", {
				className: ne,
				children: [/* @__PURE__ */ (0, X.jsxs)("div", {
					className: "flex flex-wrap items-center gap-x-3 gap-y-1",
					children: [/* @__PURE__ */ (0, X.jsx)("h1", {
						className: oe,
						children: F("queueTitle")
					}), !h.error && A.length > 0 && /* @__PURE__ */ (0, X.jsxs)("span", {
						className: "inline-flex items-center gap-1 text-body-2-medium tabular-nums text-status-blue-text",
						children: [
							/* @__PURE__ */ (0, X.jsx)(H, {
								size: 16,
								"aria-hidden": !0
							}),
							Fe(j),
							"/s"
						]
					})]
				}), /* @__PURE__ */ (0, X.jsxs)("div", {
					className: B,
					children: [
						/* @__PURE__ */ (0, X.jsx)(n, {
							size: "small",
							variant: "secondary",
							iconOnly: !0,
							"aria-label": F("queueRefresh"),
							leadingIcon: T,
							disabled: h.isFetching,
							onClick: R
						}),
						c.data?.organizable !== void 0 && /* @__PURE__ */ (0, X.jsx)(n, {
							size: "small",
							variant: "secondary",
							leadingIcon: pe,
							"aria-expanded": a === "organize",
							onClick: () => I("organize"),
							children: F("queueOrganize")
						}),
						y && /* @__PURE__ */ (0, X.jsx)(n, {
							size: "small",
							leadingIcon: ee,
							"aria-expanded": a === "search",
							onClick: () => I("search"),
							children: F("queueSearch")
						})
					]
				})]
			}),
			x.some((e) => e.rotation?.enabled && !e.removed && ["downloading", "pending"].includes(e.download_state)) && /* @__PURE__ */ (0, X.jsxs)("details", {
				className: "text-body-2-regular text-text-secondary wrap-anywhere",
				children: [/* @__PURE__ */ (0, X.jsx)("summary", {
					className: "cursor-pointer text-text-secondary",
					children: F("rotationTitle")
				}), /* @__PURE__ */ (0, X.jsx)("p", {
					className: "mt-1",
					children: F("rotationPolicy")
				})]
			}),
			/* @__PURE__ */ (0, X.jsx)(p, {
				error: h.error || c.error,
				retry: R
			}),
			c.data?.mounts?.filter((e) => e.state !== "online").map((e) => /* @__PURE__ */ (0, X.jsxs)("p", {
				role: "status",
				children: [
					F("mount"),
					" · ",
					e.id,
					" · ",
					N(e.state)
				]
			}, e.id)),
			M.includes("search") && y && /* @__PURE__ */ (0, X.jsx)("div", {
				hidden: a !== "search",
				children: /* @__PURE__ */ (0, X.jsx)("div", {
					className: w,
					children: /* @__PURE__ */ (0, X.jsx)(g, {})
				})
			}),
			M.includes("organize") && c.data?.organizable !== void 0 && /* @__PURE__ */ (0, X.jsx)("div", {
				hidden: a !== "organize",
				children: /* @__PURE__ */ (0, X.jsx)(ke, {
					tasks: x,
					writable: y && c.data.organizable
				})
			}),
			/* @__PURE__ */ (0, X.jsxs)("section", {
				"aria-label": F("queueTitle"),
				className: ie,
				children: [
					/* @__PURE__ */ (0, X.jsxs)("div", {
						className: ne,
						children: [/* @__PURE__ */ (0, X.jsx)(u, {
							label: F("queueStatus"),
							counts: !0,
							children: L.map((n) => /* @__PURE__ */ (0, X.jsx)(l, {
								name: F(n),
								active: e === n,
								count: _ ? S.filter((e) => Q(e, n)).length : "—",
								change: () => {
									t(n), m($);
								}
							}, n))
						}), /* @__PURE__ */ (0, X.jsx)("div", {
							className: "w-full min-w-0 sm:w-64",
							children: /* @__PURE__ */ (0, X.jsx)(v, {
								"aria-label": F("queueFilter"),
								placeholder: F("queueFilter"),
								value: r,
								clearLabel: ue("catalog:shared.clearSearch"),
								onChange: (e) => {
									i(e), m($);
								}
							})
						})]
					}),
					_ && (C || O.length > $) && /* @__PURE__ */ (0, X.jsx)("span", {
						className: "text-body-2-regular text-text-secondary wrap-anywhere",
						children: F("queueShown", {
							shown: k.length,
							total: O.length
						})
					}),
					/* @__PURE__ */ (0, X.jsxs)("div", {
						className: ie,
						children: [k.map((e) => e.task ? /* @__PURE__ */ (0, X.jsx)(Re, {
							task: e.task,
							writable: y
						}, "task-" + e.task.id) : /* @__PURE__ */ (0, X.jsx)(d, {
							value: e.intent,
							writable: y,
							destination: c.data?.downloaders.find((t) => t.id === e.intent.downloader_id)?.label
						}, "intent-" + e.intent.intent_id)), _ && !k.length && !h.error && /* @__PURE__ */ (0, X.jsx)("div", {
							role: "status",
							children: /* @__PURE__ */ (0, X.jsx)(s, {
								icon: H,
								size: "compact",
								title: F(S.length ? "queueEmpty" : "noTasks"),
								actions: (r || e !== "queueAll") && /* @__PURE__ */ (0, X.jsx)(n, {
									size: "small",
									variant: "secondary",
									onClick: () => {
										i(""), t("queueAll"), m($);
									},
									children: F("queueClear")
								})
							})
						})]
					}),
					k.length < O.length && /* @__PURE__ */ (0, X.jsx)(n, {
						size: "small",
						variant: "secondary",
						onClick: () => m((e) => e + $),
						children: F("more")
					}),
					_?.as_of && /* @__PURE__ */ (0, X.jsxs)("span", {
						className: "text-body-2-regular text-text-secondary wrap-anywhere",
						children: [
							F("observed"),
							" ",
							E(_.as_of)
						]
					})
				]
			}),
			y && c.data?.configurable && /* @__PURE__ */ (0, X.jsx)(Se, { clients: c.data.downloaders })
		]
	});
}
// src/react/activity/downloads-page.tsx
function Be() {
	return /* @__PURE__ */ (0, X.jsxs)(e, { children: [/* @__PURE__ */ (0, X.jsx)(ze, {}), /* @__PURE__ */ (0, X.jsx)(o, {})] });
}
export { Be as DownloadsPage };

//# debugId=3a75918c-aebe-46a7-9ee3-c3382f73831f