(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "2cbda5cb-6490-44b8-960b-6bd20a241d74", e._sentryDebugIdIdentifier = "sentry-dbid-2cbda5cb-6490-44b8-960b-6bd20a241d74");
	} catch {}
})();
import { API as e, ActionSpinner as t, AnimatedNumber as n, BackgroundIssues as r, Button as i, CATALOG_VISIBILITY_QUERIES as a, Checkbox as o, Chip as s, Choice as c, CodeBlock as l, DataTableFooter as u, Disclosure as d, DownloadsPanel as f, EmptyState as p, Gg as m, HN as h, IndexSearch as g, IntentRow as _, IssueRow as v, LinkButton as y, NameLink as b, Note as x, OV as S, Problem as C, ProcessingMode as w, PtLineage as T, PtSearch as E, QueryErrorNote as D, RUNNING_POLL_MS as O, States as k, TASKS_KEY as A, TRIGGER_LABELS as j, TaskIcon as M, TaskProgress as ee, TaskStage as te, V1ApiError as ne, __toESM as re, activityKind as ie, apiGet as ae, block as N, busyProps as oe, card as se, cardClass as ce, codedText as le, confirmModal as ue, controlTask as de, cx as fe, date as P, elapsedText as pe, enc as F, errorMessage as me, fetchTasks as he, fmtSize as ge, foldByKind as _e, foldRoutine as ve, followupDetail as ye, followupTally as I, groupFollowups as be, hasResultProblems as xe, i2 as Se, interfaceLanguage as Ce, isActive as L, isRoutine as we, label as R, latestOfKind as Te, momentText as z, note as B, pollInterval as Ee, problemDestination as De, progressLabel as Oe, progressText as ke, pt as V, queryClient as Ae, readableErrorHeadline as je, refreshPt as H, requestKey as Me, require_jsx_runtime as Ne, require_react as Pe, row as U, runError as W, setTaskSpeed as Fe, stack as G, statusLabel as Ie, summaryItems as Le, t as K, taskIssues as Re, taskName as q, taskRunSectionsSkeleton as ze, taskSubject as Be, uo as Ve, useAction as J, useInfiniteQuery as He, useMutation as Ue, useMutationState as We, useQuery as Y, useQueryClient as Ge, useRead as X, v1Get as Z, v1Send as Ke, withBackoff as qe, write as Je } from "./peach-app.js";
import { Page as Ye } from "./peach-app.page-QAncjzM1.js";
import { StatusCount as Xe } from "./peach-app.status-count-yvlPnLnE.js";
import { ErrorDetails as Ze, ErrorExcerpt as Qe } from "./peach-app.error-excerpt-B9W5QtRH.js";
// src/react/pt/organize/command.tsx
var Q = /* @__PURE__ */ re(Pe(), 1), $ = Ne();
function $e() {
	let [t, n] = (0, Q.useState)(""), [r, o] = (0, Q.useState)(!1), s = J(), c = Y({
		queryKey: ["pt-operation", t],
		enabled: !!t,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: n }) => Z(e + "operations/" + F(t), n),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 3e3 : !1
	}), l = c.data, u = l && ![
		"pending",
		"running",
		"unknown"
	].includes(l.state), d = s.busy || r || !!t && !u;
	return (0, Q.useEffect)(() => {
		if (t && u) {
			H();
			for (let e of ["item", ...a]) Ae.invalidateQueries({ queryKey: [e] });
		}
	}, [t, u]), {
		submit: (e, t) => s.run(async () => {
			if (!d) {
				n("");
				try {
					let r = await Je("organization/" + e, {
						...t,
						idempotency_key: Me()
					});
					if (!r?.operation_id) throw Error();
					n(r.operation_id);
				} catch (e) {
					throw (!(e instanceof ne) || e.status >= 500) && o(!0), e;
				}
			}
		}),
		blocked: d,
		feedback: /* @__PURE__ */ (0, $.jsxs)("div", {
			className: G,
			role: "status",
			children: [
				l && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
					/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
						V("planProgress"),
						" · ",
						R(l.state),
						" ",
						l.progress != null && Math.round(l.progress * 100) + "%"
					] }),
					l.reason && /* @__PURE__ */ (0, $.jsx)("span", { children: R(l.reason) }),
					l.results.map((e, t) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
						e.plan_id,
						" · ",
						R(e.organization_state),
						" ",
						e.reason && R(e.reason)
					] }, t))
				] }),
				/* @__PURE__ */ (0, $.jsx)(C, { error: s.error || c.error }),
				(r || l?.state === "unknown" || c.error) && /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex min-w-0 flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, $.jsx)("span", { children: V("planUnknown") }), /* @__PURE__ */ (0, $.jsx)(i, {
						size: "small",
						variant: "secondary",
						onClick: () => t ? c.refetch() : H(),
						children: V("reconcile")
					})]
				})
			]
		})
	};
}
// src/react/pt/organize/organization.tsx
function et({ plan: e }) {
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: G,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
				R(e.strategy),
				" · ",
				V("spaceRequired"),
				" ",
				ge(e.required_bytes)
			] }),
			e.conflicts.length > 0 && /* @__PURE__ */ (0, $.jsxs)("div", {
				role: "alert",
				children: [/* @__PURE__ */ (0, $.jsx)("p", { children: V("planConflict") }), e.conflicts.map((e, t) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
					R(e.reason),
					" ",
					e.target_rel_path
				] }, t))]
			}),
			e.items.map((e) => /* @__PURE__ */ (0, $.jsxs)("div", { children: [/* @__PURE__ */ (0, $.jsxs)("span", {
				className: B,
				children: [
					R(e.kind),
					" · ",
					ge(e.size_bytes),
					" · ",
					R(e.state),
					" ",
					e.reason && R(e.reason)
				]
			}), /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				e.source_rel_path,
				" → ",
				e.target_rel_path
			] })] }, e.target_rel_path + e.file_index))
		]
	});
}
function tt({ task: e, apply: t, previous: n }) {
	let r = J(), [a, s] = (0, Q.useState)(), [c, l] = (0, Q.useState)(!1), u = a?.confirmation_expires_at && Math.min(Date.parse(a.confirmation_expires_at), Date.parse(a.expires_at));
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
				V("sourceFiles"),
				" · ",
				R(e.mapping_mode)
			] }),
			d.map((e) => /* @__PURE__ */ (0, $.jsx)(o, {
				isDisabled: r.busy,
				isSelected: !f.includes(e.remote_index),
				onChange: (t) => {
					s(void 0), p(t ? f.filter((t) => t !== e.remote_index) : [...f, e.remote_index]);
				},
				children: e.source_rel_path
			}, e.remote_index)),
			!h && /* @__PURE__ */ (0, $.jsx)("p", {
				role: "alert",
				children: V("allParts")
			}),
			r.busy && /* @__PURE__ */ (0, $.jsx)("p", {
				role: "status",
				children: V("planPreparing")
			}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				className: U,
				children: /* @__PURE__ */ (0, $.jsx)(i, {
					size: "small",
					variant: "secondary",
					disabled: r.busy || !h,
					onClick: () => r.run(async () => {
						s(void 0);
						let t = await Je("organization/preview", {
							task_id: e.id,
							mapping_id: e.mapping_id,
							strategy: e.mapping_mode,
							selected_files: m.map((e) => e.remote_index),
							template_revision: 1
						});
						l(!!t.confirmation_id && !(Math.min(Date.parse(t.confirmation_expires_at || ""), Date.parse(t.expires_at)) > Date.now())), s(t);
					}),
					children: V(n || c ? "retryPlan" : "previewPlan")
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(C, { error: r.error }),
			a && /* @__PURE__ */ (0, $.jsx)(et, { plan: a }),
			a?.confirmation_id && u && !a.conflict_count && !a.conflicts.length && (c ? /* @__PURE__ */ (0, $.jsx)("p", {
				role: "alert",
				children: V("planExpired")
			}) : /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(i, {
					size: "small",
					disabled: r.busy,
					onClick: () => {
						Date.now() >= u ? l(!0) : (s(void 0), t(a));
					},
					children: V("applyPlan")
				}), /* @__PURE__ */ (0, $.jsxs)("span", {
					className: "text-body-2-regular text-text-tertiary",
					children: [
						V("validUntil"),
						" ",
						P(a.confirmation_expires_at)
					]
				})]
			}))
		]
	});
}
function nt(e) {
	return e.ownership !== "adopted_observe" && !e.stale && e.download_state === "completed" && e.asset_ids.length && e.mapping_id && ["hardlink", "copy"].includes(e.mapping_mode || "");
}
function rt({ plan: e, revert: t }) {
	let [n, r] = (0, Q.useState)(!1);
	return n ? /* @__PURE__ */ (0, $.jsxs)("section", {
		className: N,
		children: [
			/* @__PURE__ */ (0, $.jsx)("p", { children: V("revertHelp") }),
			e.items.map((e) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				V(e.created_here ? "removeDerived" : "keepDerived"),
				" · ",
				e.target_rel_path
			] }, e.target_rel_path + e.file_index)),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: U,
				children: [/* @__PURE__ */ (0, $.jsx)(i, {
					size: "small",
					variant: "danger",
					onClick: () => {
						r(!1), t(e);
					},
					children: V("confirmRevert")
				}), /* @__PURE__ */ (0, $.jsx)(i, {
					size: "small",
					variant: "secondary",
					onClick: () => r(!1),
					children: V("back")
				})]
			})
		]
	}) : /* @__PURE__ */ (0, $.jsx)("div", {
		className: U,
		children: /* @__PURE__ */ (0, $.jsx)(i, {
			size: "small",
			variant: "secondary",
			onClick: () => r(!0),
			children: V(e.revert_phase === "cleanup" ? "resumeRevert" : "revert")
		})
	});
}
function it({ id: e, writable: t, apply: n, revert: r }) {
	let i = X("organization/plans/" + F(e), 1e4), a = i.data, o = t && a && !a.revert_phase && [
		"failed",
		"conflict",
		"planned"
	].includes(a.organization_state), s = X(o ? "tasks/" + F(a.client_task_id) : "", 1e4), c = s.data;
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: G,
		children: [
			/* @__PURE__ */ (0, $.jsx)(C, { error: i.error || s.error }),
			a && /* @__PURE__ */ (0, $.jsx)(et, { plan: a }),
			t && a && !i.error && (a.revertible || a.revert_phase === "cleanup") && /* @__PURE__ */ (0, $.jsx)(rt, {
				plan: a,
				revert: r
			}, a.revision),
			o && c && !s.error && !i.error && (nt(c) && c.mapping_id === a.mapping_id && c.mapping_mode === a.strategy ? /* @__PURE__ */ (0, $.jsx)(tt, {
				task: c,
				previous: a,
				apply: n
			}, e + ":" + a.revision) : /* @__PURE__ */ (0, $.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: V("planChanged")
			}))
		]
	});
}
function at({ writable: t, apply: n, revert: r }) {
	let [a, o] = (0, Q.useState)(""), s = He({
		queryKey: ["pt", "organization/plans"],
		initialPageParam: "",
		gcTime: 0,
		retry: !1,
		refetchInterval: 15e3,
		queryFn: ({ pageParam: t, signal: n }) => Z(e + "organization/plans" + (t ? "?cursor=" + F(t) : ""), n),
		getNextPageParam: (e) => e.next_cursor || void 0
	}), c = s.data?.pages.flatMap((e) => e.items);
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: N,
		children: [
			/* @__PURE__ */ (0, $.jsx)("strong", { children: V("plans") }),
			/* @__PURE__ */ (0, $.jsx)(C, {
				error: s.error,
				retry: s.refetch
			}),
			c?.length === 0 && /* @__PURE__ */ (0, $.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: V("planEmpty")
			}),
			c?.map((e) => /* @__PURE__ */ (0, $.jsxs)("article", {
				className: N,
				children: [/* @__PURE__ */ (0, $.jsxs)("div", {
					className: U,
					children: [
						/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
							V("task"),
							" ",
							e.client_task_id,
							" · ",
							R(e.strategy),
							" · ",
							R(e.organization_state)
						] }),
						e.conflict_count > 0 && /* @__PURE__ */ (0, $.jsx)("span", { children: V("planCount", { total: e.conflict_count }) }),
						/* @__PURE__ */ (0, $.jsx)("span", {
							className: B,
							children: P(e.updated_at)
						}),
						/* @__PURE__ */ (0, $.jsx)(i, {
							size: "small",
							variant: "secondary",
							"aria-expanded": e.plan_id === a,
							onClick: () => o(e.plan_id === a ? "" : e.plan_id),
							children: V(e.plan_id === a ? "collapse" : "viewPlan")
						})
					]
				}), e.plan_id === a && /* @__PURE__ */ (0, $.jsx)(it, {
					id: a,
					writable: t && !s.error,
					apply: n,
					revert: r
				})]
			}, e.plan_id)),
			s.hasNextPage && /* @__PURE__ */ (0, $.jsx)(i, {
				size: "small",
				variant: "secondary",
				disabled: s.isFetching,
				onClick: () => s.fetchNextPage(),
				children: V("more")
			})
		]
	});
}
function ot({ tasks: e, writable: t }) {
	let n = $e(), [r, a] = (0, Q.useState)(!1), [o, s] = (0, Q.useState)(""), l = (e) => {
		a(!1), n.submit("apply", {
			plan_id: e.plan_id,
			confirmation_id: e.confirmation_id,
			expected_revision: e.revision
		});
	}, u = e.filter(nt).map((e) => ({
		id: e.id,
		label: e.title + " · " + e.downloader_label
	})), d = o || (u.length === 1 ? u[0].id : ""), f = X(t && r && d ? "tasks/" + F(d) : "", 1e4), p = f.data;
	return /* @__PURE__ */ (0, $.jsxs)("aside", {
		className: se,
		children: [
			/* @__PURE__ */ (0, $.jsx)("h2", {
				className: "text-title-2-medium text-text-primary",
				children: V("organization")
			}),
			/* @__PURE__ */ (0, $.jsx)("p", {
				className: B,
				children: V("organizationHelp")
			}),
			n.feedback,
			!t && /* @__PURE__ */ (0, $.jsx)("span", {
				className: "text-body-2-regular text-text-tertiary",
				children: V("planSetup")
			}),
			t && !n.blocked && (u.length ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-2",
				children: /* @__PURE__ */ (0, $.jsx)(i, {
					size: "small",
					variant: "secondary",
					"aria-expanded": r,
					onClick: () => a(!r),
					children: V(r ? "collapse" : "newPlan")
				})
			}), r && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				/* @__PURE__ */ (0, $.jsx)(c, {
					name: "task",
					options: u,
					value: d,
					select: s
				}),
				/* @__PURE__ */ (0, $.jsx)(C, {
					error: f.error,
					retry: f.refetch
				}),
				p && !f.error && nt(p) && /* @__PURE__ */ (0, $.jsx)(tt, {
					task: p,
					apply: l
				}, p.id + ":" + p.mapping_id)
			] })] }) : /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: V("planSetup")
			})),
			/* @__PURE__ */ (0, $.jsx)(at, {
				writable: t && !n.blocked,
				apply: l,
				revert: (e) => {
					a(!1), n.submit("plans/" + F(e.plan_id) + "/revert", { expected_revision: e.revision });
				}
			})
		]
	});
}
// src/react/pt/tasks.tsx
var st = ["remove_keep_files", "release_control"], ct = [
	"start",
	"stop",
	"verify",
	...st
];
function lt({ task: t }) {
	let [n, r] = (0, Q.useState)(), [a, o] = (0, Q.useState)(""), [s, c] = (0, Q.useState)(!1), l = J(), u = "tasks/" + F(t.id), d = Y({
		queryKey: ["pt-operation", a],
		enabled: !!a,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: t }) => Z(e + "operations/" + F(a), t),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 3e3 : !1
	}), f = d.data?.state;
	(0, Q.useEffect)(() => {
		f && !["pending", "running"].includes(f) && H();
	}, [f]), (0, Q.useEffect)(() => {
		if (!n) return;
		if (t.stale || n.revision !== t.revision || !t.allowed_actions.includes(n.action)) {
			r(void 0);
			return;
		}
		let e = setTimeout(() => r(void 0), Math.max(0, Date.parse(n.expires_at) - Date.now()));
		return () => clearTimeout(e);
	}, [n, t]);
	let p = l.busy || t.stale || s || !(!a || f && ![
		"pending",
		"running",
		"unknown"
	].includes(f)), m = (n, i) => l.run(async () => {
		let a = {
			action: n,
			expected_revision: t.revision
		};
		if (!i && st.includes(n)) {
			let i = await Ke(e + u + "/preview", a);
			r({
				...i,
				action: n,
				revision: t.revision
			});
		} else if (r(void 0), !i || i.impact.keep_files && i.revision === t.revision && Date.parse(i.expires_at) > Date.now()) {
			o("");
			try {
				let e = await Je(u + "/actions", {
					...a,
					idempotency_key: Me(),
					confirmation_id: i?.confirmation_id
				});
				o(e.operation_id);
			} catch (e) {
				throw (!(e instanceof ne) || e.status >= 500) && c(!0), e;
			}
		}
	});
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		n ? /* @__PURE__ */ (0, $.jsxs)("div", {
			className: N,
			children: [
				/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
					V(n.action),
					" · ",
					n.impact.downloader_label
				] }),
				/* @__PURE__ */ (0, $.jsx)("span", { children: V(n.impact.remote_change ? "remoteImpact" : "localImpact", {
					files: n.impact.file_count,
					assets: n.impact.asset_ids.length
				}) }),
				/* @__PURE__ */ (0, $.jsxs)("span", {
					className: B,
					children: [
						V("validUntil"),
						" ",
						P(n.expires_at)
					]
				}),
				/* @__PURE__ */ (0, $.jsxs)("div", {
					className: U,
					children: [/* @__PURE__ */ (0, $.jsx)(i, {
						size: "small",
						variant: "danger",
						disabled: p || !n.impact.keep_files,
						onClick: () => m(n.action, n),
						children: V("confirmAction")
					}), /* @__PURE__ */ (0, $.jsx)(i, {
						size: "small",
						variant: "secondary",
						disabled: l.busy,
						onClick: () => r(void 0),
						children: V("back")
					})]
				})
			]
		}) : /* @__PURE__ */ (0, $.jsx)("div", {
			className: U,
			children: ct.filter((e) => t.allowed_actions.includes(e)).map((e) => /* @__PURE__ */ (0, $.jsx)(i, {
				size: "small",
				variant: "secondary",
				disabled: p,
				onClick: () => m(e),
				children: V(e)
			}, e))
		}),
		a && /* @__PURE__ */ (0, $.jsxs)("div", {
			role: "status",
			className: "flex min-w-0 flex-wrap items-center gap-2",
			children: [
				V("result"),
				" · ",
				R(f || "pending"),
				" ",
				d.data?.reason && R(d.data.reason),
				(f === "unknown" || d.error) && /* @__PURE__ */ (0, $.jsx)(i, {
					size: "small",
					variant: "secondary",
					onClick: () => d.refetch(),
					children: V("reconcile")
				})
			]
		}),
		s && /* @__PURE__ */ (0, $.jsx)("div", {
			role: "alert",
			children: V("uncertain")
		}),
		/* @__PURE__ */ (0, $.jsx)(C, { error: l.error || d.error })
	] });
}
function ut({ task: e, writable: t }) {
	let [n, r] = (0, Q.useState)(!1), a = X(n ? "tasks/" + F(e.id) : "", 1e4), o = e.ownership === "adopted_observe";
	return /* @__PURE__ */ (0, $.jsxs)("article", {
		className: N,
		children: [
			/* @__PURE__ */ (0, $.jsx)("strong", { children: e.title || e.id }),
			/* @__PURE__ */ (0, $.jsxs)("span", {
				className: B,
				children: [
					e.downloader_label,
					" · ",
					R(e.ownership),
					" ",
					e.hidden && V("hidden")
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(k, {
				data: e,
				progress: e.progress
			}),
			!o && t && /* @__PURE__ */ (0, $.jsx)(lt, { task: e }),
			/* @__PURE__ */ (0, $.jsx)("div", {
				className: U,
				children: /* @__PURE__ */ (0, $.jsx)(i, {
					size: "small",
					variant: "secondary",
					"aria-expanded": n,
					onClick: () => r(!n),
					children: V(n ? "collapse" : "files")
				})
			}),
			n && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				/* @__PURE__ */ (0, $.jsx)(C, {
					error: a.error,
					retry: a.refetch
				}),
				a.data?.files?.map((e) => /* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-2-regular text-text-tertiary",
					children: e.source_rel_path
				}, e.file_index)),
				(a.data?.asset_ids || e.asset_ids).map((e) => /* @__PURE__ */ (0, $.jsx)(T, { id: e }, e))
			] })
		]
	});
}
function dt() {
	let t = X("status", 15e3), n = He({
		queryKey: ["pt", "activity-downloads"],
		initialPageParam: "",
		gcTime: 0,
		retry: !1,
		refetchOnMount: "always",
		refetchInterval: 5e3,
		queryFn: ({ pageParam: t, signal: n }) => Z(e + "activity-downloads" + (t ? "?cursor=" + F(t) : ""), n),
		getNextPageParam: (e) => e.client_tasks?.next_cursor || void 0
	}), r = n.data?.pages[0], a = !(!t.data?.writable || t.error || n.error), o = n.data?.pages.flatMap((e) => e.client_tasks?.items || []) || [];
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("aside", {
		className: se,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: U,
				children: [/* @__PURE__ */ (0, $.jsx)("h2", {
					className: "text-title-2-medium text-text-primary",
					children: V("tasks")
				}), r?.as_of && /* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-2-regular text-text-tertiary",
					children: P(r.as_of)
				})]
			}),
			/* @__PURE__ */ (0, $.jsx)(C, {
				error: n.error || t.error,
				retry: H
			}),
			t.data?.mounts?.filter((e) => e.state !== "online").map((e) => /* @__PURE__ */ (0, $.jsxs)("p", {
				role: "status",
				children: [
					V("mount"),
					" · ",
					e.id,
					" · ",
					R(e.state)
				]
			}, e.id)),
			r?.pending_intents?.map((e) => /* @__PURE__ */ (0, $.jsx)(_, {
				value: e,
				writable: a,
				destination: t.data?.downloaders.find((t) => t.id === e.downloader_id)?.label
			}, e.intent_id)),
			a && /* @__PURE__ */ (0, $.jsx)(E, {}),
			o.map((e) => /* @__PURE__ */ (0, $.jsx)(ut, {
				task: e,
				writable: a
			}, e.id)),
			r?.client_tasks && !r.client_tasks.items.length && /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: V("noTasks")
			}),
			n.hasNextPage && /* @__PURE__ */ (0, $.jsx)(i, {
				size: "small",
				variant: "secondary",
				disabled: n.isFetching,
				onClick: () => n.fetchNextPage(),
				children: V("more")
			}),
			r?.legacy_tasks?.length ? /* @__PURE__ */ (0, $.jsxs)("details", {
				className: N,
				children: [/* @__PURE__ */ (0, $.jsx)("summary", { children: V("legacy") }), r.legacy_tasks.map((e) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
					e.code,
					" · ",
					e.provider,
					" · ",
					R(e.state),
					" · ",
					P(e.updated_at)
				] }, e.id))]
			}) : null
		]
	}), t.data?.organizable !== void 0 && /* @__PURE__ */ (0, $.jsx)(ot, {
		tasks: o,
		writable: a && t.data.organizable
	})] });
}
// src/react/activity/task-controls.tsx
var ft = ["task-control"], pt = {
	pause: S,
	resume: m,
	cancel: h
}, mt = {
	pause: K("manage:shared.pause"),
	resume: K("manage:shared.resume"),
	cancel: K("manage:taskControls.cancelTask")
}, ht = {
	pause: K("manage:taskControls.pauseFollowups"),
	resume: K("manage:taskControls.resumeFollowups"),
	cancel: K("manage:taskControls.cancelFollowups")
}, gt = (0, Q.createContext)(null);
function _t({ command: e, error: t, className: n }) {
	let r = (e.followups ? ht : mt)[e.action];
	return /* @__PURE__ */ (0, $.jsx)(x, {
		tone: "error",
		className: n,
		title: K("manage:taskControls.actionFailed", {
			task: e.label,
			action: r
		}),
		children: me(t)
	});
}
function vt({ children: e }) {
	let [t, n] = (0, Q.useState)(() => /* @__PURE__ */ new Set()), r = (0, Q.useCallback)((e) => (n((t) => new Set(t).add(e)), () => n((t) => {
		let n = new Set(t);
		return n.delete(e), n;
	})), []), i = We({
		filters: { mutationKey: ft },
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
	return /* @__PURE__ */ (0, $.jsxs)(gt.Provider, {
		value: {
			failed: o,
			registerInline: r
		},
		children: [s.length ? /* @__PURE__ */ (0, $.jsx)("div", {
			"data-task-control-feedback": "",
			className: "flex min-w-0 flex-col gap-2",
			children: s.map((e) => /* @__PURE__ */ (0, $.jsx)(_t, { ...e }, e.command.id))
		}) : null, e]
	});
}
function yt({ run: e, runs: n = [e], visible: r = !0 }) {
	let a = (0, Q.useContext)(gt), o = Ge(), s = (0, Q.useRef)({
		change: !1,
		cancel: !1,
		confirmation: !1
	}), c = () => {
		o.invalidateQueries({ queryKey: A });
	}, l = async (e) => {
		let t = null;
		for (let r of n) try {
			await de(r.id, e.action);
		} catch (e) {
			t ??= e;
		}
		if (t !== null) throw t;
	}, u = Ue({
		mutationKey: [
			...ft,
			e.id,
			"change"
		],
		mutationFn: l,
		onSettled: () => {
			s.current.change = !1, c();
		}
	}), d = Ue({
		mutationKey: [
			...ft,
			e.id,
			"cancel"
		],
		mutationFn: l,
		onSettled: () => {
			s.current.cancel = !1, c();
		}
	}), f = Ue({
		mutationFn: async (e) => {
			let t = (await Promise.allSettled(n.map((t) => Fe(t.id, e)))).find((e) => e.status === "rejected");
			if (t?.status === "rejected") throw t.reason;
		},
		onSettled: c
	}), p = (e.control?.actions || []).filter((e) => e !== "set_speed"), m = !!(e.control?.actions.includes("set_speed") && e.control.speed_mode), h = !L(e), g = d.isPending || d.isSuccess, _ = !!p.length || m, v = a?.failed.get(e.id), y = r && _, b = a?.registerInline;
	if ((0, Q.useLayoutEffect)(() => {
		if (y) return b?.(e.id);
	}, [
		y,
		b,
		e.id
	]), !_) return null;
	let S = (t) => {
		let r = {
			id: e.id,
			label: q(e),
			action: t,
			followups: h
		};
		if (t === "cancel") {
			if (s.current.cancel || s.current.confirmation || d.isSuccess) return;
			s.current.confirmation = !0, ue({
				title: K(h ? "manage:taskControls.cancelFollowupsTitle" : "manage:taskControls.cancelTaskTitle", { task: q(e) }),
				body: h ? n.length > 1 ? K("manage:taskControls.cancelBatchFollowupsBody", { count: n.length }) : K("manage:taskControls.cancelFollowupsBody") : K("manage:taskControls.cancelTaskBody"),
				confirmLabel: K(h ? "manage:taskControls.cancelFollowups" : "manage:shared.cancelTask"),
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
				"aria-label": K(h ? "manage:taskControls.followupsGroupLabel" : "manage:taskControls.groupLabel", { task: q(e) }),
				className: "flex flex-wrap items-center justify-end gap-2",
				children: [m ? /* @__PURE__ */ (0, $.jsx)(w, {
					value: e.control.speed_mode,
					busy: f.isPending || g,
					animate: e.control?.state === "running",
					onChange: (e) => f.mutate(e)
				}) : null, p.map((e) => {
					let n = (h ? ht : mt)[e], r = e === "cancel" ? d.isPending : u.isPending && u.variables?.action === e, a = e === "cancel" ? g : u.isPending || g;
					return /* @__PURE__ */ (0, $.jsx)(i, {
						type: "button",
						variant: "secondary",
						size: "small",
						leadingIcon: r ? t : pt[e],
						"aria-label": n,
						title: n,
						...oe(r),
						"aria-disabled": a || void 0,
						onClick: () => S(e),
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-copy-key": `tasks.control.action.${h ? "followups." : ""}${e}`,
							children: n
						})
					}, e);
				})]
			}),
			y && v && v.command.action !== "cancel" ? /* @__PURE__ */ (0, $.jsx)(_t, {
				...v,
				className: "mt-2"
			}) : null,
			f.error ? /* @__PURE__ */ (0, $.jsx)(x, {
				tone: "error",
				children: me(f.error)
			}) : null
		]
	});
}
// src/react/activity/resource-chip.tsx
var bt = {
	blue: "bg-status-blue-text text-background-primary-default",
	purple: "bg-status-purple-text text-background-primary-default",
	cyan: "bg-status-cyan-text text-background-primary-default"
};
function xt({ color: e, high: t, ...n }) {
	return t ? /* @__PURE__ */ (0, $.jsx)("span", {
		...n,
		className: fe("inline-flex items-center justify-center rounded-md px-1.5 py-1 whitespace-nowrap text-caption-1-medium", bt[e])
	}) : /* @__PURE__ */ (0, $.jsx)(s, {
		variant: "caption",
		color: e,
		...n
	});
}
// src/react/activity/task-resources.tsx
var St = {
	cpu: {
		name: "CPU",
		color: "blue"
	},
	gpu: {
		name: "GPU",
		color: "purple"
	},
	network: {
		name: K("manage:taskResources.network"),
		color: "cyan"
	}
};
function Ct(e) {
	return e.state === "sampling" ? K("manage:taskResources.sampling") : e.via === "cloud" ? K("manage:taskResources.viaCloudDrive") : K("manage:taskResources.unavailable");
}
function wt(e, t) {
	return t === 0 ? K("manage:taskResources.idle") : e === "network" ? `${ge(t)}/s` : `${t.toLocaleString(Ce, { maximumFractionDigits: 1 })}%`;
}
function Tt({ run: e, active: t = L(e) || !!e.control }) {
	if (!t || !e.resources) return null;
	let r = e.resources;
	return /* @__PURE__ */ (0, $.jsx)("div", {
		"data-task-resources": e.id,
		className: "flex min-w-0 flex-wrap items-center gap-2",
		children: [
			"cpu",
			"gpu",
			"network"
		].map((e) => {
			let t = r[e], i = St[e], a = e === "network" ? r.network.bytes_per_second : r[e].percent, o = t.state === "ready" && a !== null, s = o && t.high, c = o ? wt(e, a) : Ct(t), l = [t.reason ? le(t, "reason") : "", s ? K("manage:taskResources.highUsage") : ""].filter(Boolean).join("\n");
			return /* @__PURE__ */ (0, $.jsx)(xt, {
				color: i.color,
				high: s,
				tabIndex: l ? 0 : void 0,
				title: l || void 0,
				"data-task-resource": e,
				"data-resource-state": t.state,
				"data-resource-via": t.via,
				"data-resource-high": s || void 0,
				"data-resource-idle": o && a === 0 || void 0,
				"data-copy-ignore": "",
				children: /* @__PURE__ */ (0, $.jsxs)("span", {
					className: "inline-flex items-baseline gap-1",
					children: [
						/* @__PURE__ */ (0, $.jsx)("span", { children: i.name }),
						" ",
						o && a !== 0 ? /* @__PURE__ */ (0, $.jsx)(n, { value: c }) : /* @__PURE__ */ (0, $.jsx)("span", { children: c })
					]
				})
			}, e);
		})
	});
}
// src/react/activity/activity-page.tsx
var Et = qe(Ee), Dt = (e) => qe(() => e ? O : !1), Ot = /* @__PURE__ */ new Set(["upgrade-repairs"]), kt = /* @__PURE__ */ new Set(["asset_id", "name"]), At = {
	succeeded: "lime",
	failed: "rose",
	cancelled: "rose",
	interrupted: "yellow",
	running: "blue",
	pending: "neutral"
}, jt = {
	running: K("manage:taskStatus.running"),
	pausing: K("manage:taskStatus.pausing"),
	paused: K("manage:taskStatus.paused"),
	cancelling: K("manage:taskStatus.canceling")
};
function Mt({ run: e }) {
	let t = e.control?.state;
	if (t && (t !== "running" || !L(e))) return /* @__PURE__ */ (0, $.jsx)(s, {
		color: t === "running" ? "blue" : "neutral",
		children: /* @__PURE__ */ (0, $.jsx)("span", {
			"data-copy-key": `tasks.control.state.${t}`,
			children: jt[t]
		})
	});
	let n = e.status === "failed" && e.task_key === "library-processing" && e.result_summary?.outcome === "partial", r = n || e.status === "succeeded" && xe(e);
	return /* @__PURE__ */ (0, $.jsx)(s, {
		color: r ? "yellow" : At[e.status] ?? "neutral",
		children: n ? K("manage:taskStatus.partial") : r ? K("manage:taskStatus.issuesFound") : Ie(e.status)
	});
}
function Nt({ rows: e, visible: t }) {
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
								/* @__PURE__ */ (0, $.jsx)(M, {
									taskKey: e.task_key,
									className: "size-4 shrink-0 text-text-secondary"
								}),
								/* @__PURE__ */ (0, $.jsx)("span", {
									className: "min-w-0 break-words text-caption-1-regular text-text-primary",
									children: q(e)
								}),
								/* @__PURE__ */ (0, $.jsx)(Mt, { run: e }),
								n ? /* @__PURE__ */ (0, $.jsx)("span", {
									className: "min-w-0 break-words text-caption-1-regular text-text-secondary",
									children: n
								}) : null
							]
						}), /* @__PURE__ */ (0, $.jsx)(yt, {
							run: e,
							visible: t
						})]
					}),
					/* @__PURE__ */ (0, $.jsx)(Tt, { run: e }),
					Object.keys(e.result_summary || {}).length ? /* @__PURE__ */ (0, $.jsx)("div", {
						className: "w-full min-w-0",
						children: /* @__PURE__ */ (0, $.jsx)(d, {
							findable: !0,
							summary: K("manage:taskCenter.technicalDetails"),
							contentClassName: "pb-2.5",
							children: /* @__PURE__ */ (0, $.jsx)(l, {
								code: JSON.stringify(e.result_summary, null, 2),
								language: "json",
								label: K("manage:taskCenter.taskTechnicalDetails", { task: q(e) })
							})
						})
					}) : null
				]
			}, e.id);
		})
	}), /* @__PURE__ */ (0, $.jsx)(u, {
		label: K("manage:taskCenter.taskDetails"),
		total: e.length,
		pagination: {
			...n,
			pageIndex: a
		},
		onChange: r
	})] });
}
var Pt = (e) => `run-${e.id}-followups`;
function Ft({ run: e, meta: t, progress: n, children: r, error: i, issues: a, followups: o, followupTotal: s = 0, badge: c, resourceActive: u, controlled: f, detailOpen: p, onDetailOpenChange: m }) {
	let [h, g] = (0, Q.useState)(!!o?.some(L)), _ = p ?? h, v = m ?? g, y = (f || [e]).map((e) => e.id), x = s > (o?.length || 0), S = Y({
		queryKey: [
			...A,
			"followups",
			y
		],
		enabled: _ && x,
		queryFn: async ({ signal: e }) => (await Promise.all(y.map((t) => ae(`/api/tasks/${t}`, e)))).flatMap((e) => e.followups),
		refetchInterval: Dt(u)
	}), C = (e) => e.status === "running" ? 3 : e.status === "pending" ? 2 : +(e.status === "failed" || e.status === "interrupted"), w = [...(x ? S.data : void 0) || o || []].sort((e, t) => C(t) - C(e) || t.id - e.id), T = w.length, E = Math.max(o?.length || 0, s), O = Be(e), k = String(i || "").trim(), j = je(k);
	return /* @__PURE__ */ (0, $.jsxs)("li", {
		id: `run-${e.id}`,
		"data-status": e.status,
		"data-task-key": e.task_key,
		"data-run-id": e.id,
		className: ce({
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
								/* @__PURE__ */ (0, $.jsx)(M, {
									taskKey: e.task_key,
									className: "size-5 shrink-0 text-text-secondary"
								}),
								/* @__PURE__ */ (0, $.jsx)("strong", {
									className: "min-w-0 break-words text-title-3-medium text-text-primary",
									children: q(e)
								}),
								c ?? /* @__PURE__ */ (0, $.jsx)(Mt, { run: e })
							]
						}), /* @__PURE__ */ (0, $.jsx)(yt, {
							run: e,
							runs: f
						})]
					}),
					n,
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						children: t
					}),
					/* @__PURE__ */ (0, $.jsx)(Tt, {
						run: e,
						active: u
					}),
					O ? /* @__PURE__ */ (0, $.jsx)(b, {
						href: O.href,
						"data-task-subject": e.id,
						title: O.label,
						className: "min-w-0 max-w-full self-start truncate text-text-primary",
						children: O.label
					}) : null,
					j ? /* @__PURE__ */ (0, $.jsx)("p", {
						"data-task-error": "",
						className: "text-caption-1-regular text-text-secondary wrap-anywhere",
						children: j
					}) : null,
					r
				]
			}),
			a ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "border-t border-separator-border",
				children: a
			}) : null,
			j && k !== j ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, $.jsx)(d, {
					row: !0,
					findable: !0,
					summary: K("manage:taskCenter.errorDetails"),
					contentClassName: "pb-5",
					children: /* @__PURE__ */ (0, $.jsx)(Ze, {
						label: K("manage:taskCenter.taskErrorDetails", { task: q(e) }),
						children: k
					})
				})
			}) : null,
			E ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, $.jsx)(d, {
					row: !0,
					summary: K("manage:taskCenter.taskDetailsCount", { count: E }),
					contentClassName: "pb-5",
					isOpen: _,
					onOpenChange: v,
					children: /* @__PURE__ */ (0, $.jsxs)("div", {
						id: Pt(e),
						tabIndex: -1,
						className: "flex flex-col gap-2 scroll-mt-20 outline-none",
						children: [
							S.error ? /* @__PURE__ */ (0, $.jsx)(D, {
								titleKey: "manage:taskCenter.detailLoadFailed",
								query: S
							}) : null,
							T < E ? /* @__PURE__ */ (0, $.jsx)("p", {
								className: "text-caption-1-regular text-text-secondary",
								children: K("manage:taskCenter.showingCount", { count: T })
							}) : null,
							/* @__PURE__ */ (0, $.jsx)(Nt, {
								rows: w,
								visible: _
							})
						]
					})
				})
			}) : null,
			Object.keys(e.result_summary || {}).some((e) => !(O && kt.has(e))) ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, $.jsx)(d, {
					row: !0,
					findable: !0,
					summary: K("manage:taskCenter.technicalDetails"),
					contentClassName: "pb-5",
					children: /* @__PURE__ */ (0, $.jsx)(l, {
						code: JSON.stringify(e.result_summary, null, 2),
						language: "json",
						label: K("manage:taskCenter.taskTechnicalDetails", { task: q(e) })
					})
				})
			}) : null
		]
	});
}
function It({ run: e, followups: t, followupTotal: r }) {
	let i = e.progress_total || 0, a = e.progress_current || 0, o = e.control?.state, s = o && o !== "running", c = s ? jt[o] : Oe(e) || K("manage:taskCenter.inProgress"), l = i > 0 ? K("manage:taskCenter.progressItems", { progress: ke(a, i) }) : "", u = `${o || e.status}:${e.progress_params?.stage || e.progress_code || ""}`, d = /* @__PURE__ */ (0, $.jsx)(te, {
		phase: u,
		children: c
	}), f = pe(e.elapsed_seconds), p = [j[e.trigger] || e.trigger, f && K("manage:taskCenter.runningFor", { elapsed: f })].filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, $.jsx)(Ft, {
		run: e,
		meta: p,
		followups: t,
		followupTotal: r,
		progress: s && !(i > 0) ? /* @__PURE__ */ (0, $.jsx)("p", {
			"data-copy-key": `tasks.control.state.${o}`,
			className: "text-caption-1-regular text-text-secondary",
			children: c
		}) : /* @__PURE__ */ (0, $.jsx)(ee, {
			embedded: !0,
			kind: ie(e.task_key, String(e.progress_params?.stage || "") || null),
			label: l ? `${c} · ${l}` : c,
			labelContent: l ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				d,
				" · ",
				/* @__PURE__ */ (0, $.jsx)(n, { value: l })
			] }) : d,
			value: Math.min(a, i),
			total: i
		})
	});
}
function Lt({ run: e, followups: t, runs: n, latest: r, followupTotal: i, followupFailed: a = 0, followupCancelled: o = 0 }) {
	let [c, l] = (0, Q.useState)(!!t?.some(L)), u = () => {
		l(!0), requestAnimationFrame(() => {
			let t = document.getElementById(Pt(e));
			if (!t) return;
			let n = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			t.scrollIntoView({
				behavior: n ? "auto" : "smooth",
				block: "start"
			}), t.focus({ preventScroll: !0 });
		});
	}, f = !!(n && n.length > 1 && i), p = f ? [K("manage:taskCenter.processedTotal", { count: i }), a ? /* @__PURE__ */ (0, $.jsx)(Xe, {
		onPress: u,
		label: K("manage:taskCenter.showFailedDetails", { count: a }),
		children: K("manage:taskCenter.failedCount", { count: a })
	}) : ""].filter(Boolean) : Le(Be(e) ? {
		...e.result_summary,
		name: ""
	} : e.result_summary).filter((t) => t !== W(e) && t !== je(W(e))), m = Re(e), h = De(e, r), g = pe(e.elapsed_seconds), _ = n && n.length > 1 ? n[n.length - 1] : void 0, b = (_ ? [
		j[e.trigger] || e.trigger,
		K("manage:taskCenter.lastRuns", { count: n.length }),
		`${z(_.finished_at)} – ${z(e.finished_at)}`
	] : [
		j[e.trigger] || e.trigger,
		z(e.finished_at),
		g && K("manage:taskCenter.took", { elapsed: g })
	]).filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, $.jsxs)(Ft, {
		run: e,
		meta: b,
		error: W(e),
		followups: t,
		followupTotal: i,
		controlled: n,
		detailOpen: c,
		onDetailOpenChange: l,
		issues: m.length ? /* @__PURE__ */ (0, $.jsx)(d, {
			row: !0,
			findable: !0,
			summary: K("manage:taskCenter.issueDetailsCount", { count: m.length }),
			contentClassName: "pb-5",
			children: /* @__PURE__ */ (0, $.jsx)(Ze, {
				label: K("manage:taskCenter.issueDetails"),
				children: /* @__PURE__ */ (0, $.jsx)("ul", {
					className: "flex min-w-0 flex-col whitespace-normal",
					"data-task-issues": "",
					children: m.map((e, t) => /* @__PURE__ */ (0, $.jsx)(v, {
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
		badge: o && e.status === "succeeded" ? /* @__PURE__ */ (0, $.jsx)(s, {
			color: "rose",
			children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": `tasks.followups.cancelled.${o === i ? "all" : "partial"}`,
				children: K(o === i ? "manage:taskCenter.followupsCanceled" : "manage:taskCenter.someFollowupsCanceled")
			})
		}) : f && a ? /* @__PURE__ */ (0, $.jsx)(s, {
			color: "yellow",
			children: K("manage:taskStatus.issuesFound")
		}) : void 0,
		children: [
			o ? /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-caption-1-regular text-text-secondary",
				children: K("manage:taskCenter.followupsCanceledCount", { count: o })
			}) : null,
			p.length === 1 ? /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-caption-1-regular text-text-secondary wrap-anywhere",
				children: p[0]
			}) : p.length ? /* @__PURE__ */ (0, $.jsx)("ul", {
				className: "flex list-disc flex-col gap-1 pl-5 text-caption-1-regular text-text-secondary wrap-anywhere",
				children: p.map((e, t) => /* @__PURE__ */ (0, $.jsx)("li", { children: e }, t))
			}) : null,
			!m.length && xe(e) && ["follow-check", "feed-check"].includes(e.task_key) ? /* @__PURE__ */ (0, $.jsx)("p", {
				className: "text-body-2-regular text-text-secondary",
				children: K("manage:taskCenter.noIssueDetails")
			}) : null,
			h ? /* @__PURE__ */ (0, $.jsx)(y, {
				href: h.href,
				size: "small",
				trailingIcon: Se,
				className: "self-start",
				children: h.label
			}) : null
		]
	});
}
function Rt({ runs: e, followups: t, counts: r }) {
	let i = e[0], a = e[e.length - 1], o = I(r, e), c = Math.max(o.total, t.length), l = o.total ? o.settled : t.filter((e) => !L(e)).length, u = o.total ? o.failed : t.filter((e) => e.status === "failed" || e.status === "interrupted").length, d = K("manage:taskCenter.processedProgress", { progress: ke(l, c) }), f = u ? K("manage:taskCenter.failedSuffix", { count: u }) : "", p = [
		j[i.trigger] || i.trigger,
		e.length > 1 ? K("manage:taskCenter.batches", { count: e.length }) : "",
		K("manage:taskCenter.startedAt", { time: z(a.started_at || a.finished_at) })
	].filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, $.jsx)(Ft, {
		run: i,
		meta: p,
		followups: t,
		followupTotal: c,
		resourceActive: !0,
		controlled: e,
		badge: i.control ? /* @__PURE__ */ (0, $.jsx)(Mt, { run: i }) : /* @__PURE__ */ (0, $.jsx)(s, {
			color: "blue",
			children: K("manage:taskStatus.running")
		}),
		progress: /* @__PURE__ */ (0, $.jsx)(ee, {
			embedded: !0,
			kind: ie(i.task_key),
			value: l,
			total: c,
			label: d + f,
			labelContent: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(n, { value: d }), f] })
		})
	});
}
function zt({ title: e, action: t, children: n }) {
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
function Bt({ live: e = !1, paginate: t = !0, children: n }) {
	let [r, i] = (0, Q.useState)({
		pageIndex: 0,
		pageSize: 20
	}), a = Q.Children.toArray(n), { pageSize: o } = r, s = Math.min(r.pageIndex, Math.max(0, Math.ceil(a.length / o) - 1));
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("ul", {
		"aria-live": e ? "polite" : void 0,
		className: "flex min-w-0 flex-col gap-3",
		children: t ? a.slice(s * o, (s + 1) * o) : a
	}), t ? /* @__PURE__ */ (0, $.jsx)(u, {
		label: K("manage:taskCenter.taskList"),
		total: a.length,
		pagination: {
			...r,
			pageIndex: s
		},
		onChange: i
	}) : null] });
}
function Vt() {
	return /* @__PURE__ */ (0, $.jsx)(Ye, { children: /* @__PURE__ */ (0, $.jsxs)(vt, { children: [
		/* @__PURE__ */ (0, $.jsx)(r, {}),
		/* @__PURE__ */ (0, $.jsx)(dt, {}),
		/* @__PURE__ */ (0, $.jsx)(Ht, {}),
		/* @__PURE__ */ (0, $.jsx)(f, {})
	] }) });
}
function Ht() {
	let [e, t] = (0, Q.useState)(1), [n, r] = (0, Q.useState)(20), [i, a] = (0, Q.useState)(""), o = Y({
		queryKey: e === 1 && n === 20 && !i ? A : [
			...A,
			"page",
			e,
			n,
			i
		],
		queryFn: ({ signal: t }) => he(t, e, n, i),
		refetchInterval: Et,
		placeholderData: (e) => e
	}), [s, c] = (0, Q.useState)(o.data);
	o.data && o.data !== s && c(o.data);
	let l = o.data || s;
	if (!l) return o.error ? /* @__PURE__ */ (0, $.jsx)(D, {
		titleKey: "manage:taskCenter.loadFailed",
		query: o
	}) : /* @__PURE__ */ (0, $.jsx)("div", {
		role: "status",
		"aria-label": K("manage:manageSkeleton.loadingPage"),
		"data-skeleton": "",
		children: /* @__PURE__ */ (0, $.jsx)("div", {
			className: "flex flex-col gap-8",
			inert: !0,
			"aria-hidden": "true",
			dangerouslySetInnerHTML: { __html: ze() }
		})
	});
	let d = l.finished || [], f = l.working_parents || [], m = [
		...l.running || [],
		...l.skipped || [],
		...d,
		...f
	], h = be(m), _ = new Set(m.map((e) => e.id)), v = (e) => e.filter((e) => !(e.followup_key && e.parent_run_id != null && _.has(e.parent_run_id))), y = v(d), b = l.followup_counts || {}, S = (e) => e.flatMap((e) => h.get(e.id) || []), C = [...y, ...v(f)].filter((e) => I(b, [e]).active > 0 || h.get(e.id)?.some(L)).sort((e, t) => t.id - e.id), w = v(l.running || []), T = v(l.skipped || []), E = y.filter((e) => !C.includes(e) && !T.some((t) => t.id === e.id)), O = (e) => (h.get(e.id) || []).every((e) => e.status === "succeeded" && !xe(e)) && I(b, [e]).failed === 0, k = ve(E, (e) => we(e) && (O(e) || Ot.has(e.task_key))), j = _e(C, (e) => e.control?.state || "").sort((e, t) => t.run.id - e.run.id), M = Te(m), ee = !w.length && !C.length && !T.length && !E.length && !i;
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		o.error ? /* @__PURE__ */ (0, $.jsx)(D, {
			titleKey: "manage:taskCenter.loadFailed",
			query: o
		}) : null,
		l.available === !1 ? /* @__PURE__ */ (0, $.jsx)(x, {
			tone: "warning",
			children: l.message || K("manage:taskCenter.tableNotReady")
		}) : null,
		ee ? /* @__PURE__ */ (0, $.jsx)(p, {
			icon: Ve,
			title: K("manage:taskCenter.emptyTitle"),
			children: K("manage:taskCenter.emptyText")
		}) : /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
			/* @__PURE__ */ (0, $.jsx)(zt, {
				title: K("manage:taskCenter.inProgress"),
				children: w.length || C.length ? /* @__PURE__ */ (0, $.jsxs)(Bt, {
					live: !0,
					children: [w.map((e) => /* @__PURE__ */ (0, $.jsx)(It, {
						run: e,
						followups: h.get(e.id),
						followupTotal: I(b, [e]).total
					}, e.id)), j.map(({ run: e, runs: t }) => /* @__PURE__ */ (0, $.jsx)(Rt, {
						runs: t,
						followups: S(t),
						counts: b
					}, e.id))]
				}) : /* @__PURE__ */ (0, $.jsx)(x, {
					tone: "neutral",
					children: K("manage:taskCenter.noneRunning")
				})
			}),
			T.length ? /* @__PURE__ */ (0, $.jsx)(zt, {
				title: K("manage:taskCenter.skipped"),
				children: /* @__PURE__ */ (0, $.jsx)(Bt, { children: T.map((e) => /* @__PURE__ */ (0, $.jsx)(Lt, {
					run: e,
					latest: M.has(e.id),
					followups: h.get(e.id)
				}, e.id)) })
			}) : null,
			E.length || l.finished_total || i ? /* @__PURE__ */ (0, $.jsxs)(zt, {
				title: K("manage:taskCenter.recentlyCompleted"),
				action: /* @__PURE__ */ (0, $.jsx)(g, {
					label: K("manage:taskCenter.search"),
					value: i,
					onQuery: (e) => {
						a(e), t(1);
					}
				}),
				children: [
					i && !l.finished_total ? /* @__PURE__ */ (0, $.jsx)(x, {
						tone: "neutral",
						children: K("manage:taskCenter.noMatches")
					}) : null,
					E.length ? /* @__PURE__ */ (0, $.jsx)(Bt, {
						paginate: !1,
						children: k.map(({ run: e, runs: t }) => {
							let n = I(b, t);
							return /* @__PURE__ */ (0, $.jsx)(Lt, {
								run: e,
								runs: t,
								latest: M.has(e.id),
								followups: S(t),
								followupTotal: n.total,
								followupFailed: n.failed,
								followupCancelled: n.cancelled
							}, e.id);
						})
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(u, {
						label: K("manage:taskCenter.recentlyCompleted"),
						total: l.finished_total ?? y.length,
						unit: K("manage:taskCenter.footerUnit"),
						pageUnit: K("manage:taskCenter.footerPageUnit"),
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
export { Vt as ActivityPage };

//# debugId=2cbda5cb-6490-44b8-960b-6bd20a241d74