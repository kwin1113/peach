(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "28a42ce0-59c8-434c-8dd1-26bad771ad25", e._sentryDebugIdIdentifier = "sentry-dbid-28a42ce0-59c8-434c-8dd1-26bad771ad25");
	} catch {}
})();
import { $fe21c36db05242bb$export$d7b12c4107be0d61 as e, AMANE_BRIDGE_CHECK_URL as t, AMANE_BRIDGE_KEY as n, AMANE_BRIDGE_REBUILD_URL as r, ActionSpinner as i, ApiError as a, Button as o, CHECK_ALL_KEY as s, COVER_JOB_KEY as c, CUSTOM_SOURCES_KEY as l, CUSTOM_SOURCES_URL as u, Checkbox as d, CodeBlock as f, Disclosure as p, ErrorText as m, ExternalLink as h, Fact as g, FactList as _, FieldLabel as v, FileDropField as ee, Footer as y, Help as b, Input as x, IssueRow as S, JAVDB_BROWSER_LOGIN_URL as te, LinkButton as C, Note as w, QueryErrorNote as T, Rows as ne, SCRAPING_CHECK_ALL_URL as E, SCRAPING_CHECK_URL as D, SCRAPING_COVER_URL as O, SCRAPING_KEY as k, SCRAPING_SETTINGS_URL as re, SEGMENT as ie, SEGMENTED_TRACK as ae, Section as A, SectionToc as oe, SegmentedRadioGroup as se, Select$1 as ce, SelectField as le, SelectItem$1 as ue, SettingsCard as de, SettingsRow as fe, SiteMark as pe, Stack as j, StatusLabel as M, TaskProgress as N, __toESM as P, activityKind as me, apiGet as F, apiSend as I, busyProps as L, checkText as he, codedText as R, composingKey as ge, confirmModal as z, errorMessage as B, esc as V, fetchAmaneBridge as H, fetchCheckAllJob as U, fetchCoverJob as W, fetchCustomSources as _e, fetchSources as ve, i2 as ye, interfaceLanguage as be, jobText as G, joinList as xe, momentText as K, partsLabel as Se, queryClient as q, require_jsx_runtime as J, require_react as Ce, serverLabel as Y, t as X, useAction$1 as we, useMutation as Z, useQuery as Te } from "./peach-app.js";
import { useBackgroundJob as Ee } from "./peach-app.background-job-21Spu89y.js";
import { ConnectionStatus as De } from "./peach-app.connection-status-C8hVIgjG.js";
import { Page as Oe } from "./peach-app.page-QAncjzM1.js";
// src/react/components/source-browser-login.tsx
var Q = /* @__PURE__ */ P(Ce(), 1), $ = J();
function ke(e) {
	return `/api/source-browser-login/${encodeURIComponent(e)}`;
}
function Ae(e, t, n) {
	let r = ["source-browser-login", e], i = Te({
		queryKey: r,
		queryFn: ({ signal: t }) => F(e, t),
		enabled: t,
		staleTime: 0,
		refetchInterval: (e) => e.state.data?.state === "waiting" && 2e3
	}), a = Z({
		mutationFn: (t) => I(t ? `${e}/cancel` : e, {}),
		onSuccess: async (e) => {
			await q.cancelQueries({
				queryKey: r,
				exact: !0
			}), q.setQueryData(r, e);
		}
	}), o = t ? i.data : void 0, s = o?.state === "waiting";
	return (0, Q.useEffect)(() => {
		if (o?.state === "done") for (let e of n) q.invalidateQueries({
			queryKey: e,
			exact: !0
		});
	}, [o?.state, n]), {
		data: o,
		waiting: s,
		busy: a.isPending || s,
		pending: a.isPending,
		error: a.error ? B(a.error) : "",
		send: a.mutate
	};
}
function je({ available: e, children: t }) {
	return e ? /* @__PURE__ */ (0, $.jsx)(p, {
		summary: X("manage:sourceSettings.manualCredentials"),
		children: t
	}) : /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: t });
}
function Me({ login: e, disabled: t, onStart: n }) {
	return e.data?.available ? e.waiting ? /* @__PURE__ */ (0, $.jsx)(o, {
		type: "button",
		variant: "secondary",
		...L(e.pending),
		onClick: () => {
			e.pending || e.send(!0);
		},
		children: X("settings:shared.cancel")
	}) : /* @__PURE__ */ (0, $.jsx)(o, {
		type: "button",
		variant: "primary",
		...L(e.pending || !!t),
		onClick: () => {
			e.pending || t || (n?.(), e.send(!1));
		},
		children: X("manage:sourceSettings.browserSignIn")
	}) : null;
}
function Ne({ login: e, saved: t }) {
	let n = e.data;
	if (!n || n.state === "idle" || n.state === "done" && !t) return null;
	let r = n.state === "done" ? "success" : n.state === "waiting" ? "info" : n.state === "failed" || n.state === "timeout" ? "warning" : "neutral";
	return /* @__PURE__ */ (0, $.jsx)(w, {
		tone: r,
		children: G(n)
	});
}
// src/react/scraping/custom-sources.tsx
var Pe = [
	["code", X("manage:shared.code")],
	["title", X("manage:shared.title")],
	["studio", X("manage:customSources.fieldStudio")],
	["series", X("manage:shared.series")],
	["release_date", X("manage:shared.releaseDate")],
	["performers", X("manage:customSources.fieldPerformers")],
	["tags", X("manage:customSources.fieldTags")]
], Fe = [
	["censored", X("manage:customSources.typeCensored")],
	["amateur", X("manage:customSources.typeAmateur")],
	["uncensored", X("manage:shared.uncensored")],
	["fc2", "FC2"],
	["kmib", X("manage:customSources.typeKoreanMib")],
	["other", X("manage:shared.other")],
	["unsure", X("manage:customSources.typeUnverifiedCode")],
	["unknown", X("manage:shared.unknown")]
], Ie = () => ({
	name: "",
	endpoint: "",
	enabled: !1,
	fields: {
		code: "id",
		title: "title"
	},
	content_types: ["censored"]
});
function Le({ receipt: e }) {
	let [t, n] = (0, Q.useState)(null), r = Te({
		queryKey: l,
		queryFn: ({ signal: e }) => _e(e)
	}), i = we(), a = (e) => q.setQueryData(l, e), s = !!(r.isPending || r.error || r.data?.items.length || i.error), c = /* @__PURE__ */ (0, $.jsx)(o, {
		variant: "secondary",
		onClick: () => n(Ie()),
		children: /* @__PURE__ */ (0, $.jsx)("span", {
			"data-copy-key": "manage.customSources.addSource",
			children: X("manage:customSources.addSource")
		})
	});
	return /* @__PURE__ */ (0, $.jsxs)(A, {
		id: "custom-sources",
		title: X("manage:customSources.title"),
		children: [
			s ? /* @__PURE__ */ (0, $.jsxs)(j, { children: [
				r.isPending ? /* @__PURE__ */ (0, $.jsxs)("div", {
					role: "status",
					"data-skeleton": "",
					"aria-label": X("manage:customSources.loading"),
					className: "flex min-h-9 items-center gap-3",
					"aria-busy": "true",
					children: [/* @__PURE__ */ (0, $.jsx)("span", {
						className: "skeleton-sheen h-3.5 w-1/3 rounded-sm",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, $.jsx)("span", {
						className: "skeleton-sheen ml-auto h-8 w-24 rounded-lg",
						"aria-hidden": "true"
					})]
				}) : null,
				r.error ? /* @__PURE__ */ (0, $.jsx)(T, {
					titleKey: "manage:customSources.loadFailed",
					query: r
				}) : null,
				r.data?.items.map((t) => /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [
						/* @__PURE__ */ (0, $.jsx)("span", {
							className: "min-w-0 flex-1",
							children: t.name
						}),
						/* @__PURE__ */ (0, $.jsx)(M, {
							tone: t.enabled ? "success" : "neutral",
							children: t.enabled ? X("manage:customSources.enabled") : X("manage:customSources.disabled")
						}),
						/* @__PURE__ */ (0, $.jsx)(o, {
							variant: "secondary",
							onClick: () => n(t),
							children: X("manage:shared.edit")
						}),
						/* @__PURE__ */ (0, $.jsx)(o, {
							variant: "secondary",
							...L(i.busy === t.id),
							onClick: () => void i.run(t.id, (e) => I(u, {
								...t,
								enabled: !t.enabled
							}, "POST", e), (n) => {
								a(n), e(t.enabled ? X("manage:customSources.sourceDisabled") : X("manage:customSources.sourceEnabled"));
							}),
							children: t.enabled ? X("manage:customSources.disable") : X("manage:customSources.enable")
						}),
						/* @__PURE__ */ (0, $.jsx)(o, {
							variant: "secondary",
							onClick: () => z({
								title: X("manage:customSources.deleteTitle"),
								body: X("manage:customSources.deleteBody", { name: V(t.name) }),
								confirmLabel: X("manage:customSources.deleteConfirm"),
								danger: !0,
								holdToConfirm: !0,
								onConfirm: async () => {
									a(await I(u, {
										action: "delete",
										id: t.id
									})), n(null), e(X("manage:customSources.deleted"));
								}
							}),
							children: X("manage:shared.delete")
						})
					]
				}, t.id)),
				i.error ? /* @__PURE__ */ (0, $.jsx)(m, { children: i.error }) : null
			] }) : null,
			t ? null : s ? /* @__PURE__ */ (0, $.jsx)(y, { children: c }) : /* @__PURE__ */ (0, $.jsxs)(j, { children: [/* @__PURE__ */ (0, $.jsx)(b, { children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": "manage.customSources.emptyGuide",
				children: X("manage:customSources.emptyGuide")
			}) }), /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex justify-end",
				children: c
			})] }),
			t ? /* @__PURE__ */ (0, $.jsx)(Re, {
				initial: t,
				cancel: () => n(null),
				saved: (t) => {
					a(t), n(null), e(X("manage:customSources.saved"));
				}
			}, t.id || "new") : null
		]
	});
}
function Re({ initial: e, cancel: t, saved: n }) {
	let [r, s] = (0, Q.useState)(e), [c, l] = (0, Q.useState)(""), [p, h] = (0, Q.useState)(""), g = (0, Q.useRef)(null), [_, ee] = (0, Q.useState)(!1), [S, te] = (0, Q.useState)(""), C = r.name.trim() ? "" : X("server:errors.customMetadata.nameLength"), w = r.endpoint.trim().replace("{code}", ""), T = !r.endpoint.includes("{code}") || /[{}]/.test(w) ? X("server:errors.customMetadata.endpointNeedsCode") : "", ne = () => requestAnimationFrame(() => g.current?.querySelector("input[aria-invalid=\"true\"]")?.focus()), E = (0, Q.useRef)(0), D = we(), O = (e) => {
		E.current++, s((t) => ({
			...t,
			...e
		})), h("");
	};
	return /* @__PURE__ */ (0, $.jsxs)("form", {
		ref: g,
		noValidate: !0,
		"aria-label": X("manage:customSources.formLabel"),
		"aria-busy": D.busy === "preview",
		onSubmit: (e) => {
			if (e.preventDefault(), ee(!0), C || T) {
				ne();
				return;
			}
			let t = E.current;
			D.run("save", (e) => I(u, r, "POST", e), n, (e) => {
				t === E.current && ((e instanceof a ? e.body : null)?.message_code === "errors.customMetadata.endpointNotPublicHttps" ? (te(B(e)), ne()) : D.setError(B(e)));
			});
		},
		children: [/* @__PURE__ */ (0, $.jsxs)(j, { children: [
			/* @__PURE__ */ (0, $.jsx)(x, {
				label: X("manage:customSources.name"),
				value: r.name,
				maxLength: 80,
				isRequired: !0,
				validationBehavior: "aria",
				isInvalid: _ && !!C,
				hint: _ && C || void 0,
				onChange: (e) => O({ name: e })
			}),
			/* @__PURE__ */ (0, $.jsx)(x, {
				label: X("manage:customSources.endpoint"),
				value: r.endpoint,
				maxLength: 2048,
				isRequired: !0,
				validationBehavior: "aria",
				isInvalid: _ && !!(T || S),
				hint: _ && (T || S) || void 0,
				placeholder: "https://example.com/api/movies/{code}",
				onChange: (e) => {
					te(""), O({ endpoint: e });
				}
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(v, { children: X("manage:customSources.network") }), /* @__PURE__ */ (0, $.jsx)(le, {
					id: "custom-source-network",
					label: X("manage:customSources.network"),
					epoch: 0,
					value: r.network || "direct",
					options: [["direct", X("manage:processingTraffic.connectionDirect")], ["peach_proxy", X("manage:customSources.peachProxy")]],
					onPick: (e) => O({ network: e })
				})]
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)(v, { children: X("manage:customSources.codeFormat") }), /* @__PURE__ */ (0, $.jsx)(le, {
					id: "custom-source-code-format",
					label: X("manage:customSources.codeFormat"),
					epoch: 0,
					value: r.code_format || "original",
					options: [
						["original", X("manage:customSources.codeAsIs")],
						["lowercase", X("manage:customSources.codeLowercase")],
						["compact", X("manage:customSources.codeNoHyphens")],
						["underscore", X("manage:customSources.codeUnderscores")]
					],
					onPick: (e) => O({ code_format: e })
				})]
			}),
			/* @__PURE__ */ (0, $.jsx)(b, { children: X("manage:customSources.help") }),
			Pe.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(x, {
				label: X("manage:customSources.fieldPath", { field: t }),
				value: r.fields[e] || "",
				onChange: (t) => {
					let n = { ...r.fields };
					t ? n[e] = t : delete n[e], O({ fields: n });
				}
			}, e)),
			/* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex flex-wrap gap-3",
				role: "group",
				"aria-label": X("manage:customSources.contentTypes"),
				children: Fe.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(d, {
					isSelected: r.content_types.includes(e),
					onChange: (t) => O({ content_types: t ? [...r.content_types, e] : r.content_types.filter((t) => t !== e) }),
					children: t
				}, e))
			}),
			/* @__PURE__ */ (0, $.jsx)(d, {
				isSelected: r.enabled,
				onChange: (e) => O({ enabled: e }),
				children: X("manage:customSources.enableSource")
			}),
			/* @__PURE__ */ (0, $.jsx)(x, {
				label: X("manage:customSources.testCode"),
				value: c,
				onChange: (e) => {
					E.current++, l(e), h("");
				},
				onKeyDown: (e) => {
					if (e.key !== "Enter" || ge(e.nativeEvent)) return;
					e.preventDefault();
					let t = E.current;
					D.run("preview", (e) => I(u, {
						...r,
						code: c,
						action: "preview"
					}, "POST", e), (e) => {
						t === E.current && h(JSON.stringify(e.record, null, 2));
					}, (e) => {
						t === E.current && D.setError(B(e));
					});
				}
			}),
			D.busy === "preview" ? /* @__PURE__ */ (0, $.jsx)(b, {
				role: "status",
				children: /* @__PURE__ */ (0, $.jsxs)("span", {
					className: "inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, $.jsx)(i, {}), X("manage:customSources.testing")]
				})
			}) : null,
			p ? /* @__PURE__ */ (0, $.jsx)(f, {
				code: p,
				language: "json",
				label: X("manage:customSources.response")
			}) : null,
			D.error ? /* @__PURE__ */ (0, $.jsx)(m, { children: D.error }) : null
		] }), /* @__PURE__ */ (0, $.jsxs)(y, { children: [/* @__PURE__ */ (0, $.jsx)(o, {
			variant: "secondary",
			type: "button",
			onClick: t,
			children: X("manage:shared.cancel")
		}), /* @__PURE__ */ (0, $.jsx)(o, {
			type: "submit",
			...L(D.busy === "save"),
			children: X("manage:customSources.saveSource")
		})] })]
	});
}
// src/react/scraping/scraping-page.tsx
var ze = [["peach", X("manage:customSources.peachProxy")], ["direct", X("manage:sourceSettings.direct")]];
function Be(e) {
	return ze.some(([t]) => t === e) || !e ? [...ze] : [...ze, [e, e]];
}
function Ve(e) {
	try {
		return new URL(e).host || e;
	} catch {
		return e;
	}
}
var He = [["paste", X("manage:sourceSettings.pasteCookie")], ["file", X("manage:sourceSettings.uploadFile")]], Ue = [k];
function We() {
	return /* @__PURE__ */ (0, $.jsx)(pe, { source: "github" });
}
function Ge({ source: t, browserAvailable: n, toast: r, open: i, onOpenChange: a }) {
	let s = t.source === "javdb", c = n && (s || t.browser_login === !0), [l, u] = (0, Q.useState)(t.network), [d, f] = (0, Q.useState)(""), [g, _] = (0, Q.useState)(""), [v, b] = (0, Q.useState)(""), [S, T] = (0, Q.useState)(He[0][0]), [E, O] = (0, Q.useState)(""), [A, oe] = (0, Q.useState)(null), [le, N] = (0, Q.useState)(""), P = (0, Q.useRef)(0), [me, F] = (0, Q.useState)(!1);
	function ge() {
		f(""), _(""), b(""), O(""), N(""), ++P.current, F(!1);
	}
	let z = Z({
		mutationFn: (e) => I(re, {
			source: t.source,
			network: l,
			cookie: d,
			cookies_text: v,
			revoke: e,
			...g ? { api_key: g } : {}
		}, "POST", void 0, E && !e ? oe : void 0),
		onSettled: () => oe(null),
		onSuccess: (e, n) => {
			q.setQueryData(k, (t) => t && {
				...t,
				sources: t.sources.map((t) => t.source === e.saved.source ? e.saved : t)
			}), ge(), r(X(n ? t.accepts_api_key ? "manage:sourceSettings.apiKeyRemoved" : "manage:sourceSettings.cookieRevoked" : "manage:sourceSettings.saved"));
		}
	}), V = Z({ mutationFn: () => I(D, {
		source: t.source,
		lookup: !0
	}) }), H = Z({ mutationFn: () => I(D, {
		source: t.source,
		verify_session: !0
	}) }), U = Ae(s ? te : ke(t.source), c && i, Ue), W = me || z.isPending || V.isPending || H.isPending || U.busy, _e = (e) => {
		e.preventDefault(), W || (V.reset(), H.reset(), z.mutate(!1));
	}, ve = () => {
		W || (V.reset(), H.reset(), z.mutate(!0));
	}, G = () => {
		W || (z.reset(), V.mutate());
	};
	async function xe(e) {
		let t = ++P.current;
		if (b(""), O(""), N(""), !e.name.toLowerCase().endsWith(".txt")) N(X("shell:fileTransfer.textOnly"));
		else if (e.size > 262144) N(X("manage:sourceSettings.cookieTooLarge"));
		else {
			F(!0);
			try {
				let n = await e.text();
				if (t !== P.current) return;
				b(n), O(e.name);
			} catch {
				t === P.current && N(X("manage:sourceSettings.cookieFileUnread"));
			} finally {
				t === P.current && F(!1);
			}
		}
	}
	let K = le || (z.error ? B(z.error) : "") || (V.error ? B(V.error) : "") || (H.error ? B(H.error) : "") || U.error, Se = V.data?.results ?? [], J = H.data?.results[0], Ce = l === "peach" || t.accepts_cookie || t.accepts_api_key || t.browser || !!K || Se.length > 0, Y = R(t, "label"), we = /* @__PURE__ */ (0, $.jsxs)("form", {
		"aria-label": Y,
		noValidate: !0,
		onSubmit: _e,
		className: "min-w-0 wrap-anywhere",
		children: [
			t.login ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex pb-2 pr-3",
				children: /* @__PURE__ */ (0, $.jsx)(h, {
					href: s ? new URL("/login", t.login).href : t.login,
					children: s ? X("manage:sourceSettings.javdbSignIn") : Ve(t.login)
				})
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(ne, { children: /* @__PURE__ */ (0, $.jsx)(fe, {
				label: X("manage:sourceSettings.connectionMode"),
				children: /* @__PURE__ */ (0, $.jsx)(ce, {
					"aria-label": X("manage:sourceSettings.connectionMode"),
					className: "w-44 min-w-0",
					selectedKey: l,
					onSelectionChange: (e) => {
						e !== null && u(String(e));
					},
					children: Be(l).map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(ue, {
						id: e,
						children: t
					}, e))
				})
			}) }),
			t.cooldown_until && t.cooldown_until > Date.now() / 1e3 ? /* @__PURE__ */ (0, $.jsx)(w, {
				tone: "warning",
				children: /* @__PURE__ */ (0, $.jsxs)("span", {
					className: "inline-flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, $.jsx)(M, {
						tone: "warning",
						children: X("manage:sourceSettings.coolingDown")
					}), /* @__PURE__ */ (0, $.jsx)("span", { children: X("manage:sourceSettings.retryAfter", { time: (/* @__PURE__ */ new Date(t.cooldown_until * 1e3)).toLocaleString(be) }) })]
				})
			}) : null,
			Ce ? /* @__PURE__ */ (0, $.jsxs)(j, {
				divided: !0,
				children: [
					l === "peach" ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: "self-start",
						children: /* @__PURE__ */ (0, $.jsx)(C, {
							href: "/settings/network#peachProxy",
							size: "small",
							trailingIcon: ye,
							children: X("manage:sourceSettings.setUpProxy")
						})
					}) : null,
					t.browser ? /* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-2-regular text-text-secondary",
						children: X("manage:sourceSettings.browserVerification")
					}) : null,
					t.accepts_api_key ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						/* @__PURE__ */ (0, $.jsx)("span", {
							className: "self-start",
							children: /* @__PURE__ */ (0, $.jsx)(M, {
								tone: t.api_key_saved ? "success" : "neutral",
								children: X(t.api_key_saved ? "manage:sourceSettings.apiKeySaved" : "manage:sourceSettings.apiKeyNotSet")
							})
						}),
						/* @__PURE__ */ (0, $.jsx)("p", {
							className: "text-body-2-regular text-text-secondary",
							"data-copy-key": `source-settings.${t.source}.hint`,
							children: X(t.source === "theporndb" ? "manage:sourceSettings.thePornDbHint" : "manage:sourceSettings.stashDbHint")
						}),
						/* @__PURE__ */ (0, $.jsx)(x, {
							type: "password",
							label: X("manage:sourceSettings.apiKey"),
							autoComplete: "off",
							value: g,
							onChange: _
						})
					] }) : null,
					t.accepts_cookie && !t.browser ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex flex-col gap-2",
						children: [
							/* @__PURE__ */ (0, $.jsx)("span", {
								className: "self-start",
								children: /* @__PURE__ */ (0, $.jsx)(M, {
									tone: t.cookie_saved ? "success" : "neutral",
									children: t.cookie_saved ? X("manage:sourceSettings.cookieSaved") : X("manage:sourceSettings.cookieNotSet")
								})
							}),
							/* @__PURE__ */ (0, $.jsx)("p", {
								className: "text-body-2-regular text-text-secondary",
								children: X(s && U.data?.available ? "manage:sourceSettings.javdbSessionHint" : t.cookie_saved ? "manage:sourceSettings.signInUnverified" : "manage:sourceSettings.provideCookieHint")
							}),
							c || s ? /* @__PURE__ */ (0, $.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, $.jsx)(Me, {
									login: U,
									disabled: W,
									onStart: H.reset
								}), s ? /* @__PURE__ */ (0, $.jsx)(o, {
									variant: "secondary",
									...L(W),
									onClick: () => {
										W || (z.reset(), H.mutate());
									},
									children: X("manage:sourceSettings.testJavdbSession")
								}) : null]
							}) : null,
							/* @__PURE__ */ (0, $.jsx)(Ne, {
								login: U,
								saved: t.cookie_saved
							}),
							J ? /* @__PURE__ */ (0, $.jsx)(w, {
								tone: J.ok ? "success" : J.kind === "unchecked" ? "neutral" : "warning",
								children: he(J, Y)
							}) : null
						]
					}), /* @__PURE__ */ (0, $.jsxs)(je, {
						available: c && U.data?.available,
						children: [/* @__PURE__ */ (0, $.jsx)(se, {
							"aria-label": X("manage:sourceSettings.cookieMethod"),
							value: S,
							onChange: (e) => {
								T(e), ge();
							},
							className: ae,
							children: He.map(([t, n]) => /* @__PURE__ */ (0, $.jsx)(e, {
								value: t,
								className: ie,
								children: n
							}, t))
						}), S === "paste" ? /* @__PURE__ */ (0, $.jsx)(x, {
							type: "password",
							label: "Cookie",
							autoComplete: "off",
							value: d,
							onChange: f
						}) : /* @__PURE__ */ (0, $.jsx)(ee, {
							label: X("manage:sourceSettings.cookieFileLabel"),
							choose: X("manage:sourceSettings.chooseFile"),
							accept: ".txt",
							name: E,
							hint: X("shell:fileTransfer.dropText"),
							disabled: W,
							uploading: !!E && z.isPending && !z.variables,
							reading: A,
							onFile: xe
						})]
					})] }) : null,
					K ? /* @__PURE__ */ (0, $.jsx)(m, { children: K }) : null,
					Se.map((e) => {
						let n = e.kind === "unchecked" ? "neutral" : e.ok ? "success" : "error", r = e.target === "lookup" ? X(e.ok ? "manage:sourceSettings.sampleMatched" : "manage:sourceSettings.sampleFailed") : e.kind === "unchecked" ? X("manage:sourceSettings.unchecked") : e.ok ? X("manage:sourceSettings.reachable") : X("manage:sourceSettings.connectionFailed");
						return /* @__PURE__ */ (0, $.jsx)(w, {
							tone: n,
							children: /* @__PURE__ */ (0, $.jsxs)("span", {
								className: "flex flex-col items-start gap-1",
								children: [/* @__PURE__ */ (0, $.jsx)(De, {
									tone: n,
									children: r
								}), /* @__PURE__ */ (0, $.jsx)("span", { children: he(e, R(t, "label")) })]
							})
						}, e.label);
					})
				]
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)(y, { children: [
				t.api_key_saved ? /* @__PURE__ */ (0, $.jsx)(o, {
					variant: "secondary",
					onClick: ve,
					...L(W),
					children: X("manage:sourceSettings.removeApiKey")
				}) : null,
				t.accepts_cookie && t.cookie_saved ? /* @__PURE__ */ (0, $.jsx)(o, {
					variant: "secondary",
					onClick: ve,
					...L(W),
					children: X("manage:sourceSettings.revokeCookie")
				}) : null,
				/* @__PURE__ */ (0, $.jsx)(o, {
					variant: "secondary",
					onClick: G,
					...L(W),
					children: X("manage:sourceSettings.testConnection")
				}),
				/* @__PURE__ */ (0, $.jsx)(o, {
					type: "submit",
					...L(W),
					children: X("manage:shared.save")
				})
			] })
		]
	});
	return /* @__PURE__ */ (0, $.jsx)("div", {
		id: `source-${t.source}`,
		className: "[&_summary]:pr-3",
		children: /* @__PURE__ */ (0, $.jsx)(de, { children: /* @__PURE__ */ (0, $.jsx)(p, {
			isOpen: i,
			onOpenChange: a,
			trailing: !0,
			contentClassName: "pt-0",
			summary: /* @__PURE__ */ (0, $.jsxs)("span", {
				className: "flex min-w-0 items-center gap-2 py-3 pr-2 text-body-medium text-text-primary",
				children: [/* @__PURE__ */ (0, $.jsx)(pe, { source: t.source }), /* @__PURE__ */ (0, $.jsx)("span", { children: Y })]
			}),
			children: we
		}) })
	});
}
var Ke = {
	ok: "success",
	auth: "warning",
	http: "error",
	cooldown: "warning",
	network: "error",
	skipped: "neutral"
}, qe = [
	"ok",
	"auth",
	"cooldown",
	"http",
	"network",
	"skipped"
];
function Je(e, t) {
	let n = R(e, "label");
	return t.target === "cdn" ? X("manage:connectionCheck.hdImages", { source: n }) : n;
}
function Ye({ toast: e }) {
	let { job: t, running: n, start: r, query: i } = Ee({
		queryKey: s,
		queryFn: ({ signal: e }) => U(e),
		start: (e) => I(E, { retry_failed: e }),
		onFinish: (t) => {
			q.invalidateQueries({
				queryKey: k,
				exact: !0
			}), t.status === "complete" && e(t.failed ? X("manage:connectionCheck.doneWithFailures", { count: t.failed }) : X("manage:connectionCheck.doneAllReachable"));
		}
	}), a = (e) => {
		e.preventDefault(), !i.data || n || r.isPending || r.mutate(!1);
	}, c = (t?.results ?? []).flatMap((e) => e.results.map((t) => ({
		source: e.source,
		name: Je(e, t),
		check: t
	}))), l = (e, t) => /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "inline-flex min-w-0 items-center gap-1.5",
		children: [/* @__PURE__ */ (0, $.jsx)(pe, { source: e }), t]
	}), u = c.filter(({ check: e }) => e.outcome === "ok"), d = c.some(({ check: e }) => e.outcome === "network" || e.outcome === "http" && e.reason !== "rate_limited"), f = c.filter(({ check: e }) => e.outcome !== "ok").sort((e, t) => qe.indexOf(e.check.outcome) - qe.indexOf(t.check.outcome)), m = r.error ? B(r.error) : i.error ? B(i.error) : t?.status === "failed" ? G(t, "error") || X("manage:connectionCheck.notFinished") : "", h = t?.status === "complete" && t.completed_at ? [K((/* @__PURE__ */ new Date(t.completed_at * 1e3)).toISOString()), t.elapsed_s === void 0 ? "" : X("manage:connectionCheck.elapsed", { seconds: t.elapsed_s.toFixed(1) })].filter(Boolean).join(" · ") : "";
	return /* @__PURE__ */ (0, $.jsxs)(A, {
		id: "check-all",
		title: X("manage:connectionCheck.title"),
		onSubmit: a,
		children: [/* @__PURE__ */ (0, $.jsxs)(j, { children: [
			i.isPending ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("manage:connectionCheck.loadingStatus"),
				"data-skeleton": "",
				className: "skeleton-sheen h-6 rounded-md"
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(b, { children: X("manage:connectionCheck.help") }),
			n ? /* @__PURE__ */ (0, $.jsx)(N, {
				embedded: !0,
				kind: "radar",
				value: t?.checked ?? 0,
				total: t?.total ?? 0,
				label: X("manage:connectionCheck.checkedCount", {
					checked: t?.checked ?? 0,
					count: t?.total ?? 0
				})
			}) : null,
			m ? /* @__PURE__ */ (0, $.jsx)(w, {
				tone: "error",
				children: m
			}) : null,
			c.length ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: qe.map((e) => {
					let t = c.filter(({ check: t }) => t.outcome === e).length;
					return t ? /* @__PURE__ */ (0, $.jsxs)(M, {
						tone: Ke[e],
						children: [
							R(c.find(({ check: t }) => t.outcome === e)?.check, "outcome_label"),
							" ",
							t
						]
					}, e) : null;
				})
			}) : null,
			f.length ? /* @__PURE__ */ (0, $.jsx)("ul", {
				className: "flex min-w-0 flex-col",
				children: f.map(({ source: e, name: t, check: n }) => /* @__PURE__ */ (0, $.jsx)(S, {
					title: l(e, t),
					children: /* @__PURE__ */ (0, $.jsxs)("span", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, $.jsx)(M, {
								tone: Ke[n.outcome],
								children: R(n, "outcome_label")
							}),
							n.outcome === "auth" ? /* @__PURE__ */ (0, $.jsx)("a", {
								href: `#source-${e}`,
								className: "underline",
								children: X("manage:connectionCheck.openSource")
							}) : null,
							n.message ? /* @__PURE__ */ (0, $.jsx)("span", {
								className: "text-body-2-regular text-text-secondary",
								children: R(n, "message")
							}) : null
						]
					})
				}, t))
			}) : null,
			u.length ? /* @__PURE__ */ (0, $.jsx)(p, {
				summary: X("manage:connectionCheck.reachableCount", { count: u.length }),
				children: /* @__PURE__ */ (0, $.jsx)(_, { children: u.map(({ source: e, name: t, check: n }) => /* @__PURE__ */ (0, $.jsx)(g, {
					term: l(e, t),
					children: [n.width ? `${n.width} × ${n.height}` : "", n.elapsed_s === void 0 ? "" : X("manage:connectionCheck.seconds", { seconds: n.elapsed_s.toFixed(2) })].filter(Boolean).join(" · ")
				}, t)) })
			}) : null
		] }), /* @__PURE__ */ (0, $.jsxs)(y, {
			status: h ? X("manage:connectionCheck.lastChecked", { time: h }) : void 0,
			children: [d ? /* @__PURE__ */ (0, $.jsx)(o, {
				variant: "secondary",
				disabled: n || r.isPending,
				onClick: () => r.mutate(!0),
				children: X("manage:connectionCheck.retryFailed")
			}) : null, /* @__PURE__ */ (0, $.jsx)(o, {
				type: "submit",
				disabled: !i.data,
				...L(n || r.isPending),
				children: X("manage:connectionCheck.checkAll")
			})]
		})]
	});
}
var Xe = (e) => Y(e.result_code ?? "", e.result ?? "", e.result_params), Ze = (e) => Se(e.error_parts, G(e, "error"));
function Qe({ toast: e }) {
	let [t, n] = (0, Q.useState)(""), { running: r, outcome: a, start: s, query: l } = Ee({
		queryKey: c,
		queryFn: ({ signal: e }) => W(e),
		start: () => I(O, { code: t }),
		onFinish: (t) => {
			t.status === "complete" && e(Xe(t) || X("manage:hdCover.fetched"));
		}
	}), u = (e) => {
		e.preventDefault(), l.data && !r && !s.isPending && t.trim() && s.mutate();
	}, d = s.isPending || s.isError ? null : a, f = s.error ? B(s.error) : l.error ? B(l.error) : d?.status === "failed" ? Ze(d) || X("manage:hdCover.notFound") : "";
	return /* @__PURE__ */ (0, $.jsx)(A, {
		id: "hd-cover",
		title: X("manage:hdCover.title"),
		onSubmit: u,
		children: /* @__PURE__ */ (0, $.jsxs)(j, { children: [
			l.isPending ? /* @__PURE__ */ (0, $.jsx)("div", {
				role: "status",
				"aria-label": X("manage:hdCover.loadingStatus"),
				"data-skeleton": "",
				className: "skeleton-sheen h-6 rounded-md"
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)("div", {
					className: "min-w-0 flex-1",
					children: /* @__PURE__ */ (0, $.jsx)(x, {
						"aria-label": X("manage:hdCover.codeLabel"),
						isRequired: !0,
						isDisabled: r,
						value: t,
						onChange: n,
						placeholder: X("manage:hdCover.codePlaceholder")
					})
				}), /* @__PURE__ */ (0, $.jsx)(o, {
					type: "submit",
					disabled: !l.data || !t.trim(),
					leadingIcon: s.isPending ? i : void 0,
					...L(r || s.isPending),
					children: X("manage:hdCover.fetchCover")
				})]
			}),
			r ? /* @__PURE__ */ (0, $.jsx)(N, {
				embedded: !0,
				kind: me("scraping-cover"),
				label: X("manage:hdCover.fetching")
			}) : null,
			f ? /* @__PURE__ */ (0, $.jsx)(w, {
				tone: "error",
				children: f
			}) : null,
			d?.status === "complete" ? /* @__PURE__ */ (0, $.jsx)(w, {
				tone: "success",
				children: Xe(d) || X("manage:hdCover.fetched")
			}) : null
		] })
	});
}
function $e({ toast: e }) {
	let { query: a, running: s, outcome: c, start: l } = Ee({
		queryKey: n,
		queryFn: ({ signal: e }) => H(e),
		start: () => I(r, {}),
		jobOf: (e) => e.job,
		withJob: (e, t) => e && {
			...e,
			job: t
		},
		onFinish: (t) => {
			t.status === "complete" && e(R(t, "result") || X("manage:amaneRuntime.rebuilt"));
		}
	}), u = Z({ mutationFn: () => I(t, {}) }), d = a.data;
	if (!d) return a.error ? /* @__PURE__ */ (0, $.jsx)(A, {
		id: "amane",
		title: "amane",
		children: /* @__PURE__ */ (0, $.jsx)(j, { children: /* @__PURE__ */ (0, $.jsx)(w, {
			tone: "error",
			children: B(a.error)
		}) })
	}) : null;
	let f = s || l.isPending || u.isPending, m = l.isPending || l.isError ? null : c, v = l.error ? B(l.error) : u.error ? B(u.error) : m?.status === "failed" ? G(m, "error") || X("manage:amaneRuntime.rebuildNotFinished") : "";
	return /* @__PURE__ */ (0, $.jsxs)(A, {
		id: "amane",
		title: "amane",
		aside: /* @__PURE__ */ (0, $.jsx)(h, {
			href: d.repository,
			leadingIcon: We,
			children: d.repository
		}),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(_, { children: [
				/* @__PURE__ */ (0, $.jsx)(g, {
					term: X("manage:amaneRuntime.installedVersion"),
					children: d.installed_version || X("manage:amaneRuntime.notInstalled")
				}),
				/* @__PURE__ */ (0, $.jsx)(g, {
					term: X("manage:amaneRuntime.latestVersion"),
					children: u.data ? R(u.data, "latest") : X("manage:amaneRuntime.notChecked")
				}),
				/* @__PURE__ */ (0, $.jsx)(g, {
					term: X("manage:amaneRuntime.runtime"),
					children: d.installed ? X("manage:amaneRuntime.installed") : X("manage:amaneRuntime.notInstalled")
				}),
				/* @__PURE__ */ (0, $.jsx)(g, {
					term: X("manage:amaneRuntime.builtInSites"),
					children: X("manage:amaneRuntime.siteCount", { count: d.sites.length })
				})
			] }),
			/* @__PURE__ */ (0, $.jsxs)(j, {
				divided: !0,
				children: [
					d.sites.length ? /* @__PURE__ */ (0, $.jsx)(p, {
						summary: X("manage:amaneRuntime.showSites"),
						children: /* @__PURE__ */ (0, $.jsx)("p", {
							className: "text-body-2-regular text-text-secondary",
							children: xe(d.sites.map((e) => R(e, "label")))
						})
					}) : null,
					d.problem ? /* @__PURE__ */ (0, $.jsx)(w, {
						tone: "error",
						children: d.problem
					}) : /* @__PURE__ */ (0, $.jsx)(b, { children: X("manage:amaneRuntime.help", {
						license: d.license,
						version: d.version
					}) }),
					s ? /* @__PURE__ */ (0, $.jsx)(N, {
						embedded: !0,
						kind: me("amane-bridge"),
						label: X("manage:amaneRuntime.rebuilding")
					}) : null,
					v ? /* @__PURE__ */ (0, $.jsx)(w, {
						tone: "error",
						children: v
					}) : null,
					m?.status === "complete" ? /* @__PURE__ */ (0, $.jsx)(w, {
						tone: "success",
						children: R(m, "result") || X("manage:amaneRuntime.rebuilt")
					}) : null
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)(y, { children: [/* @__PURE__ */ (0, $.jsx)(o, {
				variant: "secondary",
				onClick: () => {
					f || u.mutate();
				},
				...L(u.isPending),
				children: X("manage:amaneRuntime.checkUpstream")
			}), /* @__PURE__ */ (0, $.jsx)(o, {
				disabled: !!d.problem,
				onClick: () => {
					f || l.mutate();
				},
				leadingIcon: l.isPending ? i : void 0,
				...L(s || l.isPending),
				children: d.installed ? X("manage:amaneRuntime.reinstall") : X("manage:amaneRuntime.install")
			})] })
		]
	});
}
var et = [
	{
		id: "western",
		sources: [
			"stashdb",
			"theporndb",
			"vixen-network"
		]
	},
	{
		id: "japanese",
		sources: [
			"r18dev",
			"dmm",
			"prestige",
			"mgstage",
			"faleno",
			"dahlia",
			"makers",
			"1pondo",
			"javdb",
			"javbus",
			"airav",
			"avsox",
			"avbase",
			"freejavbt"
		]
	},
	{
		id: "fc2",
		sources: [
			"fc2",
			"fc2cmadb",
			"fc2ppvdb",
			"fc2club",
			"javten",
			"javarchive"
		]
	},
	{
		id: "people",
		sources: [
			"avwikidb",
			"minnano-av",
			"instagram"
		]
	},
	{
		id: "resources",
		sources: ["manko", "sukebei"]
	}
];
function tt({ id: e, title: t, children: n }) {
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		id: e,
		"aria-label": t,
		className: "flex min-w-0 flex-col gap-3",
		children: [/* @__PURE__ */ (0, $.jsx)("h3", {
			className: "px-3 text-title-3-medium text-text-primary",
			children: /* @__PURE__ */ (0, $.jsx)("span", { children: t })
		}), n]
	});
}
function nt({ toast: e }) {
	let t = Te({
		queryKey: k,
		queryFn: ({ signal: e }) => ve(e)
	}), [n, r] = (0, Q.useState)(() => /* @__PURE__ */ new Set([location.hash.slice(1)])), i = (0, Q.useCallback)((e, t) => {
		e.startsWith("source-") && !e.startsWith("source-group-") && r((n) => {
			if (n.has(e) === t) return n;
			let r = new Set(n);
			return t ? r.add(e) : r.delete(e), r;
		});
	}, []);
	(0, Q.useEffect)(() => {
		let e = () => i(location.hash.slice(1), !0);
		return window.addEventListener("hashchange", e), () => window.removeEventListener("hashchange", e);
	}, [i]);
	let a = t.data;
	if (!a) return /* @__PURE__ */ (0, $.jsx)(Oe, { children: /* @__PURE__ */ (0, $.jsx)(w, {
		tone: "error",
		title: X("manage:scrapingSources.loadFailedTitle"),
		children: t.error ? B(t.error) : X("manage:scrapingSources.loadFailed")
	}) });
	let o = et.map(({ id: e, sources: t }) => ({
		id: `source-group-${e}`,
		title: X(`manage:scrapingSources.groups.${e}`),
		sources: t.flatMap((e) => {
			let t = a.sources.find((t) => t.source === e);
			return t ? [t] : [];
		})
	})), s = new Set(o.flatMap((e) => e.sources.map((e) => e.source))), c = a.sources.filter((e) => !s.has(e.source));
	c.length && o.push({
		id: "source-group-other",
		title: X("manage:scrapingSources.groups.other"),
		sources: c
	});
	let l = o.filter((e) => e.sources.length), u = X("manage:scrapingSources.groups.tools");
	return /* @__PURE__ */ (0, $.jsxs)(Oe, { children: [/* @__PURE__ */ (0, $.jsx)("p", {
		className: "text-body-2-regular text-text-secondary",
		children: X("manage:scrapingSources.proxyHint")
	}), /* @__PURE__ */ (0, $.jsxs)(oe, {
		label: X("manage:scrapingSources.contents"),
		entries: [...l.map((e) => ({
			id: e.id,
			label: e.title
		})), {
			id: "source-tools",
			label: u
		}],
		children: [l.map((r) => /* @__PURE__ */ (0, $.jsx)(tt, {
			id: r.id,
			title: r.title,
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				className: "flex flex-col gap-2",
				children: r.sources.map((r) => /* @__PURE__ */ (0, $.jsx)(Ge, {
					source: r,
					toast: e,
					browserAvailable: !!t.data?.browser_available,
					open: n.has(`source-${r.source}`),
					onOpenChange: (e) => i(`source-${r.source}`, e)
				}, r.source))
			})
		}, r.id)), /* @__PURE__ */ (0, $.jsx)(tt, {
			id: "source-tools",
			title: u,
			children: /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-6",
				children: [
					/* @__PURE__ */ (0, $.jsx)(Ye, { toast: e }),
					/* @__PURE__ */ (0, $.jsx)(Qe, { toast: e }),
					/* @__PURE__ */ (0, $.jsx)(Le, { receipt: e }),
					/* @__PURE__ */ (0, $.jsx)("div", {
						id: "source-amane",
						children: /* @__PURE__ */ (0, $.jsx)($e, { toast: e })
					})
				]
			})
		})]
	})] });
}
export { nt as ScrapingPage, Ve as linkHost, Be as networkOptions };

//# debugId=28a42ce0-59c8-434c-8dd1-26bad771ad25