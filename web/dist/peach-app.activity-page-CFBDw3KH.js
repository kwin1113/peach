(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "8b87b5ff-28da-4f9b-bb61-23dd13dd3f15", e._sentryDebugIdIdentifier = "sentry-dbid-8b87b5ff-28da-4f9b-bb61-23dd13dd3f15");
	} catch {}
})();
import { API as e, ActionSpinner as t, AnimatedNumber as n, BackgroundIssues as r, Button as i, Chip as a, CodeBlock as o, DataTableFooter as s, Disclosure as c, DownloadsPanel as l, EmptyState as u, Gg as d, HN as f, IndexSearch as p, IntentRow as m, IssueRow as h, LinkButton as g, NameLink as _, Note as v, OV as y, Problem as b, ProcessingMode as x, PtLineage as S, PtSearch as C, QueryErrorNote as w, RUNNING_POLL_MS as T, States as E, TASKS_KEY as D, TRIGGER_LABELS as O, TaskIcon as k, TaskProgress as A, TaskStage as j, V1ApiError as M, __toESM as ee, activityKind as te, apiGet as ne, block as N, busyProps as re, card as ie, cardClass as ae, codedText as oe, confirmModal as se, controlTask as ce, cx as le, date as ue, elapsedText as de, enc as P, errorMessage as fe, fetchTasks as pe, fmtSize as me, foldByKind as he, foldRoutine as ge, followupDetail as _e, followupTally as F, groupFollowups as ve, hasResultProblems as I, i2 as ye, interfaceLanguage as be, isActive as L, isRoutine as xe, label as R, latestOfKind as Se, momentText as z, note as Ce, pollInterval as we, problemDestination as Te, progressLabel as Ee, progressText as De, pt as B, readableErrorHeadline as Oe, refreshPt as ke, requestKey as Ae, require_jsx_runtime as je, require_react as Me, row as V, runError as H, setTaskSpeed as Ne, statusLabel as Pe, summaryItems as Fe, t as U, taskIssues as Ie, taskName as W, taskRunSectionsSkeleton as Le, taskSubject as Re, uo as ze, useAction as Be, useInfiniteQuery as Ve, useMutation as G, useMutationState as He, useQuery as K, useQueryClient as Ue, useRead as We, v1Get as Ge, v1Send as Ke, withBackoff as qe, write as Je } from "./peach-app.js";
import { Page as Ye } from "./peach-app.page-QAncjzM1.js";
import { StatusCount as Xe } from "./peach-app.status-count-yvlPnLnE.js";
import { ErrorDetails as Ze, ErrorExcerpt as Qe } from "./peach-app.error-excerpt-B9W5QtRH.js";
// src/react/pt/tasks.tsx
var q = /* @__PURE__ */ ee(Me(), 1), J = je(), $e = ["remove_keep_files", "release_control"], et = [
	"start",
	"stop",
	"verify",
	...$e
];
function tt({ task: t }) {
	let [n, r] = (0, q.useState)(), [a, o] = (0, q.useState)(""), [s, c] = (0, q.useState)(!1), l = Be(), u = "tasks/" + P(t.id), d = K({
		queryKey: ["pt-operation", a],
		enabled: !!a,
		gcTime: 0,
		retry: !1,
		queryFn: ({ signal: t }) => Ge(e + "operations/" + P(a), t),
		refetchInterval: (e) => ["pending", "running"].includes(e.state.data?.state || "") ? 3e3 : !1
	}), f = d.data?.state;
	(0, q.useEffect)(() => {
		f && !["pending", "running"].includes(f) && ke();
	}, [f]), (0, q.useEffect)(() => {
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
		if (!i && $e.includes(n)) {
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
					idempotency_key: Ae(),
					confirmation_id: i?.confirmation_id
				});
				o(e.operation_id);
			} catch (e) {
				throw (!(e instanceof M) || e.status >= 500) && c(!0), e;
			}
		}
	});
	return /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [
		n ? /* @__PURE__ */ (0, J.jsxs)("div", {
			className: N,
			children: [
				/* @__PURE__ */ (0, J.jsxs)("strong", { children: [
					B(n.action),
					" · ",
					n.impact.downloader_label
				] }),
				/* @__PURE__ */ (0, J.jsx)("span", { children: B(n.impact.remote_change ? "remoteImpact" : "localImpact", {
					files: n.impact.file_count,
					assets: n.impact.asset_ids.length
				}) }),
				/* @__PURE__ */ (0, J.jsxs)("span", {
					className: Ce,
					children: [
						B("validUntil"),
						" ",
						ue(n.expires_at)
					]
				}),
				/* @__PURE__ */ (0, J.jsxs)("div", {
					className: V,
					children: [/* @__PURE__ */ (0, J.jsx)(i, {
						size: "small",
						variant: "danger",
						disabled: p || !n.impact.keep_files,
						onClick: () => m(n.action, n),
						children: B("confirmAction")
					}), /* @__PURE__ */ (0, J.jsx)(i, {
						size: "small",
						variant: "secondary",
						disabled: l.busy,
						onClick: () => r(void 0),
						children: B("back")
					})]
				})
			]
		}) : /* @__PURE__ */ (0, J.jsx)("div", {
			className: V,
			children: et.filter((e) => t.allowed_actions.includes(e)).map((e) => /* @__PURE__ */ (0, J.jsx)(i, {
				size: "small",
				variant: "secondary",
				disabled: p,
				onClick: () => m(e),
				children: B(e)
			}, e))
		}),
		a && /* @__PURE__ */ (0, J.jsxs)("div", {
			role: "status",
			className: "flex min-w-0 flex-wrap items-center gap-2",
			children: [
				B("result"),
				" · ",
				R(f || "pending"),
				" ",
				d.data?.reason && R(d.data.reason),
				(f === "unknown" || d.error) && /* @__PURE__ */ (0, J.jsx)(i, {
					size: "small",
					variant: "secondary",
					onClick: () => d.refetch(),
					children: B("reconcile")
				})
			]
		}),
		s && /* @__PURE__ */ (0, J.jsx)("div", {
			role: "alert",
			children: B("uncertain")
		}),
		/* @__PURE__ */ (0, J.jsx)(b, { error: l.error || d.error })
	] });
}
function nt({ task: e, writable: t }) {
	let [n, r] = (0, q.useState)(!1), a = We(n ? "tasks/" + P(e.id) : "", 1e4), o = e.ownership === "adopted_observe";
	return /* @__PURE__ */ (0, J.jsxs)("article", {
		className: N,
		children: [
			/* @__PURE__ */ (0, J.jsx)("strong", { children: e.title || e.id }),
			/* @__PURE__ */ (0, J.jsxs)("span", {
				className: Ce,
				children: [
					e.downloader_label,
					" · ",
					R(e.ownership),
					" ",
					e.hidden && B("hidden")
				]
			}),
			/* @__PURE__ */ (0, J.jsx)(E, {
				data: e,
				progress: e.progress
			}),
			!o && t && /* @__PURE__ */ (0, J.jsx)(tt, { task: e }),
			/* @__PURE__ */ (0, J.jsx)("div", {
				className: V,
				children: /* @__PURE__ */ (0, J.jsx)(i, {
					size: "small",
					variant: "secondary",
					"aria-expanded": n,
					onClick: () => r(!n),
					children: B(n ? "collapse" : "files")
				})
			}),
			n && /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [
				/* @__PURE__ */ (0, J.jsx)(b, {
					error: a.error,
					retry: a.refetch
				}),
				a.data?.files?.map((e) => /* @__PURE__ */ (0, J.jsx)("span", {
					className: "text-body-2-regular text-text-tertiary",
					children: e.source_rel_path
				}, e.file_index)),
				(a.data?.asset_ids || e.asset_ids).map((e) => /* @__PURE__ */ (0, J.jsx)(S, { id: e }, e))
			] })
		]
	});
}
function rt() {
	let t = We("status", 15e3), n = Ve({
		queryKey: ["pt", "activity-downloads"],
		initialPageParam: "",
		gcTime: 0,
		retry: !1,
		refetchOnMount: "always",
		refetchInterval: 5e3,
		queryFn: ({ pageParam: t, signal: n }) => Ge(e + "activity-downloads" + (t ? "?cursor=" + P(t) : ""), n),
		getNextPageParam: (e) => e.client_tasks?.next_cursor || void 0
	}), r = n.data?.pages[0], a = !(!t.data?.writable || t.error || n.error);
	return /* @__PURE__ */ (0, J.jsxs)("aside", {
		className: ie,
		children: [
			/* @__PURE__ */ (0, J.jsxs)("div", {
				className: V,
				children: [/* @__PURE__ */ (0, J.jsx)("h2", {
					className: "text-title-2-medium text-text-primary",
					children: B("tasks")
				}), r?.as_of && /* @__PURE__ */ (0, J.jsx)("span", {
					className: "text-body-2-regular text-text-tertiary",
					children: ue(r.as_of)
				})]
			}),
			/* @__PURE__ */ (0, J.jsx)(b, {
				error: n.error || t.error,
				retry: ke
			}),
			t.data?.mounts?.filter((e) => e.state !== "online").map((e) => /* @__PURE__ */ (0, J.jsxs)("p", {
				role: "status",
				children: [
					B("mount"),
					" · ",
					e.id,
					" · ",
					R(e.state)
				]
			}, e.id)),
			r?.pending_intents?.map((e) => /* @__PURE__ */ (0, J.jsx)(m, {
				value: e,
				writable: a,
				destination: t.data?.downloaders.find((t) => t.id === e.downloader_id)?.label
			}, e.intent_id)),
			a && /* @__PURE__ */ (0, J.jsx)(C, {}),
			n.data?.pages.flatMap((e) => e.client_tasks?.items || []).map((e) => /* @__PURE__ */ (0, J.jsx)(nt, {
				task: e,
				writable: a
			}, e.id)),
			r?.client_tasks && !r.client_tasks.items.length && /* @__PURE__ */ (0, J.jsx)("p", {
				className: "text-body-2-regular text-text-tertiary",
				children: B("noTasks")
			}),
			n.hasNextPage && /* @__PURE__ */ (0, J.jsx)(i, {
				size: "small",
				variant: "secondary",
				disabled: n.isFetching,
				onClick: () => n.fetchNextPage(),
				children: B("more")
			}),
			r?.legacy_tasks?.length ? /* @__PURE__ */ (0, J.jsxs)("details", {
				className: N,
				children: [/* @__PURE__ */ (0, J.jsx)("summary", { children: B("legacy") }), r.legacy_tasks.map((e) => /* @__PURE__ */ (0, J.jsxs)("p", { children: [
					e.code,
					" · ",
					e.provider,
					" · ",
					R(e.state),
					" · ",
					ue(e.updated_at)
				] }, e.id))]
			}) : null
		]
	});
}
// src/react/activity/task-controls.tsx
var Y = ["task-control"], it = {
	pause: y,
	resume: d,
	cancel: f
}, at = {
	pause: U("manage:shared.pause"),
	resume: U("manage:shared.resume"),
	cancel: U("manage:taskControls.cancelTask")
}, ot = {
	pause: U("manage:taskControls.pauseFollowups"),
	resume: U("manage:taskControls.resumeFollowups"),
	cancel: U("manage:taskControls.cancelFollowups")
}, st = (0, q.createContext)(null);
function ct({ command: e, error: t, className: n }) {
	let r = (e.followups ? ot : at)[e.action];
	return /* @__PURE__ */ (0, J.jsx)(v, {
		tone: "error",
		className: n,
		title: U("manage:taskControls.actionFailed", {
			task: e.label,
			action: r
		}),
		children: fe(t)
	});
}
function lt({ children: e }) {
	let [t, n] = (0, q.useState)(() => /* @__PURE__ */ new Set()), r = (0, q.useCallback)((e) => (n((t) => new Set(t).add(e)), () => n((t) => {
		let n = new Set(t);
		return n.delete(e), n;
	})), []), i = He({
		filters: { mutationKey: Y },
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
	return /* @__PURE__ */ (0, J.jsxs)(st.Provider, {
		value: {
			failed: o,
			registerInline: r
		},
		children: [s.length ? /* @__PURE__ */ (0, J.jsx)("div", {
			"data-task-control-feedback": "",
			className: "flex min-w-0 flex-col gap-2",
			children: s.map((e) => /* @__PURE__ */ (0, J.jsx)(ct, { ...e }, e.command.id))
		}) : null, e]
	});
}
function ut({ run: e, runs: n = [e], visible: r = !0 }) {
	let a = (0, q.useContext)(st), o = Ue(), s = (0, q.useRef)({
		change: !1,
		cancel: !1,
		confirmation: !1
	}), c = () => {
		o.invalidateQueries({ queryKey: D });
	}, l = async (e) => {
		let t = null;
		for (let r of n) try {
			await ce(r.id, e.action);
		} catch (e) {
			t ??= e;
		}
		if (t !== null) throw t;
	}, u = G({
		mutationKey: [
			...Y,
			e.id,
			"change"
		],
		mutationFn: l,
		onSettled: () => {
			s.current.change = !1, c();
		}
	}), d = G({
		mutationKey: [
			...Y,
			e.id,
			"cancel"
		],
		mutationFn: l,
		onSettled: () => {
			s.current.cancel = !1, c();
		}
	}), f = G({
		mutationFn: async (e) => {
			let t = (await Promise.allSettled(n.map((t) => Ne(t.id, e)))).find((e) => e.status === "rejected");
			if (t?.status === "rejected") throw t.reason;
		},
		onSettled: c
	}), p = (e.control?.actions || []).filter((e) => e !== "set_speed"), m = !!(e.control?.actions.includes("set_speed") && e.control.speed_mode), h = !L(e), g = d.isPending || d.isSuccess, _ = !!p.length || m, y = a?.failed.get(e.id), b = r && _, S = a?.registerInline;
	if ((0, q.useLayoutEffect)(() => {
		if (b) return S?.(e.id);
	}, [
		b,
		S,
		e.id
	]), !_) return null;
	let C = (t) => {
		let r = {
			id: e.id,
			label: W(e),
			action: t,
			followups: h
		};
		if (t === "cancel") {
			if (s.current.cancel || s.current.confirmation || d.isSuccess) return;
			s.current.confirmation = !0, se({
				title: U(h ? "manage:taskControls.cancelFollowupsTitle" : "manage:taskControls.cancelTaskTitle", { task: W(e) }),
				body: h ? n.length > 1 ? U("manage:taskControls.cancelBatchFollowupsBody", { count: n.length }) : U("manage:taskControls.cancelFollowupsBody") : U("manage:taskControls.cancelTaskBody"),
				confirmLabel: U(h ? "manage:taskControls.cancelFollowups" : "manage:shared.cancelTask"),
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
	return /* @__PURE__ */ (0, J.jsxs)("div", {
		className: "ml-auto min-w-0",
		"data-task-controls": e.id,
		children: [
			/* @__PURE__ */ (0, J.jsxs)("div", {
				role: "group",
				"aria-label": U(h ? "manage:taskControls.followupsGroupLabel" : "manage:taskControls.groupLabel", { task: W(e) }),
				className: "flex flex-wrap items-center justify-end gap-2",
				children: [m ? /* @__PURE__ */ (0, J.jsx)(x, {
					value: e.control.speed_mode,
					busy: f.isPending || g,
					animate: e.control?.state === "running",
					onChange: (e) => f.mutate(e)
				}) : null, p.map((e) => {
					let n = (h ? ot : at)[e], r = e === "cancel" ? d.isPending : u.isPending && u.variables?.action === e, a = e === "cancel" ? g : u.isPending || g;
					return /* @__PURE__ */ (0, J.jsx)(i, {
						type: "button",
						variant: "secondary",
						size: "small",
						leadingIcon: r ? t : it[e],
						"aria-label": n,
						title: n,
						...re(r),
						"aria-disabled": a || void 0,
						onClick: () => C(e),
						children: /* @__PURE__ */ (0, J.jsx)("span", {
							"data-copy-key": `tasks.control.action.${h ? "followups." : ""}${e}`,
							children: n
						})
					}, e);
				})]
			}),
			b && y && y.command.action !== "cancel" ? /* @__PURE__ */ (0, J.jsx)(ct, {
				...y,
				className: "mt-2"
			}) : null,
			f.error ? /* @__PURE__ */ (0, J.jsx)(v, {
				tone: "error",
				children: fe(f.error)
			}) : null
		]
	});
}
// src/react/activity/resource-chip.tsx
var dt = {
	blue: "bg-status-blue-text text-background-primary-default",
	purple: "bg-status-purple-text text-background-primary-default",
	cyan: "bg-status-cyan-text text-background-primary-default"
};
function ft({ color: e, high: t, ...n }) {
	return t ? /* @__PURE__ */ (0, J.jsx)("span", {
		...n,
		className: le("inline-flex items-center justify-center rounded-md px-1.5 py-1 whitespace-nowrap text-caption-1-medium", dt[e])
	}) : /* @__PURE__ */ (0, J.jsx)(a, {
		variant: "caption",
		color: e,
		...n
	});
}
// src/react/activity/task-resources.tsx
var pt = {
	cpu: {
		name: "CPU",
		color: "blue"
	},
	gpu: {
		name: "GPU",
		color: "purple"
	},
	network: {
		name: U("manage:taskResources.network"),
		color: "cyan"
	}
};
function mt(e) {
	return e.state === "sampling" ? U("manage:taskResources.sampling") : e.via === "cloud" ? U("manage:taskResources.viaCloudDrive") : U("manage:taskResources.unavailable");
}
function ht(e, t) {
	return t === 0 ? U("manage:taskResources.idle") : e === "network" ? `${me(t)}/s` : `${t.toLocaleString(be, { maximumFractionDigits: 1 })}%`;
}
function gt({ run: e, active: t = L(e) || !!e.control }) {
	if (!t || !e.resources) return null;
	let r = e.resources;
	return /* @__PURE__ */ (0, J.jsx)("div", {
		"data-task-resources": e.id,
		className: "flex min-w-0 flex-wrap items-center gap-2",
		children: [
			"cpu",
			"gpu",
			"network"
		].map((e) => {
			let t = r[e], i = pt[e], a = e === "network" ? r.network.bytes_per_second : r[e].percent, o = t.state === "ready" && a !== null, s = o && t.high, c = o ? ht(e, a) : mt(t), l = [t.reason ? oe(t, "reason") : "", s ? U("manage:taskResources.highUsage") : ""].filter(Boolean).join("\n");
			return /* @__PURE__ */ (0, J.jsx)(ft, {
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
				children: /* @__PURE__ */ (0, J.jsxs)("span", {
					className: "inline-flex items-baseline gap-1",
					children: [
						/* @__PURE__ */ (0, J.jsx)("span", { children: i.name }),
						" ",
						o && a !== 0 ? /* @__PURE__ */ (0, J.jsx)(n, { value: c }) : /* @__PURE__ */ (0, J.jsx)("span", { children: c })
					]
				})
			}, e);
		})
	});
}
// src/react/activity/activity-page.tsx
var _t = qe(we), vt = (e) => qe(() => e ? T : !1), yt = /* @__PURE__ */ new Set(["upgrade-repairs"]), bt = /* @__PURE__ */ new Set(["asset_id", "name"]), xt = {
	succeeded: "lime",
	failed: "rose",
	cancelled: "rose",
	interrupted: "yellow",
	running: "blue",
	pending: "neutral"
}, St = {
	running: U("manage:taskStatus.running"),
	pausing: U("manage:taskStatus.pausing"),
	paused: U("manage:taskStatus.paused"),
	cancelling: U("manage:taskStatus.canceling")
};
function X({ run: e }) {
	let t = e.control?.state;
	if (t && (t !== "running" || !L(e))) return /* @__PURE__ */ (0, J.jsx)(a, {
		color: t === "running" ? "blue" : "neutral",
		children: /* @__PURE__ */ (0, J.jsx)("span", {
			"data-copy-key": `tasks.control.state.${t}`,
			children: St[t]
		})
	});
	let n = e.status === "failed" && e.task_key === "library-processing" && e.result_summary?.outcome === "partial", r = n || e.status === "succeeded" && I(e);
	return /* @__PURE__ */ (0, J.jsx)(a, {
		color: r ? "yellow" : xt[e.status] ?? "neutral",
		children: n ? U("manage:taskStatus.partial") : r ? U("manage:taskStatus.issuesFound") : Pe(e.status)
	});
}
function Ct({ rows: e, visible: t }) {
	let [n, r] = (0, q.useState)({
		pageIndex: 0,
		pageSize: 20
	}), { pageSize: i } = n, a = Math.min(n.pageIndex, Math.max(0, Math.ceil(e.length / i) - 1));
	return /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)("ul", {
		className: "-mr-5 flex min-w-0 flex-col",
		children: e.slice(a * i, (a + 1) * i).map((e) => {
			let n = _e(e);
			return /* @__PURE__ */ (0, J.jsxs)("li", {
				"data-status": e.status,
				"data-followup-key": e.followup_key,
				className: "flex min-w-0 flex-col gap-1 border-t border-separator-border py-2.5 pr-10 pl-5",
				children: [
					/* @__PURE__ */ (0, J.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, J.jsxs)("div", {
							className: "flex min-w-0 flex-1 basis-40 flex-wrap items-center gap-x-2 gap-y-1",
							children: [
								/* @__PURE__ */ (0, J.jsx)(k, {
									taskKey: e.task_key,
									className: "size-4 shrink-0 text-text-secondary"
								}),
								/* @__PURE__ */ (0, J.jsx)("span", {
									className: "min-w-0 break-words text-caption-1-regular text-text-primary",
									children: W(e)
								}),
								/* @__PURE__ */ (0, J.jsx)(X, { run: e }),
								n ? /* @__PURE__ */ (0, J.jsx)("span", {
									className: "min-w-0 break-words text-caption-1-regular text-text-secondary",
									children: n
								}) : null
							]
						}), /* @__PURE__ */ (0, J.jsx)(ut, {
							run: e,
							visible: t
						})]
					}),
					/* @__PURE__ */ (0, J.jsx)(gt, { run: e }),
					Object.keys(e.result_summary || {}).length ? /* @__PURE__ */ (0, J.jsx)("div", {
						className: "w-full min-w-0",
						children: /* @__PURE__ */ (0, J.jsx)(c, {
							findable: !0,
							summary: U("manage:taskCenter.technicalDetails"),
							contentClassName: "pb-2.5",
							children: /* @__PURE__ */ (0, J.jsx)(o, {
								code: JSON.stringify(e.result_summary, null, 2),
								language: "json",
								label: U("manage:taskCenter.taskTechnicalDetails", { task: W(e) })
							})
						})
					}) : null
				]
			}, e.id);
		})
	}), /* @__PURE__ */ (0, J.jsx)(s, {
		label: U("manage:taskCenter.taskDetails"),
		total: e.length,
		pagination: {
			...n,
			pageIndex: a
		},
		onChange: r
	})] });
}
var wt = (e) => `run-${e.id}-followups`;
function Z({ run: e, meta: t, progress: n, children: r, error: i, issues: a, followups: s, followupTotal: l = 0, badge: u, resourceActive: d, controlled: f, detailOpen: p, onDetailOpenChange: m }) {
	let [h, g] = (0, q.useState)(!!s?.some(L)), v = p ?? h, y = m ?? g, b = (f || [e]).map((e) => e.id), x = l > (s?.length || 0), S = K({
		queryKey: [
			...D,
			"followups",
			b
		],
		enabled: v && x,
		queryFn: async ({ signal: e }) => (await Promise.all(b.map((t) => ne(`/api/tasks/${t}`, e)))).flatMap((e) => e.followups),
		refetchInterval: vt(d)
	}), C = (e) => e.status === "running" ? 3 : e.status === "pending" ? 2 : +(e.status === "failed" || e.status === "interrupted"), T = [...(x ? S.data : void 0) || s || []].sort((e, t) => C(t) - C(e) || t.id - e.id), E = T.length, O = Math.max(s?.length || 0, l), A = Re(e), j = String(i || "").trim(), M = Oe(j);
	return /* @__PURE__ */ (0, J.jsxs)("li", {
		id: `run-${e.id}`,
		"data-status": e.status,
		"data-task-key": e.task_key,
		"data-run-id": e.id,
		className: ae({
			padding: "none",
			bordered: e.status === "failed" ? "error" : void 0,
			className: "flex flex-col"
		}),
		children: [
			/* @__PURE__ */ (0, J.jsxs)("div", {
				className: "flex flex-col gap-2 px-5 py-4",
				children: [
					/* @__PURE__ */ (0, J.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, J.jsxs)("div", {
							className: "flex min-w-0 flex-1 basis-48 flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, J.jsx)(k, {
									taskKey: e.task_key,
									className: "size-5 shrink-0 text-text-secondary"
								}),
								/* @__PURE__ */ (0, J.jsx)("strong", {
									className: "min-w-0 break-words text-title-3-medium text-text-primary",
									children: W(e)
								}),
								u ?? /* @__PURE__ */ (0, J.jsx)(X, { run: e })
							]
						}), /* @__PURE__ */ (0, J.jsx)(ut, {
							run: e,
							runs: f
						})]
					}),
					n,
					/* @__PURE__ */ (0, J.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						children: t
					}),
					/* @__PURE__ */ (0, J.jsx)(gt, {
						run: e,
						active: d
					}),
					A ? /* @__PURE__ */ (0, J.jsx)(_, {
						href: A.href,
						"data-task-subject": e.id,
						title: A.label,
						className: "min-w-0 max-w-full self-start truncate text-text-primary",
						children: A.label
					}) : null,
					M ? /* @__PURE__ */ (0, J.jsx)("p", {
						"data-task-error": "",
						className: "text-caption-1-regular text-text-secondary wrap-anywhere",
						children: M
					}) : null,
					r
				]
			}),
			a ? /* @__PURE__ */ (0, J.jsx)("div", {
				className: "border-t border-separator-border",
				children: a
			}) : null,
			M && j !== M ? /* @__PURE__ */ (0, J.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, J.jsx)(c, {
					row: !0,
					findable: !0,
					summary: U("manage:taskCenter.errorDetails"),
					contentClassName: "pb-5",
					children: /* @__PURE__ */ (0, J.jsx)(Ze, {
						label: U("manage:taskCenter.taskErrorDetails", { task: W(e) }),
						children: j
					})
				})
			}) : null,
			O ? /* @__PURE__ */ (0, J.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, J.jsx)(c, {
					row: !0,
					summary: U("manage:taskCenter.taskDetailsCount", { count: O }),
					contentClassName: "pb-5",
					isOpen: v,
					onOpenChange: y,
					children: /* @__PURE__ */ (0, J.jsxs)("div", {
						id: wt(e),
						tabIndex: -1,
						className: "flex flex-col gap-2 scroll-mt-20 outline-none",
						children: [
							S.error ? /* @__PURE__ */ (0, J.jsx)(w, {
								titleKey: "manage:taskCenter.detailLoadFailed",
								query: S
							}) : null,
							E < O ? /* @__PURE__ */ (0, J.jsx)("p", {
								className: "text-caption-1-regular text-text-secondary",
								children: U("manage:taskCenter.showingCount", { count: E })
							}) : null,
							/* @__PURE__ */ (0, J.jsx)(Ct, {
								rows: T,
								visible: v
							})
						]
					})
				})
			}) : null,
			Object.keys(e.result_summary || {}).some((e) => !(A && bt.has(e))) ? /* @__PURE__ */ (0, J.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, J.jsx)(c, {
					row: !0,
					findable: !0,
					summary: U("manage:taskCenter.technicalDetails"),
					contentClassName: "pb-5",
					children: /* @__PURE__ */ (0, J.jsx)(o, {
						code: JSON.stringify(e.result_summary, null, 2),
						language: "json",
						label: U("manage:taskCenter.taskTechnicalDetails", { task: W(e) })
					})
				})
			}) : null
		]
	});
}
function Tt({ run: e, followups: t, followupTotal: r }) {
	let i = e.progress_total || 0, a = e.progress_current || 0, o = e.control?.state, s = o && o !== "running", c = s ? St[o] : Ee(e) || U("manage:taskCenter.inProgress"), l = i > 0 ? U("manage:taskCenter.progressItems", { progress: De(a, i) }) : "", u = `${o || e.status}:${e.progress_params?.stage || e.progress_code || ""}`, d = /* @__PURE__ */ (0, J.jsx)(j, {
		phase: u,
		children: c
	}), f = de(e.elapsed_seconds), p = [O[e.trigger] || e.trigger, f && U("manage:taskCenter.runningFor", { elapsed: f })].filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, J.jsx)(Z, {
		run: e,
		meta: p,
		followups: t,
		followupTotal: r,
		progress: s && !(i > 0) ? /* @__PURE__ */ (0, J.jsx)("p", {
			"data-copy-key": `tasks.control.state.${o}`,
			className: "text-caption-1-regular text-text-secondary",
			children: c
		}) : /* @__PURE__ */ (0, J.jsx)(A, {
			embedded: !0,
			kind: te(e.task_key, String(e.progress_params?.stage || "") || null),
			label: l ? `${c} · ${l}` : c,
			labelContent: l ? /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [
				d,
				" · ",
				/* @__PURE__ */ (0, J.jsx)(n, { value: l })
			] }) : d,
			value: Math.min(a, i),
			total: i
		})
	});
}
function Et({ run: e, followups: t, runs: n, latest: r, followupTotal: i, followupFailed: o = 0, followupCancelled: s = 0 }) {
	let [l, u] = (0, q.useState)(!!t?.some(L)), d = () => {
		u(!0), requestAnimationFrame(() => {
			let t = document.getElementById(wt(e));
			if (!t) return;
			let n = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			t.scrollIntoView({
				behavior: n ? "auto" : "smooth",
				block: "start"
			}), t.focus({ preventScroll: !0 });
		});
	}, f = !!(n && n.length > 1 && i), p = f ? [U("manage:taskCenter.processedTotal", { count: i }), o ? /* @__PURE__ */ (0, J.jsx)(Xe, {
		onPress: d,
		label: U("manage:taskCenter.showFailedDetails", { count: o }),
		children: U("manage:taskCenter.failedCount", { count: o })
	}) : ""].filter(Boolean) : Fe(Re(e) ? {
		...e.result_summary,
		name: ""
	} : e.result_summary).filter((t) => t !== H(e) && t !== Oe(H(e))), m = Ie(e), _ = Te(e, r), v = de(e.elapsed_seconds), y = n && n.length > 1 ? n[n.length - 1] : void 0, b = (y ? [
		O[e.trigger] || e.trigger,
		U("manage:taskCenter.lastRuns", { count: n.length }),
		`${z(y.finished_at)} – ${z(e.finished_at)}`
	] : [
		O[e.trigger] || e.trigger,
		z(e.finished_at),
		v && U("manage:taskCenter.took", { elapsed: v })
	]).filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, J.jsxs)(Z, {
		run: e,
		meta: b,
		error: H(e),
		followups: t,
		followupTotal: i,
		controlled: n,
		detailOpen: l,
		onDetailOpenChange: u,
		issues: m.length ? /* @__PURE__ */ (0, J.jsx)(c, {
			row: !0,
			findable: !0,
			summary: U("manage:taskCenter.issueDetailsCount", { count: m.length }),
			contentClassName: "pb-5",
			children: /* @__PURE__ */ (0, J.jsx)(Ze, {
				label: U("manage:taskCenter.issueDetails"),
				children: /* @__PURE__ */ (0, J.jsx)("ul", {
					className: "flex min-w-0 flex-col whitespace-normal",
					"data-task-issues": "",
					children: m.map((e, t) => /* @__PURE__ */ (0, J.jsx)(h, {
						title: /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [e.label, e.provider || e.kind ? /* @__PURE__ */ (0, J.jsxs)("span", {
							className: "text-body-2-regular text-text-secondary",
							children: [" · ", [e.provider, e.kind].filter(Boolean).join(" · ")]
						}) : null] }),
						children: /* @__PURE__ */ (0, J.jsx)(Qe, {
							text: e.error,
							className: "text-caption-1-regular text-text-secondary"
						})
					}, `${e.source}-${t}`))
				})
			})
		}) : void 0,
		badge: s && e.status === "succeeded" ? /* @__PURE__ */ (0, J.jsx)(a, {
			color: "rose",
			children: /* @__PURE__ */ (0, J.jsx)("span", {
				"data-copy-key": `tasks.followups.cancelled.${s === i ? "all" : "partial"}`,
				children: U(s === i ? "manage:taskCenter.followupsCanceled" : "manage:taskCenter.someFollowupsCanceled")
			})
		}) : f && o ? /* @__PURE__ */ (0, J.jsx)(a, {
			color: "yellow",
			children: U("manage:taskStatus.issuesFound")
		}) : void 0,
		children: [
			s ? /* @__PURE__ */ (0, J.jsx)("p", {
				className: "text-caption-1-regular text-text-secondary",
				children: U("manage:taskCenter.followupsCanceledCount", { count: s })
			}) : null,
			p.length === 1 ? /* @__PURE__ */ (0, J.jsx)("p", {
				className: "text-caption-1-regular text-text-secondary wrap-anywhere",
				children: p[0]
			}) : p.length ? /* @__PURE__ */ (0, J.jsx)("ul", {
				className: "flex list-disc flex-col gap-1 pl-5 text-caption-1-regular text-text-secondary wrap-anywhere",
				children: p.map((e, t) => /* @__PURE__ */ (0, J.jsx)("li", { children: e }, t))
			}) : null,
			!m.length && I(e) && ["follow-check", "feed-check"].includes(e.task_key) ? /* @__PURE__ */ (0, J.jsx)("p", {
				className: "text-body-2-regular text-text-secondary",
				children: U("manage:taskCenter.noIssueDetails")
			}) : null,
			_ ? /* @__PURE__ */ (0, J.jsx)(g, {
				href: _.href,
				size: "small",
				trailingIcon: ye,
				className: "self-start",
				children: _.label
			}) : null
		]
	});
}
function Dt({ runs: e, followups: t, counts: r }) {
	let i = e[0], o = e[e.length - 1], s = F(r, e), c = Math.max(s.total, t.length), l = s.total ? s.settled : t.filter((e) => !L(e)).length, u = s.total ? s.failed : t.filter((e) => e.status === "failed" || e.status === "interrupted").length, d = U("manage:taskCenter.processedProgress", { progress: De(l, c) }), f = u ? U("manage:taskCenter.failedSuffix", { count: u }) : "", p = [
		O[i.trigger] || i.trigger,
		e.length > 1 ? U("manage:taskCenter.batches", { count: e.length }) : "",
		U("manage:taskCenter.startedAt", { time: z(o.started_at || o.finished_at) })
	].filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, J.jsx)(Z, {
		run: i,
		meta: p,
		followups: t,
		followupTotal: c,
		resourceActive: !0,
		controlled: e,
		badge: i.control ? /* @__PURE__ */ (0, J.jsx)(X, { run: i }) : /* @__PURE__ */ (0, J.jsx)(a, {
			color: "blue",
			children: U("manage:taskStatus.running")
		}),
		progress: /* @__PURE__ */ (0, J.jsx)(A, {
			embedded: !0,
			kind: te(i.task_key),
			value: l,
			total: c,
			label: d + f,
			labelContent: /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)(n, { value: d }), f] })
		})
	});
}
function Q({ title: e, action: t, children: n }) {
	let r = (0, q.useId)();
	return /* @__PURE__ */ (0, J.jsxs)("section", {
		"aria-labelledby": r,
		className: "flex min-w-0 flex-col gap-3",
		children: [t ? /* @__PURE__ */ (0, J.jsxs)("div", {
			className: "flex min-w-0 flex-wrap items-center gap-3",
			children: [/* @__PURE__ */ (0, J.jsx)("h3", {
				id: r,
				className: "text-title-2-medium text-text-primary",
				children: e
			}), t]
		}) : /* @__PURE__ */ (0, J.jsx)("h3", {
			id: r,
			className: "text-title-2-medium text-text-primary",
			children: e
		}), n]
	});
}
function $({ live: e = !1, paginate: t = !0, children: n }) {
	let [r, i] = (0, q.useState)({
		pageIndex: 0,
		pageSize: 20
	}), a = q.Children.toArray(n), { pageSize: o } = r, c = Math.min(r.pageIndex, Math.max(0, Math.ceil(a.length / o) - 1));
	return /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)("ul", {
		"aria-live": e ? "polite" : void 0,
		className: "flex min-w-0 flex-col gap-3",
		children: t ? a.slice(c * o, (c + 1) * o) : a
	}), t ? /* @__PURE__ */ (0, J.jsx)(s, {
		label: U("manage:taskCenter.taskList"),
		total: a.length,
		pagination: {
			...r,
			pageIndex: c
		},
		onChange: i
	}) : null] });
}
function Ot() {
	return /* @__PURE__ */ (0, J.jsx)(Ye, { children: /* @__PURE__ */ (0, J.jsxs)(lt, { children: [
		/* @__PURE__ */ (0, J.jsx)(r, {}),
		/* @__PURE__ */ (0, J.jsx)(rt, {}),
		/* @__PURE__ */ (0, J.jsx)(kt, {}),
		/* @__PURE__ */ (0, J.jsx)(l, {})
	] }) });
}
function kt() {
	let [e, t] = (0, q.useState)(1), [n, r] = (0, q.useState)(20), [i, a] = (0, q.useState)(""), o = K({
		queryKey: e === 1 && n === 20 && !i ? D : [
			...D,
			"page",
			e,
			n,
			i
		],
		queryFn: ({ signal: t }) => pe(t, e, n, i),
		refetchInterval: _t,
		placeholderData: (e) => e
	}), [c, l] = (0, q.useState)(o.data);
	o.data && o.data !== c && l(o.data);
	let d = o.data || c;
	if (!d) return o.error ? /* @__PURE__ */ (0, J.jsx)(w, {
		titleKey: "manage:taskCenter.loadFailed",
		query: o
	}) : /* @__PURE__ */ (0, J.jsx)("div", {
		role: "status",
		"aria-label": U("manage:manageSkeleton.loadingPage"),
		"data-skeleton": "",
		children: /* @__PURE__ */ (0, J.jsx)("div", {
			className: "flex flex-col gap-8",
			inert: !0,
			"aria-hidden": "true",
			dangerouslySetInnerHTML: { __html: Le() }
		})
	});
	let f = d.finished || [], m = d.working_parents || [], h = [
		...d.running || [],
		...d.skipped || [],
		...f,
		...m
	], g = ve(h), _ = new Set(h.map((e) => e.id)), y = (e) => e.filter((e) => !(e.followup_key && e.parent_run_id != null && _.has(e.parent_run_id))), b = y(f), x = d.followup_counts || {}, S = (e) => e.flatMap((e) => g.get(e.id) || []), C = [...b, ...y(m)].filter((e) => F(x, [e]).active > 0 || g.get(e.id)?.some(L)).sort((e, t) => t.id - e.id), T = y(d.running || []), E = y(d.skipped || []), O = b.filter((e) => !C.includes(e) && !E.some((t) => t.id === e.id)), k = (e) => (g.get(e.id) || []).every((e) => e.status === "succeeded" && !I(e)) && F(x, [e]).failed === 0, A = ge(O, (e) => xe(e) && (k(e) || yt.has(e.task_key))), j = he(C, (e) => e.control?.state || "").sort((e, t) => t.run.id - e.run.id), M = Se(h), ee = !T.length && !C.length && !E.length && !O.length && !i;
	return /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [
		o.error ? /* @__PURE__ */ (0, J.jsx)(w, {
			titleKey: "manage:taskCenter.loadFailed",
			query: o
		}) : null,
		d.available === !1 ? /* @__PURE__ */ (0, J.jsx)(v, {
			tone: "warning",
			children: d.message || U("manage:taskCenter.tableNotReady")
		}) : null,
		ee ? /* @__PURE__ */ (0, J.jsx)(u, {
			icon: ze,
			title: U("manage:taskCenter.emptyTitle"),
			children: U("manage:taskCenter.emptyText")
		}) : /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [
			/* @__PURE__ */ (0, J.jsx)(Q, {
				title: U("manage:taskCenter.inProgress"),
				children: T.length || C.length ? /* @__PURE__ */ (0, J.jsxs)($, {
					live: !0,
					children: [T.map((e) => /* @__PURE__ */ (0, J.jsx)(Tt, {
						run: e,
						followups: g.get(e.id),
						followupTotal: F(x, [e]).total
					}, e.id)), j.map(({ run: e, runs: t }) => /* @__PURE__ */ (0, J.jsx)(Dt, {
						runs: t,
						followups: S(t),
						counts: x
					}, e.id))]
				}) : /* @__PURE__ */ (0, J.jsx)(v, {
					tone: "neutral",
					children: U("manage:taskCenter.noneRunning")
				})
			}),
			E.length ? /* @__PURE__ */ (0, J.jsx)(Q, {
				title: U("manage:taskCenter.skipped"),
				children: /* @__PURE__ */ (0, J.jsx)($, { children: E.map((e) => /* @__PURE__ */ (0, J.jsx)(Et, {
					run: e,
					latest: M.has(e.id),
					followups: g.get(e.id)
				}, e.id)) })
			}) : null,
			O.length || d.finished_total || i ? /* @__PURE__ */ (0, J.jsxs)(Q, {
				title: U("manage:taskCenter.recentlyCompleted"),
				action: /* @__PURE__ */ (0, J.jsx)(p, {
					label: U("manage:taskCenter.search"),
					value: i,
					onQuery: (e) => {
						a(e), t(1);
					}
				}),
				children: [
					i && !d.finished_total ? /* @__PURE__ */ (0, J.jsx)(v, {
						tone: "neutral",
						children: U("manage:taskCenter.noMatches")
					}) : null,
					O.length ? /* @__PURE__ */ (0, J.jsx)($, {
						paginate: !1,
						children: A.map(({ run: e, runs: t }) => {
							let n = F(x, t);
							return /* @__PURE__ */ (0, J.jsx)(Et, {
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
					/* @__PURE__ */ (0, J.jsx)(s, {
						label: U("manage:taskCenter.recentlyCompleted"),
						total: d.finished_total ?? b.length,
						unit: U("manage:taskCenter.footerUnit"),
						pageUnit: U("manage:taskCenter.footerPageUnit"),
						pagination: {
							pageIndex: (d.finished_page || e) - 1,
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
export { Ot as ActivityPage };

//# debugId=8b87b5ff-28da-4f9b-bb61-23dd13dd3f15