(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "387cda06-2d28-4eb5-af38-d847583b4792", e._sentryDebugIdIdentifier = "sentry-dbid-387cda06-2d28-4eb5-af38-d847583b4792");
	} catch {}
})();
import { Page as e } from "./peach-app.page-QAncjzM1.js";
import { API as t, Button as n, CATALOG_VISIBILITY_QUERIES as r, Checkbox as i, Chip as a, Choice as o, DownloadsPanel as s, IntentRow as c, OV as l, Problem as u, PtLineage as d, PtSearch as f, Rt as p, States as m, V1ApiError as h, __toESM as g, block as _, card as v, dZ as y, date as b, enc as x, fmtSize as S, gB as C, label as w, note as T, pt as E, pv as D, queryClient as O, refreshPt as k, requestKey as A, require_jsx_runtime as j, require_react as M, row as N, s7 as P, stack as F, u1 as I, useAction$1 as L, useInfiniteQuery as R, useQuery as z, useRead as B, v1Get as V, v1Send as H, write as U, xs as ee } from "./peach-app.js";
// src/react/pt/imports/confirmation.tsx
var W = /* @__PURE__ */ g(M(), 1), G = j(), te = {
	adopted_observe: "importObserve",
	adopted_index: "importIndex",
	adopted_manage: "importManage"
}, ne = [
	"start",
	"stop",
	"verify",
	"remove_keep_files"
];
function K(e) {
	let [, t] = (0, W.useState)(0), n = e ? Date.parse(e) : 1e400;
	return (0, W.useEffect)(() => {
		if (!Number.isFinite(n)) return;
		let e = setTimeout(() => t((e) => e + 1), Math.max(0, n - Date.now()));
		return () => clearTimeout(e);
	}, [n]), !(n > Date.now());
}
function re(e, { impact: t }) {
	let n = (t) => e.filter((e) => e.ownership === t).length, r = new Set(e.flatMap((e) => e.actions || []));
	return e.length === t.total && n("adopted_observe") === t.observe && n("adopted_index") === t.index && n("adopted_manage") === t.manage && t.actions.every((e) => r.has(e)) && [...r].every((e) => t.actions.includes(e));
}
function ie({ ticket: e, choices: t, title: n, client: r }) {
	let { impact: i } = e;
	return /* @__PURE__ */ (0, G.jsxs)("section", {
		role: "alert",
		className: _,
		children: [
			/* @__PURE__ */ (0, G.jsxs)("strong", { children: [
				r,
				" · ",
				E("importReview")
			] }),
			/* @__PURE__ */ (0, G.jsx)("p", { children: E("importScopeCount", {
				observe: i.observe,
				index: i.index,
				manage: i.manage
			}) }),
			t.map((e) => /* @__PURE__ */ (0, G.jsxs)("p", { children: [
				n(e.candidate_id),
				" · ",
				w(e.ownership),
				e.actions?.map((e) => " · " + w(e))
			] }, e.candidate_id)),
			!!i.shared_files.length && /* @__PURE__ */ (0, G.jsxs)("p", { children: [
				E("importShared"),
				" · ",
				i.shared_files.join(" · ")
			] }),
			!!i.affected_tasks.length && /* @__PURE__ */ (0, G.jsxs)("p", { children: [
				E("importAffected"),
				" · ",
				i.affected_tasks.join(" · ")
			] }),
			/* @__PURE__ */ (0, G.jsxs)("span", {
				className: T,
				children: [
					E("validUntil"),
					" ",
					b(e.expires_at)
				]
			})
		]
	});
}
function ae({ operation: e, title: r, reset: i }) {
	let a = z({
		queryKey: ["pt-operation", e],
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: n }) => V(t + "operations/" + x(e), n),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 2e3 : !1
	}), o = a.data, s = !!o && [
		"succeeded",
		"failed",
		"partial",
		"cancelled"
	].includes(o.state);
	return (0, W.useEffect)(() => {
		s && k();
	}, [s]), /* @__PURE__ */ (0, G.jsxs)("section", {
		className: _,
		role: "status",
		children: [
			/* @__PURE__ */ (0, G.jsxs)("strong", { children: [
				E("importReceipt"),
				" · ",
				w(o?.state || "pending")
			] }),
			/* @__PURE__ */ (0, G.jsx)(u, {
				error: a.error,
				retry: a.refetch
			}),
			o?.reason && /* @__PURE__ */ (0, G.jsx)("p", { children: w(o.reason) }),
			o?.results.map((e) => /* @__PURE__ */ (0, G.jsxs)("p", { children: [
				r(e.candidate_id),
				" · ",
				w(e.state),
				" · ",
				w(e.ownership),
				e.task_id && " · " + E("task") + " #" + e.task_id,
				e.reason && " · " + w(e.reason)
			] }, e.candidate_id)),
			o?.results.some((e) => e.ownership === "adopted_index" && e.state === "succeeded") && /* @__PURE__ */ (0, G.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: E("importStabilizing")
			}),
			/* @__PURE__ */ (0, G.jsxs)("div", {
				className: N,
				children: [s && /* @__PURE__ */ (0, G.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: i,
					children: E("importAgain")
				}), o?.state === "unknown" && /* @__PURE__ */ (0, G.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: () => a.refetch(),
					children: E("reconcile")
				})]
			})
		]
	});
}
// src/react/pt/imports/imports.tsx
function oe({ data: e, client: t, value: n, change: r, disabled: a }) {
	let s = e.candidate_id, c = Object.entries(te).filter(([t]) => e.allowed_ownership.includes(t)).map(([e, t]) => ({
		id: e,
		label: E(t)
	})), l = n?.actions || [];
	return /* @__PURE__ */ (0, G.jsxs)("article", {
		className: _,
		children: [
			/* @__PURE__ */ (0, G.jsx)(i, {
				isSelected: !!n,
				isDisabled: a || !e.allowed_ownership.includes("adopted_observe"),
				onChange: (e) => r(e ? {
					candidate_id: s,
					ownership: "adopted_observe"
				} : void 0),
				children: e.title || s
			}),
			/* @__PURE__ */ (0, G.jsxs)("p", {
				className: T,
				children: [
					t.mappings.find((t) => t.id === e.mapping_id)?.label || E("NO_MAPPING"),
					" · ",
					w(e.ownership),
					" · ",
					e.hash_version === 3 ? E("importHybrid") : e.hash_version === 2 ? E("pure_v2") : "v1",
					" · ",
					w(e.download_state),
					" · ",
					w(e.seeding_state),
					e.existing_task_id && " · " + E("importExistingId") + " #" + e.existing_task_id
				]
			}),
			!!e.conflicts.length && /* @__PURE__ */ (0, G.jsx)("strong", { children: e.conflicts.map((e) => w(e)).join(" · ") }),
			!!e.shared_files.length && /* @__PURE__ */ (0, G.jsxs)("p", { children: [
				E("importShared"),
				" · ",
				e.shared_files.join(" · ")
			] }),
			!!e.affected_tasks.length && /* @__PURE__ */ (0, G.jsxs)("p", { children: [
				E("importAffected"),
				" · ",
				e.affected_tasks.join(" · ")
			] }),
			!!e.files.length && /* @__PURE__ */ (0, G.jsxs)("details", { children: [/* @__PURE__ */ (0, G.jsxs)("summary", {
				className: "cursor-pointer",
				children: [
					E("files"),
					" · ",
					e.files.length
				]
			}), e.files.map((e) => /* @__PURE__ */ (0, G.jsxs)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: [
					"#",
					e.remote_index,
					" · ",
					e.source_rel_path,
					" · ",
					S(e.size_bytes)
				]
			}, e.remote_index))] }),
			n && /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [
				/* @__PURE__ */ (0, G.jsx)(o, {
					name: "importScope",
					value: n.ownership,
					options: c,
					disabled: a || c.length < 2,
					select: (e) => r({
						candidate_id: s,
						ownership: e
					})
				}),
				n.ownership === "adopted_index" && /* @__PURE__ */ (0, G.jsx)("p", {
					className: "text-body-2-regular text-text-tertiary",
					children: E("importIndexHelp")
				}),
				n.ownership === "adopted_manage" && /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [/* @__PURE__ */ (0, G.jsx)("p", {
					className: "text-body-2-regular text-text-tertiary",
					children: E("importManageHelp")
				}), /* @__PURE__ */ (0, G.jsx)("div", {
					className: "flex min-w-0 flex-wrap items-center gap-2",
					children: ne.filter((t) => e.allowed_actions.includes(t)).map((e) => /* @__PURE__ */ (0, G.jsx)(i, {
						isSelected: l.includes(e),
						isDisabled: a,
						onChange: (t) => r({
							...n,
							actions: t ? [...l, e] : l.filter((t) => t !== e)
						}),
						children: E(e)
					}, e))
				})] })
			] })
		]
	});
}
function se({ client: e }) {
	let [r, a] = (0, W.useState)([]), [o, s] = (0, W.useState)(), [c, l] = (0, W.useState)([]), [d, f] = (0, W.useState)(), [p, m] = (0, W.useState)(""), [g, v] = (0, W.useState)(""), [y, S] = (0, W.useState)(), C = L(), w = K(o?.expires_at), T = K(d?.expires_at), D = c.length > 0 && c.every((e) => e.ownership !== "adopted_manage" || e.actions?.length), O = (e) => o?.items.find((t) => t.candidate_id === e)?.title || e, k = () => {
		s(void 0), l([]), f(void 0), m(""), v(""), S(void 0);
	}, j = () => C.run(async () => {
		k(), s(await H(t + "imports/preview", {
			downloader_id: e.id,
			mapping_ids: r
		}));
	}), M = () => C.run(async () => {
		if (!o?.next_cursor) return;
		let e = await V(t + "imports/" + x(o.preview_id) + "?cursor=" + x(o.next_cursor));
		e.preview_id !== o.preview_id || e.revision !== o.revision ? (k(), m("importMismatch")) : s({
			...e,
			items: [...o.items, ...e.items]
		});
	}), P = () => C.run(async () => {
		if (!o || !D || !(Date.parse(o.expires_at) > Date.now())) return;
		f(void 0), m("");
		let e = await H(t + "imports/" + x(o.preview_id) + "/confirmation", {
			choices: c,
			expected_revision: o.revision
		});
		if (!(Date.parse(e.expires_at) > Date.now())) return m("PREVIEW_EXPIRED");
		if (!re(c, e)) return m("importMismatch");
		f(e);
	}), F = (e) => C.run(async () => {
		f(void 0);
		try {
			let t = await U("imports/confirm", e);
			S(void 0), v(t.operation_id);
		} catch (t) {
			throw !(t instanceof h) || t.status >= 500 ? S(e) : k(), t;
		}
	});
	return g ? /* @__PURE__ */ (0, G.jsx)(ae, {
		operation: g,
		title: O,
		reset: k
	}) : y ? /* @__PURE__ */ (0, G.jsxs)("div", {
		role: "alert",
		className: _,
		children: [
			E("importReplay"),
			/* @__PURE__ */ (0, G.jsx)(n, {
				size: "small",
				variant: "secondary",
				disabled: C.busy,
				onClick: () => F(y),
				children: E("retryOriginal")
			}),
			/* @__PURE__ */ (0, G.jsx)(u, { error: C.error })
		]
	}) : /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [
		/* @__PURE__ */ (0, G.jsxs)("div", {
			className: N,
			children: [e.mappings.map((e) => /* @__PURE__ */ (0, G.jsx)(i, {
				isSelected: r.includes(e.id),
				isDisabled: C.busy,
				onChange: (t) => {
					k(), a(t ? [...r, e.id] : r.filter((t) => t !== e.id));
				},
				children: e.label
			}, e.id)), /* @__PURE__ */ (0, G.jsx)(n, {
				variant: "secondary",
				size: "small",
				disabled: C.busy || !r.length,
				onClick: j,
				children: E("importRead")
			})]
		}),
		/* @__PURE__ */ (0, G.jsx)(u, { error: C.error }),
		(p || w || T) && /* @__PURE__ */ (0, G.jsx)("p", {
			role: "alert",
			children: E(p || "PREVIEW_EXPIRED")
		}),
		o && !w && /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [
			/* @__PURE__ */ (0, G.jsxs)("p", { children: [
				E("importCount", o.counts),
				" · ",
				E("validUntil"),
				" ",
				b(o.expires_at)
			] }),
			!o.items.length && /* @__PURE__ */ (0, G.jsx)("p", { children: E("importNone") }),
			o.items.map((t) => /* @__PURE__ */ (0, G.jsx)(oe, {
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
			/* @__PURE__ */ (0, G.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [
					o.next_cursor && /* @__PURE__ */ (0, G.jsx)(n, {
						size: "small",
						variant: "secondary",
						disabled: C.busy,
						onClick: M,
						children: E("more")
					}),
					/* @__PURE__ */ (0, G.jsx)("strong", { children: E("importSelected", { total: c.length }) }),
					(!d || T) && /* @__PURE__ */ (0, G.jsx)(n, {
						size: "small",
						disabled: C.busy || !D,
						onClick: P,
						children: E("importCheck")
					})
				]
			}),
			d && !T && /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [/* @__PURE__ */ (0, G.jsx)(ie, {
				ticket: d,
				choices: c,
				title: O,
				client: e.label
			}), /* @__PURE__ */ (0, G.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, G.jsx)(n, {
					size: "small",
					disabled: C.busy || !D,
					onClick: () => {
						if (!(Math.min(Date.parse(d.expires_at), Date.parse(o.expires_at)) > Date.now())) f(void 0), m("PREVIEW_EXPIRED");
						else return F({
							preview_id: o.preview_id,
							expected_revision: o.revision,
							choices: c,
							confirmation_id: d.confirmation_id,
							idempotency_key: A()
						});
					},
					children: E("importConfirm")
				}), /* @__PURE__ */ (0, G.jsx)(n, {
					size: "small",
					variant: "secondary",
					disabled: C.busy,
					onClick: () => f(void 0),
					children: E("back")
				})]
			})] })
		] })
	] });
}
function ce({ clients: e }) {
	let [t, r] = (0, W.useState)(!1), [i, a] = (0, W.useState)(""), s = e.filter((e) => e.enabled && e.mappings.length), c = s.find((e) => e.id === i) || s[0];
	return /* @__PURE__ */ (0, G.jsxs)("section", {
		className: _,
		children: [/* @__PURE__ */ (0, G.jsx)("div", {
			className: N,
			children: /* @__PURE__ */ (0, G.jsx)(n, {
				variant: "secondary",
				size: "small",
				"aria-expanded": t,
				onClick: () => r(!t),
				children: E(t ? "collapse" : "importExisting")
			})
		}), t && /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [/* @__PURE__ */ (0, G.jsx)("p", {
			className: "text-body-2-regular text-text-tertiary",
			children: E("importExplain")
		}), c ? /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [/* @__PURE__ */ (0, G.jsx)(o, {
			name: "client",
			value: c.id,
			options: s,
			select: a
		}), /* @__PURE__ */ (0, G.jsx)(se, { client: c }, [
			c.id,
			c.generation,
			...c.mappings.map((e) => e.id)
		].join(":"))] }) : /* @__PURE__ */ (0, G.jsx)("p", { children: E("noClient") })] })]
	});
}
// src/react/pt/organize/command.tsx
function le() {
	let [e, i] = (0, W.useState)(""), [a, o] = (0, W.useState)(!1), s = L(), c = z({
		queryKey: ["pt-operation", e],
		enabled: !!e,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: n }) => V(t + "operations/" + x(e), n),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 3e3 : !1
	}), l = c.data, d = l && ![
		"pending",
		"running",
		"unknown"
	].includes(l.state), f = s.busy || a || !!e && !d;
	return (0, W.useEffect)(() => {
		if (e && d) {
			k();
			for (let e of ["item", ...r]) O.invalidateQueries({ queryKey: [e] });
		}
	}, [e, d]), {
		submit: (e, t) => s.run(async () => {
			if (!f) {
				i("");
				try {
					let n = await U("organization/" + e, {
						...t,
						idempotency_key: A()
					});
					if (!n?.operation_id) throw Error();
					i(n.operation_id);
				} catch (e) {
					throw (!(e instanceof h) || e.status >= 500) && o(!0), e;
				}
			}
		}),
		blocked: f,
		feedback: /* @__PURE__ */ (0, G.jsxs)("div", {
			className: F,
			role: "status",
			children: [
				l && /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [
					/* @__PURE__ */ (0, G.jsxs)("strong", { children: [
						E("planProgress"),
						" · ",
						w(l.state),
						" ",
						l.progress != null && Math.round(l.progress * 100) + "%"
					] }),
					l.reason && /* @__PURE__ */ (0, G.jsx)("span", { children: w(l.reason) }),
					l.results.map((e, t) => /* @__PURE__ */ (0, G.jsxs)("p", { children: [
						e.plan_id,
						" · ",
						w(e.organization_state),
						" ",
						e.reason && w(e.reason)
					] }, t))
				] }),
				/* @__PURE__ */ (0, G.jsx)(u, { error: s.error || c.error }),
				(a || l?.state === "unknown" || c.error) && /* @__PURE__ */ (0, G.jsxs)("div", {
					className: "flex min-w-0 flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, G.jsx)("span", { children: E("planUnknown") }), /* @__PURE__ */ (0, G.jsx)(n, {
						size: "small",
						variant: "secondary",
						onClick: () => e ? c.refetch() : k(),
						children: E("reconcile")
					})]
				})
			]
		})
	};
}
// src/react/pt/organize/organization.tsx
function q({ plan: e }) {
	return /* @__PURE__ */ (0, G.jsxs)("div", {
		className: F,
		children: [
			/* @__PURE__ */ (0, G.jsxs)("strong", { children: [
				w(e.strategy),
				" · ",
				E("spaceRequired"),
				" ",
				S(e.required_bytes)
			] }),
			e.conflicts.length > 0 && /* @__PURE__ */ (0, G.jsxs)("div", {
				role: "alert",
				children: [/* @__PURE__ */ (0, G.jsx)("p", { children: E("planConflict") }), e.conflicts.map((e, t) => /* @__PURE__ */ (0, G.jsxs)("p", { children: [
					w(e.reason),
					" ",
					e.target_rel_path
				] }, t))]
			}),
			e.items.map((e) => /* @__PURE__ */ (0, G.jsxs)("div", { children: [/* @__PURE__ */ (0, G.jsxs)("span", {
				className: T,
				children: [
					w(e.kind),
					" · ",
					S(e.size_bytes),
					" · ",
					w(e.state),
					" ",
					e.reason && w(e.reason)
				]
			}), /* @__PURE__ */ (0, G.jsxs)("p", { children: [
				e.source_rel_path,
				" → ",
				e.target_rel_path
			] })] }, e.target_rel_path + e.file_index))
		]
	});
}
function J({ task: e, apply: t, previous: r }) {
	let a = L(), [o, s] = (0, W.useState)(), [c, l] = (0, W.useState)(!1), d = o?.confirmation_expires_at && Math.min(Date.parse(o.confirmation_expires_at), Date.parse(o.expires_at));
	(0, W.useEffect)(() => {
		if (!d) return;
		let e = setTimeout(() => l(!0), Math.max(0, d - Date.now()));
		return () => clearTimeout(e);
	}, [d]);
	let f = (e.files || []).filter((e) => e.remote_index != null && !e.is_padding && (e.kind === "video" || e.kind === "subtitle")), [p, m] = (0, W.useState)(() => r ? f.filter((e) => !r.items.some((t) => t.remote_index === e.remote_index)).map((e) => e.remote_index) : []), h = f.filter((e) => !p.includes(e.remote_index)), g = h.some((e) => e.kind === "video") && !e.files?.some((e) => e.kind === "video" && !h.includes(e));
	return /* @__PURE__ */ (0, G.jsxs)("section", {
		className: _,
		children: [
			/* @__PURE__ */ (0, G.jsxs)("strong", { children: [
				E("sourceFiles"),
				" · ",
				w(e.mapping_mode)
			] }),
			f.map((e) => /* @__PURE__ */ (0, G.jsx)(i, {
				isDisabled: a.busy,
				isSelected: !p.includes(e.remote_index),
				onChange: (t) => {
					s(void 0), m(t ? p.filter((t) => t !== e.remote_index) : [...p, e.remote_index]);
				},
				children: e.source_rel_path
			}, e.remote_index)),
			!g && /* @__PURE__ */ (0, G.jsx)("p", {
				role: "alert",
				children: E("allParts")
			}),
			a.busy && /* @__PURE__ */ (0, G.jsx)("p", {
				role: "status",
				children: E("planPreparing")
			}),
			/* @__PURE__ */ (0, G.jsx)("div", {
				className: N,
				children: /* @__PURE__ */ (0, G.jsx)(n, {
					size: "small",
					variant: "secondary",
					disabled: a.busy || !g,
					onClick: () => a.run(async () => {
						s(void 0);
						let t = await U("organization/preview", {
							task_id: e.id,
							mapping_id: e.mapping_id,
							strategy: e.mapping_mode,
							selected_files: h.map((e) => e.remote_index),
							template_revision: 1
						});
						l(!!t.confirmation_id && !(Math.min(Date.parse(t.confirmation_expires_at || ""), Date.parse(t.expires_at)) > Date.now())), s(t);
					}),
					children: E(r || c ? "retryPlan" : "previewPlan")
				})
			}),
			/* @__PURE__ */ (0, G.jsx)(u, { error: a.error }),
			o && /* @__PURE__ */ (0, G.jsx)(q, { plan: o }),
			o?.confirmation_id && d && !o.conflict_count && !o.conflicts.length && (c ? /* @__PURE__ */ (0, G.jsx)("p", {
				role: "alert",
				children: E("planExpired")
			}) : /* @__PURE__ */ (0, G.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, G.jsx)(n, {
					size: "small",
					disabled: a.busy,
					onClick: () => {
						Date.now() >= d ? l(!0) : (s(void 0), t(o));
					},
					children: E("applyPlan")
				}), /* @__PURE__ */ (0, G.jsxs)("span", {
					className: "text-body-2-regular text-text-tertiary",
					children: [
						E("validUntil"),
						" ",
						b(o.confirmation_expires_at)
					]
				})]
			}))
		]
	});
}
function Y(e) {
	return e.ownership !== "adopted_observe" && !e.stale && e.download_state === "completed" && e.asset_ids.length && e.mapping_id && ["hardlink", "copy"].includes(e.mapping_mode || "");
}
function ue({ plan: e, revert: t }) {
	let [r, i] = (0, W.useState)(!1);
	return r ? /* @__PURE__ */ (0, G.jsxs)("section", {
		className: _,
		children: [
			/* @__PURE__ */ (0, G.jsx)("p", { children: E("revertHelp") }),
			e.items.map((e) => /* @__PURE__ */ (0, G.jsxs)("p", { children: [
				E(e.created_here ? "removeDerived" : "keepDerived"),
				" · ",
				e.target_rel_path
			] }, e.target_rel_path + e.file_index)),
			/* @__PURE__ */ (0, G.jsxs)("div", {
				className: N,
				children: [/* @__PURE__ */ (0, G.jsx)(n, {
					size: "small",
					variant: "danger",
					onClick: () => {
						i(!1), t(e);
					},
					children: E("confirmRevert")
				}), /* @__PURE__ */ (0, G.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: () => i(!1),
					children: E("back")
				})]
			})
		]
	}) : /* @__PURE__ */ (0, G.jsx)("div", {
		className: N,
		children: /* @__PURE__ */ (0, G.jsx)(n, {
			size: "small",
			variant: "secondary",
			onClick: () => i(!0),
			children: E(e.revert_phase === "cleanup" ? "resumeRevert" : "revert")
		})
	});
}
function de({ id: e, writable: t, apply: n, revert: r }) {
	let i = B("organization/plans/" + x(e), 1e4), a = i.data, o = t && a && !a.revert_phase && [
		"failed",
		"conflict",
		"planned"
	].includes(a.organization_state), s = B(o ? "tasks/" + x(a.client_task_id) : "", 1e4), c = s.data;
	return /* @__PURE__ */ (0, G.jsxs)("div", {
		className: F,
		children: [
			/* @__PURE__ */ (0, G.jsx)(u, { error: i.error || s.error }),
			a && /* @__PURE__ */ (0, G.jsx)(q, { plan: a }),
			t && a && !i.error && (a.revertible || a.revert_phase === "cleanup") && /* @__PURE__ */ (0, G.jsx)(ue, {
				plan: a,
				revert: r
			}, a.revision),
			o && c && !s.error && !i.error && (Y(c) && c.mapping_id === a.mapping_id && c.mapping_mode === a.strategy ? /* @__PURE__ */ (0, G.jsx)(J, {
				task: c,
				previous: a,
				apply: n
			}, e + ":" + a.revision) : /* @__PURE__ */ (0, G.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: E("planChanged")
			}))
		]
	});
}
function fe({ writable: e, apply: r, revert: i }) {
	let [a, o] = (0, W.useState)(""), s = R({
		queryKey: ["pt", "organization/plans"],
		initialPageParam: "",
		gcTime: 0,
		retry: !1,
		refetchInterval: 15e3,
		queryFn: ({ pageParam: e, signal: n }) => V(t + "organization/plans" + (e ? "?cursor=" + x(e) : ""), n),
		getNextPageParam: (e) => e.next_cursor || void 0
	}), c = s.data?.pages.flatMap((e) => e.items);
	return /* @__PURE__ */ (0, G.jsxs)("div", {
		className: _,
		children: [
			/* @__PURE__ */ (0, G.jsx)("strong", { children: E("plans") }),
			/* @__PURE__ */ (0, G.jsx)(u, {
				error: s.error,
				retry: s.refetch
			}),
			c?.length === 0 && /* @__PURE__ */ (0, G.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: E("planEmpty")
			}),
			c?.map((t) => /* @__PURE__ */ (0, G.jsxs)("article", {
				className: _,
				children: [/* @__PURE__ */ (0, G.jsxs)("div", {
					className: N,
					children: [
						/* @__PURE__ */ (0, G.jsxs)("strong", { children: [
							E("task"),
							" ",
							t.client_task_id,
							" · ",
							w(t.strategy),
							" · ",
							w(t.organization_state)
						] }),
						t.conflict_count > 0 && /* @__PURE__ */ (0, G.jsx)("span", { children: E("planCount", { total: t.conflict_count }) }),
						/* @__PURE__ */ (0, G.jsx)("span", {
							className: T,
							children: b(t.updated_at)
						}),
						/* @__PURE__ */ (0, G.jsx)(n, {
							size: "small",
							variant: "secondary",
							"aria-expanded": t.plan_id === a,
							onClick: () => o(t.plan_id === a ? "" : t.plan_id),
							children: E(t.plan_id === a ? "collapse" : "viewPlan")
						})
					]
				}), t.plan_id === a && /* @__PURE__ */ (0, G.jsx)(de, {
					id: a,
					writable: e && !s.error,
					apply: r,
					revert: i
				})]
			}, t.plan_id)),
			s.hasNextPage && /* @__PURE__ */ (0, G.jsx)(n, {
				size: "small",
				variant: "secondary",
				disabled: s.isFetching,
				onClick: () => s.fetchNextPage(),
				children: E("more")
			})
		]
	});
}
function pe({ tasks: e, writable: t }) {
	let r = le(), [i, a] = (0, W.useState)(!1), [s, c] = (0, W.useState)(""), l = (e) => {
		a(!1), r.submit("apply", {
			plan_id: e.plan_id,
			confirmation_id: e.confirmation_id,
			expected_revision: e.revision
		});
	}, d = e.filter(Y).map((e) => ({
		id: e.id,
		label: e.title + " · " + e.downloader_label
	})), f = s || (d.length === 1 ? d[0].id : ""), p = B(t && i && f ? "tasks/" + x(f) : "", 1e4), m = p.data;
	return /* @__PURE__ */ (0, G.jsxs)("aside", {
		className: v,
		children: [
			/* @__PURE__ */ (0, G.jsx)("h2", {
				className: "text-title-2-medium text-text-primary",
				children: E("organization")
			}),
			/* @__PURE__ */ (0, G.jsx)("p", {
				className: T,
				children: E("organizationHelp")
			}),
			r.feedback,
			!t && /* @__PURE__ */ (0, G.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: E("planSetup")
			}),
			t && !r.blocked && (d.length ? /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [/* @__PURE__ */ (0, G.jsx)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: /* @__PURE__ */ (0, G.jsx)(n, {
					size: "small",
					variant: "secondary",
					"aria-expanded": i,
					onClick: () => a(!i),
					children: E(i ? "collapse" : "newPlan")
				})
			}), i && /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [
				/* @__PURE__ */ (0, G.jsx)(o, {
					name: "task",
					options: d,
					value: f,
					select: c
				}),
				/* @__PURE__ */ (0, G.jsx)(u, {
					error: p.error,
					retry: p.refetch
				}),
				m && !p.error && Y(m) && /* @__PURE__ */ (0, G.jsx)(J, {
					task: m,
					apply: l
				}, m.id + ":" + m.mapping_id)
			] })] }) : /* @__PURE__ */ (0, G.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: E("planSetup")
			})),
			/* @__PURE__ */ (0, G.jsx)(fe, {
				writable: t && !r.blocked,
				apply: l,
				revert: (e) => {
					a(!1), r.submit("plans/" + x(e.plan_id) + "/revert", { expected_revision: e.revision });
				}
			})
		]
	});
}
// src/react/pt/tasks.tsx
var X = ["remove_keep_files", "release_control"], me = [
	"start",
	"stop",
	"verify",
	...X
];
function he({ task: e }) {
	let [r, i] = (0, W.useState)(), [a, o] = (0, W.useState)(""), [s, c] = (0, W.useState)(!1), l = L(), d = "tasks/" + x(e.id), f = z({
		queryKey: ["pt-operation", a],
		enabled: !!a,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: e }) => V(t + "operations/" + x(a), e),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 3e3 : !1
	}), p = f.data?.state;
	(0, W.useEffect)(() => {
		p && !["pending", "running"].includes(p) && k();
	}, [p]), (0, W.useEffect)(() => {
		if (!r) return;
		if (e.stale || r.revision !== e.revision || !e.allowed_actions.includes(r.action)) {
			i(void 0);
			return;
		}
		let t = setTimeout(() => i(void 0), Math.max(0, Date.parse(r.expires_at) - Date.now()));
		return () => clearTimeout(t);
	}, [r, e]);
	let m = l.busy || e.stale || s || !(!a || p && ![
		"pending",
		"running",
		"unknown"
	].includes(p)), g = (n, r) => l.run(async () => {
		let a = {
			action: n,
			expected_revision: e.revision
		};
		if (!r && X.includes(n)) {
			let r = await H(t + d + "/preview", a);
			if (n === "release_control" && r.impact.remote_change) return;
			i({
				...r,
				action: n,
				revision: e.revision
			});
		} else if (i(void 0), !r || r.impact.keep_files && r.revision === e.revision && Date.parse(r.expires_at) > Date.now()) {
			o("");
			try {
				let e = await U(d + "/actions", {
					...a,
					idempotency_key: A(),
					confirmation_id: r?.confirmation_id
				});
				o(e.operation_id);
			} catch (e) {
				throw (!(e instanceof h) || e.status >= 500) && c(!0), e;
			}
		}
	});
	return /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [
		r ? /* @__PURE__ */ (0, G.jsxs)("div", {
			className: _,
			children: [
				/* @__PURE__ */ (0, G.jsxs)("strong", { children: [
					E(r.action),
					" · ",
					r.impact.downloader_label
				] }),
				/* @__PURE__ */ (0, G.jsx)("span", { children: E(r.impact.remote_change ? "remoteImpact" : "localImpact", {
					files: r.impact.file_count,
					assets: r.impact.asset_ids.length
				}) }),
				/* @__PURE__ */ (0, G.jsxs)("span", {
					className: T,
					children: [
						E("validUntil"),
						" ",
						b(r.expires_at)
					]
				}),
				/* @__PURE__ */ (0, G.jsxs)("div", {
					className: N,
					children: [/* @__PURE__ */ (0, G.jsx)(n, {
						size: "small",
						variant: "danger",
						disabled: m || !r.impact.keep_files,
						onClick: () => g(r.action, r),
						children: E("confirmAction")
					}), /* @__PURE__ */ (0, G.jsx)(n, {
						size: "small",
						variant: "secondary",
						disabled: l.busy,
						onClick: () => i(void 0),
						children: E("back")
					})]
				})
			]
		}) : /* @__PURE__ */ (0, G.jsx)("div", {
			className: N,
			children: me.filter((t) => e.allowed_actions.includes(t) && (e.ownership !== "adopted_index" || t === "release_control")).map((e) => /* @__PURE__ */ (0, G.jsx)(n, {
				size: "small",
				variant: "secondary",
				disabled: m,
				onClick: () => g(e),
				children: E(e)
			}, e))
		}),
		a && /* @__PURE__ */ (0, G.jsxs)("div", {
			role: "status",
			className: "flex min-w-0 flex-wrap items-center gap-2",
			children: [
				E("result"),
				" · ",
				w(p || "pending"),
				" ",
				f.data?.reason && w(f.data.reason),
				(p === "unknown" || f.error) && /* @__PURE__ */ (0, G.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: () => f.refetch(),
					children: E("reconcile")
				})
			]
		}),
		s && /* @__PURE__ */ (0, G.jsx)("div", {
			role: "alert",
			children: E("uncertain")
		}),
		/* @__PURE__ */ (0, G.jsx)(u, { error: l.error || f.error })
	] });
}
var Z = [
	"queueAll",
	"queueActive",
	"queueWaiting",
	"queuePaused",
	"queueDone",
	"queueIssues"
];
function Q(e, t) {
	if (t === "queueAll") return !0;
	if (e.intent) return [
		"queued",
		"rechecking",
		"acquiring",
		"submitting"
	].includes(e.intent.submission_state) ? t === "queueWaiting" : t === "queueIssues";
	let n = e.task;
	if (n.removed) return !1;
	switch (t) {
		case "queueActive": return ["downloading", "checking"].includes(n.download_state);
		case "queueWaiting": return n.download_state === "pending";
		case "queuePaused": return n.download_state === "paused";
		case "queueDone": return n.download_state === "completed";
		case "queueIssues": return n.stale && !n.syncing || ["error", "unknown"].includes(n.download_state) || ["conflict", "failed"].includes(n.organization_state) || n.seeding_state === "tracker_error" || n.metadata_state === "failed";
	}
}
function $(e) {
	return e.task?.removed ? Z.length : [
		"queueIssues",
		"queueActive",
		"queueWaiting",
		"queuePaused",
		"queueDone"
	].findIndex((t) => Q(e, t));
}
function ge({ task: e, writable: t }) {
	let [r, i] = (0, W.useState)(), o = B(r ? "tasks/" + x(e.id) : "", 1e4), s = e.download_state === "completed", c = Q({ task: e }, "queueActive"), f = Q({ task: e }, "queueIssues"), h = e.progress == null ? null : Math.min(s ? 100 : 99.9, Math.max(0, Math.round(e.progress * 1e3) / 10)), g = f ? p : s ? P : c ? I : e.download_state === "paused" ? l : C, _ = f ? "bg-status-rose-background text-status-rose-text" : s ? "bg-status-lime-background text-status-lime-text" : c ? "bg-status-blue-background text-status-blue-text" : "bg-background-secondary-default text-text-secondary", v = e.title || e.id, y = e.playable && !e.hidden && e.asset_ids.length === 1 ? "/assets/" + e.asset_ids[0] : void 0;
	return /* @__PURE__ */ (0, G.jsxs)("article", {
		className: "min-w-0 border-t border-separator-border py-4",
		"aria-label": v,
		children: [/* @__PURE__ */ (0, G.jsxs)("div", {
			className: "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2",
			children: [
				/* @__PURE__ */ (0, G.jsx)("span", {
					className: "inline-grid size-9 shrink-0 place-items-center rounded-xl " + _,
					children: /* @__PURE__ */ (0, G.jsx)(g, {
						size: 19,
						"aria-hidden": !0
					})
				}),
				/* @__PURE__ */ (0, G.jsxs)("div", {
					className: "flex min-w-0 flex-1 basis-28 flex-col gap-1",
					children: [/* @__PURE__ */ (0, G.jsx)("strong", {
						className: "truncate text-body-1-medium text-text-primary",
						title: v,
						children: y ? /* @__PURE__ */ (0, G.jsx)("a", {
							href: y,
							className: "hover:underline",
							children: v
						}) : v
					}), /* @__PURE__ */ (0, G.jsxs)("span", {
						className: "truncate text-caption-1-regular text-text-secondary",
						children: [
							e.downloader_label,
							e.hidden && " · " + E("hidden"),
							!e.removed && e.stale && " · " + E(e.syncing ? "syncing" : "stale")
						]
					})]
				}),
				/* @__PURE__ */ (0, G.jsxs)("div", {
					className: "order-last flex w-full min-w-0 flex-wrap items-center gap-2 md:order-none md:w-auto",
					children: [/* @__PURE__ */ (0, G.jsx)(a, {
						color: f ? "rose" : s ? "lime" : c ? "blue" : "neutral",
						children: e.removed ? E("taskRemoved") : w(e.download_state)
					}), e.removed ? null : s ? /* @__PURE__ */ (0, G.jsxs)("span", {
						className: "text-caption-1-regular text-text-secondary md:min-w-48",
						children: [
							w(e.seeding_state),
							" · ",
							w(e.organization_state)
						]
					}) : /* @__PURE__ */ (0, G.jsxs)("div", {
						className: "flex min-w-28 flex-1 items-center gap-2 md:w-48",
						children: [/* @__PURE__ */ (0, G.jsx)("div", {
							role: "progressbar",
							"aria-label": v,
							"aria-valuenow": h ?? void 0,
							className: "h-1.5 flex-1 overflow-hidden rounded-full bg-background-tertiary-default",
							children: h != null && /* @__PURE__ */ (0, G.jsx)("div", {
								className: "h-full rounded-full " + (f ? "bg-status-rose-text" : "bg-status-blue-text"),
								style: { width: h + "%" }
							})
						}), /* @__PURE__ */ (0, G.jsx)("span", {
							className: "min-w-12 text-right text-caption-1-semibold tabular-nums",
							children: h == null ? "—" : h + "%"
						})]
					})]
				}),
				/* @__PURE__ */ (0, G.jsx)(n, {
					size: "small",
					variant: "ghost",
					className: "bg-transparent text-text-secondary",
					"aria-expanded": !!r,
					onClick: () => i(!r),
					children: E(r ? "collapse" : "queueDetails")
				})
			]
		}), r !== void 0 && /* @__PURE__ */ (0, G.jsx)("div", {
			hidden: !r,
			children: /* @__PURE__ */ (0, G.jsxs)("div", {
				className: "mt-3 flex min-w-0 flex-col gap-3 rounded-xl bg-background-secondary-default p-4",
				children: [
					/* @__PURE__ */ (0, G.jsxs)("span", {
						className: "text-body-2-regular text-text-tertiary",
						children: [
							v,
							" · ",
							w(e.ownership)
						]
					}),
					!e.removed && /* @__PURE__ */ (0, G.jsx)(m, {
						data: e,
						progress: e.progress
					}),
					!e.removed && t && e.ownership !== "adopted_observe" && /* @__PURE__ */ (0, G.jsx)(he, { task: e }),
					r && /* @__PURE__ */ (0, G.jsxs)(G.Fragment, { children: [
						/* @__PURE__ */ (0, G.jsx)(u, {
							error: o.error,
							retry: o.refetch
						}),
						!!o.data?.files?.length && /* @__PURE__ */ (0, G.jsx)("strong", { children: E("files") }),
						o.data?.files?.map((e) => /* @__PURE__ */ (0, G.jsx)("span", {
							className: "text-body-2-regular text-text-tertiary",
							children: e.source_rel_path
						}, e.file_index)),
						(o.data?.asset_ids || e.asset_ids).map((e) => /* @__PURE__ */ (0, G.jsx)(d, { id: e }, e))
					] })
				]
			})
		})]
	});
}
function _e() {
	let [e, r] = (0, W.useState)("queueAll"), [i, a] = (0, W.useState)(""), [o, s] = (0, W.useState)(""), l = B("status", 15e3), d = R({
		queryKey: ["pt", "activity-downloads"],
		initialPageParam: "",
		gcTime: 0,
		retry: !1,
		refetchOnMount: "always",
		refetchInterval: 5e3,
		queryFn: ({ pageParam: e, signal: n }) => V(t + "activity-downloads" + (e ? "?cursor=" + x(e) : ""), n),
		getNextPageParam: (e) => e.client_tasks?.next_cursor || void 0
	}), p = d.data?.pages[0], m = !(!l.data?.writable || l.error || d.error), h = d.data?.pages.flatMap((e) => e.client_tasks?.items || []) || [], g = [...(p?.pending_intents ?? []).map((e) => ({ intent: e })), ...h.map((e) => ({ task: e }))], _ = i.trim().toLowerCase(), S = g.filter(({ task: e, intent: t }) => !_ || (e ? [
		e.title,
		e.id,
		e.downloader_label
	] : [
		t.code_key,
		t.target_id,
		l.data?.downloaders.find((e) => e.id === t.downloader_id)?.label
	]).some((e) => e?.toLowerCase().includes(_))), C = S.filter((t) => Q(t, e)).sort((e, t) => $(e) - $(t)), T = (e) => s(o === e ? "" : e);
	return /* @__PURE__ */ (0, G.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, G.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, G.jsx)("h1", {
					className: "text-title-1-medium text-text-primary",
					children: E("queueTitle")
				}), /* @__PURE__ */ (0, G.jsxs)("div", {
					className: N,
					children: [
						/* @__PURE__ */ (0, G.jsx)(n, {
							size: "small",
							variant: "secondary",
							iconOnly: !0,
							"aria-label": E("queueRefresh"),
							leadingIcon: y,
							disabled: d.isFetching,
							onClick: k
						}),
						l.data?.organizable !== void 0 && /* @__PURE__ */ (0, G.jsx)(n, {
							size: "small",
							variant: "secondary",
							leadingIcon: ee,
							"aria-expanded": o === "organize",
							onClick: () => T("organize"),
							children: E("queueOrganize")
						}),
						m && /* @__PURE__ */ (0, G.jsx)(n, {
							size: "small",
							leadingIcon: D,
							"aria-expanded": o === "search",
							onClick: () => T("search"),
							children: E("queueSearch")
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, G.jsx)(u, {
				error: d.error || l.error,
				retry: k
			}),
			l.data?.mounts?.filter((e) => e.state !== "online").map((e) => /* @__PURE__ */ (0, G.jsxs)("p", {
				role: "status",
				children: [
					E("mount"),
					" · ",
					e.id,
					" · ",
					w(e.state)
				]
			}, e.id)),
			m && /* @__PURE__ */ (0, G.jsx)("div", {
				hidden: o !== "search",
				children: /* @__PURE__ */ (0, G.jsx)("div", {
					className: v,
					children: /* @__PURE__ */ (0, G.jsx)(f, {})
				})
			}),
			l.data?.organizable !== void 0 && /* @__PURE__ */ (0, G.jsx)("div", {
				hidden: o !== "organize",
				children: /* @__PURE__ */ (0, G.jsx)(pe, {
					tasks: h,
					writable: m && l.data.organizable
				})
			}),
			/* @__PURE__ */ (0, G.jsxs)("section", {
				"aria-label": E("queueTitle"),
				className: v,
				children: [
					/* @__PURE__ */ (0, G.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, G.jsx)("div", {
							className: "inline-grid w-full min-w-0 grid-cols-3 items-center gap-1 sm:flex sm:w-auto sm:flex-wrap",
							children: Z.map((t) => /* @__PURE__ */ (0, G.jsxs)(n, {
								size: "small",
								variant: e === t ? "primary" : "ghost",
								className: e === t ? "" : "bg-transparent text-text-secondary hover:bg-background-tertiary-default",
								"aria-label": E(t),
								"aria-pressed": e === t,
								onClick: () => r(t),
								children: [
									E(t),
									" ",
									/* @__PURE__ */ (0, G.jsx)("span", {
										className: "ml-1 tabular-nums opacity-75",
										children: S.filter((e) => Q(e, t)).length
									})
								]
							}, t))
						}), /* @__PURE__ */ (0, G.jsxs)("label", {
							className: "flex h-9 w-full items-center gap-2 rounded-lg border border-separator-border px-3 text-text-secondary focus-within:ring-2 focus-within:ring-border-focus-ring sm:w-64",
							children: [/* @__PURE__ */ (0, G.jsx)(D, {
								size: 16,
								"aria-hidden": !0
							}), /* @__PURE__ */ (0, G.jsx)("input", {
								type: "search",
								className: "min-w-0 flex-1 bg-transparent text-body-2-regular outline-none",
								value: i,
								"aria-label": E("queueFilter"),
								placeholder: E("queueFilter"),
								onChange: (e) => a(e.target.value)
							})]
						})]
					}),
					d.isPending && /* @__PURE__ */ (0, G.jsx)("p", {
						role: "status",
						className: "text-body-2-regular text-text-tertiary",
						children: E("queueLoading")
					}),
					d.hasNextPage && /* @__PURE__ */ (0, G.jsx)("p", {
						className: "text-body-2-regular text-text-tertiary",
						children: E("queuePartial")
					}),
					/* @__PURE__ */ (0, G.jsxs)("div", {
						className: "min-w-0",
						children: [C.map((e) => e.task ? /* @__PURE__ */ (0, G.jsx)(ge, {
							task: e.task,
							writable: m
						}, "task-" + e.task.id) : /* @__PURE__ */ (0, G.jsx)(c, {
							value: e.intent,
							writable: m,
							destination: l.data?.downloaders.find((t) => t.id === e.intent.downloader_id)?.label
						}, "intent-" + e.intent.intent_id)), p && !C.length && !d.error && /* @__PURE__ */ (0, G.jsxs)("div", {
							role: "status",
							className: "flex flex-col items-center gap-3 py-10 text-text-secondary",
							children: [
								/* @__PURE__ */ (0, G.jsx)(I, {
									"aria-hidden": !0,
									size: 28
								}),
								E(g.length || d.hasNextPage ? "queueEmpty" : "noTasks"),
								(i || e !== "queueAll") && /* @__PURE__ */ (0, G.jsx)(n, {
									size: "small",
									variant: "secondary",
									onClick: () => {
										a(""), r("queueAll");
									},
									children: E("queueClear")
								})
							]
						})]
					}),
					d.hasNextPage && /* @__PURE__ */ (0, G.jsx)(n, {
						size: "small",
						variant: "secondary",
						disabled: d.isFetching,
						onClick: () => d.fetchNextPage(),
						children: E("more")
					}),
					p?.as_of && /* @__PURE__ */ (0, G.jsxs)("span", {
						className: "text-body-2-regular text-text-tertiary",
						children: [
							E("observed"),
							" ",
							b(p.as_of)
						]
					})
				]
			}),
			m && l.data?.configurable && /* @__PURE__ */ (0, G.jsx)(ce, { clients: l.data.downloaders })
		]
	});
}
// src/react/activity/downloads-page.tsx
function ve() {
	return /* @__PURE__ */ (0, G.jsxs)(e, { children: [/* @__PURE__ */ (0, G.jsx)(_e, {}), /* @__PURE__ */ (0, G.jsx)(s, {})] });
}
export { ve as DownloadsPage };

//# debugId=387cda06-2d28-4eb5-af38-d847583b4792