(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "f1e6f4cf-5c6b-4021-ab45-b6f9697aa702", e._sentryDebugIdIdentifier = "sentry-dbid-f1e6f4cf-5c6b-4021-ab45-b6f9697aa702");
	} catch {}
})();
import { $7705c033048f6da7$export$353f5b6fc5456de1 as e, ActionSpinner as t, AnimatedNumber as n, BackgroundIssues as r, Button as i, Chip as a, CodeBlock as o, DataTableFooter as s, Disclosure as c, EmptyState as l, Gg as u, HN as d, IndexSearch as f, IssueRow as p, LinkButton as m, NameLink as h, Note as g, OV as _, ProcessingMode as v, QueryErrorNote as y, RUNNING_POLL_MS as b, TASKS_KEY as x, TRIGGER_LABELS as S, TaskIcon as C, TaskProgress as w, TaskStage as T, __toESM as E, activityKind as D, apiGet as O, busyProps as k, cardClass as A, codedText as j, confirmModal as M, controlTask as N, cx as P, elapsedText as ee, errorMessage as F, fetchTasks as te, fmtSize as ne, foldByKind as re, foldRoutine as ie, followupDetail as ae, followupTally as I, groupFollowups as oe, hasResultProblems as L, i2 as se, interfaceLanguage as ce, isActive as R, isRoutine as le, latestOfKind as ue, momentText as z, pollInterval as de, problemDestination as fe, progressLabel as pe, progressText as B, readableErrorHeadline as V, require_jsx_runtime as me, require_react as he, runError as H, setTaskSpeed as ge, statusLabel as _e, summaryItems as ve, t as U, taskIssues as ye, taskName as W, taskRunSectionsSkeleton as be, taskSubject as G, uo as xe, useMutation as K, useMutationState as Se, useQuery as Ce, useQueryClient as we, withBackoff as Te } from "./peach-app.js";
import { Page as Ee } from "./peach-app.page-QAncjzM1.js";
import { ErrorDetails as De, ErrorExcerpt as Oe } from "./peach-app.error-excerpt-B9W5QtRH.js";
// src/react/components/status-count.tsx
var q = /* @__PURE__ */ E(he(), 1), J = me(), ke = {
	rose: "hover:ring-status-rose-text/40",
	yellow: "hover:ring-status-yellow-text/40"
};
function Ae({ children: t, label: n, controls: r, onPress: i, color: o = "rose", className: s = "" }) {
	return /* @__PURE__ */ (0, J.jsx)(e, {
		"aria-label": n,
		"aria-controls": r,
		onPress: i,
		className: P("inline-flex shrink-0 cursor-pointer rounded-md outline-none hover:ring-1", ke[o], "focus-visible:ring-2 focus-visible:ring-border-focus-ring", s),
		children: /* @__PURE__ */ (0, J.jsx)(a, {
			variant: "caption",
			color: o,
			children: t
		})
	});
}
// src/react/activity/task-controls.tsx
var Y = ["task-control"], je = {
	pause: _,
	resume: u,
	cancel: d
}, Me = {
	pause: U("manage:shared.pause"),
	resume: U("manage:shared.resume"),
	cancel: U("manage:taskControls.cancelTask")
}, Ne = {
	pause: U("manage:taskControls.pauseFollowups"),
	resume: U("manage:taskControls.resumeFollowups"),
	cancel: U("manage:taskControls.cancelFollowups")
}, Pe = (0, q.createContext)(null);
function Fe({ command: e, error: t, className: n }) {
	let r = (e.followups ? Ne : Me)[e.action];
	return /* @__PURE__ */ (0, J.jsx)(g, {
		tone: "error",
		className: n,
		title: U("manage:taskControls.actionFailed", {
			task: e.label,
			action: r
		}),
		children: F(t)
	});
}
function Ie({ children: e }) {
	let [t, n] = (0, q.useState)(() => /* @__PURE__ */ new Set()), r = (0, q.useCallback)((e) => (n((t) => new Set(t).add(e)), () => n((t) => {
		let n = new Set(t);
		return n.delete(e), n;
	})), []), i = Se({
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
	return /* @__PURE__ */ (0, J.jsxs)(Pe.Provider, {
		value: {
			failed: o,
			registerInline: r
		},
		children: [s.length ? /* @__PURE__ */ (0, J.jsx)("div", {
			"data-task-control-feedback": "",
			className: "flex min-w-0 flex-col gap-2",
			children: s.map((e) => /* @__PURE__ */ (0, J.jsx)(Fe, { ...e }, e.command.id))
		}) : null, e]
	});
}
function Le({ run: e, runs: n = [e], visible: r = !0 }) {
	let a = (0, q.useContext)(Pe), o = we(), s = (0, q.useRef)({
		change: !1,
		cancel: !1,
		confirmation: !1
	}), c = () => {
		o.invalidateQueries({ queryKey: x });
	}, l = async (e) => {
		let t = null;
		for (let r of n) try {
			await N(r.id, e.action);
		} catch (e) {
			t ??= e;
		}
		if (t !== null) throw t;
	}, u = K({
		mutationKey: [
			...Y,
			e.id,
			"change"
		],
		mutationFn: l,
		onSettled: () => {
			s.current.change = !1, c();
		}
	}), d = K({
		mutationKey: [
			...Y,
			e.id,
			"cancel"
		],
		mutationFn: l,
		onSettled: () => {
			s.current.cancel = !1, c();
		}
	}), f = K({
		mutationFn: async (e) => {
			let t = (await Promise.allSettled(n.map((t) => ge(t.id, e)))).find((e) => e.status === "rejected");
			if (t?.status === "rejected") throw t.reason;
		},
		onSettled: c
	}), p = (e.control?.actions || []).filter((e) => e !== "set_speed"), m = !!(e.control?.actions.includes("set_speed") && e.control.speed_mode), h = !R(e), _ = d.isPending || d.isSuccess, y = !!p.length || m, b = a?.failed.get(e.id), S = r && y, C = a?.registerInline;
	if ((0, q.useLayoutEffect)(() => {
		if (S) return C?.(e.id);
	}, [
		S,
		C,
		e.id
	]), !y) return null;
	let w = (t) => {
		let r = {
			id: e.id,
			label: W(e),
			action: t,
			followups: h
		};
		if (t === "cancel") {
			if (s.current.cancel || s.current.confirmation || d.isSuccess) return;
			s.current.confirmation = !0, M({
				title: U(h ? "manage:taskControls.cancelFollowupsTitle" : "manage:taskControls.cancelTaskTitle", { task: W(e) }),
				body: h ? n.length > 1 ? U("manage:taskControls.cancelBatchFollowupsBody", { count: n.length }) : U("manage:taskControls.cancelFollowupsBody") : U("manage:taskControls.cancelTaskBody"),
				confirmLabel: U(h ? "manage:taskControls.cancelFollowups" : "manage:shared.cancelTask"),
				danger: !0,
				onConfirm: async () => (s.current.cancel = !0, await d.mutateAsync(r))
			}).finally(() => {
				s.current.confirmation = !1;
			});
		} else {
			if (s.current.change || s.current.cancel || _) return;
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
				children: [m ? /* @__PURE__ */ (0, J.jsx)(v, {
					value: e.control.speed_mode,
					busy: f.isPending || _,
					animate: e.control?.state === "running",
					onChange: (e) => f.mutate(e)
				}) : null, p.map((e) => {
					let n = (h ? Ne : Me)[e], r = e === "cancel" ? d.isPending : u.isPending && u.variables?.action === e, a = e === "cancel" ? _ : u.isPending || _;
					return /* @__PURE__ */ (0, J.jsx)(i, {
						type: "button",
						variant: "secondary",
						size: "small",
						leadingIcon: r ? t : je[e],
						"aria-label": n,
						title: n,
						...k(r),
						"aria-disabled": a || void 0,
						onClick: () => w(e),
						children: /* @__PURE__ */ (0, J.jsx)("span", {
							"data-copy-key": `tasks.control.action.${h ? "followups." : ""}${e}`,
							children: n
						})
					}, e);
				})]
			}),
			S && b && b.command.action !== "cancel" ? /* @__PURE__ */ (0, J.jsx)(Fe, {
				...b,
				className: "mt-2"
			}) : null,
			f.error ? /* @__PURE__ */ (0, J.jsx)(g, {
				tone: "error",
				children: F(f.error)
			}) : null
		]
	});
}
// src/react/activity/resource-chip.tsx
var Re = {
	blue: "bg-status-blue-text text-background-primary-default",
	purple: "bg-status-purple-text text-background-primary-default",
	cyan: "bg-status-cyan-text text-background-primary-default"
};
function ze({ color: e, high: t, ...n }) {
	return t ? /* @__PURE__ */ (0, J.jsx)("span", {
		...n,
		className: P("inline-flex items-center justify-center rounded-md px-1.5 py-1 whitespace-nowrap text-caption-1-medium", Re[e])
	}) : /* @__PURE__ */ (0, J.jsx)(a, {
		variant: "caption",
		color: e,
		...n
	});
}
// src/react/activity/task-resources.tsx
var Be = {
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
function Ve(e) {
	return e.state === "sampling" ? U("manage:taskResources.sampling") : U("manage:taskResources.unavailable");
}
function He(e, t) {
	return t === 0 ? U("manage:taskResources.idle") : e === "network" ? `${ne(t)}/s` : `${t.toLocaleString(ce, { maximumFractionDigits: 1 })}%`;
}
function Ue({ run: e, active: t = R(e) || !!e.control }) {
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
			let t = r[e], i = Be[e], a = e === "network" ? r.network.bytes_per_second : r[e].percent, o = t.state === "ready" && a !== null, s = o && t.high, c = o ? He(e, a) : Ve(t), l = [t.reason ? j(t, "reason") : "", s ? U("manage:taskResources.highUsage") : ""].filter(Boolean).join("\n");
			return /* @__PURE__ */ (0, J.jsx)(ze, {
				color: i.color,
				high: s,
				tabIndex: l ? 0 : void 0,
				title: l || void 0,
				"data-task-resource": e,
				"data-resource-state": t.state,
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
var We = Te(de), Ge = (e) => Te(() => e ? b : !1), Ke = /* @__PURE__ */ new Set(["upgrade-repairs"]), qe = /* @__PURE__ */ new Set(["asset_id", "name"]), Je = {
	succeeded: "lime",
	failed: "rose",
	cancelled: "rose",
	interrupted: "yellow",
	running: "blue",
	pending: "neutral"
}, Ye = {
	running: U("manage:taskStatus.running"),
	pausing: U("manage:taskStatus.pausing"),
	paused: U("manage:taskStatus.paused"),
	cancelling: U("manage:taskStatus.canceling")
};
function X({ run: e }) {
	let t = e.control?.state;
	if (t && (t !== "running" || !R(e))) return /* @__PURE__ */ (0, J.jsx)(a, {
		color: t === "running" ? "blue" : "neutral",
		children: /* @__PURE__ */ (0, J.jsx)("span", {
			"data-copy-key": `tasks.control.state.${t}`,
			children: Ye[t]
		})
	});
	let n = e.status === "failed" && e.task_key === "library-processing" && e.result_summary?.outcome === "partial", r = n || e.status === "succeeded" && L(e);
	return /* @__PURE__ */ (0, J.jsx)(a, {
		color: r ? "yellow" : Je[e.status] ?? "neutral",
		children: n ? U("manage:taskStatus.partial") : r ? U("manage:taskStatus.issuesFound") : _e(e.status)
	});
}
function Xe({ rows: e, visible: t }) {
	let [n, r] = (0, q.useState)({
		pageIndex: 0,
		pageSize: 20
	}), { pageSize: i } = n, a = Math.min(n.pageIndex, Math.max(0, Math.ceil(e.length / i) - 1));
	return /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [/* @__PURE__ */ (0, J.jsx)("ul", {
		className: "-mr-5 flex min-w-0 flex-col",
		children: e.slice(a * i, (a + 1) * i).map((e) => {
			let n = ae(e);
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
								/* @__PURE__ */ (0, J.jsx)(C, {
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
						}), /* @__PURE__ */ (0, J.jsx)(Le, {
							run: e,
							visible: t
						})]
					}),
					/* @__PURE__ */ (0, J.jsx)(Ue, { run: e }),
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
var Ze = (e) => `run-${e.id}-followups`;
function Z({ run: e, meta: t, progress: n, children: r, error: i, issues: a, followups: s, followupTotal: l = 0, badge: u, resourceActive: d, controlled: f, detailOpen: p, onDetailOpenChange: m }) {
	let [g, _] = (0, q.useState)(!!s?.some(R)), v = p ?? g, b = m ?? _, S = (f || [e]).map((e) => e.id), w = l > (s?.length || 0), T = Ce({
		queryKey: [
			...x,
			"followups",
			S
		],
		enabled: v && w,
		queryFn: async ({ signal: e }) => (await Promise.all(S.map((t) => O(`/api/tasks/${t}`, e)))).flatMap((e) => e.followups),
		refetchInterval: Ge(d)
	}), E = (e) => e.status === "running" ? 3 : e.status === "pending" ? 2 : +(e.status === "failed" || e.status === "interrupted"), D = [...(w ? T.data : void 0) || s || []].sort((e, t) => E(t) - E(e) || t.id - e.id), k = D.length, j = Math.max(s?.length || 0, l), M = G(e), N = String(i || "").trim(), P = V(N);
	return /* @__PURE__ */ (0, J.jsxs)("li", {
		id: `run-${e.id}`,
		"data-status": e.status,
		"data-task-key": e.task_key,
		"data-run-id": e.id,
		className: A({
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
								/* @__PURE__ */ (0, J.jsx)(C, {
									taskKey: e.task_key,
									className: "size-5 shrink-0 text-text-secondary"
								}),
								/* @__PURE__ */ (0, J.jsx)("strong", {
									className: "min-w-0 break-words text-title-3-medium text-text-primary",
									children: W(e)
								}),
								u ?? /* @__PURE__ */ (0, J.jsx)(X, { run: e })
							]
						}), /* @__PURE__ */ (0, J.jsx)(Le, {
							run: e,
							runs: f
						})]
					}),
					n,
					/* @__PURE__ */ (0, J.jsx)("p", {
						className: "text-caption-1-regular text-text-secondary",
						children: t
					}),
					/* @__PURE__ */ (0, J.jsx)(Ue, {
						run: e,
						active: d
					}),
					M ? /* @__PURE__ */ (0, J.jsx)(h, {
						href: M.href,
						"data-task-subject": e.id,
						title: M.label,
						className: "min-w-0 max-w-full self-start truncate text-text-primary",
						children: M.label
					}) : null,
					P ? /* @__PURE__ */ (0, J.jsx)("p", {
						"data-task-error": "",
						className: "text-caption-1-regular text-text-secondary wrap-anywhere",
						children: P
					}) : null,
					r
				]
			}),
			a ? /* @__PURE__ */ (0, J.jsx)("div", {
				className: "border-t border-separator-border",
				children: a
			}) : null,
			P && N !== P ? /* @__PURE__ */ (0, J.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, J.jsx)(c, {
					row: !0,
					findable: !0,
					summary: U("manage:taskCenter.errorDetails"),
					contentClassName: "pb-5",
					children: /* @__PURE__ */ (0, J.jsx)(De, {
						label: U("manage:taskCenter.taskErrorDetails", { task: W(e) }),
						children: N
					})
				})
			}) : null,
			j ? /* @__PURE__ */ (0, J.jsx)("div", {
				className: "border-t border-separator-border",
				children: /* @__PURE__ */ (0, J.jsx)(c, {
					row: !0,
					summary: U("manage:taskCenter.taskDetailsCount", { count: j }),
					contentClassName: "pb-5",
					isOpen: v,
					onOpenChange: b,
					children: /* @__PURE__ */ (0, J.jsxs)("div", {
						id: Ze(e),
						tabIndex: -1,
						className: "flex flex-col gap-2 scroll-mt-20 outline-none",
						children: [
							T.error ? /* @__PURE__ */ (0, J.jsx)(y, {
								titleKey: "manage:taskCenter.detailLoadFailed",
								query: T
							}) : null,
							k < j ? /* @__PURE__ */ (0, J.jsx)("p", {
								className: "text-caption-1-regular text-text-secondary",
								children: U("manage:taskCenter.showingCount", { count: k })
							}) : null,
							/* @__PURE__ */ (0, J.jsx)(Xe, {
								rows: D,
								visible: v
							})
						]
					})
				})
			}) : null,
			Object.keys(e.result_summary || {}).some((e) => !(M && qe.has(e))) ? /* @__PURE__ */ (0, J.jsx)("div", {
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
function Qe({ run: e, followups: t, followupTotal: r }) {
	let i = e.progress_total || 0, a = e.progress_current || 0, o = e.control?.state, s = o && o !== "running", c = s ? Ye[o] : pe(e) || U("manage:taskCenter.inProgress"), l = i > 0 ? U("manage:taskCenter.progressItems", { progress: B(a, i) }) : "", u = `${o || e.status}:${e.progress_params?.stage || e.progress_code || ""}`, d = /* @__PURE__ */ (0, J.jsx)(T, {
		phase: u,
		children: c
	}), f = ee(e.elapsed_seconds), p = [S[e.trigger] || e.trigger, f && U("manage:taskCenter.runningFor", { elapsed: f })].filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, J.jsx)(Z, {
		run: e,
		meta: p,
		followups: t,
		followupTotal: r,
		progress: s && !(i > 0) ? /* @__PURE__ */ (0, J.jsx)("p", {
			"data-copy-key": `tasks.control.state.${o}`,
			className: "text-caption-1-regular text-text-secondary",
			children: c
		}) : /* @__PURE__ */ (0, J.jsx)(w, {
			embedded: !0,
			kind: D(e.task_key, String(e.progress_params?.stage || "") || null),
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
function $e({ run: e, followups: t, runs: n, latest: r, followupTotal: i, followupFailed: o = 0, followupCancelled: s = 0 }) {
	let [l, u] = (0, q.useState)(!!t?.some(R)), d = () => {
		u(!0), requestAnimationFrame(() => {
			let t = document.getElementById(Ze(e));
			if (!t) return;
			let n = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			t.scrollIntoView({
				behavior: n ? "auto" : "smooth",
				block: "start"
			}), t.focus({ preventScroll: !0 });
		});
	}, f = !!(n && n.length > 1 && i), h = f ? [U("manage:taskCenter.processedTotal", { count: i }), o ? /* @__PURE__ */ (0, J.jsx)(Ae, {
		onPress: d,
		label: U("manage:taskCenter.showFailedDetails", { count: o }),
		children: U("manage:taskCenter.failedCount", { count: o })
	}) : ""].filter(Boolean) : ve(G(e) ? {
		...e.result_summary,
		name: ""
	} : e.result_summary).filter((t) => t !== H(e) && t !== V(H(e))), g = ye(e), _ = fe(e, r), v = ee(e.elapsed_seconds), y = n && n.length > 1 ? n[n.length - 1] : void 0, b = (y ? [
		S[e.trigger] || e.trigger,
		U("manage:taskCenter.lastRuns", { count: n.length }),
		`${z(y.finished_at)} – ${z(e.finished_at)}`
	] : [
		S[e.trigger] || e.trigger,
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
		issues: g.length ? /* @__PURE__ */ (0, J.jsx)(c, {
			row: !0,
			findable: !0,
			summary: U("manage:taskCenter.issueDetailsCount", { count: g.length }),
			contentClassName: "pb-5",
			children: /* @__PURE__ */ (0, J.jsx)(De, {
				label: U("manage:taskCenter.issueDetails"),
				children: /* @__PURE__ */ (0, J.jsx)("ul", {
					className: "flex min-w-0 flex-col whitespace-normal",
					"data-task-issues": "",
					children: g.map((e, t) => /* @__PURE__ */ (0, J.jsx)(p, {
						title: /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [e.label, e.provider || e.kind ? /* @__PURE__ */ (0, J.jsxs)("span", {
							className: "text-body-2-regular text-text-secondary",
							children: [" · ", [e.provider, e.kind].filter(Boolean).join(" · ")]
						}) : null] }),
						children: /* @__PURE__ */ (0, J.jsx)(Oe, {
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
			h.length === 1 ? /* @__PURE__ */ (0, J.jsx)("p", {
				className: "text-caption-1-regular text-text-secondary wrap-anywhere",
				children: h[0]
			}) : h.length ? /* @__PURE__ */ (0, J.jsx)("ul", {
				className: "flex list-disc flex-col gap-1 pl-5 text-caption-1-regular text-text-secondary wrap-anywhere",
				children: h.map((e, t) => /* @__PURE__ */ (0, J.jsx)("li", { children: e }, t))
			}) : null,
			!g.length && L(e) && e.task_key === "feed-check" ? /* @__PURE__ */ (0, J.jsx)("p", {
				className: "text-body-2-regular text-text-secondary",
				children: U("manage:taskCenter.noIssueDetails")
			}) : null,
			_ ? /* @__PURE__ */ (0, J.jsx)(m, {
				href: _.href,
				size: "small",
				trailingIcon: se,
				className: "self-start",
				children: _.label
			}) : null
		]
	});
}
function et({ runs: e, followups: t, counts: r }) {
	let i = e[0], o = e[e.length - 1], s = I(r, e), c = Math.max(s.total, t.length), l = s.total ? s.settled : t.filter((e) => !R(e)).length, u = s.total ? s.failed : t.filter((e) => e.status === "failed" || e.status === "interrupted").length, d = U("manage:taskCenter.processedProgress", { progress: B(l, c) }), f = u ? U("manage:taskCenter.failedSuffix", { count: u }) : "", p = [
		S[i.trigger] || i.trigger,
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
		progress: /* @__PURE__ */ (0, J.jsx)(w, {
			embedded: !0,
			kind: D(i.task_key),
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
function tt() {
	return /* @__PURE__ */ (0, J.jsx)(Ee, { children: /* @__PURE__ */ (0, J.jsxs)(Ie, { children: [/* @__PURE__ */ (0, J.jsx)(r, {}), /* @__PURE__ */ (0, J.jsx)(nt, {})] }) });
}
function nt() {
	let [e, t] = (0, q.useState)(1), [n, r] = (0, q.useState)(20), [i, a] = (0, q.useState)(""), o = Ce({
		queryKey: e === 1 && n === 20 && !i ? x : [
			...x,
			"page",
			e,
			n,
			i
		],
		queryFn: ({ signal: t }) => te(t, e, n, i),
		refetchInterval: We,
		placeholderData: (e) => e
	}), [c, u] = (0, q.useState)(o.data);
	o.data && o.data !== c && u(o.data);
	let d = o.data || c;
	if (!d) return o.error ? /* @__PURE__ */ (0, J.jsx)(y, {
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
			dangerouslySetInnerHTML: { __html: be() }
		})
	});
	let p = d.finished || [], m = d.working_parents || [], h = [
		...d.running || [],
		...d.skipped || [],
		...p,
		...m
	], _ = oe(h), v = new Set(h.map((e) => e.id)), b = (e) => e.filter((e) => !(e.followup_key && e.parent_run_id != null && v.has(e.parent_run_id))), S = b(p), C = d.followup_counts || {}, w = (e) => e.flatMap((e) => _.get(e.id) || []), T = [...S, ...b(m)].filter((e) => I(C, [e]).active > 0 || _.get(e.id)?.some(R)).sort((e, t) => t.id - e.id), E = b(d.running || []), D = b(d.skipped || []), O = S.filter((e) => !T.includes(e) && !D.some((t) => t.id === e.id)), k = (e) => (_.get(e.id) || []).every((e) => e.status === "succeeded" && !L(e)) && I(C, [e]).failed === 0, A = ie(O, (e) => le(e) && (k(e) || Ke.has(e.task_key))), j = re(T, (e) => e.control?.state || "").sort((e, t) => t.run.id - e.run.id), M = ue(h), N = !E.length && !T.length && !D.length && !O.length && !i;
	return /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [
		o.error ? /* @__PURE__ */ (0, J.jsx)(y, {
			titleKey: "manage:taskCenter.loadFailed",
			query: o
		}) : null,
		d.available === !1 ? /* @__PURE__ */ (0, J.jsx)(g, {
			tone: "warning",
			children: d.message || U("manage:taskCenter.tableNotReady")
		}) : null,
		N ? /* @__PURE__ */ (0, J.jsx)(l, {
			icon: xe,
			title: U("manage:taskCenter.emptyTitle"),
			children: U("manage:taskCenter.emptyText")
		}) : /* @__PURE__ */ (0, J.jsxs)(J.Fragment, { children: [
			/* @__PURE__ */ (0, J.jsx)(Q, {
				title: U("manage:taskCenter.inProgress"),
				children: E.length || T.length ? /* @__PURE__ */ (0, J.jsxs)($, {
					live: !0,
					children: [E.map((e) => /* @__PURE__ */ (0, J.jsx)(Qe, {
						run: e,
						followups: _.get(e.id),
						followupTotal: I(C, [e]).total
					}, e.id)), j.map(({ run: e, runs: t }) => /* @__PURE__ */ (0, J.jsx)(et, {
						runs: t,
						followups: w(t),
						counts: C
					}, e.id))]
				}) : /* @__PURE__ */ (0, J.jsx)(g, {
					tone: "neutral",
					children: U("manage:taskCenter.noneRunning")
				})
			}),
			D.length ? /* @__PURE__ */ (0, J.jsx)(Q, {
				title: U("manage:taskCenter.skipped"),
				children: /* @__PURE__ */ (0, J.jsx)($, { children: D.map((e) => /* @__PURE__ */ (0, J.jsx)($e, {
					run: e,
					latest: M.has(e.id),
					followups: _.get(e.id)
				}, e.id)) })
			}) : null,
			O.length || d.finished_total || i ? /* @__PURE__ */ (0, J.jsxs)(Q, {
				title: U("manage:taskCenter.recentlyCompleted"),
				action: /* @__PURE__ */ (0, J.jsx)(f, {
					label: U("manage:taskCenter.search"),
					value: i,
					onQuery: (e) => {
						a(e), t(1);
					}
				}),
				children: [
					i && !d.finished_total ? /* @__PURE__ */ (0, J.jsx)(g, {
						tone: "neutral",
						children: U("manage:taskCenter.noMatches")
					}) : null,
					O.length ? /* @__PURE__ */ (0, J.jsx)($, {
						paginate: !1,
						children: A.map(({ run: e, runs: t }) => {
							let n = I(C, t);
							return /* @__PURE__ */ (0, J.jsx)($e, {
								run: e,
								runs: t,
								latest: M.has(e.id),
								followups: w(t),
								followupTotal: n.total,
								followupFailed: n.failed,
								followupCancelled: n.cancelled
							}, e.id);
						})
					}) : null,
					/* @__PURE__ */ (0, J.jsx)(s, {
						label: U("manage:taskCenter.recentlyCompleted"),
						total: d.finished_total ?? S.length,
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
export { tt as ActivityPage };

//# debugId=f1e6f4cf-5c6b-4021-ab45-b6f9697aa702