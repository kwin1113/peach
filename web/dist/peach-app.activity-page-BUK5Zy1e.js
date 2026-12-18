(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "c62cb3e7-16c4-4e16-93c8-837b8cbcd0a5", e._sentryDebugIdIdentifier = "sentry-dbid-c62cb3e7-16c4-4e16-93c8-837b8cbcd0a5");
	} catch {}
})();
import { $7705c033048f6da7$export$353f5b6fc5456de1 as e, API as t, ActionSpinner as n, AnimatedNumber as r, BackgroundIssues as i, Button as a, CATALOG_VISIBILITY_QUERIES as o, Checkbox as s, Chip as c, Choice as l, CodeBlock as u, DataTableFooter as d, Disclosure as f, DownloadsPanel as p, EmptyState as m, Gg as h, HN as g, IndexSearch as _, IntentRow as v, IssueRow as y, LinkButton as b, NameLink as x, Note as S, OV as C, Problem as w, ProcessingMode as T, PtLineage as E, PtSearch as D, QueryErrorNote as O, RUNNING_POLL_MS as k, States as A, TASKS_KEY as j, TRIGGER_LABELS as M, TaskIcon as ee, TaskProgress as te, TaskStage as ne, V1ApiError as re, __toESM as ie, activityKind as ae, apiGet as oe, block as N, busyProps as se, card as ce, cardClass as le, codedText as ue, confirmModal as de, controlTask as fe, cx as pe, date as P, elapsedText as me, enc as F, errorMessage as he, fetchTasks as ge, fmtSize as I, foldByKind as _e, foldRoutine as ve, followupDetail as ye, followupTally as L, groupFollowups as be, hasResultProblems as xe, i2 as Se, interfaceLanguage as Ce, isActive as R, isRoutine as we, label as z, latestOfKind as Te, momentText as B, note as V, pollInterval as Ee, problemDestination as De, progressLabel as Oe, progressText as ke, pt as H, queryClient as Ae, readableErrorHeadline as je, refreshPt as U, requestKey as Me, require_jsx_runtime as Ne, require_react as Pe, row as W, runError as Fe, setTaskSpeed as Ie, stack as Le, statusLabel as Re, summaryItems as ze, t as G, taskIssues as Be, taskName as K, taskRunSectionsSkeleton as Ve, taskSubject as He, uo as Ue, useAction$1 as q, useInfiniteQuery as We, useMutation as Ge, useMutationState as Ke, useQuery as J, useQueryClient as qe, useRead as Y, v1Get as X, v1Send as Je, withBackoff as Ye, write as Z } from "./peach-app.js";
import { Page as Xe } from "./peach-app.page-QAncjzM1.js";
import { ErrorDetails as Ze, ErrorExcerpt as Qe } from "./peach-app.error-excerpt-B9W5QtRH.js";
// src/react/components/status-count.tsx
var Q = /* @__PURE__ */ ie(Pe(), 1), $ = Ne(), $e = {
	rose: "hover:ring-status-rose-text/40",
	yellow: "hover:ring-status-yellow-text/40"
};
function et({ children: t, label: n, controls: r, onPress: i, color: a = "rose", className: o = "" }) {
	return /* @__PURE__ */ (0, $.jsx)(e, {
		"aria-label": n,
		"aria-controls": r,
		onPress: i,
		className: pe("inline-flex shrink-0 cursor-pointer rounded-md outline-none hover:ring-1", $e[a], "focus-visible:ring-2 focus-visible:ring-border-focus-ring", o),
		children: /* @__PURE__ */ (0, $.jsx)(c, {
			variant: "caption",
			color: a,
			children: t
		})
	});
}
// src/react/pt/imports/confirmation.tsx
var tt = {
	adopted_observe: "importObserve",
	adopted_index: "importIndex",
	adopted_manage: "importManage"
}, nt = [
	"start",
	"stop",
	"verify",
	"remove_keep_files"
];
function rt(e) {
	let [, t] = (0, Q.useState)(0), n = e ? Date.parse(e) : 1e400;
	return (0, Q.useEffect)(() => {
		if (!Number.isFinite(n)) return;
		let e = setTimeout(() => t((e) => e + 1), Math.max(0, n - Date.now()));
		return () => clearTimeout(e);
	}, [n]), !(n > Date.now());
}
function it(e, { impact: t }) {
	let n = (t) => e.filter((e) => e.ownership === t).length, r = new Set(e.flatMap((e) => e.actions || []));
	return e.length === t.total && n("adopted_observe") === t.observe && n("adopted_index") === t.index && n("adopted_manage") === t.manage && t.actions.every((e) => r.has(e)) && [...r].every((e) => t.actions.includes(e));
}
function at({ ticket: e, choices: t, title: n, client: r }) {
	let { impact: i } = e;
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		role: "alert",
		className: N,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
				r,
				" · ",
				H("importReview")
			] }),
			/* @__PURE__ */ (0, $.jsx)("p", { children: H("importScopeCount", {
				observe: i.observe,
				index: i.index,
				manage: i.manage
			}) }),
			t.map((e) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				n(e.candidate_id),
				" · ",
				z(e.ownership),
				e.actions?.map((e) => " · " + z(e))
			] }, e.candidate_id)),
			!!i.shared_files.length && /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				H("importShared"),
				" · ",
				i.shared_files.join(" · ")
			] }),
			!!i.affected_tasks.length && /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				H("importAffected"),
				" · ",
				i.affected_tasks.join(" · ")
			] }),
			/* @__PURE__ */ (0, $.jsxs)("span", {
				className: V,
				children: [
					H("validUntil"),
					" ",
					P(e.expires_at)
				]
			})
		]
	});
}
function ot({ operation: e, title: n, reset: r }) {
	let i = J({
		queryKey: ["pt-operation", e],
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: n }) => X(t + "operations/" + F(e), n),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 2e3 : !1
	}), o = i.data, s = !!o && [
		"succeeded",
		"failed",
		"partial",
		"cancelled"
	].includes(o.state);
	return (0, Q.useEffect)(() => {
		s && U();
	}, [s]), /* @__PURE__ */ (0, $.jsxs)("section", {
		className: N,
		role: "status",
		children: [
			/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
				H("importReceipt"),
				" · ",
				z(o?.state || "pending")
			] }),
			/* @__PURE__ */ (0, $.jsx)(w, {
				error: i.error,
				retry: i.refetch
			}),
			o?.reason && /* @__PURE__ */ (0, $.jsx)("p", { children: z(o.reason) }),
			o?.results.map((e) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				n(e.candidate_id),
				" · ",
				z(e.state),
				" · ",
				z(e.ownership),
				e.task_id && " · " + H("task") + " #" + e.task_id,
				e.reason && " · " + z(e.reason)
			] }, e.candidate_id)),
			o?.results.some((e) => e.ownership === "adopted_index" && e.state === "succeeded") && /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: H("importStabilizing")
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: W,
				children: [s && /* @__PURE__ */ (0, $.jsx)(a, {
					size: "small",
					variant: "secondary",
					onClick: r,
					children: H("importAgain")
				}), o?.state === "unknown" && /* @__PURE__ */ (0, $.jsx)(a, {
					size: "small",
					variant: "secondary",
					onClick: () => i.refetch(),
					children: H("reconcile")
				})]
			})
		]
	});
}
// src/react/pt/imports/imports.tsx
function st({ data: e, client: t, value: n, change: r, disabled: i }) {
	let a = e.candidate_id, o = Object.entries(tt).filter(([t]) => e.allowed_ownership.includes(t)).map(([e, t]) => ({
		id: e,
		label: H(t)
	})), c = n?.actions || [];
	return /* @__PURE__ */ (0, $.jsxs)("article", {
		className: N,
		children: [
			/* @__PURE__ */ (0, $.jsx)(s, {
				isSelected: !!n,
				isDisabled: i || !e.allowed_ownership.includes("adopted_observe"),
				onChange: (e) => r(e ? {
					candidate_id: a,
					ownership: "adopted_observe"
				} : void 0),
				children: e.title || a
			}),
			/* @__PURE__ */ (0, $.jsxs)("p", {
				className: V,
				children: [
					t.mappings.find((t) => t.id === e.mapping_id)?.label || H("NO_MAPPING"),
					" · ",
					z(e.ownership),
					" · ",
					e.hash_version === 3 ? H("importHybrid") : e.hash_version === 2 ? H("pure_v2") : "v1",
					" · ",
					z(e.download_state),
					" · ",
					z(e.seeding_state),
					e.existing_task_id && " · " + H("importExistingId") + " #" + e.existing_task_id
				]
			}),
			!!e.conflicts.length && /* @__PURE__ */ (0, $.jsx)("strong", { children: e.conflicts.map((e) => z(e)).join(" · ") }),
			!!e.shared_files.length && /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				H("importShared"),
				" · ",
				e.shared_files.join(" · ")
			] }),
			!!e.affected_tasks.length && /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				H("importAffected"),
				" · ",
				e.affected_tasks.join(" · ")
			] }),
			!!e.files.length && /* @__PURE__ */ (0, $.jsxs)("details", { children: [/* @__PURE__ */ (0, $.jsxs)("summary", {
				className: "cursor-pointer",
				children: [
					H("files"),
					" · ",
					e.files.length
				]
			}), e.files.map((e) => /* @__PURE__ */ (0, $.jsxs)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: [
					"#",
					e.remote_index,
					" · ",
					e.source_rel_path,
					" · ",
					I(e.size_bytes)
				]
			}, e.remote_index))] }),
			n && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				/* @__PURE__ */ (0, $.jsx)(l, {
					name: "importScope",
					value: n.ownership,
					options: o,
					disabled: i || o.length < 2,
					select: (e) => r({
						candidate_id: a,
						ownership: e
					})
				}),
				n.ownership === "adopted_index" && /* @__PURE__ */ (0, $.jsx)("p", {
					className: "text-body-2-regular text-text-tertiary",
					children: H("importIndexHelp")
				}),
				n.ownership === "adopted_manage" && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("p", {
					className: "text-body-2-regular text-text-tertiary",
					children: H("importManageHelp")
				}), /* @__PURE__ */ (0, $.jsx)("div", {
					className: "flex min-w-0 flex-wrap items-center gap-2",
					children: nt.filter((t) => e.allowed_actions.includes(t)).map((e) => /* @__PURE__ */ (0, $.jsx)(s, {
						isSelected: c.includes(e),
						isDisabled: i,
						onChange: (t) => r({
							...n,
							actions: t ? [...c, e] : c.filter((t) => t !== e)
						}),
						children: H(e)
					}, e))
				})] })
			] })
		]
	});
}
function ct({ client: e }) {
	let [n, r] = (0, Q.useState)([]), [i, o] = (0, Q.useState)(), [c, l] = (0, Q.useState)([]), [u, d] = (0, Q.useState)(), [f, p] = (0, Q.useState)(""), [m, h] = (0, Q.useState)(""), [g, _] = (0, Q.useState)(), v = q(), y = rt(i?.expires_at), b = rt(u?.expires_at), x = c.length > 0 && c.every((e) => e.ownership !== "adopted_manage" || e.actions?.length), S = (e) => i?.items.find((t) => t.candidate_id === e)?.title || e, C = () => {
		o(void 0), l([]), d(void 0), p(""), h(""), _(void 0);
	}, T = () => v.run(async () => {
		C(), o(await Je(t + "imports/preview", {
			downloader_id: e.id,
			mapping_ids: n
		}));
	}), E = () => v.run(async () => {
		if (!i?.next_cursor) return;
		let e = await X(t + "imports/" + F(i.preview_id) + "?cursor=" + F(i.next_cursor));
		e.preview_id !== i.preview_id || e.revision !== i.revision ? (C(), p("importMismatch")) : o({
			...e,
			items: [...i.items, ...e.items]
		});
	}), D = () => v.run(async () => {
		if (!i || !x || !(Date.parse(i.expires_at) > Date.now())) return;
		d(void 0), p("");
		let e = await Je(t + "imports/" + F(i.preview_id) + "/confirmation", {
			choices: c,
			expected_revision: i.revision
		});
		if (!(Date.parse(e.expires_at) > Date.now())) return p("PREVIEW_EXPIRED");
		if (!it(c, e)) return p("importMismatch");
		d(e);
	}), O = (e) => v.run(async () => {
		d(void 0);
		try {
			let t = await Z("imports/confirm", e);
			_(void 0), h(t.operation_id);
		} catch (t) {
			throw !(t instanceof re) || t.status >= 500 ? _(e) : C(), t;
		}
	});
	return m ? /* @__PURE__ */ (0, $.jsx)(ot, {
		operation: m,
		title: S,
		reset: C
	}) : g ? /* @__PURE__ */ (0, $.jsxs)("div", {
		role: "alert",
		className: N,
		children: [
			H("importReplay"),
			/* @__PURE__ */ (0, $.jsx)(a, {
				size: "small",
				variant: "secondary",
				disabled: v.busy,
				onClick: () => O(g),
				children: H("retryOriginal")
			}),
			/* @__PURE__ */ (0, $.jsx)(w, { error: v.error })
		]
	}) : /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsxs)("div", {
			className: W,
			children: [e.mappings.map((e) => /* @__PURE__ */ (0, $.jsx)(s, {
				isSelected: n.includes(e.id),
				isDisabled: v.busy,
				onChange: (t) => {
					C(), r(t ? [...n, e.id] : n.filter((t) => t !== e.id));
				},
				children: e.label
			}, e.id)), /* @__PURE__ */ (0, $.jsx)(a, {
				variant: "secondary",
				size: "small",
				disabled: v.busy || !n.length,
				onClick: T,
				children: H("importRead")
			})]
		}),
		/* @__PURE__ */ (0, $.jsx)(w, { error: v.error }),
		(f || y || b) && /* @__PURE__ */ (0, $.jsx)("p", {
			role: "alert",
			children: H(f || "PREVIEW_EXPIRED")
		}),
		i && !y && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
			/* @__PURE__ */ (0, $.jsxs)("p", { children: [
				H("importCount", i.counts),
				" · ",
				H("validUntil"),
				" ",
				P(i.expires_at)
			] }),
			!i.items.length && /* @__PURE__ */ (0, $.jsx)("p", { children: H("importNone") }),
			i.items.map((t) => /* @__PURE__ */ (0, $.jsx)(st, {
				data: t,
				client: e,
				disabled: v.busy,
				value: c.find((e) => e.candidate_id === t.candidate_id),
				change: (e) => {
					d(void 0), p("");
					let n = c.findIndex((e) => e.candidate_id === t.candidate_id);
					l(n < 0 && e ? [...c, e] : c.flatMap((t, r) => r === n ? e ? [e] : [] : [t]));
				}
			}, t.candidate_id)),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [
					i.next_cursor && /* @__PURE__ */ (0, $.jsx)(a, {
						size: "small",
						variant: "secondary",
						disabled: v.busy,
						onClick: E,
						children: H("more")
					}),
					/* @__PURE__ */ (0, $.jsx)("strong", { children: H("importSelected", { total: c.length }) }),
					(!u || b) && /* @__PURE__ */ (0, $.jsx)(a, {
						size: "small",
						disabled: v.busy || !x,
						onClick: D,
						children: H("importCheck")
					})
				]
			}),
			u && !b && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(at, {
				ticket: u,
				choices: c,
				title: S,
				client: e.label
			}), /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(a, {
					size: "small",
					disabled: v.busy || !x,
					onClick: () => {
						if (!(Math.min(Date.parse(u.expires_at), Date.parse(i.expires_at)) > Date.now())) d(void 0), p("PREVIEW_EXPIRED");
						else return O({
							preview_id: i.preview_id,
							expected_revision: i.revision,
							choices: c,
							confirmation_id: u.confirmation_id,
							idempotency_key: Me()
						});
					},
					children: H("importConfirm")
				}), /* @__PURE__ */ (0, $.jsx)(a, {
					size: "small",
					variant: "secondary",
					disabled: v.busy,
					onClick: () => d(void 0),
					children: H("back")
				})]
			})] })
		] })
	] });
}
function lt({ clients: e }) {
	let [t, n] = (0, Q.useState)(!1), [r, i] = (0, Q.useState)(""), o = e.filter((e) => e.enabled && e.mappings.length), s = o.find((e) => e.id === r) || o[0];
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		className: N,
		children: [/* @__PURE__ */ (0, $.jsx)("div", {
			className: W,
			children: /* @__PURE__ */ (0, $.jsx)(a, {
				variant: "secondary",
				size: "small",
				"aria-expanded": t,
				onClick: () => n(!t),
				children: H(t ? "collapse" : "importExisting")
			})
		}), t && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("p", {
			className: "text-body-2-regular text-text-tertiary",
			children: H("importExplain")
		}), s ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(l, {
			name: "client",
			value: s.id,
			options: o,
			select: i
		}), /* @__PURE__ */ (0, $.jsx)(ct, { client: s }, [
			s.id,
			s.generation,
			...s.mappings.map((e) => e.id)
		].join(":"))] }) : /* @__PURE__ */ (0, $.jsx)("p", { children: H("noClient") })] })]
	});
}
// src/react/pt/organize/command.tsx
function ut() {
	let [e, n] = (0, Q.useState)(""), [r, i] = (0, Q.useState)(!1), s = q(), c = J({
		queryKey: ["pt-operation", e],
		enabled: !!e,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: n }) => X(t + "operations/" + F(e), n),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 3e3 : !1
	}), l = c.data, u = l && ![
		"pending",
		"running",
		"unknown"
	].includes(l.state), d = s.busy || r || !!e && !u;
	return (0, Q.useEffect)(() => {
		if (e && u) {
			U();
			for (let e of ["item", ...o]) Ae.invalidateQueries({ queryKey: [e] });
		}
	}, [e, u]), {
		submit: (e, t) => s.run(async () => {
			if (!d) {
				n("");
				try {
					let r = await Z("organization/" + e, {
						...t,
						idempotency_key: Me()
					});
					if (!r?.operation_id) throw Error();
					n(r.operation_id);
				} catch (e) {
					throw (!(e instanceof re) || e.status >= 500) && i(!0), e;
				}
			}
		}),
		blocked: d,
		feedback: /* @__PURE__ */ (0, $.jsxs)("div", {
			className: Le,
			role: "status",
			children: [
				l && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
						H("planProgress"),
						" · ",
						z(l.state),
						" ",
						l.progress != null && Math.round(l.progress * 100) + "%"
					] }),
					l.reason && /* @__PURE__ */ (0, $.jsx)("span", { children: z(l.reason) }),
					l.results.map((e, t) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
						e.plan_id,
						" · ",
						z(e.organization_state),
						" ",
						e.reason && z(e.reason)
					] }, t))
				] }),
				/* @__PURE__ */ (0, $.jsx)(w, { error: s.error || c.error }),
				(r || l?.state === "unknown" || c.error) && /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex min-w-0 flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, $.jsx)("span", { children: H("planUnknown") }), /* @__PURE__ */ (0, $.jsx)(a, {
						size: "small",
						variant: "secondary",
						onClick: () => e ? c.refetch() : U(),
						children: H("reconcile")
					})]
				})
			]
		})
	};
}
// src/react/pt/organize/organization.tsx
function dt({ plan: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: Le,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
				z(e.strategy),
				" · ",
				H("spaceRequired"),
				" ",
				I(e.required_bytes)
			] }),
			e.conflicts.length > 0 && /* @__PURE__ */ (0, $.jsxs)("div", {
				role: "alert",
				children: [/* @__PURE__ */ (0, $.jsx)("p", { children: H("planConflict") }), e.conflicts.map((e, t) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
					z(e.reason),
					" ",
					e.target_rel_path
				] }, t))]
			}),
			e.items.map((e) => /* @__PURE__ */ (0, $.jsxs)("div", { children: [/* @__PURE__ */ (0, $.jsxs)("span", {
				className: V,
				children: [
					z(e.kind),
					" · ",
					I(e.size_bytes),
					" · ",
					z(e.state),
					" ",
					e.reason && z(e.reason)
				]
			}), /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				e.source_rel_path,
				" → ",
				e.target_rel_path
			] })] }, e.target_rel_path + e.file_index))
		]
	});
}
function ft({ task: e, apply: t, previous: n }) {
	let r = q(), [i, o] = (0, Q.useState)(), [c, l] = (0, Q.useState)(!1), u = i?.confirmation_expires_at && Math.min(Date.parse(i.confirmation_expires_at), Date.parse(i.expires_at));
	(0, Q.useEffect)(() => {
		if (!u) return;
		let e = setTimeout(() => l(!0), Math.max(0, u - Date.now()));
		return () => clearTimeout(e);
	}, [u]);
	let d = (e.files || []).filter((e) => e.remote_index != null && !e.is_padding && (e.kind === "video" || e.kind === "subtitle")), [f, p] = (0, Q.useState)(() => n ? d.filter((e) => !n.items.some((t) => t.remote_index === e.remote_index)).map((e) => e.remote_index) : []), m = d.filter((e) => !f.includes(e.remote_index)), h = m.some((e) => e.kind === "video") && !e.files?.some((e) => e.kind === "video" && !m.includes(e));
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		className: N,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
				H("sourceFiles"),
				" · ",
				z(e.mapping_mode)
			] }),
			d.map((e) => /* @__PURE__ */ (0, $.jsx)(s, {
				isDisabled: r.busy,
				isSelected: !f.includes(e.remote_index),
				onChange: (t) => {
					o(void 0), p(t ? f.filter((t) => t !== e.remote_index) : [...f, e.remote_index]);
				},
				children: e.source_rel_path
			}, e.remote_index)),
			!h && /* @__PURE__ */ (0, $.jsx)("p", {
				role: "alert",
				children: H("allParts")
			}),
			r.busy && /* @__PURE__ */ (0, $.jsx)("p", {
				role: "status",
				children: H("planPreparing")
			}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				className: W,
				children: /* @__PURE__ */ (0, $.jsx)(a, {
					size: "small",
					variant: "secondary",
					disabled: r.busy || !h,
					onClick: () => r.run(async () => {
						o(void 0);
						let t = await Z("organization/preview", {
							task_id: e.id,
							mapping_id: e.mapping_id,
							strategy: e.mapping_mode,
							selected_files: m.map((e) => e.remote_index),
							template_revision: 1
						});
						l(!!t.confirmation_id && !(Math.min(Date.parse(t.confirmation_expires_at || ""), Date.parse(t.expires_at)) > Date.now())), o(t);
					}),
					children: H(n || c ? "retryPlan" : "previewPlan")
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(w, { error: r.error }),
			i && /* @__PURE__ */ (0, $.jsx)(dt, { plan: i }),
			i?.confirmation_id && u && !i.conflict_count && !i.conflicts.length && (c ? /* @__PURE__ */ (0, $.jsx)("p", {
				role: "alert",
				children: H("planExpired")
			}) : /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(a, {
					size: "small",
					disabled: r.busy,
					onClick: () => {
						Date.now() >= u ? l(!0) : (o(void 0), t(i));
					},
					children: H("applyPlan")
				}), /* @__PURE__ */ (0, $.jsxs)("span", {
					className: "text-body-2-regular text-text-tertiary",
					children: [
						H("validUntil"),
						" ",
						P(i.confirmation_expires_at)
					]
				})]
			}))
		]
	});
}
function pt(e) {
	return e.ownership !== "adopted_observe" && !e.stale && e.download_state === "completed" && e.asset_ids.length && e.mapping_id && ["hardlink", "copy"].includes(e.mapping_mode || "");
}
function mt({ plan: e, revert: t }) {
	let [n, r] = (0, Q.useState)(!1);
	return n ? /* @__PURE__ */ (0, $.jsxs)("section", {
		className: N,
		children: [
			/* @__PURE__ */ (0, $.jsx)("p", { children: H("revertHelp") }),
			e.items.map((e) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				H(e.created_here ? "removeDerived" : "keepDerived"),
				" · ",
				e.target_rel_path
			] }, e.target_rel_path + e.file_index)),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: W,
				children: [/* @__PURE__ */ (0, $.jsx)(a, {
					size: "small",
					variant: "danger",
					onClick: () => {
						r(!1), t(e);
					},
					children: H("confirmRevert")
				}), /* @__PURE__ */ (0, $.jsx)(a, {
					size: "small",
					variant: "secondary",
					onClick: () => r(!1),
					children: H("back")
				})]
			})
		]
	}) : /* @__PURE__ */ (0, $.jsx)("div", {
		className: W,
		children: /* @__PURE__ */ (0, $.jsx)(a, {
			size: "small",
			variant: "secondary",
			onClick: () => r(!0),
			children: H(e.revert_phase === "cleanup" ? "resumeRevert" : "revert")
		})
	});
}
function ht({ id: e, writable: t, apply: n, revert: r }) {
	let i = Y("organization/plans/" + F(e), 1e4), a = i.data, o = t && a && !a.revert_phase && [
		"failed",
		"conflict",
		"planned"
	].includes(a.organization_state), s = Y(o ? "tasks/" + F(a.client_task_id) : "", 1e4), c = s.data;
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: Le,
		children: [
			/* @__PURE__ */ (0, $.jsx)(w, { error: i.error || s.error }),
			a && /* @__PURE__ */ (0, $.jsx)(dt, { plan: a }),
			t && a && !i.error && (a.revertible || a.revert_phase === "cleanup") && /* @__PURE__ */ (0, $.jsx)(mt, {
				plan: a,
				revert: r
			}, a.revision),
			o && c && !s.error && !i.error && (pt(c) && c.mapping_id === a.mapping_id && c.mapping_mode === a.strategy ? /* @__PURE__ */ (0, $.jsx)(ft, {
				task: c,
				previous: a,
				apply: n
			}, e + ":" + a.revision) : /* @__PURE__ */ (0, $.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: H("planChanged")
			}))
		]
	});
}
function gt({ writable: e, apply: n, revert: r }) {
	let [i, o] = (0, Q.useState)(""), s = We({
		queryKey: ["pt", "organization/plans"],
		initialPageParam: "",
		gcTime: 0,
		retry: !1,
		refetchInterval: 15e3,
		queryFn: ({ pageParam: e, signal: n }) => X(t + "organization/plans" + (e ? "?cursor=" + F(e) : ""), n),
		getNextPageParam: (e) => e.next_cursor || void 0
	}), c = s.data?.pages.flatMap((e) => e.items);
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: N,
		children: [
			/* @__PURE__ */ (0, $.jsx)("strong", { children: H("plans") }),
			/* @__PURE__ */ (0, $.jsx)(w, {
				error: s.error,
				retry: s.refetch
			}),
			c?.length === 0 && /* @__PURE__ */ (0, $.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: H("planEmpty")
			}),
			c?.map((t) => /* @__PURE__ */ (0, $.jsxs)("article", {
				className: N,
				children: [/* @__PURE__ */ (0, $.jsxs)("div", {
					className: W,
					children: [
						/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
							H("task"),
							" ",
							t.client_task_id,
							" · ",
							z(t.strategy),
							" · ",
							z(t.organization_state)
						] }),
						t.conflict_count > 0 && /* @__PURE__ */ (0, $.jsx)("span", { children: H("planCount", { total: t.conflict_count }) }),
						/* @__PURE__ */ (0, $.jsx)("span", {
							className: V,
							children: P(t.updated_at)
						}),
						/* @__PURE__ */ (0, $.jsx)(a, {
							size: "small",
							variant: "secondary",
							"aria-expanded": t.plan_id === i,
							onClick: () => o(t.plan_id === i ? "" : t.plan_id),
							children: H(t.plan_id === i ? "collapse" : "viewPlan")
						})
					]
				}), t.plan_id === i && /* @__PURE__ */ (0, $.jsx)(ht, {
					id: i,
					writable: e && !s.error,
					apply: n,
					revert: r
				})]
			}, t.plan_id)),
			s.hasNextPage && /* @__PURE__ */ (0, $.jsx)(a, {
				size: "small",
				variant: "secondary",
				disabled: s.isFetching,
				onClick: () => s.fetchNextPage(),
				children: H("more")
			})
		]
	});
}
function _t({ tasks: e, writable: t }) {
	let n = ut(), [r, i] = (0, Q.useState)(!1), [o, s] = (0, Q.useState)(""), c = (e) => {
		i(!1), n.submit("apply", {
			plan_id: e.plan_id,
			confirmation_id: e.confirmation_id,
			expected_revision: e.revision
		});
	}, u = e.filter(pt).map((e) => ({
		id: e.id,
		label: e.title + " · " + e.downloader_label
	})), d = o || (u.length === 1 ? u[0].id : ""), f = Y(t && r && d ? "tasks/" + F(d) : "", 1e4), p = f.data;
	return /* @__PURE__ */ (0, $.jsxs)("aside", {
		className: ce,
		children: [
			/* @__PURE__ */ (0, $.jsx)("h2", {
				className: "text-title-2-medium text-text-primary",
				children: H("organization")
			}),
			/* @__PURE__ */ (0, $.jsx)("p", {
				className: V,
				children: H("organizationHelp")
			}),
			n.feedback,
			!t && /* @__PURE__ */ (0, $.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: H("planSetup")
			}),
			t && !n.blocked && (u.length ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: /* @__PURE__ */ (0, $.jsx)(a, {
					size: "small",
					variant: "secondary",
					"aria-expanded": r,
					onClick: () => i(!r),
					children: H(r ? "collapse" : "newPlan")
				})
			}), r && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				/* @__PURE__ */ (0, $.jsx)(l, {
					name: "task",
					options: u,
					value: d,
					select: s
				}),
				/* @__PURE__ */ (0, $.jsx)(w, {
					error: f.error,
					retry: f.refetch
				}),
				p && !f.error && pt(p) && /* @__PURE__ */ (0, $.jsx)(ft, {
					task: p,
					apply: c
				}, p.id + ":" + p.mapping_id)
			] })] }) : /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: H("planSetup")
			})),
			/* @__PURE__ */ (0, $.jsx)(gt, {
				writable: t && !n.blocked,
				apply: c,
				revert: (e) => {
					i(!1), n.submit("plans/" + F(e.plan_id) + "/revert", { expected_revision: e.revision });
				}
			})
		]
	});
}
// src/react/pt/tasks.tsx
var vt = ["remove_keep_files", "release_control"], yt = [
	"start",
	"stop",
	"verify",
	...vt
];
function bt({ task: e }) {
	let [n, r] = (0, Q.useState)(), [i, o] = (0, Q.useState)(""), [s, c] = (0, Q.useState)(!1), l = q(), u = "tasks/" + F(e.id), d = J({
		queryKey: ["pt-operation", i],
		enabled: !!i,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: e }) => X(t + "operations/" + F(i), e),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 3e3 : !1
	}), f = d.data?.state;
	(0, Q.useEffect)(() => {
		f && !["pending", "running"].includes(f) && U();
	}, [f]), (0, Q.useEffect)(() => {
		if (!n) return;
		if (e.stale || n.revision !== e.revision || !e.allowed_actions.includes(n.action)) {
			r(void 0);
			return;
		}
		let t = setTimeout(() => r(void 0), Math.max(0, Date.parse(n.expires_at) - Date.now()));
		return () => clearTimeout(t);
	}, [n, e]);
	let p = l.busy || e.stale || s || !(!i || f && ![
		"pending",
		"running",
		"unknown"
	].includes(f)), m = (n, i) => l.run(async () => {
		let a = {
			action: n,
			expected_revision: e.revision
		};
		if (!i && vt.includes(n)) {
			let i = await Je(t + u + "/preview", a);
			if (n === "release_control" && i.impact.remote_change) return;
			r({
				...i,
				action: n,
				revision: e.revision
			});
		} else if (r(void 0), !i || i.impact.keep_files && i.revision === e.revision && Date.parse(i.expires_at) > Date.now()) {
			o("");
			try {
				let e = await Z(u + "/actions", {
					...a,
					idempotency_key: Me(),
					confirmation_id: i?.confirmation_id
				});
				o(e.operation_id);
			} catch (e) {
				throw (!(e instanceof re) || e.status >= 500) && c(!0), e;
			}
		}
	});
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		n ? /* @__PURE__ */ (0, $.jsxs)("div", {
			className: N,
			children: [
				/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
					H(n.action),
					" · ",
					n.impact.downloader_label
				] }),
				/* @__PURE__ */ (0, $.jsx)("span", { children: H(n.impact.remote_change ? "remoteImpact" : "localImpact", {
					files: n.impact.file_count,
					assets: n.impact.asset_ids.length
				}) }),
				/* @__PURE__ */ (0, $.jsxs)("span", {
					className: V,
					children: [
						H("validUntil"),
						" ",
						P(n.expires_at)
					]
				}),
				/* @__PURE__ */ (0, $.jsxs)("div", {
					className: W,
					children: [/* @__PURE__ */ (0, $.jsx)(a, {
						size: "small",
						variant: "danger",
						disabled: p || !n.impact.keep_files,
						onClick: () => m(n.action, n),
						children: H("confirmAction")
					}), /* @__PURE__ */ (0, $.jsx)(a, {
						size: "small",
						variant: "secondary",
						disabled: l.busy,
						onClick: () => r(void 0),
						children: H("back")
					})]
				})
			]
		}) : /* @__PURE__ */ (0, $.jsx)("div", {
			className: W,
			children: yt.filter((t) => e.allowed_actions.includes(t) && (e.ownership !== "adopted_index" || t === "release_control")).map((e) => /* @__PURE__ */ (0, $.jsx)(a, {
				size: "small",
				variant: "secondary",
				disabled: p,
				onClick: () => m(e),
				children: H(e)
			}, e))
		}),
		i && /* @__PURE__ */ (0, $.jsxs)("div", {
			role: "status",
			className: "flex min-w-0 flex-wrap items-center gap-2",
			children: [
				H("result"),
				" · ",
				z(f || "pending"),
				" ",
				d.data?.reason && z(d.data.reason),
				(f === "unknown" || d.error) && /* @__PURE__ */ (0, $.jsx)(a, {
					size: "small",
					variant: "secondary",
					onClick: () => d.refetch(),
					children: H("reconcile")
				})
			]
		}),
		s && /* @__PURE__ */ (0, $.jsx)("div", {
			role: "alert",
			children: H("uncertain")
		}),
		/* @__PURE__ */ (0, $.jsx)(w, { error: l.error || d.error })
	] });
}
function xt({ task: e, writable: t }) {
	let [n, r] = (0, Q.useState)(!1), i = Y(n ? "tasks/" + F(e.id) : "", 1e4), o = e.ownership === "adopted_observe";
	return /* @__PURE__ */ (0, $.jsxs)("article", {
		className: N,
		children: [
			/* @__PURE__ */ (0, $.jsx)("strong", { children: e.title || e.id }),
			/* @__PURE__ */ (0, $.jsxs)("span", {
				className: V,
				children: [
					e.downloader_label,
					" · ",
					z(e.ownership),
					" ",
					e.hidden && H("hidden")
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(A, {
				data: e,
				progress: e.progress
			}),
			!o && t && /* @__PURE__ */ (0, $.jsx)(bt, { task: e }),
			/* @__PURE__ */ (0, $.jsx)("div", {
				className: W,
				children: /* @__PURE__ */ (0, $.jsx)(a, {
					size: "small",
					variant: "secondary",
					"aria-expanded": n,
					onClick: () => r(!n),
					children: H(n ? "collapse" : "files")
				})
			}),
			n && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				/* @__PURE__ */ (0, $.jsx)(w, {
					error: i.error,
					retry: i.refetch
				}),
				i.data?.files?.map((e) => /* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-2-regular text-text-tertiary",
					children: e.source_rel_path
				}, e.file_index)),
				(i.data?.asset_ids || e.asset_ids).map((e) => /* @__PURE__ */ (0, $.jsx)(E, { id: e }, e))
			] })
		]
	});
}
function St() {
	let e = Y("status", 15e3), n = We({
		queryKey: ["pt", "activity-downloads"],
		initialPageParam: "",
		gcTime: 0,
		retry: !1,
		refetchOnMount: "always",
		refetchInterval: 5e3,
		queryFn: ({ pageParam: e, signal: n }) => X(t + "activity-downloads" + (e ? "?cursor=" + F(e) : ""), n),
		getNextPageParam: (e) => e.client_tasks?.next_cursor || void 0
	}), r = n.data?.pages[0], i = !(!e.data?.writable || e.error || n.error), o = n.data?.pages.flatMap((e) => e.client_tasks?.items || []) || [];
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("aside", {
		className: ce,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: W,
				children: [/* @__PURE__ */ (0, $.jsx)("h2", {
					className: "text-title-2-medium text-text-primary",
					children: H("tasks")
				}), r?.as_of && /* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-2-regular text-text-tertiary",
					children: P(r.as_of)
				})]
			}),
			/* @__PURE__ */ (0, $.jsx)(w, {
				error: n.error || e.error,
				retry: U
			}),
			e.data?.mounts?.filter((e) => e.state !== "online").map((e) => /* @__PURE__ */ (0, $.jsxs)("p", {
				role: "status",
				children: [
					H("mount"),
					" · ",
					e.id,
					" · ",
					z(e.state)
				]
			}, e.id)),
			r?.pending_intents?.map((t) => /* @__PURE__ */ (0, $.jsx)(v, {
				value: t,
				writable: i,
				destination: e.data?.downloaders.find((e) => e.id === t.downloader_id)?.label
			}, t.intent_id)),
			i && /* @__PURE__ */ (0, $.jsx)(D, {}),
			i && e.data?.configurable && /* @__PURE__ */ (0, $.jsx)(lt, { clients: e.data.downloaders }),
			o.map((e) => /* @__PURE__ */ (0, $.jsx)(xt, {
				task: e,
				writable: i
			}, e.id)),
			r?.client_tasks && !r.client_tasks.items.length && /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: H("noTasks")
			}),
			n.hasNextPage && /* @__PURE__ */ (0, $.jsx)(a, {
				size: "small",
				variant: "secondary",
				disabled: n.isFetching,
				onClick: () => n.fetchNextPage(),
				children: H("more")
			}),
			r?.legacy_tasks?.length ? /* @__PURE__ */ (0, $.jsxs)("details", {
				className: N,
				children: [/* @__PURE__ */ (0, $.jsx)("summary", { children: H("legacy") }), r.legacy_tasks.map((e) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
					e.code,
					" · ",
					e.provider,
					" · ",
					z(e.state),
					" · ",
					P(e.updated_at)
				] }, e.id))]
			}) : null
		]
	}), e.data?.organizable !== void 0 && /* @__PURE__ */ (0, $.jsx)(_t, {
		tasks: o,
		writable: i && e.data.organizable
	})] });
}
// src/react/activity/task-controls.tsx
var Ct = ["task-control"], wt = {
	pause: C,
	resume: h,
	cancel: g
}, Tt = {
	pause: G("manage:shared.pause"),
	resume: G("manage:shared.resume"),
	cancel: G("manage:taskControls.cancelTask")
}, Et = {
	pause: G("manage:taskControls.pauseFollowups"),
	resume: G("manage:taskControls.resumeFollowups"),
	cancel: G("manage:taskControls.cancelFollowups")
}, Dt = (0, Q.createContext)(null);
function Ot({ command: e, error: t, className: n }) {
	let r = (e.followups ? Et : Tt)[e.action];
	return /* @__PURE__ */ (0, $.jsx)(S, {
		tone: "error",
		className: n,
		title: G("manage:taskControls.actionFailed", {
			task: e.label,
			action: r
		}),
		children: he(t)
	});
}
function kt({ children: e }) {
	let [t, n] = (0, Q.useState)(() => /* @__PURE__ */ new Set()), r = (0, Q.useCallback)((e) => (n((t) => new Set(t).add(e)), () => n((t) => {
		let n = new Set(t);
		return n.delete(e), n;
	})), []), i = Ke({
		filters: { mutationKey: Ct },
		select: (e) => ({
			id: e.mutationId,
			command: e.state.variables,
			status: e.state.status,
			error: e.state.error
		})
	}), a = /* @__PURE__ */ new Map();
	for (let e of i) {
		let t = e.command;
		if (!t) continue;
		let n = a.get(t.id);
		(!n || n.id < e.id) && a.set(t.id, {
			...e,
			command: t
		});
	}
	let o = new Map([...a].filter(([, e]) => e.status === "error")), s = [...o.values()].filter(({ command: e }) => e.action === "cancel" || !t.has(e.id));
	return /* @__PURE__ */ (0, $.jsxs)(Dt.Provider, {
		value: {
			failed: o,
			registerInline: r
		},
		children: [s.length ? /* @__PURE__ */ (0, $.jsx)("div", {
			"data-task-control-feedback": "",
			className: "flex min-w-0 flex-col gap-2",
			children: s.map((e) => /* @__PURE__ */ (0, $.jsx)(Ot, { ...e }, e.command.id))
		}) : null, e]
	});
}
function At({ run: e, runs: t = [e], visible: r = !0 }) {
	let i = (0, Q.useContext)(Dt), o = qe(), s = (0, Q.useRef)({
		change: !1,
		cancel: !1,
		confirmation: !1
	}), c = () => {
		o.invalidateQueries({ queryKey: j });
	}, l = async (e) => {
		let n = null;
		for (let r of t) try {
			await fe(r.id, e.action);
		} catch (e) {
			n ??= e;
		}
		if (n !== null) throw n;
	}, u = Ge({
		mutationKey: [
			...Ct,
			e.id,
			"change"
		],
		mutationFn: l,
		onSettled: () => {
			s.current.change = !1, c();
		}
	}), d = Ge({
		mutationKey: [
			...Ct,
			e.id,
			"cancel"
		],
		mutationFn: l,
		onSettled: () => {
			s.current.cancel = !1, c();
		}
	}), f = Ge({
		mutationFn: async (e) => {
			let n = (await Promise.allSettled(t.map((t) => Ie(t.id, e)))).find((e) => e.status === "rejected");
			if (n?.status === "rejected") throw n.reason;
		},
		onSettled: c
	}), p = (e.control?.actions || []).filter((e) => e !== "set_speed"), m = !!(e.control?.actions.includes("set_speed") && e.control.speed_mode), h = !R(e), g = d.isPending || d.isSuccess, _ = !!p.length || m, v = i?.failed.get(e.id), y = r && _, b = i?.registerInline;
	if ((0, Q.useLayoutEffect)(() => {
		if (y) return b?.(e.id);
	}, [
		y,
		b,
		e.id
	]), !_) return null;
	let x = (n) => {
		let r = {
			id: e.id,
			label: K(e),
			action: n,
			followups: h
		};
		if (n === "cancel") {
			if (s.current.cancel || s.current.confirmation || d.isSuccess) return;
			s.current.confirmation = !0, de({
				title: G(h ? "manage:taskControls.cancelFollowupsTitle" : "manage:taskControls.cancelTaskTitle", { task: K(e) }),
				body: h ? t.length > 1 ? G("manage:taskControls.cancelBatchFollowupsBody", { count: t.length }) : G("manage:taskControls.cancelFollowupsBody") : G("manage:taskControls.cancelTaskBody"),
				confirmLabel: G(h ? "manage:taskControls.cancelFollowups" : "manage:shared.cancelTask"),
				danger: !0,
				onConfirm: async () => (s.current.cancel = !0, await d.mutateAsync(r))
			}).finally(() => {
				s.current.confirmation = !1;
			});
		} else {
			if (s.current.change || s.current.cancel || g) return;
			s.current.change = !0, u.mutate(r);
		}
	};
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "ml-auto min-w-0",
		"data-task-controls": e.id,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				role: "group",
				"aria-label": G(h ? "manage:taskControls.followupsGroupLabel" : "manage:taskControls.groupLabel", { task: K(e) }),
				className: "flex flex-wrap items-center justify-end gap-2",
				children: [m ? /* @__PURE__ */ (0, $.jsx)(T, {
					value: e.control.speed_mode,
					busy: f.isPending || g,
					animate: e.control?.state === "running",
					onChange: (e) => f.mutate(e)
				}) : null, p.map((e) => {
					let t = (h ? Et : Tt)[e], r = e === "cancel" ? d.isPending : u.isPending && u.variables?.action === e, i = e === "cancel" ? g : u.isPending || g;
					return /* @__PURE__ */ (0, $.jsx)(a, {
						type: "button",
						variant: "secondary",
						size: "small",
						leadingIcon: r ? n : wt[e],
						"aria-label": t,
						title: t,
						...se(r),
						"aria-disabled": i || void 0,
						onClick: () => x(e),
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-copy-key": `tasks.control.action.${h ? "followups." : ""}${e}`,
							children: t
						})
					}, e);
				})]
			}),
			y && v && v.command.action !== "cancel" ? /* @__PURE__ */ (0, $.jsx)(Ot, {
				...v,
				className: "mt-2"
			}) : null,
			f.error ? /* @__PURE__ */ (0, $.jsx)(S, {
				tone: "error",
				children: he(f.error)
			}) : null
		]
	});
}
// src/react/activity/resource-chip.tsx
var jt = {
	blue: "bg-status-blue-text text-background-primary-default",
	purple: "bg-status-purple-text text-background-primary-default",
	cyan: "bg-status-cyan-text text-background-primary-default"
};
function Mt({ color: e, high: t, ...n }) {
	return t ? /* @__PURE__ */ (0, $.jsx)("span", {
		...n,
		className: pe("inline-flex items-center justify-center rounded-md px-1.5 py-1 whitespace-nowrap text-caption-1-medium", jt[e])
	}) : /* @__PURE__ */ (0, $.jsx)(c, {
		variant: "caption",
		color: e,
		...n
	});
}
// src/react/activity/task-resources.tsx
var Nt = {
	cpu: {
		name: "CPU",
		color: "blue"
	},
	gpu: {
		name: "GPU",
		color: "purple"
	},
	network: {
		name: G("manage:taskResources.network"),
		color: "cyan"
	}
};
function Pt(e) {
	return e.state === "sampling" ? G("manage:taskResources.sampling") : G("manage:taskResources.unavailable");
}
function Ft(e, t) {
	return t === 0 ? G("manage:taskResources.idle") : e === "network" ? `${I(t)}/s` : `${t.toLocaleString(Ce, { maximumFractionDigits: 1 })}%`;
}
function It({ run: e, active: t = R(e) || !!e.control }) {
	if (!t || !e.resources) return null;
	let n = e.resources;
	return /* @__PURE__ */ (0, $.jsx)("div", {
		"data-task-resources": e.id,
		className: "flex min-w-0 flex-wrap items-center gap-2",
		children: [
			"cpu",
			"gpu",
			"network"
		].map((e) => {
			let t = n[e], i = Nt[e], a = e === "network" ? n.network.bytes_per_second : n[e].percent, o = t.state === "ready" && a !== null, s = o && t.high, c = o ? Ft(e, a) : Pt(t), l = [t.reason ? ue(t, "reason") : "", s ? G("manage:taskResources.highUsage") : ""].filter(Boolean).join("\n");
			return /* @__PURE__ */ (0, $.jsx)(Mt, {
				color: i.color,
				high: s,
				tabIndex: l ? 0 : void 0,
				title: l || void 0,
				"data-task-resource": e,
				"data-resource-state": t.state,
				"data-resource-high": s || void 0,
				"data-resource-idle": o && a === 0 || void 0,
				"data-copy-ignore": "",
				children: /* @__PURE__ */ (0, $.jsxs)("span", {
					className: "inline-flex items-baseline gap-1",
					children: [
						/* @__PURE__ */ (0, $.jsx)("span", { children: i.name }),
						" ",
						o && a !== 0 ? /* @__PURE__ */ (0, $.jsx)(r, { value: c }) : /* @__PURE__ */ (0, $.jsx)("span", { children: c })
					]
				})
			}, e);
		})
	});
}
// src/react/activity/activity-page.tsx
var Lt = Ye(Ee), Rt = (e) => Ye(() => e ? k : !1), zt = /* @__PURE__ */ new Set(["upgrade-repairs"]), Bt = /* @__PURE__ */ new Set(["asset_id", "name"]), Vt = {
	succeeded: "lime",
	failed: "rose",
	cancelled: "rose",
	interrupted: "yellow",
	running: "blue",
	pending: "neutral"
}, Ht = {
	running: G("manage:taskStatus.running"),
	pausing: G("manage:taskStatus.pausing"),
	paused: G("manage:taskStatus.paused"),
	cancelling: G("manage:taskStatus.canceling")
};
function Ut({ run: e }) {
	let t = e.control?.state;
	if (t && (t !== "running" || !R(e))) return /* @__PURE__ */ (0, $.jsx)(c, {
		color: t === "running" ? "blue" : "neutral",
		children: /* @__PURE__ */ (0, $.jsx)("span", {
			"data-copy-key": `tasks.control.state.${t}`,
			children: Ht[t]
		})
	});
	let n = e.status === "failed" && e.task_key === "library-processing" && e.result_summary?.outcome === "partial", r = n || e.status === "succeeded" && xe(e);
	return /* @__PURE__ */ (0, $.jsx)(c, {
		color: r ? "yellow" : Vt[e.status] ?? "neutral",
		children: n ? G("manage:taskStatus.partial") : r ? G("manage:taskStatus.issuesFound") : Re(e.status)
	});
}
function Wt({ rows: e, visible: t }) {
	let [n, r] = (0, Q.useState)({
		pageIndex: 0,
		pageSize: 20
	}), { pageSize: i } = n, a = Math.min(n.pageIndex, Math.max(0, Math.ceil(e.length / i) - 1));
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("ul", {
		className: "-mr-5 flex min-w-0 flex-col",
		children: e.slice(a * i, (a + 1) * i).map((e) => {
			let n = ye(e);
			return /* @__PURE__ */ (0, $.jsxs)("li", {
				"data-status": e.status,
				"data-followup-key": e.followup_key,
				className: "flex min-w-0 flex-col gap-1 border-t border-separator-border py-2.5 pr-10 pl-5",
				children: [
					/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, $.jsxs)("div", {
							className: "flex min-w-0 flex-1 basis-40 flex-wrap items-center gap-x-2 gap-y-1",
							children: [
								/* @__PURE__ */ (0, $.jsx)(ee, {
									taskKey: e.task_key,
									className: "size-4 shrink-0 text-text-secondary"
								}),
								/* @__PURE__ */ (0, $.jsx)("span", {
									className: "min-w-0 break-words text-caption-1-regular text-text-primary",
									children: K(e)
								}),
								/* @__PURE__ */ (0, $.jsx)(Ut, { run: e }),
								n ? /* @__PURE__ */ (0, $.jsx)("span", {
									className: "min-w-0 break-words text-caption-1-regular text-text-secondary",
									children: n
								}) : null
							]
						}), /* @__PURE__ */ (0, $.jsx)(At, {
							run: e,
							visible: t
						})]
					}),
					/* @__PURE__ */ (0, $.jsx)(It, { run: e }),
					Object.keys(e.result_summary || {}).length ? /* @__PURE__ */ (0, $.jsx)("div", {
						className: "w-full min-w-0",
						children: /* @__PURE__ */ (0, $.jsx)(f, {
							findable: !0,
							summary: G("manage:taskCenter.technicalDetails"),
							contentClassName: "pb-2.5",
							children: /* @__PURE__ */ (0, $.jsx)(u, {
								code: JSON.stringify(e.result_summary, null, 2),
								language: "json",
								label: G("manage:taskCenter.taskTechnicalDetails", { task: K(e) })
							})
						})
					}) : null
				]
			}, e.id);
		})
	}), /* @__PURE__ */ (0, $.jsx)(d, {
		label: G("manage:taskCenter.taskDetails"),
		total: e.length,
		pagination: {
			...n,
			pageIndex: a
		},
		onChange: r
	})] });
}
var Gt = (e) => `run-${e.id}-followups`;
function Kt({ run: e, meta: t, progress: n, children: r, error: i, issues: a, followups: o, followupTotal: s = 0, badge: c, resourceActive: l, controlled: d, detailOpen: p, onDetailOpenChange: m }) {
	let [h, g] = (0, Q.useState)(!!o?.some(R)), _ = p ?? h, v = m ?? g, y = (d || [e]).map((e) => e.id), b = s > (o?.length || 0), S = J({
		queryKey: [
			...j,
			"followups",
			y
		],
		enabled: _ && b,
		queryFn: async ({ signal: e }) => (await Promise.all(y.map((t) => oe(`/api/tasks/${t}`, e)))).flatMap((e) => e.followups),
		refetchInterval: Rt(l)
	}), C = (e) => e.status === "running" ? 3 : e.status === "pending" ? 2 : +(e.status === "failed" || e.status === "interrupted"), w = [...(b ? S.data : void 0) || o || []].sort((e, t) => C(t) - C(e) || t.id - e.id), T = w.length, E = Math.max(o?.length || 0, s), D = He(e), k = String(i || "").trim(), A = je(k);
	return /* @__PURE__ */ (0, $.jsxs)("li", {
		id: `run-${e.id}`,
		"data-status": e.status,
		"data-task-key": e.task_key,
		"data-run-id": e.id,
		className: le({
			padding: "none",
			bordered: e.status === "failed" ? "error" : void 0,
			className: "flex flex-col"
		}),
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-2 px-5 py-4",
				children: [
					/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, $.jsxs)("div", {
							className: "flex min-w-0 flex-1 basis-48 flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, $.jsx)(ee, {
									taskKey: e.task_key,
									className: "size-5 shrink-0 text-text-secondary"
								}),
								/* @__PURE__ */ (0, $.jsx)("strong", {
									className: "min-w-0 break-words text-title-3-medium text-text-primary",
									children: K(e)
								}),
								c ?? /* @__PURE__ */ (0, $.jsx)(Ut, { run: e })
							]
						}), /* @__PURE__ */ (0, $.jsx)(At, {
							run: e,
							runs: d
						})]
					}),
					n,
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						children: t
					}),
					/* @__PURE__ */ (0, $.jsx)(It, {
						run: e,
						active: l
					}),
					D ? /* @__PURE__ */ (0, $.jsx)(x, {
						href: D.href,
						"data-task-subject": e.id,
						title: D.label,
						className: "min-w-0 max-w-full self-start truncate text-text-primary",
						children: D.label
					}) : null,
					A ? /* @__PURE__ */ (0, $.jsx)("p", {
						"data-task-error": "",
						className: "text-caption-1-regular text-text-secondary wrap-anywhere",
						children: A
					}) : null,
					r
				]
			}),
			a ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "border-t border-separator-border",
				children: a
			}) : null,
			A && k !== A ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, $.jsx)(f, {
					row: !0,
					findable: !0,
					summary: G("manage:taskCenter.errorDetails"),
					contentClassName: "pb-5",
					children: /* @__PURE__ */ (0, $.jsx)(Ze, {
						label: G("manage:taskCenter.taskErrorDetails", { task: K(e) }),
						children: k
					})
				})
			}) : null,
			E ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, $.jsx)(f, {
					row: !0,
					summary: G("manage:taskCenter.taskDetailsCount", { count: E }),
					contentClassName: "pb-5",
					isOpen: _,
					onOpenChange: v,
					children: /* @__PURE__ */ (0, $.jsxs)("div", {
						id: Gt(e),
						tabIndex: -1,
						className: "flex flex-col gap-2 scroll-mt-20 outline-none",
						children: [
							S.error ? /* @__PURE__ */ (0, $.jsx)(O, {
								titleKey: "manage:taskCenter.detailLoadFailed",
								query: S
							}) : null,
							T < E ? /* @__PURE__ */ (0, $.jsx)("p", {
								className: "text-caption-1-regular text-text-secondary",
								children: G("manage:taskCenter.showingCount", { count: T })
							}) : null,
							/* @__PURE__ */ (0, $.jsx)(Wt, {
								rows: w,
								visible: _
							})
						]
					})
				})
			}) : null,
			Object.keys(e.result_summary || {}).some((e) => !(D && Bt.has(e))) ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, $.jsx)(f, {
					row: !0,
					findable: !0,
					summary: G("manage:taskCenter.technicalDetails"),
					contentClassName: "pb-5",
					children: /* @__PURE__ */ (0, $.jsx)(u, {
						code: JSON.stringify(e.result_summary, null, 2),
						language: "json",
						label: G("manage:taskCenter.taskTechnicalDetails", { task: K(e) })
					})
				})
			}) : null
		]
	});
}
function qt({ run: e, followups: t, followupTotal: n }) {
	let i = e.progress_total || 0, a = e.progress_current || 0, o = e.control?.state, s = o && o !== "running", c = s ? Ht[o] : Oe(e) || G("manage:taskCenter.inProgress"), l = i > 0 ? G("manage:taskCenter.progressItems", { progress: ke(a, i) }) : "", u = `${o || e.status}:${e.progress_params?.stage || e.progress_code || ""}`, d = /* @__PURE__ */ (0, $.jsx)(ne, {
		phase: u,
		children: c
	}), f = me(e.elapsed_seconds), p = [M[e.trigger] || e.trigger, f && G("manage:taskCenter.runningFor", { elapsed: f })].filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, $.jsx)(Kt, {
		run: e,
		meta: p,
		followups: t,
		followupTotal: n,
		progress: s && !(i > 0) ? /* @__PURE__ */ (0, $.jsx)("p", {
			"data-copy-key": `tasks.control.state.${o}`,
			className: "text-caption-1-regular text-text-secondary",
			children: c
		}) : /* @__PURE__ */ (0, $.jsx)(te, {
			embedded: !0,
			kind: ae(e.task_key, String(e.progress_params?.stage || "") || null),
			label: l ? `${c} · ${l}` : c,
			labelContent: l ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				d,
				" · ",
				/* @__PURE__ */ (0, $.jsx)(r, { value: l })
			] }) : d,
			value: Math.min(a, i),
			total: i
		})
	});
}
function Jt({ run: e, followups: t, runs: n, latest: r, followupTotal: i, followupFailed: a = 0, followupCancelled: o = 0 }) {
	let [s, l] = (0, Q.useState)(!!t?.some(R)), u = () => {
		l(!0), requestAnimationFrame(() => {
			let t = document.getElementById(Gt(e));
			if (!t) return;
			let n = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			t.scrollIntoView({
				behavior: n ? "auto" : "smooth",
				block: "start"
			}), t.focus({ preventScroll: !0 });
		});
	}, d = !!(n && n.length > 1 && i), p = d ? [G("manage:taskCenter.processedTotal", { count: i }), a ? /* @__PURE__ */ (0, $.jsx)(et, {
		onPress: u,
		label: G("manage:taskCenter.showFailedDetails", { count: a }),
		children: G("manage:taskCenter.failedCount", { count: a })
	}) : ""].filter(Boolean) : ze(He(e) ? {
		...e.result_summary,
		name: ""
	} : e.result_summary).filter((t) => t !== Fe(e) && t !== je(Fe(e))), m = Be(e), h = De(e, r), g = me(e.elapsed_seconds), _ = n && n.length > 1 ? n[n.length - 1] : void 0, v = (_ ? [
		M[e.trigger] || e.trigger,
		G("manage:taskCenter.lastRuns", { count: n.length }),
		`${B(_.finished_at)} – ${B(e.finished_at)}`
	] : [
		M[e.trigger] || e.trigger,
		B(e.finished_at),
		g && G("manage:taskCenter.took", { elapsed: g })
	]).filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, $.jsxs)(Kt, {
		run: e,
		meta: v,
		error: Fe(e),
		followups: t,
		followupTotal: i,
		controlled: n,
		detailOpen: s,
		onDetailOpenChange: l,
		issues: m.length ? /* @__PURE__ */ (0, $.jsx)(f, {
			row: !0,
			findable: !0,
			summary: G("manage:taskCenter.issueDetailsCount", { count: m.length }),
			contentClassName: "pb-5",
			children: /* @__PURE__ */ (0, $.jsx)(Ze, {
				label: G("manage:taskCenter.issueDetails"),
				children: /* @__PURE__ */ (0, $.jsx)("ul", {
					className: "flex min-w-0 flex-col whitespace-normal",
					"data-task-issues": "",
					children: m.map((e, t) => /* @__PURE__ */ (0, $.jsx)(y, {
						title: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [e.label, e.provider || e.kind ? /* @__PURE__ */ (0, $.jsxs)("span", {
							className: "text-body-2-regular text-text-secondary",
							children: [" · ", [e.provider, e.kind].filter(Boolean).join(" · ")]
						}) : null] }),
						children: /* @__PURE__ */ (0, $.jsx)(Qe, {
							text: e.error,
							className: "text-caption-1-regular text-text-secondary"
						})
					}, `${e.source}-${t}`))
				})
			})
		}) : void 0,
		badge: o && e.status === "succeeded" ? /* @__PURE__ */ (0, $.jsx)(c, {
			color: "rose",
			children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": `tasks.followups.cancelled.${o === i ? "all" : "partial"}`,
				children: G(o === i ? "manage:taskCenter.followupsCanceled" : "manage:taskCenter.someFollowupsCanceled")
			})
		}) : d && a ? /* @__PURE__ */ (0, $.jsx)(c, {
			color: "yellow",
			children: G("manage:taskStatus.issuesFound")
		}) : void 0,
		children: [
			o ? /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-caption-1-regular text-text-secondary",
				children: G("manage:taskCenter.followupsCanceledCount", { count: o })
			}) : null,
			p.length === 1 ? /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-caption-1-regular text-text-secondary wrap-anywhere",
				children: p[0]
			}) : p.length ? /* @__PURE__ */ (0, $.jsx)("ul", {
				className: "flex list-disc flex-col gap-1 pl-5 text-caption-1-regular text-text-secondary wrap-anywhere",
				children: p.map((e, t) => /* @__PURE__ */ (0, $.jsx)("li", { children: e }, t))
			}) : null,
			!m.length && xe(e) && e.task_key === "feed-check" ? /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-2-regular text-text-secondary",
				children: G("manage:taskCenter.noIssueDetails")
			}) : null,
			h ? /* @__PURE__ */ (0, $.jsx)(b, {
				href: h.href,
				size: "small",
				trailingIcon: Se,
				className: "self-start",
				children: h.label
			}) : null
		]
	});
}
function Yt({ runs: e, followups: t, counts: n }) {
	let i = e[0], a = e[e.length - 1], o = L(n, e), s = Math.max(o.total, t.length), l = o.total ? o.settled : t.filter((e) => !R(e)).length, u = o.total ? o.failed : t.filter((e) => e.status === "failed" || e.status === "interrupted").length, d = G("manage:taskCenter.processedProgress", { progress: ke(l, s) }), f = u ? G("manage:taskCenter.failedSuffix", { count: u }) : "", p = [
		M[i.trigger] || i.trigger,
		e.length > 1 ? G("manage:taskCenter.batches", { count: e.length }) : "",
		G("manage:taskCenter.startedAt", { time: B(a.started_at || a.finished_at) })
	].filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, $.jsx)(Kt, {
		run: i,
		meta: p,
		followups: t,
		followupTotal: s,
		resourceActive: !0,
		controlled: e,
		badge: i.control ? /* @__PURE__ */ (0, $.jsx)(Ut, { run: i }) : /* @__PURE__ */ (0, $.jsx)(c, {
			color: "blue",
			children: G("manage:taskStatus.running")
		}),
		progress: /* @__PURE__ */ (0, $.jsx)(te, {
			embedded: !0,
			kind: ae(i.task_key),
			value: l,
			total: s,
			label: d + f,
			labelContent: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(r, { value: d }), f] })
		})
	});
}
function Xt({ title: e, action: t, children: n }) {
	let r = (0, Q.useId)();
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		"aria-labelledby": r,
		className: "flex min-w-0 flex-col gap-3",
		children: [t ? /* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 flex-wrap items-center gap-3",
			children: [/* @__PURE__ */ (0, $.jsx)("h3", {
				id: r,
				className: "text-title-2-medium text-text-primary",
				children: e
			}), t]
		}) : /* @__PURE__ */ (0, $.jsx)("h3", {
			id: r,
			className: "text-title-2-medium text-text-primary",
			children: e
		}), n]
	});
}
function Zt({ live: e = !1, paginate: t = !0, children: n }) {
	let [r, i] = (0, Q.useState)({
		pageIndex: 0,
		pageSize: 20
	}), a = Q.Children.toArray(n), { pageSize: o } = r, s = Math.min(r.pageIndex, Math.max(0, Math.ceil(a.length / o) - 1));
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("ul", {
		"aria-live": e ? "polite" : void 0,
		className: "flex min-w-0 flex-col gap-3",
		children: t ? a.slice(s * o, (s + 1) * o) : a
	}), t ? /* @__PURE__ */ (0, $.jsx)(d, {
		label: G("manage:taskCenter.taskList"),
		total: a.length,
		pagination: {
			...r,
			pageIndex: s
		},
		onChange: i
	}) : null] });
}
function Qt() {
	return /* @__PURE__ */ (0, $.jsx)(Xe, { children: /* @__PURE__ */ (0, $.jsxs)(kt, { children: [
		/* @__PURE__ */ (0, $.jsx)(i, {}),
		/* @__PURE__ */ (0, $.jsx)(St, {}),
		/* @__PURE__ */ (0, $.jsx)($t, {}),
		/* @__PURE__ */ (0, $.jsx)(p, {})
	] }) });
}
function $t() {
	let [e, t] = (0, Q.useState)(1), [n, r] = (0, Q.useState)(20), [i, a] = (0, Q.useState)(""), o = J({
		queryKey: e === 1 && n === 20 && !i ? j : [
			...j,
			"page",
			e,
			n,
			i
		],
		queryFn: ({ signal: t }) => ge(t, e, n, i),
		refetchInterval: Lt,
		placeholderData: (e) => e
	}), [s, c] = (0, Q.useState)(o.data);
	o.data && o.data !== s && c(o.data);
	let l = o.data || s;
	if (!l) return o.error ? /* @__PURE__ */ (0, $.jsx)(O, {
		titleKey: "manage:taskCenter.loadFailed",
		query: o
	}) : /* @__PURE__ */ (0, $.jsx)("div", {
		role: "status",
		"aria-label": G("manage:manageSkeleton.loadingPage"),
		"data-skeleton": "",
		children: /* @__PURE__ */ (0, $.jsx)("div", {
			className: "flex flex-col gap-8",
			inert: !0,
			"aria-hidden": "true",
			dangerouslySetInnerHTML: { __html: Ve() }
		})
	});
	let u = l.finished || [], f = l.working_parents || [], p = [
		...l.running || [],
		...l.skipped || [],
		...u,
		...f
	], h = be(p), g = new Set(p.map((e) => e.id)), v = (e) => e.filter((e) => !(e.followup_key && e.parent_run_id != null && g.has(e.parent_run_id))), y = v(u), b = l.followup_counts || {}, x = (e) => e.flatMap((e) => h.get(e.id) || []), C = [...y, ...v(f)].filter((e) => L(b, [e]).active > 0 || h.get(e.id)?.some(R)).sort((e, t) => t.id - e.id), w = v(l.running || []), T = v(l.skipped || []), E = y.filter((e) => !C.includes(e) && !T.some((t) => t.id === e.id)), D = (e) => (h.get(e.id) || []).every((e) => e.status === "succeeded" && !xe(e)) && L(b, [e]).failed === 0, k = ve(E, (e) => we(e) && (D(e) || zt.has(e.task_key))), A = _e(C, (e) => e.control?.state || "").sort((e, t) => t.run.id - e.run.id), M = Te(p), ee = !w.length && !C.length && !T.length && !E.length && !i;
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		o.error ? /* @__PURE__ */ (0, $.jsx)(O, {
			titleKey: "manage:taskCenter.loadFailed",
			query: o
		}) : null,
		l.available === !1 ? /* @__PURE__ */ (0, $.jsx)(S, {
			tone: "warning",
			children: l.message || G("manage:taskCenter.tableNotReady")
		}) : null,
		ee ? /* @__PURE__ */ (0, $.jsx)(m, {
			icon: Ue,
			title: G("manage:taskCenter.emptyTitle"),
			children: G("manage:taskCenter.emptyText")
		}) : /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
			/* @__PURE__ */ (0, $.jsx)(Xt, {
				title: G("manage:taskCenter.inProgress"),
				children: w.length || C.length ? /* @__PURE__ */ (0, $.jsxs)(Zt, {
					live: !0,
					children: [w.map((e) => /* @__PURE__ */ (0, $.jsx)(qt, {
						run: e,
						followups: h.get(e.id),
						followupTotal: L(b, [e]).total
					}, e.id)), A.map(({ run: e, runs: t }) => /* @__PURE__ */ (0, $.jsx)(Yt, {
						runs: t,
						followups: x(t),
						counts: b
					}, e.id))]
				}) : /* @__PURE__ */ (0, $.jsx)(S, {
					tone: "neutral",
					children: G("manage:taskCenter.noneRunning")
				})
			}),
			T.length ? /* @__PURE__ */ (0, $.jsx)(Xt, {
				title: G("manage:taskCenter.skipped"),
				children: /* @__PURE__ */ (0, $.jsx)(Zt, { children: T.map((e) => /* @__PURE__ */ (0, $.jsx)(Jt, {
					run: e,
					latest: M.has(e.id),
					followups: h.get(e.id)
				}, e.id)) })
			}) : null,
			E.length || l.finished_total || i ? /* @__PURE__ */ (0, $.jsxs)(Xt, {
				title: G("manage:taskCenter.recentlyCompleted"),
				action: /* @__PURE__ */ (0, $.jsx)(_, {
					label: G("manage:taskCenter.search"),
					value: i,
					onQuery: (e) => {
						a(e), t(1);
					}
				}),
				children: [
					i && !l.finished_total ? /* @__PURE__ */ (0, $.jsx)(S, {
						tone: "neutral",
						children: G("manage:taskCenter.noMatches")
					}) : null,
					E.length ? /* @__PURE__ */ (0, $.jsx)(Zt, {
						paginate: !1,
						children: k.map(({ run: e, runs: t }) => {
							let n = L(b, t);
							return /* @__PURE__ */ (0, $.jsx)(Jt, {
								run: e,
								runs: t,
								latest: M.has(e.id),
								followups: x(t),
								followupTotal: n.total,
								followupFailed: n.failed,
								followupCancelled: n.cancelled
							}, e.id);
						})
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(d, {
						label: G("manage:taskCenter.recentlyCompleted"),
						total: l.finished_total ?? y.length,
						unit: G("manage:taskCenter.footerUnit"),
						pageUnit: G("manage:taskCenter.footerPageUnit"),
						pagination: {
							pageIndex: (l.finished_page || e) - 1,
							pageSize: n
						},
						onChange: (i) => {
							i.pageIndex + 1 === e && i.pageSize === n ? o.refetch() : (t(i.pageIndex + 1), r(i.pageSize));
						}
					})
				]
			}) : null
		] })
	] });
}
export { Qt as ActivityPage };

//# debugId=c62cb3e7-16c4-4e16-93c8-837b8cbcd0a5