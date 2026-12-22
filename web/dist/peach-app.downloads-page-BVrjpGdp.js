(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "75aed2c3-a142-48a8-8f18-0ec1d9c881db", e._sentryDebugIdIdentifier = "sentry-dbid-75aed2c3-a142-48a8-8f18-0ec1d9c881db");
	} catch {}
})();
import { Page as e } from "./peach-app.page-QAncjzM1.js";
import { API as t, Button as n, CATALOG_VISIBILITY_QUERIES as r, Checkbox as i, Chip as a, Choice as o, DownloadsPanel as s, IntentRow as c, OV as l, Problem as u, PtLineage as d, PtSearch as f, Rt as p, States as m, V1ApiError as h, __toESM as g, block as _, card as v, dZ as y, date as b, downloadsSkeleton as x, enc as S, fmtSize as C, gB as w, label as T, note as E, pt as D, pv as O, queryClient as k, queueFilters as A, queueRow as j, refreshPt as M, requestKey as N, require_jsx_runtime as P, require_react as F, row as I, s7 as ee, stack as L, u1 as R, useAction$1 as z, useInfiniteQuery as te, useQuery as B, useRead as V, useReplacement as ne, v1Get as H, v1Send as U, write as W, xs as re } from "./peach-app.js";
// src/react/pt/imports/confirmation.tsx
var G = /* @__PURE__ */ g(F(), 1), K = P(), ie = {
	adopted_observe: "importObserve",
	adopted_index: "importIndex",
	adopted_manage: "importManage"
}, ae = [
	"start",
	"stop",
	"verify",
	"remove_keep_files"
];
function q(e) {
	let [, t] = (0, G.useState)(0), n = e ? Date.parse(e) : 1e400;
	return (0, G.useEffect)(() => {
		if (!Number.isFinite(n)) return;
		let e = setTimeout(() => t((e) => e + 1), Math.max(0, n - Date.now()));
		return () => clearTimeout(e);
	}, [n]), !(n > Date.now());
}
function oe(e, { impact: t }) {
	let n = (t) => e.filter((e) => e.ownership === t).length, r = new Set(e.flatMap((e) => e.actions || []));
	return e.length === t.total && n("adopted_observe") === t.observe && n("adopted_index") === t.index && n("adopted_manage") === t.manage && t.actions.every((e) => r.has(e)) && [...r].every((e) => t.actions.includes(e));
}
function se({ ticket: e, choices: t, title: n, client: r }) {
	let { impact: i } = e;
	return /* @__PURE__ */ (0, K.jsxs)("section", {
		role: "alert",
		className: _,
		children: [
			/* @__PURE__ */ (0, K.jsxs)("strong", { children: [
				r,
				" · ",
				D("importReview")
			] }),
			/* @__PURE__ */ (0, K.jsx)("p", { children: D("importScopeCount", {
				observe: i.observe,
				index: i.index,
				manage: i.manage
			}) }),
			t.map((e) => /* @__PURE__ */ (0, K.jsxs)("p", { children: [
				n(e.candidate_id),
				" · ",
				T(e.ownership),
				e.actions?.map((e) => " · " + T(e))
			] }, e.candidate_id)),
			!!i.shared_files.length && /* @__PURE__ */ (0, K.jsxs)("p", { children: [
				D("importShared"),
				" · ",
				i.shared_files.join(" · ")
			] }),
			!!i.affected_tasks.length && /* @__PURE__ */ (0, K.jsxs)("p", { children: [
				D("importAffected"),
				" · ",
				i.affected_tasks.join(" · ")
			] }),
			/* @__PURE__ */ (0, K.jsxs)("span", {
				className: E,
				children: [
					D("validUntil"),
					" ",
					b(e.expires_at)
				]
			})
		]
	});
}
function ce({ operation: e, title: r, reset: i }) {
	let a = B({
		queryKey: ["pt-operation", e],
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: n }) => H(t + "operations/" + S(e), n),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 2e3 : !1
	}), o = a.data, s = !!o && [
		"succeeded",
		"failed",
		"partial",
		"cancelled"
	].includes(o.state);
	return (0, G.useEffect)(() => {
		s && M();
	}, [s]), /* @__PURE__ */ (0, K.jsxs)("section", {
		className: _,
		role: "status",
		children: [
			/* @__PURE__ */ (0, K.jsxs)("strong", { children: [
				D("importReceipt"),
				" · ",
				T(o?.state || "pending")
			] }),
			/* @__PURE__ */ (0, K.jsx)(u, {
				error: a.error,
				retry: a.refetch
			}),
			o?.reason && /* @__PURE__ */ (0, K.jsx)("p", { children: T(o.reason) }),
			o?.results.map((e) => /* @__PURE__ */ (0, K.jsxs)("p", { children: [
				r(e.candidate_id),
				" · ",
				T(e.state),
				" · ",
				T(e.ownership),
				e.task_id && " · " + D("task") + " #" + e.task_id,
				e.reason && " · " + T(e.reason)
			] }, e.candidate_id)),
			o?.results.some((e) => e.ownership === "adopted_index" && e.state === "succeeded") && /* @__PURE__ */ (0, K.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: D("importStabilizing")
			}),
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: I,
				children: [s && /* @__PURE__ */ (0, K.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: i,
					children: D("importAgain")
				}), o?.state === "unknown" && /* @__PURE__ */ (0, K.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: () => a.refetch(),
					children: D("reconcile")
				})]
			})
		]
	});
}
// src/react/pt/imports/imports.tsx
function le({ data: e, client: t, value: n, change: r, disabled: a }) {
	let s = e.candidate_id, c = Object.entries(ie).filter(([t]) => e.allowed_ownership.includes(t)).map(([e, t]) => ({
		id: e,
		label: D(t)
	})), l = n?.actions || [];
	return /* @__PURE__ */ (0, K.jsxs)("article", {
		className: _,
		children: [
			/* @__PURE__ */ (0, K.jsx)(i, {
				isSelected: !!n,
				isDisabled: a || !e.allowed_ownership.includes("adopted_observe"),
				onChange: (e) => r(e ? {
					candidate_id: s,
					ownership: "adopted_observe"
				} : void 0),
				children: e.title || s
			}),
			/* @__PURE__ */ (0, K.jsxs)("p", {
				className: E,
				children: [
					t.mappings.find((t) => t.id === e.mapping_id)?.label || D("NO_MAPPING"),
					" · ",
					T(e.ownership),
					" · ",
					e.hash_version === 3 ? D("importHybrid") : e.hash_version === 2 ? D("pure_v2") : "v1",
					" · ",
					T(e.download_state),
					" · ",
					T(e.seeding_state),
					e.existing_task_id && " · " + D("importExistingId") + " #" + e.existing_task_id
				]
			}),
			!!e.conflicts.length && /* @__PURE__ */ (0, K.jsx)("strong", { children: e.conflicts.map((e) => T(e)).join(" · ") }),
			!!e.shared_files.length && /* @__PURE__ */ (0, K.jsxs)("p", { children: [
				D("importShared"),
				" · ",
				e.shared_files.join(" · ")
			] }),
			!!e.affected_tasks.length && /* @__PURE__ */ (0, K.jsxs)("p", { children: [
				D("importAffected"),
				" · ",
				e.affected_tasks.join(" · ")
			] }),
			!!e.files.length && /* @__PURE__ */ (0, K.jsxs)("details", { children: [/* @__PURE__ */ (0, K.jsxs)("summary", {
				className: "cursor-pointer",
				children: [
					D("files"),
					" · ",
					e.files.length
				]
			}), e.files.map((e) => /* @__PURE__ */ (0, K.jsxs)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: [
					"#",
					e.remote_index,
					" · ",
					e.source_rel_path,
					" · ",
					C(e.size_bytes)
				]
			}, e.remote_index))] }),
			n && /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [
				/* @__PURE__ */ (0, K.jsx)(o, {
					name: "importScope",
					value: n.ownership,
					options: c,
					disabled: a || c.length < 2,
					select: (e) => r({
						candidate_id: s,
						ownership: e
					})
				}),
				n.ownership === "adopted_index" && /* @__PURE__ */ (0, K.jsx)("p", {
					className: "text-body-2-regular text-text-tertiary",
					children: D("importIndexHelp")
				}),
				n.ownership === "adopted_manage" && /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [/* @__PURE__ */ (0, K.jsx)("p", {
					className: "text-body-2-regular text-text-tertiary",
					children: D("importManageHelp")
				}), /* @__PURE__ */ (0, K.jsx)("div", {
					className: "flex min-w-0 flex-wrap items-center gap-2",
					children: ae.filter((t) => e.allowed_actions.includes(t)).map((e) => /* @__PURE__ */ (0, K.jsx)(i, {
						isSelected: l.includes(e),
						isDisabled: a,
						onChange: (t) => r({
							...n,
							actions: t ? [...l, e] : l.filter((t) => t !== e)
						}),
						children: D(e)
					}, e))
				})] })
			] })
		]
	});
}
function ue({ client: e }) {
	let [r, a] = (0, G.useState)([]), [o, s] = (0, G.useState)(), [c, l] = (0, G.useState)([]), [d, f] = (0, G.useState)(), [p, m] = (0, G.useState)(""), [g, v] = (0, G.useState)(""), [y, x] = (0, G.useState)(), C = z(), w = q(o?.expires_at), T = q(d?.expires_at), E = c.length > 0 && c.every((e) => e.ownership !== "adopted_manage" || e.actions?.length), O = (e) => o?.items.find((t) => t.candidate_id === e)?.title || e, k = () => {
		s(void 0), l([]), f(void 0), m(""), v(""), x(void 0);
	}, A = () => C.run(async () => {
		k(), s(await U(t + "imports/preview", {
			downloader_id: e.id,
			mapping_ids: r
		}));
	}), j = () => C.run(async () => {
		if (!o?.next_cursor) return;
		let e = await H(t + "imports/" + S(o.preview_id) + "?cursor=" + S(o.next_cursor));
		e.preview_id !== o.preview_id || e.revision !== o.revision ? (k(), m("importMismatch")) : s({
			...e,
			items: [...o.items, ...e.items]
		});
	}), M = () => C.run(async () => {
		if (!o || !E || !(Date.parse(o.expires_at) > Date.now())) return;
		f(void 0), m("");
		let e = await U(t + "imports/" + S(o.preview_id) + "/confirmation", {
			choices: c,
			expected_revision: o.revision
		});
		if (!(Date.parse(e.expires_at) > Date.now())) return m("PREVIEW_EXPIRED");
		if (!oe(c, e)) return m("importMismatch");
		f(e);
	}), P = (e) => C.run(async () => {
		f(void 0);
		try {
			let t = await W("imports/confirm", e);
			x(void 0), v(t.operation_id);
		} catch (t) {
			throw !(t instanceof h) || t.status >= 500 ? x(e) : k(), t;
		}
	});
	return g ? /* @__PURE__ */ (0, K.jsx)(ce, {
		operation: g,
		title: O,
		reset: k
	}) : y ? /* @__PURE__ */ (0, K.jsxs)("div", {
		role: "alert",
		className: _,
		children: [
			D("importReplay"),
			/* @__PURE__ */ (0, K.jsx)(n, {
				size: "small",
				variant: "secondary",
				disabled: C.busy,
				onClick: () => P(y),
				children: D("retryOriginal")
			}),
			/* @__PURE__ */ (0, K.jsx)(u, { error: C.error })
		]
	}) : /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [
		/* @__PURE__ */ (0, K.jsxs)("div", {
			className: I,
			children: [e.mappings.map((e) => /* @__PURE__ */ (0, K.jsx)(i, {
				isSelected: r.includes(e.id),
				isDisabled: C.busy,
				onChange: (t) => {
					k(), a(t ? [...r, e.id] : r.filter((t) => t !== e.id));
				},
				children: e.label
			}, e.id)), /* @__PURE__ */ (0, K.jsx)(n, {
				variant: "secondary",
				size: "small",
				disabled: C.busy || !r.length,
				onClick: A,
				children: D("importRead")
			})]
		}),
		/* @__PURE__ */ (0, K.jsx)(u, { error: C.error }),
		(p || w || T) && /* @__PURE__ */ (0, K.jsx)("p", {
			role: "alert",
			children: D(p || "PREVIEW_EXPIRED")
		}),
		o && !w && /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [
			/* @__PURE__ */ (0, K.jsxs)("p", { children: [
				D("importCount", o.counts),
				" · ",
				D("validUntil"),
				" ",
				b(o.expires_at)
			] }),
			!o.items.length && /* @__PURE__ */ (0, K.jsx)("p", { children: D("importNone") }),
			o.items.map((t) => /* @__PURE__ */ (0, K.jsx)(le, {
				data: t,
				client: e,
				disabled: C.busy,
				value: c.find((e) => e.candidate_id === t.candidate_id),
				change: (e) => {
					f(void 0), m("");
					let n = c.findIndex((e) => e.candidate_id === t.candidate_id);
					l(n < 0 && e ? [...c, e] : c.flatMap((t, r) => r === n ? e ? [e] : [] : [t]));
				}
			}, t.candidate_id)),
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [
					o.next_cursor && /* @__PURE__ */ (0, K.jsx)(n, {
						size: "small",
						variant: "secondary",
						disabled: C.busy,
						onClick: j,
						children: D("more")
					}),
					/* @__PURE__ */ (0, K.jsx)("strong", { children: D("importSelected", { total: c.length }) }),
					(!d || T) && /* @__PURE__ */ (0, K.jsx)(n, {
						size: "small",
						disabled: C.busy || !E,
						onClick: M,
						children: D("importCheck")
					})
				]
			}),
			d && !T && /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [/* @__PURE__ */ (0, K.jsx)(se, {
				ticket: d,
				choices: c,
				title: O,
				client: e.label
			}), /* @__PURE__ */ (0, K.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, K.jsx)(n, {
					size: "small",
					disabled: C.busy || !E,
					onClick: () => {
						if (!(Math.min(Date.parse(d.expires_at), Date.parse(o.expires_at)) > Date.now())) f(void 0), m("PREVIEW_EXPIRED");
						else return P({
							preview_id: o.preview_id,
							expected_revision: o.revision,
							choices: c,
							confirmation_id: d.confirmation_id,
							idempotency_key: N()
						});
					},
					children: D("importConfirm")
				}), /* @__PURE__ */ (0, K.jsx)(n, {
					size: "small",
					variant: "secondary",
					disabled: C.busy,
					onClick: () => f(void 0),
					children: D("back")
				})]
			})] })
		] })
	] });
}
function de({ clients: e }) {
	let [t, r] = (0, G.useState)(!1), [i, a] = (0, G.useState)(""), s = e.filter((e) => e.enabled && e.mappings.length), c = s.find((e) => e.id === i) || s[0];
	return /* @__PURE__ */ (0, K.jsxs)("section", {
		className: _,
		children: [/* @__PURE__ */ (0, K.jsx)("div", {
			className: I,
			children: /* @__PURE__ */ (0, K.jsx)(n, {
				variant: "secondary",
				size: "small",
				"aria-expanded": t,
				onClick: () => r(!t),
				children: D(t ? "collapse" : "importExisting")
			})
		}), t && /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [/* @__PURE__ */ (0, K.jsx)("p", {
			className: "text-body-2-regular text-text-tertiary",
			children: D("importExplain")
		}), c ? /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [/* @__PURE__ */ (0, K.jsx)(o, {
			name: "client",
			value: c.id,
			options: s,
			select: a
		}), /* @__PURE__ */ (0, K.jsx)(ue, { client: c }, [
			c.id,
			c.generation,
			...c.mappings.map((e) => e.id)
		].join(":"))] }) : /* @__PURE__ */ (0, K.jsx)("p", { children: D("noClient") })] })]
	});
}
// src/react/pt/organize/command.tsx
function fe() {
	let [e, i] = (0, G.useState)(""), [a, o] = (0, G.useState)(!1), s = z(), c = B({
		queryKey: ["pt-operation", e],
		enabled: !!e,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: n }) => H(t + "operations/" + S(e), n),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 3e3 : !1
	}), l = c.data, d = l && ![
		"pending",
		"running",
		"unknown"
	].includes(l.state), f = s.busy || a || !!e && !d;
	return (0, G.useEffect)(() => {
		if (e && d) {
			M();
			for (let e of ["item", ...r]) k.invalidateQueries({ queryKey: [e] });
		}
	}, [e, d]), {
		submit: (e, t) => s.run(async () => {
			if (!f) {
				i("");
				try {
					let n = await W("organization/" + e, {
						...t,
						idempotency_key: N()
					});
					if (!n?.operation_id) throw Error();
					i(n.operation_id);
				} catch (e) {
					throw (!(e instanceof h) || e.status >= 500) && o(!0), e;
				}
			}
		}),
		blocked: f,
		feedback: /* @__PURE__ */ (0, K.jsxs)("div", {
			className: L,
			role: "status",
			children: [
				l && /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [
					/* @__PURE__ */ (0, K.jsxs)("strong", { children: [
						D("planProgress"),
						" · ",
						T(l.state),
						" ",
						l.progress != null && Math.round(l.progress * 100) + "%"
					] }),
					l.reason && /* @__PURE__ */ (0, K.jsx)("span", { children: T(l.reason) }),
					l.results.map((e, t) => /* @__PURE__ */ (0, K.jsxs)("p", { children: [
						e.plan_id,
						" · ",
						T(e.organization_state),
						" ",
						e.reason && T(e.reason)
					] }, t))
				] }),
				/* @__PURE__ */ (0, K.jsx)(u, { error: s.error || c.error }),
				(a || l?.state === "unknown" || c.error) && /* @__PURE__ */ (0, K.jsxs)("div", {
					className: "flex min-w-0 flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, K.jsx)("span", { children: D("planUnknown") }), /* @__PURE__ */ (0, K.jsx)(n, {
						size: "small",
						variant: "secondary",
						onClick: () => e ? c.refetch() : M(),
						children: D("reconcile")
					})]
				})
			]
		})
	};
}
// src/react/pt/organize/organization.tsx
function J({ plan: e }) {
	return /* @__PURE__ */ (0, K.jsxs)("div", {
		className: L,
		children: [
			/* @__PURE__ */ (0, K.jsxs)("strong", { children: [
				T(e.strategy),
				" · ",
				D("spaceRequired"),
				" ",
				C(e.required_bytes)
			] }),
			e.conflicts.length > 0 && /* @__PURE__ */ (0, K.jsxs)("div", {
				role: "alert",
				children: [/* @__PURE__ */ (0, K.jsx)("p", { children: D("planConflict") }), e.conflicts.map((e, t) => /* @__PURE__ */ (0, K.jsxs)("p", { children: [
					T(e.reason),
					" ",
					e.target_rel_path
				] }, t))]
			}),
			e.items.map((e) => /* @__PURE__ */ (0, K.jsxs)("div", { children: [/* @__PURE__ */ (0, K.jsxs)("span", {
				className: E,
				children: [
					T(e.kind),
					" · ",
					C(e.size_bytes),
					" · ",
					T(e.state),
					" ",
					e.reason && T(e.reason)
				]
			}), /* @__PURE__ */ (0, K.jsxs)("p", { children: [
				e.source_rel_path,
				" → ",
				e.target_rel_path
			] })] }, e.target_rel_path + e.file_index))
		]
	});
}
function Y({ task: e, apply: t, previous: r }) {
	let a = z(), [o, s] = (0, G.useState)(), [c, l] = (0, G.useState)(!1), d = o?.confirmation_expires_at && Math.min(Date.parse(o.confirmation_expires_at), Date.parse(o.expires_at));
	(0, G.useEffect)(() => {
		if (!d) return;
		let e = setTimeout(() => l(!0), Math.max(0, d - Date.now()));
		return () => clearTimeout(e);
	}, [d]);
	let f = (e.files || []).filter((e) => e.remote_index != null && !e.is_padding && (e.kind === "video" || e.kind === "subtitle")), [p, m] = (0, G.useState)(() => r ? f.filter((e) => !r.items.some((t) => t.remote_index === e.remote_index)).map((e) => e.remote_index) : []), h = f.filter((e) => !p.includes(e.remote_index)), g = h.some((e) => e.kind === "video") && !e.files?.some((e) => e.kind === "video" && !h.includes(e));
	return /* @__PURE__ */ (0, K.jsxs)("section", {
		className: _,
		children: [
			/* @__PURE__ */ (0, K.jsxs)("strong", { children: [
				D("sourceFiles"),
				" · ",
				T(e.mapping_mode)
			] }),
			f.map((e) => /* @__PURE__ */ (0, K.jsx)(i, {
				isDisabled: a.busy,
				isSelected: !p.includes(e.remote_index),
				onChange: (t) => {
					s(void 0), m(t ? p.filter((t) => t !== e.remote_index) : [...p, e.remote_index]);
				},
				children: e.source_rel_path
			}, e.remote_index)),
			!g && /* @__PURE__ */ (0, K.jsx)("p", {
				role: "alert",
				children: D("allParts")
			}),
			a.busy && /* @__PURE__ */ (0, K.jsx)("p", {
				role: "status",
				children: D("planPreparing")
			}),
			/* @__PURE__ */ (0, K.jsx)("div", {
				className: I,
				children: /* @__PURE__ */ (0, K.jsx)(n, {
					size: "small",
					variant: "secondary",
					disabled: a.busy || !g,
					onClick: () => a.run(async () => {
						s(void 0);
						let t = await W("organization/preview", {
							task_id: e.id,
							mapping_id: e.mapping_id,
							strategy: e.mapping_mode,
							selected_files: h.map((e) => e.remote_index),
							template_revision: 1
						});
						l(!!t.confirmation_id && !(Math.min(Date.parse(t.confirmation_expires_at || ""), Date.parse(t.expires_at)) > Date.now())), s(t);
					}),
					children: D(r || c ? "retryPlan" : "previewPlan")
				})
			}),
			/* @__PURE__ */ (0, K.jsx)(u, { error: a.error }),
			o && /* @__PURE__ */ (0, K.jsx)(J, { plan: o }),
			o?.confirmation_id && d && !o.conflict_count && !o.conflicts.length && (c ? /* @__PURE__ */ (0, K.jsx)("p", {
				role: "alert",
				children: D("planExpired")
			}) : /* @__PURE__ */ (0, K.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, K.jsx)(n, {
					size: "small",
					disabled: a.busy,
					onClick: () => {
						Date.now() >= d ? l(!0) : (s(void 0), t(o));
					},
					children: D("applyPlan")
				}), /* @__PURE__ */ (0, K.jsxs)("span", {
					className: "text-body-2-regular text-text-tertiary",
					children: [
						D("validUntil"),
						" ",
						b(o.confirmation_expires_at)
					]
				})]
			}))
		]
	});
}
function X(e) {
	return e.ownership !== "adopted_observe" && !e.stale && e.download_state === "completed" && e.asset_ids.length && e.mapping_id && ["hardlink", "copy"].includes(e.mapping_mode || "");
}
function pe({ plan: e, revert: t }) {
	let [r, i] = (0, G.useState)(!1);
	return r ? /* @__PURE__ */ (0, K.jsxs)("section", {
		className: _,
		children: [
			/* @__PURE__ */ (0, K.jsx)("p", { children: D("revertHelp") }),
			e.items.map((e) => /* @__PURE__ */ (0, K.jsxs)("p", { children: [
				D(e.created_here ? "removeDerived" : "keepDerived"),
				" · ",
				e.target_rel_path
			] }, e.target_rel_path + e.file_index)),
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: I,
				children: [/* @__PURE__ */ (0, K.jsx)(n, {
					size: "small",
					variant: "danger",
					onClick: () => {
						i(!1), t(e);
					},
					children: D("confirmRevert")
				}), /* @__PURE__ */ (0, K.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: () => i(!1),
					children: D("back")
				})]
			})
		]
	}) : /* @__PURE__ */ (0, K.jsx)("div", {
		className: I,
		children: /* @__PURE__ */ (0, K.jsx)(n, {
			size: "small",
			variant: "secondary",
			onClick: () => i(!0),
			children: D(e.revert_phase === "cleanup" ? "resumeRevert" : "revert")
		})
	});
}
function me({ id: e, writable: t, apply: n, revert: r }) {
	let i = V("organization/plans/" + S(e), 1e4), a = i.data, o = t && a && !a.revert_phase && [
		"failed",
		"conflict",
		"planned"
	].includes(a.organization_state), s = V(o ? "tasks/" + S(a.client_task_id) : "", 1e4), c = s.data;
	return /* @__PURE__ */ (0, K.jsxs)("div", {
		className: L,
		children: [
			/* @__PURE__ */ (0, K.jsx)(u, { error: i.error || s.error }),
			a && /* @__PURE__ */ (0, K.jsx)(J, { plan: a }),
			t && a && !i.error && (a.revertible || a.revert_phase === "cleanup") && /* @__PURE__ */ (0, K.jsx)(pe, {
				plan: a,
				revert: r
			}, a.revision),
			o && c && !s.error && !i.error && (X(c) && c.mapping_id === a.mapping_id && c.mapping_mode === a.strategy ? /* @__PURE__ */ (0, K.jsx)(Y, {
				task: c,
				previous: a,
				apply: n
			}, e + ":" + a.revision) : /* @__PURE__ */ (0, K.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: D("planChanged")
			}))
		]
	});
}
function he({ writable: e, apply: r, revert: i }) {
	let [a, o] = (0, G.useState)(""), s = te({
		queryKey: ["pt", "organization/plans"],
		initialPageParam: "",
		gcTime: 0,
		retry: !1,
		refetchInterval: 15e3,
		queryFn: ({ pageParam: e, signal: n }) => H(t + "organization/plans" + (e ? "?cursor=" + S(e) : ""), n),
		getNextPageParam: (e) => e.next_cursor || void 0
	}), c = s.data?.pages.flatMap((e) => e.items);
	return /* @__PURE__ */ (0, K.jsxs)("div", {
		className: _,
		children: [
			/* @__PURE__ */ (0, K.jsx)("strong", { children: D("plans") }),
			/* @__PURE__ */ (0, K.jsx)(u, {
				error: s.error,
				retry: s.refetch
			}),
			c?.length === 0 && /* @__PURE__ */ (0, K.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: D("planEmpty")
			}),
			c?.map((t) => /* @__PURE__ */ (0, K.jsxs)("article", {
				className: _,
				children: [/* @__PURE__ */ (0, K.jsxs)("div", {
					className: I,
					children: [
						/* @__PURE__ */ (0, K.jsxs)("strong", { children: [
							D("task"),
							" ",
							t.client_task_id,
							" · ",
							T(t.strategy),
							" · ",
							T(t.organization_state)
						] }),
						t.conflict_count > 0 && /* @__PURE__ */ (0, K.jsx)("span", { children: D("planCount", { total: t.conflict_count }) }),
						/* @__PURE__ */ (0, K.jsx)("span", {
							className: E,
							children: b(t.updated_at)
						}),
						/* @__PURE__ */ (0, K.jsx)(n, {
							size: "small",
							variant: "secondary",
							"aria-expanded": t.plan_id === a,
							onClick: () => o(t.plan_id === a ? "" : t.plan_id),
							children: D(t.plan_id === a ? "collapse" : "viewPlan")
						})
					]
				}), t.plan_id === a && /* @__PURE__ */ (0, K.jsx)(me, {
					id: a,
					writable: e && !s.error,
					apply: r,
					revert: i
				})]
			}, t.plan_id)),
			s.hasNextPage && /* @__PURE__ */ (0, K.jsx)(n, {
				size: "small",
				variant: "secondary",
				disabled: s.isFetching,
				onClick: () => s.fetchNextPage(),
				children: D("more")
			})
		]
	});
}
function ge({ tasks: e, writable: t }) {
	let r = fe(), [i, a] = (0, G.useState)(!1), [s, c] = (0, G.useState)(""), l = (e) => {
		a(!1), r.submit("apply", {
			plan_id: e.plan_id,
			confirmation_id: e.confirmation_id,
			expected_revision: e.revision
		});
	}, d = e.filter(X).map((e) => ({
		id: e.id,
		label: e.title + " · " + e.downloader_label
	})), f = s || (d.length === 1 ? d[0].id : ""), p = V(t && i && f ? "tasks/" + S(f) : "", 1e4), m = p.data;
	return /* @__PURE__ */ (0, K.jsxs)("aside", {
		className: v,
		children: [
			/* @__PURE__ */ (0, K.jsx)("h2", {
				className: "text-title-2-medium text-text-primary",
				children: D("organization")
			}),
			/* @__PURE__ */ (0, K.jsx)("p", {
				className: E,
				children: D("organizationHelp")
			}),
			r.feedback,
			!t && /* @__PURE__ */ (0, K.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: D("planSetup")
			}),
			t && !r.blocked && (d.length ? /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [/* @__PURE__ */ (0, K.jsx)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: /* @__PURE__ */ (0, K.jsx)(n, {
					size: "small",
					variant: "secondary",
					"aria-expanded": i,
					onClick: () => a(!i),
					children: D(i ? "collapse" : "newPlan")
				})
			}), i && /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [
				/* @__PURE__ */ (0, K.jsx)(o, {
					name: "task",
					options: d,
					value: f,
					select: c
				}),
				/* @__PURE__ */ (0, K.jsx)(u, {
					error: p.error,
					retry: p.refetch
				}),
				m && !p.error && X(m) && /* @__PURE__ */ (0, K.jsx)(Y, {
					task: m,
					apply: l
				}, m.id + ":" + m.mapping_id)
			] })] }) : /* @__PURE__ */ (0, K.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: D("planSetup")
			})),
			/* @__PURE__ */ (0, K.jsx)(he, {
				writable: t && !r.blocked,
				apply: l,
				revert: (e) => {
					a(!1), r.submit("plans/" + S(e.plan_id) + "/revert", { expected_revision: e.revision });
				}
			})
		]
	});
}
// src/react/pt/tasks.tsx
var _e = ["remove_keep_files", "release_control"], ve = [
	"start",
	"stop",
	"verify",
	..._e
];
function ye(e, r) {
	let [i, a] = (0, G.useState)(), [o, s] = (0, G.useState)(), c = z(), l = "tasks/" + S(e.id), d = B({
		queryKey: [
			"pt-receipt",
			e.id,
			o?.key
		],
		enabled: !!o && !o.operation,
		gcTime: 0,
		retry: !1,
		queryFn: () => U(t + l + "/actions/lookup", { idempotency_key: o.key }),
		refetchInterval: (e) => e.state.data || e.state.errorUpdateCount >= 5 ? !1 : 3e3
	}), f = o?.operation || d.data?.operation_id, p = B({
		queryKey: ["pt-operation", f],
		enabled: !!f,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: e }) => H(t + "operations/" + S(f), e),
		refetchInterval: (e) => {
			let t = e.state.data;
			return !t || t.next_action === "poll" || [
				"pending",
				"running",
				"unknown"
			].includes(t.state) ? 3e3 : !1;
		}
	}), m = p.data?.state, g = !!o && (!m || p.data?.next_action === "poll" || [
		"pending",
		"running",
		"unknown"
	].includes(m));
	(0, G.useEffect)(() => {
		m && !g && M();
	}, [m, g]), (0, G.useEffect)(() => {
		if (!i) return;
		if (e.stale || i.revision !== e.revision || !e.allowed_actions.includes(i.action)) {
			a(void 0);
			return;
		}
		let t = setTimeout(() => a(void 0), Math.max(0, Date.parse(i.expires_at) - Date.now()));
		return () => clearTimeout(t);
	}, [i, e]);
	let v = c.busy || e.stale || !!e.pending_action || g || !r, y = (n, r) => c.run(async () => {
		let i = {
			action: n,
			expected_revision: e.revision
		};
		if (!r && _e.includes(n)) {
			let r = await U(t + l + "/preview", i);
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
		let o = N();
		try {
			let e = await W(l + "/actions", {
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
			if (e instanceof h && e.status < 500) throw e;
			s({
				key: o,
				name: n
			});
		}
	}), x = e.download_state !== "completed", C = r && !e.removed && e.ownership !== "adopted_observe" ? ve.filter((t) => e.allowed_actions.includes(t) && (e.ownership !== "adopted_index" || t === "release_control")) : [], w = (e) => C.filter((t) => (x && ["stop", "start"].includes(t)) === e).map((e) => /* @__PURE__ */ (0, K.jsx)(n, {
		size: "small",
		variant: "secondary",
		disabled: v || !!i,
		onClick: () => y(e),
		children: D(e === "start" && x ? "resumeDownload" : e)
	}, e)), O = /* @__PURE__ */ (0, K.jsx)(K.Fragment, { children: i ? /* @__PURE__ */ (0, K.jsxs)("div", {
		className: _,
		children: [
			/* @__PURE__ */ (0, K.jsxs)("strong", { children: [
				D(i.action),
				" · ",
				i.impact.downloader_label
			] }),
			/* @__PURE__ */ (0, K.jsx)("span", { children: D(i.impact.remote_change ? "remoteImpact" : "localImpact", {
				files: i.impact.file_count,
				assets: i.impact.asset_ids.length
			}) }),
			/* @__PURE__ */ (0, K.jsxs)("span", {
				className: E,
				children: [
					D("validUntil"),
					" ",
					b(i.expires_at)
				]
			}),
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: I,
				children: [/* @__PURE__ */ (0, K.jsx)(n, {
					size: "small",
					variant: "danger",
					disabled: v || !i.impact.keep_files,
					onClick: () => y(i.action, i),
					children: D("confirmAction")
				}), /* @__PURE__ */ (0, K.jsx)(n, {
					size: "small",
					variant: "secondary",
					disabled: c.busy,
					onClick: () => a(void 0),
					children: D("back")
				})]
			})
		]
	}) : /* @__PURE__ */ (0, K.jsx)("div", {
		className: I,
		children: w(!1)
	}) }), k = e.pending_action || (g && f ? o?.name : void 0), A = p.data?.reason, j = /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [
		g && !f && /* @__PURE__ */ (0, K.jsx)("div", {
			role: "status",
			className: "flex min-w-0 flex-wrap items-center gap-2",
			children: d.errorUpdateCount >= 5 ? /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [D("receiptMissing"), /* @__PURE__ */ (0, K.jsx)(n, {
				size: "small",
				variant: "secondary",
				onClick: () => d.refetch(),
				children: D("checkReceipt")
			})] }) : D("checkingReceipt")
		}),
		k && /* @__PURE__ */ (0, K.jsxs)("div", {
			role: "status",
			className: "mt-1 text-body-2-regular text-text-secondary",
			children: [D("progress_" + k), p.error ? " · " + D("pollInterrupted") : g && A && A !== "CLIENT_STATE_PENDING" && " · " + D([
				"CLIENT_TASK_CHANGED",
				"CLIENT_TASK_MISSING",
				"CLIENT_READ_FAILED"
			].includes(A) ? A : "pollingClient")]
		}),
		m === "failed" && /* @__PURE__ */ (0, K.jsx)("div", {
			role: "alert",
			children: A === "ACTION_DENIED" ? D("controlDenied") : T(A || "failed")
		}),
		/* @__PURE__ */ (0, K.jsx)(u, { error: c.error })
	] });
	return {
		primary: w(!0),
		secondary: O,
		feedback: j,
		blocked: v || !!i
	};
}
function be(e) {
	return !e.removed && !e.stale && !e.pending_action && !e.switch_state && (e.rotation?.streak ?? 0) >= 3 && ["downloading", "pending"].includes(e.download_state) && !e.download_bps;
}
function Z(e, t) {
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
		case "queueIssues": return n.switch_state === "submitted" && !n.pending_action || be(n) || n.stale && !n.syncing || ["error", "unknown"].includes(n.download_state) || ["conflict", "failed"].includes(n.organization_state) || n.seeding_state === "tracker_error" || n.metadata_state === "failed";
	}
}
function xe(e) {
	if (e.task?.removed) return A.length;
	let t = [
		"queueActive",
		"queueIssues",
		"queueWaiting",
		"queuePaused",
		"queueDone"
	].findIndex((t) => Z(e, t));
	return t < 0 ? A.length - 1 : t;
}
function Q(e) {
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
function Se(e) {
	return e < 60 ? D("etaSeconds", { value: e }) : e < 3600 ? D("etaMinutes", { value: Math.floor(e / 60) }) : e < 86400 ? D("etaHours", {
		value: Math.floor(e / 3600),
		minutes: Math.floor(e / 60) % 60
	}) : D("etaDays", {
		value: Math.floor(e / 86400),
		hours: Math.floor(e / 3600) % 24
	});
}
function Ce({ task: e }) {
	let t = !e.stale && e.download_state === "downloading" ? e.download_bps : null;
	return !e.size_bytes && t == null ? null : /* @__PURE__ */ (0, K.jsxs)("div", {
		className: "flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-1-regular tabular-nums text-text-secondary",
		children: [
			t != null && /* @__PURE__ */ (0, K.jsxs)("span", {
				className: "font-medium text-text-primary",
				children: [Q(t), "/s"]
			}),
			!!e.size_bytes && /* @__PURE__ */ (0, K.jsx)("span", { children: Q(e.size_bytes) }),
			t != null && t > 0 && e.eta_seconds != null && e.eta_seconds > 0 && /* @__PURE__ */ (0, K.jsx)("span", { children: Se(e.eta_seconds) })
		]
	});
}
function we({ task: e, writable: t }) {
	let [r, i] = (0, G.useState)(!1), o = ye(e, t), s = !!(!o.blocked && t && e.replacement && !e.stale && !e.removed && e.library_id && e.mapping_id && e.downloader_id && e.ownership === "peach_managed" && !e.asset_ids.length && e.allowed_actions.includes("remove_keep_files") && [
		"pending",
		"downloading",
		"paused",
		"error"
	].includes(e.download_state)), c = ne(e, s), f = V(r ? "tasks/" + S(e.id) : "", 1e4), h = e.download_state === "completed", g = Z({ task: e }, "queueActive"), _ = Z({ task: e }, "queueIssues"), v = e.progress == null ? null : Math.min(h ? 100 : 99.9, Math.max(0, Math.round(e.progress * 1e3) / 10)), y = _ ? p : h ? ee : g ? R : e.download_state === "paused" ? l : w, x = _ ? "bg-status-rose-background text-status-rose-text" : h ? "bg-status-lime-background text-status-lime-text" : g ? "bg-status-blue-background text-status-blue-text" : "bg-background-secondary-default text-text-secondary", C = e.title || e.id, E = e.playable && !e.hidden && e.asset_ids.length === 1 ? "/assets/" + e.asset_ids[0] : void 0;
	return /* @__PURE__ */ (0, K.jsxs)("article", {
		className: "min-w-0 border-t border-separator-border py-4",
		"aria-label": C,
		children: [
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: j,
				children: [
					/* @__PURE__ */ (0, K.jsxs)("div", {
						className: "flex min-w-0 items-center gap-3",
						children: [/* @__PURE__ */ (0, K.jsx)("span", {
							className: "hidden size-9 shrink-0 place-items-center rounded-xl sm:grid " + x,
							children: /* @__PURE__ */ (0, K.jsx)(y, {
								size: 19,
								"aria-hidden": !0
							})
						}), /* @__PURE__ */ (0, K.jsxs)("div", {
							className: "flex min-w-0 flex-1 flex-col gap-1",
							children: [/* @__PURE__ */ (0, K.jsxs)("div", {
								className: "flex min-w-0 items-center gap-2",
								children: [/* @__PURE__ */ (0, K.jsx)("strong", {
									className: "min-w-0 truncate text-body-1-medium text-text-primary",
									title: C,
									children: E ? /* @__PURE__ */ (0, K.jsx)("a", {
										href: E,
										className: "hover:underline",
										children: C
									}) : C
								}), /* @__PURE__ */ (0, K.jsx)(a, {
									color: _ ? "rose" : h ? "lime" : g ? "blue" : "neutral",
									children: e.removed ? D("taskRemoved") : e.download_state === "pending" ? D("queueWaiting") : T(e.download_state)
								})]
							}), !e.removed && /* @__PURE__ */ (0, K.jsx)(Ce, { task: e })]
						})]
					}),
					/* @__PURE__ */ (0, K.jsx)("div", {
						className: "flex min-w-0 items-center gap-2",
						children: e.removed ? null : h ? /* @__PURE__ */ (0, K.jsxs)("span", {
							className: "text-caption-1-regular text-text-secondary",
							children: [
								T(e.seeding_state),
								" · ",
								T(e.organization_state)
							]
						}) : /* @__PURE__ */ (0, K.jsxs)(K.Fragment, { children: [/* @__PURE__ */ (0, K.jsx)("div", {
							role: "progressbar",
							"aria-label": C,
							"aria-valuenow": v ?? void 0,
							className: "h-1.5 flex-1 overflow-hidden rounded-full bg-background-tertiary-default",
							children: v != null && /* @__PURE__ */ (0, K.jsx)("div", {
								className: "h-full rounded-full " + (_ ? "bg-status-rose-text" : "bg-status-blue-text"),
								style: { width: v + "%" }
							})
						}), /* @__PURE__ */ (0, K.jsx)("span", {
							className: "min-w-12 text-right text-caption-1-semibold tabular-nums",
							children: v == null ? "—" : v + "%"
						})] })
					}),
					/* @__PURE__ */ (0, K.jsxs)("div", {
						className: "flex flex-wrap items-center justify-end gap-2",
						children: [
							o.primary,
							c.button,
							/* @__PURE__ */ (0, K.jsx)(n, {
								size: "small",
								variant: "ghost",
								className: "bg-transparent text-text-secondary",
								"aria-expanded": !!r,
								onClick: () => i(!r),
								children: D(r ? "collapse" : "queueDetails")
							})
						]
					})
				]
			}),
			e.hidden && /* @__PURE__ */ (0, K.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: D("hidden")
			}),
			!e.removed && e.stale && /* @__PURE__ */ (0, K.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: D(e.syncing ? "syncing" : "stale")
			}),
			o.feedback,
			!e.removed && e.rotation && (e.rotation.count > 0 || (e.rotation.idle_minutes ?? 0) > 0) && /* @__PURE__ */ (0, K.jsxs)("div", {
				className: "mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-1-regular text-text-secondary lg:ml-12",
				children: [
					!!e.rotation.count && /* @__PURE__ */ (0, K.jsx)("span", { children: D("rotationCount", { count: e.rotation.count }) }),
					!!e.rotation.idle_minutes && /* @__PURE__ */ (0, K.jsx)("span", { children: D("rotationIdle", { minutes: e.rotation.idle_minutes }) }),
					be(e) && /* @__PURE__ */ (0, K.jsx)("span", {
						className: "text-status-rose-text",
						children: D("rotationReview", { times: e.rotation.streak })
					})
				]
			}),
			!e.removed && e.switch_state && !e.pending_action && /* @__PURE__ */ (0, K.jsx)("p", {
				role: "status",
				className: "text-body-2-regular text-text-tertiary",
				children: e.switch_state === "submitted" ? D("switchReview") : D("switchPending", { state: T(e.switch_state) })
			}),
			c.panel,
			r && /* @__PURE__ */ (0, K.jsx)("div", { children: /* @__PURE__ */ (0, K.jsxs)("div", {
				className: "mt-3 flex min-w-0 flex-col gap-3 rounded-xl bg-background-secondary-default p-4",
				children: [
					/* @__PURE__ */ (0, K.jsx)("span", {
						className: "text-body-2-regular text-text-tertiary",
						children: [
							C,
							e.downloader_label,
							T(e.ownership)
						].filter(Boolean).join(" · ")
					}),
					e.rotation?.last_at && /* @__PURE__ */ (0, K.jsx)("span", {
						className: "text-body-2-regular text-text-tertiary",
						children: D("rotationLast", { time: b(e.rotation.last_at) })
					}),
					!e.removed && /* @__PURE__ */ (0, K.jsx)(m, {
						data: {
							...e,
							trackers: f.data?.trackers ?? e.trackers ?? []
						},
						compact: !0
					}),
					o.secondary,
					/* @__PURE__ */ (0, K.jsx)(u, {
						error: f.error,
						retry: f.refetch
					}),
					!!f.data?.files?.length && /* @__PURE__ */ (0, K.jsx)("strong", { children: D("files") }),
					f.data?.files?.map((e) => /* @__PURE__ */ (0, K.jsx)("span", {
						className: "text-body-2-regular text-text-tertiary",
						children: e.source_rel_path
					}, e.file_index)),
					(f.data?.asset_ids || e.asset_ids).map((e) => /* @__PURE__ */ (0, K.jsx)(d, { id: e }, e))
				]
			}) })
		]
	});
}
var $ = 30;
function Te() {
	let [e, t] = (0, G.useState)("queueAll"), [r, i] = (0, G.useState)(""), [a, o] = (0, G.useState)(""), s = V("status", 15e3), [l, d] = (0, G.useState)($), p = V("activity-downloads?view=queue", 5e3), m = p.data, h = !(!s.data?.writable || s.error || p.error), g = m?.client_tasks?.items || [], _ = p.error ? g.map((e) => ({
		...e,
		stale: !0,
		download_bps: null,
		eta_seconds: null,
		rotation: e.rotation && {
			...e.rotation,
			idle_minutes: null
		}
	})) : g, S = [...(m?.pending_intents ?? []).map((e) => ({ intent: e })), ..._.map((e) => ({ task: e }))], C = r.trim().toLowerCase(), w = S.filter(({ task: e, intent: t }) => !C || (e ? [
		e.title,
		e.id,
		e.downloader_label
	] : [
		t.code_key,
		t.target_id,
		s.data?.downloaders.find((e) => e.id === t.downloader_id)?.label
	]).some((e) => e?.toLowerCase().includes(C))).filter((t) => Z(t, e)).sort((e, t) => xe(e) - xe(t) || (e.task && t.task ? Number(e.task.id) - Number(t.task.id) : 0)), E = w.slice(0, l), k = _.filter((e) => !e.removed && !e.stale && e.download_state === "downloading" && e.download_bps != null), j = k.reduce((e, t) => e + (t.download_bps ?? 0), 0), [N, P] = (0, G.useState)([]), F = (e) => {
		P((t) => t.includes(e) ? t : [...t, e]), o(a === e ? "" : e);
	};
	return p.isPending || s.isPending && !p.error ? /* @__PURE__ */ (0, K.jsx)("div", {
		role: "status",
		"aria-label": D("queueLoading"),
		dangerouslySetInnerHTML: { __html: x() }
	}) : /* @__PURE__ */ (0, K.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, K.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, K.jsxs)("div", {
					className: "flex flex-wrap items-center gap-x-3 gap-y-1",
					children: [/* @__PURE__ */ (0, K.jsx)("h1", {
						className: "text-title-1-medium text-text-primary",
						children: D("queueTitle")
					}), !p.error && k.length > 0 && /* @__PURE__ */ (0, K.jsxs)("span", {
						className: "inline-flex items-center gap-1 text-body-2-medium tabular-nums text-status-blue-text",
						children: [
							/* @__PURE__ */ (0, K.jsx)(R, {
								size: 16,
								"aria-hidden": !0
							}),
							Q(j),
							"/s"
						]
					})]
				}), /* @__PURE__ */ (0, K.jsxs)("div", {
					className: I,
					children: [
						/* @__PURE__ */ (0, K.jsx)(n, {
							size: "small",
							variant: "secondary",
							iconOnly: !0,
							"aria-label": D("queueRefresh"),
							leadingIcon: y,
							disabled: p.isFetching,
							onClick: M
						}),
						s.data?.organizable !== void 0 && /* @__PURE__ */ (0, K.jsx)(n, {
							size: "small",
							variant: "secondary",
							leadingIcon: re,
							"aria-expanded": a === "organize",
							onClick: () => F("organize"),
							children: D("queueOrganize")
						}),
						h && /* @__PURE__ */ (0, K.jsx)(n, {
							size: "small",
							leadingIcon: O,
							"aria-expanded": a === "search",
							onClick: () => F("search"),
							children: D("queueSearch")
						})
					]
				})]
			}),
			_.some((e) => e.rotation?.enabled && !e.removed && ["downloading", "pending"].includes(e.download_state)) && /* @__PURE__ */ (0, K.jsxs)("details", {
				className: "text-body-2-regular text-text-tertiary",
				children: [/* @__PURE__ */ (0, K.jsx)("summary", {
					className: "cursor-pointer text-text-secondary",
					children: D("rotationTitle")
				}), /* @__PURE__ */ (0, K.jsx)("p", {
					className: "mt-1",
					children: D("rotationPolicy")
				})]
			}),
			/* @__PURE__ */ (0, K.jsx)(u, {
				error: p.error || s.error,
				retry: M
			}),
			s.data?.mounts?.filter((e) => e.state !== "online").map((e) => /* @__PURE__ */ (0, K.jsxs)("p", {
				role: "status",
				children: [
					D("mount"),
					" · ",
					e.id,
					" · ",
					T(e.state)
				]
			}, e.id)),
			N.includes("search") && h && /* @__PURE__ */ (0, K.jsx)("div", {
				hidden: a !== "search",
				children: /* @__PURE__ */ (0, K.jsx)("div", {
					className: v,
					children: /* @__PURE__ */ (0, K.jsx)(f, {})
				})
			}),
			N.includes("organize") && s.data?.organizable !== void 0 && /* @__PURE__ */ (0, K.jsx)("div", {
				hidden: a !== "organize",
				children: /* @__PURE__ */ (0, K.jsx)(ge, {
					tasks: _,
					writable: h && s.data.organizable
				})
			}),
			/* @__PURE__ */ (0, K.jsxs)("section", {
				"aria-label": D("queueTitle"),
				className: v,
				children: [
					/* @__PURE__ */ (0, K.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, K.jsx)("div", {
							className: "inline-grid w-full min-w-0 grid-cols-3 items-center gap-1 sm:flex sm:w-auto sm:flex-wrap",
							children: A.map((r) => /* @__PURE__ */ (0, K.jsxs)(n, {
								size: "small",
								variant: e === r ? "primary" : "ghost",
								className: e === r ? "" : "bg-transparent text-text-secondary hover:bg-background-tertiary-default",
								"aria-label": D(r),
								"aria-pressed": e === r,
								onClick: () => {
									t(r), d($);
								},
								children: [
									D(r),
									" ",
									/* @__PURE__ */ (0, K.jsx)("span", {
										className: "ml-1 tabular-nums opacity-75",
										children: m ? S.filter((e) => Z(e, r)).length : "—"
									})
								]
							}, r))
						}), /* @__PURE__ */ (0, K.jsxs)("label", {
							className: "flex h-9 w-full items-center gap-2 rounded-lg border border-separator-border px-3 text-text-secondary focus-within:ring-2 focus-within:ring-border-focus-ring sm:w-64",
							children: [/* @__PURE__ */ (0, K.jsx)(O, {
								size: 16,
								"aria-hidden": !0
							}), /* @__PURE__ */ (0, K.jsx)("input", {
								type: "search",
								className: "min-w-0 flex-1 bg-transparent text-body-2-regular outline-none",
								value: r,
								"aria-label": D("queueFilter"),
								placeholder: D("queueFilter"),
								onChange: (e) => {
									i(e.target.value), d($);
								}
							})]
						})]
					}),
					m && (C || w.length > $) && /* @__PURE__ */ (0, K.jsx)("span", {
						className: "text-body-2-regular text-text-tertiary",
						children: D("queueShown", {
							shown: E.length,
							total: w.length
						})
					}),
					/* @__PURE__ */ (0, K.jsxs)("div", {
						className: "min-w-0",
						children: [E.map((e) => e.task ? /* @__PURE__ */ (0, K.jsx)(we, {
							task: e.task,
							writable: h
						}, "task-" + e.task.id) : /* @__PURE__ */ (0, K.jsx)(c, {
							value: e.intent,
							writable: h,
							destination: s.data?.downloaders.find((t) => t.id === e.intent.downloader_id)?.label
						}, "intent-" + e.intent.intent_id)), m && !E.length && !p.error && /* @__PURE__ */ (0, K.jsxs)("div", {
							role: "status",
							className: "flex flex-col items-center gap-3 py-10 text-text-secondary",
							children: [
								/* @__PURE__ */ (0, K.jsx)(R, {
									"aria-hidden": !0,
									size: 28
								}),
								D(S.length ? "queueEmpty" : "noTasks"),
								(r || e !== "queueAll") && /* @__PURE__ */ (0, K.jsx)(n, {
									size: "small",
									variant: "secondary",
									onClick: () => {
										i(""), t("queueAll"), d($);
									},
									children: D("queueClear")
								})
							]
						})]
					}),
					E.length < w.length && /* @__PURE__ */ (0, K.jsx)(n, {
						size: "small",
						variant: "secondary",
						onClick: () => d((e) => e + $),
						children: D("more")
					}),
					m?.as_of && /* @__PURE__ */ (0, K.jsxs)("span", {
						className: "text-body-2-regular text-text-tertiary",
						children: [
							D("observed"),
							" ",
							b(m.as_of)
						]
					})
				]
			}),
			h && s.data?.configurable && /* @__PURE__ */ (0, K.jsx)(de, { clients: s.data.downloaders })
		]
	});
}
// src/react/activity/downloads-page.tsx
function Ee() {
	return /* @__PURE__ */ (0, K.jsxs)(e, { children: [/* @__PURE__ */ (0, K.jsx)(Te, {}), /* @__PURE__ */ (0, K.jsx)(s, {})] });
}
export { Ee as DownloadsPage };

//# debugId=75aed2c3-a142-48a8-8f18-0ec1d9c881db