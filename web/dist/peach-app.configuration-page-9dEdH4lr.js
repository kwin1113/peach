(function() {
	try {
		var e = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : typeof global < "u" ? global : typeof self < "u" ? self : {}, t = new e.Error().stack;
		t && (e._sentryDebugIds = e._sentryDebugIds || {}, e._sentryDebugIds[t] = "f00fe081-42b1-4afb-a47b-d1510a124213", e._sentryDebugIdIdentifier = "sentry-dbid-f00fe081-42b1-4afb-a47b-d1510a124213");
	} catch {}
})();
import { $03e8ab2d84d7657a$export$4338b53315abf666 as e, $0c4a58759813079a$export$4e328f61c538687f as t, $121970af65029459$export$f8aeda7b10753fa1 as n, $12a3c853105e5a70$export$ad991b66133851cf as r, $191c9b6d48a0a4e2$export$294aa081a6c6f55d as i, $1dfb119a85e764e5$export$cc77c4ff7e8673c5 as a, $1f3c3b1a70cec653$export$ff05c3ac10437e03 as o, $23f2114a1b82827e$export$4282f70798064fe0 as s, $23f2114a1b82827e$export$cd4e5573fbe2b576 as c, $23f2114a1b82827e$export$e58f029f0fbfdb29 as l, $2aaf608024c21ca1$export$680ea196effce5f as u, $2aaf608024c21ca1$export$99faa760c7908e4f as d, $2add3ce32c6007eb$export$fedb369cb70207f1 as f, $2c9edc598a03d523$export$420e68273165f4ec as p, $2eb8e6d23f3d0cb0$export$43bb16f9c6d9e3f7 as m, $2ec61d1d4f780267$export$a8a3e93435678ff9 as h, $3274bf1495747a7b$export$5add1d006293d136 as g, $3578607fe3d4b096$export$cfa2225e87938781 as _, $390e54f620492c70$export$f680877a34711e37 as v, $3a442827418ebe87$export$eb2fcfdbd7ba97d4 as y, $3a442827418ebe87$export$f9c6924e160136d1 as b, $3e6197669829fe11$export$40bfa8c7b0832715 as x, $41fb335299a4a39e$export$37fb8590cf2c088c as S, $41fb335299a4a39e$export$f5b8910cec6cf069 as C, $43a3b93638fe5db9$export$75b6ee27786ba447 as w, $51a3e22a5186a962$export$c826860796309d1b as T, $535772f9d2c1f38d$export$2d6ec8fc375ceafa as E, $535772f9d2c1f38d$export$c5251b9e124bf29 as D, $542a13ca2fa5b484$export$5b6b19405a83ff9d as O, $58246871e4652552$export$c9698ec7f05a07e1 as k, $600b3cf69ae46262$export$90fc3a17d93f704c as A, $60f33508b4cd9d3b$export$85fd5fdf27bacc79 as ee, $7230ffa83bc0c2cf$export$2881499e37b75b9a as te, $7230ffa83bc0c2cf$export$29f1550f4b0d4415 as ne, $7230ffa83bc0c2cf$export$4d86445c2cf5e3 as re, $7230ffa83bc0c2cf$export$9d4c57ee4c6ffdd8 as ie, $7230ffa83bc0c2cf$export$df3a06d6289f983e as ae, $7230ffa83bc0c2cf$export$ef03459518577ad4 as oe, $7230ffa83bc0c2cf$export$fabf2dc03a41866e as se, $72abaeab4d80592f$export$78efe591171d7d45 as ce, $757ec6630f26125c$export$e908e06f4b8e3402 as le, $8296dad1a4c5e0dc$export$8f71654801c2f7cd as ue, $84102b64e5ca022f$export$dd0bbc9b26defe37 as de, $860f7da480e22816$export$b8473d3665f3a75a as fe, $8e9d2fae0ecb9001$export$457c3d6518dd4c6f as pe, $93635573935797de$export$80ee6245ec4f29ec as me, $a747a10fe70a57da$export$c17fa47878dc55b6 as he, $ad063034c8620db8$export$461939dd4422153 as ge, $ad063034c8620db8$export$aa8b41735afcabd2 as _e, $ad063034c8620db8$export$d0bdf45af03a6ea3 as ve, $ad063034c8620db8$export$dbc69fd56b53d5e as ye, $b27c684a33948c64$export$2f817fcdc4b89ae0 as be, $bbaa08b3cd72f041$export$9d1611c77c2fe928 as xe, $c4867b2f328c2698$export$e5c5a5f917a5871c as Se, $cdaed739b1139372$export$c24727297075ec6a as Ce, $cf2482eff2eeeec2$export$87b761675e8eaa10 as we, $cf2482eff2eeeec2$export$f12b703ca79dfbb1 as Te, $d07e34cce18680fd$export$84c95a83c799e074 as Ee, $d07e34cce18680fd$export$93522d1a439f3617 as De, $d07e34cce18680fd$export$b21e0b124e224484 as Oe, $d07e34cce18680fd$export$b4a036af3fc0b032 as ke, $d07e34cce18680fd$export$d33f79e3ffc3dc83 as Ae, $d27d541f9569d26d$export$45712eceda6fad21 as je, $e8ac3c3f5d4bae7f$export$d6875122194c7b44 as Me, $e969f22b6713ca4a$export$ae780daf29e6d456 as Ne, $ea3928288112382f$export$439d29a4e110a164 as Pe, $eb76cf4feb040f77$export$cd11ab140839f11d as Fe, $ef182bb9912241d8$export$3274cf84b703fff as Ie, $efe09c6d1c304b50$export$9afb8bc826b033ea as Le, $f2ff30fde7b014be$export$3ddf2d174ce01153 as Re, $fd2148440a13ec26$export$fc1a364ae1f3ff10 as ze, $fe21c36db05242bb$export$a98f0dcb43a68a25 as Be, $fe21c36db05242bb$export$d7b12c4107be0d61 as Ve, ACCENTS as He, AILibrarySettings as Ue, API as We, ActionSpinner as Ge, ActivityStatus as Ke, AnimatedItems as qe, AnimatedNumber as Je, ApiError as Ye, Button as j, ButtonLink as Xe, CONFIGURATION_KEY as Ze, CONFIGURATION_SECTIONS as Qe, CONFIGURATION_URL as $e, CREDENTIAL_STATE as et, Cell as tt, ChartBackground as nt, ChartContainer as rt, ChartLegend as it, ChartLegendContent as at, ChartTip as ot, ChartTooltip as st, ChartTooltipContent as ct, Checkbox as lt, Chip as ut, Choice as dt, CodeBlock as ft, CommandBlock as pt, CommandSteps as mt, ConfigurationChoice as ht, ConfigurationInput as gt, ConfigurationNumber as _t, Curve as vt, DATA_ITEM_GRAPHICAL_ITEM_ID_ATTRIBUTE_NAME as yt, DATA_ITEM_INDEX_ATTRIBUTE_NAME as bt, DataLabelColorsContextProvider as xt, DataLabelThemeContextProvider as St, DefaultZIndexes as Ct, DeleteIcon as wt, Disclosure as Tt, EDITION_TONE as Et, ENTRY_LINKS_HELP as Dt, ENTRY_LINKS_HINT as Ot, EmptyState as kt, ErrorText as M, Eu as At, EvilBarChart as jt, ExternalLink as Mt, FOLLOW_CREDENTIALS_KEY as Nt, FOLLOW_CREDENTIALS_KEY$1 as Pt, FOLLOW_INITIAL_RANGE_OPTIONS as Ft, Fact as N, FactList as It, FieldErrorText as Lt, FieldLabel as Rt, FillObjectDefinition as zt, Footer as P, Help as F, HintText as Bt, Input as I, L1 as Vt, LIBRARY_FOLDER_HELP as Ht, LIBRARY_PROCESSING_KEY as Ut, LOCAL_CLIENTS as Wt, Label as Gt, LabelList as Kt, LabelListFromLabelProp as qt, Layer as Jt, LinkButton as Yt, LoadingIndicator as Xt, MEDIA_PROCESSING_KEY as Zt, MEDIA_PROCESSING_URL as Qt, MEDIA_SOURCE_ICONS as $t, MENU_POPOVER_SURFACE as en, NavigationOrderRows as tn, Note as L, NumberSetting as nn, PICK_FOLDER_URL as rn, POLICY_COLUMNS as an, POLICY_COVER_NOTE as on, POLICY_MATRIX as sn, POLICY_SUMMARY as cn, PathLine as ln, PolarLabelContextProvider as un, PolarLabelListContextProvider as dn, Problem as fn, ProcessingMode as pn, Progress as mn, PtSubscriptions as hn, QueryErrorNote as gn, RELEASE_NOTICE_EVENT as _n, REPAIR_CENTER_PATH as vn, RegisterGraphicalItemId as yn, Rows as R, SCHEDULES as bn, SCRAPING_KEY as xn, SCRAPING_SETTINGS_URL as Sn, SEGMENT as Cn, SEGMENTED_TRACK as wn, SETTINGS_KEY as Tn, SETTINGS_URL as En, Section as z, SectionSkeleton as Dn, SectionToc as On, Sector as kn, SegmentedControl as An, SegmentedControlItem as jn, SegmentedRadioGroup as Mn, Select as Nn, Select$1 as Pn, SelectItem as Fn, SelectItem$1 as In, SetPolarGraphicalItem as Ln, SetPolarLegendPayload as Rn, SetTooltipEntrySettings as zn, SettingsCard as Bn, SettingsRow as B, Shape as Vn, SiteLabel as Hn, SortableBoardTabs as Un, SourceLabel as Wn, SourceMark as Gn, Stack as V, StatusLabel as Kn, Switch as qn, THUMBNAIL_JOBS_KEY as Jn, TIP_SWATCH as Yn, TaskCenterLink as Xn, TaskProgress as Zn, Text as Qn, Textarea as $n, Uz as er, ZIndexLayer as tr, __toESM as nr, _p as rr, activeCredentialRows as ir, activityKind as ar, adaptEventsOfChild as or, apiGet as sr, apiSend as H, appSettingsStore as cr, applyLabelTheme as lr, arrayTooltipSearcher as ur, block as dr, bodyFieldErrors as fr, busyProps as U, card as pr, cardClass as mr, checkClientUpdates as hr, choices as gr, clsx as _r, cn$1 as vr, codedText as W, configurationDescriptionKey as yr, confirmModal as br, createSelector as xr, credentialDone as Sr, credentialsSkeleton as Cr, cx as wr, d6 as Tr, date as Er, devicesSkeleton as Dr, editionName as Or, enc as kr, errorMessage as G, fetchConfiguration as Ar, fetchCredentials as jr, fetchLibraryProcessing as Mr, fetchMediaProcessing as Nr, fetchSettings as Pr, fetchSources as Fr, fetchThumbnailJobs as Ir, fields as Lr, filledShapeLabelColors as Rr, findAllByType as zr, fmtSize as Br, gB as Vr, get as Hr, getActiveStyleOverrides as Ur, getClassNameFromUnknown as Wr, getColorGraphicalItems as Gr, getColorsCount as Kr, getEntryFillId as qr, getFillUrl as Jr, getIndexedEntryFillObject as Yr, getMaxRadius as Xr, getOwnStyles as Zr, getPercentValue as Qr, getTooltipNameProp as $r, getValueByDataKey as ei, h8 as ti, hasOwnColors as ni, i2 as ri, indexersSkeleton as ii, inputFieldClassName as ai, interfaceLanguage as oi, interpolate as si, isDataAttribute as ci, isLocalClient as li, isNumber as ui, isSvgElementPropKey as di, javBrowserSkeleton as fi, jobText as pi, joinList as mi, l1 as hi, label as gi, ledgerBackupsSkeleton as _i, localizedFact as vi, matchAppend as yi, mathSign as bi, momentText as xi, motion as Si, note as Ci, overlayHost as wi, peachHistory$1 as Ti, pickServerFolder as Ei, polarToCartesian as Di, pollUntil as Oi, previewLibraryColor as ki, processingActive as Ai, pt as K, queryClient as ji, randomId as Mi, readEntryFill as Ni, rememberShape as Pi, rememberedShape as Fi, repositoryDocument as Ii, requestKey as Li, require_jsx_runtime as Ri, require_react as zi, resolveDefaultProps as Bi, restartEffectText as Vi, row as Hi, saveCredential as Ui, schedulePollInterval as Wi, sectionTitle as Gi, selectActiveTooltipDataKey as Ki, selectActiveTooltipGraphicalItemId as qi, selectActiveTooltipIndex as Ji, selectChartDataAndAlwaysIgnoreIndexes as Yi, selectChartOffsetInternal as Xi, serverLabel as q, serverLabelList as Zi, serverText as Qi, settingsPath as $i, shellNavigate as ea, sourceDefaultCost as ta, splitFill as na, stageText as ra, svgPropertiesNoEvents as ia, svgPropertiesNoEventsFromUnknown as aa, t as J, t3 as oa, tone as sa, translateWithNodes as ca, useAction as la, useAction$1 as Y, useAnimationCallbacks as ua, useAppSelector as da, useBackwardsCompatibleTheme as fa, useClientUpdates as pa, useDataLabelThemeResolver as ma, useIndexedLabelThemeResolver as ha, useLibraryTints as ga, useMouseClickItemDispatch as _a, useMouseEnterItemDispatch as va, useMouseLeaveItemDispatch as ya, useMutation as ba, useOptions as xa, useOrderedLibraries as Sa, usePolarChartLayout as Ca, useQuery as X, useQueryClient as wa, useRead as Ta, useRunSchedule as Ea, useSaveSchedule as Da, useSaveSettings as Oa, useSaveThumbnailMode as ka, useThemeFillObjects as Aa, v1Send as ja, we as Ma, withoutColors as Na, write as Pa, writeClipboardText as Fa, z3 as Ia } from "./peach-app.js";
import { ConnectionStatus as La } from "./peach-app.connection-status-C8hVIgjG.js";
import { useCheckReceipt as Ra } from "./peach-app.use-check-receipt-CVw_ZYdx.js";
import { BrowserIcon as za, DirectoryInput as Ba, browserIconId as Va } from "./peach-app.browser-icon-CxdiMaxR.js";
import { PolarChart as Ha, defaultPolarChartProps as Ua, selectUnfilteredPolarItems as Wa } from "./peach-app.PolarChart-CeCYLBHr.js";
import { FolderField as Ga, FolderFieldLine as Ka, FolderRow as qa, MEDIA_SOURCES as Ja, MediaReadPolicy as Ya, SourceSelect as Xa, sourceMark as Za, useFolderRows as Qa } from "./peach-app.folder-rows-C4s5epgP.js";
import { StatusCount as $a } from "./peach-app.status-count-yvlPnLnE.js";
import { ManualSourceLogin as eo, SourceBrowserLoginButton as to, SourceBrowserLoginStatus as no, sourceBrowserLoginUrl as ro, useSourceBrowserLogin as io } from "./peach-app.source-browser-login-CwtkSKTI.js";
import { SourceIcon as ao } from "./peach-app.source-view-Cxwe9GbI.js";
// node_modules/react-aria/dist/private/intl/datepicker/ar-AE.mjs
var oo = {};
oo = {
	calendar: "التقويم",
	day: "يوم",
	dayPeriod: "ص/م",
	endDate: "تاريخ الانتهاء",
	era: "العصر",
	hour: "الساعات",
	minute: "الدقائق",
	month: "الشهر",
	second: "الثواني",
	selectedDateDescription: (e) => `\u{62A}\u{627}\u{631}\u{64A}\u{62E} \u{645}\u{62D}\u{62F}\u{62F}: ${e.date}`,
	selectedRangeDescription: (e) => `\u{627}\u{644}\u{645}\u{62F}\u{649} \u{627}\u{644}\u{632}\u{645}\u{646}\u{64A} \u{627}\u{644}\u{645}\u{62D}\u{62F}\u{62F}: ${e.startDate} \u{625}\u{644}\u{649} ${e.endDate}`,
	selectedTimeDescription: (e) => `\u{627}\u{644}\u{648}\u{642}\u{62A} \u{627}\u{644}\u{645}\u{62D}\u{62F}\u{62F}: ${e.time}`,
	startDate: "تاريخ البدء",
	timeZoneName: "التوقيت",
	weekday: "اليوم",
	year: "السنة"
};
// node_modules/react-aria/dist/private/intl/datepicker/bg-BG.mjs
var so = {};
so = {
	calendar: "Календар",
	day: "ден",
	dayPeriod: "пр.об./сл.об.",
	endDate: "Крайна дата",
	era: "ера",
	hour: "час",
	minute: "минута",
	month: "месец",
	second: "секунда",
	selectedDateDescription: (e) => `\u{418}\u{437}\u{431}\u{440}\u{430}\u{43D}\u{430} \u{434}\u{430}\u{442}\u{430}: ${e.date}`,
	selectedRangeDescription: (e) => `\u{418}\u{437}\u{431}\u{440}\u{430}\u{43D} \u{434}\u{438}\u{430}\u{43F}\u{430}\u{437}\u{43E}\u{43D}: ${e.startDate} \u{434}\u{43E} ${e.endDate}`,
	selectedTimeDescription: (e) => `\u{418}\u{437}\u{431}\u{440}\u{430}\u{43D}\u{43E} \u{432}\u{440}\u{435}\u{43C}\u{435}: ${e.time}`,
	startDate: "Начална дата",
	timeZoneName: "часова зона",
	weekday: "ден от седмицата",
	year: "година"
};
// node_modules/react-aria/dist/private/intl/datepicker/cs-CZ.mjs
var co = {};
co = {
	calendar: "Kalendář",
	day: "den",
	dayPeriod: "část dne",
	endDate: "Konečné datum",
	era: "letopočet",
	hour: "hodina",
	minute: "minuta",
	month: "měsíc",
	second: "sekunda",
	selectedDateDescription: (e) => `Vybran\xe9 datum: ${e.date}`,
	selectedRangeDescription: (e) => `Vybran\xe9 obdob\xed: ${e.startDate} a\u{17E} ${e.endDate}`,
	selectedTimeDescription: (e) => `Vybran\xfd \u{10D}as: ${e.time}`,
	startDate: "Počáteční datum",
	timeZoneName: "časové pásmo",
	weekday: "den v týdnu",
	year: "rok"
};
// node_modules/react-aria/dist/private/intl/datepicker/da-DK.mjs
var lo = {};
lo = {
	calendar: "Kalender",
	day: "dag",
	dayPeriod: "AM/PM",
	endDate: "Slutdato",
	era: "æra",
	hour: "time",
	minute: "minut",
	month: "måned",
	second: "sekund",
	selectedDateDescription: (e) => `Valgt dato: ${e.date}`,
	selectedRangeDescription: (e) => `Valgt interval: ${e.startDate} til ${e.endDate}`,
	selectedTimeDescription: (e) => `Valgt tidspunkt: ${e.time}`,
	startDate: "Startdato",
	timeZoneName: "tidszone",
	weekday: "ugedag",
	year: "år"
};
// node_modules/react-aria/dist/private/intl/datepicker/de-DE.mjs
var uo = {};
uo = {
	calendar: "Kalender",
	day: "Tag",
	dayPeriod: "Tageshälfte",
	endDate: "Enddatum",
	era: "Epoche",
	hour: "Stunde",
	minute: "Minute",
	month: "Monat",
	second: "Sekunde",
	selectedDateDescription: (e) => `Ausgew\xe4hltes Datum: ${e.date}`,
	selectedRangeDescription: (e) => `Ausgew\xe4hlter Bereich: ${e.startDate} bis ${e.endDate}`,
	selectedTimeDescription: (e) => `Ausgew\xe4hlte Zeit: ${e.time}`,
	startDate: "Startdatum",
	timeZoneName: "Zeitzone",
	weekday: "Wochentag",
	year: "Jahr"
};
// node_modules/react-aria/dist/private/intl/datepicker/el-GR.mjs
var fo = {};
fo = {
	calendar: "Ημερολόγιο",
	day: "ημέρα",
	dayPeriod: "π.μ./μ.μ.",
	endDate: "Ημερομηνία λήξης",
	era: "περίοδος",
	hour: "ώρα",
	minute: "λεπτό",
	month: "μήνας",
	second: "δευτερόλεπτο",
	selectedDateDescription: (e) => `\u{395}\u{3C0}\u{3B9}\u{3BB}\u{3B5}\u{3B3}\u{3BC}\u{3AD}\u{3BD}\u{3B7} \u{3B7}\u{3BC}\u{3B5}\u{3C1}\u{3BF}\u{3BC}\u{3B7}\u{3BD}\u{3AF}\u{3B1}: ${e.date}`,
	selectedRangeDescription: (e) => `\u{395}\u{3C0}\u{3B9}\u{3BB}\u{3B5}\u{3B3}\u{3BC}\u{3AD}\u{3BD}\u{3BF} \u{3B5}\u{3CD}\u{3C1}\u{3BF}\u{3C2}: ${e.startDate} \u{3AD}\u{3C9}\u{3C2} ${e.endDate}`,
	selectedTimeDescription: (e) => `\u{395}\u{3C0}\u{3B9}\u{3BB}\u{3B5}\u{3B3}\u{3BC}\u{3AD}\u{3BD}\u{3B7} \u{3CE}\u{3C1}\u{3B1}: ${e.time}`,
	startDate: "Ημερομηνία έναρξης",
	timeZoneName: "ζώνη ώρας",
	weekday: "καθημερινή",
	year: "έτος"
};
// node_modules/react-aria/dist/private/intl/datepicker/en-US.mjs
var po = {};
po = {
	era: "era",
	year: "year",
	month: "month",
	day: "day",
	hour: "hour",
	minute: "minute",
	second: "second",
	dayPeriod: "AM/PM",
	calendar: "Calendar",
	startDate: "Start Date",
	endDate: "End Date",
	weekday: "day of the week",
	timeZoneName: "time zone",
	selectedDateDescription: (e) => `Selected Date: ${e.date}`,
	selectedRangeDescription: (e) => `Selected Range: ${e.startDate} to ${e.endDate}`,
	selectedTimeDescription: (e) => `Selected Time: ${e.time}`
};
// node_modules/react-aria/dist/private/intl/datepicker/es-ES.mjs
var mo = {};
mo = {
	calendar: "Calendario",
	day: "día",
	dayPeriod: "a.\xA0m./p.\xA0m.",
	endDate: "Fecha final",
	era: "era",
	hour: "hora",
	minute: "minuto",
	month: "mes",
	second: "segundo",
	selectedDateDescription: (e) => `Fecha seleccionada: ${e.date}`,
	selectedRangeDescription: (e) => `Rango seleccionado: ${e.startDate} a ${e.endDate}`,
	selectedTimeDescription: (e) => `Hora seleccionada: ${e.time}`,
	startDate: "Fecha de inicio",
	timeZoneName: "zona horaria",
	weekday: "día de la semana",
	year: "año"
};
// node_modules/react-aria/dist/private/intl/datepicker/et-EE.mjs
var ho = {};
ho = {
	calendar: "Kalender",
	day: "päev",
	dayPeriod: "enne/pärast lõunat",
	endDate: "Lõppkuupäev",
	era: "ajastu",
	hour: "tund",
	minute: "minut",
	month: "kuu",
	second: "sekund",
	selectedDateDescription: (e) => `Valitud kuup\xe4ev: ${e.date}`,
	selectedRangeDescription: (e) => `Valitud vahemik: ${e.startDate} kuni ${e.endDate}`,
	selectedTimeDescription: (e) => `Valitud aeg: ${e.time}`,
	startDate: "Alguskuupäev",
	timeZoneName: "ajavöönd",
	weekday: "nädalapäev",
	year: "aasta"
};
// node_modules/react-aria/dist/private/intl/datepicker/fi-FI.mjs
var go = {};
go = {
	calendar: "Kalenteri",
	day: "päivä",
	dayPeriod: "vuorokaudenaika",
	endDate: "Päättymispäivä",
	era: "aikakausi",
	hour: "tunti",
	minute: "minuutti",
	month: "kuukausi",
	second: "sekunti",
	selectedDateDescription: (e) => `Valittu p\xe4iv\xe4m\xe4\xe4r\xe4: ${e.date}`,
	selectedRangeDescription: (e) => `Valittu aikav\xe4li: ${e.startDate} \u{2013} ${e.endDate}`,
	selectedTimeDescription: (e) => `Valittu aika: ${e.time}`,
	startDate: "Alkamispäivä",
	timeZoneName: "aikavyöhyke",
	weekday: "viikonpäivä",
	year: "vuosi"
};
// node_modules/react-aria/dist/private/intl/datepicker/fr-FR.mjs
var _o = {};
_o = {
	calendar: "Calendrier",
	day: "jour",
	dayPeriod: "cadran",
	endDate: "Date de fin",
	era: "ère",
	hour: "heure",
	minute: "minute",
	month: "mois",
	second: "seconde",
	selectedDateDescription: (e) => `Date s\xe9lectionn\xe9e\xa0: ${e.date}`,
	selectedRangeDescription: (e) => `Plage s\xe9lectionn\xe9e\xa0: ${e.startDate} au ${e.endDate}`,
	selectedTimeDescription: (e) => `Heure choisie\xa0: ${e.time}`,
	startDate: "Date de début",
	timeZoneName: "fuseau horaire",
	weekday: "jour de la semaine",
	year: "année"
};
// node_modules/react-aria/dist/private/intl/datepicker/he-IL.mjs
var vo = {};
vo = {
	calendar: "לוח שנה",
	day: "יום",
	dayPeriod: "לפנה״צ/אחה״צ",
	endDate: "תאריך סיום",
	era: "תקופה",
	hour: "שעה",
	minute: "דקה",
	month: "חודש",
	second: "שנייה",
	selectedDateDescription: (e) => `\u{5EA}\u{5D0}\u{5E8}\u{5D9}\u{5DA} \u{5E0}\u{5D1}\u{5D7}\u{5E8}: ${e.date}`,
	selectedRangeDescription: (e) => `\u{5D8}\u{5D5}\u{5D5}\u{5D7} \u{5E0}\u{5D1}\u{5D7}\u{5E8}: ${e.startDate} \u{5E2}\u{5D3} ${e.endDate}`,
	selectedTimeDescription: (e) => `\u{5D6}\u{5DE}\u{5DF} \u{5E0}\u{5D1}\u{5D7}\u{5E8}: ${e.time}`,
	startDate: "תאריך התחלה",
	timeZoneName: "אזור זמן",
	weekday: "יום בשבוע",
	year: "שנה"
};
// node_modules/react-aria/dist/private/intl/datepicker/hr-HR.mjs
var yo = {};
yo = {
	calendar: "Kalendar",
	day: "dan",
	dayPeriod: "AM/PM",
	endDate: "Datum završetka",
	era: "era",
	hour: "sat",
	minute: "minuta",
	month: "mjesec",
	second: "sekunda",
	selectedDateDescription: (e) => `Odabrani datum: ${e.date}`,
	selectedRangeDescription: (e) => `Odabrani raspon: ${e.startDate} do ${e.endDate}`,
	selectedTimeDescription: (e) => `Odabrano vrijeme: ${e.time}`,
	startDate: "Datum početka",
	timeZoneName: "vremenska zona",
	weekday: "dan u tjednu",
	year: "godina"
};
// node_modules/react-aria/dist/private/intl/datepicker/hu-HU.mjs
var bo = {};
bo = {
	calendar: "Naptár",
	day: "nap",
	dayPeriod: "napszak",
	endDate: "Befejező dátum",
	era: "éra",
	hour: "óra",
	minute: "perc",
	month: "hónap",
	second: "másodperc",
	selectedDateDescription: (e) => `Kijel\xf6lt d\xe1tum: ${e.date}`,
	selectedRangeDescription: (e) => `Kijel\xf6lt tartom\xe1ny: ${e.startDate}\u{2013}${e.endDate}`,
	selectedTimeDescription: (e) => `Kijel\xf6lt id\u{151}: ${e.time}`,
	startDate: "Kezdő dátum",
	timeZoneName: "időzóna",
	weekday: "hét napja",
	year: "év"
};
// node_modules/react-aria/dist/private/intl/datepicker/it-IT.mjs
var xo = {};
xo = {
	calendar: "Calendario",
	day: "giorno",
	dayPeriod: "AM/PM",
	endDate: "Data finale",
	era: "era",
	hour: "ora",
	minute: "minuto",
	month: "mese",
	second: "secondo",
	selectedDateDescription: (e) => `Data selezionata: ${e.date}`,
	selectedRangeDescription: (e) => `Intervallo selezionato: da ${e.startDate} a ${e.endDate}`,
	selectedTimeDescription: (e) => `Ora selezionata: ${e.time}`,
	startDate: "Data iniziale",
	timeZoneName: "fuso orario",
	weekday: "giorno della settimana",
	year: "anno"
};
// node_modules/react-aria/dist/private/intl/datepicker/ja-JP.mjs
var So = {};
So = {
	calendar: "カレンダー",
	day: "日",
	dayPeriod: "午前/午後",
	endDate: "終了日",
	era: "時代",
	hour: "時",
	minute: "分",
	month: "月",
	second: "秒",
	selectedDateDescription: (e) => `\u{9078}\u{629E}\u{3057}\u{305F}\u{65E5}\u{4ED8} : ${e.date}`,
	selectedRangeDescription: (e) => `\u{9078}\u{629E}\u{7BC4}\u{56F2} : ${e.startDate} \u{304B}\u{3089} ${e.endDate}`,
	selectedTimeDescription: (e) => `\u{9078}\u{629E}\u{3057}\u{305F}\u{6642}\u{9593} : ${e.time}`,
	startDate: "開始日",
	timeZoneName: "タイムゾーン",
	weekday: "曜日",
	year: "年"
};
// node_modules/react-aria/dist/private/intl/datepicker/ko-KR.mjs
var Co = {};
Co = {
	calendar: "달력",
	day: "일",
	dayPeriod: "오전/오후",
	endDate: "종료일",
	era: "연호",
	hour: "시",
	minute: "분",
	month: "월",
	second: "초",
	selectedDateDescription: (e) => `\u{C120}\u{D0DD} \u{C77C}\u{C790}: ${e.date}`,
	selectedRangeDescription: (e) => `\u{C120}\u{D0DD} \u{BC94}\u{C704}: ${e.startDate} ~ ${e.endDate}`,
	selectedTimeDescription: (e) => `\u{C120}\u{D0DD} \u{C2DC}\u{AC04}: ${e.time}`,
	startDate: "시작일",
	timeZoneName: "시간대",
	weekday: "요일",
	year: "년"
};
// node_modules/react-aria/dist/private/intl/datepicker/lt-LT.mjs
var wo = {};
wo = {
	calendar: "Kalendorius",
	day: "diena",
	dayPeriod: "iki pietų / po pietų",
	endDate: "Pabaigos data",
	era: "era",
	hour: "valanda",
	minute: "minutė",
	month: "mėnuo",
	second: "sekundė",
	selectedDateDescription: (e) => `Pasirinkta data: ${e.date}`,
	selectedRangeDescription: (e) => `Pasirinktas intervalas: nuo ${e.startDate} iki ${e.endDate}`,
	selectedTimeDescription: (e) => `Pasirinktas laikas: ${e.time}`,
	startDate: "Pradžios data",
	timeZoneName: "laiko juosta",
	weekday: "savaitės diena",
	year: "metai"
};
// node_modules/react-aria/dist/private/intl/datepicker/lv-LV.mjs
var To = {};
To = {
	calendar: "Kalendārs",
	day: "diena",
	dayPeriod: "priekšpusdienā/pēcpusdienā",
	endDate: "Beigu datums",
	era: "ēra",
	hour: "stundas",
	minute: "minūtes",
	month: "mēnesis",
	second: "sekundes",
	selectedDateDescription: (e) => `Atlas\u{12B}tais datums: ${e.date}`,
	selectedRangeDescription: (e) => `Atlas\u{12B}tais diapazons: no ${e.startDate} l\u{12B}dz ${e.endDate}`,
	selectedTimeDescription: (e) => `Atlas\u{12B}tais laiks: ${e.time}`,
	startDate: "Sākuma datums",
	timeZoneName: "laika josla",
	weekday: "nedēļas diena",
	year: "gads"
};
// node_modules/react-aria/dist/private/intl/datepicker/nb-NO.mjs
var Eo = {};
Eo = {
	calendar: "Kalender",
	day: "dag",
	dayPeriod: "a.m./p.m.",
	endDate: "Sluttdato",
	era: "tidsalder",
	hour: "time",
	minute: "minutt",
	month: "måned",
	second: "sekund",
	selectedDateDescription: (e) => `Valgt dato: ${e.date}`,
	selectedRangeDescription: (e) => `Valgt omr\xe5de: ${e.startDate} til ${e.endDate}`,
	selectedTimeDescription: (e) => `Valgt tid: ${e.time}`,
	startDate: "Startdato",
	timeZoneName: "tidssone",
	weekday: "ukedag",
	year: "år"
};
// node_modules/react-aria/dist/private/intl/datepicker/nl-NL.mjs
var Do = {};
Do = {
	calendar: "Kalender",
	day: "dag",
	dayPeriod: "a.m./p.m.",
	endDate: "Einddatum",
	era: "tijdperk",
	hour: "uur",
	minute: "minuut",
	month: "maand",
	second: "seconde",
	selectedDateDescription: (e) => `Geselecteerde datum: ${e.date}`,
	selectedRangeDescription: (e) => `Geselecteerd bereik: ${e.startDate} tot ${e.endDate}`,
	selectedTimeDescription: (e) => `Geselecteerde tijd: ${e.time}`,
	startDate: "Startdatum",
	timeZoneName: "tijdzone",
	weekday: "dag van de week",
	year: "jaar"
};
// node_modules/react-aria/dist/private/intl/datepicker/pl-PL.mjs
var Oo = {};
Oo = {
	calendar: "Kalendarz",
	day: "dzień",
	dayPeriod: "rano / po południu / wieczorem",
	endDate: "Data końcowa",
	era: "era",
	hour: "godzina",
	minute: "minuta",
	month: "miesiąc",
	second: "sekunda",
	selectedDateDescription: (e) => `Wybrana data: ${e.date}`,
	selectedRangeDescription: (e) => `Wybrany zakres: ${e.startDate} do ${e.endDate}`,
	selectedTimeDescription: (e) => `Wybrany czas: ${e.time}`,
	startDate: "Data początkowa",
	timeZoneName: "strefa czasowa",
	weekday: "dzień tygodnia",
	year: "rok"
};
// node_modules/react-aria/dist/private/intl/datepicker/pt-BR.mjs
var ko = {};
ko = {
	calendar: "Calendário",
	day: "dia",
	dayPeriod: "AM/PM",
	endDate: "Data final",
	era: "era",
	hour: "hora",
	minute: "minuto",
	month: "mês",
	second: "segundo",
	selectedDateDescription: (e) => `Data selecionada: ${e.date}`,
	selectedRangeDescription: (e) => `Intervalo selecionado: ${e.startDate} a ${e.endDate}`,
	selectedTimeDescription: (e) => `Hora selecionada: ${e.time}`,
	startDate: "Data inicial",
	timeZoneName: "fuso horário",
	weekday: "dia da semana",
	year: "ano"
};
// node_modules/react-aria/dist/private/intl/datepicker/pt-PT.mjs
var Ao = {};
Ao = {
	calendar: "Calendário",
	day: "dia",
	dayPeriod: "am/pm",
	endDate: "Data de Término",
	era: "era",
	hour: "hora",
	minute: "minuto",
	month: "mês",
	second: "segundo",
	selectedDateDescription: (e) => `Data selecionada: ${e.date}`,
	selectedRangeDescription: (e) => `Intervalo selecionado: ${e.startDate} a ${e.endDate}`,
	selectedTimeDescription: (e) => `Hora selecionada: ${e.time}`,
	startDate: "Data de Início",
	timeZoneName: "fuso horário",
	weekday: "dia da semana",
	year: "ano"
};
// node_modules/react-aria/dist/private/intl/datepicker/ro-RO.mjs
var jo = {};
jo = {
	calendar: "Calendar",
	day: "zi",
	dayPeriod: "a.m/p.m.",
	endDate: "Dată final",
	era: "eră",
	hour: "oră",
	minute: "minut",
	month: "lună",
	second: "secundă",
	selectedDateDescription: (e) => `Dat\u{103} selectat\u{103}: ${e.date}`,
	selectedRangeDescription: (e) => `Interval selectat: de la ${e.startDate} p\xe2n\u{103} la ${e.endDate}`,
	selectedTimeDescription: (e) => `Ora selectat\u{103}: ${e.time}`,
	startDate: "Dată început",
	timeZoneName: "fus orar",
	weekday: "ziua din săptămână",
	year: "an"
};
// node_modules/react-aria/dist/private/intl/datepicker/ru-RU.mjs
var Mo = {};
Mo = {
	calendar: "Календарь",
	day: "день",
	dayPeriod: "AM/PM",
	endDate: "Дата окончания",
	era: "эра",
	hour: "час",
	minute: "минута",
	month: "месяц",
	second: "секунда",
	selectedDateDescription: (e) => `\u{412}\u{44B}\u{431}\u{440}\u{430}\u{43D}\u{43D}\u{430}\u{44F} \u{434}\u{430}\u{442}\u{430}: ${e.date}`,
	selectedRangeDescription: (e) => `\u{412}\u{44B}\u{431}\u{440}\u{430}\u{43D}\u{43D}\u{44B}\u{439} \u{434}\u{438}\u{430}\u{43F}\u{430}\u{437}\u{43E}\u{43D}: \u{441} ${e.startDate} \u{43F}\u{43E} ${e.endDate}`,
	selectedTimeDescription: (e) => `\u{412}\u{44B}\u{431}\u{440}\u{430}\u{43D}\u{43D}\u{43E}\u{435} \u{432}\u{440}\u{435}\u{43C}\u{44F}: ${e.time}`,
	startDate: "Дата начала",
	timeZoneName: "часовой пояс",
	weekday: "день недели",
	year: "год"
};
// node_modules/react-aria/dist/private/intl/datepicker/sk-SK.mjs
var No = {};
No = {
	calendar: "Kalendár",
	day: "deň",
	dayPeriod: "AM/PM",
	endDate: "Dátum ukončenia",
	era: "letopočet",
	hour: "hodina",
	minute: "minúta",
	month: "mesiac",
	second: "sekunda",
	selectedDateDescription: (e) => `Vybrat\xfd d\xe1tum: ${e.date}`,
	selectedRangeDescription: (e) => `Vybrat\xfd rozsah: od ${e.startDate} do ${e.endDate}`,
	selectedTimeDescription: (e) => `Vybrat\xfd \u{10D}as: ${e.time}`,
	startDate: "Dátum začatia",
	timeZoneName: "časové pásmo",
	weekday: "deň týždňa",
	year: "rok"
};
// node_modules/react-aria/dist/private/intl/datepicker/sl-SI.mjs
var Po = {};
Po = {
	calendar: "Koledar",
	day: "dan",
	dayPeriod: "dop/pop",
	endDate: "Datum konca",
	era: "doba",
	hour: "ura",
	minute: "minuta",
	month: "mesec",
	second: "sekunda",
	selectedDateDescription: (e) => `Izbrani datum: ${e.date}`,
	selectedRangeDescription: (e) => `Izbrano obmo\u{10D}je: ${e.startDate} do ${e.endDate}`,
	selectedTimeDescription: (e) => `Izbrani \u{10D}as: ${e.time}`,
	startDate: "Datum začetka",
	timeZoneName: "časovni pas",
	weekday: "dan v tednu",
	year: "leto"
};
// node_modules/react-aria/dist/private/intl/datepicker/sr-SP.mjs
var Fo = {};
Fo = {
	calendar: "Kalendar",
	day: "дан",
	dayPeriod: "пре подне/по подне",
	endDate: "Datum završetka",
	era: "ера",
	hour: "сат",
	minute: "минут",
	month: "месец",
	second: "секунд",
	selectedDateDescription: (e) => `Izabrani datum: ${e.date}`,
	selectedRangeDescription: (e) => `Izabrani opseg: od ${e.startDate} do ${e.endDate}`,
	selectedTimeDescription: (e) => `Izabrano vreme: ${e.time}`,
	startDate: "Datum početka",
	timeZoneName: "временска зона",
	weekday: "дан у недељи",
	year: "година"
};
// node_modules/react-aria/dist/private/intl/datepicker/sv-SE.mjs
var Io = {};
Io = {
	calendar: "Kalender",
	day: "dag",
	dayPeriod: "fm/em",
	endDate: "Slutdatum",
	era: "era",
	hour: "timme",
	minute: "minut",
	month: "månad",
	second: "sekund",
	selectedDateDescription: (e) => `Valt datum: ${e.date}`,
	selectedRangeDescription: (e) => `Valt intervall: ${e.startDate} till ${e.endDate}`,
	selectedTimeDescription: (e) => `Vald tid: ${e.time}`,
	startDate: "Startdatum",
	timeZoneName: "tidszon",
	weekday: "veckodag",
	year: "år"
};
// node_modules/react-aria/dist/private/intl/datepicker/tr-TR.mjs
var Lo = {};
Lo = {
	calendar: "Takvim",
	day: "gün",
	dayPeriod: "ÖÖ/ÖS",
	endDate: "Bitiş Tarihi",
	era: "çağ",
	hour: "saat",
	minute: "dakika",
	month: "ay",
	second: "saniye",
	selectedDateDescription: (e) => `Se\xe7ilen Tarih: ${e.date}`,
	selectedRangeDescription: (e) => `Se\xe7ilen Aral\u{131}k: ${e.startDate} - ${e.endDate}`,
	selectedTimeDescription: (e) => `Se\xe7ilen Zaman: ${e.time}`,
	startDate: "Başlangıç Tarihi",
	timeZoneName: "saat dilimi",
	weekday: "haftanın günü",
	year: "yıl"
};
// node_modules/react-aria/dist/private/intl/datepicker/uk-UA.mjs
var Ro = {};
Ro = {
	calendar: "Календар",
	day: "день",
	dayPeriod: "дп/пп",
	endDate: "Дата завершення",
	era: "ера",
	hour: "година",
	minute: "хвилина",
	month: "місяць",
	second: "секунда",
	selectedDateDescription: (e) => `\u{412}\u{438}\u{431}\u{440}\u{430}\u{43D}\u{430} \u{434}\u{430}\u{442}\u{430}: ${e.date}`,
	selectedRangeDescription: (e) => `\u{412}\u{438}\u{431}\u{440}\u{430}\u{43D}\u{438}\u{439} \u{434}\u{456}\u{430}\u{43F}\u{430}\u{437}\u{43E}\u{43D}: ${e.startDate} \u{2014} ${e.endDate}`,
	selectedTimeDescription: (e) => `\u{412}\u{438}\u{431}\u{440}\u{430}\u{43D}\u{438}\u{439} \u{447}\u{430}\u{441}: ${e.time}`,
	startDate: "Дата початку",
	timeZoneName: "часовий пояс",
	weekday: "день тижня",
	year: "рік"
};
// node_modules/react-aria/dist/private/intl/datepicker/zh-CN.mjs
var zo = {};
zo = {
	calendar: "日历",
	day: "日",
	dayPeriod: "上午/下午",
	endDate: "结束日期",
	era: "纪元",
	hour: "小时",
	minute: "分钟",
	month: "月",
	second: "秒",
	selectedDateDescription: (e) => `\u{9009}\u{5B9A}\u{7684}\u{65E5}\u{671F}\u{FF1A}${e.date}`,
	selectedRangeDescription: (e) => `\u{9009}\u{5B9A}\u{7684}\u{8303}\u{56F4}\u{FF1A}${e.startDate} \u{81F3} ${e.endDate}`,
	selectedTimeDescription: (e) => `\u{9009}\u{5B9A}\u{7684}\u{65F6}\u{95F4}\u{FF1A}${e.time}`,
	startDate: "开始日期",
	timeZoneName: "时区",
	weekday: "工作日",
	year: "年"
};
// node_modules/react-aria/dist/private/intl/datepicker/zh-TW.mjs
var Bo = {};
Bo = {
	calendar: "日曆",
	day: "日",
	dayPeriod: "上午/下午",
	endDate: "結束日期",
	era: "纪元",
	hour: "小时",
	minute: "分钟",
	month: "月",
	second: "秒",
	selectedDateDescription: (e) => `\u{9078}\u{5B9A}\u{7684}\u{65E5}\u{671F}\u{FF1A}${e.date}`,
	selectedRangeDescription: (e) => `\u{9078}\u{5B9A}\u{7684}\u{7BC4}\u{570D}\u{FF1A}${e.startDate} \u{81F3} ${e.endDate}`,
	selectedTimeDescription: (e) => `\u{9078}\u{5B9A}\u{7684}\u{6642}\u{9593}\u{FF1A}${e.time}`,
	startDate: "開始日期",
	timeZoneName: "时区",
	weekday: "工作日",
	year: "年"
};
// node_modules/react-aria/dist/private/datepicker/intlStrings.mjs
var Vo = {};
Vo = {
	"ar-AE": oo,
	"bg-BG": so,
	"cs-CZ": co,
	"da-DK": lo,
	"de-DE": uo,
	"el-GR": fo,
	"en-US": po,
	"es-ES": mo,
	"et-EE": ho,
	"fi-FI": go,
	"fr-FR": _o,
	"he-IL": vo,
	"hr-HR": yo,
	"hu-HU": bo,
	"it-IT": xo,
	"ja-JP": So,
	"ko-KR": Co,
	"lt-LT": wo,
	"lv-LV": To,
	"nb-NO": Eo,
	"nl-NL": Do,
	"pl-PL": Oo,
	"pt-BR": ko,
	"pt-PT": Ao,
	"ro-RO": jo,
	"ru-RU": Mo,
	"sk-SK": No,
	"sl-SI": Po,
	"sr-SP": Fo,
	"sv-SE": Io,
	"tr-TR": Lo,
	"uk-UA": Ro,
	"zh-CN": zo,
	"zh-TW": Bo
};
// node_modules/react-aria/dist/private/datepicker/useDatePickerGroup.mjs
var Z = /* @__PURE__ */ nr(zi(), 1);
function Ho(e, t, n) {
	let { direction: r } = m(), i = (0, Z.useMemo)(() => D(t), [t]), { keyboardProps: a } = ue({
		shortcuts: {
			"Alt+ArrowDown": () => {
				if ("setOpen" in e) e.setOpen(!0);
				else return !1;
			},
			"Alt+ArrowUp": () => {
				if ("setOpen" in e) e.setOpen(!0);
				else return !1;
			},
			ArrowLeft: (e) => {
				if (n) return !1;
				if (r === "rtl") {
					if (t.current) {
						let n = l(e), r = Uo(t.current, n.getBoundingClientRect().left, -1);
						r && r.focus();
					}
				} else i.focusPrevious();
			},
			ArrowRight: (e) => {
				if (n) return !1;
				if (r === "rtl") {
					if (t.current) {
						let n = l(e), r = Uo(t.current, n.getBoundingClientRect().left, 1);
						r && r.focus();
					}
				} else i.focusNext();
			}
		},
		allowRepeats: !0
	}), o = () => {
		if (!t.current) return;
		let e = window.event ? l(window.event) : null, n = E(t.current, { tabbable: !0 });
		if (e &&= (n.currentNode = e, n.previousNode()), !e) {
			let t;
			do
				t = n.lastChild(), t && (e = t);
			while (t);
		}
		for (; e?.hasAttribute("data-placeholder");) {
			let t = n.previousNode();
			if (t && t.hasAttribute("data-placeholder")) e = t;
			else break;
		}
		e && e.focus();
	}, { pressProps: s } = je({
		preventFocusOnPress: !0,
		allowTextSelectionOnPress: !0,
		onPressStart(e) {
			e.pointerType === "mouse" && o();
		},
		onPress(e) {
			(e.pointerType === "touch" || e.pointerType === "pen") && o();
		}
	});
	return xe(s, a);
}
function Uo(e, t, n) {
	let r = E(e, { tabbable: !0 }), i = r.nextNode(), a = null, o = 1e400;
	for (; i;) {
		let e = i.getBoundingClientRect().left - t, s = Math.abs(e);
		Math.sign(e) === n && s < o && (a = i, o = s), i = r.nextNode();
	}
	return a;
}
// node_modules/react-aria/dist/private/datepicker/useDateField.mjs
function Wo(e) {
	return e && e.__esModule ? e.default : e;
}
var Go = /* @__PURE__ */ new WeakMap(), Ko = "__reactAriaDateFieldRole", qo = "__reactAriaDateFieldFocusManager";
function Jo(e, t, r) {
	let { isInvalid: a, validationErrors: o, validationDetails: s } = t.displayValidation, { labelProps: c, fieldProps: l, descriptionProps: u, errorMessageProps: d } = i({
		...e,
		labelElementType: "span",
		isInvalid: a,
		errorMessage: e.errorMessage || o
	}), f = (0, Z.useRef)(null), { focusWithinProps: m } = p({
		...e,
		onFocusWithin(n) {
			f.current = t.value, e.onFocus?.(n);
		},
		onBlurWithin: (n) => {
			t.confirmPlaceholder(), t.value !== f.current && t.commitValidation(), e.onBlur?.(n);
		},
		onFocusWithinChange: e.onFocusChange
	}), { keyboardProps: h } = ue({
		onKeyDown: e.onKeyDown,
		onKeyUp: e.onKeyUp
	}), _ = Te(Wo(Vo), "@react-aria/datepicker"), v = t.maxGranularity === "hour" ? "selectedTimeDescription" : "selectedDateDescription", y = t.maxGranularity === "hour" ? "time" : "date", b = t.value ? _.format(v, { [y]: t.formatValue({ month: "long" }) }) : "", x = n(b), S = e.__reactAriaDateFieldRole === "presentation" ? l["aria-describedby"] : [x["aria-describedby"], l["aria-describedby"]].filter(Boolean).join(" ") || void 0, C = e[qo], w = (0, Z.useMemo)(() => C || D(r), [C, r]), T = Ho(t, r, e[Ko] === "presentation");
	Go.set(t, {
		ariaLabel: e["aria-label"],
		ariaLabelledBy: [c.id, e["aria-labelledby"]].filter(Boolean).join(" ") || void 0,
		ariaDescribedBy: S,
		focusManager: w
	});
	let E = (0, Z.useRef)(e.autoFocus), O;
	O = e.__reactAriaDateFieldRole === "presentation" ? { role: "presentation" } : xe(l, {
		role: "group",
		"aria-disabled": e.isDisabled || void 0,
		"aria-describedby": S
	}), (0, Z.useEffect)(() => {
		E.current && w.focusFirst(), E.current = !1;
	}, [w]), g(e.inputRef, t.defaultValue, t.setValue), fe({
		...e,
		focus() {
			w.focusFirst();
		}
	}, t, e.inputRef);
	let k = {
		type: "hidden",
		name: e.name,
		form: e.form,
		value: t.value?.toString() || "",
		disabled: e.isDisabled
	};
	e.validationBehavior === "native" && (k.type = "text", k.hidden = !0, k.required = e.isRequired, k.onChange = () => {});
	let A = pe(e);
	return {
		labelProps: {
			...c,
			onClick: () => {
				w.focusFirst();
			}
		},
		fieldProps: xe(A, O, T, m, h, { style: { unicodeBidi: "isolate" } }),
		inputProps: k,
		descriptionProps: u,
		errorMessageProps: d,
		isInvalid: a,
		validationErrors: o,
		validationDetails: s
	};
}
function Yo(e, t, n) {
	let r = Jo(e, t, n);
	return r.inputProps.value = t.timeValue?.toString() || "", r;
}
// node_modules/react-aria/dist/private/datepicker/useDisplayNames.mjs
function Xo(e) {
	return e && e.__esModule ? e.default : e;
}
function Zo() {
	let { locale: e } = m(), t = we(Xo(Vo), "@react-aria/datepicker");
	return (0, Z.useMemo)(() => {
		try {
			return new Intl.DisplayNames(e, { type: "dateTimeField" });
		} catch {
			return new Qo(e, t);
		}
	}, [e, t]);
}
var Qo = class {
	constructor(e, t) {
		this.locale = e, this.dictionary = t;
	}
	of(e) {
		return this.dictionary.getStringForLocale(e, this.locale);
	}
};
// node_modules/react-aria/dist/private/datepicker/useDateSegment.mjs
function $o(e, t, n) {
	let r = (0, Z.useRef)(""), { locale: i, direction: a } = m(), o = Zo(), { ariaLabel: l, ariaLabelledBy: u, ariaDescribedBy: p, focusManager: h } = Go.get(t), g = e.isPlaceholder ? "" : e.text, y = (0, Z.useMemo)(() => t.dateFormatter.resolvedOptions(), [t.dateFormatter]), b = ee({
		month: "long",
		timeZone: y.timeZone
	}), x = ee({
		hour: "numeric",
		hour12: y.hour12,
		timeZone: y.timeZone
	});
	if (e.type === "month" && !e.isPlaceholder) {
		let e = b.format(t.dateValue);
		g = e === g ? e : `${g} \u{2013} ${e}`;
	} else e.type === "hour" && !e.isPlaceholder && (g = x.format(t.dateValue));
	let { spinButtonProps: S } = le({
		value: e.value ?? void 0,
		textValue: g,
		minValue: e.minValue,
		maxValue: e.maxValue,
		isDisabled: t.isDisabled,
		isReadOnly: t.isReadOnly || !e.isEditable,
		isRequired: t.isRequired,
		onIncrement: () => {
			r.current = "", t.increment(e.type);
		},
		onDecrement: () => {
			r.current = "", t.decrement(e.type);
		},
		onIncrementPage: () => {
			r.current = "", t.incrementPage(e.type);
		},
		onDecrementPage: () => {
			r.current = "", t.decrementPage(e.type);
		},
		onIncrementToMax: () => {
			r.current = "", t.incrementToMax(e.type);
		},
		onDecrementToMin: () => {
			r.current = "", t.decrementToMin(e.type);
		}
	}), C = (0, Z.useMemo)(() => new Fe(i, { maximumFractionDigits: 0 }), [i]), w = () => {
		if (e.text === e.placeholder && h.focusPrevious(), C.isValidPartialNumber(e.text) && !t.isReadOnly && !e.isPlaceholder) {
			let n = e.text.slice(0, -1), i = C.parse(n);
			n = i === 0 ? "" : n, n.length === 0 || i === 0 ? t.clearSegment(e.type) : t.setSegment(e.type, i), r.current = n;
		} else (e.type === "dayPeriod" || e.type === "era") && t.clearSegment(e.type);
	}, { keyboardProps: E } = ue({
		shortcuts: {
			Backspace: () => {
				w();
			},
			Delete: () => {
				w();
			},
			"Mod+a": () => {}
		},
		allowRepeats: !0
	}), { startsWith: D } = Ie({ sensitivity: "base" }), O = ee({
		hour: "numeric",
		hour12: !0
	}), [k, te] = (0, Z.useMemo)(() => [es(O, 0), es(O, 12)], [O]), ne = ee({
		year: "numeric",
		era: "narrow",
		timeZone: "UTC"
	}), re = (0, Z.useMemo)(() => {
		if (e.type !== "era") return [];
		let n = ke(new d(1, 1, 1), t.calendar), r = t.calendar.getEras().map((e) => {
			let t = n.set({
				year: 1,
				month: 1,
				day: 1,
				era: e
			}).toDate("UTC");
			return {
				era: e,
				formatted: ne.formatToParts(t).find((e) => e.type === "era")?.value ?? e
			};
		}), i = ns(r.map((e) => e.formatted));
		if (i) for (let e of r) e.formatted = e.formatted.slice(i);
		return r;
	}, [
		ne,
		t.calendar,
		e.type
	]), ie = (n) => {
		if (t.isDisabled || t.isReadOnly) return;
		let i = r.current + n;
		switch (e.type) {
			case "dayPeriod":
				if (ts(k, n, D)) t.setSegment("dayPeriod", 0);
				else if (ts(te, n, D)) t.setSegment("dayPeriod", 1);
				else break;
				h.focusNext();
				break;
			case "era": {
				let e = re.find((e) => D(e.formatted, n));
				e && (t.setSegment("era", e.era), h.focusNext());
				break;
			}
			case "day":
			case "hour":
			case "minute":
			case "second":
			case "month":
			case "year": {
				if (!C.isValidPartialNumber(i)) return;
				let a = C.parse(i), o = a;
				if (e.maxValue !== void 0 && a > e.maxValue && (o = C.parse(n)), isNaN(a)) return;
				t.setSegment(e.type, o), e.maxValue !== void 0 && (Number(a + "0") > e.maxValue || i.length >= String(e.maxValue).length) ? (r.current = "", h.focusNext()) : r.current = i;
				break;
			}
		}
	}, ae = () => {
		r.current = "", n.current && T(n.current, { containingElement: _(n.current) }), window.getSelection()?.collapse(n.current);
	}, oe = (0, Z.useRef)(typeof document < "u" ? document : null);
	A(oe, "selectionchange", () => {
		let e = window.getSelection();
		e?.anchorNode && s(n.current, e?.anchorNode) && c() === n.current && e.collapse(n.current);
	});
	let se = (0, Z.useRef)("");
	A(n, "beforeinput", (r) => {
		if (n.current) switch (r.preventDefault(), r.inputType) {
			case "deleteContentBackward":
			case "deleteContentForward":
				C.isValidPartialNumber(e.text) && !t.isReadOnly && w();
				break;
			case "insertCompositionText":
				se.current = n.current.textContent, n.current.textContent = n.current.textContent;
				break;
			default: r.data != null && ie(r.data);
		}
	}), A(n, "input", (e) => {
		let { inputType: t, data: r } = e;
		t === "insertCompositionText" && (n.current && (n.current.textContent = se.current), r != null && (ts(k, r, D) || ts(te, r, D)) && ie(r));
	}), Se(() => {
		let e = n.current;
		return () => {
			c() === e && (h.focusPrevious() || h.focusNext());
		};
	}, [n, h]);
	let ce = f() || e.type === "timeZoneName" ? {
		role: "textbox",
		"aria-valuemax": null,
		"aria-valuemin": null,
		"aria-valuetext": null,
		"aria-valuenow": null
	} : {};
	e !== (0, Z.useMemo)(() => t.segments.find((e) => e.isEditable), [t.segments]) && !t.isInvalid && (p = void 0);
	let de = v(), fe = !t.isDisabled && !t.isReadOnly && e.isEditable, pe = e.type === "literal" ? "" : o.of(e.type), me = Me({
		"aria-label": `${pe}${l ? `, ${l}` : ""}${u ? ", " : ""}`,
		"aria-labelledby": u
	});
	if (e.type === "literal") return { segmentProps: { "aria-hidden": !0 } };
	let he = { caretColor: "transparent" };
	if (a === "rtl") {
		he.unicodeBidi = "embed";
		let t = y[e.type];
		(t === "numeric" || t === "2-digit") && (he.direction = "ltr");
	}
	return { segmentProps: xe(S, me, {
		id: de,
		...ce,
		...E,
		"aria-invalid": t.isInvalid ? "true" : void 0,
		"aria-describedby": p,
		"aria-readonly": t.isReadOnly || !e.isEditable ? "true" : void 0,
		"data-placeholder": e.isPlaceholder || void 0,
		contentEditable: fe,
		suppressContentEditableWarning: fe,
		spellCheck: fe ? "false" : void 0,
		autoCorrect: fe ? "off" : void 0,
		enterKeyHint: fe ? "next" : void 0,
		inputMode: t.isDisabled || e.type === "dayPeriod" || e.type === "era" || !fe ? void 0 : "numeric",
		tabIndex: t.isDisabled ? void 0 : 0,
		onFocus: ae,
		style: he,
		onPointerDown(e) {
			e.stopPropagation();
		},
		onMouseDown(e) {
			e.stopPropagation();
		}
	}) };
}
function es(e, t) {
	let n = new Date(2e3, 0, 1, t, 0, 0, 0);
	return e.formatToParts(n).find((e) => e.type === "dayPeriod")?.value ?? "";
}
function ts(e, t, n) {
	return e !== "" && t !== "" && n(e, t);
}
function ns(e) {
	e.sort();
	let t = e[0], n = e[e.length - 1];
	for (let e = 0; e < t.length; e++) if (t[e] !== n[e]) return e;
	return 0;
}
// node_modules/react-stately/dist/private/intl/datepicker/ar-AE.mjs
var rs = {};
rs = {
	rangeOverflow: (e) => `\u{64A}\u{62C}\u{628} \u{623}\u{646} \u{62A}\u{643}\u{648}\u{646} \u{627}\u{644}\u{642}\u{64A}\u{645}\u{629} ${e.maxValue} \u{623}\u{648} \u{642}\u{628}\u{644} \u{630}\u{644}\u{643}.`,
	rangeReversed: "تاريخ البدء يجب أن يكون قبل تاريخ الانتهاء.",
	rangeUnderflow: (e) => `\u{64A}\u{62C}\u{628} \u{623}\u{646} \u{62A}\u{643}\u{648}\u{646} \u{627}\u{644}\u{642}\u{64A}\u{645}\u{629} ${e.minValue} \u{623}\u{648} \u{628}\u{639}\u{62F} \u{630}\u{644}\u{643}.`,
	unavailableDate: "البيانات المحددة غير متاحة."
};
// node_modules/react-stately/dist/private/intl/datepicker/bg-BG.mjs
var is = {};
is = {
	rangeOverflow: (e) => `\u{421}\u{442}\u{43E}\u{439}\u{43D}\u{43E}\u{441}\u{442}\u{442}\u{430} \u{442}\u{440}\u{44F}\u{431}\u{432}\u{430} \u{434}\u{430} \u{435} ${e.maxValue} \u{438}\u{43B}\u{438} \u{43F}\u{43E}-\u{440}\u{430}\u{43D}\u{43D}\u{430}.`,
	rangeReversed: "Началната дата трябва да е преди крайната.",
	rangeUnderflow: (e) => `\u{421}\u{442}\u{43E}\u{439}\u{43D}\u{43E}\u{441}\u{442}\u{442}\u{430} \u{442}\u{440}\u{44F}\u{431}\u{432}\u{430} \u{434}\u{430} \u{435} ${e.minValue} \u{438}\u{43B}\u{438} \u{43F}\u{43E}-\u{43A}\u{44A}\u{441}\u{43D}\u{43E}.`,
	unavailableDate: "Избраната дата не е налична."
};
// node_modules/react-stately/dist/private/intl/datepicker/cs-CZ.mjs
var as = {};
as = {
	rangeOverflow: (e) => `Hodnota mus\xed b\xfdt ${e.maxValue} nebo d\u{159}\xedv\u{11B}j\u{161}\xed.`,
	rangeReversed: "Datum zahájení musí předcházet datu ukončení.",
	rangeUnderflow: (e) => `Hodnota mus\xed b\xfdt ${e.minValue} nebo pozd\u{11B}j\u{161}\xed.`,
	unavailableDate: "Vybrané datum není k dispozici."
};
// node_modules/react-stately/dist/private/intl/datepicker/da-DK.mjs
var os = {};
os = {
	rangeOverflow: (e) => `V\xe6rdien skal v\xe6re ${e.maxValue} eller tidligere.`,
	rangeReversed: "Startdatoen skal være før slutdatoen.",
	rangeUnderflow: (e) => `V\xe6rdien skal v\xe6re ${e.minValue} eller nyere.`,
	unavailableDate: "Den valgte dato er ikke tilgængelig."
};
// node_modules/react-stately/dist/private/intl/datepicker/de-DE.mjs
var ss = {};
ss = {
	rangeOverflow: (e) => `Der Wert muss ${e.maxValue} oder fr\xfcher sein.`,
	rangeReversed: "Das Startdatum muss vor dem Enddatum liegen.",
	rangeUnderflow: (e) => `Der Wert muss ${e.minValue} oder sp\xe4ter sein.`,
	unavailableDate: "Das ausgewählte Datum ist nicht verfügbar."
};
// node_modules/react-stately/dist/private/intl/datepicker/el-GR.mjs
var cs = {};
cs = {
	rangeOverflow: (e) => `\u{397} \u{3C4}\u{3B9}\u{3BC}\u{3AE} \u{3C0}\u{3C1}\u{3AD}\u{3C0}\u{3B5}\u{3B9} \u{3BD}\u{3B1} \u{3B5}\u{3AF}\u{3BD}\u{3B1}\u{3B9} ${e.maxValue} \u{3AE} \u{3C0}\u{3B1}\u{3BB}\u{3B1}\u{3B9}\u{3CC}\u{3C4}\u{3B5}\u{3C1}\u{3B7}.`,
	rangeReversed: "Η ημερομηνία έναρξης πρέπει να είναι πριν από την ημερομηνία λήξης.",
	rangeUnderflow: (e) => `\u{397} \u{3C4}\u{3B9}\u{3BC}\u{3AE} \u{3C0}\u{3C1}\u{3AD}\u{3C0}\u{3B5}\u{3B9} \u{3BD}\u{3B1} \u{3B5}\u{3AF}\u{3BD}\u{3B1}\u{3B9} ${e.minValue} \u{3AE} \u{3BC}\u{3B5}\u{3C4}\u{3B1}\u{3B3}\u{3B5}\u{3BD}\u{3AD}\u{3C3}\u{3C4}\u{3B5}\u{3C1}\u{3B7}.`,
	unavailableDate: "Η επιλεγμένη ημερομηνία δεν είναι διαθέσιμη."
};
// node_modules/react-stately/dist/private/intl/datepicker/en-US.mjs
var ls = {};
ls = {
	rangeUnderflow: (e) => `Value must be ${e.minValue} or later.`,
	rangeOverflow: (e) => `Value must be ${e.maxValue} or earlier.`,
	rangeReversed: "Start date must be before end date.",
	unavailableDate: "Selected date unavailable."
};
// node_modules/react-stately/dist/private/intl/datepicker/es-ES.mjs
var us = {};
us = {
	rangeOverflow: (e) => `El valor debe ser ${e.maxValue} o anterior.`,
	rangeReversed: "La fecha de inicio debe ser anterior a la fecha de finalización.",
	rangeUnderflow: (e) => `El valor debe ser ${e.minValue} o posterior.`,
	unavailableDate: "Fecha seleccionada no disponible."
};
// node_modules/react-stately/dist/private/intl/datepicker/et-EE.mjs
var ds = {};
ds = {
	rangeOverflow: (e) => `V\xe4\xe4rtus peab olema ${e.maxValue} v\xf5i varasem.`,
	rangeReversed: "Alguskuupäev peab olema enne lõppkuupäeva.",
	rangeUnderflow: (e) => `V\xe4\xe4rtus peab olema ${e.minValue} v\xf5i hilisem.`,
	unavailableDate: "Valitud kuupäev pole saadaval."
};
// node_modules/react-stately/dist/private/intl/datepicker/fi-FI.mjs
var fs = {};
fs = {
	rangeOverflow: (e) => `Arvon on oltava ${e.maxValue} tai sit\xe4 aikaisempi.`,
	rangeReversed: "Aloituspäivän on oltava ennen lopetuspäivää.",
	rangeUnderflow: (e) => `Arvon on oltava ${e.minValue} tai sit\xe4 my\xf6h\xe4isempi.`,
	unavailableDate: "Valittu päivämäärä ei ole käytettävissä."
};
// node_modules/react-stately/dist/private/intl/datepicker/fr-FR.mjs
var ps = {};
ps = {
	rangeOverflow: (e) => `La valeur doit \xeatre ${e.maxValue} ou ant\xe9rieure.`,
	rangeReversed: "La date de début doit être antérieure à la date de fin.",
	rangeUnderflow: (e) => `La valeur doit \xeatre ${e.minValue} ou ult\xe9rieure.`,
	unavailableDate: "La date sélectionnée n’est pas disponible."
};
// node_modules/react-stately/dist/private/intl/datepicker/he-IL.mjs
var ms = {};
ms = {
	rangeOverflow: (e) => `\u{5D4}\u{5E2}\u{5E8}\u{5DA} \u{5D7}\u{5D9}\u{5D9}\u{5D1} \u{5DC}\u{5D4}\u{5D9}\u{5D5}\u{5EA} ${e.maxValue} \u{5D0}\u{5D5} \u{5DE}\u{5D5}\u{5E7}\u{5D3}\u{5DD} \u{5D9}\u{5D5}\u{5EA}\u{5E8}.`,
	rangeReversed: "תאריך ההתחלה חייב להיות לפני תאריך הסיום.",
	rangeUnderflow: (e) => `\u{5D4}\u{5E2}\u{5E8}\u{5DA} \u{5D7}\u{5D9}\u{5D9}\u{5D1} \u{5DC}\u{5D4}\u{5D9}\u{5D5}\u{5EA} ${e.minValue} \u{5D0}\u{5D5} \u{5DE}\u{5D0}\u{5D5}\u{5D7}\u{5E8} \u{5D9}\u{5D5}\u{5EA}\u{5E8}.`,
	unavailableDate: "התאריך הנבחר אינו זמין."
};
// node_modules/react-stately/dist/private/intl/datepicker/hr-HR.mjs
var hs = {};
hs = {
	rangeOverflow: (e) => `Vrijednost mora biti ${e.maxValue} ili ranije.`,
	rangeReversed: "Datum početka mora biti prije datuma završetka.",
	rangeUnderflow: (e) => `Vrijednost mora biti ${e.minValue} ili kasnije.`,
	unavailableDate: "Odabrani datum nije dostupan."
};
// node_modules/react-stately/dist/private/intl/datepicker/hu-HU.mjs
var gs = {};
gs = {
	rangeOverflow: (e) => `Az \xe9rt\xe9knek ${e.maxValue} vagy kor\xe1bbinak kell lennie.`,
	rangeReversed: "A kezdő dátumnak a befejező dátumnál korábbinak kell lennie.",
	rangeUnderflow: (e) => `Az \xe9rt\xe9knek ${e.minValue} vagy k\xe9s\u{151}bbinek kell lennie.`,
	unavailableDate: "A kiválasztott dátum nem érhető el."
};
// node_modules/react-stately/dist/private/intl/datepicker/it-IT.mjs
var _s = {};
_s = {
	rangeOverflow: (e) => `Il valore deve essere ${e.maxValue} o precedente.`,
	rangeReversed: "La data di inizio deve essere antecedente alla data di fine.",
	rangeUnderflow: (e) => `Il valore deve essere ${e.minValue} o successivo.`,
	unavailableDate: "Data selezionata non disponibile."
};
// node_modules/react-stately/dist/private/intl/datepicker/ja-JP.mjs
var vs = {};
vs = {
	rangeOverflow: (e) => `\u{5024}\u{306F} ${e.maxValue} \u{4EE5}\u{4E0B}\u{306B}\u{3059}\u{308B}\u{5FC5}\u{8981}\u{304C}\u{3042}\u{308A}\u{307E}\u{3059}\u{3002}`,
	rangeReversed: "開始日は終了日より前にする必要があります。",
	rangeUnderflow: (e) => `\u{5024}\u{306F} ${e.minValue} \u{4EE5}\u{4E0A}\u{306B}\u{3059}\u{308B}\u{5FC5}\u{8981}\u{304C}\u{3042}\u{308A}\u{307E}\u{3059}\u{3002}`,
	unavailableDate: "選択した日付は使用できません。"
};
// node_modules/react-stately/dist/private/intl/datepicker/ko-KR.mjs
var ys = {};
ys = {
	rangeOverflow: (e) => `\u{AC12}\u{C740} ${e.maxValue} \u{C774}\u{C804}\u{C774}\u{C5B4}\u{C57C} \u{D569}\u{B2C8}\u{B2E4}.`,
	rangeReversed: "시작일은 종료일 이전이어야 합니다.",
	rangeUnderflow: (e) => `\u{AC12}\u{C740} ${e.minValue} \u{C774}\u{D6C4}\u{C5EC}\u{C57C} \u{D569}\u{B2C8}\u{B2E4}.`,
	unavailableDate: "선택한 날짜를 사용할 수 없습니다."
};
// node_modules/react-stately/dist/private/intl/datepicker/lt-LT.mjs
var bs = {};
bs = {
	rangeOverflow: (e) => `Reik\u{161}m\u{117} turi b\u{16B}ti ${e.maxValue} arba ankstesn\u{117}.`,
	rangeReversed: "Pradžios data turi būti ankstesnė nei pabaigos data.",
	rangeUnderflow: (e) => `Reik\u{161}m\u{117} turi b\u{16B}ti ${e.minValue} arba naujesn\u{117}.`,
	unavailableDate: "Pasirinkta data nepasiekiama."
};
// node_modules/react-stately/dist/private/intl/datepicker/lv-LV.mjs
var xs = {};
xs = {
	rangeOverflow: (e) => `V\u{113}rt\u{12B}bai ir j\u{101}b\u{16B}t ${e.maxValue} vai agr\u{101}kai.`,
	rangeReversed: "Sākuma datumam ir jābūt pirms beigu datuma.",
	rangeUnderflow: (e) => `V\u{113}rt\u{12B}bai ir j\u{101}b\u{16B}t ${e.minValue} vai v\u{113}l\u{101}kai.`,
	unavailableDate: "Atlasītais datums nav pieejams."
};
// node_modules/react-stately/dist/private/intl/datepicker/nb-NO.mjs
var Ss = {};
Ss = {
	rangeOverflow: (e) => `Verdien m\xe5 v\xe6re ${e.maxValue} eller tidligere.`,
	rangeReversed: "Startdatoen må være før sluttdatoen.",
	rangeUnderflow: (e) => `Verdien m\xe5 v\xe6re ${e.minValue} eller senere.`,
	unavailableDate: "Valgt dato utilgjengelig."
};
// node_modules/react-stately/dist/private/intl/datepicker/nl-NL.mjs
var Cs = {};
Cs = {
	rangeOverflow: (e) => `Waarde moet ${e.maxValue} of eerder zijn.`,
	rangeReversed: "De startdatum moet voor de einddatum liggen.",
	rangeUnderflow: (e) => `Waarde moet ${e.minValue} of later zijn.`,
	unavailableDate: "Geselecteerde datum niet beschikbaar."
};
// node_modules/react-stately/dist/private/intl/datepicker/pl-PL.mjs
var ws = {};
ws = {
	rangeOverflow: (e) => `Warto\u{15B}\u{107} musi mie\u{107} warto\u{15B}\u{107} ${e.maxValue} lub wcze\u{15B}niejsz\u{105}.`,
	rangeReversed: "Data rozpoczęcia musi być wcześniejsza niż data zakończenia.",
	rangeUnderflow: (e) => `Warto\u{15B}\u{107} musi mie\u{107} warto\u{15B}\u{107} ${e.minValue} lub p\xf3\u{17A}niejsz\u{105}.`,
	unavailableDate: "Wybrana data jest niedostępna."
};
// node_modules/react-stately/dist/private/intl/datepicker/pt-BR.mjs
var Ts = {};
Ts = {
	rangeOverflow: (e) => `O valor deve ser ${e.maxValue} ou anterior.`,
	rangeReversed: "A data inicial deve ser anterior à data final.",
	rangeUnderflow: (e) => `O valor deve ser ${e.minValue} ou posterior.`,
	unavailableDate: "Data selecionada indisponível."
};
// node_modules/react-stately/dist/private/intl/datepicker/pt-PT.mjs
var Es = {};
Es = {
	rangeOverflow: (e) => `O valor tem de ser ${e.maxValue} ou anterior.`,
	rangeReversed: "A data de início deve ser anterior à data de fim.",
	rangeUnderflow: (e) => `O valor tem de ser ${e.minValue} ou posterior.`,
	unavailableDate: "Data selecionada indisponível."
};
// node_modules/react-stately/dist/private/intl/datepicker/ro-RO.mjs
var Ds = {};
Ds = {
	rangeOverflow: (e) => `Valoarea trebuie s\u{103} fie ${e.maxValue} sau anterioar\u{103}.`,
	rangeReversed: "Data de început trebuie să fie anterioară datei de sfârșit.",
	rangeUnderflow: (e) => `Valoarea trebuie s\u{103} fie ${e.minValue} sau ulterioar\u{103}.`,
	unavailableDate: "Data selectată nu este disponibilă."
};
// node_modules/react-stately/dist/private/intl/datepicker/ru-RU.mjs
var Os = {};
Os = {
	rangeOverflow: (e) => `\u{417}\u{43D}\u{430}\u{447}\u{435}\u{43D}\u{438}\u{435} \u{434}\u{43E}\u{43B}\u{436}\u{43D}\u{43E} \u{431}\u{44B}\u{442}\u{44C} \u{43D}\u{435} \u{43F}\u{43E}\u{437}\u{436}\u{435} ${e.maxValue}.`,
	rangeReversed: "Дата начала должна предшествовать дате окончания.",
	rangeUnderflow: (e) => `\u{417}\u{43D}\u{430}\u{447}\u{435}\u{43D}\u{438}\u{435} \u{434}\u{43E}\u{43B}\u{436}\u{43D}\u{43E} \u{431}\u{44B}\u{442}\u{44C} \u{43D}\u{435} \u{440}\u{430}\u{43D}\u{44C}\u{448}\u{435} ${e.minValue}.`,
	unavailableDate: "Выбранная дата недоступна."
};
// node_modules/react-stately/dist/private/intl/datepicker/sk-SK.mjs
var ks = {};
ks = {
	rangeOverflow: (e) => `Hodnota mus\xed by\u{165} ${e.maxValue} alebo skor\u{161}ia.`,
	rangeReversed: "Dátum začiatku musí byť skorší ako dátum konca.",
	rangeUnderflow: (e) => `Hodnota mus\xed by\u{165} ${e.minValue} alebo neskor\u{161}ia.`,
	unavailableDate: "Vybratý dátum je nedostupný."
};
// node_modules/react-stately/dist/private/intl/datepicker/sl-SI.mjs
var As = {};
As = {
	rangeOverflow: (e) => `Vrednost mora biti ${e.maxValue} ali starej\u{161}a.`,
	rangeReversed: "Začetni datum mora biti pred končnim datumom.",
	rangeUnderflow: (e) => `Vrednost mora biti ${e.minValue} ali novej\u{161}a.`,
	unavailableDate: "Izbrani datum ni na voljo."
};
// node_modules/react-stately/dist/private/intl/datepicker/sr-SP.mjs
var js = {};
js = {
	rangeOverflow: (e) => `Vrednost mora da bude ${e.maxValue} ili starija.`,
	rangeReversed: "Datum početka mora biti pre datuma završetka.",
	rangeUnderflow: (e) => `Vrednost mora da bude ${e.minValue} ili novija.`,
	unavailableDate: "Izabrani datum nije dostupan."
};
// node_modules/react-stately/dist/private/intl/datepicker/sv-SE.mjs
var Ms = {};
Ms = {
	rangeOverflow: (e) => `V\xe4rdet m\xe5ste vara ${e.maxValue} eller tidigare.`,
	rangeReversed: "Startdatumet måste vara före slutdatumet.",
	rangeUnderflow: (e) => `V\xe4rdet m\xe5ste vara ${e.minValue} eller senare.`,
	unavailableDate: "Det valda datumet är inte tillgängligt."
};
// node_modules/react-stately/dist/private/intl/datepicker/tr-TR.mjs
var Ns = {};
Ns = {
	rangeOverflow: (e) => `De\u{11F}er, ${e.maxValue} veya \xf6ncesi olmal\u{131}d\u{131}r.`,
	rangeReversed: "Başlangıç tarihi bitiş tarihinden önce olmalıdır.",
	rangeUnderflow: (e) => `De\u{11F}er, ${e.minValue} veya sonras\u{131} olmal\u{131}d\u{131}r.`,
	unavailableDate: "Seçilen tarih kullanılamıyor."
};
// node_modules/react-stately/dist/private/intl/datepicker/uk-UA.mjs
var Ps = {};
Ps = {
	rangeOverflow: (e) => `\u{417}\u{43D}\u{430}\u{447}\u{435}\u{43D}\u{43D}\u{44F} \u{43C}\u{430}\u{454} \u{431}\u{443}\u{442}\u{438} \u{43D}\u{435} \u{43F}\u{456}\u{437}\u{43D}\u{456}\u{448}\u{435} ${e.maxValue}.`,
	rangeReversed: "Дата початку має передувати даті завершення.",
	rangeUnderflow: (e) => `\u{417}\u{43D}\u{430}\u{447}\u{435}\u{43D}\u{43D}\u{44F} \u{43C}\u{430}\u{454} \u{431}\u{443}\u{442}\u{438} \u{43D}\u{435} \u{440}\u{430}\u{43D}\u{456}\u{448}\u{435} ${e.minValue}.`,
	unavailableDate: "Вибрана дата недоступна."
};
// node_modules/react-stately/dist/private/intl/datepicker/zh-CN.mjs
var Fs = {};
Fs = {
	rangeOverflow: (e) => `\u{503C}\u{5FC5}\u{987B}\u{662F} ${e.maxValue} \u{6216}\u{66F4}\u{65E9}\u{65E5}\u{671F}\u{3002}`,
	rangeReversed: "开始日期必须早于结束日期。",
	rangeUnderflow: (e) => `\u{503C}\u{5FC5}\u{987B}\u{662F} ${e.minValue} \u{6216}\u{66F4}\u{665A}\u{65E5}\u{671F}\u{3002}`,
	unavailableDate: "所选日期不可用。"
};
// node_modules/react-stately/dist/private/intl/datepicker/zh-TW.mjs
var Is = {};
Is = {
	rangeOverflow: (e) => `\u{503C}\u{5FC5}\u{9808}\u{662F} ${e.maxValue} \u{6216}\u{66F4}\u{65E9}\u{3002}`,
	rangeReversed: "開始日期必須在結束日期之前。",
	rangeUnderflow: (e) => `\u{503C}\u{5FC5}\u{9808}\u{662F} ${e.minValue} \u{6216}\u{66F4}\u{665A}\u{3002}`,
	unavailableDate: "所選日期無法使用。"
};
// node_modules/react-stately/dist/private/datepicker/intlStrings.mjs
var Ls = {};
Ls = {
	"ar-AE": rs,
	"bg-BG": is,
	"cs-CZ": as,
	"da-DK": os,
	"de-DE": ss,
	"el-GR": cs,
	"en-US": ls,
	"es-ES": us,
	"et-EE": ds,
	"fi-FI": fs,
	"fr-FR": ps,
	"he-IL": ms,
	"hr-HR": hs,
	"hu-HU": gs,
	"it-IT": _s,
	"ja-JP": vs,
	"ko-KR": ys,
	"lt-LT": bs,
	"lv-LV": xs,
	"nb-NO": Ss,
	"nl-NL": Cs,
	"pl-PL": ws,
	"pt-BR": Ts,
	"pt-PT": Es,
	"ro-RO": Ds,
	"ru-RU": Os,
	"sk-SK": ks,
	"sl-SI": As,
	"sr-SP": js,
	"sv-SE": Ms,
	"tr-TR": Ns,
	"uk-UA": Ps,
	"zh-CN": Fs,
	"zh-TW": Is
};
// node_modules/react-stately/dist/private/datepicker/utils.mjs
function Rs(e) {
	return e && e.__esModule ? e.default : e;
}
var zs = new he(Rs(Ls));
function Bs() {
	let e = typeof navigator < "u" && (navigator.language || navigator.userLanguage) || "en-US";
	try {
		Intl.DateTimeFormat.supportedLocalesOf([e]);
	} catch {
		e = "en-US";
	}
	return e;
}
function Vs(e, t, n, i, a) {
	let o = e != null && n != null && e.compare(n) > 0, s = e != null && t != null && e.compare(t) < 0, c = e != null && i?.(e) || !1, l = o || s || c, u = [];
	if (l) {
		let e = Bs(), i = he.getGlobalDictionaryForPackage("@react-stately/datepicker") || zs, l = new be(e, i), d = new r(e, Ws({}, a)), f = d.resolvedOptions().timeZone;
		s && t != null && u.push(l.format("rangeUnderflow", { minValue: d.format(t.toDate(f)) })), o && n != null && u.push(l.format("rangeOverflow", { maxValue: d.format(n.toDate(f)) })), c && u.push(l.format("unavailableDate"));
	}
	return {
		isInvalid: l,
		validationErrors: u,
		validationDetails: {
			badInput: c,
			customError: !1,
			patternMismatch: !1,
			rangeOverflow: o,
			rangeUnderflow: s,
			stepMismatch: !1,
			tooLong: !1,
			tooShort: !1,
			typeMismatch: !1,
			valueMissing: !1,
			valid: !l
		}
	};
}
var Hs = {
	year: "numeric",
	month: "numeric",
	day: "numeric",
	hour: "numeric",
	minute: "2-digit",
	second: "2-digit"
}, Us = {
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit"
};
function Ws(e, t) {
	e = {
		...t.shouldForceLeadingZeros ? Us : Hs,
		...e
	};
	let n = t.granularity || "minute", r = Object.keys(e), i = r.indexOf(t.maxGranularity ?? "year");
	i < 0 && (i = 0);
	let a = r.indexOf(n);
	if (a < 0 && (a = 2), i > a) throw Error("maxGranularity must be greater than granularity");
	let o = r.slice(i, a + 1).reduce((t, n) => (t[n] = e[n], t), {});
	return t.hourCycle != null && (o.hour12 = t.hourCycle === 12), o.timeZone = t.timeZone || "UTC", (n === "hour" || n === "minute" || n === "second") && t.timeZone && !t.hideTimeZone && (o.timeZoneName = "short"), t.showEra && i === 0 && (o.era = "short"), o;
}
function Gs(e, t) {
	if (e === null) return null;
	if (e) return ke(e, t);
}
function Ks(e, t, n, r) {
	if (e) return Gs(e, n);
	let i = ke(ge(r ?? _e()).set({
		hour: 0,
		minute: 0,
		second: 0,
		millisecond: 0
	}), n);
	return t === "year" || t === "month" || t === "day" ? De(i) : r ? i : Oe(i);
}
function qs(e, t) {
	let n = e && "timeZone" in e ? e.timeZone : void 0, r = e && "minute" in e ? "minute" : "day";
	if (e && t && !(t in e)) throw Error("Invalid granularity " + t + " for value " + e.toString());
	let [i, a] = (0, Z.useState)([r, n]);
	e && (i[0] !== r || i[1] !== n) && a([r, n]), t ||= e ? r : i[0];
	let o = e ? n : i[1];
	return [t, o];
}
// node_modules/react-stately/dist/private/datepicker/placeholders.mjs
var Js = new he({
	ach: {
		year: "mwaka",
		month: "dwe",
		day: "nino"
	},
	af: {
		year: "jjjj",
		month: "mm",
		day: "dd"
	},
	am: {
		year: "ዓዓዓዓ",
		month: "ሚሜ",
		day: "ቀቀ"
	},
	an: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	ar: {
		year: "سنة",
		month: "شهر",
		day: "يوم"
	},
	ast: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	az: {
		year: "iiii",
		month: "aa",
		day: "gg"
	},
	be: {
		year: "гггг",
		month: "мм",
		day: "дд"
	},
	bg: {
		year: "гггг",
		month: "мм",
		day: "дд"
	},
	bn: {
		year: "yyyy",
		month: "মিমি",
		day: "dd"
	},
	br: {
		year: "bbbb",
		month: "mm",
		day: "dd"
	},
	bs: {
		year: "gggg",
		month: "mm",
		day: "dd"
	},
	ca: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	cak: {
		year: "jjjj",
		month: "ii",
		day: "q'q'"
	},
	ckb: {
		year: "ساڵ",
		month: "مانگ",
		day: "ڕۆژ"
	},
	cs: {
		year: "rrrr",
		month: "mm",
		day: "dd"
	},
	cy: {
		year: "bbbb",
		month: "mm",
		day: "dd"
	},
	da: {
		year: "åååå",
		month: "mm",
		day: "dd"
	},
	de: {
		year: "jjjj",
		month: "mm",
		day: "tt"
	},
	dsb: {
		year: "llll",
		month: "mm",
		day: "źź"
	},
	el: {
		year: "εεεε",
		month: "μμ",
		day: "ηη"
	},
	en: {
		year: "yyyy",
		month: "mm",
		day: "dd"
	},
	eo: {
		year: "jjjj",
		month: "mm",
		day: "tt"
	},
	es: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	et: {
		year: "aaaa",
		month: "kk",
		day: "pp"
	},
	eu: {
		year: "uuuu",
		month: "hh",
		day: "ee"
	},
	fa: {
		year: "سال",
		month: "ماه",
		day: "روز"
	},
	ff: {
		year: "hhhh",
		month: "ll",
		day: "ññ"
	},
	fi: {
		year: "vvvv",
		month: "kk",
		day: "pp"
	},
	fr: {
		year: "aaaa",
		month: "mm",
		day: "jj"
	},
	fy: {
		year: "jjjj",
		month: "mm",
		day: "dd"
	},
	ga: {
		year: "bbbb",
		month: "mm",
		day: "ll"
	},
	gd: {
		year: "bbbb",
		month: "mm",
		day: "ll"
	},
	gl: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	he: {
		year: "שנה",
		month: "חודש",
		day: "יום"
	},
	hr: {
		year: "gggg",
		month: "mm",
		day: "dd"
	},
	hsb: {
		year: "llll",
		month: "mm",
		day: "dd"
	},
	hu: {
		year: "éééé",
		month: "hh",
		day: "nn"
	},
	ia: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	id: {
		year: "tttt",
		month: "bb",
		day: "hh"
	},
	is: {
		year: "áááá",
		month: "mm",
		day: "dd"
	},
	it: {
		year: "aaaa",
		month: "mm",
		day: "gg"
	},
	ja: {
		year: "年",
		month: "月",
		day: "日"
	},
	ka: {
		year: "წწწწ",
		month: "თთ",
		day: "რრ"
	},
	kk: {
		year: "жжжж",
		month: "аа",
		day: "кк"
	},
	kn: {
		year: "ವವವವ",
		month: "ಮಿಮೀ",
		day: "ದಿದಿ"
	},
	ko: {
		year: "연도",
		month: "월",
		day: "일"
	},
	lb: {
		year: "jjjj",
		month: "mm",
		day: "dd"
	},
	lo: {
		year: "ປປປປ",
		month: "ດດ",
		day: "ວວ"
	},
	lt: {
		year: "mmmm",
		month: "mm",
		day: "dd"
	},
	lv: {
		year: "gggg",
		month: "mm",
		day: "dd"
	},
	meh: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	ml: {
		year: "വർഷം",
		month: "മാസം",
		day: "തീയതി"
	},
	ms: {
		year: "tttt",
		month: "mm",
		day: "hh"
	},
	nb: {
		year: "åååå",
		month: "mm",
		day: "dd"
	},
	nl: {
		year: "jjjj",
		month: "mm",
		day: "dd"
	},
	nn: {
		year: "åååå",
		month: "mm",
		day: "dd"
	},
	no: {
		year: "åååå",
		month: "mm",
		day: "dd"
	},
	oc: {
		year: "aaaa",
		month: "mm",
		day: "jj"
	},
	pl: {
		year: "rrrr",
		month: "mm",
		day: "dd"
	},
	pt: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	rm: {
		year: "oooo",
		month: "mm",
		day: "dd"
	},
	ro: {
		year: "aaaa",
		month: "ll",
		day: "zz"
	},
	ru: {
		year: "гггг",
		month: "мм",
		day: "дд"
	},
	sc: {
		year: "aaaa",
		month: "mm",
		day: "dd"
	},
	scn: {
		year: "aaaa",
		month: "mm",
		day: "jj"
	},
	sk: {
		year: "rrrr",
		month: "mm",
		day: "dd"
	},
	sl: {
		year: "llll",
		month: "mm",
		day: "dd"
	},
	sr: {
		year: "гггг",
		month: "мм",
		day: "дд"
	},
	"sr-Latn": {
		year: "gggg",
		month: "mm",
		day: "dd"
	},
	sv: {
		year: "åååå",
		month: "mm",
		day: "dd"
	},
	szl: {
		year: "rrrr",
		month: "mm",
		day: "dd"
	},
	tg: {
		year: "сссс",
		month: "мм",
		day: "рр"
	},
	th: {
		year: "ปปปป",
		month: "ดด",
		day: "วว"
	},
	tr: {
		year: "yyyy",
		month: "aa",
		day: "gg"
	},
	uk: {
		year: "рррр",
		month: "мм",
		day: "дд"
	},
	"zh-CN": {
		year: "年",
		month: "月",
		day: "日"
	},
	"zh-TW": {
		year: "年",
		month: "月",
		day: "日"
	}
}, "en");
function Ys(e, t, n) {
	return e === "era" || e === "dayPeriod" ? t : e === "year" || e === "month" || e === "day" ? Js.getStringForLocale(e, n) : "––";
}
// node_modules/react-stately/dist/private/datepicker/IncompleteDate.mjs
var Xs = class e {
	constructor(e, t, n) {
		if (this.era = n?.era ?? null, this.calendar = e, this.year = n?.year ?? null, this.month = n?.month ?? null, this.day = n?.day ?? null, this.hour = n?.hour ?? null, this.hourCycle = t, this.dayPeriod = null, this.minute = n?.minute ?? null, this.second = n?.second ?? null, this.millisecond = n?.millisecond ?? null, this.offset = "offset" in (n ?? {}) ? n.offset : null, this.hour != null) {
			let [e, n] = Qs(this.hour, t);
			this.dayPeriod = e, this.hour = n;
		}
	}
	copy() {
		let t = new e(this.calendar, this.hourCycle);
		return t.era = this.era, t.year = this.year, t.month = this.month, t.day = this.day, t.hour = this.hour, t.dayPeriod = this.dayPeriod, t.minute = this.minute, t.second = this.second, t.millisecond = this.millisecond, t.offset = this.offset, t;
	}
	isComplete(e) {
		return e.every((e) => this[e] != null);
	}
	validate(e, t) {
		return t.every((t) => {
			if ((t === "hour" || t === "dayPeriod") && "hour" in e) {
				let [t, n] = Qs(e.hour, this.hourCycle);
				return this.dayPeriod === t && this.hour === n;
			}
			return this[t] === e[t];
		});
	}
	isCleared(e) {
		return e.every((e) => this[e] === null);
	}
	set(e, t, n) {
		let r = this.copy();
		return r[e] = t, e === "hour" && r.dayPeriod == null && "hour" in n && (r.dayPeriod = Qs(n.hour, this.hourCycle)[0]), e === "year" && r.era == null && (r.era = n.era), e !== "second" && e !== "literal" && e !== "timeZoneName" && (r.offset = null), r;
	}
	clear(e) {
		let t = this.copy();
		return t[e] = null, e === "year" && (t.era = null), t.offset = null, t;
	}
	cycle(e, t, n, r) {
		let i = this.copy();
		if (i[e] == null && e !== "dayPeriod" && e !== "era") {
			if (e === "hour" && "hour" in n) {
				let [e, t] = Qs(n.hour, this.hourCycle);
				i.dayPeriod = e, i.hour = t;
			} else i[e] = n[e];
			return e === "year" && i.era == null && (i.era = n.era), i;
		}
		switch (e) {
			case "era": {
				let e = this.calendar.getEras(), n = e.indexOf(i.era);
				n = Zs(n, t, 0, e.length - 1), i.era = e[n];
				break;
			}
			case "year": {
				let r = new d(this.calendar, this.era ?? n.era, this.year ?? n.year, this.month ?? 1, this.day ?? 1);
				r = r.cycle(e, t, { round: e === "year" }), i.era = r.era, i.year = r.year;
				break;
			}
			case "month":
				i.month = Zs(i.month ?? 1, t, 1, this.calendar.getMaximumMonthsInYear());
				break;
			case "day":
				i.day = Zs(i.day ?? 1, t, 1, this.calendar.getMaximumDaysInMonth());
				break;
			case "hour": {
				let e = r.some((e) => [
					"year",
					"month",
					"day"
				].includes(e));
				if ("timeZone" in n && (!e || i.year != null && i.month != null && i.day != null)) {
					let e = this.toValue(n);
					e = e.cycle("hour", t, {
						hourCycle: this.hourCycle === "h12" ? 12 : 24,
						round: !1
					});
					let [r, a] = Qs(e.hour, this.hourCycle);
					i.hour = a, i.dayPeriod = r, i.offset = e.offset;
				} else {
					let e = i.hour ?? 0, r = this.getSegmentLimits("hour");
					i.hour = Zs(e, t, r.minValue, r.maxValue), i.dayPeriod == null && "hour" in n && (i.dayPeriod = Qs(n.hour, this.hourCycle)[0]);
				}
				break;
			}
			case "dayPeriod":
				i.dayPeriod = Zs(i.dayPeriod ?? 0, t, 0, 1);
				break;
			case "minute":
				i.minute = Zs(i.minute ?? 0, t, 0, 59, !0);
				break;
			case "second": i.second = Zs(i.second ?? 0, t, 0, 59, !0);
		}
		return i;
	}
	toValue(e) {
		if ("hour" in e) {
			let t = this.hour;
			t == null ? (this.hourCycle === "h12" || this.hourCycle === "h11") && (t = this.dayPeriod === 1 ? 12 : 0) : t = $s(t, this.dayPeriod ?? 0, this.hourCycle);
			let n = e.set({
				era: this.era ?? e.era,
				year: this.year ?? e.year,
				month: this.month ?? e.month,
				day: this.day ?? e.day,
				hour: t ?? e.hour,
				minute: this.minute ?? e.minute,
				second: this.second ?? e.second,
				millisecond: this.millisecond ?? e.millisecond
			});
			return "offset" in n && this.offset != null && n.offset !== this.offset && (n = n.add({ milliseconds: n.offset - this.offset })), n;
		}
		return e.set({
			era: this.era ?? e.era,
			year: this.year ?? e.year,
			month: this.month ?? e.month,
			day: this.day ?? e.day
		});
	}
	getSegmentLimits(e) {
		switch (e) {
			case "era": {
				let e = this.calendar.getEras();
				return {
					value: this.era == null ? e.length - 1 : e.indexOf(this.era),
					minValue: 0,
					maxValue: e.length - 1
				};
			}
			case "year": return {
				value: this.year,
				minValue: 1,
				maxValue: 9999
			};
			case "month": return {
				value: this.month,
				minValue: 1,
				maxValue: this.calendar.getMaximumMonthsInYear()
			};
			case "day": return {
				value: this.day,
				minValue: 1,
				maxValue: this.calendar.getMaximumDaysInMonth()
			};
			case "dayPeriod": return {
				value: this.dayPeriod,
				minValue: 0,
				maxValue: 1
			};
			case "hour": {
				let e = 0, t = 23;
				return this.hourCycle === "h12" ? (e = 1, t = 12) : this.hourCycle === "h11" && (e = 0, t = 11), {
					value: this.hour,
					minValue: e,
					maxValue: t
				};
			}
			case "minute": return {
				value: this.minute,
				minValue: 0,
				maxValue: 59
			};
			case "second": return {
				value: this.second,
				minValue: 0,
				maxValue: 59
			};
		}
	}
};
function Zs(e, t, n, r, i = !1) {
	if (i) {
		e += Math.sign(t), e < n && (e = r);
		let i = Math.abs(t);
		e = t > 0 ? Math.ceil(e / i) * i : Math.floor(e / i) * i, e > r && (e = n);
	} else e += t, e < n ? e = r - (n - e - 1) : e > r && (e = n + (e - r - 1));
	return e;
}
function Qs(e, t) {
	let n = +(e >= 12);
	switch (t) {
		case "h11":
			e >= 12 && (e -= 12);
			break;
		case "h12":
			e === 0 ? e = 12 : e > 12 && (e -= 12);
			break;
		case "h23":
			n = null;
			break;
		case "h24": e += 1, n = null;
	}
	return [n, e];
}
function $s(e, t, n) {
	switch (n) {
		case "h11":
			t === 1 && (e += 12);
			break;
		case "h12":
			e === 12 && (e = 0), t === 1 && (e += 12);
			break;
		case "h24": --e;
	}
	return e;
}
// node_modules/react-stately/dist/private/datepicker/useDateFieldState.mjs
var ec = {
	year: !0,
	month: !0,
	day: !0,
	hour: !0,
	minute: !0,
	second: !0,
	dayPeriod: !0,
	era: !0
}, tc = {
	year: 5,
	month: 2,
	day: 7,
	hour: 2,
	minute: 15,
	second: 15
}, nc = {
	dayperiod: "dayPeriod",
	relatedYear: "year",
	yearName: "literal",
	unknown: "literal"
};
function rc(e) {
	let { locale: t, createCalendar: n, hideTimeZone: i, isDisabled: a = !1, isReadOnly: o = !1, isRequired: s = !1, minValue: c, maxValue: l, isDateUnavailable: u } = e, d = e.value || e.defaultValue || e.placeholderValue || null, [f, p] = qs(d, e.granularity), m = p || "UTC";
	if (d && !(f in d)) throw Error("Invalid granularity " + f + " for value " + d.toString());
	let [h, g] = (0, Z.useMemo)(() => {
		let i = new r(t, {
			dateStyle: "short",
			timeStyle: "short",
			hour12: e.hourCycle == null ? void 0 : e.hourCycle === 12
		}).resolvedOptions();
		return [n(i.calendar), i.hourCycle];
	}, [
		t,
		e.hourCycle,
		n
	]), [_, v] = x(e.value, e.defaultValue ?? null, e.onChange), [y] = (0, Z.useState)(_), b = (0, Z.useMemo)(() => Gs(_, h) ?? null, [_, h]), [S, C] = (0, Z.useState)(() => new Xs(h, g, b)), w = h.identifier === "gregory" && S.era === "BC", T = (0, Z.useMemo)(() => ({
		granularity: f,
		maxGranularity: e.maxGranularity ?? "year",
		timeZone: p,
		hideTimeZone: i,
		hourCycle: e.hourCycle,
		showEra: w,
		shouldForceLeadingZeros: e.shouldForceLeadingZeros
	}), [
		e.maxGranularity,
		f,
		e.hourCycle,
		e.shouldForceLeadingZeros,
		p,
		i,
		w
	]), E = (0, Z.useMemo)(() => Ws({}, T), [T]), D = (0, Z.useMemo)(() => new r(t, E), [t, E]), O = (0, Z.useMemo)(() => D.resolvedOptions(), [D]), k = (0, Z.useMemo)(() => Ks(e.placeholderValue, f, h, p), [
		e.placeholderValue,
		f,
		h,
		p
	]), A = (0, Z.useMemo)(() => {
		let t = g === "h11" || g === "h12", n = [
			"era",
			"year",
			"month",
			"day",
			"hour",
			...t ? ["dayPeriod"] : [],
			"minute",
			"second"
		], r = n.indexOf(e.maxGranularity || "era"), i = n.indexOf(f === "hour" && t ? "dayPeriod" : f);
		return n.slice(r, i + 1);
	}, [
		e.maxGranularity,
		f,
		g
	]), [ee, te] = (0, Z.useState)(b), [ne, re] = (0, Z.useState)(h), [ie, ae] = (0, Z.useState)(g);
	b === ee && g === ie && ye(h, ne) || (S = new Xs(h, g, b), te(b), re(h), ae(g), C(S));
	let oe = (t) => {
		if (!(e.isDisabled || e.isReadOnly)) {
			if (t == null || t instanceof Xs && t.isCleared(A)) C(new Xs(h, g, b)), v(null);
			else if (!(t instanceof Xs)) t = ke(t, d?.calendar || new me()), C(new Xs(h, g, b)), v(t);
			else {
				if (t.isComplete(A)) {
					let e = t.toValue(b ?? k);
					if (t.validate(e, A)) {
						let t = ke(e, d?.calendar || new me());
						if (!_ || t.compare(_) !== 0) {
							C(new Xs(h, g, b)), v(t);
							return;
						}
					}
				}
				C(t);
			}
		}
	}, se = (0, Z.useMemo)(() => S.toValue(b ?? k).toDate(m), [
		S,
		m,
		b,
		k
	]), ce = (0, Z.useMemo)(() => ic(se, S, D, O, h, t, f), [
		se,
		D,
		O,
		S,
		h,
		t,
		f
	]), le = (e, t) => {
		oe(S.cycle(e, t, k, A));
	}, ue = (0, Z.useMemo)(() => Vs(_, c, l, u, T), [
		_,
		c,
		l,
		u,
		T
	]), de = ze({
		...e,
		value: _,
		builtinValidation: ue
	}), fe = de.displayValidation.isInvalid, pe = e.validationState || (fe ? "invalid" : null);
	return {
		...de,
		value: b,
		defaultValue: e.defaultValue ?? y,
		dateValue: se,
		calendar: h,
		setValue: oe,
		segments: ce,
		dateFormatter: D,
		validationState: pe,
		isInvalid: fe,
		granularity: f,
		maxGranularity: e.maxGranularity ?? "year",
		isDisabled: a,
		isReadOnly: o,
		isRequired: s,
		increment(e) {
			le(e, 1);
		},
		decrement(e) {
			le(e, -1);
		},
		incrementPage(e) {
			le(e, tc[e] || 1);
		},
		decrementPage(e) {
			le(e, -(tc[e] || 1));
		},
		incrementToMax(e) {
			let t = e === "hour" && g === "h12" ? 11 : S.getSegmentLimits(e).maxValue;
			oe(S.set(e, t, k));
		},
		decrementToMin(e) {
			let t = e === "hour" && g === "h12" ? 12 : S.getSegmentLimits(e).minValue;
			oe(S.set(e, t, k));
		},
		setSegment(e, t) {
			oe(S.set(e, t, k));
		},
		confirmPlaceholder() {
			if (!(e.isDisabled || e.isReadOnly) && S.isComplete(A)) {
				let e = S.toValue(b ?? k), t = ke(e, d?.calendar || new me());
				_ && t.compare(_) === 0 || v(t), C(new Xs(h, g, b));
			}
		},
		clearSegment(e) {
			let t = S;
			e !== "timeZoneName" && e !== "literal" && (t = S.clear(e)), oe(t);
		},
		formatValue(e) {
			if (!b) return "";
			let n = Ws(e, T);
			return new r(t, n).format(se);
		},
		getDateFormatter(e, t) {
			let n = Ws({}, {
				...T,
				...t
			});
			return new r(e, n);
		}
	};
}
function ic(e, t, n, r, i, o, s) {
	let c = [
		"hour",
		"minute",
		"second"
	], l = n.formatToParts(e), u = new a(o, { useGrouping: !1 }), d = new a(o, {
		useGrouping: !1,
		minimumIntegerDigits: 2
	});
	for (let e of l) if (e.type === "year" || e.type === "month" || e.type === "day" || e.type === "hour") {
		let n = t[e.type] ?? 0;
		e.value = r[e.type] === "2-digit" ? d.format(n) : u.format(n);
	}
	let f = [];
	for (let e of l) {
		let n = nc[e.type] || e.type, r = ec[n];
		n === "era" && i.getEras().length === 1 && (r = !1);
		let a = ec[n] && t[e.type] == null, l = ec[n] ? Ys(n, e.value, o) : null, u = {
			type: n,
			text: a ? l : e.value,
			...t.getSegmentLimits(n),
			isPlaceholder: a,
			placeholder: l,
			isEditable: r
		};
		n === "hour" ? (f.push({
			type: "literal",
			text: "⁦",
			isPlaceholder: !1,
			placeholder: "",
			isEditable: !1
		}), f.push(u), n === s && f.push({
			type: "literal",
			text: "⁩",
			isPlaceholder: !1,
			placeholder: "",
			isEditable: !1
		})) : c.includes(n) && n === s ? (f.push(u), f.push({
			type: "literal",
			text: "⁩",
			isPlaceholder: !1,
			placeholder: "",
			isEditable: !1
		})) : f.push(u);
	}
	return f;
}
// node_modules/react-stately/dist/private/datepicker/useTimeFieldState.mjs
function ac(e) {
	let { placeholderValue: t = new u(), minValue: n, maxValue: r, defaultValue: i, granularity: a, validate: o } = e, [s, c] = x(e.value, i ?? null, e.onChange), l = s || t, d = l && "day" in l ? l : void 0, f = i && "timeZone" in i ? i.timeZone : void 0, p = (0, Z.useMemo)(() => {
		let e = l && "timeZone" in l ? l.timeZone : void 0;
		return (e || f) && t ? Ee(oc(t), e || f) : oc(t);
	}, [
		t,
		l,
		f
	]), m = (0, Z.useMemo)(() => oc(n, d), [n, d]), h = (0, Z.useMemo)(() => oc(r, d), [r, d]), g = (0, Z.useMemo)(() => s && "day" in s ? Ae(s) : s, [s]), _ = (0, Z.useMemo)(() => s == null ? null : oc(s), [s]), v = (0, Z.useMemo)(() => i == null ? null : oc(i), [i]), y = (e) => {
		c(d || f ? e : e && Ae(e));
	};
	return {
		...rc({
			...e,
			value: _,
			defaultValue: v,
			minValue: m,
			maxValue: h,
			onChange: y,
			granularity: a || "minute",
			maxGranularity: "hour",
			placeholderValue: p ?? void 0,
			createCalendar: () => new me(),
			validate: (0, Z.useCallback)(() => o?.(s), [o, s])
		}),
		timeValue: g
	};
}
function oc(e, t = ve(_e())) {
	return e ? "day" in e ? e : Oe(t, e) : null;
}
// node_modules/react-aria-components/dist/private/DateField.mjs
var sc = /*#__PURE__*/ (0, Z.createContext)(null), cc = /*#__PURE__*/ (0, Z.createContext)(null), lc = /*#__PURE__*/ (0, Z.createContext)(null), uc = /*#__PURE__*/ (0, Z.createContext)(null), dc = /*#__PURE__*/ (0, Z.forwardRef)(function(e, t) {
	[e, t] = ne(e, t, cc);
	let { validationBehavior: n } = se(Ce) || {}, r = e.validationBehavior ?? n ?? "native", { locale: i } = m(), a = ac({
		...e,
		locale: i,
		validationBehavior: r
	}), s = (0, Z.useRef)(null), [c, l] = ie(!e["aria-label"] && !e["aria-labelledby"]), u = (0, Z.useRef)(null), { labelProps: d, fieldProps: f, inputProps: p, descriptionProps: h, errorMessageProps: g, ..._ } = Yo({
		...oe(e),
		label: l,
		inputRef: u,
		validationBehavior: r
	}, a, s), v = re({
		...e,
		values: {
			state: a,
			isInvalid: a.isInvalid,
			isDisabled: a.isDisabled,
			isReadOnly: a.isReadOnly,
			isRequired: e.isRequired || !1
		},
		defaultClassName: "react-aria-TimeField"
	}), y = pe(e, { global: !0 });
	return delete y.id, /*#__PURE__*/ Z.createElement(te, { values: [
		[uc, a],
		[b, {
			...f,
			ref: s,
			isInvalid: a.isInvalid,
			isDisabled: a.isDisabled
		}],
		[S, {
			...p,
			ref: u
		}],
		[w, {
			...d,
			ref: c,
			elementType: "span"
		}],
		[Le, { slots: {
			description: h,
			errorMessage: g
		} }],
		[o, _]
	] }, /*#__PURE__*/ Z.createElement(ae.div, {
		...y,
		...v,
		ref: t,
		slot: e.slot || void 0,
		"data-invalid": a.isInvalid || void 0,
		"data-disabled": a.isDisabled || void 0,
		"data-readonly": a.isReadOnly || void 0,
		"data-required": e.isRequired || void 0
	}));
}), fc = /*#__PURE__*/ (0, Z.forwardRef)(function(e, t) {
	let n = (0, Z.useContext)(lc), r = (0, Z.useContext)(uc);
	return n || r ? /*#__PURE__*/ Z.createElement(mc, {
		...e,
		ref: t
	}) : /*#__PURE__*/ Z.createElement(pc, {
		...e,
		ref: t
	});
}), pc = /*#__PURE__*/ (0, Z.forwardRef)((e, t) => {
	let [n, r] = ne({ slot: e.slot }, t, sc), { locale: i } = m(), a = rc({
		...n,
		locale: i,
		createCalendar: de
	}), o = (0, Z.useRef)(null), { fieldProps: s, inputProps: c } = Jo({
		...n,
		inputRef: o
	}, a, r);
	return /*#__PURE__*/ Z.createElement(te, { values: [
		[lc, a],
		[S, {
			...c,
			ref: o
		}],
		[b, {
			...s,
			ref: r,
			isInvalid: a.isInvalid,
			isDisabled: a.isDisabled
		}]
	] }, /*#__PURE__*/ Z.createElement(mc, e));
}), mc = /*#__PURE__*/ (0, Z.forwardRef)((e, t) => {
	let { className: n, children: r } = e, i = (0, Z.useContext)(lc), a = (0, Z.useContext)(uc), o = i ?? a;
	return /*#__PURE__*/ Z.createElement(Z.Fragment, null, /*#__PURE__*/ Z.createElement(y, {
		...e,
		ref: t,
		slot: e.slot || void 0,
		className: n ?? "react-aria-DateInput",
		isReadOnly: o.isReadOnly,
		isInvalid: o.isInvalid,
		isDisabled: o.isDisabled
	}, o.segments.map((e, t) => /*#__PURE__*/ (0, Z.cloneElement)(r(e), { key: t }))), /*#__PURE__*/ Z.createElement(C, { className: "" }));
}), hc = /*#__PURE__*/ (0, Z.forwardRef)(function({ segment: n, ...r }, i) {
	let a = (0, Z.useContext)(lc), o = (0, Z.useContext)(uc), s = a ?? o, c = e(i), { segmentProps: l } = $o(n, s, c), { focusProps: u, isFocused: d, isFocusVisible: f } = t(), { hoverProps: p, isHovered: m } = Ne({
		...r,
		isDisabled: s.isDisabled || n.type === "literal"
	}), h = re({
		...r,
		values: {
			...n,
			isReadOnly: s.isReadOnly,
			isInvalid: s.isInvalid,
			isDisabled: s.isDisabled,
			isHovered: m,
			isFocused: d,
			isFocusVisible: f
		},
		defaultChildren: n.text,
		defaultClassName: "react-aria-DateSegment"
	});
	return /*#__PURE__*/ Z.createElement(ae.span, {
		...xe(pe(r, { global: !0 }), l, u, p),
		...h,
		style: l.style,
		ref: c,
		"data-placeholder": n.isPlaceholder || void 0,
		"data-invalid": s.isInvalid || void 0,
		"data-readonly": s.isReadOnly || void 0,
		"data-disabled": s.isDisabled || void 0,
		"data-type": n.type,
		"data-hovered": m || void 0,
		"data-focused": d || void 0,
		"data-focus-visible": f || void 0
	});
});
// node_modules/recharts/es6/state/selectors/pieSelectors.js
function gc(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function _c(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? gc(Object(n), !0).forEach(function(t) {
			vc(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : gc(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function vc(e, t, n) {
	return (t = yc(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function yc(e) {
	var t = bc(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function bc(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var xc = xr([Wa, (e, t) => t], (e, t) => e.filter((e) => e.type === "pie").find((e) => e.id === t)), Sc = [], Cc = (e, t, n) => n?.length === 0 ? Sc : n, wc = xr([
	Yi,
	xc,
	Cc
], (e, t, n) => {
	var r = e.chartData;
	if (t != null) {
		var i = t?.data != null && t.data.length > 0 ? t.data : r;
		if (i && i.length || n == null || (i = n.map((e) => _c(_c({}, t.presentationProps), e.props))), i != null) return i;
	}
}), Tc = xr([
	wc,
	xc,
	Cc
], (e, t, n) => {
	if (e != null && t != null) return e.map((e, r) => {
		var i, a = ei(e, t.nameKey, t.name), o = Ni(n == null || (i = n[r]) == null ? void 0 : i.props).color ?? Ni(e).color ?? t.fill;
		return {
			value: $r(a, t.dataKey),
			dataKey: t.dataKey,
			color: o,
			payload: e,
			type: t.legendType
		};
	});
}), Ec = xr([
	wc,
	xc,
	Cc,
	Xi
], (e, t, n, r) => {
	if (t != null && e != null) return il({
		offset: r,
		pieSettings: t,
		displayedData: e,
		cells: n
	});
}), Dc = ["key"], Oc = [
	"onMouseEnter",
	"onClick",
	"onMouseLeave"
], kc = [
	"id",
	"graphicalItems",
	"explicitStyleProps",
	"pieFillObject"
], Ac = ["id"];
function jc() {
	return jc = Object.assign ? Object.assign.bind() : function(e) {
		for (var t = 1; t < arguments.length; t++) {
			var n = arguments[t];
			for (var r in n) ({}).hasOwnProperty.call(n, r) && (e[r] = n[r]);
		}
		return e;
	}, jc.apply(null, arguments);
}
function Mc(e, t) {
	if (e == null) return {};
	var n, r, i = Nc(e, t);
	if (Object.getOwnPropertySymbols) {
		var a = Object.getOwnPropertySymbols(e);
		for (r = 0; r < a.length; r++) n = a[r], t.indexOf(n) === -1 && {}.propertyIsEnumerable.call(e, n) && (i[n] = e[n]);
	}
	return i;
}
function Nc(e, t) {
	if (e == null) return {};
	var n = {};
	for (var r in e) if ({}.hasOwnProperty.call(e, r)) {
		if (t.indexOf(r) !== -1) continue;
		n[r] = e[r];
	}
	return n;
}
function Pc(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function Q(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? Pc(Object(n), !0).forEach(function(t) {
			Fc(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : Pc(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Fc(e, t, n) {
	return (t = Ic(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function Ic(e) {
	var t = Lc(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function Lc(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var Rc = /* @__PURE__ */ new Set([
	"cx",
	"cy",
	"r",
	"name"
]);
function zc(e) {
	var t = {};
	for (var n in e) Object.prototype.hasOwnProperty.call(e, n) && (n === "id" || ci(n) || (!di(n) || Rc.has(n)) && (t[n] = e[n]));
	return t;
}
var Bc = kn;
function Vc(e, t, n, r) {
	var i = n[t % n.length];
	if (i != null) {
		var a = typeof e == "object" && e ? Q(Q({}, e), {}, { fill: Ni(e).color }) : {}, o = Q(Q({}, Zr(r)), Zr(a)), s = ni(a) || ni(r);
		return {
			fill: s ? o.fill : i.fill,
			fillOpacity: o.fillOpacity ?? i.fillOpacity,
			stroke: s ? o.stroke : i.stroke,
			strokeOpacity: o.strokeOpacity ?? i.strokeOpacity,
			strokeWidth: o.strokeWidth ?? i.strokeWidth,
			strokeDasharray: o.strokeDasharray ?? i.strokeDasharray
		};
	}
}
function Hc(e) {
	return e.fill && e.fill !== "none" ? e.fill : e.stroke;
}
function Uc(e, t, n, r) {
	var i = Vc(e.payload, t, n, r);
	return i == null ? e : Q(Q(Q({}, e), i), {}, { tooltipPayload: e.tooltipPayload?.map((e) => Q(Q({}, e), {}, {
		color: Hc(i),
		fill: i.fill
	})) });
}
function Wc(e) {
	var t = (0, Z.useMemo)(() => zr(e.children, tt), [e.children]), n = Aa(), r = da((n) => Tc(n, e.id, t));
	if (r == null) return null;
	var i = r.map((r, i) => {
		var a, o = Q(Q({}, r.payload), t == null || (a = t[i]) == null ? void 0 : a.props), s = Yr(o, i, e.pieFillObject, n, ni(e.explicitStyleProps)), c = Vc(o, i, e.graphicalItems, e.explicitStyleProps);
		return c == null ? s == null ? r : Q(Q({}, r), {}, { fill: s }) : Q(Q({}, r), {}, {
			color: Hc(c),
			fill: s
		});
	});
	return /*#__PURE__*/ Z.createElement(Rn, { legendPayload: i });
}
function Gc(e) {
	if (e != null && typeof e != "boolean" && typeof e != "function") {
		if (/*#__PURE__*/ Z.isValidElement(e)) {
			var t = e.props?.fill;
			return typeof t == "string" ? t : void 0;
		}
		var n = e.fill;
		return typeof n == "string" ? n : void 0;
	}
}
var Kc = /*#__PURE__*/ Z.memo((e) => {
	var t = e.dataKey, n = e.nameKey, r = e.sectors, i = e.stroke, a = e.strokeWidth, o = e.fill, s = e.name, c = e.hide, l = e.tooltipType, u = e.formatter, d = e.id, f = Gc(e.activeShape), p = {
		dataDefinedOnItem: r.map((e) => {
			var t = e.tooltipPayload;
			return f == null || t == null ? t : t.map((e) => Q(Q({}, e), {}, {
				color: f,
				fill: f
			}));
		}),
		getPosition: (e) => r[Number(e)]?.tooltipPosition,
		settings: {
			stroke: i,
			strokeWidth: a,
			fill: o,
			dataKey: t,
			nameKey: n,
			name: $r(s, t),
			hide: c,
			type: l,
			color: o,
			unit: "",
			formatter: u,
			graphicalItemId: d
		}
	};
	return /*#__PURE__*/ Z.createElement(zn, { tooltipEntrySettings: p });
}), qc = (e, t) => e > t ? "start" : e < t ? "end" : "middle", Jc = (e, t, n) => Qr(typeof t == "function" ? t(e) : t, n, n * .8), Yc = (e, t, n) => {
	var r = t.top, i = t.left, a = t.width, o = t.height, s = e.maxRadius ?? Xr(a, o);
	return {
		cx: i + Qr(e.cx, a, a / 2),
		cy: r + Qr(e.cy, o, o / 2),
		innerRadius: Qr(e.innerRadius, s, 0),
		outerRadius: Jc(n, e.outerRadius, s),
		maxRadius: e.maxRadius ?? Math.sqrt(a * a + o * o) / 2
	};
}, Xc = (e, t) => bi(t - e) * Math.min(Math.abs(t - e), 360), Zc = (e, t) => {
	if (/*#__PURE__*/ Z.isValidElement(e)) return /*#__PURE__*/ Z.cloneElement(e, t);
	if (typeof e == "function") return e(t);
	var n = _r("recharts-pie-label-line", typeof e == "boolean" ? "" : e.className);
	t.key;
	var r = Mc(t, Dc);
	return /*#__PURE__*/ Z.createElement(vt, jc({}, r, {
		type: "linear",
		className: n
	}));
}, Qc = (e, t, n, r) => {
	if (/*#__PURE__*/ Z.isValidElement(e)) return /*#__PURE__*/ Z.cloneElement(e, t);
	var i = n;
	if (typeof e == "function" && (i = e(t), /*#__PURE__*/ Z.isValidElement(i))) return i;
	var a = _r("recharts-pie-label-text", Wr(e));
	return /*#__PURE__*/ Z.createElement(Qn, jc({}, t, {
		alignmentBaseline: "middle",
		className: a,
		background: r
	}), i);
};
function $c(e) {
	if (!(typeof e != "object" || !e || /*#__PURE__*/ Z.isValidElement(e) || "position" in e)) return e;
}
function el(e) {
	var t = e.sectors, n = e.props, r = e.showLabels, i = ma(), a = n.label, o = n.labelLine, s = n.dataKey;
	if (!r || !a || !t) return null;
	var c = ia(n), l = aa(a), u = $c(a), d = aa(o), f = typeof a == "object" && "offsetRadius" in a && typeof a.offsetRadius == "number" && a.offsetRadius || 20, p = t.map((e, t) => {
		var n = (e.startAngle + e.endAngle) / 2, r = Di(e.cx, e.cy, e.outerRadius + f, n), p = zc(e), m = Q(Q(Q(Q({}, c), p), {}, {
			fill: e.fill,
			stroke: "none"
		}, l), {}, {
			index: t,
			textAnchor: qc(r.x, e.cx)
		}, r), h = lr(i?.(t), {
			fill: u?.fill,
			style: u?.style ?? m.style,
			background: u?.background
		}, m.fill), g = Q(Q({}, m), h), _ = Q(Q(Q(Q({}, c), p), {}, {
			fill: "none",
			stroke: e.fill
		}, d), {}, {
			index: t,
			points: [Di(e.cx, e.cy, e.outerRadius, n), r],
			key: "line"
		});
		return /*#__PURE__*/ Z.createElement(tr, {
			zIndex: Ct.label,
			key: `label-${e.startAngle}-${e.endAngle}-${e.midAngle}-${t}`
		}, /*#__PURE__*/ Z.createElement(Jt, null, o && Zc(o, _), Qc(a, g, ei(e.payload, s, e.value), h.background)));
	});
	return /*#__PURE__*/ Z.createElement(Jt, { className: "recharts-pie-labels" }, p);
}
function tl(e) {
	var t = e.sectors, n = e.props, r = e.showLabels, i = n.label;
	return typeof i == "object" && i && "position" in i ? /*#__PURE__*/ Z.createElement(qt, { label: i }) : /*#__PURE__*/ Z.createElement(el, {
		sectors: t,
		props: n,
		showLabels: r
	});
}
function nl(e) {
	var t = e.sectors, n = e.activeShape, r = e.inactiveShape, i = e.allOtherPieProps, a = e.shape, o = e.id, s = e.animationElapsedTime, c = e.isAnimating, l = e.isEntrance, u = e.indexedActiveStyles, d = da(Ji), f = da(Ki), p = da(qi), m = i.onMouseEnter, h = i.onClick, g = i.onMouseLeave, _ = Mc(i, Oc), v = va(m, i.dataKey, o), y = ya(g), b = _a(h, i.dataKey, o);
	return t == null || t.length === 0 ? null : /*#__PURE__*/ Z.createElement(Z.Fragment, null, t.map((e, m) => {
		if (e?.startAngle === 0 && e?.endAngle === 0 && t.length !== 1) return null;
		var h = p == null || p === o, g = String(m) === d && (f == null || i.dataKey === f) && h, x = d ? r : null, S, C = !1;
		g && n ? S = n === !0 ? a : n : x == null ? S = a : (S = x, C = !0);
		var w = Q(Q({}, e), {}, {
			fill: i.sectorPaintFills?.[m] ?? e.fill,
			stroke: e.stroke,
			tabIndex: -1,
			index: m,
			isActive: g,
			animationElapsedTime: s,
			isAnimating: c,
			isEntrance: l,
			[bt]: m,
			[yt]: o
		}), T = g && !C ? Ur(S === Bc || S, u[m % u.length], e.payload) : void 0, E = T == null ? w : Q(Q({}, w), T);
		return /*#__PURE__*/ Z.createElement(Jt, jc({
			key: `sector-${e?.startAngle}-${e?.endAngle}-${e.midAngle}-${m}`,
			tabIndex: -1,
			className: "recharts-pie-sector"
		}, or(_, e, m), {
			onMouseEnter: v(e, m),
			onMouseLeave: y(e, m),
			onClick: b(e, m)
		}), /*#__PURE__*/ Z.createElement(Vn, {
			option: S,
			DefaultShape: Bc,
			shapeProps: E
		}));
	}));
}
function rl(e) {
	return ui(e) && e !== 0;
}
function il(e) {
	var t = e.pieSettings, n = e.displayedData, r = e.cells, i = e.offset, a = t.cornerRadius, o = t.startAngle, s = t.endAngle, c = t.dataKey, l = t.nameKey, u = t.tooltipType, d = Math.abs(t.minAngle), f = Xc(o, s), p = Math.abs(f), m = n.filter((e) => rl(ei(e, c, 0))).length, h = m <= 1 ? 0 : t.paddingAngle ?? 0, g = n.findIndex((e) => rl(ei(e, c, 0))), _ = (p >= 360 ? m : m - 1) * h, v = n.reduce((e, t) => {
		var n = ei(t, c, 0);
		return e + (ui(n) ? n : 0);
	}, 0), y = d > 0 && v > 0 && n.some((e) => {
		var t = ei(e, c, 0), n = (ui(t) ? t : 0) / v;
		return rl(t) && n * p < d;
	}) ? d : 0, b = p - m * y - _, x;
	if (v > 0) {
		var S;
		x = n.map((e, n) => {
			var s = ei(e, c, 0), d = ei(e, l, n), p = Yc(t, i, e), m = (ui(s) ? s : 0) / v, _, x = Q(Q({}, e), r && r[n] && r[n].props), C = Q({}, x);
			delete C.id;
			var w = Ni(x), T = w.color ?? t.fill, E = n > 0 && n === g, D = rl(s) && !E;
			_ = n ? S.endAngle + bi(f) * h * +!!D : o;
			var O = _ + bi(f) * ((rl(s) ? y : 0) + m * b), k = (_ + O) / 2, A = (p.innerRadius + p.outerRadius) / 2, ee = [{
				name: d,
				value: s,
				payload: x,
				dataKey: c,
				type: u,
				color: T,
				fill: T,
				graphicalItemId: t.id
			}], te = Di(p.cx, p.cy, A, k);
			return S = Q(Q(Q(Q(Q({}, t.presentationProps), {}, {
				percent: m,
				cornerRadius: typeof a == "string" ? parseFloat(a) : a,
				name: d,
				tooltipPayload: ee,
				midAngle: k,
				middleRadius: A,
				tooltipPosition: te
			}, C), w.fillObject == null ? void 0 : { fill: T }), p), {}, {
				value: s,
				dataKey: c,
				startAngle: _,
				endAngle: O,
				payload: x,
				paddingAngle: D ? bi(f) * h : 0
			}), S;
		});
	}
	return x;
}
function al(e) {
	var t = e.showLabels, n = e.sectors, r = e.children, i = (0, Z.useMemo)(() => !t || !n ? [] : n.map((e) => ({
		value: e.value,
		payload: e.payload,
		clockWise: !1,
		parentViewBox: void 0,
		viewBox: {
			cx: e.cx,
			cy: e.cy,
			innerRadius: e.innerRadius,
			outerRadius: e.outerRadius,
			startAngle: e.startAngle,
			endAngle: e.endAngle,
			clockWise: !1
		},
		fill: e.fill
	})), [n, t]);
	return /*#__PURE__*/ Z.createElement(dn, { value: t ? i : void 0 }, r);
}
var ol = (e, t) => {
	if (e == null) return [];
	var n = [], r = e.find((e) => e.status !== "removed"), i = r ? r.next.startAngle : 0;
	return e.forEach((e, r) => {
		if (e.status !== "removed") {
			if (e.status === "matched") {
				var a = r > 0 ? si(Hr(e.prev, "paddingAngle", 0), Hr(e.next, "paddingAngle", 0), t) : 0, o = si(e.prev.endAngle - e.prev.startAngle, e.next.endAngle - e.next.startAngle, t), s = Q(Q({}, e.next), {}, {
					startAngle: i + a,
					endAngle: i + o + a
				});
				n.push(s), i = s.endAngle;
			} else {
				var c = r > 0 ? Hr(e.next, "paddingAngle", 0) : 0, l = si(0, e.next.endAngle - e.next.startAngle, t), u = Q(Q({}, e.next), {}, {
					startAngle: i + c,
					endAngle: i + l + c
				});
				n.push(u), i = u.endAngle;
			}
		}
	}), n;
};
function sl(e) {
	var t = e.props, n = e.previousSectorsRef, r = e.id, i = e.graphicalItems, a = e.indexedActiveStyles, o = t.sectors, s = t.activeShape, c = t.inactiveShape, l = t.animationInterpolateFn, u = ha(i), d = ua(t.onAnimationStart, t.onAnimationEnd), f = d.isAnimating, p = d.handleAnimationStart, m = d.handleAnimationEnd, h = Ca();
	if (h == null) return null;
	var g = o[0];
	return /*#__PURE__*/ Z.createElement(St, { value: u }, /*#__PURE__*/ Z.createElement(xt, { value: Rr }, /*#__PURE__*/ Z.createElement(al, {
		showLabels: !f,
		sectors: o
	}, /*#__PURE__*/ Z.createElement(qe, {
		animationInput: t,
		animationIdPrefix: "recharts-pie-",
		items: o,
		previousItemsRef: n,
		isAnimationActive: t.isAnimationActive,
		animationBegin: t.animationBegin,
		animationDuration: t.animationDuration,
		animationEasing: t.animationEasing,
		onAnimationStart: p,
		onAnimationEnd: m,
		animationInterpolateFn: l,
		animationMatchBy: t.animationMatchBy,
		layout: h
	}, (e, n, i) => /*#__PURE__*/ Z.createElement(Jt, null, /*#__PURE__*/ Z.createElement(nl, {
		sectors: e,
		activeShape: s,
		inactiveShape: c,
		allOtherPieProps: t,
		shape: t.shape,
		id: r,
		indexedActiveStyles: a,
		animationElapsedTime: n,
		isAnimating: f || n < 1,
		isEntrance: i
	}))), /*#__PURE__*/ Z.createElement(tl, {
		showLabels: !f,
		sectors: o,
		props: t
	}), /*#__PURE__*/ Z.createElement(un, {
		cx: g?.cx ?? 0,
		cy: g?.cy ?? 0,
		innerRadius: g?.innerRadius ?? 0,
		outerRadius: g?.outerRadius ?? 0,
		startAngle: t.startAngle,
		endAngle: t.endAngle,
		clockWise: !1
	}, t.children))));
}
var cl = {
	animationBegin: 400,
	animationDuration: 1500,
	animationEasing: "ease",
	animationInterpolateFn: ol,
	animationMatchBy: yi,
	cx: "50%",
	cy: "50%",
	dataKey: "value",
	endAngle: 360,
	fill: "#808080",
	hide: !1,
	innerRadius: 0,
	isAnimationActive: "auto",
	label: !1,
	labelLine: !0,
	legendType: "rect",
	minAngle: 0,
	nameKey: "name",
	outerRadius: "80%",
	paddingAngle: 0,
	rootTabIndex: 0,
	shape: Bc,
	startAngle: 0,
	stroke: "#fff",
	zIndex: Ct.area
};
function ll(e) {
	var t = e.id, n = e.graphicalItems, r = e.explicitStyleProps, i = e.pieFillObject, a = Mc(e, kc), o = e.hide, s = e.className, c = e.rootTabIndex, l = Aa(), u = (0, Z.useMemo)(() => zr(e.children, tt), [e.children]), d = ni(r), f = (0, Z.useMemo)(() => n.map((e) => d ? Na(e.active) : e.active), [n, d]), p = da((e) => Ec(e, t, u)), m = (0, Z.useRef)(null), h = _r("recharts-pie", s);
	if (o || p == null) return m.current = null, /*#__PURE__*/ Z.createElement(Jt, {
		tabIndex: c,
		className: h
	});
	var g = p.map((e, t) => Uc(e, t, n, r)), _ = g.map((e, t) => Yr(e.payload, t, i, l, d)), v = _.map((e, n) => e == null ? void 0 : Jr(qr(t, n))), y = n.length > 0;
	return /*#__PURE__*/ Z.createElement(tr, { zIndex: e.zIndex }, /*#__PURE__*/ Z.createElement(Kc, {
		dataKey: e.dataKey,
		nameKey: e.nameKey,
		sectors: g,
		stroke: y ? r.stroke : e.stroke,
		strokeWidth: y ? r.strokeWidth : e.strokeWidth,
		fill: y ? r.fill : e.fill,
		name: e.name,
		hide: e.hide,
		tooltipType: e.tooltipType,
		formatter: e.formatter,
		id: t,
		activeShape: e.activeShape
	}), /*#__PURE__*/ Z.createElement(Jt, {
		tabIndex: c,
		className: h
	}, _.some((e) => e != null) && /*#__PURE__*/ Z.createElement("defs", null, _.map((e, n) => e == null ? null : /*#__PURE__*/ Z.createElement(zt, {
		key: n,
		id: qr(t, n),
		fillObject: e,
		color: g[n]?.fill
	}))), /*#__PURE__*/ Z.createElement(sl, {
		props: Q(Q({}, a), {}, {
			sectors: g,
			sectorPaintFills: v
		}),
		previousSectorsRef: m,
		id: t,
		graphicalItems: n,
		indexedActiveStyles: f
	})));
}
function ul(e) {
	var t = na(e.fill), n = t.color, r = t.fillObject, i = Q(Q({}, e), {}, { fill: n }), a = Bi(i, cl), o = fa((e) => ({ graphicalItems: e.graphicalItems }), {}, void 0), s = {
		fill: i.fill,
		fillOpacity: i.fillOpacity,
		stroke: i.stroke,
		strokeOpacity: i.strokeOpacity,
		strokeWidth: i.strokeWidth,
		strokeDasharray: i.strokeDasharray
	}, c = a.id, l = Mc(a, Ac), u = ia(l);
	return /*#__PURE__*/ Z.createElement(yn, {
		id: c,
		type: "pie"
	}, (e) => /*#__PURE__*/ Z.createElement(Z.Fragment, null, /*#__PURE__*/ Z.createElement(Ln, {
		type: "pie",
		id: e,
		data: l.data,
		dataKey: l.dataKey,
		hide: l.hide,
		angleAxisId: 0,
		radiusAxisId: 0,
		name: l.name,
		nameKey: l.nameKey,
		tooltipType: l.tooltipType,
		legendType: l.legendType,
		fill: l.fill,
		cx: l.cx,
		cy: l.cy,
		startAngle: l.startAngle,
		endAngle: l.endAngle,
		paddingAngle: l.paddingAngle,
		minAngle: l.minAngle,
		innerRadius: l.innerRadius,
		outerRadius: l.outerRadius,
		cornerRadius: l.cornerRadius,
		presentationProps: u,
		maxRadius: a.maxRadius
	}), /*#__PURE__*/ Z.createElement(Wc, jc({}, l, {
		id: e,
		graphicalItems: Gr(o?.graphicalItems) ?? [],
		explicitStyleProps: s,
		pieFillObject: r
	})), /*#__PURE__*/ Z.createElement(ll, jc({}, l, {
		id: e,
		graphicalItems: Gr(o?.graphicalItems) ?? [],
		explicitStyleProps: s,
		pieFillObject: r
	}))));
}
var dl = ul;
dl.displayName = "Pie";
// node_modules/recharts/es6/chart/PieChart.js
function fl(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function pl(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? fl(Object(n), !0).forEach(function(t) {
			ml(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : fl(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function ml(e, t, n) {
	return (t = hl(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function hl(e) {
	var t = gl(e, "string");
	return typeof t == "symbol" ? t : t + "";
}
function gl(e, t) {
	if (typeof e != "object" || !e) return e;
	var n = e[Symbol.toPrimitive];
	if (n !== void 0) {
		var r = n.call(e, t || "default");
		if (typeof r != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
var _l = ["item"], vl = pl(pl({}, Ua), {}, {
	layout: "centric",
	startAngle: 0,
	endAngle: 360
}), yl = /*#__PURE__*/ (0, Z.forwardRef)((e, t) => {
	var n = Bi(e, vl);
	return /*#__PURE__*/ Z.createElement(Ha, {
		chartName: "PieChart",
		defaultTooltipEventType: "item",
		validateTooltipEventTypes: _l,
		tooltipPayloadSearcher: ur,
		categoricalChartProps: n,
		ref: t
	});
}), bl = "input:not([type=\"hidden\"]), textarea, button[aria-haspopup=\"listbox\"]";
function xl() {
	let [e, t] = (0, Z.useState)({});
	return {
		errors: e,
		clear() {
			t({});
		},
		update(e, n) {
			t((t) => t[e] === n ? t : {
				...t,
				[e]: n
			});
		},
		check(e, n) {
			t(n);
			let r = Object.keys(n).filter((e) => n[e]);
			return !r.length || (requestAnimationFrame(() => {
				let t = [...e?.querySelectorAll("[data-settings-field]") ?? []].filter((e) => r.includes(e.dataset.settingsField ?? "")).map((e) => e.querySelector(bl)).filter((e) => !(!e || e.matches(":disabled")));
				t[0]?.focus();
				let n = t.map((e) => e.closest("[data-input-size]>div") ?? e).filter((e) => getComputedStyle(e).animationName === "field-shake");
				for (let e of n) e.style.animationName = "none";
				n[0]?.offsetWidth;
				for (let e of n) e.style.removeProperty("animation-name");
			}), !1);
		}
	};
}
var Sl = (e) => e.trim().replace(/\/+$/, "");
function Cl(e) {
	let t = Sl(e);
	if (!t) return "";
	let n = t.includes("://") ? t : `http://${t}`, r = Array.from(t).some((e) => e.charCodeAt(0) < 32);
	if (!/^https?:\/\/[^/?#@\\\s]+\/?$/i.test(n) || r) return "errors.downloads.addressFormat";
	try {
		let e = new URL(n);
		if (!e.hostname) return "errors.downloads.addressFormat";
		if (e.port === "0" || /:$/.test(t)) return "errors.downloads.addressPortInvalid";
	} catch {
		return "errors.downloads.addressPortInvalidIpv6";
	}
	return "";
}
function wl(e) {
	let t = Sl(e);
	if (!t || Cl(t)) return !1;
	let { hostname: n } = new URL(t.includes("://") ? t : `http://${t}`);
	return n === "localhost" || n === "[::1]" || /^127\.\d+\.\d+\.\d+$/.test(n);
}
function Tl(e) {
	return "/" + e.trim().replaceAll("\\", "/").split("/").filter(Boolean).join("/");
}
function El(e) {
	if (!e.trim()) return !1;
	let t = Tl(e);
	return t === "/" || t.split("/").some((e) => e === "." || e === "..");
}
// src/react/pt/dispatch.tsx
var $ = Ri(), Dl = {
	legacy: "dispatchLegacy",
	v1: "dispatchV1",
	frozen: "dispatchFrozen"
}, Ol = {
	legacy: "dispatchConfirmRestore",
	v1: "dispatchConfirmCutover",
	frozen: "dispatchConfirmFreeze"
}, kl = (e) => K(e === "web" ? "dispatchWeb" : "dispatchBrowser");
function Al({ binding: e }) {
	let t = e.snapshot, n = [
		["dispatchLegacyIds", t.legacy_ids],
		["dispatchIntentIds", t.intent_ids],
		["dispatchAddedLegacy", t.added_legacy_ids],
		["dispatchAddedIntents", t.added_intent_ids],
		["dispatchUnresolved", t.unresolved_ids],
		["dispatchUnresolvedIntents", t.unresolved_intent_ids]
	];
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: dr,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
				K("dispatchActive"),
				" · ",
				K(Dl[e.owner])
			] }),
			/* @__PURE__ */ (0, $.jsxs)("span", {
				className: Ci,
				children: [
					K("dispatchGeneration"),
					" ",
					e.generation,
					" · ",
					K("dispatchRevision"),
					" ",
					e.revision,
					" · ",
					Er(e.cutover_at)
				]
			}),
			n.map(([e, t]) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				K(e),
				" · ",
				t?.length ? t.join(", ") : "—"
			] }, e))
		]
	});
}
function jl({ binding: e, scope: t, generation: n, description: r, busy: i, send: a }) {
	let [o, s] = (0, Z.useState)(), c = e?.owner === "frozen", l = e && (e.generation !== n || e.mapping_id !== t.mapping_id), u = !!e && !!(e.snapshot.unresolved_ids.length || e.snapshot.unresolved_intent_ids?.length), d = c && !l && !u;
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		e && /* @__PURE__ */ (0, $.jsx)(Al, { binding: e }),
		l && /* @__PURE__ */ (0, $.jsx)("p", { children: K("dispatchChanged") }),
		u && /* @__PURE__ */ (0, $.jsx)("p", { children: K("dispatchBlocked") }),
		o && (o === "frozen" || d) ? /* @__PURE__ */ (0, $.jsxs)("section", {
			className: dr,
			role: "alert",
			children: [
				/* @__PURE__ */ (0, $.jsx)("p", { children: K(o === "frozen" ? "dispatchFreezeHelp" : "dispatchVerify") }),
				/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
					r,
					" → ",
					K(Dl[o])
				] }),
				/* @__PURE__ */ (0, $.jsxs)("div", {
					className: Hi,
					children: [/* @__PURE__ */ (0, $.jsx)(j, {
						size: "small",
						disabled: i,
						onClick: () => {
							s(void 0), a(o);
						},
						children: K(Ol[o])
					}), /* @__PURE__ */ (0, $.jsx)(j, {
						size: "small",
						variant: "secondary",
						disabled: i,
						onClick: () => s(void 0),
						children: K("back")
					})]
				})
			]
		}) : /* @__PURE__ */ (0, $.jsxs)("div", {
			className: Hi,
			children: [/* @__PURE__ */ (0, $.jsx)(j, {
				size: "small",
				variant: "secondary",
				disabled: i,
				onClick: () => s("frozen"),
				children: K(c && !l ? "dispatchRefresh" : "dispatchFreeze")
			}), d && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(j, {
				size: "small",
				variant: "secondary",
				disabled: i,
				onClick: () => s("v1"),
				children: K("dispatchCutover")
			}), /* @__PURE__ */ (0, $.jsx)(j, {
				size: "small",
				variant: "secondary",
				disabled: i,
				onClick: () => s("legacy"),
				children: K("dispatchRestore")
			})] })]
		})
	] });
}
function Ml({ status: e }) {
	let t = Ta("dispatch/bindings", 15e3), n = la(), [r, i] = (0, Z.useState)("web"), [a, o] = (0, Z.useState)(e.libraries[0]?.id || ""), [s, c] = (0, Z.useState)(""), [l, u] = (0, Z.useState)(""), d = e.libraries.find((e) => e.id === a), f = (e) => t.data?.items.find((t) => t.provider === e && t.entry === r), p = e.downloaders.filter((e) => e.enabled && ["qbittorrent", "transmission"].includes(e.driver || "") && e.generation != null && e.mappings.some((e) => e.library_id === a) && t.data?.channels?.some((t) => t.library_id === a && t.provider === e.driver)), m = p.filter((e) => {
		let t = f(e.driver);
		return !t || t.library_id === a && t.downloader_id === e.id;
	}), h = m.find((e) => e.id === s) || (!s && m.length === 1 ? m[0] : void 0), g = h?.mappings.filter((e) => e.library_id === a) || [], _ = g.find((e) => e.id === l) || (!l && g.length === 1 ? g[0] : void 0), v = f(h?.driver), y = v && (v.library_id !== a || v.downloader_id !== h?.id), b = d && h && _ && h.driver ? {
		library_id: a,
		entry: r,
		provider: h.driver,
		downloader_id: h.id,
		mapping_id: _.id
	} : void 0, x = t.isFetching || n.busy;
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)("p", {
			className: Ci,
			children: K("dispatchHelp")
		}),
		/* @__PURE__ */ (0, $.jsxs)("div", {
			className: Lr,
			children: [
				/* @__PURE__ */ (0, $.jsx)(dt, {
					name: "library",
					options: e.libraries,
					value: a,
					disabled: n.busy,
					select: (e) => {
						o(e), c(""), u("");
					}
				}),
				/* @__PURE__ */ (0, $.jsx)(dt, {
					name: "dispatchScope",
					value: r,
					disabled: n.busy,
					select: i,
					options: ["web", "browser"].map((e) => ({
						id: e,
						label: kl(e)
					}))
				}),
				/* @__PURE__ */ (0, $.jsx)(dt, {
					name: "client",
					options: m,
					value: h?.id || "",
					disabled: n.busy,
					select: (e) => {
						c(e), u("");
					}
				}),
				/* @__PURE__ */ (0, $.jsx)(dt, {
					name: "mapping",
					options: g,
					value: _?.id || "",
					disabled: n.busy,
					select: u
				})
			]
		}),
		t.data && !p.length && /* @__PURE__ */ (0, $.jsx)("p", { children: K("dispatchNoChannel") }),
		/* @__PURE__ */ (0, $.jsx)(fn, {
			error: t.error,
			retry: t.refetch
		}),
		/* @__PURE__ */ (0, $.jsx)(fn, { error: n.error }),
		(y || m.length < p.length) && /* @__PURE__ */ (0, $.jsx)("p", { children: K("dispatchConflict") }),
		t.data && !t.error && !y && b && h?.generation != null && /* @__PURE__ */ (0, $.jsx)(jl, {
			binding: v,
			scope: b,
			generation: h.generation,
			busy: x,
			send: (e) => n.run(async () => {
				b && !y && t.data && !t.error && await Pa("dispatch/switch", {
					...b,
					expected_revision: v?.revision ?? 0,
					owner: e
				});
			}),
			description: [
				d?.label,
				kl(r),
				gi(h.driver),
				h.label,
				_?.label
			].join(" · ")
		}, JSON.stringify([
			b,
			h.generation,
			v?.revision
		]))
	] });
}
function Nl({ status: e }) {
	let [t, n] = (0, Z.useState)(!1);
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		className: dr,
		children: [/* @__PURE__ */ (0, $.jsx)("div", {
			className: Hi,
			children: /* @__PURE__ */ (0, $.jsx)(j, {
				size: "small",
				variant: "secondary",
				"aria-expanded": t,
				onClick: () => n(!t),
				children: K(t ? "collapse" : "dispatchPanel")
			})
		}), t && /* @__PURE__ */ (0, $.jsx)(Ml, { status: e })]
	});
}
// src/react/pt/mappings.tsx
function Pl(e, t) {
	return e.filter((e) => e.kind === t).map((e) => ({
		id: e.root_id,
		label: e.label + " · " + gi(e.mount_state) + (e.available_bytes == null ? "" : " · " + Br(e.available_bytes))
	}));
}
function Fl({ clients: e }) {
	let t = xa("roots"), n = xa("mappings"), r = la(), [i, a] = (0, Z.useState)(""), [o, s] = (0, Z.useState)(""), [c, l] = (0, Z.useState)(""), [u, d] = (0, Z.useState)(""), [f, p] = (0, Z.useState)("index_in_place"), [m, h] = (0, Z.useState)(!1), [g, _] = (0, Z.useState)(!1), [v, y] = (0, Z.useState)(), b = e.find((e) => e.id === i) || (!i && e.length === 1 ? e[0] : void 0), x = Pl(t.data || [], "source"), S = Pl(t.data || [], "library"), C = o || (x.length === 1 ? x[0].id : ""), w = c || (S.length === 1 ? S[0].id : ""), T = b && u.trim() && n.data && x.some((e) => e.id === C) && S.some((e) => e.id === w), E = n.data?.filter((e) => e.downloader_id === b?.id && e.source_root_id === C && e.library_root_id === w).sort((e, t) => t.version - e.version)[0];
	(0, Z.useEffect)(() => {
		y(void 0), _(!1), h(!1);
	}, [
		b?.id,
		b?.revision,
		E?.mapping_id,
		E?.revision,
		C,
		w,
		u,
		f
	]);
	let D = f === "hardlink" ? ["hardlink", "ownership"] : ["write"], O = f === "hardlink" && m && g, k = v?.ok && v.probe_id && (f === "index_in_place" || g && D.every((e) => v.checks.some((t) => t.name === e && (t.state === "ok" || O && e === "ownership" && t.state === "unknown" && t.reason === "SAMPLE_REQUIRED"))));
	return (0, Z.useEffect)(() => {
		if (!v?.ok) return;
		let e = setTimeout(() => y(void 0), Math.max(0, Date.parse(v.expires_at) - Date.now()));
		return () => clearTimeout(e);
	}, [v]), /* @__PURE__ */ (0, $.jsxs)("section", {
		className: dr,
		children: [
			/* @__PURE__ */ (0, $.jsx)("strong", { children: K("paths") }),
			n.data?.filter((e) => e.active).map((t) => /* @__PURE__ */ (0, $.jsxs)("p", { children: [
				e.find((e) => e.id === t.downloader_id)?.label,
				" · ",
				t.remote_root,
				" → ",
				t.source_root_id,
				" · ",
				t.library_root_id,
				" · ",
				t.probe_result?.auto_hardlink ? K("autoHardlink") : gi(t.mode)
			] }, t.mapping_id)),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: Lr,
				children: [
					/* @__PURE__ */ (0, $.jsx)(dt, {
						name: "client",
						select: a,
						value: b?.id || "",
						options: e,
						disabled: r.busy
					}),
					/* @__PURE__ */ (0, $.jsx)(I, {
						label: K("remote"),
						name: "remote_root",
						value: u,
						onChange: d,
						isDisabled: r.busy,
						placeholder: b?.default_save_path
					}),
					/* @__PURE__ */ (0, $.jsx)(dt, {
						name: "sourceRoot",
						select: s,
						value: C,
						options: x,
						disabled: r.busy
					}),
					/* @__PURE__ */ (0, $.jsx)(dt, {
						name: "library",
						select: l,
						value: w,
						options: S,
						disabled: r.busy
					}),
					/* @__PURE__ */ (0, $.jsx)(dt, {
						name: "strategy",
						select: p,
						value: f,
						options: gr("index_in_place", "hardlink", "copy"),
						disabled: r.busy
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)("p", {
				className: Ci,
				children: [
					K(f === "index_in_place" ? "mappingHelp" : "probeHelp"),
					" ",
					E && K("newVersion")
				]
			}),
			f !== "index_in_place" && /* @__PURE__ */ (0, $.jsx)(lt, {
				isSelected: g,
				isDisabled: !T || r.busy,
				onChange: (e) => {
					y(void 0), _(e), h(!1);
				},
				children: K(f === "hardlink" ? "allowHardlink" : "allowCopy")
			}),
			f === "hardlink" && g && /* @__PURE__ */ (0, $.jsx)(lt, {
				isSelected: m,
				isDisabled: !T || r.busy,
				onChange: (e) => {
					y(void 0), h(e);
				},
				children: K("allowAutomaticLink")
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: Hi,
				children: [/* @__PURE__ */ (0, $.jsx)(j, {
					size: "small",
					variant: "secondary",
					disabled: r.busy || !T,
					onClick: () => r.run(async () => {
						y(void 0);
						let e = {
							downloader_id: b?.id,
							remote_root: u.trim(),
							source_root_id: C,
							library_root_id: w,
							mode: f,
							allow_test_files: g,
							...O ? { auto_hardlink: !0 } : {},
							...g ? { idempotency_key: Li() } : {}
						};
						y(g ? await Pa("mappings/probe", e) : await ja(We + "mappings/probe", e));
					}),
					children: K("probePath")
				}), /* @__PURE__ */ (0, $.jsx)(j, {
					size: "small",
					disabled: r.busy || !T || !k,
					onClick: () => r.run(async () => {
						y(void 0), k && v && Date.parse(v.expires_at) > Date.now() && (await Pa("mappings", {
							downloader_id: b?.id,
							probe_id: v.probe_id,
							mode: f,
							...O ? { auto_hardlink: !0 } : {},
							expected_revision: E?.revision
						}), d(""));
					}),
					children: K("savePath")
				})]
			}),
			v && /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-3 [overflow-wrap:anywhere]",
				role: "status",
				children: [
					v.checks.map((e) => /* @__PURE__ */ (0, $.jsxs)("span", { children: [
						gi(e.name),
						" · ",
						gi(e.state),
						" ",
						e.reason && (O && e.reason === "SAMPLE_REQUIRED" ? K("ownerDeferred") : gi(e.reason))
					] }, e.name)),
					v.sample && /* @__PURE__ */ (0, $.jsxs)("span", { children: [
						v.sample.remote_path,
						" → ",
						v.sample.source_path
					] }),
					v.expires_at && /* @__PURE__ */ (0, $.jsxs)("span", {
						className: "text-body-2-regular text-text-tertiary",
						children: [
							K("validUntil"),
							" ",
							Er(v.expires_at)
						]
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(fn, { error: r.error || t.error || n.error })
		]
	});
}
// src/react/pt/settings.tsx
var Il = (e) => e.split(/[,，\s]+/).filter(Boolean);
function Ll({ data: e }) {
	return e ? /* @__PURE__ */ (0, $.jsxs)("div", {
		className: Ci,
		role: "status",
		children: [
			/* @__PURE__ */ (0, $.jsxs)("p", { children: [
				gi(e.state),
				" ",
				e.reason && gi(e.reason),
				" ",
				e.app_version,
				" ",
				e.protocol,
				" ",
				e.default_save_path
			] }),
			/* @__PURE__ */ (0, $.jsx)("div", {
				className: Hi,
				children: Object.entries(e.capabilities || {}).map(([e, t]) => /* @__PURE__ */ (0, $.jsxs)("span", {
					title: Er(t.checked_at),
					children: [
						gi(e),
						" · ",
						gi(t.state),
						" ",
						t.reason && gi(t.reason)
					]
				}, e))
			}),
			e.risks?.map((e) => /* @__PURE__ */ (0, $.jsx)("p", { children: gi(e) }, e))
		]
	}) : null;
}
function Rl({ kind: e, saved: t, close: n }) {
	let r = e === "connections", [i, a] = (0, Z.useState)(t?.kind || t?.driver || (r ? "mteam" : "qbittorrent")), [o, s] = (0, Z.useState)(t?.uses || [i === "rss" ? "latest" : "search"]), [c, l] = (0, Z.useState)(t?.label || ""), [u, d] = (0, Z.useState)(t?.site_id || "mteam"), [f, p] = (0, Z.useState)(t ? "keep" : "normal"), [m, h] = (0, Z.useState)(""), [g, _] = (0, Z.useState)(""), [v, y] = (0, Z.useState)(""), [b, x] = (0, Z.useState)(t?.categories?.join(", ") || ""), [S, C] = (0, Z.useState)(""), [w, T] = (0, Z.useState)(""), [E, D] = (0, Z.useState)(t ? "keep" : "replace"), [O, k] = (0, Z.useState)(), A = la(), ee = i === "rss", te = i === "mteam", ne = E === "replace", re = c.trim() && (!r || u.trim() && o.some((e) => e !== "auto")) && (m.trim() || t && !ee || te || t && !ne) && (!t || !m.trim() || E !== "keep") && (!ne || ee || (r ? w || !t && !te : !t || S || w)), ie = () => ({
		label: c.trim(),
		...t ? {
			expected_revision: t.revision,
			secret_action: E
		} : {},
		...r ? {
			...t ? {} : {
				site_id: u.trim(),
				kind: i
			},
			uses: o,
			...m.trim() ? { endpoint_profile: m.trim() } : {},
			profile: {
				...te && f !== "keep" ? { mode: f } : {},
				...g.trim() ? { tracker_hosts: Il(g) } : {},
				...v.trim() ? { download_hosts: Il(v) } : {}
			},
			categories: Il(b),
			...ne && !ee ? { secret: { [te ? "x_api_key" : "api_key"]: w } } : {}
		} : {
			...t ? {} : {
				driver: i,
				mapping_ids: []
			},
			...m.trim() ? { endpoint: m.trim() } : {},
			...ne ? { auth: {
				username: S,
				password: w
			} } : {}
		}
	});
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: dr,
		onInput: () => k(void 0),
		children: [
			/* @__PURE__ */ (0, $.jsx)("strong", { children: K(t ? "edit" : r ? "addSite" : "addClient") }),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: Lr,
				children: [
					/* @__PURE__ */ (0, $.jsx)(dt, {
						name: "protocol",
						disabled: !!t || A.busy,
						value: i,
						options: r ? gr("mteam", "torznab", "rss") : gr("qbittorrent", "transmission"),
						select: (e) => {
							a(e), d(e), s([e === "rss" ? "latest" : "search"]), k(void 0), h(""), T(""), C("");
						}
					}),
					/* @__PURE__ */ (0, $.jsx)(I, {
						label: K("label"),
						value: c,
						onChange: l,
						isDisabled: A.busy
					}),
					r && /* @__PURE__ */ (0, $.jsx)(I, {
						label: K("siteId"),
						value: u,
						onChange: d,
						isDisabled: !!t || A.busy
					}),
					te && /* @__PURE__ */ (0, $.jsx)(dt, {
						name: "mode",
						value: f,
						disabled: A.busy,
						options: t ? gr("keep", "normal", "adult") : gr("normal", "adult"),
						select: (e) => {
							p(e), k(void 0);
						}
					}),
					t && /* @__PURE__ */ (0, $.jsx)(dt, {
						name: "credentials",
						value: E,
						options: gr("keep", "replace", "clear"),
						disabled: A.busy,
						select: (e) => {
							D(e), T(""), C(""), h("");
						}
					}),
					(!t || ne || !ee && E === "clear") && /* @__PURE__ */ (0, $.jsx)(I, {
						label: K(ee ? "feed" : "endpoint"),
						type: ee ? "password" : "text",
						placeholder: t ? K("unchanged") : te ? K("defaultMteam") : void 0,
						autoComplete: "off",
						value: m,
						onChange: h,
						isDisabled: A.busy
					}),
					!r && ne && /* @__PURE__ */ (0, $.jsx)(I, {
						label: K("user"),
						value: S,
						onChange: C,
						isDisabled: A.busy,
						autoComplete: "off"
					}),
					ne && !ee && /* @__PURE__ */ (0, $.jsx)(I, {
						label: K(r ? "apiKey" : "password"),
						type: "password",
						autoComplete: "new-password",
						value: w,
						onChange: T,
						isDisabled: A.busy
					}),
					r && /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						/* @__PURE__ */ (0, $.jsx)(I, {
							label: K("trackerHosts"),
							value: g,
							onChange: _,
							isDisabled: A.busy
						}),
						te && /* @__PURE__ */ (0, $.jsx)(I, {
							label: K("downloadHosts"),
							value: v,
							onChange: y,
							isDisabled: A.busy
						}),
						/* @__PURE__ */ (0, $.jsx)(I, {
							label: K("categories"),
							value: b,
							onChange: x,
							isDisabled: A.busy
						})
					] })
				]
			}),
			r && /* @__PURE__ */ (0, $.jsxs)("fieldset", {
				className: "flex min-w-0 flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, $.jsx)("legend", { children: K("uses") }),
					/* @__PURE__ */ (0, $.jsx)("div", {
						className: "flex min-w-0 flex-wrap items-center gap-2",
						children: (ee ? ["latest", "auto"] : [
							"search",
							"latest",
							"auto"
						]).map((e) => /* @__PURE__ */ (0, $.jsx)(lt, {
							isDisabled: A.busy,
							isSelected: o.includes(e),
							onChange: (t) => {
								k(void 0), s(t ? [...o, e] : o.filter((t) => t !== e));
							},
							children: K(e === "auto" ? "authorizeAuto" : e)
						}, e))
					}),
					/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-2-regular text-text-tertiary",
						children: K("sitePermissionHelp")
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)("p", {
				className: Ci,
				children: K(r ? "hostHelp" : "clientHelp")
			}),
			t && E !== "keep" && /* @__PURE__ */ (0, $.jsx)("p", { children: K("changedSecret") }),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: Hi,
				children: [
					!t && /* @__PURE__ */ (0, $.jsx)(j, {
						size: "small",
						variant: "secondary",
						disabled: A.busy || !re,
						onClick: () => A.run(async () => k(await ja("/api/v1/" + e + "/probe", ie()))),
						children: K("probe")
					}),
					/* @__PURE__ */ (0, $.jsx)(j, {
						size: "small",
						disabled: A.busy || !re || !t && !O?.ok,
						onClick: () => A.run(async () => {
							t ? await Pa(e + "/" + kr(t.id), ie(), "PATCH") : await Pa(e, ie()), n();
						}),
						children: K("save")
					}),
					t && /* @__PURE__ */ (0, $.jsx)(j, {
						size: "small",
						variant: "secondary",
						disabled: A.busy,
						onClick: n,
						children: K("back")
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(Ll, { data: O }),
			/* @__PURE__ */ (0, $.jsx)(fn, { error: A.error })
		]
	});
}
function zl({ item: e, kind: t }) {
	let [n, r] = (0, Z.useState)(!1), [i, a] = (0, Z.useState)(), o = la(), s = () => Pa(t + "/probe", { [t === "connections" ? "connection_id" : "downloader_id"]: e.id });
	return /* @__PURE__ */ (0, $.jsxs)("article", {
		className: dr,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("strong", { children: [
				e.label,
				" · ",
				gi(e.kind || e.driver),
				" · ",
				K(e.enabled ? "enabled" : "disabled")
			] }),
			/* @__PURE__ */ (0, $.jsx)("span", {
				className: Ci,
				children: K(e.secret_present ? "savedSecret" : "noSecret")
			}),
			/* @__PURE__ */ (0, $.jsx)(Ll, { data: i || e }),
			n ? /* @__PURE__ */ (0, $.jsx)(Rl, {
				kind: t,
				saved: e,
				close: () => {
					r(!1), a(void 0);
				}
			}) : /* @__PURE__ */ (0, $.jsxs)("div", {
				className: Hi,
				children: [
					/* @__PURE__ */ (0, $.jsx)(j, {
						size: "small",
						variant: "secondary",
						disabled: o.busy,
						onClick: () => o.run(async () => a(await s())),
						children: K("probe")
					}),
					/* @__PURE__ */ (0, $.jsx)(j, {
						size: "small",
						variant: "secondary",
						disabled: o.busy,
						onClick: () => r(!0),
						children: K("edit")
					}),
					/* @__PURE__ */ (0, $.jsx)(j, {
						size: "small",
						variant: "secondary",
						disabled: o.busy,
						onClick: () => o.run(async () => {
							let n = e.revision;
							if (!e.enabled) {
								let e = await s();
								if (a(e), !e.ok) return;
								n = e.revision;
							}
							await Pa(t + "/" + kr(e.id), {
								enabled: !e.enabled,
								expected_revision: n
							}, "PATCH");
						}),
						children: K(e.enabled ? "disable" : "enable")
					})
				]
			}),
			/* @__PURE__ */ (0, $.jsx)(fn, { error: o.error })
		]
	});
}
function Bl({ kind: e }) {
	let t = Ta("status", 15e3);
	return t.error ? /* @__PURE__ */ (0, $.jsx)(fn, {
		error: t.error,
		retry: t.refetch
	}) : t.data ? t.data.configurable && t.data.writable ? /* @__PURE__ */ (0, $.jsx)(Vl, {
		kind: e,
		status: t.data
	}) : /* @__PURE__ */ (0, $.jsx)("p", {
		className: Ci,
		children: K("permission")
	}) : null;
}
function Vl({ kind: e, status: t }) {
	let n = xa(e), [r, i] = (0, Z.useState)(0);
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		className: pr,
		children: [
			/* @__PURE__ */ (0, $.jsx)("h2", {
				className: "text-title-2-medium text-text-primary",
				children: K(e)
			}),
			/* @__PURE__ */ (0, $.jsx)(fn, {
				error: n.error,
				retry: n.refetch
			}),
			n.data?.map((t) => /* @__PURE__ */ (0, $.jsx)(zl, {
				item: t,
				kind: e
			}, t.id)),
			/* @__PURE__ */ (0, $.jsx)(Rl, {
				kind: e,
				close: () => i(r + 1)
			}, r),
			e === "downloaders" && /* @__PURE__ */ (0, $.jsx)(Nl, { status: t }),
			e === "downloaders" && n.data?.length ? /* @__PURE__ */ (0, $.jsx)(Fl, { clients: n.data }) : null
		]
	});
}
function Hl() {
	return /* @__PURE__ */ (0, $.jsx)(Bl, { kind: "connections" });
}
function Ul() {
	return /* @__PURE__ */ (0, $.jsx)(Bl, { kind: "downloaders" });
}
// src/react/settings/configuration-contents.tsx
function Wl({ entries: e }) {
	let t = e.filter((e) => !!e);
	return t.length ? /* @__PURE__ */ (0, $.jsx)(On, {
		inline: !0,
		label: J("settings:configurationPage.contents"),
		entries: t,
		children: t.map(({ id: e, content: t }) => /* @__PURE__ */ (0, $.jsx)("div", {
			id: e,
			className: "flex min-w-0 flex-col gap-6",
			children: t
		}, e))
	}) : null;
}
// src/react/settings/userscript-status.tsx
function Gl(e, t) {
	let n = e.split(".").map(Number), r = t.split(".").map(Number);
	for (let e = 0; e < 3; e++) if (n[e] !== r[e]) return n[e] > r[e];
	return !0;
}
function Kl(e, t, n) {
	if (typeof e == "string") return e;
	let r = n && e.paired, i = Gl(e.version, t.minimum_version);
	return t.version && !Gl(e.version, t.version) ? i ? "available" : "required" : !i || !e.canPair && !r ? "unsupported" : r ? "enabled" : e.paired ? "disabled" : "unpaired";
}
function ql({ enabled: e, release: t, probe: n, connect: r, connecting: i, disabled: a, recheck: o }) {
	let { frame: s, attempt: c, status: l } = n, { checked: u } = Ra(), d = (0, Z.useRef)(0), f = typeof l == "object", p = Kl(l, t, e), m = p === "unsupported" && !t.version ? "installedNoPairing" : p, h = p === "enabled", g = p === "required", _ = p === "available", v = l === "checking" ? "progress" : l === "missing" ? "neutral" : g || _ || !h ? "warning" : "success", y = J(l === "checking" ? "settings:userscriptStatus.checking" : l === "missing" ? "settings:mediaLibraries.dependencyMissing" : g ? "settings:userscriptStatus.updateRequired" : _ ? "settings:userscriptStatus.updateAvailable" : p === "unsupported" ? "settings:userscriptStatus.noPairing" : h ? "settings:userscriptStatus.connected" : "settings:userscriptStatus.unpaired");
	return (0, Z.useEffect)(() => {
		l !== "checking" && d.current !== c && (d.current = c, u(J("settings:userscriptStatus.checkResult", { result: y })));
	}, [
		c,
		u,
		y,
		l
	]), /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("iframe", {
		ref: s,
		title: J("settings:userscriptStatus.probeFrame"),
		hidden: !0,
		src: "/integrations/peach-userscript-bridge"
	}, c), /* @__PURE__ */ (0, $.jsxs)("div", {
		"aria-live": "polite",
		"data-userscript-status": "",
		className: mr({
			variant: "raised",
			bordered: "line",
			className: "flex flex-col gap-3"
		}),
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-medium text-text-primary",
					children: J("settings:userscriptStatus.title")
				}), /* @__PURE__ */ (0, $.jsx)(La, {
					tone: v,
					children: /* @__PURE__ */ (0, $.jsx)("span", {
						"data-copy-key": `userscript.${p}.status`,
						children: y
					})
				})]
			}),
			f ? /* @__PURE__ */ (0, $.jsxs)("p", {
				"data-copy-key": "userscript.installed.version",
				className: "text-body-regular text-text-secondary",
				children: [J("settings:userscriptStatus.installedVersion"), l.version]
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-regular text-text-secondary",
					children: J("settings:userscriptStatus.addFromBrowser")
				}), /* @__PURE__ */ (0, $.jsx)(Kn, {
					tone: e ? "success" : "neutral",
					children: /* @__PURE__ */ (0, $.jsx)("span", {
						"data-copy-key": `userscript.adding.${e ? "enabled" : "disabled"}`,
						children: J(e ? "settings:shared.enabled" : "settings:shared.notEnabled")
					})
				})]
			}),
			/* @__PURE__ */ (0, $.jsx)("p", {
				"data-copy-key": `userscript.${m}.message`,
				className: "text-caption-1-regular text-text-secondary",
				children: l === "checking" ? J("settings:userscriptStatus.checkingHelp") : l === "missing" ? J("settings:userscriptStatus.missingHelp") : g ? J("settings:userscriptStatus.updateRequiredHelp", { version: t.minimum_version }) : _ ? J("settings:userscriptStatus.updateAvailableHelp", { version: t.version }) : p === "unsupported" ? J(t.version ? "settings:userscriptStatus.noPairingHelp" : "settings:userscriptStatus.installedNoPairing") : l.paired ? J(e ? "settings:userscriptStatus.readyHelp" : "settings:userscriptStatus.addingDisabledHelp") : J("settings:userscriptStatus.pairHelp")
			}),
			t.version === null ? /* @__PURE__ */ (0, $.jsx)("p", {
				"data-copy-key": "userscript.publicVersion.unavailable",
				className: "text-caption-1-regular text-text-secondary",
				children: J("settings:userscriptStatus.publicUnavailable")
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					l === "missing" || g || _ ? /* @__PURE__ */ (0, $.jsx)(Xe, {
						"data-button-link": "",
						href: t.install_url,
						target: "_blank",
						rel: "noopener noreferrer",
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-copy-key": `userscript.${l === "missing" ? "install" : "update"}.action`,
							children: J(l === "missing" ? "settings:userscriptStatus.install" : "settings:userscriptStatus.update")
						})
					}) : null,
					p === "unpaired" || p === "disabled" ? /* @__PURE__ */ (0, $.jsx)(j, {
						type: "button",
						disabled: a,
						onClick: r,
						...U(i),
						children: J("settings:browserAdd.connect")
					}) : null,
					h && f && l.canPair ? /* @__PURE__ */ (0, $.jsx)(j, {
						type: "button",
						variant: "secondary",
						disabled: a,
						onClick: r,
						...U(i),
						children: J("settings:browserAdd.reconnect")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(j, {
						variant: "secondary",
						type: "button",
						disabled: i,
						...U(l === "checking"),
						onClick: o,
						children: J("settings:userscriptStatus.checkAgain")
					}),
					l === "missing" ? /* @__PURE__ */ (0, $.jsx)(Mt, {
						href: "https://www.tampermonkey.net/faq.php#Q209",
						children: J("settings:userscriptStatus.permissionGuide")
					}) : null
				]
			})
		]
	})] });
}
// src/react/settings/userscript-probe.ts
function Jl() {
	let e = (0, Z.useRef)(null), [t, n] = (0, Z.useState)(0), [r, i] = (0, Z.useState)("checking");
	return (0, Z.useEffect)(() => {
		let t = Mi(), n = !1, r = e.current, a, o = () => {
			n = !0, clearInterval(u), i("missing");
		}, s = () => {
			n || (clearTimeout(a), a = setTimeout(o, 3e3), c());
		}, c = () => e.current?.contentWindow?.postMessage({
			type: "peach-userscript:probe",
			nonce: t
		}, window.location.origin), l = (r) => {
			!n && r.source === e.current?.contentWindow && r.origin === window.location.origin && r.data?.type === "peach-userscript:ready" && r.data.nonce === t && r.data.protocol === 1 && typeof r.data.version == "string" && /^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(r.data.version) && typeof r.data.paired == "boolean" && (n = !0, clearInterval(u), clearTimeout(a), i({
				version: r.data.version,
				paired: r.data.paired,
				canPair: Array.isArray(r.data.capabilities) && r.data.capabilities.includes("pair")
			}));
		};
		window.addEventListener("message", l);
		let u = setInterval(c, 250);
		return a = setTimeout(o, 15e3), r?.addEventListener("load", s), r?.contentDocument?.readyState === "complete" && r.contentDocument.URL !== "about:blank" && s(), c(), () => {
			clearInterval(u), clearTimeout(a), r?.removeEventListener("load", s), window.removeEventListener("message", l);
		};
	}, [t]), {
		frame: e,
		attempt: t,
		status: r,
		retry: () => {
			r !== "checking" && (i("checking"), n((e) => e + 1));
		},
		exchange: (t, n, i, a) => {
			let o = e.current?.contentWindow;
			if (!o || typeof r != "object" || !r.canPair || a.aborted) throw Error(J("settings:browserAdd.pairFailed"));
			return new Promise((e, r) => {
				let s = (i) => {
					let a = t === "pair" ? "peach-userscript:paired" : "peach-userscript:saved";
					i.origin === location.origin && i.source === o && i.data?.type === a && i.data.nonce === n && typeof i.data.ok == "boolean" && (l(), i.data.ok ? e() : r(Error(J(t === "pair" ? "settings:browserAdd.pairCancelled" : "settings:browserAdd.pairFailed"))));
				}, c = () => {
					l(), r(Error(J("settings:browserAdd.pairFailed")));
				}, l = () => {
					clearTimeout(u), window.removeEventListener("message", s), a.removeEventListener("abort", c);
				}, u = setTimeout(c, 12e4);
				window.addEventListener("message", s), a.addEventListener("abort", c, { once: !0 }), o.postMessage(t === "pair" ? {
					type: "peach-userscript:pair",
					nonce: n,
					token: i
				} : {
					type: "peach-userscript:save",
					nonce: n
				}, location.origin);
			});
		}
	};
}
// src/react/settings/jav-browser-settings.tsx
var Yl = "/api/configuration/jav-browser";
function Xl({ receipt: e, refreshKey: t, active: n }) {
	let r = X({
		queryKey: ["jav-browser-settings", t],
		queryFn: ({ signal: e }) => sr(Yl, e),
		enabled: n,
		refetchOnMount: "always",
		refetchOnWindowFocus: "always"
	});
	return r.error && !r.data ? /* @__PURE__ */ (0, $.jsx)(gn, {
		titleKey: "settings:browserAdd.loadFailed",
		query: r
	}) : r.isFetching && !r.data ? /* @__PURE__ */ (0, $.jsx)(Dn, {
		label: J("settings:browserAdd.loading"),
		html: fi
	}) : r.data ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [r.error ? /* @__PURE__ */ (0, $.jsx)(gn, {
		titleKey: "settings:browserAdd.loadFailed",
		query: r
	}) : null, /* @__PURE__ */ (0, $.jsx)(Zl, {
		initial: r.data,
		receipt: e,
		active: n
	})] }) : null;
}
function Zl({ initial: e, receipt: t, active: n }) {
	let [r, i] = (0, Z.useState)(e), a = Y(), o = Jl(), s = X({
		queryKey: ["jav-browser-public-release"],
		queryFn: ({ signal: e }) => sr(Yl + "/release", e),
		enabled: n,
		staleTime: 6e4,
		retry: !1
	}), c = {
		...r.userscript,
		version: s.isError ? null : s.data?.version
	};
	(0, Z.useEffect)(() => {
		i(e);
	}, [e]);
	let l = r.providers.filter((e) => li(e.key) && e.configured && e.target), u = l.length > 0, d = Kl(o.status, c, r.enabled);
	(0, Z.useEffect)(() => {
		d !== "checking" && Pi("javBrowser", {
			enabled: r.enabled,
			ready: u,
			display: d
		});
	}, [
		r.enabled,
		u,
		d
	]);
	let f = () => {
		a.run("pair", async (e) => {
			let t = "peach.userscript.browser", n = localStorage.getItem(t) || Mi().replaceAll("-", "");
			localStorage.setItem(t, n);
			let { token: r } = await H(Yl, {
				action: "pair",
				browser: n
			}, "POST", e), i = Mi();
			return await o.exchange("pair", i, r, e), await H(Yl, {
				action: "confirm",
				browser: n,
				token: r
			}, "POST", e), await o.exchange("save", i, r, e), H(Yl, {
				action: "activate",
				browser: n,
				token: r
			}, "POST", e);
		}, (e) => {
			i(e), o.retry(), t(J("settings:browserAdd.connected"));
		});
	}, p = (e, n = "") => {
		a.run(e, (t) => H(Yl, {
			action: e,
			provider: n
		}, "POST", t), (n) => {
			i(n), t(J(e === "disable" ? "settings:browserAdd.turnedOff" : "settings:shared.settingsSaved"));
		});
	}, m = (e) => {
		a.busy || (i((t) => ({
			...t,
			want_on_no_match: e
		})), a.run("want", (t) => H("/api/settings", { javBrowserWantOnNoMatch: e }, "POST", t), () => t(J("settings:shared.settingsSaved")), (t) => {
			i((t) => ({
				...t,
				want_on_no_match: !e
			})), a.setError(G(t));
		}));
	}, h = l.find((e) => e.key === r.active_provider);
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "browser",
		title: J("settings:javBrowser.title"),
		children: [/* @__PURE__ */ (0, $.jsxs)(V, { children: [/* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-4",
			children: [
				/* @__PURE__ */ (0, $.jsx)(ql, {
					enabled: r.enabled,
					release: c,
					probe: o,
					connect: f,
					recheck: () => {
						o.retry(), s.refetch();
					},
					connecting: a.busy === "pair",
					disabled: !r.available || !!a.busy
				}),
				r.available ? null : /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:browserAdd.readOnly") }),
				/* @__PURE__ */ (0, $.jsx)(F, { children: /* @__PURE__ */ (0, $.jsx)("span", {
					"data-copy-key": "settings.browserAdd.lookupHelp",
					children: J("settings:browserAdd.lookupHelp")
				}) }),
				u ? /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-col gap-1",
					children: [
						/* @__PURE__ */ (0, $.jsx)(Rt, { children: J("settings:browserAdd.channel") }),
						/* @__PURE__ */ (0, $.jsx)(Pn, {
							"aria-label": J("settings:browserAdd.channel"),
							selectedKey: h?.key ?? null,
							placeholder: J("settings:browserAdd.chooseChannel"),
							onSelectionChange: (e) => {
								e !== null && p("destination", String(e));
							},
							isDisabled: !r.available || !!a.busy,
							children: l.map((e) => {
								let t = J("settings:browserAdd.localDestination", { name: e.label });
								return /* @__PURE__ */ (0, $.jsx)(In, {
									id: e.key,
									textValue: t,
									children: /* @__PURE__ */ (0, $.jsx)(Wn, {
										source: e.key,
										label: t
									})
								}, e.key);
							})
						}),
						h ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:browserAdd.target", { path: h.target }) }) : null,
						r.active_provider && /* @__PURE__ */ (0, $.jsx)("div", { children: /* @__PURE__ */ (0, $.jsx)(j, {
							variant: "secondary",
							size: "small",
							type: "button",
							disabled: !r.available || !!a.busy,
							onClick: () => p("destination"),
							children: J("settings:browserAdd.clearChannel")
						}) })
					]
				}) : null,
				u ? null : /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-col gap-2",
					children: [/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:browserAdd.needsLocalClient") }), /* @__PURE__ */ (0, $.jsx)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: /* @__PURE__ */ (0, $.jsx)(Xe, {
							href: "#downloads-local",
							variant: "secondary",
							size: "small",
							children: J("settings:localDownload.title")
						})
					})]
				}),
				r.problems?.map((e) => /* @__PURE__ */ (0, $.jsx)(F, { children: e }, e)),
				r.active_provider && !h ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:browserAdd.channelUnavailable") }) : null,
				/* @__PURE__ */ (0, $.jsx)("div", { children: /* @__PURE__ */ (0, $.jsx)(B, {
					label: J("settings:browserAdd.wantOnNoMatch"),
					description: J("settings:browserAdd.wantOnNoMatchHelp"),
					children: /* @__PURE__ */ (0, $.jsx)(qn, {
						"aria-label": J("settings:browserAdd.wantOnNoMatch"),
						isSelected: r.want_on_no_match,
						isDisabled: !!a.busy || !r.enabled,
						onChange: m
					})
				}) })
			]
		}), a.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: a.error }) : null] }), r.enabled ? /* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(j, {
			variant: "secondary",
			type: "button",
			disabled: !r.available || !!a.busy,
			onClick: () => p("disable"),
			children: J("settings:javBrowser.disable")
		}) }) : null]
	});
}
// src/react/settings/download-profile.ts
function Ql(e) {
	let t = Sl(e);
	return !t || Cl(t) ? "" : new URL(t.includes("://") ? t : `http://${t}`).origin;
}
function $l(e, t, n, r) {
	let i = Ql(t), [a, o] = (0, Z.useState)("");
	return (0, Z.useEffect)(() => {
		let e = setTimeout(() => o(i), 250);
		return () => clearTimeout(e);
	}, [i]), X({
		queryKey: [
			"download-profile",
			e,
			i,
			n ?? null
		],
		queryFn: ({ signal: t }) => H(`/api/configuration/downloads/local/${e}/profile`, {
			address: i,
			username: n
		}, "POST", t),
		enabled: r && !!i && i === a,
		gcTime: 0,
		retry: !1
	}, ji);
}
// src/react/settings/local-download-settings.tsx
function eu(e) {
	return /^[a-z]:[\\/]|^\\\\/i.test(e) ? e.replaceAll("/", "\\").replace(/\\+$/, "").toLowerCase() : e.replace(/\/+$/, "") || e;
}
var tu = "/api/configuration/downloads", nu = (e, t) => {
	let n = Cl(e);
	return n ? q(n, "", { label: t }) : "";
}, ru = (e) => El(e) ? q("errors.downloads.localTargetInvalid", "") : "", iu = (e, t) => (e.problems ?? []).map((t, n) => {
	let r = e.problem_codes?.[n];
	return r?.code ? q(r.code, t, r.params) : t;
}).filter((e) => e.includes(t)), au = (e) => e.problems.map((t, n) => {
	let r = e.problem_codes?.[n];
	return r?.code ? q(r.code, t, r.params) : t;
});
function ou(e) {
	let [t, n] = (0, Z.useState)("qbittorrent");
	return /* @__PURE__ */ (0, $.jsx)(su, {
		...e,
		client: t,
		select: n
	}, t);
}
function su({ active: e, state: t, settle: n, receipt: r, client: i, select: a }) {
	let o = Wt[i], s = i === "qbittorrent", c = s ? tu + "/qbittorrent/check" : tu + "/local/" + i + "/check", l = tu + "/local/" + i + "/save", { checked: u, checkFailed: d } = Ra(), f = J("settings:connectionCheck.action", { service: o }), p = (i === "qbittorrent" ? t.qbittorrent : t.local_clients?.[i]) ?? {
		address: "",
		save_path: "",
		media_root: "",
		username: "",
		password_set: !1
	}, m = t.local_roots ?? [], [h, g] = (0, Z.useState)(), [_, v] = (0, Z.useState)(), [y, b] = (0, Z.useState)(), [x, S] = (0, Z.useState)(), C = (0, Z.useRef)(0), w = h ?? p.address, T = !(!e || !t.local_client_detection || w && !wl(w)), E = X({
		queryKey: ["bt-local-configuration", i],
		queryFn: ({ signal: e }) => H(tu + "/local/" + i + "/detect", {}, "POST", e),
		enabled: T,
		refetchOnMount: "always",
		refetchOnWindowFocus: !0,
		refetchInterval: T ? 3e4 : !1,
		gcTime: 0,
		retry: !1
	}, ji), D = T && E.data?.found ? E.data : null, O = h ?? (D?.address || p.address), k = !!(D && Ql(O) === Ql(D.address)), A = Ql(O) === Ql(p.address) && (_ === void 0 || _.trim() === p.username), ee = $l(i, O, _?.trim(), e && !A && !!t.local_client_detection), te = A ? p : ee.data?.found ? ee.data : null, ne = _ ?? (te?.username || (k ? D?.username : "") || ""), re = y ?? (te?.save_path || (k ? D?.save_path : "") || ""), ie = (k || wl(O)) && re ? m.filter((e) => eu(e.root) === eu(re)) : [], ae = x ?? (te?.media_root || (ie.length === 1 ? ie[0].root : "")), oe = JSON.stringify([Ql(O), ne.trim()]), [se, ce] = (0, Z.useState)({
		identity: "",
		value: ""
	}), le = se.identity === oe ? se.value : "", ue = (e) => ce({
		identity: oe,
		value: e
	}), [de, fe] = (0, Z.useState)(null), [pe, me] = (0, Z.useState)(""), he = Y(), ge = xl(), { errors: _e } = ge, ve = (0, Z.useId)();
	(0, Z.useEffect)(() => {
		g(void 0), C.current++, b(void 0), S(void 0), v(void 0);
	}, [
		p.address,
		p.save_path,
		p.media_root,
		p.username
	]);
	let ye = s ? {
		qbittorrent_address: O,
		qbittorrent_save_path: re,
		qbittorrent_media_root: ae,
		qbittorrent_username: ne,
		qbittorrent_password: le
	} : {
		address: O,
		username: ne,
		password: le,
		save_path: re,
		media_root: ae
	}, be = (e, t) => {
		let n = !!Sl(O), r = {
			address: (t || n || !p.address) && !n ? q("errors.downloadRpc.address", "", { client: o }) : nu(O, o),
			savePath: t || !n ? "" : re.trim() ? ru(re) : q("errors.downloadRpc.directory", ""),
			mediaRoot: t || !n ? "" : ae ? ae && !m.some((e) => e.root.toLowerCase() === ae.toLowerCase()) ? q("errors.downloads.notLocalRoot", "", {
				root: ae,
				known: m.map((e) => e.root)
			}) : "" : q("labels.downloadsQbittorrent.mediaRootMissing", "")
		};
		return me(""), ge.check(e, r) ? !0 : (fe(null), !1);
	}, xe = (e, t = !1) => {
		let n = e.currentTarget.form;
		if (!be(n, !0)) return;
		let r = C.current;
		he.run("check", (e) => H(c, {
			...ye,
			...t ? {
				save_path: "",
				qbittorrent_save_path: ""
			} : {}
		}, "POST", e), (e) => {
			fe(e), r === C.current && (t || !re.trim()) && e.save_path && b(e.save_path), me(""), e.ok ? u(J("settings:connectionCheck.passed", { service: o })) : d(f, au(e)[0] || J("settings:connectionCheck.details"));
		}, (e) => {
			let t = G(e);
			me(t), d(f, t);
		});
	}, Se = (e) => {
		if (!T) {
			xe(e, !0);
			return;
		}
		let t = C.current;
		he.run("read", () => E.refetch({ throwOnError: !0 }), (e) => {
			if (t !== C.current) return;
			if (!e.data?.found) {
				me(J("settings:localDownload.notFound", { name: o }));
				return;
			}
			let n = e.data;
			g(n.address), v(n.username), b(n.save_path), S(void 0), fe(null);
		}, (e) => me(G(e)));
	}, Ce = () => void he.run("forget", (e) => H(tu + "/local/" + i + "/forget", {
		address: O,
		username: ne
	}, "POST", e), (e) => {
		n(e), ue(""), ji.invalidateQueries({ queryKey: ["download-profile", i] }), r(J("settings:localDownload.credentialRemoved"));
	}, (e) => me(G(e))), we = (e) => {
		e.preventDefault(), be(e.currentTarget, !1) && he.run("save", (e) => H(l, ye, "POST", e), (e) => {
			let { qbittorrent_report: t, ...i } = e;
			n(i), ue(""), fe(t || null), me(""), r(J("settings:localDownload.saved"));
		}, (e) => me(G(e)));
	}, Te = iu(t, o);
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "download",
		title: J("settings:localDownload.title"),
		onSubmit: we,
		children: [
			Te.length ? /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(L, {
				tone: "error",
				title: J("settings:localDownload.needsAttention"),
				children: Te.join("\n")
			}) }) : null,
			/* @__PURE__ */ (0, $.jsxs)(V, { children: [
				/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-col gap-1",
					children: [/* @__PURE__ */ (0, $.jsx)(Rt, { children: /* @__PURE__ */ (0, $.jsx)("span", {
						"data-copy-key": "settings.localDownload.client",
						children: J("settings:localDownload.client")
					}) }), /* @__PURE__ */ (0, $.jsx)(Nn, {
						"aria-label": J("settings:localDownload.client"),
						selectedKey: i,
						isDisabled: !!he.busy,
						onSelectionChange: (e) => {
							typeof e == "string" && li(e) && a(e);
						},
						children: Object.entries(Wt).map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(Fn, {
							id: e,
							textValue: t,
							children: /* @__PURE__ */ (0, $.jsx)(Wn, {
								source: e,
								label: t
							})
						}, e))
					})]
				}),
				/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:localDownload.help") }),
				k && D && /* @__PURE__ */ (0, $.jsx)(F, { children: J(D.rpc_enabled === !1 ? "settings:localDownload.detectedDisabled" : "settings:localDownload.detected", { name: o }) }),
				T && E.error && /* @__PURE__ */ (0, $.jsx)(M, { children: G(E.error) }),
				ee.error && /* @__PURE__ */ (0, $.jsx)(M, { children: G(ee.error) }),
				/* @__PURE__ */ (0, $.jsx)(I, {
					label: J("settings:localDownload.address", { name: o }),
					placeholder: i === "aria2" ? "http://127.0.0.1:6800" : s ? J("settings:localDownload.addressPlaceholder") : "http://127.0.0.1:9091",
					autoComplete: "off",
					maxLength: 200,
					value: O,
					isDisabled: !t.available,
					"data-settings-field": "address",
					validationBehavior: "aria",
					isInvalid: !!_e.address,
					hint: _e.address,
					onBlur: () => {
						O.trim() && ge.update("address", nu(O, o));
					},
					onChange: (e) => {
						he.cancel(), g(e), C.current++, b(void 0), S(void 0), v(void 0), ue(""), fe(null), ge.update("address");
					}
				}),
				i !== "aria2" && /* @__PURE__ */ (0, $.jsx)(I, {
					label: J("settings:localDownload.username", { name: o }),
					autoComplete: "username",
					maxLength: 200,
					value: ne,
					isDisabled: !t.available,
					onChange: (e) => {
						he.cancel(), v(e), ue(""), b(void 0), S(void 0), fe(null);
					}
				}),
				/* @__PURE__ */ (0, $.jsx)(I, {
					label: i === "aria2" ? J("settings:localDownload.rpcSecret") : J("settings:localDownload.password", { name: o }),
					type: "password",
					autoComplete: "current-password",
					maxLength: 400,
					placeholder: te?.password_set ? J("settings:shared.savedLeaveBlank") : i === "aria2" ? "rpc-secret" : J("settings:localDownload.passwordPlaceholder", { name: o }),
					value: le,
					isDisabled: !t.available,
					onChange: ue
				}),
				te?.password_set && /* @__PURE__ */ (0, $.jsx)("div", { children: /* @__PURE__ */ (0, $.jsx)(j, {
					type: "button",
					variant: "secondary",
					disabled: !t.available || !!he.busy,
					onClick: Ce,
					children: J(i === "aria2" ? "settings:localDownload.clearSecret" : "settings:localDownload.clearPassword")
				}) }),
				/* @__PURE__ */ (0, $.jsx)(Ba, {
					canBrowse: wl(O),
					label: J("settings:localDownload.savePath"),
					placeholder: J("settings:localDownload.savePathPlaceholder"),
					autoComplete: "off",
					maxLength: 500,
					value: re,
					isDisabled: !t.available,
					"data-settings-field": "savePath",
					validationBehavior: "aria",
					isInvalid: !!_e.savePath,
					hint: _e.savePath || J("settings:localDownload.savePathHint", { name: o }),
					onBlur: () => ge.update("savePath", ru(re)),
					onChange: (e) => {
						C.current++, b(e), ge.update("savePath");
					}
				}, O),
				/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-col gap-1",
					children: [
						/* @__PURE__ */ (0, $.jsx)(Rt, { children: J("settings:localDownload.mediaRoot") }),
						m.length ? /* @__PURE__ */ (0, $.jsx)(Nn, {
							"aria-label": J("settings:localDownload.mediaRoot"),
							selectedKey: ae || null,
							"aria-describedby": _e.mediaRoot ? ve : void 0,
							"data-settings-field": "mediaRoot",
							validationBehavior: "aria",
							isInvalid: !!_e.mediaRoot,
							isDisabled: !t.available,
							placeholder: J("settings:localDownload.mediaRootPlaceholder"),
							onSelectionChange: (e) => {
								S(e === null ? "" : String(e)), ge.update("mediaRoot");
							},
							children: m.map((e) => /* @__PURE__ */ (0, $.jsxs)(Fn, {
								id: e.root,
								glyph: "folder-open",
								textValue: J("shell:format.withNote", {
									text: e.label,
									note: e.root
								}),
								children: [
									e.label,
									" · ",
									e.root
								]
							}, e.root))
						}) : _e.mediaRoot ? /* @__PURE__ */ (0, $.jsx)(M, { children: J("settings:localDownload.noLocalRoots", { section: J("navigation:configurationSections.library") }) }) : /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:localDownload.noLocalRoots", { section: J("navigation:configurationSections.library") }) }),
						_e.mediaRoot && m.length ? /* @__PURE__ */ (0, $.jsx)(Lt, {
							id: ve,
							role: "alert",
							children: _e.mediaRoot
						}) : null,
						/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:localDownload.mediaRootHelp") })
					]
				}),
				pe ? /* @__PURE__ */ (0, $.jsx)(M, { children: pe }) : null
			] }),
			de ? /* @__PURE__ */ (0, $.jsxs)(V, {
				divided: !0,
				children: [
					/* @__PURE__ */ (0, $.jsx)("h4", {
						className: "text-body-medium text-text-primary",
						"data-copy-key": "settings.connectionCheck.results",
						children: J("settings:connectionCheck.results")
					}),
					/* @__PURE__ */ (0, $.jsxs)(It, { children: [
						/* @__PURE__ */ (0, $.jsx)(N, {
							term: J("settings:localDownload.version"),
							children: de.version || J("settings:shared.notFound")
						}),
						s && /* @__PURE__ */ (0, $.jsx)(N, {
							term: "WebAPI",
							children: de.webapi_version || J("settings:shared.notFound")
						}),
						/* @__PURE__ */ (0, $.jsx)(N, {
							term: J("settings:localDownload.savePath"),
							children: de.save_path || J("settings:shared.notSet")
						}),
						/* @__PURE__ */ (0, $.jsx)(N, {
							term: J("settings:localDownload.mediaRoot"),
							children: de.media_root || J("settings:localDownload.mappingPending")
						})
					] }),
					de.problems.length ? /* @__PURE__ */ (0, $.jsx)(L, {
						tone: "error",
						title: J("settings:localDownload.checkFailed"),
						children: au(de).join("\n")
					}) : null
				]
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)(P, {
				status: t.available ? void 0 : J("settings:localDownload.primaryOnly"),
				children: [
					/* @__PURE__ */ (0, $.jsx)(j, {
						type: "button",
						variant: "secondary",
						disabled: !t.available || !!he.busy,
						onClick: Se,
						children: J("settings:localDownload.reread")
					}),
					/* @__PURE__ */ (0, $.jsx)(j, {
						type: "button",
						variant: "secondary",
						disabled: !t.available || he.busy === "save",
						...U(he.busy === "check"),
						leadingIcon: he.busy === "check" ? Ge : void 0,
						onClick: xe,
						children: J("settings:localDownload.testConnection")
					}),
					/* @__PURE__ */ (0, $.jsx)(j, {
						type: "submit",
						disabled: !t.available || he.busy === "check",
						...U(he.busy === "save"),
						leadingIcon: he.busy === "save" ? Ge : void 0,
						children: J("settings:shared.saveSettings")
					})
				]
			})
		]
	});
}
// src/react/settings/download-settings.tsx
function cu({ initial: e, receipt: t, active: n, issues: r }) {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		r,
		n && /* @__PURE__ */ (0, $.jsx)(Ul, {}),
		e ? /* @__PURE__ */ (0, $.jsx)(lu, {
			initial: e,
			receipt: t,
			active: n
		}) : null
	] });
}
function lu({ initial: e, receipt: t, active: n = !0 }) {
	let [r, i] = (0, Z.useState)(e);
	return (0, Z.useEffect)(() => {
		i((t) => ({
			...t,
			local_roots: e.local_roots
		}));
	}, [e.local_roots]), /* @__PURE__ */ (0, $.jsx)(Wl, { entries: [
		{
			id: "downloads-local",
			label: J("settings:localDownload.title"),
			content: /* @__PURE__ */ (0, $.jsx)(ou, {
				active: n,
				state: r,
				settle: i,
				receipt: t
			})
		},
		{
			id: "downloads-preferences",
			label: J("settings:localDownload.preferencesTitle"),
			content: /* @__PURE__ */ (0, $.jsx)(uu, {
				state: r,
				receipt: t
			})
		},
		{
			id: "downloads-browser",
			label: J("settings:javBrowser.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Xl, {
				receipt: t,
				active: n,
				refreshKey: JSON.stringify([
					r.qbittorrent,
					r.local_clients,
					r.local_roots
				])
			})
		}
	] });
}
function uu({ state: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(String(e.config.wait_hours)), [i, a] = (0, Z.useState)(e.config.edition_preferences ?? []), o = xl(), s = Y(), c = !e.available || !!s.busy, l = () => /^\d+$/.test(n.trim()) ? Number(n) < 1 || Number(n) > e.max_wait_hours ? q("errors.downloads.waitHoursOutOfRange", "", { max: e.max_wait_hours }) : "" : q("errors.downloads.waitHoursNotNumber", "");
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		title: J("settings:localDownload.preferencesTitle"),
		onSubmit: (e) => {
			if (e.preventDefault(), c || !o.check(e.currentTarget, { hours: l() })) return;
			let u = {
				wait_hours: Number(n),
				edition_preferences: i
			};
			s.run("save", (e) => H("/api/configuration/downloads", u, "POST", e), (e) => {
				r(String(e.config.wait_hours)), a(e.config.edition_preferences ?? []), t(J("settings:shared.settingsSaved"));
			});
		},
		children: [/* @__PURE__ */ (0, $.jsxs)(V, { children: [
			/* @__PURE__ */ (0, $.jsx)(_t, {
				label: J("settings:localDownload.maxWait"),
				minValue: 1,
				maxValue: e.max_wait_hours,
				"data-settings-field": "hours",
				validationBehavior: "aria",
				isInvalid: !!o.errors.hours,
				hint: o.errors.hours || J("settings:localDownload.waitHint", { max: e.max_wait_hours }),
				onBlur: () => o.update("hours", l()),
				value: n,
				isDisabled: c,
				onChange: (e) => {
					r(e), o.update("hours");
				}
			}),
			/* @__PURE__ */ (0, $.jsx)(fu, {
				values: i,
				disabled: c,
				onChange: a
			}),
			s.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: s.error }) : null
		] }), /* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(j, {
			type: "submit",
			disabled: c,
			...U(!!s.busy),
			children: J("settings:shared.saveSettings")
		}) })]
	});
}
var du = Object.keys(Et);
function fu({ values: e, disabled: t, onChange: n }) {
	let r = J("settings:localDownload.editionPreferences"), i = [...e, ...du.filter((t) => !e.includes(t))], a = Object.fromEntries(du.map((e) => [e, Or(e)])), o = {
		label: r,
		keys: i,
		defaults: du,
		commit: n
	};
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex flex-col gap-2",
		role: "group",
		"aria-label": r,
		children: [
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ (0, $.jsx)(Rt, { children: r }), /* @__PURE__ */ (0, $.jsx)(F, { children: J(e.length ? "settings:localDownload.editionPreferencesHelp" : "settings:localDownload.editionPreferencesDefault") })]
			}),
			/* @__PURE__ */ (0, $.jsx)(tn, {
				order: o,
				labels: a,
				fixed: t ? i : [],
				reset: !1,
				render: (e) => /* @__PURE__ */ (0, $.jsx)("small", {
					className: wr("javedition", Et[e]),
					children: a[e]
				})
			}),
			e.length ? /* @__PURE__ */ (0, $.jsx)(j, {
				type: "button",
				variant: "secondary",
				size: "small",
				className: "self-start",
				disabled: t,
				onClick: () => n([]),
				children: J("settings:localDownload.resetEditionPreferences")
			}) : null
		]
	});
}
// src/react/settings/general-settings.tsx
var pu = "/api/configuration/startup";
function mu({ active: e, initial: t, receipt: n }) {
	let r = X({
		queryKey: ["configuration", "startup"],
		queryFn: ({ signal: e }) => sr(pu, e),
		enabled: e,
		initialData: t
	});
	return r.data ? /* @__PURE__ */ (0, $.jsx)(hu, {
		startup: r.data,
		receipt: n
	}) : e ? /* @__PURE__ */ (0, $.jsx)(z, {
		guide: "startup",
		title: J("settings:startup.title"),
		children: r.isError ? /* @__PURE__ */ (0, $.jsx)(L, {
			tone: "error",
			action: /* @__PURE__ */ (0, $.jsx)(j, {
				variant: "secondary",
				size: "small",
				...U(r.isFetching),
				onClick: () => void r.refetch(),
				children: J("settings:shared.reload")
			}),
			children: G(r.error)
		}) : /* @__PURE__ */ (0, $.jsx)("div", {
			role: "status",
			"aria-busy": "true",
			className: "px-4 py-3",
			children: /* @__PURE__ */ (0, $.jsx)("span", { className: "block h-4 w-36 rounded-md bg-background-tertiary-default" })
		})
	}) : null;
}
function hu({ startup: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e.enabled), [i, a] = (0, Z.useState)(e.silent), [o, s] = (0, Z.useState)(e.desktop), c = Y(), l = e.available && !e.desktop_message, u = W(e, "desktop_message"), d = W(e, "message");
	return e.available ? /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "startup",
		title: J("settings:startup.title"),
		onSubmit: (r) => {
			r.preventDefault(), e.available && c.run("save", (e) => H(pu, {
				enabled: n,
				silent: i,
				desktop: o
			}, "POST", e), () => t(J("settings:shared.settingsSaved")));
		},
		children: [
			/* @__PURE__ */ (0, $.jsxs)(R, { children: [
				/* @__PURE__ */ (0, $.jsx)(B, {
					label: J("settings:startup.launchAtStartup"),
					description: J("settings:startup.launchAtStartupHelp"),
					children: /* @__PURE__ */ (0, $.jsx)(qn, {
						"aria-label": J("settings:startup.launchAtStartup"),
						isSelected: n,
						isDisabled: !e.available,
						onChange: r
					})
				}),
				/* @__PURE__ */ (0, $.jsx)(B, {
					label: J("settings:startup.trayOnly"),
					description: J("settings:startup.trayOnlyHelp"),
					children: /* @__PURE__ */ (0, $.jsx)(qn, {
						"aria-label": J("settings:startup.trayOnly"),
						isSelected: i,
						isDisabled: !e.available || !n,
						onChange: a
					})
				}),
				e.desktop_message_code === "labels.desktopStartup.noDesktop" ? null : /* @__PURE__ */ (0, $.jsx)(B, {
					label: J("settings:startup.desktopShortcut"),
					description: u || void 0,
					children: /* @__PURE__ */ (0, $.jsx)(qn, {
						"aria-label": J("settings:startup.desktopShortcut"),
						isSelected: o,
						isDisabled: !l,
						onChange: s
					})
				})
			] }),
			d || c.error ? /* @__PURE__ */ (0, $.jsxs)(V, {
				divided: !0,
				children: [d ? /* @__PURE__ */ (0, $.jsx)(F, { children: d }) : null, c.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: c.error }) : null]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(j, {
				type: "submit",
				disabled: !e.available,
				...U(c.busy === "save"),
				children: J("settings:shared.saveSettings")
			}) })
		]
	}) : /* @__PURE__ */ (0, $.jsx)(z, {
		guide: "startup",
		title: J("settings:startup.title"),
		children: /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(F, { children: d }) })
	});
}
// src/react/settings/ledger-backup-settings.tsx
var gu = "/api/configuration/ledger-backups", _u = 1500, vu = 36e5, yu = (e) => (/* @__PURE__ */ new Date(e.modified_at * 1e3)).toLocaleString(oi);
function bu(e) {
	return [e.source === "manual" ? J("settings:databaseBackups.manual") : J("settings:databaseBackups.automatic", { purpose: q(`ledgerBackup.purpose.${e.purpose_code}`, e.purpose) }), Br(e.bytes)].join(" · ");
}
function xu({ job: e, task: t, label: n }) {
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"aria-live": "polite",
		className: "flex flex-col gap-2",
		children: [/* @__PURE__ */ (0, $.jsx)(Zn, {
			embedded: !0,
			kind: ar(t, e.stage_code),
			label: [n, ra(e)].filter(Boolean).join(" · "),
			value: e.done || 0,
			total: e.total
		}), /* @__PURE__ */ (0, $.jsx)(Xn, {})]
	});
}
function Su({ receipt: e }) {
	let [t, n] = (0, Z.useState)(null), [r, i] = (0, Z.useState)(""), a = Y(), o = t?.backup.status === "running", s = t?.restore.status === "running", c = o || s, l = (0, Z.useRef)({
		backup: !1,
		restore: !1
	});
	if ((0, Z.useEffect)(() => {
		let e = new AbortController();
		return sr(gu, e.signal).then(n, (t) => {
			e.signal.aborted || i(String(t?.message || t));
		}), () => e.abort();
	}, []), (0, Z.useEffect)(() => {
		if (!c) return;
		let e = new AbortController();
		return Oi({
			signal: e.signal,
			everyMs: _u,
			limitMs: vu,
			read: (e) => sr(gu, e),
			apply: n,
			done: (e) => e.backup.status !== "running" && e.restore.status !== "running"
		}), () => e.abort();
	}, [c]), (0, Z.useEffect)(() => {
		if (t) for (let n of ["backup", "restore"]) {
			let r = t[n];
			r.status === "running" ? l.current[n] = !0 : l.current[n] && (l.current[n] = !1, r.status === "complete" && e(n === "backup" ? J("settings:databaseBackups.backedUp", { name: r.name }) : J("settings:databaseBackups.restored", { name: r.saved })));
		}
	}, [t]), !t && !r) return /* @__PURE__ */ (0, $.jsx)(Dn, {
		label: J("settings:databaseBackups.loading"),
		html: _i
	});
	if (!t) return /* @__PURE__ */ (0, $.jsx)(z, {
		id: "ledgerBackups",
		guide: "ledger-backups",
		title: J("settings:databaseBackups.title"),
		children: /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(M, { children: r }) })
	});
	let u = () => void a.run("backup", (e) => H(`${gu}/backup`, {}, "POST", e), n), d = (e) => void br({
		title: J("settings:databaseBackups.restoreTitle"),
		danger: !0,
		body: J("settings:databaseBackups.restoreBody", {
			time: yu(e),
			details: bu(e)
		}),
		confirmLabel: J("settings:databaseBackups.replaceCurrent"),
		onConfirm: async () => {
			l.current.restore = !0, n(await H(`${gu}/restore`, {
				id: e.id,
				confirm: !0
			}));
		}
	}), f = [t.backup, t.restore].find((e) => e.status === "failed"), p = t.last_restore, m = o ? J("settings:databaseBackups.backingUp") : s ? J("settings:databaseBackups.restoring") : t.backups.length ? J("settings:databaseBackups.count", { count: t.backups.length }) : J("settings:databaseBackups.empty");
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		id: "ledgerBackups",
		guide: "ledger-backups",
		title: J("settings:databaseBackups.title"),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(V, { children: [
				/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:databaseBackups.help") }),
				t.writer ? null : /* @__PURE__ */ (0, $.jsxs)(F, { children: [J("settings:databaseBackups.notPrimary"), W(t, "writer_reason")] }),
				o ? /* @__PURE__ */ (0, $.jsx)(xu, {
					job: t.backup,
					task: "ledger-backup",
					label: J("settings:databaseBackups.backupProgress")
				}) : null,
				s ? /* @__PURE__ */ (0, $.jsx)(xu, {
					job: t.restore,
					task: "ledger-restore",
					label: J("settings:databaseBackups.restoreProgress")
				}) : null,
				f ? /* @__PURE__ */ (0, $.jsx)(M, { children: pi(f, "error") || J("settings:databaseBackups.jobIncomplete") }) : null,
				p ? p.outcome === "kept" || p.outcome === "completed" ? /* @__PURE__ */ (0, $.jsx)(F, { children: W(p, "message") }) : /* @__PURE__ */ (0, $.jsx)(M, { children: W(p, "message") }) : null,
				a.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: a.error }) : null
			] }),
			t.backups.length ? /* @__PURE__ */ (0, $.jsx)("div", {
				className: "border-t border-separator-border",
				"data-ledger-backups": "",
				children: /* @__PURE__ */ (0, $.jsx)(R, { children: t.backups.map((e) => /* @__PURE__ */ (0, $.jsx)(B, {
					label: yu(e),
					description: bu(e),
					children: /* @__PURE__ */ (0, $.jsx)(j, {
						variant: "secondary",
						disabled: !t.writer || c,
						onClick: () => d(e),
						children: J("settings:databaseBackups.restore")
					})
				}, e.id)) })
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(P, {
				status: /* @__PURE__ */ (0, $.jsx)("p", { children: m }),
				children: /* @__PURE__ */ (0, $.jsx)(j, {
					disabled: c,
					onClick: u,
					...U(a.busy === "backup" || o),
					children: J("settings:databaseBackups.backUpNow")
				})
			})
		]
	});
}
// src/react/boardui/components/base/time-field/time-field.tsx
var Cu = "rounded-md px-0.5 text-body-regular text-text-primary tabular-nums caret-transparent outline-none transition-colors duration-100 ease-out data-[placeholder]:text-text-tertiary data-[type=literal]:px-0 data-[type=literal]:text-text-tertiary data-[focused]:bg-accent-500 data-[focused]:text-white data-[disabled]:text-input-disabled-text";
function wu({ label: e, hint: t, tooltip: n, size: r = "medium", icon: i = Vr, className: a, fieldClassName: o, ...s }) {
	return /* @__PURE__ */ (0, $.jsx)(dc, {
		...s,
		className: wr("group flex w-full flex-col items-start gap-1", a),
		children: ({ isInvalid: a }) => /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
			e ? /* @__PURE__ */ (0, $.jsx)(Gt, {
				isRequired: s.isRequired,
				isInvalid: a,
				tooltip: n,
				children: e
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "relative w-full",
				children: [/* @__PURE__ */ (0, $.jsx)(fc, {
					className: (e) => wr(ai(e, r), "peer block cursor-text whitespace-nowrap text-body-regular", i ? "ps-[34px]" : "ps-3", o),
					children: (e) => /* @__PURE__ */ (0, $.jsx)(hc, {
						segment: e,
						className: Cu
					})
				}), i ? /* @__PURE__ */ (0, $.jsx)(i, {
					"aria-hidden": !0,
					className: wr("pointer-events-none absolute start-2 top-1/2 size-5 -translate-y-1/2 text-foreground-icon-tertiary", "peer-data-[invalid]:text-foreground-icon-error peer-data-[disabled]:text-input-disabled-foreground")
				}) : null]
			}),
			t ? /* @__PURE__ */ (0, $.jsx)(Bt, {
				isInvalid: a,
				children: t
			}) : null
		] })
	});
}
// src/react/components/settings-row.tsx
var Tu = "flex min-h-13 w-full items-center justify-between gap-4 border-b border-separator-border py-2.5 pr-2.5 last:border-b-0";
function Eu({ label: e, description: t, icon: n, children: r, className: i, ...a }) {
	let o = /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex min-w-0 flex-col",
		children: [/* @__PURE__ */ (0, $.jsx)("p", {
			className: "text-body-regular text-text-primary",
			children: e
		}), t ? /* @__PURE__ */ (0, $.jsx)("p", {
			className: "text-body-2-regular text-text-secondary",
			children: t
		}) : null]
	});
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		...a,
		className: wr(Tu, i),
		children: [n ? /* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 items-center gap-3",
			children: [n, o]
		}) : o, r]
	});
}
// src/react/settings/background-work-settings.tsx
var Du = "/api/configuration/background-work", Ou = ["background-work-settings"], ku = {
	loudness_idle: "loudness",
	playback_cache_idle: "playbackCache",
	previews_idle: "previews",
	timeline_idle: "timeline",
	images_idle: "images",
	precompute_idle: "idlePages",
	precompute: "precompute"
}, Au = (e) => J("settings:backgroundWork." + e);
function ju({ name: e, control: t = !1 }) {
	return /* @__PURE__ */ (0, $.jsx)("span", {
		"data-copy-key": "settings.backgroundWork." + e,
		"data-copy-interact": t ? "" : void 0,
		children: Au(e)
	});
}
function Mu({ saved: e, ready: t, disabled: n, save: r }) {
	let [i, a] = (0, Z.useState)(!!e), [o, s] = (0, Z.useState)(() => k(e?.start ?? "01:00")), [c, l] = (0, Z.useState)(() => k(e?.end ?? "06:00"));
	(0, Z.useEffect)(() => {
		a(!!e), s(k(e?.start ?? "01:00")), l(k(e?.end ?? "06:00"));
	}, [e?.start, e?.end]);
	let u = o?.toString().slice(0, 5), d = c?.toString().slice(0, 5), f = !!u && u === d, p = (0, Z.useId)(), m = i && (!u || !d || f), h = i ? u !== e?.start || d !== e?.end : e !== null;
	return /* @__PURE__ */ (0, $.jsxs)("form", {
		"aria-label": Au("windowLabel"),
		noValidate: !0,
		className: "border-b border-separator-border",
		onSubmit: (e) => {
			e.preventDefault(), t && !n && h && (i ? u && d && !m && r({
				start: u,
				end: d
			}) : r(null));
		},
		children: [
			/* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "min-w-40 flex-1",
					children: [/* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-regular text-text-primary",
						children: /* @__PURE__ */ (0, $.jsx)(ju, { name: "windowLabel" })
					}), /* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-2-regular text-text-secondary",
						children: /* @__PURE__ */ (0, $.jsx)(ju, { name: "windowHelp" })
					})]
				}), /* @__PURE__ */ (0, $.jsxs)(An, {
					"aria-label": Au("windowLabel"),
					selectedKeys: [i ? "range" : "all"],
					isDisabled: !t || n,
					onSelectionChange: (e) => a(e.has("range")),
					children: [/* @__PURE__ */ (0, $.jsx)(jn, {
						id: "all",
						"data-copy-interact": "",
						children: /* @__PURE__ */ (0, $.jsx)(ju, { name: "allHours" })
					}), /* @__PURE__ */ (0, $.jsx)(jn, {
						id: "range",
						"data-copy-interact": "",
						children: /* @__PURE__ */ (0, $.jsx)(ju, { name: "setHours" })
					})]
				})]
			}) }),
			i ? /* @__PURE__ */ (0, $.jsxs)(V, {
				divided: !0,
				children: [/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex max-w-xs gap-3",
					children: [/* @__PURE__ */ (0, $.jsx)(wu, {
						className: "min-w-0 flex-1",
						label: /* @__PURE__ */ (0, $.jsx)(ju, {
							name: "startTime",
							control: !0
						}),
						hourCycle: 24,
						value: o,
						onChange: s,
						isDisabled: n,
						validationBehavior: "aria",
						isInvalid: f,
						"aria-describedby": f ? p : void 0
					}), /* @__PURE__ */ (0, $.jsx)(wu, {
						className: "min-w-0 flex-1",
						label: /* @__PURE__ */ (0, $.jsx)(ju, {
							name: "endTime",
							control: !0
						}),
						hourCycle: 24,
						value: c,
						onChange: l,
						isDisabled: n,
						validationBehavior: "aria",
						isInvalid: f,
						"aria-describedby": f ? p : void 0
					})]
				}), f ? /* @__PURE__ */ (0, $.jsx)(Lt, {
					id: p,
					role: "alert",
					children: Au("differentTimes")
				}) : null]
			}) : null,
			h ? /* @__PURE__ */ (0, $.jsx)(P, {
				className: "rounded-b-none",
				children: /* @__PURE__ */ (0, $.jsx)(j, {
					type: "submit",
					size: "small",
					disabled: !t || n || m,
					children: /* @__PURE__ */ (0, $.jsx)(ju, {
						name: "saveWindow",
						control: !0
					})
				})
			}) : null
		]
	});
}
function Nu({ receipt: e }) {
	let t = X({
		queryKey: Ou,
		queryFn: ({ signal: e }) => sr(Du, e)
	}), n = Y(), r = (t) => void n.run("save", (e) => H(Du, t, "POST", e), (t) => {
		ji.setQueryData(Ou, t), e(J("settings:shared.settingsSaved"));
	});
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		id: "backgroundWork",
		title: Au("title"),
		children: [
			/* @__PURE__ */ (0, $.jsx)(Mu, {
				saved: t.data?.window ?? null,
				ready: !!t.data,
				disabled: !!n.busy,
				save: (e) => r({ window: e })
			}),
			/* @__PURE__ */ (0, $.jsx)(R, { children: Object.keys(ku).map((e) => /* @__PURE__ */ (0, $.jsx)(Eu, {
				label: /* @__PURE__ */ (0, $.jsx)(ju, {
					name: ku[e],
					control: !0
				}),
				description: /* @__PURE__ */ (0, $.jsx)(ju, { name: ku[e] + "Help" }),
				children: /* @__PURE__ */ (0, $.jsx)(qn, {
					"aria-label": Au(ku[e]),
					isSelected: t.data?.[e] ?? !1,
					isDisabled: !t.data || !!n.busy,
					onChange: (t) => r({ [e]: t })
				})
			}, e)) }),
			t.error ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(gn, {
					titleKey: "settings:backgroundWork.loadFailed",
					query: t
				})
			}) : null,
			n.error ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(M, { children: n.error })
			}) : null
		]
	});
}
// src/react/settings/docker-update.tsx
var Pu = 3e3, Fu = 9e5;
async function Iu(e, t, n) {
	let r = "";
	return await Oi({
		read: n.read || ((e) => sr("/api/client-updates", e)),
		apply: (t) => {
			let n = t.runtime?.version;
			n && n !== e && (r = n);
		},
		done: () => !!r,
		signal: t,
		everyMs: Pu,
		limitMs: Math.max(1, n.limitMs),
		pause: n.pause
	}), t.aborted ? null : r ? {
		state: "done",
		version: r
	} : { state: "timeout" };
}
function Lu(e) {
	let [t, n] = (0, Z.useState)({ state: "idle" }), r = Y(), i = (0, Z.useRef)(0), [a, o] = (0, Z.useState)("");
	return (0, Z.useEffect)(() => {
		if (t.state !== "updating") return;
		let r = new AbortController();
		return Iu(e, r.signal, { limitMs: Fu - (Date.now() - i.current) }).then((e) => {
			e && n(e);
		}), () => r.abort();
	}, [t.state, e]), {
		job: t,
		run: () => r.run("docker-update", (e) => (o(""), H("/api/configuration/docker-update", {}, "POST", e)), () => {
			i.current = Date.now(), n({ state: "updating" });
		}, (e) => {
			let t = e instanceof Ye ? e.body : null;
			t?.message_code === "errors.dockerUpdate.tokenMismatch" && t.message_params?.command ? (o(t.message_params.command), r.setError(J("settings:dockerUpdate.tokenRecovery"))) : r.setError(G(e));
		}),
		busy: r.busy === "docker-update",
		error: r.error,
		recoveryCommand: a
	};
}
function Ru({ job: e }) {
	return e.state === "updating" ? /* @__PURE__ */ (0, $.jsx)(Zn, {
		embedded: !0,
		kind: "clock",
		label: J("settings:dockerUpdate.updating")
	}) : e.state === "done" ? /* @__PURE__ */ (0, $.jsx)(F, {
		role: "status",
		children: J("settings:dockerUpdate.done", { version: e.version })
	}) : e.state === "timeout" ? /* @__PURE__ */ (0, $.jsxs)(V, { children: [
		/* @__PURE__ */ (0, $.jsx)(M, { children: J("settings:dockerUpdate.timeout") }),
		/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:dockerUpdate.panelLogs") }),
		/* @__PURE__ */ (0, $.jsx)(Tt, {
			summary: J("settings:dockerUpdate.logsLabel"),
			children: /* @__PURE__ */ (0, $.jsx)(mt, {
				label: J("settings:dockerUpdate.logsLabel"),
				steps: [{
					text: J("settings:dockerUpdate.watchtowerLog"),
					command: "docker compose logs watchtower"
				}, {
					text: J("settings:dockerUpdate.peachLog"),
					command: "docker compose logs peach"
				}]
			})
		})
	] }) : null;
}
// src/react/settings/release-updates.tsx
var zu = /* @__PURE__ */ new Set([
	"downloading",
	"verifying",
	"extracting",
	"preparing",
	"restarting",
	"installing"
]), Bu = [
	65,
	75,
	90
], Vu = 7, Hu = "https://github.com/peach-mitao/peach/releases", Uu = /((?:[\w.-]+\/[\w.-]+)?#\d+)/;
function Wu(e) {
	let [t, n] = e.split("#");
	return `https://github.com/${t || "peach-mitao/peach"}/issues/${n}`;
}
function Gu({ text: e }) {
	return /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: e.split("`").map((e, t) => t % 2 ? /* @__PURE__ */ (0, $.jsx)("code", {
		className: "wrap-anywhere rounded-sm bg-background-tertiary-default px-1 font-mono",
		children: e
	}, t) : e.split(Uu).map((e, n) => n % 2 ? /* @__PURE__ */ (0, $.jsx)("a", {
		href: Wu(e),
		target: "_blank",
		rel: "noopener noreferrer",
		className: "text-accent-600 hover:underline",
		children: e
	}, `${t}-${n}`) : e)) });
}
function Ku({ notes: e }) {
	let t = oi === "zh-CN" ? "zh-CN" : "en";
	return /* @__PURE__ */ (0, $.jsx)(Tt, {
		summary: J("settings:releaseUpdates.changelogTitle", { versions: mi(e.map((e) => e.version)) }),
		children: /* @__PURE__ */ (0, $.jsx)("div", {
			className: "flex flex-col gap-5 pt-3",
			children: e.map((e) => /* @__PURE__ */ (0, $.jsxs)("section", {
				className: "flex flex-col gap-2",
				children: [/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex items-baseline justify-between gap-3",
					children: [/* @__PURE__ */ (0, $.jsx)("h3", {
						className: "text-body-2-medium text-text-primary",
						children: e.version
					}), /* @__PURE__ */ (0, $.jsx)(Mt, {
						href: e.url,
						children: J("settings:releaseUpdates.releasePage")
					})]
				}), /* @__PURE__ */ (0, $.jsx)("ul", {
					className: "flex list-disc flex-col gap-1 ps-5 text-body-2-regular text-text-primary",
					children: e[t].map((e, t) => /* @__PURE__ */ (0, $.jsxs)("li", { children: [e.title ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: "text-body-2-medium",
						children: J("settings:releaseUpdates.highlightTitle", { title: e.title })
					}) : null, /* @__PURE__ */ (0, $.jsx)(Gu, { text: e.text })] }, t))
				})]
			}, e.version))
		})
	});
}
function qu({ initial: e, initialJob: t }) {
	let [n, r] = (0, Z.useState)(e), [i, a] = (0, Z.useState)(t || {
		state: "idle",
		progress: 0
	}), { snapshot: o, failures: s } = pa(), c = (0, Z.useRef)(o), l = Y(), { checked: u, checkFailed: d } = Ra(), f = (0, Z.useRef)(!1), p = (0, Z.useRef)(!0), m = zu.has(i.state), h = Lu(e.current_version), g = n.state === "available" && !!n.one_click?.available, _ = h.job.state === "updating", v = n.installation_code === "standalone", y = () => void br({
		title: J("settings:releaseUpdates.oneClickUpdate"),
		body: J("settings:releaseUpdates.dockerUpdateBody", { version: n.latest_version || "" }),
		confirmLabel: J("settings:releaseUpdates.startUpdate"),
		cancelLabel: J("settings:shared.cancel"),
		onConfirm: h.run
	});
	(0, Z.useEffect)(() => (p.current = !0, () => {
		p.current = !1;
	}), []);
	let b = async () => {
		let e = await H("/api/configuration/update-restart", {});
		p.current && a(e), hr();
	}, x = () => void br({
		title: J("settings:releaseUpdates.updateReady"),
		body: J("settings:releaseUpdates.installAfterRestart", { version: i.version || "" }),
		confirmLabel: J("settings:releaseUpdates.restartNow"),
		cancelLabel: J("settings:shared.later"),
		onConfirm: b
	});
	(0, Z.useEffect)(() => {
		i.state !== "ready" || f.current || (f.current = !0, x());
	}, [i.state]), (0, Z.useEffect)(() => {
		if (!o || o === c.current) return;
		let e = o.update_job;
		a(e), o.release.checked_at && r(o.release), e.state === "complete" && r((t) => ({
			...t,
			current_version: e.version || t.current_version,
			state: "current",
			message: J("settings:releaseUpdates.latestTestBuild")
		}));
	}, [o]);
	let S = () => {
		m || (f.current = !1, l.run("download", (e) => H("/api/configuration/update", {}, "POST", e), (e) => {
			a(e), hr();
		}));
	}, C = () => void l.run("check", (e) => sr("/api/configuration/updates", e), (e) => {
		r(e);
		let t = Qi(e);
		e.state === "error" ? d(J("settings:releaseUpdates.check"), t) : u(t || J("settings:releaseUpdates.checkDone"));
	}, (t) => {
		let n = G(t);
		r({
			...e,
			state: "error"
		}), l.setError(n), d(J("settings:releaseUpdates.check"), n);
	}), w = s >= Vu ? J("settings:releaseUpdates.connectionLost") : "", T = l.error || w || h.error, E = Qi(n), D = n.installation_code === "standalone" && (n.state === "available" || i.state !== "idle") ? n.package_kind : void 0, O = D === "update" ? J("settings:releaseUpdates.updatePackageHelp") : D === "full" ? J("settings:releaseUpdates.includesMediaTools") : D === "installer" ? J("settings:releaseUpdates.installerHelp") : "", k = i.state === "downloading" && i.total ? `${((i.downloaded || 0) / 1048576).toFixed(1)} / ${(i.total / 1048576).toFixed(1)} MB` : `${i.progress}%`;
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		id: "releaseUpdates",
		guide: "updates",
		title: J("settings:releaseUpdates.check"),
		aside: /* @__PURE__ */ (0, $.jsx)(Kn, {
			tone: T || n.state === "error" || i.state === "error" || h.job.state === "timeout" ? "error" : m || _ ? "progress" : h.job.state === "done" ? "success" : n.state === "available" ? "warning" : n.state === "unchecked" ? "neutral" : "success",
			children: T || n.state === "error" || i.state === "error" ? J("settings:releaseUpdates.checkIncomplete") : h.job.state === "timeout" ? J("settings:releaseUpdates.updateIncomplete") : m ? J("settings:releaseUpdates.preparing") : _ ? J("settings:releaseUpdates.updating") : h.job.state === "done" ? J("settings:releaseUpdates.updated") : i.state === "ready" ? J("settings:releaseUpdates.readyToInstall") : n.state === "available" ? J("settings:releaseUpdates.updateAvailable") : n.state === "unchecked" ? J("settings:releaseUpdates.notChecked") : J("settings:releaseUpdates.checkDone")
		}),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(It, { children: [
				/* @__PURE__ */ (0, $.jsx)(N, {
					term: J("settings:releaseUpdates.currentVersion"),
					children: h.job.state === "done" ? h.job.version : n.current_version
				}),
				/* @__PURE__ */ (0, $.jsx)(N, {
					term: J("settings:releaseUpdates.installation"),
					children: q(`release.installation.${n.installation_code}`, n.installation)
				}),
				/* @__PURE__ */ (0, $.jsx)(N, {
					term: J("settings:releaseUpdates.channel"),
					children: q(`release.channel.${n.channel_code}`, n.channel)
				}),
				/* @__PURE__ */ (0, $.jsx)(N, {
					term: J("settings:releaseUpdates.latestVersion"),
					children: n.latest_version || J("settings:shared.notFound")
				}),
				D ? /* @__PURE__ */ (0, $.jsxs)(N, {
					term: J("settings:releaseUpdates.package"),
					children: [J(D === "update" ? "settings:releaseUpdates.appUpdatePackage" : D === "installer" ? "settings:releaseUpdates.macosDiskImage" : "settings:releaseUpdates.appAndTools"), n.asset_size ? ` · ${(n.asset_size / 1048576).toFixed(1)} MB` : ""]
				}) : null
			] }),
			O ? /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(F, { children: O }) }) : null,
			n.state === "unchecked" && !n.checked_at && !T && i.state === "idle" ? null : /* @__PURE__ */ (0, $.jsxs)(V, {
				divided: !0,
				children: [
					n.checked_at ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:releaseUpdates.checkedAt", { time: (/* @__PURE__ */ new Date(n.checked_at * 1e3)).toLocaleString(oi) }) }) : null,
					h.job.state === "done" ? null : n.state === "available" && !T ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(L, {
						tone: "info",
						title: J("settings:releaseUpdates.updateAvailable"),
						children: E
					}), n.notes?.length ? /* @__PURE__ */ (0, $.jsx)(Ku, { notes: n.notes }) : null] }) : T || n.state === "error" ? /* @__PURE__ */ (0, $.jsx)(M, { children: T || E }) : n.state === "unchecked" ? null : /* @__PURE__ */ (0, $.jsx)(F, {
						role: "status",
						children: E
					}),
					n.state === "available" && !T && !g && h.job.state === "idle" && n.steps?.length ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
						/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:releaseUpdates.containerPanel") }),
						/* @__PURE__ */ (0, $.jsx)(Tt, {
							summary: J("settings:releaseUpdates.updateOnHost"),
							children: /* @__PURE__ */ (0, $.jsx)(mt, {
								label: J("settings:releaseUpdates.updateOnHost"),
								steps: n.steps.map((e) => ({
									...e,
									text: q(`release.dockerStep.${e.id}`, e.text)
								}))
							})
						}),
						/* @__PURE__ */ (0, $.jsx)(F, { children: (n.one_click?.reason ? W(n.one_click, "reason") : "") || J("settings:releaseUpdates.watchtowerHint") })
					] }) : null,
					h.recoveryCommand && T === h.error ? /* @__PURE__ */ (0, $.jsx)(Tt, {
						summary: J("settings:releaseUpdates.updateOnHost"),
						children: /* @__PURE__ */ (0, $.jsx)(pt, { command: h.recoveryCommand })
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(Ru, { job: h.job }),
					i.state === "error" ? /* @__PURE__ */ (0, $.jsx)(M, { children: pi(i) }) : null,
					i.state !== "idle" && i.state !== "error" ? /* @__PURE__ */ (0, $.jsxs)("div", {
						"aria-live": "polite",
						className: "flex flex-col gap-2",
						children: [
							/* @__PURE__ */ (0, $.jsx)(mn, {
								label: J("settings:releaseUpdates.progressLabel"),
								value: i.progress,
								stops: Bu
							}),
							/* @__PURE__ */ (0, $.jsxs)(F, { children: [
								J("settings:releaseUpdates.progressSteps"),
								" ",
								pi(i)
							] }),
							/* @__PURE__ */ (0, $.jsx)(F, { children: /* @__PURE__ */ (0, $.jsx)(Je, { value: k }) })
						]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)(P, {
				status: /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [
						/* @__PURE__ */ (0, $.jsx)(Mt, {
							href: "https://peach.video/#download",
							children: J("settings:shared.officialSite")
						}),
						/* @__PURE__ */ (0, $.jsx)(Mt, {
							href: "https://github.com/peach-mitao/peach",
							children: "GitHub"
						}),
						/* @__PURE__ */ (0, $.jsx)(Mt, {
							href: n.release_url || Hu,
							children: J("settings:releaseUpdates.releasePage")
						})
					]
				}),
				children: [
					/* @__PURE__ */ (0, $.jsx)(j, {
						variant: "ghost",
						onClick: () => document.dispatchEvent(new Event(_n)),
						children: J("settings:releaseUpdates.whatsNew")
					}),
					/* @__PURE__ */ (0, $.jsx)(j, {
						variant: i.state === "ready" || g || n.state === "available" && v ? "secondary" : "primary",
						disabled: m || _,
						onClick: C,
						...U(l.busy === "check"),
						children: J("settings:releaseUpdates.check")
					}),
					h.job.state === "done" ? /* @__PURE__ */ (0, $.jsx)(j, {
						variant: "primary",
						onClick: () => window.location.reload(),
						children: J("settings:releaseUpdates.refreshPage")
					}) : g ? /* @__PURE__ */ (0, $.jsx)(j, {
						variant: "primary",
						onClick: y,
						...U(_ || h.busy),
						children: J("settings:releaseUpdates.oneClickUpdate")
					}) : null,
					n.state === "available" && n.in_app_update && i.state !== "ready" ? /* @__PURE__ */ (0, $.jsx)(j, {
						variant: "primary",
						onClick: S,
						...U(m || l.busy === "download"),
						children: J("settings:releaseUpdates.downloadAndInstall")
					}) : n.state === "available" && v && n.asset_url ? /* @__PURE__ */ (0, $.jsx)(Xe, {
						variant: "primary",
						href: n.asset_url,
						children: J("settings:releaseUpdates.downloadNewVersion")
					}) : null,
					i.state === "ready" ? /* @__PURE__ */ (0, $.jsx)(j, {
						variant: "primary",
						onClick: x,
						children: J("settings:releaseUpdates.restartToInstall")
					}) : null
				]
			})
		]
	});
}
// src/react/settings/retention-settings.tsx
var Ju = "/api/configuration/retention", Yu = ["retention-settings"], Xu = [
	2,
	5,
	10,
	20
], Zu = [
	30,
	90,
	183,
	365
], Qu = (e) => e === 183 ? J("settings:retention.halfYear") : e === 365 ? J("settings:retention.oneYear") : J("settings:retention.days", { count: e });
function $u({ receipt: e }) {
	let t = X({
		queryKey: Yu,
		queryFn: ({ signal: e }) => sr(Ju, e)
	}), n = Y(), r = !t.data || !!n.busy, i = (t) => void n.run("save", (e) => H(Ju, t, "POST", e), (t) => {
		ji.setQueryData(Yu, t), e(J("settings:shared.settingsSaved"));
	});
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		title: J("settings:retention.title"),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(R, { children: [/* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:retention.backups"),
				description: J("settings:retention.backupsHelp"),
				children: /* @__PURE__ */ (0, $.jsx)("div", {
					id: "backupKeepSetting",
					className: "shrink-0",
					children: /* @__PURE__ */ (0, $.jsx)(Pn, {
						"aria-label": J("settings:retention.backups"),
						selectedKey: String(t.data?.backup_keep ?? 5),
						isDisabled: r,
						onSelectionChange: (e) => {
							e !== null && i({ backup_keep: Number(e) });
						},
						children: Xu.map((e) => /* @__PURE__ */ (0, $.jsx)(In, {
							id: String(e),
							children: J("settings:retention.copies", { count: e })
						}, e))
					})
				})
			}), /* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:retention.logs"),
				description: J("settings:retention.logsHelp"),
				children: /* @__PURE__ */ (0, $.jsx)("div", {
					id: "logDaysSetting",
					className: "shrink-0",
					children: /* @__PURE__ */ (0, $.jsx)(Pn, {
						"aria-label": J("settings:retention.logs"),
						selectedKey: String(t.data?.log_days ?? 183),
						isDisabled: r,
						onSelectionChange: (e) => {
							e !== null && i({ log_days: Number(e) });
						},
						children: Zu.map((e) => /* @__PURE__ */ (0, $.jsx)(In, {
							id: String(e),
							children: Qu(e)
						}, e))
					})
				})
			})] }),
			t.error ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(gn, {
					titleKey: "settings:retention.loadFailed",
					query: t
				})
			}) : null,
			n.error ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(M, { children: n.error })
			}) : null
		]
	});
}
// src/react/settings/library-sharing-settings.tsx
function ed({ value: e }) {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("ul", {
		className: "list-disc space-y-2 pl-5",
		children: Zi(e.fields, e.field_codes).map((e) => /* @__PURE__ */ (0, $.jsx)("li", { children: /* @__PURE__ */ (0, $.jsx)(F, { children: e }) }, e))
	}), /* @__PURE__ */ (0, $.jsx)(F, { children: W(e, "notice") })] });
}
function td({ value: e }) {
	let t = e.participation, n = {
		"not-attempted": J("settings:librarySharing.notSent"),
		queued: J("settings:librarySharing.waiting"),
		accepted: J("settings:librarySharing.sent"),
		failed: J("settings:librarySharing.sendFailed"),
		unknown: J("settings:librarySharing.resultUnknown"),
		blocked: J("settings:librarySharing.blocked")
	}, r = {
		queued: "progress",
		accepted: "success",
		failed: "error",
		unknown: "warning",
		blocked: "warning"
	};
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		e.consent_state === "needs-consent" ? /* @__PURE__ */ (0, $.jsxs)(V, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsx)("span", {
				className: "self-start",
				children: /* @__PURE__ */ (0, $.jsx)(Kn, {
					tone: "warning",
					children: J("settings:librarySharing.needsConsent")
				})
			}), /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:librarySharing.fieldsChanged") })]
		}) : null,
		t ? /* @__PURE__ */ (0, $.jsxs)(V, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsx)(It, { children: /* @__PURE__ */ (0, $.jsx)(N, {
				term: J("settings:librarySharing.participation"),
				children: /* @__PURE__ */ (0, $.jsx)(Kn, {
					"aria-label": J("settings:librarySharing.participation"),
					tone: t.pending_state ? "progress" : r[t.status] || "neutral",
					children: t.pending_state ? t.pending_state === "disabled" ? J("settings:librarySharing.pendingOff") : J("settings:librarySharing.pendingOn") : n[t.status] || J("settings:librarySharing.resultUnknown")
				})
			}) }), e.last_sent_at ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:librarySharing.lastSentAt", { date: new Date(e.last_sent_at).toLocaleDateString(oi) }) }) : null]
		}) : null,
		e.enabled && e.last_attempt?.snapshot_id ? /* @__PURE__ */ (0, $.jsxs)(V, {
			divided: !0,
			children: [
				/* @__PURE__ */ (0, $.jsxs)(It, { children: [/* @__PURE__ */ (0, $.jsx)(N, {
					term: J("settings:librarySharing.snapshot"),
					children: /* @__PURE__ */ (0, $.jsx)(Kn, {
						tone: r[e.last_attempt.status || ""] || "neutral",
						children: n[e.last_attempt.status || ""] || J("settings:librarySharing.waitingData")
					})
				}), /* @__PURE__ */ (0, $.jsx)(N, {
					term: J("settings:librarySharing.snapshotId"),
					children: e.last_attempt.snapshot_id
				})] }),
				e.last_attempt.raw_bytes !== void 0 && e.last_attempt.compressed_bytes !== void 0 ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:librarySharing.snapshotSizes", {
					raw: (e.last_attempt.raw_bytes / 1024).toFixed(1),
					compressed: (e.last_attempt.compressed_bytes / 1024).toFixed(1)
				}) }) : null,
				e.last_attempt.status === "accepted" ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:librarySharing.acceptedHelp") }) : null
			]
		}) : null,
		e.enabled && e.last_attempt?.status === "failed" ? /* @__PURE__ */ (0, $.jsxs)(V, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsx)("span", {
				className: "self-start",
				children: /* @__PURE__ */ (0, $.jsx)(Kn, {
					tone: e.last_attempt.attempted ? "error" : "warning",
					children: e.last_attempt.attempted ? J("settings:librarySharing.uploadFailed") : J("settings:librarySharing.retryPending")
				})
			}), /* @__PURE__ */ (0, $.jsx)(M, { children: e.last_attempt.attempted ? J("settings:librarySharing.failedThisWeek") : J("settings:librarySharing.incomplete") })]
		}) : null,
		e.enabled && e.last_attempt?.status === "waiting-data" ? /* @__PURE__ */ (0, $.jsxs)(V, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsx)("span", {
				className: "self-start",
				children: /* @__PURE__ */ (0, $.jsx)(Kn, { children: J("settings:librarySharing.waitingData") })
			}), /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:librarySharing.waitingDataHelp") })]
		}) : null,
		e.enabled && e.last_attempt?.status === "unknown" ? /* @__PURE__ */ (0, $.jsxs)(V, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsx)("span", {
				className: "self-start",
				children: /* @__PURE__ */ (0, $.jsx)(Kn, {
					tone: "warning",
					children: J("settings:librarySharing.resultUnknown")
				})
			}), /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:librarySharing.resultUnknownHelp") })]
		}) : null
	] });
}
function nd({ preview: e }) {
	let t = JSON.stringify(e.data, null, 2);
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:librarySharing.snapshotSizes", {
			raw: (e.bytes / 1024).toFixed(1),
			compressed: (e.compressed_bytes / 1024).toFixed(1)
		}) }),
		/* @__PURE__ */ (0, $.jsx)(ft, {
			code: t,
			language: "json",
			label: J("settings:librarySharing.previewLabel"),
			maxCharacters: 24e3
		}),
		t.length > 24e3 ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:librarySharing.truncated") }) : null
	] });
}
// src/react/settings/seed-sharing-details.tsx
function rd() {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)("ul", {
			className: "list-disc space-y-2 pl-5",
			children: [
				"works",
				"entities",
				"decisions",
				"images",
				"sources"
			].map((e) => /* @__PURE__ */ (0, $.jsx)("li", { children: /* @__PURE__ */ (0, $.jsx)(F, { children: J(`settings:seedSharing.${e}`) }) }, e))
		}),
		/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:seedSharing.excluded") }),
		/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:seedSharing.independent") }),
		/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:seedSharing.notice") })
	] });
}
function id({ value: e }) {
	let t = e.last_attempt.status;
	return /* @__PURE__ */ (0, $.jsxs)(V, {
		divided: !0,
		children: [
			/* @__PURE__ */ (0, $.jsx)(Kn, {
				className: "self-start",
				tone: t === "failed" ? "error" : t === "accepted" ? "success" : "neutral",
				children: J(t ? `settings:seedSharing.status.${t}` : "settings:librarySharing.notSent")
			}),
			t === "accepted" ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:seedSharing.acceptedHelp") }) : null,
			e.name_candidates && Object.values(e.name_candidates).some(Boolean) ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:seedSharing.names", { ...e.name_candidates }) }) : null
		]
	});
}
function ad({ preview: e }) {
	let t = JSON.stringify(e.data, null, 2);
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(ft, {
		code: t,
		language: "json",
		label: J("settings:seedSharing.previewData"),
		maxCharacters: 24e3
	}), t.length > 24e3 ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:librarySharing.truncated") }) : null] });
}
// src/react/settings/sharing-choice.tsx
function od({ label: e, description: t, selected: n, available: r, disabled: i, busy: a = !1, onChange: o }) {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(R, { children: /* @__PURE__ */ (0, $.jsx)(B, {
		label: e,
		description: t,
		children: /* @__PURE__ */ (0, $.jsx)(qn, {
			"aria-label": e,
			isSelected: n,
			isDisabled: i,
			onChange: o,
			...U(a)
		})
	}) }), r === !1 ? /* @__PURE__ */ (0, $.jsx)(V, {
		divided: !0,
		children: /* @__PURE__ */ (0, $.jsx)(Kn, {
			className: "self-start",
			children: J("settings:librarySharing.unavailable")
		})
	}) : null] });
}
// src/react/settings/community-sharing-settings.tsx
var sd = "/api/configuration/community-sharing", cd = ["community-sharing"];
async function ld(e) {
	let t = await sr(sd, e);
	if (!t?.library || !t.metadata || !t.product_usage) throw Error(J("settings:communitySharing.readFailed"));
	return t;
}
function ud(e) {
	let t = JSON.stringify({
		library: e.library.data,
		public_metadata: e.metadata.data
	}, null, 2), n = URL.createObjectURL(new Blob([t], { type: "application/json" })), r = document.createElement("a");
	r.href = n, r.download = "peach-community-sharing-preview.json", r.click(), setTimeout(() => URL.revokeObjectURL(n), 1e3);
}
function dd({ title: e, children: t }) {
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-2",
		children: [/* @__PURE__ */ (0, $.jsx)("p", {
			className: "text-body-semibold text-text-primary",
			children: e
		}), t]
	});
}
function fd({ active: e, receipt: t }) {
	let n = wa(), r = X({
		queryKey: cd,
		enabled: e,
		queryFn: ({ signal: e }) => ld(e)
	}), [i, a] = (0, Z.useState)(null), o = (0, Z.useRef)(null);
	(0, Z.useEffect)(() => {
		i && o.current?.focus();
	}, [i]);
	let s = Y(), c = r.data, l = c?.library.enabled === !0, u = c?.metadata.enabled === !0, d = c?.product_usage.enabled === !0, f = l || u || d, p = l && u && d, m = c ? c.library.available && c.metadata.available && c.product_usage.available : void 0, h = f && !p, g = c?.library.participation, _ = c?.product_usage.delivery, v = !!(c && (c.library.consent_state === "needs-consent" || c.library.last_sent_at || c.library.last_attempt?.status || g?.pending_state || g?.status && g.status !== "not-attempted" || c.metadata.last_attempt.status || _ || Object.values(c.metadata.name_candidates ?? {}).some(Boolean))), y = (e) => n.setQueryData(cd, e), b = () => void s.run("refresh", ld, y), x = () => void s.run("preview", async (e) => {
		let [t, n] = await Promise.all([sr("/api/configuration/library-sharing/preview", e), sr("/api/configuration/seed-sharing/preview", e)]);
		return {
			library: t,
			metadata: n
		};
	}, a), S = (e) => void s.run("save", (t) => H(sd, {
		enabled: e,
		...e && i ? {
			consent: !0,
			library: {
				token: i.library.token,
				schema: i.library.schema
			},
			metadata: {
				token: i.metadata.token,
				schema: i.metadata.schema
			}
		} : {}
	}, "POST", t), (e) => {
		y(e), a(null), e.failed?.length || t(J("settings:communitySharing.saved"));
	}, (e) => {
		s.setError(G(e)), r.refetch();
	});
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)(od, {
			label: J("settings:communitySharing.enable"),
			description: J("settings:communitySharing.description"),
			selected: f,
			available: m,
			disabled: !c,
			busy: !!s.busy,
			onChange: (e) => e ? x() : S(!1)
		}),
		h ? /* @__PURE__ */ (0, $.jsx)(V, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(Kn, {
				className: "self-start",
				tone: "warning",
				children: J("settings:communitySharing.partial")
			})
		}) : null,
		c && i ? /* @__PURE__ */ (0, $.jsx)("section", {
			"aria-labelledby": "community-sharing-preview",
			children: /* @__PURE__ */ (0, $.jsxs)(V, {
				divided: !0,
				children: [
					/* @__PURE__ */ (0, $.jsx)("h4", {
						id: "community-sharing-preview",
						ref: o,
						tabIndex: -1,
						className: "text-body-semibold text-text-primary",
						children: J("settings:communitySharing.previewTitle")
					}),
					/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:communitySharing.productUsageScope") }),
					/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:librarySharing.previewSummary", {
						count: i.library.data.library.length,
						uncoded: i.library.data.coverage.uncoded_items,
						size: (i.library.bytes / 1024).toFixed(1)
					}) }),
					/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:seedSharing.summary", {
						count: i.metadata.data.claims.length,
						omitted: i.metadata.data.omitted,
						size: (i.metadata.bytes / 1024).toFixed(1)
					}) }),
					/* @__PURE__ */ (0, $.jsx)(Tt, {
						summary: J("settings:communitySharing.previewDetails"),
						children: /* @__PURE__ */ (0, $.jsxs)("div", {
							className: "flex min-w-0 flex-col gap-6",
							children: [/* @__PURE__ */ (0, $.jsxs)(dd, {
								title: J("settings:communitySharing.study"),
								children: [/* @__PURE__ */ (0, $.jsx)(ed, { value: c.library }), /* @__PURE__ */ (0, $.jsx)(nd, { preview: i.library })]
							}), /* @__PURE__ */ (0, $.jsxs)(dd, {
								title: J("settings:seedSharing.title"),
								children: [/* @__PURE__ */ (0, $.jsx)(rd, {}), /* @__PURE__ */ (0, $.jsx)(ad, { preview: i.metadata })]
							})]
						})
					})
				]
			})
		}) : null,
		c?.failed?.length || r.isError || s.error ? /* @__PURE__ */ (0, $.jsx)(V, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(M, { children: s.error || (c?.failed?.length ? J("settings:communitySharing.saveFailed") : J("settings:communitySharing.readFailed")) })
		}) : null,
		c && !i && v ? /* @__PURE__ */ (0, $.jsx)("div", {
			id: "seedSharing",
			children: /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsxs)(Tt, {
					summary: J("settings:communitySharing.deliveryStatus"),
					children: [
						_ ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:communitySharing.productDelivery." + _.status) }) : null,
						/* @__PURE__ */ (0, $.jsx)(dd, {
							title: J("settings:communitySharing.study"),
							children: /* @__PURE__ */ (0, $.jsx)(td, { value: c.library })
						}),
						/* @__PURE__ */ (0, $.jsx)(dd, {
							title: J("settings:seedSharing.title"),
							children: /* @__PURE__ */ (0, $.jsx)(id, { value: c.metadata })
						})
					]
				})
			})
		}) : null,
		/* @__PURE__ */ (0, $.jsx)(P, {
			status: c && !i && !v ? /* @__PURE__ */ (0, $.jsx)("span", {
				id: "seedSharing",
				children: /* @__PURE__ */ (0, $.jsx)(Kn, {
					"aria-label": J("settings:communitySharing.deliveryStatus"),
					children: J("settings:librarySharing.notSent")
				})
			}) : void 0,
			children: i ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				/* @__PURE__ */ (0, $.jsx)(j, {
					variant: "secondary",
					onClick: () => a(null),
					children: J("settings:shared.cancel")
				}),
				/* @__PURE__ */ (0, $.jsx)(j, {
					variant: "secondary",
					onClick: () => ud(i),
					children: J("settings:librarySharing.downloadPreview")
				}),
				p ? null : /* @__PURE__ */ (0, $.jsx)(j, {
					variant: "primary",
					disabled: !m,
					onClick: () => S(!0),
					...U(s.busy === "save"),
					children: J("settings:communitySharing.agree")
				})
			] }) : /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [v || f || r.isError ? /* @__PURE__ */ (0, $.jsx)(j, {
				variant: "secondary",
				onClick: b,
				...U(s.busy === "refresh"),
				children: J("settings:communitySharing.refresh")
			}) : null, /* @__PURE__ */ (0, $.jsx)(j, {
				variant: "secondary",
				disabled: !c,
				onClick: x,
				...U(s.busy === "preview"),
				children: J(h ? "settings:communitySharing.complete" : "settings:communitySharing.preview")
			})] })
		})
	] });
}
// src/react/settings/remote-reporting-settings.tsx
function pd({ value: e, onChange: t, busy: n = !1 }) {
	return /* @__PURE__ */ (0, $.jsx)(od, {
		label: J("settings:dataSharing.reportErrors"),
		description: J("settings:dataSharing.reportErrorsHelp"),
		selected: e.usage && e.errors,
		available: e.available,
		busy: n,
		onChange: (n) => t({
			...e,
			usage: n,
			errors: n
		})
	});
}
function md({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e), i = Y(), a = Object.values(n.delivery ?? {}).flatMap((e) => e.last_sent_at ? [Date.parse(e.last_sent_at)] : []).filter(Number.isFinite), o = a.length ? Math.max(...a) : null;
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)(pd, {
			value: n,
			busy: i.busy === "save",
			onChange: (e) => {
				i.run("save", (t) => H("/api/configuration/remote-reporting", {
					usage: e.usage,
					errors: e.errors
				}, "POST", t), (e) => {
					r(e), t(J("settings:diagnosticsReporting.saved"));
				});
			}
		}),
		/* @__PURE__ */ (0, $.jsxs)(V, {
			divided: !0,
			children: [/* @__PURE__ */ (0, $.jsxs)(Tt, {
				summary: J("settings:diagnosticsReporting.fieldsAndRules"),
				children: [
					/* @__PURE__ */ (0, $.jsx)(F, { children: q(n.field_codes?.usage ?? "", n.fields.usage) }),
					/* @__PURE__ */ (0, $.jsx)(F, { children: q(n.field_codes?.errors ?? "", n.fields.errors) }),
					/* @__PURE__ */ (0, $.jsx)(F, { children: W(n, "notice") })
				]
			}), o === null ? null : /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:librarySharing.lastSentAt", { date: new Date(o).toLocaleDateString(oi) }) })]
		}),
		i.error ? /* @__PURE__ */ (0, $.jsx)(V, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(M, { children: i.error })
		}) : null
	] });
}
// src/react/evilcharts/registry/charts/recharts-pie-chart.tsx
var hd = 5, gd = 2e3, _d = 0, vd = "80%", yd = 0, bd = 0, xd = 0, Sd = 360, Cd = [], wd = (0, Z.createContext)(null);
function Td() {
	let e = (0, Z.use)(wd);
	if (!e) throw Error("Pie chart parts (<Pie />, <Tooltip />, …) must be used within <EvilPieChart />");
	return e;
}
function Ed({ config: e, data: t, dataKey: n, nameKey: r, children: i, className: a, chartProps: o, defaultSelectedSector: s = null, onSelectionChange: c, isLoading: l = !1 }) {
	let [u, d] = (0, Z.useState)(s), f = (0, Z.useCallback)((e) => {
		if (d(e), e === null) {
			c?.(null);
			return;
		}
		let i = t.find((t) => t[r] === e);
		i && c?.({
			dataKey: e,
			value: i[n]
		});
	}, [
		t,
		n,
		r,
		c
	]), p = (0, Z.useMemo)(() => ({
		config: e,
		data: t,
		dataKey: n,
		nameKey: r,
		isLoading: l,
		selectedSector: u,
		selectSector: f
	}), [
		e,
		t,
		n,
		r,
		l,
		u,
		f
	]);
	return /* @__PURE__ */ (0, $.jsx)(wd, {
		value: p,
		children: /* @__PURE__ */ (0, $.jsxs)(rt, {
			className: a,
			config: e,
			children: [/* @__PURE__ */ (0, $.jsx)(Xt, { isLoading: l }), /* @__PURE__ */ (0, $.jsx)(yl, {
				id: "evil-charts-pie-chart",
				accessibilityLayer: !0,
				...o,
				children: i
			})]
		})
	});
}
var Dd = () => null, Od = (e, t) => {
	let n = null;
	return Z.Children.forEach(e, (e) => {
		if (!(0, Z.isValidElement)(e) || e.type !== Dd) return;
		let { dataKey: r, labelListProps: i } = e.props;
		n = /* @__PURE__ */ (0, $.jsx)(Kt, {
			dataKey: r ?? t,
			stroke: "none",
			fontSize: 12,
			fontWeight: 500,
			fill: "currentColor",
			className: "fill-background",
			...i
		});
	}), n;
}, kd = ({ id: e, config: t }) => /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: Object.entries(t).map(([t, n]) => {
	let r = Kr(n);
	return /* @__PURE__ */ (0, $.jsx)("linearGradient", {
		id: `${e}-colors-${t}`,
		x1: "0",
		y1: "0",
		x2: "1",
		y2: "1",
		children: r === 1 ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("stop", {
			offset: "0%",
			stopColor: `var(--color-${t}-0)`
		}), /* @__PURE__ */ (0, $.jsx)("stop", {
			offset: "100%",
			stopColor: `var(--color-${t}-0)`
		})] }) : Array.from({ length: r }, (e, n) => {
			let i = `${n / (r - 1) * 100}%`;
			return /* @__PURE__ */ (0, $.jsx)("stop", {
				offset: i,
				stopColor: `var(--color-${t}-${n}, var(--color-${t}-0))`
			}, i);
		})
	}, `${e}-colors-${t}`);
}) }), Ad = ({ id: e, glowingSectors: t }) => /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: t.map((t) => /* @__PURE__ */ (0, $.jsxs)("filter", {
	id: `${e}-glow-${t}`,
	x: "-100%",
	y: "-100%",
	width: "300%",
	height: "300%",
	children: [
		/* @__PURE__ */ (0, $.jsx)("feGaussianBlur", {
			in: "SourceGraphic",
			stdDeviation: "8",
			result: "blur"
		}),
		/* @__PURE__ */ (0, $.jsx)("feColorMatrix", {
			in: "blur",
			type: "matrix",
			values: "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.5 0",
			result: "glow"
		}),
		/* @__PURE__ */ (0, $.jsxs)("feMerge", { children: [/* @__PURE__ */ (0, $.jsx)("feMergeNode", { in: "glow" }), /* @__PURE__ */ (0, $.jsx)("feMergeNode", { in: "SourceGraphic" })] })
	]
}, `${e}-glow-${t}`)) }), jd = Array.from({ length: hd }, (e, t) => ({
	name: `loading${t}`,
	value: 100 / hd
})), Md = (e) => {
	let { index: t = 0, ...n } = e, r = t / hd * (gd / 1e3);
	return /* @__PURE__ */ (0, $.jsx)(Si.g, {
		initial: { opacity: .15 },
		animate: { opacity: [
			.15,
			.5,
			.15
		] },
		transition: {
			duration: gd / 1e3,
			delay: r,
			repeat: 1e400,
			ease: "easeInOut"
		},
		children: /* @__PURE__ */ (0, $.jsx)(kn, {
			...n,
			fill: "currentColor"
		})
	});
};
Ed.Pie = function({ variant: e = "gradient", innerRadius: t = _d, outerRadius: n = vd, cornerRadius: r = yd, paddingAngle: i = bd, startAngle: a = xd, endAngle: o = Sd, isClickable: s = !1, glowingSectors: c = Cd, children: l, pieProps: u }) {
	let { config: d, data: f, dataKey: p, nameKey: m, isLoading: h, selectedSector: g, selectSector: _ } = Td(), v = (0, Z.useId)().replace(/:/g, "");
	if (h) return /* @__PURE__ */ (0, $.jsx)(dl, {
		data: jd,
		dataKey: "value",
		nameKey: "name",
		innerRadius: t,
		outerRadius: n,
		cornerRadius: r,
		paddingAngle: i,
		startAngle: a,
		endAngle: o,
		strokeWidth: 0,
		isAnimationActive: !1,
		shape: (e) => /* @__PURE__ */ (0, $.jsx)(Md, { ...e })
	});
	let y = Od(l, p), b = f.map((e) => ({
		...e,
		fill: `url(#${v}-colors-${e[m]})`
	}));
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(dl, {
		data: b,
		dataKey: p,
		nameKey: m,
		innerRadius: t,
		outerRadius: n,
		cornerRadius: r,
		paddingAngle: i,
		startAngle: a,
		endAngle: o,
		strokeWidth: 0,
		isAnimationActive: !0,
		style: s ? { cursor: "pointer" } : void 0,
		onClick: (e, t) => {
			if (!s) return;
			let n = f[t]?.[m];
			_(g === n ? null : n);
		},
		shape: (e) => {
			let t = f[e.index ?? 0]?.[m], n = c.includes(t), r = s && g !== null && g !== t;
			return /* @__PURE__ */ (0, $.jsx)(kn, {
				...e,
				fill: `url(#${v}-colors-${t})`,
				filter: n ? `url(#${v}-glow-${t})` : void 0,
				stroke: i < 0 ? "var(--background)" : "none",
				strokeWidth: i < 0 ? 5 : 0,
				opacity: r ? .15 : 1,
				className: "transition-opacity duration-200"
			});
		},
		...u,
		children: y
	}), /* @__PURE__ */ (0, $.jsxs)("defs", { children: [/* @__PURE__ */ (0, $.jsx)(kd, {
		id: v,
		config: d,
		variant: e
	}), c.length > 0 && /* @__PURE__ */ (0, $.jsx)(Ad, {
		id: v,
		glowingSectors: c
	})] })] });
}, Ed.Label = Dd, Ed.Tooltip = function({ variant: e, roundness: t, defaultIndex: n }) {
	let { isLoading: r, nameKey: i } = Td();
	return r ? null : /* @__PURE__ */ (0, $.jsx)(st, {
		defaultIndex: n,
		content: /* @__PURE__ */ (0, $.jsx)(ct, {
			nameKey: i,
			hideLabel: !0,
			roundness: t,
			variant: e
		})
	});
}, Ed.Legend = function({ variant: e, align: t = "center", verticalAlign: n = "bottom", isClickable: r = !1 }) {
	let { nameKey: i, selectedSector: a, selectSector: o } = Td();
	return /* @__PURE__ */ (0, $.jsx)(it, {
		verticalAlign: n,
		align: t,
		content: /* @__PURE__ */ (0, $.jsx)(at, {
			selected: a,
			onSelectChange: o,
			isClickable: r,
			nameKey: i,
			variant: e
		})
	});
}, Ed.Background = function({ variant: e = "dots" }) {
	return /* @__PURE__ */ (0, $.jsx)(nt, { variant: e });
};
// src/react/settings/storage-charts.tsx
var Nd = {
	database: "var(--color-chart-1)",
	backups: "var(--color-chart-2)",
	playback: "var(--color-chart-3)",
	thumbnails: "var(--color-chart-4)",
	previews: "var(--color-chart-5)",
	downloads: "var(--color-chart-6)",
	follow_snapshots: "var(--color-chart-7)",
	records: "var(--color-chart-8)",
	project_archives: "var(--color-chart-9)"
}, Pd = "var(--color-text-tertiary)", Fd = {
	database: "bg-chart-1",
	backups: "bg-chart-2",
	playback: "bg-chart-3",
	thumbnails: "bg-chart-4",
	previews: "bg-chart-5",
	downloads: "bg-chart-6",
	follow_snapshots: "bg-chart-7",
	records: "bg-chart-8",
	project_archives: "bg-chart-9"
}, Id = (e) => Br(e);
function Ld(e) {
	let t = e.filter((e) => Nd[e.key] && e.bytes > 0).map((e) => ({
		key: e.key,
		target: e.key,
		label: e.label,
		bytes: e.bytes,
		color: Nd[e.key]
	})), n = e.filter((e) => !Nd[e.key]), r = n.reduce((e, t) => e + t.bytes, 0), i = n.find((e) => e.bytes > 0)?.key ?? "";
	return r > 0 ? [...t, {
		key: "rest",
		target: i,
		label: J("settings:storageCharts.rest"),
		bytes: r,
		color: Pd
	}] : t;
}
function Rd({ storage: e, onPick: t }) {
	let n = e.usage, r = Ld(n.categories), i = Object.fromEntries(r.map((e) => [e.key, {
		label: e.label,
		colors: sa(e.color)
	}])), a = r.map((e) => ({
		slice: e.key,
		value: e.bytes
	}));
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex flex-col gap-5 md:flex-row md:items-center",
		children: [/* @__PURE__ */ (0, $.jsxs)("div", {
			className: "relative mx-auto size-48 flex-none",
			role: "img",
			"aria-label": J("settings:storageCharts.categoryShare", { size: Id(n.total_bytes) }),
			children: [/* @__PURE__ */ (0, $.jsxs)(Ed, {
				data: a,
				dataKey: "value",
				nameKey: "slice",
				config: i,
				className: "aspect-square size-48 flex-none",
				children: [/* @__PURE__ */ (0, $.jsx)(Ed.Pie, {
					innerRadius: "68%",
					outerRadius: "100%",
					paddingAngle: 1,
					cornerRadius: 3
				}), /* @__PURE__ */ (0, $.jsx)(ot, {
					nameKey: "slice",
					hideLabel: !0,
					format: Id
				})]
			}), /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "pointer-events-none absolute inset-0 flex flex-col items-center justify-center",
				children: [/* @__PURE__ */ (0, $.jsx)("b", {
					className: "text-title-2-medium tabular-nums text-text-primary",
					children: Id(n.total_bytes)
				}), /* @__PURE__ */ (0, $.jsx)("small", {
					className: "text-caption-1-regular tabular-nums text-text-secondary",
					children: J("settings:storageCharts.fileCount", { count: n.total_files })
				})]
			})]
		}), /* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 flex-1 flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)("ul", {
				className: "flex flex-wrap gap-x-4 gap-y-1.5",
				"aria-label": J("settings:storageCharts.legend"),
				children: r.map((e) => /* @__PURE__ */ (0, $.jsxs)("li", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, $.jsx)("i", {
						"aria-hidden": !0,
						className: wr(Yn, Fd[e.key] || "bg-text-tertiary")
					}), /* @__PURE__ */ (0, $.jsxs)(Yt, {
						variant: "secondary",
						size: "xs",
						"aria-label": J("settings:storageCharts.showCategory", {
							category: e.label,
							size: Id(e.bytes)
						}),
						onClick: () => t(e.target),
						children: [
							e.label,
							" ",
							/* @__PURE__ */ (0, $.jsx)("span", {
								className: "tabular-nums text-text-primary",
								children: Id(e.bytes)
							})
						]
					})]
				}, e.key))
			}), /* @__PURE__ */ (0, $.jsx)(zd, { storage: e })]
		})]
	});
}
function zd({ storage: e }) {
	if (e.total_bytes === null || e.free_bytes === null || !e.usage) return null;
	let t = Math.min(e.usage.total_bytes, e.total_bytes), n = e.free_bytes, r = Math.max(0, e.total_bytes - n - t), i = {
		peach: {
			label: J("settings:storageCharts.peachData"),
			colors: sa("var(--color-border-focus-ring)")
		},
		others: {
			label: J("settings:storageCharts.otherFiles"),
			colors: sa(Pd)
		},
		free: {
			label: J("settings:storageCharts.free"),
			colors: sa("var(--color-background-tertiary-default)")
		}
	};
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex flex-col gap-2",
		children: [/* @__PURE__ */ (0, $.jsx)("p", {
			className: "text-caption-1-regular text-text-secondary",
			children: J("settings:storageCharts.diskSummary", {
				total: Id(e.total_bytes),
				systemDrive: e.system_drive ? J("settings:storageCharts.systemDrive") : "",
				share: ((t) => {
					let n = t / e.total_bytes * 100;
					return n < .1 ? J("settings:storageCharts.underTenthPercent") : `${n.toFixed(+(n < 10))}%`;
				})(t),
				free: Id(n)
			})
		}), /* @__PURE__ */ (0, $.jsxs)(jt, {
			data: [{
				disk: J("settings:libraryIcons.hardDrive"),
				peach: t,
				others: r,
				free: n
			}],
			config: i,
			layout: "horizontal",
			stackType: "percent",
			barRadius: 4,
			chartProps: { margin: {
				top: 0,
				right: 0,
				bottom: 0,
				left: 0
			} },
			className: "aspect-auto h-6 flex-none",
			children: [
				/* @__PURE__ */ (0, $.jsx)(jt.YAxis, {
					dataKey: "disk",
					hide: !0
				}),
				/* @__PURE__ */ (0, $.jsx)(jt.XAxis, { hide: !0 }),
				/* @__PURE__ */ (0, $.jsx)(jt.Bar, { dataKey: "peach" }),
				/* @__PURE__ */ (0, $.jsx)(jt.Bar, { dataKey: "others" }),
				/* @__PURE__ */ (0, $.jsx)(jt.Bar, { dataKey: "free" }),
				/* @__PURE__ */ (0, $.jsx)(ot, {
					hideLabel: !0,
					format: Id
				})
			]
		})]
	});
}
// src/react/settings/storage-budget-settings.tsx
var Bd = [
	[
		"minimum_free_gib",
		J("settings:storageLimits.reservedSpace"),
		J("settings:storageLimits.reservedSpaceHelp")
	],
	[
		"data_max_gib",
		J("settings:storageLimits.dataLimit"),
		J("settings:storageLimits.dataLimitHelp")
	],
	[
		"cache_max_gib",
		J("settings:storageLimits.cacheLimit"),
		J("settings:storageLimits.cacheLimitHelp")
	]
], Vd = (e) => !e.trim() || /^\d+$/.test(e.trim()) && Number(e) <= 1048576 ? "" : J("settings:storageLimits.invalidLimit"), Hd = (e) => Zi(e.reasons, e.reason_codes?.map((e) => e?.code ?? null), e.reason_codes?.map((e) => e?.params ?? null));
function Ud({ initial: e, after: t, receipt: n }) {
	let [r, i] = (0, Z.useState)(e.policy), a = Y(W(e, "error")), [o, s] = (0, Z.useState)({}), c = xl(), l = (e, t) => i((n) => n && {
		...n,
		[e]: t
	}), u = e.last_check;
	if (!r) return /* @__PURE__ */ (0, $.jsx)(z, {
		title: J("settings:storageLimits.title"),
		children: /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(M, { children: a.error || J("settings:storageLimits.loadFailed") }) })
	});
	let d = (e) => {
		let t = o[e] ?? (r[e] ? String(r[e]) : "");
		return {
			"data-settings-field": e,
			value: t,
			validationBehavior: "aria",
			isInvalid: !!c.errors[e],
			hint: c.errors[e],
			onBlur: () => c.update(e, Vd(t)),
			onChange: (t) => {
				s((n) => ({
					...n,
					[e]: t
				})), c.update(e);
			}
		};
	};
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		id: "storageBudgetSettings",
		title: J("settings:storageLimits.title"),
		onSubmit: (e) => {
			e.preventDefault();
			let o = r.enabled ? Bd.map(([e]) => e) : [], l = Object.fromEntries(o.map((e) => [e, Vd(d(e).value)]));
			if (!c.check(e.currentTarget, l)) return;
			let { enabled: u, auto_clean: f, minimum_free_gib: p, data_max_gib: m, cache_max_gib: h } = r, g = {
				enabled: u,
				auto_clean: f,
				minimum_free_gib: p,
				data_max_gib: m,
				cache_max_gib: h
			};
			for (let e of o) g[e] = Number(d(e).value);
			a.run("save", (e) => H("/api/configuration/storage/policy", g, "POST", e), (e) => {
				s({}), i(e.budget?.policy ?? g), t(e), n(J("settings:storageLimits.saved"));
			});
		},
		children: [
			/* @__PURE__ */ (0, $.jsxs)(R, { children: [/* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:storageLimits.enable"),
				description: J("settings:storageLimits.enableHelp"),
				children: /* @__PURE__ */ (0, $.jsx)(qn, {
					"aria-label": J("settings:storageLimits.enable"),
					isSelected: r.enabled,
					isDisabled: !!a.busy,
					onChange: (e) => l("enabled", e)
				})
			}), r.enabled ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [Bd.map(([e, t, n]) => /* @__PURE__ */ (0, $.jsx)(B, {
				label: t,
				description: n,
				children: /* @__PURE__ */ (0, $.jsx)(_t, {
					"aria-label": J("settings:storageLimits.limitGib", { label: t }),
					unit: "GiB",
					size: "small",
					minValue: 0,
					maxValue: 1048576,
					className: "w-44 shrink-0",
					placeholder: J(e === "minimum_free_gib" ? "settings:shared.auto" : "settings:shared.noLimit"),
					...d(e),
					isDisabled: !!a.busy
				})
			}, e)), /* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:storageLimits.autoClean"),
				description: J("settings:storageLimits.autoCleanHelp"),
				children: /* @__PURE__ */ (0, $.jsx)(qn, {
					"aria-label": J("settings:storageLimits.autoClean"),
					isSelected: r.auto_clean,
					isDisabled: !!a.busy,
					onChange: (e) => l("auto_clean", e)
				})
			})] }) : null] }),
			r.enabled ? /* @__PURE__ */ (0, $.jsxs)(V, {
				divided: !0,
				children: [
					/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:storageLimits.limitsHelp") }),
					u?.paused ? /* @__PURE__ */ (0, $.jsx)(M, { children: J("settings:storageLimits.pausedWithReasons", { reasons: Hd(u).join(J("shell:format.semicolonSeparator")) }) }) : null,
					a.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: a.error }) : null
				]
			}) : a.error ? /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(M, { children: a.error }) }) : null,
			/* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(j, {
				type: "submit",
				...U(a.busy === "save"),
				children: J("settings:shared.saveSettings")
			}) })
		]
	});
}
// src/react/settings/storage-settings.tsx
var Wd = "/api/configuration/storage", Gd = 1500, Kd = 36e5, qd = 864e5, Jd = (e) => e instanceof Ye && fr(e.body)?.target || G(e);
function Yd(e) {
	if (e.free_bytes === null || e.total_bytes === null) return J("settings:shared.notFound");
	let t = J("settings:storageSpace.diskFreeOfTotal", {
		free: Br(e.free_bytes),
		total: Br(e.total_bytes)
	});
	return e.system_drive ? J("settings:storageSpace.systemDriveSuffix", { summary: t }) : t;
}
var Xd = (e) => e.cleanable && e.reclaimable > 0, Zd = (e) => ({
	...e,
	label: q(`storage.category.${e.key}.label`, e.label),
	description: q(`storage.category.${e.key}.description`, e.description),
	note: q(`storage.category.${e.key}.note`, e.note)
}), Qd = (e) => [W(e, "message"), ...(e.notes ?? []).map((t, n) => q(e.note_codes?.[n]?.code ?? "", t, e.note_codes?.[n]?.params))], $d = (e) => ({
	text: W(e, "text"),
	command: W(e, "command")
});
function ef({ job: e }) {
	let t = e.files || 0, n = e.expected_files || 0, r = {
		files: /* @__PURE__ */ (0, $.jsx)(Je, { value: t }),
		size: /* @__PURE__ */ (0, $.jsx)(Je, {
			value: e.bytes || 0,
			format: Br
		})
	};
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"aria-live": "polite",
		className: "flex flex-col gap-2",
		children: [n ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(mn, {
			label: J("settings:storageSpace.measureProgress"),
			value: Math.min(t, n * .99),
			max: n
		}), /* @__PURE__ */ (0, $.jsx)(F, { children: ca("settings:storageSpace.measuringOfLast", {
			count: t,
			expected: n
		}, r) })] }) : /* @__PURE__ */ (0, $.jsx)(Ke, {
			kind: "radar",
			label: J("settings:storageSpace.measuringLabel")
		}), n ? null : /* @__PURE__ */ (0, $.jsx)(F, { children: ca("settings:storageSpace.measuring", { count: t }, r) })]
	});
}
var tf = /* @__PURE__ */ new Set([
	"follow_snapshots",
	"source_snapshots",
	"project_archives"
]);
function nf({ category: e, selected: t, disabled: n, onToggle: r }) {
	let i = Xd(e), a = e.key === "follow_snapshots", o = a || e.key === "project_archives", s = e.cleanable ? e.reclaimable > 0 ? J("settings:storageSpace.afterCleanup", { effect: e.note }) : J("settings:storageSpace.nothingToClean") : o ? e.note : J("settings:storageSpace.cannotClean", { reason: e.note });
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"data-category": e.key,
		tabIndex: -1,
		className: wr(Tu, "items-start justify-start gap-3 scroll-mt-20 outline-none"),
		children: [
			e.cleanable ? /* @__PURE__ */ (0, $.jsx)(lt, {
				"aria-label": J("settings:storageSpace.cleanCategory", { category: e.label }),
				isSelected: t,
				isDisabled: !i || n,
				onChange: r,
				className: "mt-0.5"
			}) : /* @__PURE__ */ (0, $.jsx)("span", {
				"aria-hidden": !0,
				className: "w-4 shrink-0"
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-1 flex-col gap-0.5",
				children: [
					/* @__PURE__ */ (0, $.jsxs)("p", {
						className: "flex items-center gap-2 text-body-regular text-text-primary",
						children: [/* @__PURE__ */ (0, $.jsx)("i", {
							"aria-hidden": !0,
							className: wr("size-2.5 shrink-0 rounded-xs", Fd[e.key] || "bg-text-tertiary")
						}), /* @__PURE__ */ (0, $.jsx)("span", {
							"data-copy-key": `storage.category.${e.key}.label`,
							children: e.label
						})]
					}),
					/* @__PURE__ */ (0, $.jsx)("p", {
						"data-copy-key": `storage.category.${e.key}.description`,
						className: "text-body-2-regular text-text-secondary",
						children: e.description
					}),
					/* @__PURE__ */ (0, $.jsx)("p", {
						"data-copy-key": `storage.category.${e.key}.${e.cleanable && !i ? "empty" : "note"}`,
						className: "text-caption-1-regular text-text-tertiary",
						children: s
					}),
					a ? /* @__PURE__ */ (0, $.jsx)(Yt, {
						href: `${vn}#repair-item-follow-evidence`,
						size: "xs",
						trailingIcon: ri,
						className: "mt-1 self-start whitespace-normal",
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-copy-key": "storageSpace.reviewFollowSnapshots",
							children: J("settings:storageSpace.reviewFollowSnapshots")
						})
					}) : null
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex shrink-0 flex-col items-end gap-0.5 text-right",
				children: [/* @__PURE__ */ (0, $.jsx)(Je, {
					value: e.bytes,
					format: Br,
					className: "text-body-regular text-text-primary"
				}), i ? /* @__PURE__ */ (0, $.jsxs)("span", {
					className: "text-caption-1-regular text-text-secondary",
					children: [
						J("settings:storageSpace.canFree"),
						" ",
						Br(e.reclaimable)
					]
				}) : null]
			})
		]
	});
}
function rf({ initial: e, receipt: t, active: n = !0 }) {
	let [r, i] = (0, Z.useState)(e), [a, o] = (0, Z.useState)(""), [s, c] = (0, Z.useState)(/* @__PURE__ */ new Set()), l = Y(), u = r.job.state !== "idle", d = (0, Z.useRef)(u), f = (0, Z.useRef)(!1), p = (0, Z.useRef)(null);
	(0, Z.useEffect)(() => {
		n && !f.current && (f.current = !0, e.usage || e.job.state !== "idle" || document.body.classList.contains("peach-guiding") || l.run("measure", (e) => H(`${Wd}/measure`, {}, "POST", e), i));
	}, [
		n,
		e,
		l.run
	]), (0, Z.useEffect)(() => {
		if (!u) return;
		let e = new AbortController();
		return Oi({
			signal: e.signal,
			everyMs: Gd,
			limitMs: Kd,
			read: (e) => sr(Wd, e),
			apply: i,
			done: (e) => e.job.state === "idle"
		}), () => e.abort();
	}, [u]), (0, Z.useEffect)(() => {
		u ? d.current = !0 : d.current && (d.current = !1, c(/* @__PURE__ */ new Set()), r.job.error || t(W(r.job, "message") || J("settings:storageSpace.measured")));
	}, [u]);
	let m = () => void l.run("measure", (e) => H(`${Wd}/measure`, {}, "POST", e), i), h = r.usage && {
		...r.usage,
		categories: r.usage.categories.map(Zd)
	}, g = h?.categories.filter(Xd) ?? [], _ = g.filter((e) => s.has(e.key)), v = (e, t) => {
		if (!e.length) return;
		let n = e.reduce((e, t) => e + t.reclaimable, 0);
		br({
			title: t,
			body: J("settings:storageSpace.cleanBody", {
				size: Br(n),
				items: mi(e.map((e) => J("settings:storageSpace.cleanItem", {
					label: e.label,
					size: Br(e.reclaimable),
					effect: e.note
				})))
			}),
			confirmLabel: J("settings:storageSpace.cleanSize", { size: Br(n) }),
			holdToConfirm: !0,
			danger: e.some((e) => e.key === "backups"),
			onConfirm: async () => i(await H(`${Wd}/clean`, { categories: e.map((e) => e.key) }))
		});
	}, y = () => void l.run("relocate", async (e) => {
		let t = await Ei(r.data_root, (t) => H(rn, t, "POST", e), "data");
		if (!t) return;
		let n = r.usage ? Br(r.usage.total_bytes) : "";
		await br({
			title: J("settings:storageSpace.moveDataDirectory"),
			body: J("settings:storageSpace.moveConfirm", {
				size: n,
				from: r.data_root,
				to: t
			}),
			confirmLabel: J("settings:storageSpace.moveDataDirectory"),
			onConfirm: async () => {
				try {
					o(Qi(await H(`${Wd}/relocate`, { target: t })));
				} catch (e) {
					throw Error(Jd(e));
				}
			}
		});
	}, () => void 0), b = r.relocation.last, x = b && (b.state === "error" || (b.notes?.length ?? 0) > 0 || Date.now() - b.finished_at * 1e3 < qd), S = h?.categories.find((e) => e.key === r.job.category)?.label, C = a || (r.job.state === "cleaning" ? J("settings:storageSpace.cleaningCategory", { category: S || "" }) : r.job.state === "measuring" ? J("settings:storageSpace.measuringStatus") : _.length ? J("settings:storageSpace.selectedSummary", {
		count: _.length,
		size: Br(_.reduce((e, t) => e + t.reclaimable, 0))
	}) : h ? J("settings:storageSpace.measuredAt", { time: (/* @__PURE__ */ new Date(h.measured_at * 1e3)).toLocaleString(oi) }) : ""), w = u || !!a, T = (e) => {
		let t = p.current?.querySelector(`[data-category="${e}"]`);
		if (!t) return;
		let n = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		t.scrollIntoView({
			behavior: n ? "auto" : "smooth",
			block: "start"
		}), t.focus({ preventScroll: !0 });
	}, E = (e) => (t) => c((n) => {
		let r = new Set(n);
		return t ? r.add(e) : r.delete(e), r;
	});
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)(z, {
		id: "storageSettings",
		guide: "storage",
		title: J("settings:diskUsage.title"),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(It, { children: [/* @__PURE__ */ (0, $.jsx)(N, {
				term: J("settings:shared.dataDirectory"),
				children: /* @__PURE__ */ (0, $.jsx)(ln, {
					path: r.data_root,
					className: "text-body-regular text-text-primary",
					onRevealed: t
				})
			}), /* @__PURE__ */ (0, $.jsx)(N, {
				term: J("settings:diskUsage.disk"),
				children: Yd(r)
			})] }),
			/* @__PURE__ */ (0, $.jsxs)(V, {
				divided: !0,
				children: [
					r.job.state === "measuring" ? /* @__PURE__ */ (0, $.jsx)(ef, { job: r.job }) : null,
					h?.capacity_error ? /* @__PURE__ */ (0, $.jsxs)(M, { children: [J("settings:storageSpace.capacityIncomplete"), h.capacity_error] }) : null,
					h?.allocated_bytes == null ? null : /* @__PURE__ */ (0, $.jsxs)(F, { children: [
						J("settings:storageSpace.allocatedOnDisk"),
						" ",
						Br(h.allocated_bytes)
					] }),
					h ? /* @__PURE__ */ (0, $.jsxs)("div", {
						"data-storage-result": "",
						className: mr({
							variant: "outlined",
							padding: "none",
							className: "flex flex-col"
						}),
						children: [/* @__PURE__ */ (0, $.jsx)("div", {
							className: "border-b border-separator-border p-4",
							children: /* @__PURE__ */ (0, $.jsx)(Rd, {
								storage: h ? {
									...r,
									usage: h
								} : r,
								onPick: T
							})
						}), /* @__PURE__ */ (0, $.jsx)("div", {
							ref: p,
							className: "flex flex-col pl-4",
							children: h.categories.filter((e) => e.files > 0 || !tf.has(e.key)).map((e) => /* @__PURE__ */ (0, $.jsx)(nf, {
								category: e,
								selected: s.has(e.key),
								disabled: w,
								onToggle: E(e.key)
							}, e.key))
						})]
					}) : r.job.state === "measuring" ? null : /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:diskUsage.emptyHelp") }),
					r.relocation.available ? null : /* @__PURE__ */ (0, $.jsx)(F, { children: W(r.relocation, "message") }),
					!r.relocation.available && r.relocation.steps?.length ? /* @__PURE__ */ (0, $.jsxs)(Tt, {
						summary: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-copy-key": "settings.storageSpace.moveOnHost",
							children: J("settings:storageSpace.moveOnHost")
						}),
						children: [/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:storageSpace.containerPanel") }), /* @__PURE__ */ (0, $.jsx)(mt, {
							label: J("settings:storageSpace.moveOnHost"),
							steps: r.relocation.steps.map($d)
						})]
					}) : null,
					r.job.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: W(r.job, "message") }) : null,
					l.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: l.error }) : null,
					x && b ? b.state === "error" ? /* @__PURE__ */ (0, $.jsx)(M, { children: Qd(b).join(J("shell:format.semicolonSeparator")) }) : /* @__PURE__ */ (0, $.jsx)(F, { children: Qd(b).join(J("shell:format.semicolonSeparator")) }) : null
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)(P, {
				status: C ? /* @__PURE__ */ (0, $.jsx)("p", {
					role: a ? "status" : void 0,
					children: C
				}) : null,
				children: [
					h ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(j, {
						variant: "secondary",
						disabled: w || !_.length,
						...U(r.job.state === "cleaning" && _.length > 0),
						onClick: () => v(_, J("settings:storageSpace.cleanSelectedTitle")),
						children: J("settings:storageSpace.cleanSelected")
					}), /* @__PURE__ */ (0, $.jsx)(j, {
						variant: "secondary",
						disabled: w || !g.length,
						onClick: () => v(g, J("settings:storageSpace.cleanAllTitle")),
						children: J("settings:storageSpace.cleanAll")
					})] }) : null,
					r.relocation.available ? /* @__PURE__ */ (0, $.jsx)(j, {
						variant: "secondary",
						disabled: w || !h,
						onClick: y,
						...U(l.busy === "relocate"),
						children: J("settings:diskUsage.changeLocation")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(j, {
						disabled: !!a || r.job.state === "cleaning",
						onClick: m,
						...U(l.busy === "measure" || r.job.state === "measuring"),
						children: J(h ? "settings:diskUsage.measureAgain" : "settings:diskUsage.measure")
					})
				]
			})
		]
	}), r.budget ? /* @__PURE__ */ (0, $.jsx)(Ud, {
		initial: r.budget,
		after: i,
		receipt: t
	}) : null] });
}
// src/react/settings/upgrade-repairs.tsx
var af = {
	pending: J("settings:upgradeRepairs.pending"),
	running: J("settings:upgradeRepairs.repairing"),
	failed: J("settings:repairCenter.needsRetry"),
	deferred: J("settings:repairCenter.deferred"),
	review: J("settings:upgradeRepairs.needsReview"),
	complete: J("settings:shared.completed"),
	unavailable: J("settings:upgradeRepairs.unavailable")
}, of = (e) => ca("settings:upgradeRepairs.itemCount", { count: e }, { value: /* @__PURE__ */ (0, $.jsx)(Je, { value: e }) });
function sf({ lastCapacityCheckPassed: e = !1 } = {}) {
	let { snapshot: t } = pa(), [n, r] = (0, Z.useState)(null), i = Y();
	(0, Z.useEffect)(() => r(null), [t]);
	let a = n ?? t?.repairs, o = a?.state || "pending", s = a?.message_code === "labels.upgradeRepairs.mediaPaused" && e, c = a?.items.reduce((e, t) => e + (t.pending || 0), 0) || 0, l = a?.items.reduce((e, t) => e + (t.failed || 0), 0) || 0, u = a?.items.reduce((e, t) => e + (t.deferred || 0), 0) || 0, d = a?.items.reduce((e, t) => e + (t.review_count || 0), 0) || 0;
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		id: "upgradeRepairs",
		title: J("settings:upgradeRepairs.title"),
		aside: /* @__PURE__ */ (0, $.jsx)(Kn, {
			tone: o === "failed" ? "error" : o === "running" ? "progress" : o === "review" ? "warning" : o === "complete" ? "success" : "neutral",
			children: /* @__PURE__ */ (0, $.jsx)("span", {
				"data-copy-key": `upgradeRepairs.${o}.status`,
				children: af[o] || J("settings:shared.notFound")
			}, o)
		}),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(It, { children: [
				/* @__PURE__ */ (0, $.jsx)(N, {
					term: J("settings:upgradeRepairs.toDo"),
					children: /* @__PURE__ */ (0, $.jsx)("span", { children: of(c) })
				}),
				/* @__PURE__ */ (0, $.jsx)(N, {
					term: J("settings:shared.failed"),
					children: /* @__PURE__ */ (0, $.jsx)("span", { children: of(l) })
				}),
				u ? /* @__PURE__ */ (0, $.jsx)(N, {
					term: J("settings:upgradeRepairs.deferred"),
					children: /* @__PURE__ */ (0, $.jsx)("span", { children: of(u) })
				}) : null,
				/* @__PURE__ */ (0, $.jsx)(N, {
					term: J("settings:upgradeRepairs.toReview"),
					children: /* @__PURE__ */ (0, $.jsx)("span", { children: of(d) })
				})
			] }),
			s && !i.error ? /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:upgradeRepairs.capacityReady") }) }) : a?.message || i.error ? /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(M, { children: i.error || W(a, "message") }) }) : null,
			o === "running" ? /* @__PURE__ */ (0, $.jsxs)(V, { children: [/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:upgradeRepairs.runningHelp") }), /* @__PURE__ */ (0, $.jsx)(Xn, {})] }) : null,
			o === "deferred" ? /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:upgradeRepairs.deferredHelp") }) }) : null,
			/* @__PURE__ */ (0, $.jsxs)(P, {
				status: d ? /* @__PURE__ */ (0, $.jsx)(Mt, {
					href: "/api/configuration/upgrade-repairs/review",
					children: J("settings:upgradeRepairs.downloadReviewLog")
				}) : null,
				children: [/* @__PURE__ */ (0, $.jsx)(Yt, {
					href: vn,
					size: "small",
					trailingIcon: ri,
					children: J("settings:upgradeRepairs.repairCenterLink")
				}), /* @__PURE__ */ (0, $.jsx)(j, {
					size: "small",
					variant: "secondary",
					disabled: !a?.available || o === "running" || !!i.busy || !l && o !== "failed",
					onClick: () => void i.run("retry", (e) => H("/api/configuration/upgrade-repairs/retry", {}, "POST", e), (e) => {
						r(e), hr();
					}),
					children: J("settings:upgradeRepairs.retryFailed")
				})]
			})
		]
	});
}
// src/react/settings/maintenance-settings.tsx
var cf = [
	["6", J("settings:automaticUpdates.every6Hours")],
	["24", J("settings:automaticUpdates.daily")],
	["168", J("settings:automaticUpdates.weekly")]
];
function lf({ entry: e, children: t }) {
	return /* @__PURE__ */ (0, $.jsxs)("section", {
		id: e.id,
		"aria-labelledby": `${e.id}-title`,
		className: "flex min-w-0 flex-col gap-3",
		children: [/* @__PURE__ */ (0, $.jsx)("h3", {
			id: `${e.id}-title`,
			className: "px-3 text-title-3-medium text-text-primary",
			children: /* @__PURE__ */ (0, $.jsx)("span", { children: e.label })
		}), /* @__PURE__ */ (0, $.jsx)("div", {
			className: "flex min-w-0 flex-col gap-6",
			children: t
		})]
	});
}
function uf({ data: e, receipt: t, reopenTutorial: n, active: r }) {
	let i = {
		id: "maintenance-updates",
		label: J("settings:maintenanceGroups.updates")
	}, a = {
		id: "maintenance-runtime",
		label: J("settings:maintenanceGroups.runtime")
	}, o = {
		id: "maintenance-backups",
		label: J("settings:maintenanceGroups.backups")
	}, s = {
		id: "maintenance-privacy",
		label: J("settings:maintenanceGroups.privacy")
	}, c = [
		i,
		a,
		...e.storage ? [o] : [],
		s,
		...e.uninstall ? [{
			id: "uninstallPeach",
			label: J("settings:uninstall.title")
		}] : []
	];
	return /* @__PURE__ */ (0, $.jsxs)(On, {
		inline: !0,
		label: J("settings:configurationPage.contents"),
		entries: c,
		children: [
			/* @__PURE__ */ (0, $.jsxs)(lf, {
				entry: i,
				children: [
					e.updates ? /* @__PURE__ */ (0, $.jsx)(qu, {
						initial: e.updates,
						initialJob: e.update_job
					}) : null,
					e.automatic_updates?.available ? /* @__PURE__ */ (0, $.jsx)(ff, {
						initial: e.automatic_updates,
						receipt: t
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(sf, { lastCapacityCheckPassed: e.storage?.budget?.last_check?.paused === !1 })
				]
			}),
			/* @__PURE__ */ (0, $.jsxs)(lf, {
				entry: a,
				children: [
					e.startup_supported ?? e.startup?.available ? /* @__PURE__ */ (0, $.jsx)(mu, {
						active: r,
						initial: e.startup,
						receipt: t
					}) : null,
					e.storage ? /* @__PURE__ */ (0, $.jsx)(Nu, { receipt: t }) : null,
					e.storage ? /* @__PURE__ */ (0, $.jsx)(rf, {
						initial: e.storage,
						receipt: t,
						active: r
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(pf, {
						facts: e.facts,
						receipt: t
					}),
					/* @__PURE__ */ (0, $.jsx)(df, {
						receipt: t,
						reopenTutorial: n
					})
				]
			}),
			e.storage ? /* @__PURE__ */ (0, $.jsxs)(lf, {
				entry: o,
				children: [/* @__PURE__ */ (0, $.jsx)(Su, { receipt: t }), /* @__PURE__ */ (0, $.jsx)($u, { receipt: t })]
			}) : null,
			/* @__PURE__ */ (0, $.jsxs)(lf, {
				entry: s,
				children: [e.remote_reporting ? /* @__PURE__ */ (0, $.jsx)(z, {
					guide: "diagnostics-reporting",
					title: J("settings:dataSharing.diagnosticsTitle"),
					children: /* @__PURE__ */ (0, $.jsx)(md, {
						initial: e.remote_reporting,
						receipt: t
					})
				}) : null, /* @__PURE__ */ (0, $.jsx)(z, {
					id: "librarySharing",
					guide: "reporting",
					title: J("settings:dataSharing.communityTitle"),
					children: /* @__PURE__ */ (0, $.jsx)(fd, {
						active: r,
						receipt: t
					})
				})]
			}),
			e.uninstall ? /* @__PURE__ */ (0, $.jsx)(mf, {
				uninstall: e.uninstall,
				receipt: t
			}) : null
		]
	});
}
function df({ reopenTutorial: e }) {
	return /* @__PURE__ */ (0, $.jsx)("section", {
		"aria-label": J("settings:tour.guidedTour"),
		className: "w-full",
		children: /* @__PURE__ */ (0, $.jsx)(Bn, { children: /* @__PURE__ */ (0, $.jsx)(R, { children: /* @__PURE__ */ (0, $.jsx)(B, {
			label: J("settings:tour.guidedTour"),
			description: J("settings:tour.reopenDescription"),
			children: /* @__PURE__ */ (0, $.jsx)(j, {
				variant: "secondary",
				onClick: () => void e(),
				children: J("settings:tour.reopen")
			})
		}) }) })
	});
}
function ff({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e.mode), [i, a] = (0, Z.useState)(e.interval_hours), o = Y(e.error ? W(e, "error") : e.error), s = (r) => {
		r.preventDefault(), e.available && o.run("save", (e) => H("/api/configuration/automatic-updates", {
			mode: n,
			interval_hours: i
		}, "POST", e), () => t(J("settings:shared.settingsSaved")));
	}, c = J(e.available ? "settings:autoUpdate.autoCheckHelp" : "settings:automaticUpdates.needsTray");
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		id: "automaticUpdates",
		guide: "automatic-updates",
		title: J("settings:autoUpdate.title"),
		onSubmit: s,
		children: [
			/* @__PURE__ */ (0, $.jsxs)(R, { children: [
				/* @__PURE__ */ (0, $.jsx)(B, {
					label: J("settings:autoUpdate.autoCheck"),
					description: c,
					children: /* @__PURE__ */ (0, $.jsx)(qn, {
						"aria-label": J("settings:autoUpdate.autoCheck"),
						isSelected: n !== "off",
						isDisabled: !e.available,
						onChange: (e) => r(e ? "check" : "off")
					})
				}),
				/* @__PURE__ */ (0, $.jsx)(B, {
					label: J("settings:autoUpdate.frequency"),
					children: /* @__PURE__ */ (0, $.jsx)(Pn, {
						"aria-label": J("settings:autoUpdate.frequency"),
						selectedKey: String(i),
						isDisabled: !e.available || n === "off",
						onSelectionChange: (e) => {
							e !== null && a(Number(e));
						},
						children: cf.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(In, {
							id: e,
							children: t
						}, e))
					})
				}),
				e.download_available ? /* @__PURE__ */ (0, $.jsx)(B, {
					label: J("settings:autoUpdate.autoDownload"),
					description: J("settings:autoUpdate.autoDownloadHelp"),
					children: /* @__PURE__ */ (0, $.jsx)(qn, {
						"aria-label": J("settings:autoUpdate.autoDownload"),
						isSelected: n === "download",
						isDisabled: !e.available || !e.download_available || n === "off",
						onChange: (e) => r(e ? "download" : "check")
					})
				}) : null
			] }),
			o.error ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(M, { children: o.error })
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(j, {
				type: "submit",
				disabled: !e.available,
				...U(o.busy === "save"),
				children: J("settings:shared.saveSettings")
			}) })
		]
	});
}
function pf({ facts: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(null), i = n ?? e, a = Y(), o = (e) => void a.run(e, (t) => H("/api/configuration/media-tools", { tool: e }, "POST", t), (e) => {
		r(e.facts.map(vi)), t(Qi(e) || e.message);
	});
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "facts",
		title: J("settings:runtimeInfo.title"),
		children: [/* @__PURE__ */ (0, $.jsx)(It, { children: i.map(({ term: e, value: t, install_tool: n, download_url: r, download_label: i }) => /* @__PURE__ */ (0, $.jsx)(N, {
			term: e,
			children: n ? /* @__PURE__ */ (0, $.jsxs)("span", {
				className: "flex min-w-0 items-center gap-3",
				children: [/* @__PURE__ */ (0, $.jsx)("span", {
					className: "min-w-0",
					children: t
				}), /* @__PURE__ */ (0, $.jsx)(j, {
					size: "small",
					className: "shrink-0",
					onClick: () => o(n),
					...U(a.busy === n),
					children: J("settings:shared.install")
				})]
			}) : /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [t, r ? /* @__PURE__ */ (0, $.jsx)(Mt, {
				href: r,
				children: i
			}) : null] })
		}, e)) }), a.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: a.error }) : null]
	});
}
function mf({ uninstall: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(""), i = async (e) => {
		let t = await H("/api/configuration/uninstall", {
			delete_data: e,
			confirmation: "uninstall-peach"
		});
		r(Qi(t) || t.message);
	}, a = () => void br({
		title: J("settings:uninstall.title"),
		confirmLabel: J("settings:uninstall.title"),
		danger: !0,
		holdToConfirm: !0,
		body: J(e.full_available ? "settings:uninstall.help" : "settings:uninstall.confirmAppOnly"),
		choices: e.full_available ? [{
			key: "app",
			label: J("settings:uninstall.appOnly"),
			description: J("settings:uninstall.confirmAppOnly"),
			holdToConfirm: !0,
			onConfirm: () => i(!1)
		}, {
			key: "full",
			label: J("settings:uninstall.full"),
			description: J("settings:uninstall.confirmFull"),
			danger: !0,
			holdToConfirm: !0,
			onConfirm: () => i(!0)
		}] : void 0,
		onConfirm: () => i(!1)
	}), o = n || W(e, "message");
	if (!e.available) return /* @__PURE__ */ (0, $.jsx)(z, {
		id: "uninstallPeach",
		guide: "uninstall",
		title: J("settings:uninstall.title"),
		children: /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(F, { children: o }) })
	});
	let s = [.../* @__PURE__ */ new Set([e.data_root, ...e.directories])];
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		id: "uninstallPeach",
		guide: "uninstall",
		title: J("settings:uninstall.title"),
		children: [
			/* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:uninstall.help") }) }),
			/* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(Tt, {
					summary: J("settings:shared.dataDirectory"),
					children: s.map((e) => /* @__PURE__ */ (0, $.jsx)(ln, {
						path: e,
						className: "text-body-2-regular text-text-secondary",
						onRevealed: t
					}, e))
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(P, {
				status: o ? /* @__PURE__ */ (0, $.jsx)("p", {
					role: n ? "status" : void 0,
					children: o
				}) : null,
				children: /* @__PURE__ */ (0, $.jsx)(j, {
					variant: "secondary",
					disabled: !!n,
					onClick: a,
					children: J("settings:uninstall.title")
				})
			})
		]
	});
}
// src/react/restart-redirect.ts
var hf = 8e3, gf = "^\\+{3}\\s*(?<code>FC2-PPV-\\d+)\n\\[(?<code>[A-Z]+-\\d+)\\]";
function _f({ receipt: e }) {
	let t = X({
		queryKey: Tn,
		queryFn: ({ signal: e }) => Pr(e)
	}), [n, r] = (0, Z.useState)(null), i = Y(), a = n ?? (t.data?.codePatterns ?? []).join("\n"), o = i.error || (t.error ? G(t.error) : "");
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "codes",
		title: J("settings:codePatterns.title"),
		onSubmit: (t) => {
			t.preventDefault();
			let n = a.split("\n").map((e) => e.trim()).filter(Boolean);
			i.run("save", (e) => H(En, { codePatterns: n }, "POST", e), (t) => {
				ji.setQueryData(Tn, t), r(null), e(J("settings:shared.settingsSaved"));
			});
		},
		children: [/* @__PURE__ */ (0, $.jsxs)(V, { children: [/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:codePatterns.help") }), /* @__PURE__ */ (0, $.jsx)($n, {
			id: "codePatternSetting",
			"aria-label": J("settings:codePatterns.title"),
			rows: 3,
			autoResize: !0,
			maxRows: 12,
			spellCheck: "false",
			autoComplete: "off",
			placeholder: gf,
			value: a,
			isDisabled: !t.data,
			isInvalid: !!o,
			hint: o || void 0,
			onChange: r
		})] }), /* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(j, {
			type: "submit",
			...U(i.busy === "save"),
			children: J("settings:shared.saveSettings")
		}) })]
	});
}
// src/react/settings/service-preferences.tsx
var vf = [
	["off", J("settings:timelineThumbnails.off")],
	["precise", J("settings:timelineThumbnails.precise")],
	["coarse", J("settings:timelineThumbnails.coarse")]
], yf = [
	{
		key: "sourceBudgetRequests",
		fallback: 6e3,
		choices: [
			1500,
			3e3,
			6e3,
			12e3,
			24e3,
			48e3
		],
		label: () => J("settings:sourceBudget.requests"),
		help: () => J("settings:sourceBudget.requestsHelp"),
		option: (e) => J("settings:sourceBudget.requestCount", { count: e })
	},
	{
		key: "sourceBudgetHours",
		fallback: 4,
		choices: [
			1,
			2,
			4,
			8,
			12,
			24
		],
		label: () => J("settings:sourceBudget.hours"),
		help: () => void 0,
		option: (e) => J("settings:sourceBudget.hourCount", { count: e })
	},
	{
		key: "sourceBudgetGigabytes",
		fallback: 1,
		choices: [
			1,
			2,
			4,
			8,
			16
		],
		label: () => J("settings:sourceBudget.gigabytes"),
		help: () => void 0,
		option: (e) => J("settings:sourceBudget.gigabyteCount", { count: e })
	}
];
function bf({ receipt: e }) {
	let t = X({
		queryKey: Tn,
		queryFn: ({ signal: e }) => Pr(e)
	}), n = Oa(), r = n.error || t.error, i = !t.data || n.isPending;
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		title: J("settings:taskSpeed.title"),
		children: [/* @__PURE__ */ (0, $.jsxs)(R, { children: [/* @__PURE__ */ (0, $.jsx)(B, {
			label: J("settings:taskSpeed.defaultSpeed"),
			description: J("settings:taskSpeed.defaultSpeedHelp"),
			children: /* @__PURE__ */ (0, $.jsx)(pn, {
				value: t.data?.taskSpeedMode || "standard",
				busy: i,
				onChange: (t) => n.mutate({ taskSpeedMode: t }, { onSuccess: () => e(J("settings:taskSpeed.saved")) })
			})
		}), yf.map((r) => /* @__PURE__ */ (0, $.jsx)(B, {
			label: r.label(),
			description: r.help(),
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: `${r.key}Setting`,
				className: "shrink-0",
				children: /* @__PURE__ */ (0, $.jsx)(Pn, {
					"aria-label": r.label(),
					selectedKey: String(t.data?.[r.key] ?? r.fallback),
					isDisabled: i,
					onSelectionChange: (t) => {
						t !== null && n.mutate({ [r.key]: Number(t) }, { onSuccess: () => e(J("settings:sourceBudget.saved")) });
					},
					children: r.choices.map((e) => /* @__PURE__ */ (0, $.jsx)(In, {
						id: String(e),
						children: r.option(e)
					}, e))
				})
			})
		}, r.key))] }), r ? /* @__PURE__ */ (0, $.jsx)(V, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(M, { children: G(r) })
		}) : null]
	});
}
function xf({ epoch: e = 0, disabled: t = !1 }) {
	let n = X({
		queryKey: Jn,
		queryFn: ({ signal: e }) => Ir(e),
		refetchOnMount: "always"
	}), r = ka(), i = r.reset;
	(0, Z.useEffect)(() => {
		i();
	}, [e, i]);
	let a = n.data, o = r.error || n.error;
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)(R, { children: /* @__PURE__ */ (0, $.jsx)(B, {
			label: J("settings:videoPreviews.timeline"),
			description: J("settings:videoPreviews.timelineHelp"),
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: "videoThumbnailSetting",
				children: /* @__PURE__ */ (0, $.jsx)(Pn, {
					"aria-label": J("settings:timelineThumbnails.interval"),
					selectedKey: a?.mode || "off",
					isDisabled: t || !a || n.isFetching || r.isPending,
					onSelectionChange: (e) => {
						e !== null && r.mutate(String(e));
					},
					children: vf.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(In, {
						id: e,
						children: t
					}, e))
				})
			})
		}) }),
		r.isPending || a?.status === "running" ? /* @__PURE__ */ (0, $.jsxs)(V, {
			divided: !0,
			children: [r.isPending ? /* @__PURE__ */ (0, $.jsx)(Zn, {
				embedded: !0,
				kind: "gather",
				label: J("settings:shared.saving")
			}) : /* @__PURE__ */ (0, $.jsx)(Zn, {
				embedded: !0,
				kind: ar("timeline-thumbnails"),
				label: J("settings:timelineThumbnails.generating")
			}), r.isPending ? null : /* @__PURE__ */ (0, $.jsx)(Xn, {})]
		}) : null,
		o ? /* @__PURE__ */ (0, $.jsx)(V, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(M, { children: G(o) })
		}) : null
	] });
}
function Sf({ receipt: e }) {
	let t = cr();
	(0, Z.useSyncExternalStore)(t.subscribe, t.version);
	let n = X({
		queryKey: Tn,
		queryFn: ({ signal: e }) => Pr(e),
		refetchOnMount: "always"
	}), r = Oa(), i = n.data?.followInitialDays ?? t.value.followInitialDays, a = r.error || n.error;
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "follow-options",
		title: J("settings:followFetch.title"),
		children: [/* @__PURE__ */ (0, $.jsxs)(R, { children: [
			/* @__PURE__ */ (0, $.jsx)(wf, { kind: "follow" }),
			/* @__PURE__ */ (0, $.jsx)(wf, { kind: "feed" }),
			/* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:followFetch.initialRange"),
				description: J("settings:followFetch.initialRangeHelp"),
				children: /* @__PURE__ */ (0, $.jsx)("div", {
					id: "followInitialDaysSetting",
					className: "shrink-0",
					children: /* @__PURE__ */ (0, $.jsx)(Pn, {
						"aria-label": J("settings:followFetch.initialRange"),
						selectedKey: String(i),
						isDisabled: n.isFetching || r.isPending,
						onSelectionChange: (n) => {
							n !== null && r.mutate({ followInitialDays: Number(n) }, { onSuccess: (n) => {
								typeof n.followInitialDays == "number" && (t.value.followInitialDays = n.followInitialDays), t.save(), e(J("settings:followSchedule.initialRangeSaved"));
							} });
						},
						children: Ft.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(In, {
							id: e,
							children: t
						}, e))
					})
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:followFetch.avatarRefresh"),
				description: J("settings:followFetch.avatarRefreshHelp"),
				children: /* @__PURE__ */ (0, $.jsx)("span", {
					className: "shrink-0",
					children: J("settings:followSchedule.avatarRefresh")
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:followFetch.faviconRefresh"),
				description: J("settings:followFetch.faviconRefreshHelp"),
				children: /* @__PURE__ */ (0, $.jsx)("span", {
					className: "shrink-0",
					children: J("settings:followSchedule.faviconRefresh")
				})
			})
		] }), a ? /* @__PURE__ */ (0, $.jsx)(V, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(M, { children: G(a) })
		}) : null]
	});
}
var Cf = {
	follow: {
		id: "followScheduleSetting",
		label: () => J("settings:followFetch.autoCheck"),
		help: () => J("settings:followSchedule.autoCheckHelp"),
		input: () => J("settings:followSchedule.autoCheckInterval"),
		running: () => J("settings:followSchedule.checking"),
		activity: "follow-check",
		failure: () => J("settings:followSchedule.lastCheckFailed")
	},
	feed: {
		id: "feedScheduleSetting",
		label: () => J("settings:followFetch.feedSchedule"),
		help: () => J("settings:followSchedule.feedScheduleHelp"),
		input: () => J("settings:followSchedule.feedScheduleInterval"),
		running: () => J("settings:followSchedule.fetchingFeeds"),
		activity: "feed-check",
		failure: () => J("settings:followSchedule.lastFetchFailed")
	}
};
function wf({ kind: e }) {
	let t = Cf[e], { key: n, fetch: r } = bn[e], i = X({
		queryKey: n,
		queryFn: ({ signal: e }) => r(e),
		refetchOnMount: "always",
		refetchInterval: Wi
	}), a = Da(e), o = i.data, [s, c] = (0, Z.useState)("toggle"), [l, u] = (0, Z.useState)(0), d = a.error || i.error, f = o && !o.available ? J("settings:followSchedule.primaryOnly") : t.help();
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		/* @__PURE__ */ (0, $.jsx)(B, {
			label: t.label(),
			description: f,
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: t.id,
				className: "flex min-h-9 shrink-0 flex-wrap items-center justify-end gap-2",
				children: /* @__PURE__ */ (0, $.jsx)(nn, {
					id: t.id,
					label: t.input(),
					toggleLabel: t.label(),
					switchFirst: !0,
					value: o ? o.enabled ? o.interval_minutes : 0 : null,
					disabled: o ? !o.available : !1,
					saving: a.isPending ? s : null,
					onApply: (e) => {
						c(e > 0 && o?.enabled ? "value" : "toggle"), a.mutate(e, { onError: () => u((e) => e + 1) });
					}
				}, l)
			})
		}),
		o?.running ? /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(Zn, {
			embedded: !0,
			kind: ar(t.activity),
			label: t.running()
		}) }) : null,
		/* @__PURE__ */ (0, $.jsx)(Tf, {
			kind: e,
			status: o,
			title: t.failure()
		}),
		d ? /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(M, { children: G(d) }) }) : null
	] });
}
function Tf({ kind: e, status: t, title: n }) {
	let r = Ea(e);
	if (!t?.enabled || t.running || !t.last_error) return null;
	let i = t.consecutive_failures ?? 0, a = xi(t.next_run_at), o = [i > 1 ? J("settings:followSchedule.consecutiveFailures", { count: i }) : "", a ? J("settings:followSchedule.nextRun", { time: a }) : ""].filter(Boolean).join(J("shell:format.clauseSeparator")), s = [
		t.last_error,
		o,
		r.error ? J("settings:followSchedule.retryFailed", { error: G(r.error) }) : ""
	].filter(Boolean).join("\n");
	return /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(L, {
		tone: "error",
		title: n,
		action: /* @__PURE__ */ (0, $.jsx)(j, {
			variant: "secondary",
			size: "small",
			disabled: !t.available,
			...U(r.isPending),
			onClick: () => r.mutate(),
			children: J("settings:shared.retryNow")
		}),
		children: s
	}) });
}
// src/react/settings/media-processing-settings.tsx
function Ef({ receipt: e }) {
	let t = X({
		queryKey: Zt,
		queryFn: ({ signal: e }) => Nr(e)
	}), n = Y(), r = n.error || (t.error ? G(t.error) : ""), i = !t.data || t.isFetching || !!n.busy;
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "preview",
		title: J("settings:videoPreviews.title"),
		children: [
			/* @__PURE__ */ (0, $.jsx)(R, { children: /* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:videoPreviews.generate"),
				description: J("settings:videoPreviews.generateHelp"),
				children: /* @__PURE__ */ (0, $.jsx)(qn, {
					"aria-label": J("settings:videoPreviews.generate"),
					isSelected: !!t.data && !t.data.metadata_only,
					isDisabled: i,
					onChange: (t) => void n.run("save", (e) => H(Qt, { metadata_only: !t }, "POST", e), (t) => {
						ji.setQueryData(Zt, t), ji.invalidateQueries({ queryKey: Jn }), ji.invalidateQueries({ queryKey: Ut }), e(t.metadata_only ? J("settings:videoPreview.turnedOff") : J("settings:videoPreview.turnedOn"));
					})
				})
			}) }),
			/* @__PURE__ */ (0, $.jsx)(xf, { disabled: !t.data || t.data.metadata_only || !!n.busy }),
			/* @__PURE__ */ (0, $.jsx)(R, { children: /* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:videoPreviews.decoder"),
				description: J("settings:videoPreviews.decoderHelp"),
				children: /* @__PURE__ */ (0, $.jsx)("div", {
					id: "previewAccelerationSetting",
					children: /* @__PURE__ */ (0, $.jsxs)(Nn, {
						"aria-label": J("settings:videoPreviews.decoder"),
						selectedKey: t.data?.preview_acceleration || "auto",
						isDisabled: i || !!t.data?.metadata_only,
						onSelectionChange: (t) => {
							t !== null && n.run("preview_acceleration", (e) => H(Qt, { preview_acceleration: String(t) }, "POST", e), (t) => {
								ji.setQueryData(Zt, t), e(J("settings:videoPreview.decodingSaved"));
							});
						},
						children: [/* @__PURE__ */ (0, $.jsx)(Fn, {
							id: "auto",
							glyph: ti,
							children: J("settings:videoProcessing.autoHardwareFirst")
						}), /* @__PURE__ */ (0, $.jsx)(Fn, {
							id: "software",
							glyph: oa,
							children: J("settings:videoPreview.softwareDecoding")
						})]
					})
				})
			}) }),
			n.busy ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(Zn, {
					embedded: !0,
					kind: "gather",
					label: J("settings:shared.saving")
				})
			}) : null,
			r ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(M, { children: r })
			}) : null
		]
	});
}
var Df = [
	0,
	1080,
	720,
	480
];
function Of({ receipt: e }) {
	let t = X({
		queryKey: Zt,
		queryFn: ({ signal: e }) => Nr(e)
	}), n = Y(), r = n.error || (t.error ? G(t.error) : ""), i = !t.data || t.isFetching || !!n.busy;
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "transcode",
		title: J("settings:transcoding.title"),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(R, { children: [/* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:transcoding.mode"),
				children: /* @__PURE__ */ (0, $.jsx)("div", {
					id: "playbackAccelerationSetting",
					children: /* @__PURE__ */ (0, $.jsxs)(Nn, {
						"aria-label": J("settings:transcoding.mode"),
						selectedKey: t.data?.playback_acceleration || "auto",
						isDisabled: i,
						onSelectionChange: (t) => {
							t !== null && n.run("playback_acceleration", (e) => H(Qt, { playback_acceleration: String(t) }, "POST", e), (t) => {
								ji.setQueryData(Zt, t), e(J("settings:playbackTranscode.saved"));
							});
						},
						children: [/* @__PURE__ */ (0, $.jsx)(Fn, {
							id: "auto",
							glyph: ti,
							children: J("settings:videoProcessing.autoHardwareFirst")
						}), /* @__PURE__ */ (0, $.jsx)(Fn, {
							id: "software",
							glyph: oa,
							children: J("settings:playbackTranscode.software")
						})]
					})
				})
			}), /* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:transcoding.quality"),
				description: J("settings:transcoding.qualityHelp"),
				children: /* @__PURE__ */ (0, $.jsx)("div", {
					id: "playbackQualitySetting",
					children: /* @__PURE__ */ (0, $.jsx)(Nn, {
						"aria-label": J("settings:transcoding.quality"),
						selectedKey: String(t.data?.playback_max_height ?? 0),
						isDisabled: i,
						onSelectionChange: (t) => {
							t !== null && n.run("playback_max_height", (e) => H(Qt, { playback_max_height: Number(t) }, "POST", e), (t) => {
								ji.setQueryData(Zt, t), e(J("settings:playbackTranscode.qualitySaved"));
							});
						},
						children: Df.map((e) => /* @__PURE__ */ (0, $.jsx)(Fn, {
							id: String(e),
							children: e ? J("settings:transcoding.qualityHeight", { height: e }) : J("settings:transcoding.original")
						}, e))
					})
				})
			})] }),
			n.busy ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(Zn, {
					embedded: !0,
					kind: "gather",
					label: J("settings:shared.saving")
				})
			}) : null,
			r ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(M, { children: r })
			}) : null
		]
	});
}
// src/react/settings/library-icon-picker.tsx
var kf = [
	["", J("settings:libraryIcons.auto")],
	["hard-drive", J("settings:libraryIcons.hardDrive")],
	["database", J("settings:libraryIcons.database")],
	["heart", J("settings:libraryIcons.crush")],
	["heart-hand", J("settings:libraryIcons.intimate")],
	["flame", J("settings:libraryIcons.passion")],
	["cherry", J("settings:libraryIcons.cherry")],
	["lollipop", J("settings:libraryIcons.sweetie")],
	["candy", J("settings:libraryIcons.candy")],
	["banana", J("settings:libraryIcons.banana")],
	["droplets", J("settings:libraryIcons.wet")],
	["venus", J("settings:libraryIcons.female")],
	["mars", J("settings:libraryIcons.male")],
	["venus-and-mars", J("settings:libraryIcons.couple")],
	["gem", J("settings:libraryIcons.featured")],
	["crown", J("settings:libraryIcons.queen")],
	["ribbon", J("settings:libraryIcons.ribbon")],
	["shirt", J("settings:libraryIcons.uniform")],
	["graduation-cap", J("settings:libraryIcons.student")],
	["stethoscope", J("settings:libraryIcons.nurse")],
	["glasses", J("settings:libraryIcons.glasses")],
	["footprints", J("settings:libraryIcons.footprints")],
	["hand", J("settings:libraryIcons.hands")],
	["flower", J("settings:libraryIcons.flower")],
	["venetian-mask", J("settings:libraryIcons.cosplay")],
	["rabbit", J("settings:libraryIcons.bunnyGirl")],
	["paw-print", J("settings:libraryIcons.animalEars")],
	["dumbbell", J("settings:libraryIcons.fitness")],
	["bed-double", J("settings:libraryIcons.bedroom")],
	["bath", J("settings:libraryIcons.bathroom")],
	["key-round", J("settings:libraryIcons.private")],
	["wine", J("settings:libraryIcons.tipsy")],
	["cigarette", J("settings:libraryIcons.smoking")],
	["moon", J("settings:libraryIcons.night")],
	["sparkles", J("settings:libraryIcons.fantasy")],
	["camera", J("settings:libraryIcons.photoShoot")],
	["video", J("settings:libraryIcons.videos")],
	["film", J("settings:libraryIcons.movies")],
	["image", J("settings:libraryIcons.imageSets")],
	["gamepad-2", J("settings:libraryIcons.games")],
	["star", J("settings:libraryIcons.favorites")],
	["tags", J("settings:libraryIcons.topics")]
];
function Af(e) {
	let t = e === "local" ? "" : $t[e];
	return t ? [t, J("settings:libraryIcons.auto")] : ["hard-drive", J("settings:libraryIcons.default")];
}
var jf = "auto";
function Mf({ value: e, label: t, kind: n = "local", onChange: r }) {
	let i = (0, Z.useRef)(null), [a, o] = (0, Z.useState)(!1), [s, c] = (0, Z.useState)(e), [l, u] = Af(n);
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(j, {
		ref: i,
		variant: "secondary",
		className: "self-start",
		"aria-label": t,
		"aria-haspopup": "dialog",
		"aria-expanded": a,
		onClick: () => {
			c(e), o(!0);
		},
		children: /* @__PURE__ */ (0, $.jsxs)("span", {
			"data-icon-choice": !0,
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, $.jsx)(Gn, { mark: e || l }), ((e) => e && kf.find(([t]) => t === e)?.[1] || u)(e)]
		})
	}), /* @__PURE__ */ (0, $.jsx)(O, {
		triggerRef: i,
		isOpen: a,
		onOpenChange: o,
		placement: "bottom start",
		offset: 4,
		className: en,
		children: /* @__PURE__ */ (0, $.jsxs)(Re, {
			"aria-label": J("settings:libraryIcons.dialogLabel", { label: t }),
			className: "flex w-72 flex-col gap-3 outline-none",
			children: [
				/* @__PURE__ */ (0, $.jsx)(h, {
					slot: "title",
					className: "px-1 text-body-medium text-text-primary",
					children: J("settings:libraryIcons.title")
				}),
				/* @__PURE__ */ (0, $.jsx)(Be, {
					"aria-label": J("settings:libraryIcons.choices"),
					value: s || jf,
					onChange: (e) => c(e === jf ? "" : e),
					className: "inline-grid grid-cols-7 gap-1",
					children: kf.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(Ve, {
						value: e || jf,
						"aria-label": e ? t : u,
						className: "flex h-10 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-secondary outline-none hover:bg-dropdown-item-hover-background focus-visible:ring-2 focus-visible:ring-border-focus-ring data-selected:bg-dropdown-item-hover-background data-selected:text-text-primary",
						children: /* @__PURE__ */ (0, $.jsx)(Gn, { mark: e || l })
					}, e || jf))
				}),
				/* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex justify-end gap-2 border-t border-separator-border pt-2.5",
					children: [/* @__PURE__ */ (0, $.jsx)(j, {
						variant: "secondary",
						onClick: () => o(!1),
						children: J("settings:shared.cancel")
					}), /* @__PURE__ */ (0, $.jsx)(j, {
						disabled: s === e,
						onClick: () => {
							r(s), o(!1);
						},
						children: J("settings:shared.apply")
					})]
				})
			]
		})
	})] });
}
// src/react/settings/library-policy-settings.tsx
var Nf = [
	["probe", J("settings:libraryPolicy.stepProbe")],
	["metadata", J("settings:libraryPolicy.stepMetadata")],
	["cover", J("settings:libraryPolicy.stepCovers")],
	["people", J("settings:libraryPolicy.stepAvatars")],
	["preview", J("settings:libraryPolicy.stepContactSheet")]
], Pf = [
	"probe",
	"metadata",
	"cover",
	"people",
	"preview"
], Ff = [
	[
		"auto",
		J("settings:libraryPolicy.auto"),
		J("settings:libraryPolicy.autoHint")
	],
	[
		"local",
		J("settings:libraryPolicy.localOnly"),
		J("settings:libraryPolicy.localHint")
	],
	[
		"custom",
		J("settings:shared.custom"),
		J("settings:libraryPolicy.customHint")
	]
];
function If() {
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		"data-policy-legend": "",
		className: "flex flex-col gap-1",
		children: [/* @__PURE__ */ (0, $.jsx)(F, { children: cn }), /* @__PURE__ */ (0, $.jsxs)(Tt, {
			summary: J("settings:libraryPolicy.compare"),
			children: [/* @__PURE__ */ (0, $.jsx)("div", {
				"data-static-table": "",
				className: "mt-1 w-full max-w-140 overflow-x-auto",
				children: /* @__PURE__ */ (0, $.jsxs)("table", {
					"data-policy-matrix": "",
					className: "bui-table min-w-96",
					children: [/* @__PURE__ */ (0, $.jsx)("thead", { children: /* @__PURE__ */ (0, $.jsxs)("tr", { children: [/* @__PURE__ */ (0, $.jsx)("th", {
						scope: "col",
						children: /* @__PURE__ */ (0, $.jsx)(Pe, { children: J("settings:libraryPolicy.step") })
					}), an.map((e) => /* @__PURE__ */ (0, $.jsx)("th", {
						scope: "col",
						children: e
					}, e))] }) }), /* @__PURE__ */ (0, $.jsx)("tbody", { children: sn.map(([e, ...t]) => /* @__PURE__ */ (0, $.jsxs)("tr", { children: [/* @__PURE__ */ (0, $.jsx)("th", {
						scope: "row",
						children: e
					}), t.map((e, t) => /* @__PURE__ */ (0, $.jsx)("td", { children: e === "✓" ? /* @__PURE__ */ (0, $.jsx)("span", {
						"aria-label": J("settings:libraryPolicy.included"),
						children: "✓"
					}) : e === "—" ? /* @__PURE__ */ (0, $.jsx)("span", {
						className: "text-text-tertiary",
						"aria-label": J("settings:libraryPolicy.notIncluded"),
						children: "—"
					}) : e }, an[t]))] }, e)) })]
				})
			}), /* @__PURE__ */ (0, $.jsx)(F, { children: on })]
		})]
	});
}
function Lf({ name: e, value: t, onChange: n }) {
	return /* @__PURE__ */ (0, $.jsx)(Nn, {
		"data-guide-target": "library-policy",
		className: "w-full",
		"aria-label": J("settings:libraryPolicy.modeLabel", { name: e }),
		selectedKey: t,
		prefix: J("settings:libraryPolicy.mode"),
		renderValue: /* @__PURE__ */ (0, $.jsx)("span", {
			className: "truncate",
			children: Ff.find(([e]) => e === t)?.[1]
		}),
		onSelectionChange: (e) => n(String(e)),
		children: Ff.map(([e, t, n]) => /* @__PURE__ */ (0, $.jsx)(Fn, {
			id: e,
			textValue: t,
			children: /* @__PURE__ */ (0, $.jsxs)("span", {
				className: "flex min-w-0 flex-col",
				children: [/* @__PURE__ */ (0, $.jsx)("span", { children: t }), /* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-2-regular text-text-secondary whitespace-normal",
					children: n
				})]
			})
		}, e))
	});
}
function Rf({ name: e, value: t, onChange: n, previewsOff: r = !1 }) {
	return /* @__PURE__ */ (0, $.jsxs)(Tt, {
		defaultOpen: !0,
		summary: J("settings:libraryPolicy.stepsSummary", {
			name: e,
			selected: t.length,
			total: Nf.length
		}),
		children: [/* @__PURE__ */ (0, $.jsx)("div", {
			className: "flex flex-wrap gap-x-6 gap-y-2",
			role: "group",
			"aria-label": J("settings:libraryPolicy.stepsLabel", { name: e }),
			children: Nf.map(([e, i]) => /* @__PURE__ */ (0, $.jsx)(lt, {
				isSelected: t.includes(e),
				isDisabled: r && e === "preview",
				onChange: (r) => n(r ? [...t, e] : t.filter((t) => t !== e)),
				children: i
			}, e))
		}), r ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:libraryPolicy.previewsOff") }) : null]
	});
}
function zf({ id: e, name: t, value: n, onChange: r }) {
	let i = (0, Z.useRef)(null), [a, o] = (0, Z.useState)(!1), s = He.find(([e]) => e === n)?.[1] || J("settings:libraryColor.none"), c = (t) => {
		r(t), ki(e, t), o(!1);
	};
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsxs)("button", {
		ref: i,
		type: "button",
		className: "text-body-medium",
		"data-glow-chip": "",
		"data-library-color-trigger": "",
		"aria-haspopup": "dialog",
		"aria-expanded": a,
		"aria-label": J("settings:libraryColor.triggerLabel", {
			name: t || J("settings:mediaLibraries.untitled"),
			color: s
		}),
		title: s,
		onClick: () => o(!0),
		children: [
			/* @__PURE__ */ (0, $.jsx)("span", {
				"aria-hidden": !0,
				className: "text-text-tertiary",
				children: J("settings:libraryColor.label")
			}),
			n ? /* @__PURE__ */ (0, $.jsx)("span", {
				"data-glow-ball": "",
				"aria-hidden": "true",
				"data-accent-ball": n
			}) : /* @__PURE__ */ (0, $.jsx)("span", {
				"data-glow-ball": "",
				"data-library-none": "",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, $.jsx)("span", { children: s })
		]
	}), /* @__PURE__ */ (0, $.jsx)(ce, {
		getContainer: () => wi(i.current),
		children: /* @__PURE__ */ (0, $.jsx)(O, {
			triggerRef: i,
			isOpen: a,
			onOpenChange: o,
			placement: "bottom start",
			offset: 8,
			containerPadding: 12,
			className: en,
			children: /* @__PURE__ */ (0, $.jsxs)(Re, {
				"aria-label": J("settings:libraryColor.dialogLabel", { name: t || J("settings:mediaLibraries.untitled") }),
				className: "outline-none",
				children: [/* @__PURE__ */ (0, $.jsx)("p", {
					className: "px-1 pb-2 text-body-medium text-text-primary",
					children: J("settings:libraryColor.choose")
				}), /* @__PURE__ */ (0, $.jsxs)("div", {
					"data-accent-grid": "",
					"data-library-colors": "",
					role: "radiogroup",
					"aria-label": J("settings:libraryColor.choose"),
					children: [/* @__PURE__ */ (0, $.jsx)("button", {
						type: "button",
						"data-glow-chip": "",
						role: "radio",
						"aria-checked": !n,
						title: J("settings:libraryColor.none"),
						"aria-label": J("settings:libraryColor.none"),
						onClick: () => c(""),
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-glow-ball": "",
							"data-library-none": "",
							"aria-hidden": "true"
						})
					}), He.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)("button", {
						type: "button",
						"data-glow-chip": "",
						role: "radio",
						"aria-checked": e === n,
						title: t,
						"aria-label": t,
						onClick: () => c(e),
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-glow-ball": "",
							"aria-hidden": "true",
							"data-accent-ball": e
						})
					}, e))]
				})]
			})
		})
	})] });
}
// src/react/settings/push-discovery-settings.tsx
var Bf = "/api/configuration/push-discovery";
function Vf({ label: e, help: t, status: n, children: r }) {
	return /* @__PURE__ */ (0, $.jsx)(Eu, {
		label: e,
		description: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("span", { children: t }), n ? /* @__PURE__ */ (0, $.jsx)("span", {
			className: "block",
			children: n
		}) : null] }),
		children: r
	});
}
function Hf({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e), [i, a] = (0, Z.useState)(""), o = Y(), [s, c] = (0, Z.useState)(e), l = (e, n) => {
		r(e), c(e), a(""), t(n);
	}, u = (e) => {
		e.preventDefault(), a("");
		let t = {
			enabled: n.enabled,
			watch_local: n.watch_local
		};
		o.run("save", (e) => H(Bf, t, "POST", e), (e) => l(e, J("settings:shared.settingsSaved")), (e) => a(G(e)));
	}, d = [
		J("settings:pushDiscovery.ingestedCount", { count: s.queue.ingested }),
		s.queue.failed ? J("settings:pushDiscovery.failedCount", { count: s.queue.failed }) : "",
		s.queue.pending ? J("settings:pushDiscovery.pendingCount", { count: s.queue.pending }) : ""
	].filter(Boolean).join(J("shell:format.clauseSeparator")), f = s.local_running ? J("settings:pushDiscovery.monitoring", { paths: mi(s.local_roots) }) : (s.local_message ? W(s, "local_message") : "") || J("settings:pushDiscovery.notRunningDetail");
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		id: "pushDiscovery",
		guide: "discovery",
		title: J("settings:fileDiscovery.title"),
		onSubmit: u,
		children: [
			/* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, $.jsx)("span", {
					className: "text-body-regular text-text-secondary",
					children: J("settings:pushDiscovery.localMonitoring")
				}), /* @__PURE__ */ (0, $.jsx)(Kn, {
					tone: !s.enabled || !s.watch_local ? "neutral" : s.local_running ? "progress" : "warning",
					children: !s.enabled || !s.watch_local ? J("settings:shared.notEnabled") : s.local_running ? J("settings:shared.running") : J("settings:pushDiscovery.notRunning")
				})]
			}) }),
			/* @__PURE__ */ (0, $.jsxs)(R, { children: [/* @__PURE__ */ (0, $.jsx)(Vf, {
				label: J("settings:fileDiscovery.autoImport"),
				help: J("settings:fileDiscovery.autoImportHelp"),
				status: s.enabled ? d : void 0,
				children: /* @__PURE__ */ (0, $.jsx)(qn, {
					"aria-label": J("settings:fileDiscovery.autoImport"),
					isSelected: n.enabled,
					isDisabled: !n.available,
					onChange: (e) => r({
						...n,
						enabled: e
					})
				})
			}), /* @__PURE__ */ (0, $.jsx)(Vf, {
				label: J("settings:fileDiscovery.monitorLocal"),
				help: J("settings:fileDiscovery.monitorLocalHelp"),
				status: s.enabled && s.watch_local ? f : void 0,
				children: /* @__PURE__ */ (0, $.jsx)(qn, {
					"aria-label": J("settings:fileDiscovery.monitorLocal"),
					isSelected: n.watch_local,
					isDisabled: !n.available || !n.enabled,
					onChange: (e) => r({
						...n,
						watch_local: e
					})
				})
			})] }),
			s.enabled && s.queue.last_error ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(L, {
					tone: "error",
					title: J("settings:pushDiscovery.lastImportFailed"),
					children: s.queue.last_error
				})
			}) : null,
			i || o.error ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(M, { children: i || o.error })
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(j, {
				type: "submit",
				disabled: !n.available,
				...U(o.busy === "save"),
				children: J("settings:shared.saveSettings")
			}) })
		]
	});
}
// src/react/settings/media-settings.tsx
async function Uf(e) {
	let t;
	try {
		t = await Mr();
	} catch {
		return !0;
	}
	if (!Ai(t)) return !0;
	let { confirmed: n } = await br({
		title: J("settings:mediaLibraries.processingRunning"),
		body: Vi(t, e),
		confirmLabel: J("settings:mediaLibraries.saveAnyway")
	});
	return n;
}
var Wf = (e) => Ja.find(([t]) => t === e)?.[1] ?? e, Gf = [...Ja, ["smb", J("settings:mediaLibraries.smbShare")]], Kf = (e) => e.library_icon || Af(e.transport === "smb" ? "smb" : e.location)[0], qf = async (e) => Ei(e, (e) => H(rn, e)), Jf = (e) => ({
	library_id: e.library_id,
	library: e.library,
	library_icon: e.library_icon,
	library_color: e.library_color,
	library_policy: e.library_policy,
	library_stages: e.library_stages
}), Yf = (e) => e.library_stages ? Pf.filter((t) => e.library_stages.split(",").includes(t)) : [], Xf = (e = "") => ({
	path: e,
	transport: e.startsWith("smb://") ? "smb" : "filesystem",
	location: "local",
	root: "",
	library_id: Mi(),
	library: "",
	library_icon: "",
	library_color: "",
	library_policy: "auto",
	library_stages: "",
	cost: "free"
});
function Zf(e) {
	let t = e.media_sources?.filter((e) => Ja.some(([t]) => t === e.location));
	return t?.length ? t.map((e) => ({
		transport: e.transport === "smb" || e.path.startsWith("smb://") ? "smb" : "filesystem",
		smb_username: e.smb_username,
		smb_password: "",
		smb_encrypt: e.smb_encrypt,
		path: e.path,
		location: e.location,
		root: e.root,
		library: e.library || "",
		library_icon: e.library_icon || "",
		library_color: e.library_color || "",
		library_policy: e.library_policy || "auto",
		library_stages: e.library_stages || "",
		root_id: e.root_id,
		library_id: e.library_id || Mi(),
		cost: e.cost ?? ta(e.location)
	})) : e.media_sources?.length ? [Xf()] : (e.media_dirs.length ? e.media_dirs : [""]).map((e) => Xf(e));
}
var Qf = (e) => !(e instanceof Ye) || e.status !== 400 ? null : fr(e.body) ?? null;
function $f({ data: e, receipt: t }) {
	let n = !e.section_errors?.media_sources && !e.section_errors?.library_count;
	return (0, Z.useEffect)(() => {
		if (n && e.editable) {
			let t = /* @__PURE__ */ new Map();
			for (let n of Zf(e)) t.set(n.library_id, (t.get(n.library_id) ?? 0) + 1);
			Pi("media", { folders: [...t.values()] });
		}
		let t = e.push_discovery;
		n && t && Pi("discovery", {
			enabled: t.enabled,
			watchLocal: t.watch_local
		});
	}, [e, n]), /* @__PURE__ */ (0, $.jsx)(Wl, { entries: [
		n && {
			id: "library-folders",
			label: J("settings:libraryFolders.title"),
			content: e.editable ? /* @__PURE__ */ (0, $.jsx)(ep, {
				data: e,
				receipt: t
			}) : /* @__PURE__ */ (0, $.jsx)(L, {
				tone: "neutral",
				title: J("settings:mediaLibraries.readOnly"),
				children: e.notice
			})
		},
		n && !e.editable && e.media_sources?.some((e) => e.location === "local") && {
			id: "library-mounts",
			label: J("settings:mountStatus.title"),
			content: /* @__PURE__ */ (0, $.jsx)(np, { data: e })
		},
		n && e.push_discovery && {
			id: "library-discovery",
			label: J("settings:fileDiscovery.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Hf, {
				initial: e.push_discovery,
				receipt: t
			})
		},
		{
			id: "library-code-patterns",
			label: J("settings:codePatterns.title"),
			content: /* @__PURE__ */ (0, $.jsx)(_f, { receipt: t })
		},
		{
			id: "library-video-previews",
			label: J("settings:videoPreviews.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Ef, { receipt: t })
		},
		{
			id: "library-transcoding",
			label: J("settings:transcoding.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Of, { receipt: t })
		},
		{
			id: "library-task-speed",
			label: J("settings:taskSpeed.title"),
			content: /* @__PURE__ */ (0, $.jsx)(bf, { receipt: t })
		}
	] });
}
function ep({ data: e, receipt: t }) {
	let { checked: n, checkFailed: r } = Ra(), { rows: i, edit: a, add: o, remove: s, errors: c, setErrors: l, picking: u, pick: d, inputRef: f } = Qa({
		initial: () => Zf(e),
		blank: () => Xf(),
		pickFolder: qf,
		describe: G
	}), [p, m] = (0, Z.useState)(/* @__PURE__ */ new Set()), h = X({
		queryKey: Zt,
		queryFn: ({ signal: e }) => Nr(e)
	}, ji).data?.metadata_only === !0, [g, _] = (0, Z.useState)(!1), [v, y] = (0, Z.useState)(""), [b, x] = (0, Z.useState)({}), [S, C] = (0, Z.useState)(null), w = (0, Z.useRef)(e.revision), T = (0, Z.useRef)(!1), E = Y();
	ga();
	let D = (e, t) => {
		i.forEach((n, r) => {
			n.library_id === i[e].library_id && a(r, t);
		});
	}, O = Sa([...i.reduce((e, t) => e.has(t.library_id) ? e : e.set(t.library_id, t), /* @__PURE__ */ new Map()).values()], (e) => e.library_id), [k, A] = (0, Z.useState)(null);
	(0, Z.useEffect)(() => {
		if (!k) return;
		let e = document.querySelector(`[data-library-key="${CSS.escape(k)}"] [data-library-head] input`);
		e?.scrollIntoView({ block: "center" }), e?.focus(), A(null);
	}, [k]);
	let ee = (e, t) => {
		let n = i.find((e) => e.library_id === t);
		if (n) {
			a(e, Jf(n));
			return;
		}
		let r = Mi();
		a(e, {
			library_id: r,
			library: "",
			library_icon: "",
			library_color: "",
			library_policy: "auto",
			library_stages: ""
		}), A(r);
	};
	(0, Z.useEffect)(() => {
		if (!S) return;
		let e = setTimeout(() => location.assign(S.url), hf);
		return () => clearTimeout(e);
	}, [S]);
	let te = (e) => {
		e.preventDefault();
		let t = i.findIndex((e) => !e.cost);
		if (t >= 0) {
			_(!0);
			let n = e.currentTarget;
			requestAnimationFrame(() => n.querySelector(`[data-media-read-policy="${t}"] button`)?.focus());
			return;
		}
		if (E.busy || T.current) return;
		y(""), T.current = !0;
		let n = e.nativeEvent.submitter?.value === "scan";
		Uf(n).then((e) => {
			T.current = !1, e && ie(n);
		});
	}, ne = (t) => e.media_sources?.find((e) => e.root_id === t.root_id && e.path === t.path), re = (e) => {
		let t = e.transport === "smb" ? ne(e) : void 0;
		if (!(t?.root_id && p.has(t.root_id))) return t?.smb_username || t?.smb_password_saved ? t : void 0;
	}, ie = (n) => {
		E.run("save", (t) => H($e, {
			revision: w.current,
			media_dirs: i.map((e) => e.path),
			...e.media_sources ? { media_sources: i } : {},
			port: String(e.port),
			scan_now: n
		}, "POST", t), (e) => {
			w.current = e.revision, l([]), t(J("settings:shared.settingsSaved")), C(e);
		}, (e) => {
			let t = Qf(e);
			l(t?.media_dirs ?? []), (!t || t.port) && y(t?.port || G(e));
		});
	};
	return S ? /* @__PURE__ */ (0, $.jsx)(z, {
		guide: "media",
		title: J("settings:libraryFolders.title"),
		children: /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsxs)(L, {
			tone: "success",
			title: J("settings:shared.configSaved"),
			children: [
				J("settings:mediaLibraries.restartingRedirect"),
				/* @__PURE__ */ (0, $.jsx)(Yt, {
					href: S.url,
					size: "small",
					children: J("settings:mediaLibraries.goToCollection")
				}),
				J("shell:format.period")
			]
		}) })
	}) : /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "media",
		title: J("settings:libraryFolders.title"),
		onSubmit: te,
		children: [/* @__PURE__ */ (0, $.jsxs)(V, { children: [
			/* @__PURE__ */ (0, $.jsx)(If, {}),
			/* @__PURE__ */ (0, $.jsx)("div", {
				role: "group",
				"aria-label": J("settings:libraryFolders.title"),
				className: "flex flex-col gap-4",
				children: O.map((e) => {
					let l = i.findIndex((t) => t.library_id === e.library_id), p = i.map((e, t) => ({
						row: e,
						index: t
					})).filter(({ row: t }) => t.library_id === e.library_id), _ = e.library_policy, v = e.library || J("settings:mediaLibraries.untitled");
					return /* @__PURE__ */ (0, $.jsxs)("div", {
						"data-library-block": "",
						"data-library-key": e.library_id,
						className: mr({
							variant: "raised",
							padding: "none",
							className: "flex flex-col p-2"
						}),
						"data-library": e.library_color ? e.library_id : void 0,
						children: [
							/* @__PURE__ */ (0, $.jsxs)("div", {
								"data-library-head": "",
								children: [
									/* @__PURE__ */ (0, $.jsx)(Mf, {
										label: J("settings:mediaLibraries.iconLabel", { name: v }),
										value: e.library_icon,
										kind: e.transport === "smb" ? "smb" : e.location,
										onChange: (e) => D(l, { library_icon: e })
									}),
									/* @__PURE__ */ (0, $.jsx)(I, {
										className: "w-full",
										"aria-label": J("settings:mediaLibraries.nameLabel", { name: v }),
										maxLength: 80,
										placeholder: J("settings:mediaLibraries.namePlaceholder"),
										value: e.library,
										onChange: (e) => D(l, { library: e })
									}),
									/* @__PURE__ */ (0, $.jsx)(zf, {
										id: e.library_id,
										name: e.library,
										value: e.library_color,
										onChange: (e) => D(l, { library_color: e })
									}),
									/* @__PURE__ */ (0, $.jsx)(Lf, {
										name: v,
										value: _,
										onChange: (t) => D(l, {
											library_policy: t,
											library_stages: t === "custom" ? e.library_stages || Pf.join(",") : ""
										})
									})
								]
							}),
							_ === "custom" ? /* @__PURE__ */ (0, $.jsx)(Rf, {
								name: v,
								value: Yf(e),
								previewsOff: h,
								onChange: (e) => D(l, { library_stages: Pf.filter((t) => e.includes(t)).join(",") })
							}) : null,
							/* @__PURE__ */ (0, $.jsxs)("div", {
								"data-library-folders": "",
								role: "group",
								"aria-label": J("settings:mediaLibraries.directoriesLabel", { name: v }),
								children: [p.map(({ row: o, index: l }) => {
									let h = re(o);
									return /* @__PURE__ */ (0, $.jsxs)(qa, {
										label: J("settings:mediaLibraries.directoryLabel", { index: l + 1 }),
										path: o.path,
										onPath: (e) => a(l, {
											path: e,
											transport: e.startsWith("smb://") ? "smb" : o.transport
										}),
										error: c[l],
										inputRef: f(l),
										picking: u === l,
										onPick: () => void d(l),
										onRemove: i.length > 1 ? () => s(l) : void 0,
										status: ne(o) ? /* @__PURE__ */ (0, $.jsx)(tp, { online: ne(o)?.online }) : null,
										children: [/* @__PURE__ */ (0, $.jsxs)(Ka, { children: [
											/* @__PURE__ */ (0, $.jsx)(Xa, {
												index: l,
												value: o.transport === "smb" ? "smb" : o.location,
												options: Gf,
												onChange: (e) => {
													let t = e === "smb";
													a(l, {
														transport: t ? "smb" : "filesystem",
														location: "local",
														cost: "free",
														path: t ? o.path.startsWith("smb://") ? o.path : "smb://" : o.path.startsWith("smb://") ? "" : o.path
													}), x((e) => {
														let t = { ...e };
														return delete t[l], t;
													});
												}
											}),
											/* @__PURE__ */ (0, $.jsx)(Ya, {
												index: l,
												cost: o.cost,
												onChange: (e) => a(l, { cost: e }),
												error: g && !o.cost ? J("settings:mediaLibraries.readPolicyRequired") : void 0
											}),
											o.root_id && !ne(o) ? /* @__PURE__ */ (0, $.jsx)(Ga, {
												label: J("settings:mediaLibraries.changeType"),
												className: "w-full @lg:w-auto @lg:flex-1",
												children: /* @__PURE__ */ (0, $.jsxs)(Nn, {
													className: "w-full",
													"aria-label": J("settings:mediaLibraries.changeTypeLabel", { index: l + 1 }),
													placeholder: J("settings:mediaLibraries.changeTypePlaceholder"),
													selectedKey: o.change_mode || null,
													onSelectionChange: (e) => {
														e === "add" ? a(l, {
															root_id: void 0,
															root: "",
															change_mode: ""
														}) : a(l, { change_mode: "relocate" });
													},
													children: [/* @__PURE__ */ (0, $.jsx)(Fn, {
														id: "relocate",
														glyph: "folder-sync",
														children: J("settings:mediaLibraries.relocate")
													}), /* @__PURE__ */ (0, $.jsx)(Fn, {
														id: "add",
														glyph: "plus",
														children: J("settings:mediaLibraries.addAnother")
													})]
												})
											}) : null,
											O.length > 1 ? /* @__PURE__ */ (0, $.jsx)(Ga, {
												label: J("settings:mediaLibraries.moveTo"),
												className: "w-full @lg:w-48",
												children: /* @__PURE__ */ (0, $.jsxs)(Nn, {
													className: "w-full",
													"aria-label": J("settings:mediaLibraries.moveToLabel", { index: l + 1 }),
													selectedKey: o.library_id,
													renderValue: /* @__PURE__ */ (0, $.jsxs)("span", {
														className: "flex min-w-0 items-center gap-2",
														children: [/* @__PURE__ */ (0, $.jsx)(Gn, { mark: Kf(e) }), /* @__PURE__ */ (0, $.jsx)("span", {
															className: "truncate",
															children: v
														})]
													}),
													onSelectionChange: (e) => {
														e && ee(l, String(e));
													},
													children: [O.map((e) => /* @__PURE__ */ (0, $.jsx)(Fn, {
														id: e.library_id,
														textValue: e.library || J("settings:mediaLibraries.untitled"),
														children: /* @__PURE__ */ (0, $.jsxs)("span", {
															className: "flex min-w-0 items-center gap-2",
															children: [/* @__PURE__ */ (0, $.jsx)(Gn, { mark: Kf(e) }), /* @__PURE__ */ (0, $.jsx)("span", {
																className: "truncate",
																children: e.library || J("settings:mediaLibraries.untitled")
															})]
														})
													}, e.library_id)), p.length > 1 ? /* @__PURE__ */ (0, $.jsx)(Fn, {
														id: "new",
														textValue: J("settings:mediaLibraries.newLibrary"),
														children: /* @__PURE__ */ (0, $.jsxs)("span", {
															className: "flex min-w-0 items-center gap-2",
															children: [/* @__PURE__ */ (0, $.jsx)(Gn, { mark: "plus" }), /* @__PURE__ */ (0, $.jsx)("span", { children: J("settings:mediaLibraries.newLibrary") })]
														})
													}) : null]
												})
											}) : null
										] }), o.transport === "smb" ? /* @__PURE__ */ (0, $.jsxs)("div", {
											className: "flex w-full flex-col gap-2",
											children: [
												/* @__PURE__ */ (0, $.jsxs)(Ka, { children: [/* @__PURE__ */ (0, $.jsx)(Ga, {
													label: J("settings:smbShare.account"),
													className: "w-full @lg:flex-1",
													children: /* @__PURE__ */ (0, $.jsx)(I, {
														"aria-label": J("settings:smbShare.accountLabel", { index: l + 1 }),
														value: o.smb_username || "",
														autoComplete: "off",
														onChange: (e) => a(l, { smb_username: e })
													})
												}), /* @__PURE__ */ (0, $.jsx)(Ga, {
													label: J("settings:smbShare.password"),
													className: "w-full @lg:flex-1",
													children: /* @__PURE__ */ (0, $.jsx)(I, {
														"aria-label": J("settings:smbShare.passwordLabel", { index: l + 1 }),
														type: "password",
														value: o.smb_password || "",
														autoComplete: "new-password",
														placeholder: h?.smb_password_saved ? J("settings:smbShare.keepPassword") : "",
														onChange: (e) => a(l, { smb_password: e })
													})
												})] }),
												h?.root_id ? /* @__PURE__ */ (0, $.jsx)(j, {
													className: "self-start",
													variant: "secondary",
													size: "small",
													onClick: () => void br({
														title: J("settings:smbShare.removeAccount"),
														body: h.path,
														confirmLabel: J("settings:smbShare.removeAccount"),
														danger: !0,
														onConfirm: async () => {
															await H("/api/configuration/smb/remove-login", {
																root_id: h.root_id,
																path: h.path,
																revision: w.current
															}), m((e) => new Set(e).add(h.root_id)), o.smb_username === h.smb_username && a(l, { smb_username: "" }), ji.invalidateQueries({ queryKey: Ze }), t(J("settings:smbShare.loginRemoved"));
														}
													}),
													children: J("settings:smbShare.removeAccount")
												}) : null,
												/* @__PURE__ */ (0, $.jsxs)("div", {
													className: "flex flex-wrap items-center justify-between gap-3",
													children: [/* @__PURE__ */ (0, $.jsx)(qn, {
														"data-smb-encryption": "",
														isSelected: o.smb_encrypt || !1,
														onChange: (e) => a(l, { smb_encrypt: e }),
														children: J("settings:smbShare.requireEncryption")
													}), /* @__PURE__ */ (0, $.jsx)(j, {
														className: "ml-auto",
														variant: "secondary",
														...U(E.busy === `smb-${l}`),
														onClick: () => void E.run(`smb-${l}`, (e) => H("/api/configuration/smb/test", o, "POST", e), (e) => {
															let t = J("settings:smbShare.readable");
															x((n) => ({
																...n,
																[l]: {
																	message: t,
																	directories: e.directories
																}
															})), n(t);
														}, (e) => {
															let t = G(e);
															x((e) => ({
																...e,
																[l]: {
																	message: t,
																	directories: []
																}
															})), r(J("settings:connectionCheck.action", { service: "SMB" }), t);
														}),
														children: J("settings:smbShare.testConnection")
													})]
												}),
												b[l] ? /* @__PURE__ */ (0, $.jsx)(F, { children: b[l].message }) : null,
												b[l]?.directories.length ? /* @__PURE__ */ (0, $.jsx)(Nn, {
													"aria-label": J("settings:smbShare.subdirectoryLabel", { index: l + 1 }),
													placeholder: J("settings:smbShare.openSubdirectory"),
													selectedKey: null,
													onSelectionChange: (e) => {
														e && (a(l, { path: o.path.replace(/\/$/, "") + "/" + encodeURIComponent(String(e)) }), x((e) => ({
															...e,
															[l]: {
																message: J("settings:smbShare.testSubdirectory"),
																directories: []
															}
														})));
													},
													children: b[l].directories.map((e) => /* @__PURE__ */ (0, $.jsx)(Fn, {
														id: e,
														glyph: "folder-open",
														children: e
													}, e))
												}) : null,
												/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:smbShare.help") })
											]
										}) : null]
									}, l);
								}), /* @__PURE__ */ (0, $.jsx)("div", {
									className: "flex",
									children: /* @__PURE__ */ (0, $.jsx)(j, {
										variant: "secondary",
										"aria-label": J("settings:mediaLibraries.addDirectoryLabel", { name: v }),
										onClick: () => {
											o(), a(i.length, {
												...Jf(e),
												location: e.location,
												cost: e.cost
											});
										},
										children: J("settings:mediaLibraries.addDirectory")
									})
								})]
							})
						]
					}, e.library_id);
				})
			}),
			/* @__PURE__ */ (0, $.jsx)(j, {
				variant: "secondary",
				className: "self-start",
				onClick: o,
				children: J("settings:mediaLibraries.addLibrary")
			}),
			/* @__PURE__ */ (0, $.jsx)(F, { children: Ht }),
			v ? /* @__PURE__ */ (0, $.jsx)(L, {
				tone: "error",
				title: J("settings:shared.notSaved"),
				children: v
			}) : null
		] }), /* @__PURE__ */ (0, $.jsxs)(P, {
			status: J("settings:libraryFolders.restartNotice"),
			children: [/* @__PURE__ */ (0, $.jsx)(j, {
				type: "submit",
				...U(E.busy === "save"),
				children: J("settings:shared.saveSettings")
			}), /* @__PURE__ */ (0, $.jsx)(j, {
				type: "submit",
				value: "scan",
				variant: "secondary",
				disabled: !!E.busy,
				children: J("settings:mediaLibraries.saveAndScan")
			})]
		})]
	});
}
function tp({ online: e }) {
	return /* @__PURE__ */ (0, $.jsx)(La, { online: e });
}
function np({ data: e }) {
	let t = e.media_sources?.filter((e) => e.location === "local"), n = Y(), { checked: r, checkFailed: i } = Ra();
	return t?.length ? /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "mounts",
		title: J("settings:mountStatus.title"),
		children: [
			/* @__PURE__ */ (0, $.jsx)(It, { children: t.map((e, t) => /* @__PURE__ */ (0, $.jsxs)(N, {
				term: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(Gn, { mark: Za(e.location) }), Wf(e.location)] }),
				children: [e.path || J("settings:mountStatus.notConfigured"), /* @__PURE__ */ (0, $.jsx)(tp, { online: e.online })]
			}, t)) }),
			n.error ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(M, { children: n.error })
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(j, {
				variant: "secondary",
				onClick: () => void n.run("refresh", (e) => Ar(e), (e) => {
					ji.setQueryData(Ze, e), !e.section_errors?.media_sources && e.media_sources ? r(J("settings:mountStatus.refreshed")) : i(J("settings:mountStatus.refresh"), e.section_errors?.media_sources?.message || J("settings:shared.notFound"));
				}, (e) => {
					let t = G(e);
					n.setError(t), i(J("settings:mountStatus.refresh"), t);
				}),
				...U(n.busy === "refresh"),
				children: J("settings:mountStatus.refresh")
			}) })
		]
	}) : null;
}
// src/react/settings/password-pair.tsx
function rp({ label: e, password: t, confirmation: n, onPassword: r, onConfirmation: i, disabled: a = !1, passwordError: o, passwordHint: s, confirmationError: c, confirmationInvalid: l = !1 }) {
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(I, {
		id: "access-password",
		type: "password",
		label: e,
		autoComplete: "new-password",
		maxLength: 256,
		value: t,
		onChange: r,
		isDisabled: a,
		isRequired: !a,
		validationBehavior: "aria",
		isInvalid: !a && !!o,
		hint: a ? s : o || s
	}), /* @__PURE__ */ (0, $.jsx)(I, {
		id: "access-confirm",
		type: "password",
		label: J("settings:accessPassword.confirm"),
		autoComplete: "new-password",
		maxLength: 256,
		value: n,
		onChange: i,
		isDisabled: a,
		isRequired: !a,
		validationBehavior: "aria",
		isInvalid: !a && (!!c || l),
		hint: a ? void 0 : c
	})] });
}
// src/react/settings/access-settings.tsx
var ip = {
	legacy: J("settings:accessPassword.legacyHelp"),
	locked: J("settings:accessPassword.lockedHelp"),
	password: J("settings:accessPassword.passwordHelp")
};
function ap({ initial: e, receipt: t, onSaved: n }) {
	let [r, i] = (0, Z.useState)(e), [a, o] = (0, Z.useState)(""), [s, c] = (0, Z.useState)(""), [l, u] = (0, Z.useState)(""), [d, f] = (0, Z.useState)(!1), [p, m] = (0, Z.useState)({}), h = (0, Z.useRef)(null), g = Y(), _ = (e) => {
		e.preventDefault();
		let p = {};
		r.mode === "password" && !a && (p.current_password = J("settings:accessPassword.enterCurrent")), d || ((s.length < 8 || s.length > 256) && (p.password = J("settings:accessPassword.lengthError")), s !== l && (p.confirmation = J("settings:accessPassword.mismatch"))), m(p), Object.keys(p).length ? requestAnimationFrame(() => h.current?.querySelector("input[aria-invalid=\"true\"]")?.focus()) : g.run("save", (e) => H("/api/configuration/access", {
			revision: r.revision,
			action: d ? "disable" : "set",
			confirm_disable: d,
			current_password: a,
			password: d ? "" : s,
			confirmation: d ? "" : l
		}, "POST", e), (e) => {
			i(e), o(""), c(""), u(""), f(!1), m({}), n?.(e), t(e.mode === "open" ? J("settings:accessPassword.turnedOff") : J("settings:shared.settingsSaved"));
		}, (e) => {
			let t = e instanceof Ye ? e.body : null, n = fr(t) || fr(t?.detail);
			n ? m(n) : g.setError(G(e));
		});
	}, v = ip[r.mode], y = r.mode !== "locked";
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "access",
		title: J("settings:accessPassword.title"),
		onSubmit: _,
		children: [/* @__PURE__ */ (0, $.jsx)("div", {
			ref: h,
			children: /* @__PURE__ */ (0, $.jsxs)(V, { children: [
				v ? /* @__PURE__ */ (0, $.jsx)(F, { children: v }) : null,
				r.mode === "open" ? /* @__PURE__ */ (0, $.jsx)(L, {
					tone: "warning",
					title: J("settings:accessPassword.notSet"),
					children: J("settings:accessPassword.openWarning")
				}) : null,
				r.mode === "password" || r.mode === "legacy" ? /* @__PURE__ */ (0, $.jsx)(lt, {
					isSelected: d,
					onChange: f,
					children: J("settings:accessPassword.turnOff")
				}) : null,
				r.mode === "password" ? /* @__PURE__ */ (0, $.jsx)(I, {
					id: "access-current",
					type: "password",
					label: J("settings:accessPassword.current"),
					autoComplete: "current-password",
					maxLength: 256,
					value: a,
					onChange: o,
					isRequired: !0,
					validationBehavior: "aria",
					isInvalid: !!p.current_password,
					hint: p.current_password || J("settings:accessPassword.currentHelp")
				}) : null,
				y && !d ? /* @__PURE__ */ (0, $.jsx)(rp, {
					label: r.mode === "password" ? J("settings:accessPassword.new") : J("settings:accessPassword.set"),
					password: s,
					confirmation: l,
					onPassword: c,
					onConfirmation: u,
					passwordError: p.password,
					confirmationError: p.confirmation,
					passwordHint: J("settings:accessPassword.newHelp")
				}) : null,
				d ? /* @__PURE__ */ (0, $.jsx)(L, {
					tone: "warning",
					title: J("settings:accessPassword.scope"),
					children: J("settings:accessPassword.disableWarning")
				}) : null,
				g.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: g.error }) : null
			] })
		}), y ? /* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(j, {
			type: "submit",
			...U(g.busy === "save"),
			children: J("settings:shared.saveSettings")
		}) }) : null]
	});
}
// src/react/settings/api-token-settings.tsx
var op = "/api/configuration/access/token/rotate";
function sp(e, t) {
	let n = J("settings:accessToken.scriptsInvalidated"), r = J(e === "legacy" ? "settings:accessToken.rotateEffectLegacy" : e === "open" ? "settings:accessToken.rotateEffectOpen" : "settings:accessToken.rotateEffectPassword", { scripts: n });
	return t ? J("settings:accessToken.rotateEffectPaired", { sentence: r }) : r;
}
function cp({ initial: e, mode: t, receipt: n }) {
	let [r, i] = (0, Z.useState)(e), [a, o] = (0, Z.useState)(null), s = Y(), c = wa();
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		title: J("settings:accessToken.title"),
		children: [/* @__PURE__ */ (0, $.jsxs)(V, { children: [
			/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:accessToken.help") }),
			a ? /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex min-w-0 flex-wrap items-end gap-2",
						children: [/* @__PURE__ */ (0, $.jsx)(I, {
							className: "min-w-0 flex-1",
							label: J("settings:accessToken.newToken"),
							value: a.token,
							isReadOnly: !0,
							autoComplete: "off"
						}), /* @__PURE__ */ (0, $.jsx)(j, {
							variant: "secondary",
							"aria-label": J("settings:accessToken.copyNew"),
							onClick: () => void s.run("copy", () => Fa(a.token), () => n(J("settings:accessToken.copied"))),
							children: J("settings:accessToken.copy")
						})]
					}),
					s.error ? /* @__PURE__ */ (0, $.jsx)(F, {
						role: "status",
						children: J("settings:accessToken.copyFailed")
					}) : null,
					/* @__PURE__ */ (0, $.jsx)(L, {
						tone: "info",
						title: J("settings:accessToken.shownOnce"),
						children: J("settings:accessToken.shownOnceHelp")
					})
				]
			}) : null,
			a?.relogin ? /* @__PURE__ */ (0, $.jsx)(L, {
				tone: "warning",
				title: J("settings:accessToken.reloginTitle"),
				children: J("settings:accessToken.reloginHelp")
			}) : null,
			r.rotatable ? null : /* @__PURE__ */ (0, $.jsx)(F, { children: r.reason })
		] }), r.rotatable ? /* @__PURE__ */ (0, $.jsx)(P, {
			status: J("settings:accessToken.immediate"),
			children: /* @__PURE__ */ (0, $.jsx)(j, {
				variant: "secondary",
				onClick: () => void br({
					title: J("settings:accessToken.rotateTitle"),
					body: sp(t, r.paired),
					confirmLabel: J("settings:accessToken.rotate"),
					onConfirm: async () => {
						let e = await H(op, {});
						i(e), o(e), e.mode === "legacy" && c.invalidateQueries({ queryKey: ["access-sessions"] }), n(e.signed_out ? J("settings:accessToken.rotatedSignedOut", { count: e.signed_out }) : J("settings:accessToken.rotated"));
					}
				}),
				children: J("settings:accessToken.rotate")
			})
		}) : null]
	});
}
// src/react/settings/certificate-trust.tsx
function lp({ rows: e, label: t }) {
	let n = e.length + 8, r = e.flatMap((e, t) => [...e].flatMap((e, n) => e === "1" ? [`M${n + 4} ${t + 4}h1v1h-1z`] : [])).join("");
	return /* @__PURE__ */ (0, $.jsx)("svg", {
		role: "img",
		"aria-label": t,
		viewBox: `0 0 ${n} ${n}`,
		shapeRendering: "crispEdges",
		className: "size-40 shrink-0 rounded-lg bg-white text-black",
		children: /* @__PURE__ */ (0, $.jsx)("path", {
			d: r,
			fill: "currentColor"
		})
	});
}
var up = [
	[J("settings:certificateTrust.iosDevices"), J("settings:certificateTrust.iosSteps")],
	["Android", J("settings:certificateTrust.androidSteps")],
	[J("settings:certificateTrust.computer"), J("settings:certificateTrust.computerSteps")]
];
function dp({ initial: e }) {
	let t = Math.max(60, e.expires_in - 60) * 1e3, n = X({
		queryKey: ["ca-certificate"],
		initialData: e,
		queryFn: ({ signal: e }) => sr("/api/configuration/certificate", e),
		staleTime: t,
		refetchInterval: t,
		refetchOnMount: !0,
		refetchOnWindowFocus: !0
	}), r = n.data, i = n.isError, a = r.fingerprint.split(":"), o = [
		0,
		8,
		16,
		24
	].map((e) => a.slice(e, e + 8).join(":"));
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		title: J("settings:certificateTrust.title"),
		children: [
			/* @__PURE__ */ (0, $.jsxs)(V, { children: [/* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:certificateTrust.help") }), /* @__PURE__ */ (0, $.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-start gap-4",
				children: [i ? /* @__PURE__ */ (0, $.jsx)(L, {
					tone: "error",
					title: /* @__PURE__ */ (0, $.jsx)("span", {
						"data-copy-key": "settings.certificateTrust.qrRefreshFailed",
						children: J("settings:certificateTrust.qrRefreshFailed")
					}),
					action: /* @__PURE__ */ (0, $.jsx)(j, {
						size: "small",
						variant: "secondary",
						disabled: n.isFetching,
						onClick: () => void n.refetch(),
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							"data-copy-key": "settings.certificateTrust.qrRetry",
							children: J("settings:certificateTrust.qrRetry")
						})
					}),
					children: G(n.error)
				}) : n.isStale ? /* @__PURE__ */ (0, $.jsx)(F, {
					role: "status",
					children: J("settings:certificateTrust.qrRefreshing")
				}) : /* @__PURE__ */ (0, $.jsx)(lp, {
					rows: r.qr,
					label: J("settings:certificateTrust.qrLabel")
				}), /* @__PURE__ */ (0, $.jsxs)("div", {
					className: "flex min-w-0 flex-1 basis-64 flex-col gap-2",
					children: [/* @__PURE__ */ (0, $.jsxs)(It, { children: [/* @__PURE__ */ (0, $.jsx)(N, {
						term: J("settings:certificateTrust.fingerprint"),
						children: /* @__PURE__ */ (0, $.jsx)("span", {
							className: "flex max-w-sm flex-wrap justify-end gap-x-2 font-mono text-caption-1-regular",
							children: o.map((e, t) => /* @__PURE__ */ (0, $.jsx)("span", {
								className: "whitespace-nowrap",
								children: e
							}, t))
						})
					}), /* @__PURE__ */ (0, $.jsx)(N, {
						term: J("settings:certificateTrust.validUntil"),
						children: r.not_after
					})] }), !i && !n.isStale ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:certificateTrust.qrHelp") }) : null]
				})]
			})] }),
			/* @__PURE__ */ (0, $.jsx)(R, { children: up.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(B, {
				label: e,
				description: t
			}, e)) }),
			/* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:certificateTrust.verifyHelp") })
			}),
			/* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(Xe, {
				href: r.download,
				download: "peach-local-ca.crt",
				leadingIcon: Ma,
				children: J("settings:certificateTrust.download")
			}) })
		]
	});
}
// src/react/settings/device-sessions.tsx
var fp = "/api/configuration/access/sessions", pp = (e) => e.device || J("settings:deviceSessions.unknownBrowser"), mp = {
	glyph: Vt,
	brand: "apple"
}, hp = {
	glyph: hi,
	brand: "android"
}, gp = {
	iPhone: {
		platform: mp,
		terminal: rr
	},
	iPad: {
		platform: mp,
		terminal: At
	},
	Android: {
		platform: hp,
		terminal: rr
	},
	"Android tablet": {
		platform: hp,
		terminal: At,
		label: () => J("settings:deviceSessions.androidTablet")
	},
	ChromeOS: {
		platform: { browser: "chrome" },
		terminal: Ia
	},
	Windows: {
		platform: {
			glyph: er,
			brand: "windows"
		},
		terminal: Ia
	},
	macOS: {
		platform: mp,
		terminal: Ia
	},
	Linux: { terminal: Ia }
}, _p = "inline size-4 -mt-0.5 mr-1 align-middle";
function vp({ platform: e }) {
	if ("browser" in e) return /* @__PURE__ */ (0, $.jsx)(za, {
		name: e.browser,
		className: _p
	});
	let { glyph: t, brand: n } = e;
	return /* @__PURE__ */ (0, $.jsx)(t, {
		"aria-hidden": !0,
		"data-platform-mark": n,
		className: _p
	});
}
function yp({ row: e }) {
	if (!e.device) return pp(e);
	let t = e.device.split(" · "), n = gp[t.at(-1) ?? ""] ? t.pop() : "", r = t.join(" · "), i = n ? gp[n].platform : void 0;
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
		r ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [Va(r) ? /* @__PURE__ */ (0, $.jsx)(za, {
			name: r,
			className: _p
		}) : null, r] }) : null,
		r && n ? " · " : null,
		n ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [i ? /* @__PURE__ */ (0, $.jsx)(vp, { platform: i }) : null, gp[n].label?.() ?? n] }) : null
	] });
}
function bp({ row: e }) {
	let t = gp[e.device.split(" · ").at(-1) ?? ""]?.terminal ?? Tr;
	return /* @__PURE__ */ (0, $.jsx)(t, {
		"aria-hidden": !0,
		className: "size-5 shrink-0 text-foreground-icon-secondary"
	});
}
function xp({ row: e, children: t }) {
	return /* @__PURE__ */ (0, $.jsx)(Eu, {
		icon: /* @__PURE__ */ (0, $.jsx)(bp, { row: e }),
		label: /* @__PURE__ */ (0, $.jsx)(yp, { row: e }),
		description: wp(e),
		children: t
	});
}
function Sp(e, t = Date.now() / 1e3) {
	let n = Math.max(0, t - e);
	return n < 60 ? J("settings:deviceSessions.justNow") : n < 3600 ? J("settings:deviceSessions.minutesAgo", { count: Math.floor(n / 60) }) : n < 86400 ? J("settings:deviceSessions.hoursAgo", { count: Math.floor(n / 3600) }) : n < 2592e3 ? J("settings:deviceSessions.daysAgo", { count: Math.floor(n / 86400) }) : (/* @__PURE__ */ new Date(e * 1e3)).toLocaleDateString(oi);
}
function Cp(e) {
	return e.network === "loopback" ? J("settings:deviceSessions.loopback") : e.network ? e.remote ? J("settings:deviceSessions.viaRemoteAccess", { network: e.network }) : e.network : "";
}
var wp = (e) => [J("settings:deviceSessions.lastActive", { time: Sp(e.last_seen) }), Cp(e)].filter(Boolean).join(" · ");
function Tp({ revision: e, receipt: t }) {
	let n = X({
		queryKey: ["access-sessions", e],
		refetchOnMount: "always",
		queryFn: ({ signal: e }) => sr(fp, e)
	});
	return n.error ? /* @__PURE__ */ (0, $.jsx)(z, {
		title: J("settings:signedInDevices.title"),
		children: /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(gn, {
			titleKey: "settings:deviceSessions.loadFailed",
			query: n
		}) })
	}) : n.isFetching || !n.data ? /* @__PURE__ */ (0, $.jsx)(Dn, {
		label: J("settings:deviceSessions.loading"),
		html: Dr
	}) : /* @__PURE__ */ (0, $.jsx)(Ep, {
		initial: n.data,
		receipt: t
	});
}
function Ep({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e);
	(0, Z.useEffect)(() => r(e), [e]);
	let i = n.sessions.filter((e) => !e.current);
	(0, Z.useEffect)(() => {
		Pi("devices", {
			rows: Math.min(n.sessions.length, 8),
			manageable: n.manageable && i.length > 0
		});
	}, [n, i.length]);
	let a = (e) => void br({
		title: J("settings:deviceSessions.revokeTitle"),
		body: J("settings:deviceSessions.revokeBody", {
			device: pp(e),
			details: wp(e)
		}),
		confirmLabel: J("settings:deviceSessions.revokeConfirm"),
		onConfirm: async () => {
			r(await H(`${fp}/revoke`, {
				revision: n.revision,
				id: e.id
			})), t(J("settings:deviceSessions.revoked"));
		}
	});
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		title: J("settings:signedInDevices.title"),
		children: [
			n.sessions.length ? /* @__PURE__ */ (0, $.jsx)(R, { children: n.sessions.map((e) => /* @__PURE__ */ (0, $.jsx)(xp, {
				row: e,
				children: e.current ? /* @__PURE__ */ (0, $.jsx)(ut, {
					color: "blue",
					variant: "caption",
					children: J("settings:deviceSessions.thisDevice")
				}) : n.manageable ? /* @__PURE__ */ (0, $.jsx)(j, {
					size: "small",
					variant: "secondary",
					"aria-label": J("settings:deviceSessions.revokeDevice", { device: pp(e) }),
					onClick: () => a(e),
					children: J("settings:deviceSessions.revoke")
				}) : null
			}, e.id)) }) : /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:deviceSessions.empty") }) }),
			!n.manageable && i.length ? /* @__PURE__ */ (0, $.jsx)(V, {
				divided: !0,
				children: /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:deviceSessions.serverOnly") })
			}) : null,
			n.manageable && i.length ? /* @__PURE__ */ (0, $.jsx)(P, {
				status: J("settings:signedInDevices.passwordChangeNotice"),
				children: /* @__PURE__ */ (0, $.jsx)(j, {
					variant: "secondary",
					onClick: () => void br({
						title: J("settings:deviceSessions.revokeOthersTitle"),
						body: J("settings:deviceSessions.revokeOthersBody", { count: i.length }),
						confirmLabel: J("settings:deviceSessions.revokeConfirm"),
						onConfirm: async () => {
							let e = await H(`${fp}/revoke`, {
								revision: n.revision,
								scope: "others"
							});
							r(e), t(J("settings:deviceSessions.revokedCount", { count: e.removed }));
						}
					}),
					children: J("settings:signedInDevices.revokeOthers")
				})
			}) : null
		]
	});
}
// src/react/settings/port-settings.tsx
var Dp = [{
	value: "0.0.0.0",
	label: J("settings:accessAddress.lanDevices")
}, {
	value: "127.0.0.1",
	label: J("settings:accessAddress.thisComputerOnly")
}], Op = (e) => /^\d+$/.test(e.trim()) && Number(e) >= 1 && Number(e) <= 65535 ? "" : q("errors.onboarding.portInvalid", ""), kp = (e) => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(e.trim()) ? "" : q("errors.onboarding.mdnsNameInvalid", "");
function Ap({ data: e, receipt: t }) {
	let n = e.network, r = n ? n.editable : e.editable && e.port_editable !== !1, [i, a] = (0, Z.useState)(n?.host ?? "127.0.0.1"), [o, s] = (0, Z.useState)(n?.mdns_name ?? "peach"), [c, l] = (0, Z.useState)(String(e.port)), u = xl(), d = u.errors, [f, p] = (0, Z.useState)(null), m = Y();
	return (0, Z.useEffect)(() => {
		if (!f) return;
		let e = setTimeout(() => location.assign(f.url), hf);
		return () => clearTimeout(e);
	}, [f]), f ? /* @__PURE__ */ (0, $.jsx)(z, {
		guide: "port",
		title: J("settings:accessUrls.title"),
		children: /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsxs)(L, {
			tone: "success",
			title: J("settings:shared.configSaved"),
			children: [J("settings:accessAddress.restarting"), /* @__PURE__ */ (0, $.jsx)(Yt, {
				href: f.url,
				size: "small",
				children: J("settings:accessAddress.backToNetwork")
			})]
		}) })
	}) : /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "port",
		title: J("settings:accessUrls.title"),
		onSubmit: r ? (r) => {
			r.preventDefault();
			let a = r.currentTarget;
			u.check(a, {
				port: Op(c),
				mdns_name: n?.editable && i === "0.0.0.0" ? kp(o) : ""
			}) && m.run("save", (t) => H($e, {
				revision: e.revision,
				media_dirs: e.media_dirs,
				...e.media_sources ? { media_sources: e.media_sources } : {},
				port: c,
				scan_now: !1,
				...n?.editable ? {
					host: i,
					...i === "0.0.0.0" ? { mdns_name: o } : {}
				} : {}
			}, "POST", t), (e) => {
				p({ url: new URL("/settings/network", e.url).href }), t(J("settings:shared.settingsSaved"));
			}, (e) => {
				let t = e instanceof Ye && e.status === 400 ? fr(e.body) : null;
				t && (t.port || t.host || t.mdns_name) ? u.check(a, t) : m.setError(G(e));
			});
		} : void 0,
		children: [/* @__PURE__ */ (0, $.jsxs)(V, { children: [
			n ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(jp, {
				label: J("settings:accessAddress.localUrl"),
				value: n.local_url,
				receipt: t
			}), n.lan_url || n.ip_url ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [
				/* @__PURE__ */ (0, $.jsx)(jp, {
					label: J("settings:accessAddress.phoneUrl"),
					value: n.lan_url || n.ip_url,
					receipt: t
				}),
				n.lan_url && n.ip_url ? /* @__PURE__ */ (0, $.jsx)(jp, {
					label: J("settings:accessAddress.alternateIp"),
					value: n.ip_url,
					receipt: t
				}) : null,
				/* @__PURE__ */ (0, $.jsxs)(F, { children: [J("settings:accessAddress.sameWifi"), n.ip_url && n.lan_url ? J("settings:accessAddress.tryIp") : ""] })
			] }) : /* @__PURE__ */ (0, $.jsx)(F, { children: n.scope === "local" ? J("settings:accessAddress.localOnly") : J("settings:accessAddress.lanUnavailable") })] }) : null,
			r ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [n?.editable ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(ht, {
				id: "configHost",
				label: J("settings:accessAddress.whoCanConnect"),
				value: i,
				onChange: a,
				options: Dp,
				isDisabled: !!m.busy,
				isInvalid: !!d.host,
				errorMessage: d.host
			}), i === "0.0.0.0" ? /* @__PURE__ */ (0, $.jsx)(gt, {
				id: "configMdnsName",
				"data-settings-field": "mdns_name",
				label: J("settings:accessUrls.lanUrl"),
				value: o,
				onChange: (e) => {
					s(e), u.update("mdns_name");
				},
				onBlur: () => u.update("mdns_name", kp(o)),
				prefix: n.local_url.startsWith("https:") ? "https://" : "http://",
				suffix: ".local",
				autoComplete: "off",
				spellCheck: "false",
				maxLength: 63,
				isDisabled: !!m.busy,
				validationBehavior: "aria",
				isInvalid: !!d.mdns_name,
				hint: d.mdns_name || void 0
			}) : null] }) : null, /* @__PURE__ */ (0, $.jsx)(gt, {
				id: "configPort",
				"data-settings-field": "port",
				label: J("settings:accessUrls.port"),
				prefix: "localhost:",
				inputMode: "numeric",
				value: c,
				onChange: (e) => {
					l(e), u.update("port");
				},
				onBlur: () => u.update("port", Op(c)),
				isDisabled: !!m.busy,
				validationBehavior: "aria",
				isInvalid: !!d.port,
				hint: d.port
			})] }) : /* @__PURE__ */ (0, $.jsx)(F, { children: e.notice || J("settings:accessAddress.managedByStartup") }),
			n?.editable && i === "0.0.0.0" && n.scope === "local" ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("settings:accessAddress.phoneUrlAfterRestart") }) : null,
			m.error ? /* @__PURE__ */ (0, $.jsx)(L, {
				tone: "error",
				title: J("settings:shared.notSaved"),
				children: m.error
			}) : null
		] }), r ? /* @__PURE__ */ (0, $.jsx)(P, {
			status: J("settings:accessUrls.restartNotice"),
			children: /* @__PURE__ */ (0, $.jsx)(j, {
				type: "submit",
				...U(m.busy === "save"),
				children: J("settings:shared.saveSettings")
			})
		}) : null]
	});
}
function jp({ label: e, value: t, receipt: n }) {
	let r = Y();
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex min-w-0 flex-col gap-2",
		children: [/* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 flex-wrap items-end gap-2",
			children: [/* @__PURE__ */ (0, $.jsx)(I, {
				className: "min-w-0 flex-1",
				label: e,
				value: t,
				isReadOnly: !0,
				autoComplete: "off"
			}), /* @__PURE__ */ (0, $.jsx)(j, {
				variant: "secondary",
				"aria-label": J("settings:accessAddress.copyLabel", { label: e }),
				onClick: () => void r.run("copy", () => Fa(t), () => n(J("settings:accessAddress.copied"))),
				children: J("settings:accessAddress.copyUrl")
			})]
		}), r.error ? /* @__PURE__ */ (0, $.jsx)(F, {
			role: "status",
			children: J("settings:accessAddress.copyFailed")
		}) : null]
	});
}
// src/react/settings/peach-proxy-fields.tsx
var Mp = [
	[
		"environment",
		J("settings:peachProxy.environment"),
		"monitor"
	],
	[
		"direct",
		J("settings:peachProxy.direct"),
		"globe"
	],
	[
		"proxy",
		J("settings:shared.custom"),
		"settings"
	]
];
function Np({ mode: e, onChange: t, labelledBy: n }) {
	return /* @__PURE__ */ (0, $.jsx)(Nn, {
		"aria-label": n ? void 0 : J("settings:peachProxy.mode"),
		"aria-labelledby": n,
		selectedKey: e,
		onSelectionChange: (e) => {
			e !== null && t(String(e));
		},
		children: Mp.map(([e, t, n]) => /* @__PURE__ */ (0, $.jsx)(Fn, {
			id: e,
			glyph: n,
			children: t
		}, e))
	});
}
function Pp({ id: e, value: t, onChange: n, saved: r = !1, required: i, error: a, onBlur: o }) {
	return /* @__PURE__ */ (0, $.jsx)(I, {
		id: e,
		type: "password",
		label: J("settings:peachProxy.url"),
		autoComplete: "off",
		spellCheck: "false",
		"data-settings-field": e,
		value: t,
		onChange: n,
		onBlur: o,
		placeholder: r ? J("settings:peachProxy.savedPlaceholder") : "http://127.0.0.1:7890",
		validationBehavior: "aria",
		isRequired: i,
		isInvalid: !!a,
		hint: a
	});
}
// src/react/settings/tunnel-settings.tsx
var Fp = 2e3, Ip = 3e5, Lp = [["quick", J("settings:cloudflareTunnel.quick")], ["named", J("settings:cloudflareTunnel.named")]], Rp = {
	quick: J("settings:remoteAccess.quickHelp"),
	named: J("settings:remoteAccess.namedHelp")
};
function zp(e, t = !1) {
	if (!e.trim() && !t) return "";
	let n = e.trim().replace(/\.+$/, "").replace(/^https?:\/\//i, "").replace(/\/+$/, "").replace(/\.+$/, "");
	return n ? n.length > 253 || !/^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)+$/i.test(n) ? q("errors.tunnel.invalidHostname", "", { value: e }) : "" : q("errors.tunnel.hostnameRequired", "");
}
function Bp({ revision: e, initial: t, receipt: n, blocked: r = !1 }) {
	let [i, a] = (0, Z.useState)(t);
	(0, Z.useEffect)(() => {
		r && a((e) => e.state === "stopped" ? e : {
			...e,
			enabled: !1,
			state: "stopped",
			url: ""
		});
	}, [r]);
	let [o, s] = (0, Z.useState)(e), [c, l] = (0, Z.useState)(t.mode), [u, d] = (0, Z.useState)(t.hostname), [f, p] = (0, Z.useState)(""), m = xl(), h = m.errors, g = Y(), _ = i.state === "starting" || i.state === "running", v = i.named_available && c === "named";
	(0, Z.useEffect)(() => {
		if (i.state !== "starting") return;
		let e = new AbortController();
		return Oi({
			signal: e.signal,
			everyMs: Fp,
			limitMs: Ip,
			read: (e) => Ar(e),
			apply: (e) => {
				e.tunnel && (ji.setQueryData(Ze, e), a(e.tunnel), s(e.revision));
			},
			done: (e) => !!e.tunnel && e.tunnel.state !== "starting"
		}), () => e.abort();
	}, [i.state]);
	let y = (e, t, n, r) => {
		m.check(e, {
			hostname: v && !_ ? zp(u, n && !i.hostname) : "",
			token: v && n && !_ && !i.token_set && !f.trim() ? q("errors.tunnel.tokenRequired", "") : ""
		}) && g.run(t, (e) => H("/api/configuration/tunnel", {
			revision: o,
			enabled: n,
			mode: c,
			hostname: u,
			token: f
		}, "POST", e), (e) => {
			a(e), s(e.revision), l(e.mode), d(e.hostname), p(""), r(e);
		}, (t) => {
			let n = t instanceof Ye ? t.body : null, r = fr(n) || fr(n?.detail);
			r ? m.check(e, r) : g.setError(G(t));
		});
	};
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		id: "tunnel",
		guide: "tunnel",
		title: J("settings:remoteAccess.title"),
		onSubmit: (e) => {
			e.preventDefault(), y(e.currentTarget, "save", _, () => n(J("settings:shared.settingsSaved")));
		},
		aside: /* @__PURE__ */ (0, $.jsx)(Kn, {
			tone: i.error ? "error" : _ ? "progress" : "neutral",
			children: i.error ? J("settings:cloudflareTunnel.connectionFailed") : i.state === "running" ? J("settings:shared.running") : i.state === "starting" ? J("settings:cloudflareTunnel.connectingStatus") : J("settings:shared.stopped")
		}),
		children: [/* @__PURE__ */ (0, $.jsxs)(V, { children: [
			i.named_available ? /* @__PURE__ */ (0, $.jsx)(Mn, {
				"aria-label": J("settings:cloudflareTunnel.modeLabel"),
				value: c,
				isDisabled: _ || r,
				onChange: (e) => {
					l(e), m.clear();
				},
				className: wn,
				children: Lp.map(([e, t]) => /* @__PURE__ */ (0, $.jsx)(Ve, {
					value: e,
					className: Cn,
					children: t
				}, e))
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(F, { children: Rp[v ? "named" : "quick"] }),
			v ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)(I, {
				id: "tunnel-hostname",
				"data-settings-field": "hostname",
				label: J("settings:remoteAccess.hostname"),
				autoComplete: "off",
				maxLength: 253,
				value: u,
				onChange: (e) => {
					d(e), m.update("hostname");
				},
				isDisabled: _ || r,
				validationBehavior: "aria",
				onBlur: () => {
					u.trim() && m.update("hostname", zp(u));
				},
				isInvalid: !!h.hostname,
				hint: h.hostname || J("settings:remoteAccess.hostnameHelp")
			}), /* @__PURE__ */ (0, $.jsx)(I, {
				id: "tunnel-token",
				"data-settings-field": "token",
				type: "password",
				label: J("settings:remoteAccess.tunnelToken"),
				autoComplete: "off",
				maxLength: 2048,
				value: f,
				onChange: (e) => {
					p(e), m.update("token");
				},
				isDisabled: _ || r,
				validationBehavior: "aria",
				isInvalid: !!h.token,
				hint: h.token || (i.token_set ? J("settings:cloudflareTunnel.tokenSaved") : J("settings:cloudflareTunnel.tokenHint"))
			})] }) : null,
			i.available ? null : /* @__PURE__ */ (0, $.jsx)(L, {
				tone: "warning",
				title: J("settings:cloudflareTunnel.binaryMissing"),
				children: J("settings:cloudflareTunnel.binaryMissingHelp")
			}),
			i.state === "running" && i.url ? /* @__PURE__ */ (0, $.jsx)(L, {
				tone: "info",
				title: J("settings:cloudflareTunnel.publicUrl"),
				children: /* @__PURE__ */ (0, $.jsx)(Mt, {
					href: i.url,
					children: i.url
				})
			}) : null,
			i.state === "starting" ? /* @__PURE__ */ (0, $.jsx)(L, {
				tone: "info",
				title: J("settings:cloudflareTunnel.connectingTitle"),
				children: J("settings:cloudflareTunnel.connectingHelp")
			}) : null,
			i.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: W(i, "error") }) : null,
			g.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: g.error }) : null
		] }), /* @__PURE__ */ (0, $.jsxs)(P, { children: [/* @__PURE__ */ (0, $.jsx)(j, {
			variant: i.named_available ? "secondary" : "primary",
			onClick: (e) => y(e.currentTarget.form, "toggle", !_, (e) => n(e.enabled ? J("settings:cloudflareTunnel.started") : J("settings:cloudflareTunnel.stopped"))),
			...U(g.busy === "toggle"),
			disabled: r && !_,
			children: J(_ ? "settings:cloudflareTunnel.stop" : "settings:remoteAccess.start")
		}), i.named_available ? /* @__PURE__ */ (0, $.jsx)(j, {
			type: "submit",
			...U(g.busy === "save"),
			children: J("settings:shared.saveSettings")
		}) : null] })]
	});
}
// src/react/settings/network-settings.tsx
function Vp({ data: e, receipt: t, issues: n }) {
	let [r, i] = (0, Z.useState)(e.access), a = r?.mode === "open" || r?.mode === "locked";
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [n, /* @__PURE__ */ (0, $.jsx)(Wl, { entries: [
		(!!e.network || e.editable && e.port_editable !== !1 && !e.section_errors?.media_sources) && {
			id: "network-addresses",
			label: J("settings:accessUrls.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Ap, {
				data: e,
				receipt: t
			})
		},
		e.access && {
			id: "network-access",
			label: J("settings:accessPassword.title"),
			content: /* @__PURE__ */ (0, $.jsx)(ap, {
				initial: e.access,
				receipt: t,
				onSaved: i
			})
		},
		r && (r.mode === "password" || r.mode === "legacy") && {
			id: "network-devices",
			label: J("settings:signedInDevices.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Tp, {
				revision: r.revision,
				receipt: t
			})
		},
		r && e.api_token && {
			id: "network-api-token",
			label: J("settings:accessToken.title"),
			content: /* @__PURE__ */ (0, $.jsx)(cp, {
				initial: e.api_token,
				mode: r.mode,
				receipt: t
			})
		},
		e.certificate && {
			id: "network-certificate",
			label: J("settings:certificateTrust.title"),
			content: /* @__PURE__ */ (0, $.jsx)(dp, { initial: e.certificate })
		},
		e.tunnel && {
			id: "network-tunnel",
			label: J("settings:remoteAccess.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Bp, {
				revision: e.revision,
				initial: e.tunnel,
				receipt: t,
				blocked: a
			})
		},
		e.peach_proxy && {
			id: "peachProxy",
			label: J("settings:peachProxy.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Hp, {
				initial: e.peach_proxy,
				receipt: t
			})
		}
	] })] });
}
function Hp({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e), [i, a] = (0, Z.useState)(e.mode), [o, s] = (0, Z.useState)(""), c = Y(), l = xl(), u = () => {
		if (i !== "proxy" || !o && n.proxy_saved) return "";
		let e = o.trim(), t = /^(?:https?|socks5h?):\/\/([^/?#\s]+)\/?$/i.exec(e)?.[1];
		if (t && /:\d+$/.test(t)) try {
			if (new URL(e).hostname && Number(t.split(":").at(-1)) > 0) return "";
		} catch {}
		return q("errors.peachProxy.addressInvalid", "");
	};
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "proxy",
		title: J("settings:peachProxy.title"),
		onSubmit: (e) => {
			e.preventDefault(), l.check(e.currentTarget, { peachProxyAddress: u() }) && c.run("save", (e) => H("/api/configuration/peach-proxy", {
				mode: i,
				proxy: o
			}, "POST", e), (e) => {
				r(e), s(""), t(J("settings:shared.settingsSaved"));
			});
		},
		children: [
			/* @__PURE__ */ (0, $.jsx)(R, { children: /* @__PURE__ */ (0, $.jsx)(B, {
				label: J("settings:peachProxy.mode"),
				description: J("settings:peachProxy.modeHelp"),
				children: /* @__PURE__ */ (0, $.jsx)(Np, {
					mode: i,
					onChange: (e) => {
						a(e), l.clear();
					}
				})
			}) }),
			i === "proxy" || n.needs_selection || c.error ? /* @__PURE__ */ (0, $.jsxs)(V, {
				divided: !0,
				children: [
					i === "proxy" ? /* @__PURE__ */ (0, $.jsx)(Pp, {
						id: "peachProxyAddress",
						value: o,
						saved: n.proxy_saved,
						error: l.errors.peachProxyAddress,
						onBlur: () => {
							o && l.update("peachProxyAddress", u());
						},
						onChange: (e) => {
							s(e), l.update("peachProxyAddress");
						}
					}) : null,
					n.needs_selection ? /* @__PURE__ */ (0, $.jsx)(L, {
						tone: "warning",
						title: J("settings:peachProxy.chooseMode"),
						children: J("settings:peachProxy.modeConflict")
					}) : null,
					c.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: c.error }) : null
				]
			}) : null,
			/* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(j, {
				type: "submit",
				...U(c.busy === "save"),
				children: J("settings:shared.saveSettings")
			}) })
		]
	});
}
// src/react/follow-manage/credentials.tsx
var Up = J("follow:sourceCredentials.clearBody"), Wp = J("follow:sourceCredentials.worldReadable"), Gp = [Pt, Nt];
function Kp(e, t) {
	return (e.shared_fields || []).includes(t) ? J("follow:sourceCredentials.fromSharedHint") : e.fields.includes(t) ? J("follow:sourceCredentials.savedHint") : J("follow:sourceCredentials.notSet");
}
function qp({ row: e }) {
	if (Sr(e)) return /* @__PURE__ */ (0, $.jsx)(ut, {
		variant: "caption",
		color: "lime",
		children: J("follow:sourceCredentials.configured")
	});
	let t = e.requirement === "required" ? "yellow" : e.requirement === "blocked" ? "rose" : "neutral";
	return /* @__PURE__ */ (0, $.jsx)(ut, {
		variant: "caption",
		color: t,
		children: et[e.requirement] || ""
	});
}
function Jp({ row: e, readOnly: t, open: n, toast: r }) {
	let [i, a] = (0, Z.useState)({}), [o, s] = (0, Z.useState)(""), c = Sr(e), l = e.browser_login === !0 && !t, u = io(ro(e.provider), l && n, Gp), d = l ? u.data?.available : !1;
	(0, Z.useEffect)(() => {
		if (!n || d === void 0 || !e.browser_login) return;
		let t = Fi("credentials"), r = new Set(Array.isArray(t?.browserLogin) ? t.browserLogin : []);
		r.has(e.provider) !== d && (d ? r.add(e.provider) : r.delete(e.provider), Pi("credentials", {
			done: t?.done ?? [],
			browserLogin: [...r]
		}));
	}, [
		n,
		d,
		e.browser_login,
		e.provider
	]);
	let f = ba({
		mutationFn: (t) => Ui(e.provider, t),
		onSuccess: (e, t) => {
			if (e.note) s(q(e.note_code ?? "", e.note));
			else {
				s(""), a({});
				for (let e of Gp) ji.invalidateQueries({
					queryKey: e,
					exact: !0
				});
				r(Object.keys(t).length ? J("follow:sourceCredentials.saved") : J("follow:sourceCredentials.cleared"));
			}
		},
		onError: (e) => s(G(e))
	}), p = () => {
		if (u.busy) return;
		let e = Object.fromEntries(Object.entries(i).map(([e, t]) => [e, t.trim()]).filter(([, e]) => e));
		Object.keys(e).length ? f.mutate(e) : s(J("follow:sourceCredentials.nothingEntered"));
	};
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, $.jsxs)(F, { children: [W(e, "why"), e.where ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [" ", /* @__PURE__ */ (0, $.jsx)(Mt, {
				href: e.where,
				children: J("follow:sourceCredentials.getCredentials")
			})] }) : null] }),
			d ? /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("div", {
				className: "self-start",
				children: /* @__PURE__ */ (0, $.jsx)(to, {
					login: u,
					disabled: f.isPending,
					onStart: () => s("")
				})
			}), /* @__PURE__ */ (0, $.jsx)(no, {
				login: u,
				saved: c
			})] }) : null,
			/* @__PURE__ */ (0, $.jsxs)(eo, {
				available: d,
				children: [
					e.howto ? /* @__PURE__ */ (0, $.jsx)(F, { children: W(e, "howto") }) : null,
					/* @__PURE__ */ (0, $.jsx)("div", {
						className: "flex w-full flex-col gap-3",
						children: (e.needs || []).map((n) => /* @__PURE__ */ (0, $.jsx)(I, {
							type: "password",
							label: n,
							placeholder: Kp(e, n),
							autoComplete: "off",
							spellCheck: "false",
							isDisabled: t || u.busy,
							value: i[n] || "",
							onChange: (e) => a({
								...i,
								[n]: e
							}),
							className: "w-full min-w-0"
						}, n))
					}),
					/* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [c ? /* @__PURE__ */ (0, $.jsx)(j, {
							variant: "secondary",
							disabled: t,
							...U(f.isPending || u.busy),
							onClick: () => void br({
								title: J("follow:sourceCredentials.clearTitle"),
								body: Up,
								confirmLabel: J("follow:sourceCredentials.clearTitle"),
								danger: !0,
								holdToConfirm: !0,
								onConfirm: () => f.mutateAsync({})
							}),
							children: J("follow:shared.clear")
						}) : null, /* @__PURE__ */ (0, $.jsx)(j, {
							variant: "primary",
							disabled: t,
							...U(f.isPending || u.busy),
							onClick: p,
							children: J("follow:shared.saveSettings")
						})]
					})
				]
			}),
			o || u.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: o || u.error }) : null,
			(e.shared_fields || []).length ? /* @__PURE__ */ (0, $.jsx)(F, { children: J("follow:sourceCredentials.sharedFieldsHint", {
				count: e.shared_fields.length,
				fields: mi(e.shared_fields)
			}) }) : null,
			e.path ? /* @__PURE__ */ (0, $.jsx)(Tt, {
				summary: J("follow:sourceCredentials.credentialsFile"),
				children: /* @__PURE__ */ (0, $.jsx)(ln, {
					path: e.path,
					className: "font-mono text-caption-1-regular text-text-tertiary",
					onRevealed: r
				})
			}) : null
		]
	});
}
var Yp = (e) => e.requirement === "required" && !Sr(e), Xp = (e) => `credential-${e}`;
function Zp({ row: e, readOnly: t, open: n, onOpen: r, toast: i }) {
	let a = /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "flex min-w-0 flex-wrap items-center gap-2",
		children: [
			/* @__PURE__ */ (0, $.jsx)("span", {
				className: "inline-flex size-3.5 shrink-0 items-center justify-center",
				children: /* @__PURE__ */ (0, $.jsx)(ao, { provider: e.provider })
			}),
			/* @__PURE__ */ (0, $.jsx)("b", {
				className: "min-w-0 text-body-medium wrap-anywhere text-text-primary",
				children: e.provider_label
			}),
			/* @__PURE__ */ (0, $.jsx)(qp, { row: e }),
			e.missing.map((e) => /* @__PURE__ */ (0, $.jsx)(ut, {
				variant: "caption",
				color: "rose",
				children: J("follow:sourceCredentials.missingField", { field: e })
			}, e))
		]
	});
	return e.requirement === "none" || e.requirement === "blocked" ? /* @__PURE__ */ (0, $.jsxs)("div", {
		className: "flex flex-wrap items-center gap-3 border-b border-separator-border px-6 py-5 last:border-b-0 max-sm:px-4",
		children: [a, e.requirement === "blocked" ? /* @__PURE__ */ (0, $.jsx)(F, { children: W(e, "why") }) : null]
	}) : /* @__PURE__ */ (0, $.jsxs)("div", {
		id: Xp(e.provider),
		tabIndex: -1,
		"data-credential-provider": e.provider,
		className: "flex scroll-mt-20 flex-col gap-2 border-b border-separator-border px-6 py-5 outline-none last:border-b-0 max-sm:px-4",
		children: [
			a,
			/* @__PURE__ */ (0, $.jsx)(Tt, {
				summary: Sr(e) ? J("follow:sourceCredentials.editCredentials") : J("follow:sourceCredentials.enterCredentials"),
				isOpen: n,
				onOpenChange: r,
				children: /* @__PURE__ */ (0, $.jsx)(Jp, {
					row: e,
					readOnly: t,
					open: n,
					toast: i
				})
			}),
			e.world_readable ? /* @__PURE__ */ (0, $.jsx)(L, {
				tone: "error",
				title: J("follow:sourceCredentials.permissionsTooOpen"),
				children: Wp
			}) : null
		]
	});
}
function Qp({ data: e, readOnly: t, toast: n, embedded: r = !1 }) {
	let i = ir(e.providers), a = i.filter(Yp), [o, s] = (0, Z.useState)({}), c = i.filter((e) => !(e.provider in o));
	c.length && s({
		...o,
		...Object.fromEntries(c.map((e) => [e.provider, Yp(e)]))
	});
	let l = (e) => o[e.provider] ?? Yp(e), u = (e, t) => s((n) => ({
		...n,
		[e]: t
	})), d = () => {
		let e = a[0];
		e && (u(e.provider, !0), requestAnimationFrame(() => {
			let t = document.getElementById(Xp(e.provider));
			if (!t) return;
			let n = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			t.scrollIntoView({
				behavior: n ? "auto" : "smooth",
				block: "start"
			}), t.focus({ preventScroll: !0 });
		}));
	};
	if ((0, Z.useEffect)(() => {
		Pi("credentials", {
			...Fi("credentials"),
			done: i.filter(Sr).map((e) => e.provider)
		});
	}, [e]), !i.length) return /* @__PURE__ */ (0, $.jsx)(kt, {
		size: "compact",
		icon: vr,
		title: J("follow:sourceCredentials.emptyTitle")
	});
	let f = a.length ? /* @__PURE__ */ (0, $.jsx)($a, {
		color: "yellow",
		onPress: d,
		label: J("follow:sourceCredentials.goToPending", { count: a.length }),
		children: J("follow:sourceCredentials.pendingCount", { count: a.length })
	}) : null, p = /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: [
		{
			title: J("follow:sourceCredentials.groupSupported"),
			rows: i.filter((e) => e.requirement !== "none" && e.requirement !== "blocked")
		},
		{
			title: J("follow:sourceCredentials.groupNotNeeded"),
			rows: i.filter((e) => e.requirement === "none")
		},
		{
			title: J("follow:sourceCredentials.groupUnsupported"),
			rows: i.filter((e) => e.requirement === "blocked")
		}
	].filter((e) => e.rows.length).map((e) => /* @__PURE__ */ (0, $.jsxs)("section", {
		"aria-label": e.title,
		className: "flex flex-col gap-2",
		children: [/* @__PURE__ */ (0, $.jsx)("h4", {
			className: "text-body-medium text-text-secondary",
			children: e.title
		}), /* @__PURE__ */ (0, $.jsx)("div", {
			className: mr({
				variant: "outlined",
				padding: "none",
				className: "flex flex-col overflow-hidden"
			}),
			children: e.rows.map((e) => /* @__PURE__ */ (0, $.jsx)(Zp, {
				row: e,
				readOnly: t,
				toast: n,
				open: l(e),
				onOpen: (t) => u(e.provider, t)
			}, e.provider))
		})]
	}, e.title)) });
	return r ? /* @__PURE__ */ (0, $.jsx)(z, {
		guide: "credentials",
		title: J("follow:sourceCredentials.sectionTitle"),
		aside: f || void 0,
		children: /* @__PURE__ */ (0, $.jsx)(V, { children: /* @__PURE__ */ (0, $.jsx)("div", {
			className: "flex flex-col gap-4",
			children: p
		}) })
	}) : /* @__PURE__ */ (0, $.jsxs)("div", {
		className: mr({
			padding: "none",
			className: "flex flex-col gap-4 px-6 py-5 max-sm:px-4"
		}),
		children: [/* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [/* @__PURE__ */ (0, $.jsx)("h3", {
				className: "mr-auto text-title-2-medium text-text-primary",
				children: J("follow:sourceCredentials.sectionTitle")
			}), f]
		}), p]
	});
}
// src/react/settings/entry-links-settings.tsx
function $p(e) {
	let t = e.host.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
	if (!t) return "";
	let n = t.length > 100 ? "errors.entryLinks.hostTooLong" : /^[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)+$/i.test(t) ? "" : "errors.entryLinks.hostShape";
	return n ? q(n, "", {
		site: e.label,
		limit: 100,
		example: e.default_host
	}) : "";
}
function em({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e.sites), i = Y(), a = xl(), o = (e, t) => r((n) => n.map((n) => n.key === e ? {
		...n,
		host: t
	} : n));
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "entry-links",
		title: J("settings:entryLinks.title"),
		onSubmit: (e) => {
			if (e.preventDefault(), !a.check(e.currentTarget, Object.fromEntries(n.map((e) => [e.key, $p(e)])))) return;
			let o = { sites: Object.fromEntries(n.map((e) => [e.key, { host: e.host }])) };
			i.run("save", (e) => H("/api/configuration/entry-links", o, "POST", e), (e) => {
				r(e.sites), t(J("settings:shared.settingsSaved"));
			});
		},
		children: [/* @__PURE__ */ (0, $.jsxs)(V, { children: [
			/* @__PURE__ */ (0, $.jsx)(F, { children: Dt }),
			n.map((e) => /* @__PURE__ */ (0, $.jsx)(I, {
				id: `entry-link-${e.key}`,
				label: /* @__PURE__ */ (0, $.jsx)(Hn, {
					site: e.key,
					label: J("settings:entryLinks.siteAddress", { site: e.label })
				}),
				autoComplete: "off",
				maxLength: 100,
				value: e.host,
				placeholder: e.default_host,
				"data-settings-field": e.key,
				isInvalid: !!a.errors[e.key],
				onChange: (t) => {
					o(e.key, t), a.update(e.key);
				},
				onBlur: () => a.update(e.key, $p(e)),
				validationBehavior: "aria",
				hint: a.errors[e.key] || Ot
			}, e.key)),
			i.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: i.error }) : null
		] }), /* @__PURE__ */ (0, $.jsx)(P, { children: /* @__PURE__ */ (0, $.jsx)(j, {
			type: "submit",
			...U(i.busy === "save"),
			children: J("settings:shared.saveSettings")
		}) })]
	});
}
// src/react/settings/indexer-settings.tsx
var tm = "/api/configuration/indexers", nm = [
	"name",
	"url",
	"api_key"
], rm = (e, t) => `${e.key}-${t}`;
function im(e, t) {
	let n = t.trim();
	if (e === "name") return n.length > 80 ? q("errors.resourceSearch.invalidIndexerName", "") : "";
	if (e === "api_key") return n.length > 512 || /\s/.test(n) ? q("errors.resourceSearch.invalidApiKey", "") : "";
	if (n.length <= 2048 && /^https?:\/\/[^/?#@\\\s]+/i.test(n) && !/[?#\\\s]/.test(n)) try {
		let e = new globalThis.URL(n);
		if (e.hostname && e.port !== "0" && !e.username && !e.password) return "";
	} catch {}
	return q("errors.resourceSearch.endpointFormat", "");
}
function am({ receipt: e }) {
	let t = X({
		queryKey: ["indexers"],
		queryFn: ({ signal: e }) => sr(tm, e),
		refetchOnMount: "always"
	});
	return t.error ? /* @__PURE__ */ (0, $.jsx)(gn, {
		titleKey: "settings:indexers.loadFailed",
		query: t
	}) : t.isFetching ? /* @__PURE__ */ (0, $.jsx)(Dn, {
		label: J("settings:indexers.loading"),
		html: ii
	}) : t.data ? /* @__PURE__ */ (0, $.jsx)(cm, {
		initial: t.data,
		receipt: e
	}) : null;
}
function om(e) {
	try {
		return new globalThis.URL(e).host;
	} catch {
		return e;
	}
}
function sm({ row: e, index: t }) {
	let n = [
		e.url ? om(e.url) : J("settings:indexers.noUrl"),
		e.enabled ? J("settings:shared.enabled") : J("settings:shared.disabled"),
		e.api_key_set ? J("settings:indexers.apiKeySaved") : e.api_key ? J("settings:indexers.apiKeyUnsaved") : J("settings:indexers.noApiKey")
	];
	return /* @__PURE__ */ (0, $.jsxs)("span", {
		className: "flex min-w-0 items-baseline gap-3",
		children: [/* @__PURE__ */ (0, $.jsx)("span", {
			className: "shrink-0 text-text-primary",
			children: e.name || om(e.url) || J("settings:indexers.defaultName", { index: t + 1 })
		}), /* @__PURE__ */ (0, $.jsx)("span", {
			className: "truncate text-body-2-regular text-text-secondary",
			children: n.join(" · ")
		})]
	});
}
function cm({ initial: e, receipt: t }) {
	let [n, r] = (0, Z.useState)(e.indexers), [i, a] = (0, Z.useState)({}), o = xl(), s = Y();
	(0, Z.useEffect)(() => {
		Pi("indexers", { open: e.indexers.map((e) => !e.url) });
	}, [e]);
	let c = (e, t) => r((n) => n.map((n) => n.key === e ? {
		...n,
		...t
	} : n)), l = (e, t) => {
		let n = rm(e, t), r = e[t] ?? "";
		return {
			"data-settings-field": n,
			value: r,
			isInvalid: !!o.errors[n],
			validationBehavior: "aria",
			hint: o.errors[n],
			onChange: (r) => {
				c(e.key, { [t]: r }), o.update(n);
			},
			onBlur: () => {
				r && o.update(n, im(t, r));
			}
		};
	};
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		guide: "indexers",
		title: J("settings:indexers.title"),
		onSubmit: (e) => {
			e.preventDefault();
			let i = {}, c = {};
			for (let e of n) for (let t of nm) {
				let n = im(t, e[t] ?? "");
				n && (i[rm(e, t)] = n, c[e.key] = !0);
			}
			o.check(e.currentTarget, i) ? s.run("save", (e) => H(tm, { indexers: n }, "POST", e), (e) => {
				r(e.indexers), t(J("settings:indexers.saved"));
			}) : a((e) => ({
				...e,
				...c
			}));
		},
		children: [/* @__PURE__ */ (0, $.jsxs)(V, { children: [/* @__PURE__ */ (0, $.jsxs)("div", {
			className: "flex min-w-0 flex-col gap-4",
			children: [/* @__PURE__ */ (0, $.jsx)(Tt, {
				summary: J("settings:indexers.connectHelp"),
				children: /* @__PURE__ */ (0, $.jsxs)(F, { children: [
					J("settings:indexers.helpText"),
					" ",
					/* @__PURE__ */ (0, $.jsx)(Mt, {
						href: Ii("guide/RESOURCE_SEARCH.md"),
						children: J("settings:indexers.setupGuide")
					})
				] })
			}), n.map((n, o) => /* @__PURE__ */ (0, $.jsx)("div", {
				className: "min-w-0 border-t border-separator-border pt-2",
				children: /* @__PURE__ */ (0, $.jsx)(Tt, {
					isOpen: i[n.key] ?? !e.indexers.some((e) => e.key === n.key && e.url),
					onOpenChange: (e) => a((t) => ({
						...t,
						[n.key]: e
					})),
					summary: /* @__PURE__ */ (0, $.jsx)(sm, {
						row: n,
						index: o
					}),
					children: /* @__PURE__ */ (0, $.jsxs)("div", {
						className: "flex min-w-0 flex-col gap-4",
						children: [
							/* @__PURE__ */ (0, $.jsx)(I, {
								label: J("settings:shared.name"),
								"aria-label": J("settings:indexers.nameLabel", { index: o + 1 }),
								maxLength: 80,
								placeholder: n.url ? om(n.url) : J("settings:shared.endpointNameHint"),
								isDisabled: !!s.busy,
								...l(n, "name")
							}),
							/* @__PURE__ */ (0, $.jsx)(I, {
								label: J("settings:indexers.torznabUrl"),
								"aria-label": J("settings:indexers.torznabUrlLabel", { index: o + 1 }),
								type: "url",
								autoComplete: "off",
								placeholder: J("settings:indexers.urlPlaceholder"),
								isDisabled: !!s.busy,
								...l(n, "url")
							}),
							/* @__PURE__ */ (0, $.jsxs)("div", {
								className: "flex min-w-0 flex-col gap-2",
								children: [/* @__PURE__ */ (0, $.jsx)(I, {
									label: "API key",
									"aria-label": J("settings:indexers.apiKeyLabel", { index: o + 1 }),
									type: "password",
									autoComplete: "new-password",
									placeholder: n.api_key_set ? J("settings:shared.savedLeaveBlank") : void 0,
									isDisabled: !!s.busy,
									...l(n, "api_key")
								}), n.api_key_set ? /* @__PURE__ */ (0, $.jsx)(j, {
									className: "self-start",
									type: "button",
									variant: "secondary",
									size: "small",
									disabled: !!s.busy,
									onClick: () => void s.run("removeKey", (e) => H(tm, {
										action: "remove_api_key",
										key: n.key
									}, "POST", e), () => {
										c(n.key, { api_key_set: !1 }), t(J("settings:indexers.keyRemoved"));
									}),
									children: J("settings:indexers.clearApiKey")
								}) : null]
							}),
							/* @__PURE__ */ (0, $.jsxs)("div", {
								className: "flex min-h-10 items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, $.jsx)(qn, {
									isSelected: n.enabled,
									isDisabled: !!s.busy,
									onChange: (e) => c(n.key, { enabled: e }),
									children: J("settings:shared.enable")
								}), /* @__PURE__ */ (0, $.jsx)(j, {
									variant: "secondary",
									type: "button",
									size: "small",
									leadingIcon: wt,
									disabled: !!s.busy,
									"aria-label": J("settings:indexers.removeLabel", { index: o + 1 }),
									onClick: () => r((e) => e.filter((e) => e.key !== n.key)),
									children: J("settings:shared.remove")
								})]
							})
						]
					})
				})
			}, n.key))]
		}), s.error ? /* @__PURE__ */ (0, $.jsx)(M, { children: s.error }) : null] }), /* @__PURE__ */ (0, $.jsxs)(P, { children: [/* @__PURE__ */ (0, $.jsx)(j, {
			variant: "secondary",
			type: "button",
			disabled: !!s.busy || n.length >= e.max_indexers,
			onClick: () => r([...n, {
				key: Mi(),
				name: "",
				url: "",
				enabled: !0,
				api_key_set: !1
			}]),
			children: J("settings:indexers.add")
		}), /* @__PURE__ */ (0, $.jsx)(j, {
			type: "submit",
			...U(s.busy === "save"),
			children: J("settings:shared.saveSettings")
		})] })]
	});
}
// src/react/settings/scraping-browser-settings.tsx
var lm = ["window", "headless"], um = (e) => J(e === "headless" ? "settings:scrapingBrowser.headless" : "settings:scrapingBrowser.window");
function dm(e) {
	let t = X({
		queryKey: xn,
		queryFn: ({ signal: e }) => Fr(e),
		enabled: e,
		refetchOnMount: "always"
	}), n = t.data?.browser_available;
	return (0, Z.useEffect)(() => {
		n !== void 0 && Pi("scrapingBrowser", { available: n });
	}, [n]), t;
}
function fm({ sources: e, receipt: t }) {
	let n = ba({
		mutationFn: (e) => H(Sn, { browser_mode: e }),
		onSuccess: (e) => {
			ji.setQueryData(xn, (t) => t && {
				...t,
				browser_mode: e.browser_mode
			}), t(J("settings:shared.settingsSaved"));
		}
	}, ji), r = n.error || e.error;
	return !e.data?.browser_available && !r ? null : /* @__PURE__ */ (0, $.jsxs)(z, {
		title: J("settings:scrapingBrowser.title"),
		children: [e.data?.browser_available ? /* @__PURE__ */ (0, $.jsx)(R, { children: /* @__PURE__ */ (0, $.jsx)(B, {
			label: J("settings:scrapingBrowser.mode"),
			description: J("settings:scrapingBrowser.modeHelp"),
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: "scrapingBrowserModeSetting",
				className: "shrink-0",
				children: /* @__PURE__ */ (0, $.jsx)(Pn, {
					"aria-label": J("settings:scrapingBrowser.mode"),
					selectedKey: e.data?.browser_mode ?? "window",
					isDisabled: n.isPending,
					onSelectionChange: (e) => {
						e !== null && n.mutate(String(e));
					},
					children: lm.map((e) => /* @__PURE__ */ (0, $.jsx)(In, {
						id: e,
						children: um(e)
					}, e))
				})
			})
		}) }) : null, r ? /* @__PURE__ */ (0, $.jsx)(V, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(M, { children: G(r) })
		}) : null]
	});
}
// src/react/settings/want-search-settings.tsx
var pm = [
	1,
	3,
	7,
	14,
	30
], mm = [
	1,
	3,
	5,
	10,
	0
], hm = (e) => e === 1 ? J("settings:wantSearch.daily") : J("settings:wantSearch.everyDays", { count: e }), gm = (e) => e === 0 ? J("settings:wantSearch.never") : J("settings:wantSearch.attempts", { count: e });
function _m({ receipt: e }) {
	let t = X({
		queryKey: Tn,
		queryFn: ({ signal: e }) => Pr(e),
		refetchOnMount: "always"
	}), n = Oa("want-search"), r = !t.data || n.isPending, i = (t) => n.mutate(t, { onSuccess: () => e(J("settings:shared.settingsSaved")) }), a = n.error || t.error;
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		title: J("settings:wantSearch.title"),
		children: [/* @__PURE__ */ (0, $.jsxs)(R, { children: [/* @__PURE__ */ (0, $.jsx)(B, {
			label: J("settings:wantSearch.interval"),
			description: J("settings:wantSearch.intervalHelp"),
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: "wantStaleSearchDaysSetting",
				className: "shrink-0",
				children: /* @__PURE__ */ (0, $.jsx)(Pn, {
					"aria-label": J("settings:wantSearch.interval"),
					selectedKey: String(t.data?.wantStaleSearchDays ?? 7),
					isDisabled: r,
					onSelectionChange: (e) => {
						e !== null && i({ wantStaleSearchDays: Number(e) });
					},
					children: pm.map((e) => /* @__PURE__ */ (0, $.jsx)(In, {
						id: String(e),
						children: hm(e)
					}, e))
				})
			})
		}), /* @__PURE__ */ (0, $.jsx)(B, {
			label: J("settings:wantSearch.giveUp"),
			description: J("settings:wantSearch.giveUpHelp"),
			children: /* @__PURE__ */ (0, $.jsx)("div", {
				id: "wantStaleAttemptLimitSetting",
				className: "shrink-0",
				children: /* @__PURE__ */ (0, $.jsx)(Pn, {
					"aria-label": J("settings:wantSearch.giveUp"),
					selectedKey: String(t.data?.wantStaleAttemptLimit ?? 3),
					isDisabled: r,
					onSelectionChange: (e) => {
						e !== null && i({ wantStaleAttemptLimit: Number(e) });
					},
					children: mm.map((e) => /* @__PURE__ */ (0, $.jsx)(In, {
						id: String(e),
						children: gm(e)
					}, e))
				})
			})
		})] }), a ? /* @__PURE__ */ (0, $.jsx)(V, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(M, { children: G(a) })
		}) : null]
	});
}
// src/react/settings/cover-fallback-settings.tsx
function vm({ receipt: e }) {
	let t = X({
		queryKey: Tn,
		queryFn: ({ signal: e }) => Pr(e),
		refetchOnMount: "always"
	}), n = Oa("cover-fallback"), r = n.error || t.error;
	return /* @__PURE__ */ (0, $.jsxs)(z, {
		title: J("settings:coverFallback.title"),
		children: [/* @__PURE__ */ (0, $.jsx)(R, { children: /* @__PURE__ */ (0, $.jsx)(B, {
			label: J("settings:coverFallback.javdb"),
			description: J("settings:coverFallback.javdbHelp"),
			children: /* @__PURE__ */ (0, $.jsx)(qn, {
				"aria-label": J("settings:coverFallback.javdb"),
				isSelected: t.data?.javdbCoverFallback === !0,
				isDisabled: !t.data || n.isPending,
				onChange: (t) => n.mutate({ javdbCoverFallback: t }, { onSuccess: () => e(J("settings:shared.settingsSaved")) })
			})
		}) }), r ? /* @__PURE__ */ (0, $.jsx)(V, {
			divided: !0,
			children: /* @__PURE__ */ (0, $.jsx)(M, { children: G(r) })
		}) : null]
	});
}
// src/react/settings/source-settings.tsx
function ym({ data: e, receipt: t, active: n, issues: r }) {
	let i = dm(n), a = X({
		queryKey: Pt,
		queryFn: ({ signal: e }) => jr(e),
		enabled: n,
		refetchOnMount: "always"
	});
	return /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [r, /* @__PURE__ */ (0, $.jsx)(Wl, { entries: [
		{
			id: "pt-connections",
			label: J("manage:pt.connections"),
			content: /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: n && /* @__PURE__ */ (0, $.jsx)(Hl, {}) })
		},
		{
			id: "pt-subscriptions",
			label: J("manage:pt.subscriptions"),
			content: /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: n && /* @__PURE__ */ (0, $.jsx)(hn, {}) })
		},
		{
			id: "sources-credentials",
			label: J("follow:sourceCredentials.sectionTitle"),
			content: /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [/* @__PURE__ */ (0, $.jsx)("div", {
				"data-guide-target": "sources",
				children: /* @__PURE__ */ (0, $.jsx)(Xe, {
					href: "/sources",
					variant: "secondary",
					children: J("settings:sourceSettings.sourcesLink")
				})
			}), a.data ? /* @__PURE__ */ (0, $.jsx)(Qp, {
				data: a.data,
				readOnly: !!e.ledger_read_only,
				toast: t,
				embedded: !0
			}) : a.error ? /* @__PURE__ */ (0, $.jsx)(gn, {
				titleKey: "settings:sourceSettings.credentialsFailed",
				query: a
			}) : n ? /* @__PURE__ */ (0, $.jsx)(Dn, {
				label: J("settings:sourceSettings.loadingCredentials"),
				html: Cr
			}) : null] })
		},
		{
			id: "sources-follow-fetch",
			label: J("settings:followFetch.title"),
			content: /* @__PURE__ */ (0, $.jsx)(Sf, { receipt: t })
		},
		(i.data?.browser_available || i.isError) && {
			id: "sources-scraping-browser",
			label: J("settings:scrapingBrowser.title"),
			content: /* @__PURE__ */ (0, $.jsx)(fm, {
				sources: i,
				receipt: t
			})
		},
		{
			id: "sources-covers",
			label: J("settings:coverFallback.title"),
			content: /* @__PURE__ */ (0, $.jsx)(vm, { receipt: t })
		},
		e.entry_links && {
			id: "sources-entry-links",
			label: J("settings:entryLinks.title"),
			content: /* @__PURE__ */ (0, $.jsx)(em, {
				initial: e.entry_links,
				receipt: t
			})
		},
		{
			id: "sources-indexers",
			label: J("settings:indexers.title"),
			content: /* @__PURE__ */ (0, $.jsx)(am, { receipt: t })
		},
		{
			id: "sources-want-search",
			label: J("settings:wantSearch.title"),
			content: /* @__PURE__ */ (0, $.jsx)(_m, { receipt: t })
		}
	] })] });
}
// src/react/settings/configuration-panel.ts
var bm = "flex flex-col gap-6";
function xm(e) {
	return {
		className: e.active ? `${bm} ui-board-group-active` : bm,
		"data-board-group": String(e.index),
		id: e.id,
		role: "tabpanel",
		"aria-labelledby": e.labelledBy
	};
}
// src/react/settings/configuration-shape.ts
function Sm(e) {
	let t = e.downloads;
	return t ? {
		localDownload: !0,
		localFolderPicker: wl(t.qbittorrent?.address ?? "")
	} : null;
}
function Cm(e) {
	let t = e.tunnel;
	return {
		port: !!(e.editable && e.port_editable !== !1),
		addresses: e.network ? 1 + Number(!!(e.network.lan_url || e.network.ip_url)) + Number(!!(e.network.lan_url && e.network.ip_url)) : 0,
		networkEditable: !!e.network?.editable,
		lan: e.network?.host === "0.0.0.0",
		proxyAddress: e.peach_proxy?.mode === "proxy" || !!e.peach_proxy?.needs_selection,
		access: e.access?.mode ?? "",
		apiToken: !!(e.access && e.api_token),
		tunnelNamed: !!t?.named_available,
		tunnelNamedMode: !!(t?.named_available && t.mode === "named"),
		tunnelNote: !!(t && (!t.available || t.state === "starting" || t.state === "running" && t.url))
	};
}
function wm(e) {
	let t = e.updates, n = e.update_job?.state ?? "idle", r = !t || t.state === "unchecked" && !t.checked_at && n === "idle", i = +!!t?.package_kind + (r ? 0 : +!!t?.checked_at + (t?.state === "unchecked" ? 0 : 1) + (n === "idle" ? 0 : 1)), a = e.storage, o = e.automatic_updates;
	return {
		automatic: !!o?.available,
		autoDownload: !!o?.download_available,
		startup: !!e.startup?.available,
		desktopShortcut: !!(e.startup?.available && e.windows),
		relocate: !!a?.relocation.available,
		releaseFacts: t?.package_kind ? 5 : 4,
		releaseNotes: i,
		startupNote: !!e.startup?.message,
		desktopNote: !!e.startup?.desktop_message,
		storage: !!a,
		storageRows: a?.usage?.categories.length ?? 0,
		storageNotes: a && !a.relocation.available ? 1 : 0,
		reporting: !!e.remote_reporting,
		reportingIdle: !(!e.remote_reporting || e.remote_reporting.available),
		sharingIdle: !(!e.library_sharing || e.library_sharing.available),
		facts: e.facts.map((e) => e.term),
		uninstall: !!e.uninstall,
		uninstallHelp: !!e.uninstall?.available
	};
}
// src/react/settings/configuration-page.tsx
function Tm({ receipt: e, reopenTutorial: t, section: n = "", diagnostics: r }) {
	let i = X({
		queryKey: Ze,
		queryFn: ({ signal: e }) => Ar(e)
	}), a = i.data;
	return a ? /* @__PURE__ */ (0, $.jsx)(km, {
		data: a,
		receipt: e,
		reopenTutorial: t,
		section: n,
		diagnostics: r,
		refreshing: i.isFetching,
		reload: () => {
			i.refetch({ cancelRefetch: !1 });
		}
	}) : /* @__PURE__ */ (0, $.jsx)("div", {
		className: "ui-configpage",
		children: /* @__PURE__ */ (0, $.jsx)(L, {
			tone: "error",
			title: J("settings:configurationPage.loadFailedTitle"),
			children: i.error ? G(i.error) : J("settings:configurationPage.loadFailed")
		})
	});
}
function Em({ data: e, sections: t, reload: n, refreshing: r }) {
	return /* @__PURE__ */ (0, $.jsx)($.Fragment, { children: t.map((t) => {
		let i = e.section_errors?.[t];
		return i ? /* @__PURE__ */ (0, $.jsx)(L, {
			tone: "error",
			title: i.title,
			action: /* @__PURE__ */ (0, $.jsx)(j, {
				variant: "secondary",
				size: "small",
				onClick: n,
				...U(r),
				children: J("settings:shared.reload")
			}),
			children: i.message
		}, t) : null;
	}) });
}
var Dm = "(max-width:1100px)", Om = 0;
function km({ data: e, receipt: t, reopenTutorial: n, section: r, diagnostics: i, reload: a, refreshing: o }) {
	let [s] = (0, Z.useState)(() => `board-tabs-${++Om}`), [c, l] = (0, Z.useState)(r), u = (0, Z.useRef)(null), d = (0, Z.useRef)(null), f = (0, Z.useRef)(c);
	(0, Z.useEffect)(() => {
		l(r);
	}, [r]), (0, Z.useEffect)(() => {
		let t = Sm(e);
		t && Pi("downloads", t), Pi("network", Cm(e)), Pi("maintenance", wm(e));
	}, [e]), (0, Z.useLayoutEffect)(() => {
		let e = d.current, t = u.current, n = () => t.style.setProperty("--settings-nav-height", `${e.offsetHeight}px`);
		n();
		let r = new ResizeObserver(n);
		return r.observe(e), () => r.disconnect();
	}, []), (0, Z.useLayoutEffect)(() => {
		if (f.current === c) return;
		f.current = c;
		let e = u.current?.querySelector(".ui-board-local-nav"), t = u.current?.querySelector(".ui-board-group-active");
		if (!e || !t) return;
		let n = parseFloat(getComputedStyle(e).top);
		if (!Number.isFinite(n) || e.getBoundingClientRect().top > n + 1) return;
		let r = matchMedia(Dm).matches ? e.getBoundingClientRect().bottom + 8 : n;
		window.scrollTo(0, Math.max(0, window.scrollY + t.getBoundingClientRect().top - r));
	}, [c]);
	let p = (e) => {
		l(e), ea($i(e), {
			replace: !0,
			state: Ti.navigation.location.state
		});
	}, [m, h] = (0, Z.useState)(() => matchMedia(Dm).matches);
	(0, Z.useEffect)(() => {
		let e = matchMedia(Dm), t = () => h(e.matches);
		return e.addEventListener("change", t), () => e.removeEventListener("change", t);
	}, []);
	let g = {
		data: e,
		receipt: t
	}, _ = (t) => /* @__PURE__ */ (0, $.jsx)(Em, {
		data: e,
		sections: t,
		reload: a,
		refreshing: o
	}), v = [
		"peach_proxy",
		"access",
		"tunnel",
		...e.editable && e.port_editable !== !1 ? ["media_sources"] : []
	], y = !!(e.peach_proxy || e.access || e.tunnel || e.editable && e.port_editable !== !1 || v.some((t) => e.section_errors?.[t])), b = e.downloads, x = [
		{
			id: "library",
			title: Qe.library,
			body: () => /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [_([
				"media_sources",
				"library_count",
				"push_discovery"
			]), /* @__PURE__ */ (0, $.jsx)($f, { ...g })] })
		},
		{
			id: "sources",
			title: Qe.subscriptions,
			body: (e) => /* @__PURE__ */ (0, $.jsx)(ym, {
				...g,
				active: e,
				issues: _(["entry_links"])
			})
		},
		{
			id: "ai",
			title: Qe.ai,
			body: (e) => /* @__PURE__ */ (0, $.jsx)(Ue, {
				active: e,
				receipt: t
			})
		},
		...b || e.section_errors?.downloads ? [{
			id: "downloads",
			title: Qe.downloads,
			body: (e) => /* @__PURE__ */ (0, $.jsx)(cu, {
				initial: b,
				receipt: t,
				active: e,
				issues: _(["downloads"])
			})
		}] : [],
		...y ? [{
			id: "network",
			title: Qe.network,
			body: () => /* @__PURE__ */ (0, $.jsx)(Vp, {
				...g,
				issues: _(v)
			})
		}] : [],
		{
			id: "maintenance",
			title: Qe.maintenance,
			body: (e) => /* @__PURE__ */ (0, $.jsxs)($.Fragment, { children: [_([
				"startup",
				"uninstall",
				"storage",
				"remote_reporting",
				"library_sharing",
				"updates",
				"update_job",
				"automatic_updates",
				"facts"
			]), /* @__PURE__ */ (0, $.jsx)(uf, {
				...g,
				active: e,
				reopenTutorial: n
			})] })
		},
		{
			id: "diagnostics",
			title: Qe.diagnostics,
			body: (e) => e ? i : void 0
		}
	], S = Math.max(0, x.findIndex((e) => e.title === Gi(c)));
	return /* @__PURE__ */ (0, $.jsxs)("div", {
		ref: u,
		className: "ui-configpage",
		children: [/* @__PURE__ */ (0, $.jsx)("div", {
			ref: d,
			className: "ui-board-local-nav",
			"data-section-nav": "",
			children: /* @__PURE__ */ (0, $.jsx)(Un, {
				group: "configuration",
				label: J("settings:configurationPage.sectionsLabel"),
				value: x[S].id,
				tabs: x.map(({ id: e, title: t }) => ({
					value: e,
					label: t
				})),
				sectionItems: !0,
				panelPrefix: s,
				orientation: m ? "horizontal" : "vertical",
				className: "",
				onChange: (e) => p(x.find((t) => t.id === e).title)
			})
		}), x.map(({ id: e, title: t, body: n }, r) => {
			let i = {
				index: r,
				id: `${s}-panel-${e}`,
				labelledBy: `${s}-tab-${e}`,
				active: r === S
			}, a = yr(e);
			return /* @__PURE__ */ (0, $.jsxs)("div", {
				...xm(i),
				children: [/* @__PURE__ */ (0, $.jsxs)("header", {
					className: "flex min-w-0 flex-col gap-1",
					children: [/* @__PURE__ */ (0, $.jsx)("h2", {
						className: "text-title-2-medium text-text-primary",
						"data-copy-key": `navigation.configurationSections.${e === "sources" ? "feeds" : e}`,
						children: t
					}), /* @__PURE__ */ (0, $.jsx)("p", {
						className: "text-body-2-regular text-text-secondary select-text",
						"data-copy-key": "settings." + a,
						children: J("settings:" + a)
					})]
				}), n(i.active)]
			}, e);
		})]
	});
}
export { Tm as ConfigurationPage };

//# debugId=f00fe081-42b1-4afb-a47b-d1510a124213