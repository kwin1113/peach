(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "1fb43467-d6e3-40b6-9dce-caaac0a3e04c", e._sentryDebugIdIdentifier = "sentry-dbid-1fb43467-d6e3-40b6-9dce-caaac0a3e04c");
	} catch {}
})();
import { Page as e } from "./peach-app.page-QAncjzM1.js";
import { API as t, Button as n, CATALOG_VISIBILITY_QUERIES as r, Checkbox as i, Chip as a, Choice as o, DownloadsPanel as s, IntentRow as c, OV as l, Problem as u, PtLineage as d, PtSearch as f, Rt as p, States as m, V1ApiError as h, __toESM as g, block as _, card as v, dZ as y, date as b, enc as x, fmtSize as S, gB as C, label as w, note as T, pt as E, pv as D, queryClient as O, refreshPt as k, requestKey as A, require_jsx_runtime as j, require_react as ee, row as M, s7 as N, stack as P, u1 as F, useAction$1 as I, useInfiniteQuery as te, useQuery as L, useRead as R, useReplacement as ne, v1Get as z, v1Send as B, write as V, xs as re } from "./peach-app.js";
// src/react/pt/imports/confirmation.tsx
var H = /* @__PURE__ */ g(ee(), 1), U = j(), ie = {
	adopted_observe: "importObserve",
	adopted_index: "importIndex",
	adopted_manage: "importManage"
}, ae = [
	"start",
	"stop",
	"verify",
	"remove_keep_files"
];
function W(e) {
	let [, t] = (0, H.useState)(0), n = e ? Date.parse(e) : 1e400;
	return (0, H.useEffect)(() => {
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
	return /* @__PURE__ */ (0, U.jsxs)("section", {
		role: "alert",
		className: _,
		children: [
			/* @__PURE__ */ (0, U.jsxs)("strong", { children: [
				r,
				" · ",
				E("importReview")
			] }),
			/* @__PURE__ */ (0, U.jsx)("p", { children: E("importScopeCount", {
				observe: i.observe,
				index: i.index,
				manage: i.manage
			}) }),
			t.map((e) => /* @__PURE__ */ (0, U.jsxs)("p", { children: [
				n(e.candidate_id),
				" · ",
				w(e.ownership),
				e.actions?.map((e) => " · " + w(e))
			] }, e.candidate_id)),
			!!i.shared_files.length && /* @__PURE__ */ (0, U.jsxs)("p", { children: [
				E("importShared"),
				" · ",
				i.shared_files.join(" · ")
			] }),
			!!i.affected_tasks.length && /* @__PURE__ */ (0, U.jsxs)("p", { children: [
				E("importAffected"),
				" · ",
				i.affected_tasks.join(" · ")
			] }),
			/* @__PURE__ */ (0, U.jsxs)("span", {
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
function ce({ operation: e, title: r, reset: i }) {
	let a = L({
		queryKey: ["pt-operation", e],
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: n }) => z(t + "operations/" + x(e), n),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 2e3 : !1
	}), o = a.data, s = !!o && [
		"succeeded",
		"failed",
		"partial",
		"cancelled"
	].includes(o.state);
	return (0, H.useEffect)(() => {
		s && k();
	}, [s]), /* @__PURE__ */ (0, U.jsxs)("section", {
		className: _,
		role: "status",
		children: [
			/* @__PURE__ */ (0, U.jsxs)("strong", { children: [
				E("importReceipt"),
				" · ",
				w(o?.state || "pending")
			] }),
			/* @__PURE__ */ (0, U.jsx)(u, {
				error: a.error,
				retry: a.refetch
			}),
			o?.reason && /* @__PURE__ */ (0, U.jsx)("p", { children: w(o.reason) }),
			o?.results.map((e) => /* @__PURE__ */ (0, U.jsxs)("p", { children: [
				r(e.candidate_id),
				" · ",
				w(e.state),
				" · ",
				w(e.ownership),
				e.task_id && " · " + E("task") + " #" + e.task_id,
				e.reason && " · " + w(e.reason)
			] }, e.candidate_id)),
			o?.results.some((e) => e.ownership === "adopted_index" && e.state === "succeeded") && /* @__PURE__ */ (0, U.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: E("importStabilizing")
			}),
			/* @__PURE__ */ (0, U.jsxs)("div", {
				className: M,
				children: [s && /* @__PURE__ */ (0, U.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: i,
					children: E("importAgain")
				}), o?.state === "unknown" && /* @__PURE__ */ (0, U.jsx)(n, {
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
function le({ data: e, client: t, value: n, change: r, disabled: a }) {
	let s = e.candidate_id, c = Object.entries(ie).filter(([t]) => e.allowed_ownership.includes(t)).map(([e, t]) => ({
		id: e,
		label: E(t)
	})), l = n?.actions || [];
	return /* @__PURE__ */ (0, U.jsxs)("article", {
		className: _,
		children: [
			/* @__PURE__ */ (0, U.jsx)(i, {
				isSelected: !!n,
				isDisabled: a || !e.allowed_ownership.includes("adopted_observe"),
				onChange: (e) => r(e ? {
					candidate_id: s,
					ownership: "adopted_observe"
				} : void 0),
				children: e.title || s
			}),
			/* @__PURE__ */ (0, U.jsxs)("p", {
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
			!!e.conflicts.length && /* @__PURE__ */ (0, U.jsx)("strong", { children: e.conflicts.map((e) => w(e)).join(" · ") }),
			!!e.shared_files.length && /* @__PURE__ */ (0, U.jsxs)("p", { children: [
				E("importShared"),
				" · ",
				e.shared_files.join(" · ")
			] }),
			!!e.affected_tasks.length && /* @__PURE__ */ (0, U.jsxs)("p", { children: [
				E("importAffected"),
				" · ",
				e.affected_tasks.join(" · ")
			] }),
			!!e.files.length && /* @__PURE__ */ (0, U.jsxs)("details", { children: [/* @__PURE__ */ (0, U.jsxs)("summary", {
				className: "cursor-pointer",
				children: [
					E("files"),
					" · ",
					e.files.length
				]
			}), e.files.map((e) => /* @__PURE__ */ (0, U.jsxs)("p", {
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
			n && /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [
				/* @__PURE__ */ (0, U.jsx)(o, {
					name: "importScope",
					value: n.ownership,
					options: c,
					disabled: a || c.length < 2,
					select: (e) => r({
						candidate_id: s,
						ownership: e
					})
				}),
				n.ownership === "adopted_index" && /* @__PURE__ */ (0, U.jsx)("p", {
					className: "text-body-2-regular text-text-tertiary",
					children: E("importIndexHelp")
				}),
				n.ownership === "adopted_manage" && /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [/* @__PURE__ */ (0, U.jsx)("p", {
					className: "text-body-2-regular text-text-tertiary",
					children: E("importManageHelp")
				}), /* @__PURE__ */ (0, U.jsx)("div", {
					className: "flex min-w-0 flex-wrap items-center gap-2",
					children: ae.filter((t) => e.allowed_actions.includes(t)).map((e) => /* @__PURE__ */ (0, U.jsx)(i, {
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
function ue({ client: e }) {
	let [r, a] = (0, H.useState)([]), [o, s] = (0, H.useState)(), [c, l] = (0, H.useState)([]), [d, f] = (0, H.useState)(), [p, m] = (0, H.useState)(""), [g, v] = (0, H.useState)(""), [y, S] = (0, H.useState)(), C = I(), w = W(o?.expires_at), T = W(d?.expires_at), D = c.length > 0 && c.every((e) => e.ownership !== "adopted_manage" || e.actions?.length), O = (e) => o?.items.find((t) => t.candidate_id === e)?.title || e, k = () => {
		s(void 0), l([]), f(void 0), m(""), v(""), S(void 0);
	}, j = () => C.run(async () => {
		k(), s(await B(t + "imports/preview", {
			downloader_id: e.id,
			mapping_ids: r
		}));
	}), ee = () => C.run(async () => {
		if (!o?.next_cursor) return;
		let e = await z(t + "imports/" + x(o.preview_id) + "?cursor=" + x(o.next_cursor));
		e.preview_id !== o.preview_id || e.revision !== o.revision ? (k(), m("importMismatch")) : s({
			...e,
			items: [...o.items, ...e.items]
		});
	}), N = () => C.run(async () => {
		if (!o || !D || !(Date.parse(o.expires_at) > Date.now())) return;
		f(void 0), m("");
		let e = await B(t + "imports/" + x(o.preview_id) + "/confirmation", {
			choices: c,
			expected_revision: o.revision
		});
		if (!(Date.parse(e.expires_at) > Date.now())) return m("PREVIEW_EXPIRED");
		if (!oe(c, e)) return m("importMismatch");
		f(e);
	}), P = (e) => C.run(async () => {
		f(void 0);
		try {
			let t = await V("imports/confirm", e);
			S(void 0), v(t.operation_id);
		} catch (t) {
			throw !(t instanceof h) || t.status >= 500 ? S(e) : k(), t;
		}
	});
	return g ? /* @__PURE__ */ (0, U.jsx)(ce, {
		operation: g,
		title: O,
		reset: k
	}) : y ? /* @__PURE__ */ (0, U.jsxs)("div", {
		role: "alert",
		className: _,
		children: [
			E("importReplay"),
			/* @__PURE__ */ (0, U.jsx)(n, {
				size: "small",
				variant: "secondary",
				disabled: C.busy,
				onClick: () => P(y),
				children: E("retryOriginal")
			}),
			/* @__PURE__ */ (0, U.jsx)(u, { error: C.error })
		]
	}) : /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [
		/* @__PURE__ */ (0, U.jsxs)("div", {
			className: M,
			children: [e.mappings.map((e) => /* @__PURE__ */ (0, U.jsx)(i, {
				isSelected: r.includes(e.id),
				isDisabled: C.busy,
				onChange: (t) => {
					k(), a(t ? [...r, e.id] : r.filter((t) => t !== e.id));
				},
				children: e.label
			}, e.id)), /* @__PURE__ */ (0, U.jsx)(n, {
				variant: "secondary",
				size: "small",
				disabled: C.busy || !r.length,
				onClick: j,
				children: E("importRead")
			})]
		}),
		/* @__PURE__ */ (0, U.jsx)(u, { error: C.error }),
		(p || w || T) && /* @__PURE__ */ (0, U.jsx)("p", {
			role: "alert",
			children: E(p || "PREVIEW_EXPIRED")
		}),
		o && !w && /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [
			/* @__PURE__ */ (0, U.jsxs)("p", { children: [
				E("importCount", o.counts),
				" · ",
				E("validUntil"),
				" ",
				b(o.expires_at)
			] }),
			!o.items.length && /* @__PURE__ */ (0, U.jsx)("p", { children: E("importNone") }),
			o.items.map((t) => /* @__PURE__ */ (0, U.jsx)(le, {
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
			/* @__PURE__ */ (0, U.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [
					o.next_cursor && /* @__PURE__ */ (0, U.jsx)(n, {
						size: "small",
						variant: "secondary",
						disabled: C.busy,
						onClick: ee,
						children: E("more")
					}),
					/* @__PURE__ */ (0, U.jsx)("strong", { children: E("importSelected", { total: c.length }) }),
					(!d || T) && /* @__PURE__ */ (0, U.jsx)(n, {
						size: "small",
						disabled: C.busy || !D,
						onClick: N,
						children: E("importCheck")
					})
				]
			}),
			d && !T && /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [/* @__PURE__ */ (0, U.jsx)(se, {
				ticket: d,
				choices: c,
				title: O,
				client: e.label
			}), /* @__PURE__ */ (0, U.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, U.jsx)(n, {
					size: "small",
					disabled: C.busy || !D,
					onClick: () => {
						if (!(Math.min(Date.parse(d.expires_at), Date.parse(o.expires_at)) > Date.now())) f(void 0), m("PREVIEW_EXPIRED");
						else return P({
							preview_id: o.preview_id,
							expected_revision: o.revision,
							choices: c,
							confirmation_id: d.confirmation_id,
							idempotency_key: A()
						});
					},
					children: E("importConfirm")
				}), /* @__PURE__ */ (0, U.jsx)(n, {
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
function de({ clients: e }) {
	let [t, r] = (0, H.useState)(!1), [i, a] = (0, H.useState)(""), s = e.filter((e) => e.enabled && e.mappings.length), c = s.find((e) => e.id === i) || s[0];
	return /* @__PURE__ */ (0, U.jsxs)("section", {
		className: _,
		children: [/* @__PURE__ */ (0, U.jsx)("div", {
			className: M,
			children: /* @__PURE__ */ (0, U.jsx)(n, {
				variant: "secondary",
				size: "small",
				"aria-expanded": t,
				onClick: () => r(!t),
				children: E(t ? "collapse" : "importExisting")
			})
		}), t && /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [/* @__PURE__ */ (0, U.jsx)("p", {
			className: "text-body-2-regular text-text-tertiary",
			children: E("importExplain")
		}), c ? /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [/* @__PURE__ */ (0, U.jsx)(o, {
			name: "client",
			value: c.id,
			options: s,
			select: a
		}), /* @__PURE__ */ (0, U.jsx)(ue, { client: c }, [
			c.id,
			c.generation,
			...c.mappings.map((e) => e.id)
		].join(":"))] }) : /* @__PURE__ */ (0, U.jsx)("p", { children: E("noClient") })] })]
	});
}
// src/react/pt/organize/command.tsx
function fe() {
	let [e, i] = (0, H.useState)(""), [a, o] = (0, H.useState)(!1), s = I(), c = L({
		queryKey: ["pt-operation", e],
		enabled: !!e,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: n }) => z(t + "operations/" + x(e), n),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 3e3 : !1
	}), l = c.data, d = l && ![
		"pending",
		"running",
		"unknown"
	].includes(l.state), f = s.busy || a || !!e && !d;
	return (0, H.useEffect)(() => {
		if (e && d) {
			k();
			for (let e of ["item", ...r]) O.invalidateQueries({ queryKey: [e] });
		}
	}, [e, d]), {
		submit: (e, t) => s.run(async () => {
			if (!f) {
				i("");
				try {
					let n = await V("organization/" + e, {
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
		feedback: /* @__PURE__ */ (0, U.jsxs)("div", {
			className: P,
			role: "status",
			children: [
				l && /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [
					/* @__PURE__ */ (0, U.jsxs)("strong", { children: [
						E("planProgress"),
						" · ",
						w(l.state),
						" ",
						l.progress != null && Math.round(l.progress * 100) + "%"
					] }),
					l.reason && /* @__PURE__ */ (0, U.jsx)("span", { children: w(l.reason) }),
					l.results.map((e, t) => /* @__PURE__ */ (0, U.jsxs)("p", { children: [
						e.plan_id,
						" · ",
						w(e.organization_state),
						" ",
						e.reason && w(e.reason)
					] }, t))
				] }),
				/* @__PURE__ */ (0, U.jsx)(u, { error: s.error || c.error }),
				(a || l?.state === "unknown" || c.error) && /* @__PURE__ */ (0, U.jsxs)("div", {
					className: "flex min-w-0 flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, U.jsx)("span", { children: E("planUnknown") }), /* @__PURE__ */ (0, U.jsx)(n, {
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
function G({ plan: e }) {
	return /* @__PURE__ */ (0, U.jsxs)("div", {
		className: P,
		children: [
			/* @__PURE__ */ (0, U.jsxs)("strong", { children: [
				w(e.strategy),
				" · ",
				E("spaceRequired"),
				" ",
				S(e.required_bytes)
			] }),
			e.conflicts.length > 0 && /* @__PURE__ */ (0, U.jsxs)("div", {
				role: "alert",
				children: [/* @__PURE__ */ (0, U.jsx)("p", { children: E("planConflict") }), e.conflicts.map((e, t) => /* @__PURE__ */ (0, U.jsxs)("p", { children: [
					w(e.reason),
					" ",
					e.target_rel_path
				] }, t))]
			}),
			e.items.map((e) => /* @__PURE__ */ (0, U.jsxs)("div", { children: [/* @__PURE__ */ (0, U.jsxs)("span", {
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
			}), /* @__PURE__ */ (0, U.jsxs)("p", { children: [
				e.source_rel_path,
				" → ",
				e.target_rel_path
			] })] }, e.target_rel_path + e.file_index))
		]
	});
}
function K({ task: e, apply: t, previous: r }) {
	let a = I(), [o, s] = (0, H.useState)(), [c, l] = (0, H.useState)(!1), d = o?.confirmation_expires_at && Math.min(Date.parse(o.confirmation_expires_at), Date.parse(o.expires_at));
	(0, H.useEffect)(() => {
		if (!d) return;
		let e = setTimeout(() => l(!0), Math.max(0, d - Date.now()));
		return () => clearTimeout(e);
	}, [d]);
	let f = (e.files || []).filter((e) => e.remote_index != null && !e.is_padding && (e.kind === "video" || e.kind === "subtitle")), [p, m] = (0, H.useState)(() => r ? f.filter((e) => !r.items.some((t) => t.remote_index === e.remote_index)).map((e) => e.remote_index) : []), h = f.filter((e) => !p.includes(e.remote_index)), g = h.some((e) => e.kind === "video") && !e.files?.some((e) => e.kind === "video" && !h.includes(e));
	return /* @__PURE__ */ (0, U.jsxs)("section", {
		className: _,
		children: [
			/* @__PURE__ */ (0, U.jsxs)("strong", { children: [
				E("sourceFiles"),
				" · ",
				w(e.mapping_mode)
			] }),
			f.map((e) => /* @__PURE__ */ (0, U.jsx)(i, {
				isDisabled: a.busy,
				isSelected: !p.includes(e.remote_index),
				onChange: (t) => {
					s(void 0), m(t ? p.filter((t) => t !== e.remote_index) : [...p, e.remote_index]);
				},
				children: e.source_rel_path
			}, e.remote_index)),
			!g && /* @__PURE__ */ (0, U.jsx)("p", {
				role: "alert",
				children: E("allParts")
			}),
			a.busy && /* @__PURE__ */ (0, U.jsx)("p", {
				role: "status",
				children: E("planPreparing")
			}),
			/* @__PURE__ */ (0, U.jsx)("div", {
				className: M,
				children: /* @__PURE__ */ (0, U.jsx)(n, {
					size: "small",
					variant: "secondary",
					disabled: a.busy || !g,
					onClick: () => a.run(async () => {
						s(void 0);
						let t = await V("organization/preview", {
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
			/* @__PURE__ */ (0, U.jsx)(u, { error: a.error }),
			o && /* @__PURE__ */ (0, U.jsx)(G, { plan: o }),
			o?.confirmation_id && d && !o.conflict_count && !o.conflicts.length && (c ? /* @__PURE__ */ (0, U.jsx)("p", {
				role: "alert",
				children: E("planExpired")
			}) : /* @__PURE__ */ (0, U.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, U.jsx)(n, {
					size: "small",
					disabled: a.busy,
					onClick: () => {
						Date.now() >= d ? l(!0) : (s(void 0), t(o));
					},
					children: E("applyPlan")
				}), /* @__PURE__ */ (0, U.jsxs)("span", {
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
function q(e) {
	return e.ownership !== "adopted_observe" && !e.stale && e.download_state === "completed" && e.asset_ids.length && e.mapping_id && ["hardlink", "copy"].includes(e.mapping_mode || "");
}
function pe({ plan: e, revert: t }) {
	let [r, i] = (0, H.useState)(!1);
	return r ? /* @__PURE__ */ (0, U.jsxs)("section", {
		className: _,
		children: [
			/* @__PURE__ */ (0, U.jsx)("p", { children: E("revertHelp") }),
			e.items.map((e) => /* @__PURE__ */ (0, U.jsxs)("p", { children: [
				E(e.created_here ? "removeDerived" : "keepDerived"),
				" · ",
				e.target_rel_path
			] }, e.target_rel_path + e.file_index)),
			/* @__PURE__ */ (0, U.jsxs)("div", {
				className: M,
				children: [/* @__PURE__ */ (0, U.jsx)(n, {
					size: "small",
					variant: "danger",
					onClick: () => {
						i(!1), t(e);
					},
					children: E("confirmRevert")
				}), /* @__PURE__ */ (0, U.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: () => i(!1),
					children: E("back")
				})]
			})
		]
	}) : /* @__PURE__ */ (0, U.jsx)("div", {
		className: M,
		children: /* @__PURE__ */ (0, U.jsx)(n, {
			size: "small",
			variant: "secondary",
			onClick: () => i(!0),
			children: E(e.revert_phase === "cleanup" ? "resumeRevert" : "revert")
		})
	});
}
function me({ id: e, writable: t, apply: n, revert: r }) {
	let i = R("organization/plans/" + x(e), 1e4), a = i.data, o = t && a && !a.revert_phase && [
		"failed",
		"conflict",
		"planned"
	].includes(a.organization_state), s = R(o ? "tasks/" + x(a.client_task_id) : "", 1e4), c = s.data;
	return /* @__PURE__ */ (0, U.jsxs)("div", {
		className: P,
		children: [
			/* @__PURE__ */ (0, U.jsx)(u, { error: i.error || s.error }),
			a && /* @__PURE__ */ (0, U.jsx)(G, { plan: a }),
			t && a && !i.error && (a.revertible || a.revert_phase === "cleanup") && /* @__PURE__ */ (0, U.jsx)(pe, {
				plan: a,
				revert: r
			}, a.revision),
			o && c && !s.error && !i.error && (q(c) && c.mapping_id === a.mapping_id && c.mapping_mode === a.strategy ? /* @__PURE__ */ (0, U.jsx)(K, {
				task: c,
				previous: a,
				apply: n
			}, e + ":" + a.revision) : /* @__PURE__ */ (0, U.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: E("planChanged")
			}))
		]
	});
}
function he({ writable: e, apply: r, revert: i }) {
	let [a, o] = (0, H.useState)(""), s = te({
		queryKey: ["pt", "organization/plans"],
		initialPageParam: "",
		gcTime: 0,
		retry: !1,
		refetchInterval: 15e3,
		queryFn: ({ pageParam: e, signal: n }) => z(t + "organization/plans" + (e ? "?cursor=" + x(e) : ""), n),
		getNextPageParam: (e) => e.next_cursor || void 0
	}), c = s.data?.pages.flatMap((e) => e.items);
	return /* @__PURE__ */ (0, U.jsxs)("div", {
		className: _,
		children: [
			/* @__PURE__ */ (0, U.jsx)("strong", { children: E("plans") }),
			/* @__PURE__ */ (0, U.jsx)(u, {
				error: s.error,
				retry: s.refetch
			}),
			c?.length === 0 && /* @__PURE__ */ (0, U.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: E("planEmpty")
			}),
			c?.map((t) => /* @__PURE__ */ (0, U.jsxs)("article", {
				className: _,
				children: [/* @__PURE__ */ (0, U.jsxs)("div", {
					className: M,
					children: [
						/* @__PURE__ */ (0, U.jsxs)("strong", { children: [
							E("task"),
							" ",
							t.client_task_id,
							" · ",
							w(t.strategy),
							" · ",
							w(t.organization_state)
						] }),
						t.conflict_count > 0 && /* @__PURE__ */ (0, U.jsx)("span", { children: E("planCount", { total: t.conflict_count }) }),
						/* @__PURE__ */ (0, U.jsx)("span", {
							className: T,
							children: b(t.updated_at)
						}),
						/* @__PURE__ */ (0, U.jsx)(n, {
							size: "small",
							variant: "secondary",
							"aria-expanded": t.plan_id === a,
							onClick: () => o(t.plan_id === a ? "" : t.plan_id),
							children: E(t.plan_id === a ? "collapse" : "viewPlan")
						})
					]
				}), t.plan_id === a && /* @__PURE__ */ (0, U.jsx)(me, {
					id: a,
					writable: e && !s.error,
					apply: r,
					revert: i
				})]
			}, t.plan_id)),
			s.hasNextPage && /* @__PURE__ */ (0, U.jsx)(n, {
				size: "small",
				variant: "secondary",
				disabled: s.isFetching,
				onClick: () => s.fetchNextPage(),
				children: E("more")
			})
		]
	});
}
function ge({ tasks: e, writable: t }) {
	let r = fe(), [i, a] = (0, H.useState)(!1), [s, c] = (0, H.useState)(""), l = (e) => {
		a(!1), r.submit("apply", {
			plan_id: e.plan_id,
			confirmation_id: e.confirmation_id,
			expected_revision: e.revision
		});
	}, d = e.filter(q).map((e) => ({
		id: e.id,
		label: e.title + " · " + e.downloader_label
	})), f = s || (d.length === 1 ? d[0].id : ""), p = R(t && i && f ? "tasks/" + x(f) : "", 1e4), m = p.data;
	return /* @__PURE__ */ (0, U.jsxs)("aside", {
		className: v,
		children: [
			/* @__PURE__ */ (0, U.jsx)("h2", {
				className: "text-title-2-medium text-text-primary",
				children: E("organization")
			}),
			/* @__PURE__ */ (0, U.jsx)("p", {
				className: T,
				children: E("organizationHelp")
			}),
			r.feedback,
			!t && /* @__PURE__ */ (0, U.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: E("planSetup")
			}),
			t && !r.blocked && (d.length ? /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [/* @__PURE__ */ (0, U.jsx)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: /* @__PURE__ */ (0, U.jsx)(n, {
					size: "small",
					variant: "secondary",
					"aria-expanded": i,
					onClick: () => a(!i),
					children: E(i ? "collapse" : "newPlan")
				})
			}), i && /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [
				/* @__PURE__ */ (0, U.jsx)(o, {
					name: "task",
					options: d,
					value: f,
					select: c
				}),
				/* @__PURE__ */ (0, U.jsx)(u, {
					error: p.error,
					retry: p.refetch
				}),
				m && !p.error && q(m) && /* @__PURE__ */ (0, U.jsx)(K, {
					task: m,
					apply: l
				}, m.id + ":" + m.mapping_id)
			] })] }) : /* @__PURE__ */ (0, U.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: E("planSetup")
			})),
			/* @__PURE__ */ (0, U.jsx)(he, {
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
var J = ["remove_keep_files", "release_control"], _e = [
	"start",
	"stop",
	"verify",
	...J
];
function ve({ task: e }) {
	let [r, i] = (0, H.useState)(), [a, o] = (0, H.useState)(""), [s, c] = (0, H.useState)(!1), l = I(), d = "tasks/" + x(e.id), f = L({
		queryKey: ["pt-operation", a],
		enabled: !!a,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: e }) => z(t + "operations/" + x(a), e),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 3e3 : !1
	}), p = f.data?.state;
	(0, H.useEffect)(() => {
		p && !["pending", "running"].includes(p) && k();
	}, [p]), (0, H.useEffect)(() => {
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
		if (!r && J.includes(n)) {
			let r = await B(t + d + "/preview", a);
			if (n === "release_control" && r.impact.remote_change) return;
			i({
				...r,
				action: n,
				revision: e.revision
			});
		} else if (i(void 0), !r || r.impact.keep_files && r.revision === e.revision && Date.parse(r.expires_at) > Date.now()) {
			o("");
			try {
				let e = await V(d + "/actions", {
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
	return /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [
		r ? /* @__PURE__ */ (0, U.jsxs)("div", {
			className: _,
			children: [
				/* @__PURE__ */ (0, U.jsxs)("strong", { children: [
					E(r.action),
					" · ",
					r.impact.downloader_label
				] }),
				/* @__PURE__ */ (0, U.jsx)("span", { children: E(r.impact.remote_change ? "remoteImpact" : "localImpact", {
					files: r.impact.file_count,
					assets: r.impact.asset_ids.length
				}) }),
				/* @__PURE__ */ (0, U.jsxs)("span", {
					className: T,
					children: [
						E("validUntil"),
						" ",
						b(r.expires_at)
					]
				}),
				/* @__PURE__ */ (0, U.jsxs)("div", {
					className: M,
					children: [/* @__PURE__ */ (0, U.jsx)(n, {
						size: "small",
						variant: "danger",
						disabled: m || !r.impact.keep_files,
						onClick: () => g(r.action, r),
						children: E("confirmAction")
					}), /* @__PURE__ */ (0, U.jsx)(n, {
						size: "small",
						variant: "secondary",
						disabled: l.busy,
						onClick: () => i(void 0),
						children: E("back")
					})]
				})
			]
		}) : /* @__PURE__ */ (0, U.jsx)("div", {
			className: M,
			children: _e.filter((t) => e.allowed_actions.includes(t) && (e.ownership !== "adopted_index" || t === "release_control")).map((e) => /* @__PURE__ */ (0, U.jsx)(n, {
				size: "small",
				variant: "secondary",
				disabled: m,
				onClick: () => g(e),
				children: E(e)
			}, e))
		}),
		a && /* @__PURE__ */ (0, U.jsxs)("div", {
			role: "status",
			className: "flex min-w-0 flex-wrap items-center gap-2",
			children: [
				E("result"),
				" · ",
				w(p || "pending"),
				" ",
				f.data?.reason && w(f.data.reason),
				(p === "unknown" || f.error) && /* @__PURE__ */ (0, U.jsx)(n, {
					size: "small",
					variant: "secondary",
					onClick: () => f.refetch(),
					children: E("reconcile")
				})
			]
		}),
		s && /* @__PURE__ */ (0, U.jsx)("div", {
			role: "alert",
			children: E("uncertain")
		}),
		/* @__PURE__ */ (0, U.jsx)(u, { error: l.error || f.error })
	] });
}
function Y(e) {
	return !e.removed && !e.stale && !e.switch_state && (e.rotation?.streak ?? 0) >= 3 && ["downloading", "pending"].includes(e.download_state) && !e.download_bps;
}
var X = [
	"queueAll",
	"queueActive",
	"queueWaiting",
	"queuePaused",
	"queueDone",
	"queueIssues"
];
function Z(e, t) {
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
		case "queueIssues": return Y(n) || n.stale && !n.syncing || ["error", "unknown"].includes(n.download_state) || ["conflict", "failed"].includes(n.organization_state) || n.seeding_state === "tracker_error" || n.metadata_state === "failed";
	}
}
function ye(e) {
	if (e.task?.removed) return X.length;
	let t = [
		"queueActive",
		"queueIssues",
		"queueWaiting",
		"queuePaused",
		"queueDone"
	].findIndex((t) => Z(e, t));
	return t < 0 ? X.length - 1 : t;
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
function be(e) {
	return e < 60 ? E("etaSeconds", { value: e }) : e < 3600 ? E("etaMinutes", { value: Math.floor(e / 60) }) : e < 86400 ? E("etaHours", {
		value: Math.floor(e / 3600),
		minutes: Math.floor(e / 60) % 60
	}) : E("etaDays", {
		value: Math.floor(e / 86400),
		hours: Math.floor(e / 3600) % 24
	});
}
function xe({ task: e }) {
	let t = !e.stale && e.download_state === "downloading" ? e.download_bps : null;
	return !e.size_bytes && t == null ? null : /* @__PURE__ */ (0, U.jsxs)("div", {
		className: "mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-caption-1-regular tabular-nums text-text-secondary md:ml-12",
		children: [
			t != null && /* @__PURE__ */ (0, U.jsxs)("span", {
				className: "font-medium text-text-primary",
				children: [Q(t), "/s"]
			}),
			!!e.size_bytes && /* @__PURE__ */ (0, U.jsx)("span", { children: Q(e.size_bytes) }),
			t != null && t > 0 && e.eta_seconds != null && e.eta_seconds > 0 && /* @__PURE__ */ (0, U.jsx)("span", { children: be(e.eta_seconds) })
		]
	});
}
function Se({ task: e, writable: t }) {
	let [r, i] = (0, H.useState)(), o = !!(t && e.replacement && !e.stale && !e.removed && e.library_id && e.mapping_id && e.downloader_id && e.ownership === "peach_managed" && !e.asset_ids.length && e.allowed_actions.includes("remove_keep_files") && [
		"pending",
		"downloading",
		"paused",
		"error"
	].includes(e.download_state)), s = ne(e, o), c = R(r ? "tasks/" + x(e.id) : "", 1e4), f = e.download_state === "completed", h = Z({ task: e }, "queueActive"), g = Z({ task: e }, "queueIssues"), _ = e.progress == null ? null : Math.min(f ? 100 : 99.9, Math.max(0, Math.round(e.progress * 1e3) / 10)), v = g ? p : f ? N : h ? F : e.download_state === "paused" ? l : C, y = g ? "bg-status-rose-background text-status-rose-text" : f ? "bg-status-lime-background text-status-lime-text" : h ? "bg-status-blue-background text-status-blue-text" : "bg-background-secondary-default text-text-secondary", S = e.title || e.id, T = e.playable && !e.hidden && e.asset_ids.length === 1 ? "/assets/" + e.asset_ids[0] : void 0;
	return /* @__PURE__ */ (0, U.jsxs)("article", {
		className: "min-w-0 border-t border-separator-border py-4",
		"aria-label": S,
		children: [
			/* @__PURE__ */ (0, U.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2",
				children: [
					/* @__PURE__ */ (0, U.jsx)("span", {
						className: "inline-grid size-9 shrink-0 place-items-center rounded-xl " + y,
						children: /* @__PURE__ */ (0, U.jsx)(v, {
							size: 19,
							"aria-hidden": !0
						})
					}),
					/* @__PURE__ */ (0, U.jsxs)("div", {
						className: "flex min-w-0 flex-1 flex-col gap-1 md:basis-28",
						children: [/* @__PURE__ */ (0, U.jsx)("strong", {
							className: "truncate text-body-1-medium text-text-primary",
							title: S,
							children: T ? /* @__PURE__ */ (0, U.jsx)("a", {
								href: T,
								className: "hover:underline",
								children: S
							}) : S
						}), /* @__PURE__ */ (0, U.jsxs)("span", {
							className: "truncate text-caption-1-regular text-text-secondary",
							children: [
								e.downloader_label,
								e.hidden && " · " + E("hidden"),
								!e.removed && e.stale && " · " + E(e.syncing ? "syncing" : "stale")
							]
						})]
					}),
					/* @__PURE__ */ (0, U.jsxs)("div", {
						className: "order-last flex w-full min-w-0 flex-wrap items-center gap-2 md:order-none md:w-auto",
						children: [/* @__PURE__ */ (0, U.jsx)(a, {
							color: g ? "rose" : f ? "lime" : h ? "blue" : "neutral",
							children: e.removed ? E("taskRemoved") : w(e.download_state)
						}), e.removed ? null : f ? /* @__PURE__ */ (0, U.jsxs)("span", {
							className: "text-caption-1-regular text-text-secondary md:min-w-48",
							children: [
								w(e.seeding_state),
								" · ",
								w(e.organization_state)
							]
						}) : /* @__PURE__ */ (0, U.jsxs)("div", {
							className: "flex min-w-28 flex-1 items-center gap-2 md:w-48",
							children: [/* @__PURE__ */ (0, U.jsx)("div", {
								role: "progressbar",
								"aria-label": S,
								"aria-valuenow": _ ?? void 0,
								className: "h-1.5 flex-1 overflow-hidden rounded-full bg-background-tertiary-default",
								children: _ != null && /* @__PURE__ */ (0, U.jsx)("div", {
									className: "h-full rounded-full " + (g ? "bg-status-rose-text" : "bg-status-blue-text"),
									style: { width: _ + "%" }
								})
							}), /* @__PURE__ */ (0, U.jsx)("span", {
								className: "min-w-12 text-right text-caption-1-semibold tabular-nums",
								children: _ == null ? "—" : _ + "%"
							})]
						})]
					}),
					s.button,
					/* @__PURE__ */ (0, U.jsx)(n, {
						size: "small",
						variant: "ghost",
						className: "bg-transparent text-text-secondary",
						"aria-expanded": !!r,
						onClick: () => i(!r),
						children: E(r ? "collapse" : "queueDetails")
					})
				]
			}),
			!e.removed && /* @__PURE__ */ (0, U.jsx)(xe, { task: e }),
			e.rotation && (e.rotation.count > 0 || (e.rotation.idle_minutes ?? 0) > 0) && /* @__PURE__ */ (0, U.jsxs)("div", {
				className: "mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-1-regular text-text-secondary",
				children: [
					!!e.rotation.count && /* @__PURE__ */ (0, U.jsx)("span", { children: E("rotationCount", { count: e.rotation.count }) }),
					!!e.rotation.idle_minutes && /* @__PURE__ */ (0, U.jsx)("span", { children: E("rotationIdle", { minutes: e.rotation.idle_minutes }) }),
					Y(e) && /* @__PURE__ */ (0, U.jsx)("span", {
						className: "text-status-rose-text",
						children: E("rotationReview", { times: e.rotation.streak })
					})
				]
			}),
			e.switch_state && /* @__PURE__ */ (0, U.jsx)("p", {
				role: "status",
				className: "text-body-2-regular text-text-tertiary",
				children: e.switch_state === "submitted" ? E("switchReview") : E("switchPending", { state: w(e.switch_state) })
			}),
			s.panel,
			r !== void 0 && /* @__PURE__ */ (0, U.jsx)("div", {
				hidden: !r,
				children: /* @__PURE__ */ (0, U.jsxs)("div", {
					className: "mt-3 flex min-w-0 flex-col gap-3 rounded-xl bg-background-secondary-default p-4",
					children: [
						/* @__PURE__ */ (0, U.jsxs)("span", {
							className: "text-body-2-regular text-text-tertiary",
							children: [
								S,
								" · ",
								w(e.ownership)
							]
						}),
						e.rotation?.last_at && /* @__PURE__ */ (0, U.jsx)("span", {
							className: "text-body-2-regular text-text-tertiary",
							children: E("rotationLast", { time: b(e.rotation.last_at) })
						}),
						!e.removed && /* @__PURE__ */ (0, U.jsx)(m, {
							data: {
								...e,
								trackers: c.data?.trackers ?? e.trackers ?? []
							},
							progress: e.progress
						}),
						!e.removed && t && e.ownership !== "adopted_observe" && /* @__PURE__ */ (0, U.jsx)(ve, { task: e }),
						r && /* @__PURE__ */ (0, U.jsxs)(U.Fragment, { children: [
							/* @__PURE__ */ (0, U.jsx)(u, {
								error: c.error,
								retry: c.refetch
							}),
							!!c.data?.files?.length && /* @__PURE__ */ (0, U.jsx)("strong", { children: E("files") }),
							c.data?.files?.map((e) => /* @__PURE__ */ (0, U.jsx)("span", {
								className: "text-body-2-regular text-text-tertiary",
								children: e.source_rel_path
							}, e.file_index)),
							(c.data?.asset_ids || e.asset_ids).map((e) => /* @__PURE__ */ (0, U.jsx)(d, { id: e }, e))
						] })
					]
				})
			})
		]
	});
}
var $ = 30;
function Ce() {
	let [e, t] = (0, H.useState)("queueAll"), [r, i] = (0, H.useState)(""), [a, o] = (0, H.useState)(""), s = R("status", 15e3), [l, d] = (0, H.useState)($), p = R("activity-downloads?view=queue", 5e3), m = p.data, h = !(!s.data?.writable || s.error || p.error), g = m?.client_tasks?.items || [], _ = p.error ? g.map((e) => ({
		...e,
		stale: !0,
		download_bps: null,
		eta_seconds: null,
		rotation: e.rotation && {
			...e.rotation,
			idle_minutes: null
		}
	})) : g, x = [...(m?.pending_intents ?? []).map((e) => ({ intent: e })), ..._.map((e) => ({ task: e }))], S = r.trim().toLowerCase(), C = x.filter(({ task: e, intent: t }) => !S || (e ? [
		e.title,
		e.id,
		e.downloader_label
	] : [
		t.code_key,
		t.target_id,
		s.data?.downloaders.find((e) => e.id === t.downloader_id)?.label
	]).some((e) => e?.toLowerCase().includes(S))).filter((t) => Z(t, e)).sort((e, t) => ye(e) - ye(t) || (e.task && t.task ? Number(e.task.id) - Number(t.task.id) : 0)), T = C.slice(0, l), O = _.filter((e) => !e.removed && !e.stale && e.download_state === "downloading" && e.download_bps != null), A = O.reduce((e, t) => e + (t.download_bps ?? 0), 0), j = (e) => o(a === e ? "" : e);
	return /* @__PURE__ */ (0, U.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, U.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, U.jsxs)("div", {
					className: "flex flex-wrap items-center gap-x-3 gap-y-1",
					children: [/* @__PURE__ */ (0, U.jsx)("h1", {
						className: "text-title-1-medium text-text-primary",
						children: E("queueTitle")
					}), !p.error && O.length > 0 && /* @__PURE__ */ (0, U.jsxs)("span", {
						className: "inline-flex items-center gap-1 text-body-2-medium tabular-nums text-status-blue-text",
						children: [
							/* @__PURE__ */ (0, U.jsx)(F, {
								size: 16,
								"aria-hidden": !0
							}),
							Q(A),
							"/s"
						]
					})]
				}), /* @__PURE__ */ (0, U.jsxs)("div", {
					className: M,
					children: [
						/* @__PURE__ */ (0, U.jsx)(n, {
							size: "small",
							variant: "secondary",
							iconOnly: !0,
							"aria-label": E("queueRefresh"),
							leadingIcon: y,
							disabled: p.isFetching,
							onClick: k
						}),
						s.data?.organizable !== void 0 && /* @__PURE__ */ (0, U.jsx)(n, {
							size: "small",
							variant: "secondary",
							leadingIcon: re,
							"aria-expanded": a === "organize",
							onClick: () => j("organize"),
							children: E("queueOrganize")
						}),
						h && /* @__PURE__ */ (0, U.jsx)(n, {
							size: "small",
							leadingIcon: D,
							"aria-expanded": a === "search",
							onClick: () => j("search"),
							children: E("queueSearch")
						})
					]
				})]
			}),
			_.some((e) => e.rotation?.enabled && !e.removed && ["downloading", "pending"].includes(e.download_state)) && /* @__PURE__ */ (0, U.jsxs)("details", {
				className: "text-body-2-regular text-text-tertiary",
				children: [/* @__PURE__ */ (0, U.jsx)("summary", {
					className: "cursor-pointer text-text-secondary",
					children: E("rotationTitle")
				}), /* @__PURE__ */ (0, U.jsx)("p", {
					className: "mt-1",
					children: E("rotationPolicy")
				})]
			}),
			/* @__PURE__ */ (0, U.jsx)(u, {
				error: p.error || s.error,
				retry: k
			}),
			s.data?.mounts?.filter((e) => e.state !== "online").map((e) => /* @__PURE__ */ (0, U.jsxs)("p", {
				role: "status",
				children: [
					E("mount"),
					" · ",
					e.id,
					" · ",
					w(e.state)
				]
			}, e.id)),
			h && /* @__PURE__ */ (0, U.jsx)("div", {
				hidden: a !== "search",
				children: /* @__PURE__ */ (0, U.jsx)("div", {
					className: v,
					children: /* @__PURE__ */ (0, U.jsx)(f, {})
				})
			}),
			s.data?.organizable !== void 0 && /* @__PURE__ */ (0, U.jsx)("div", {
				hidden: a !== "organize",
				children: /* @__PURE__ */ (0, U.jsx)(ge, {
					tasks: _,
					writable: h && s.data.organizable
				})
			}),
			/* @__PURE__ */ (0, U.jsxs)("section", {
				"aria-label": E("queueTitle"),
				className: v,
				children: [
					/* @__PURE__ */ (0, U.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, U.jsx)("div", {
							className: "inline-grid w-full min-w-0 grid-cols-3 items-center gap-1 sm:flex sm:w-auto sm:flex-wrap",
							children: X.map((r) => /* @__PURE__ */ (0, U.jsxs)(n, {
								size: "small",
								variant: e === r ? "primary" : "ghost",
								className: e === r ? "" : "bg-transparent text-text-secondary hover:bg-background-tertiary-default",
								"aria-label": E(r),
								"aria-pressed": e === r,
								onClick: () => {
									t(r), d($);
								},
								children: [
									E(r),
									" ",
									/* @__PURE__ */ (0, U.jsx)("span", {
										className: "ml-1 tabular-nums opacity-75",
										children: m ? x.filter((e) => Z(e, r)).length : "—"
									})
								]
							}, r))
						}), /* @__PURE__ */ (0, U.jsxs)("label", {
							className: "flex h-9 w-full items-center gap-2 rounded-lg border border-separator-border px-3 text-text-secondary focus-within:ring-2 focus-within:ring-border-focus-ring sm:w-64",
							children: [/* @__PURE__ */ (0, U.jsx)(D, {
								size: 16,
								"aria-hidden": !0
							}), /* @__PURE__ */ (0, U.jsx)("input", {
								type: "search",
								className: "min-w-0 flex-1 bg-transparent text-body-2-regular outline-none",
								value: r,
								"aria-label": E("queueFilter"),
								placeholder: E("queueFilter"),
								onChange: (e) => {
									i(e.target.value), d($);
								}
							})]
						})]
					}),
					p.isPending && /* @__PURE__ */ (0, U.jsx)("p", {
						role: "status",
						className: "text-body-2-regular text-text-tertiary",
						children: E("queueLoading")
					}),
					m && (S || C.length > $) && /* @__PURE__ */ (0, U.jsx)("span", {
						className: "text-body-2-regular text-text-tertiary",
						children: E("queueShown", {
							shown: T.length,
							total: C.length
						})
					}),
					/* @__PURE__ */ (0, U.jsxs)("div", {
						className: "min-w-0",
						children: [T.map((e) => e.task ? /* @__PURE__ */ (0, U.jsx)(Se, {
							task: e.task,
							writable: h
						}, "task-" + e.task.id) : /* @__PURE__ */ (0, U.jsx)(c, {
							value: e.intent,
							writable: h,
							destination: s.data?.downloaders.find((t) => t.id === e.intent.downloader_id)?.label
						}, "intent-" + e.intent.intent_id)), m && !T.length && !p.error && /* @__PURE__ */ (0, U.jsxs)("div", {
							role: "status",
							className: "flex flex-col items-center gap-3 py-10 text-text-secondary",
							children: [
								/* @__PURE__ */ (0, U.jsx)(F, {
									"aria-hidden": !0,
									size: 28
								}),
								E(x.length ? "queueEmpty" : "noTasks"),
								(r || e !== "queueAll") && /* @__PURE__ */ (0, U.jsx)(n, {
									size: "small",
									variant: "secondary",
									onClick: () => {
										i(""), t("queueAll"), d($);
									},
									children: E("queueClear")
								})
							]
						})]
					}),
					T.length < C.length && /* @__PURE__ */ (0, U.jsx)(n, {
						size: "small",
						variant: "secondary",
						onClick: () => d((e) => e + $),
						children: E("more")
					}),
					m?.as_of && /* @__PURE__ */ (0, U.jsxs)("span", {
						className: "text-body-2-regular text-text-tertiary",
						children: [
							E("observed"),
							" ",
							b(m.as_of)
						]
					})
				]
			}),
			h && s.data?.configurable && /* @__PURE__ */ (0, U.jsx)(de, { clients: s.data.downloaders })
		]
	});
}
// src/react/activity/downloads-page.tsx
function we() {
	return /* @__PURE__ */ (0, U.jsxs)(e, { children: [/* @__PURE__ */ (0, U.jsx)(Ce, {}), /* @__PURE__ */ (0, U.jsx)(s, {})] });
}
export { we as DownloadsPage };

//# debugId=1fb43467-d6e3-40b6-9dce-caaac0a3e04c